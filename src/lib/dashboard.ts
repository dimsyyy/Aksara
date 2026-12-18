import type { RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import {
  buildChartPoints,
  type ChartPoint,
  type PeriodeRange,
} from "./periode";

export type RecentTransaction = {
  id: number;
  nomor: string;
  tanggal: string;
  keterangan: string;
  arah: "masuk" | "keluar" | "jurnal";
  nominal: number;
};

export type DashboardData = {
  pendapatan: number;
  pengeluaran: number;
  labaRugi: number;
  saldoKas: number;
  series: ChartPoint[];
  recent: RecentTransaction[];
};

export async function getDashboardData(
  usahaId: number,
  range: PeriodeRange,
): Promise<DashboardData> {
  const [summaryRows, kasRows, seriesRows, recentRows] = await Promise.all([
    pool.query<RowDataPacket[]>(
      `SELECT
         COALESCE(SUM(CASE WHEN a.tipe = 'pendapatan' THEN jl.kredit - jl.debit ELSE 0 END), 0) AS pendapatan,
         COALESCE(SUM(CASE WHEN a.tipe = 'beban' THEN jl.debit - jl.kredit ELSE 0 END), 0) AS pengeluaran
       FROM jurnal j
       JOIN jurnal_baris jl ON jl.jurnal_id = j.id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND j.tanggal BETWEEN ? AND ?`,
      [usahaId, range.start, range.end],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(jl.debit - jl.kredit), 0) AS saldo
       FROM jurnal j
       JOIN jurnal_baris jl ON jl.jurnal_id = j.id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND a.is_kas = 1 AND j.tanggal <= ?`,
      [usahaId, range.end],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
         ${bucketExpression(range)} AS bucket,
         COALESCE(SUM(CASE WHEN a.tipe = 'pendapatan' THEN jl.kredit - jl.debit ELSE 0 END), 0) AS pendapatan,
         COALESCE(SUM(CASE WHEN a.tipe = 'beban' THEN jl.debit - jl.kredit ELSE 0 END), 0) AS pengeluaran
       FROM jurnal j
       JOIN jurnal_baris jl ON jl.jurnal_id = j.id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND j.tanggal BETWEEN ? AND ?
       GROUP BY bucket
       ORDER BY bucket ASC`,
      [usahaId, range.start, range.end],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
         j.id,
         j.nomor,
         DATE_FORMAT(j.tanggal, '%Y-%m-%d') AS tanggal,
         j.keterangan,
         COALESCE(SUM(CASE WHEN a.is_kas = 1 THEN jl.debit - jl.kredit ELSE 0 END), 0) AS kas_bersih,
         COALESCE(SUM(jl.debit), 0) AS total_debit
       FROM jurnal j
       JOIN jurnal_baris jl ON jl.jurnal_id = j.id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND j.tanggal BETWEEN ? AND ?
       GROUP BY j.id, j.nomor, j.tanggal, j.keterangan
       ORDER BY j.tanggal DESC, j.id DESC
       LIMIT 5`,
      [usahaId, range.start, range.end],
    ),
  ]);

  const summary = summaryRows[0][0];
  const pendapatan = Number(summary?.pendapatan ?? 0);
  const pengeluaran = Number(summary?.pengeluaran ?? 0);

  const points = buildChartPoints(range);
  const pointByKey = new Map(points.map((point) => [point.key, point]));
  for (const row of seriesRows[0]) {
    const point = pointByKey.get(String(row.bucket));
    if (!point) continue;
    point.pendapatan = Number(row.pendapatan ?? 0);
    point.pengeluaran = Number(row.pengeluaran ?? 0);
  }

  const recent = recentRows[0].map((row) => {
    const kasBersih = Number(row.kas_bersih ?? 0);
    const totalDebit = Number(row.total_debit ?? 0);
    const arah =
      kasBersih > 0.005
        ? "masuk"
        : kasBersih < -0.005
          ? "keluar"
          : "jurnal";

    return {
      id: Number(row.id),
      nomor: String(row.nomor),
      tanggal: String(row.tanggal),
      keterangan: String(row.keterangan),
      arah,
      nominal:
        arah === "jurnal" ? totalDebit : Math.abs(kasBersih),
    } satisfies RecentTransaction;
  });

  return {
    pendapatan,
    pengeluaran,
    labaRugi: pendapatan - pengeluaran,
    saldoKas: Number(kasRows[0][0]?.saldo ?? 0),
    series: points,
    recent,
  };
}

function bucketExpression(range: PeriodeRange) {
  return range.bucket === "hari"
    ? "DATE_FORMAT(j.tanggal, '%Y-%m-%d')"
    : "DATE_FORMAT(j.tanggal, '%Y-%m')";
}
