import type { RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import type { PeriodeRange } from "./periode";

export type MutasiAkun = {
  akunId: number;
  kode: string;
  nama: string;
  tipe: string;
  debit: number;
  kredit: number;
};

export type NeracaSaldoRow = {
  kode: string;
  nama: string;
  debit: number;
  kredit: number;
};

export type LaporanAkunRow = {
  kode: string;
  nama: string;
  jumlah: number;
};

export type ArusKasMovement = {
  id: number;
  nomor: string;
  tanggal: string;
  keterangan: string;
  masuk: number;
  keluar: number;
};

export type LaporanData = {
  neraca: {
    rows: NeracaSaldoRow[];
    totalDebit: number;
    totalKredit: number;
  };
  labaRugi: {
    pendapatan: LaporanAkunRow[];
    beban: LaporanAkunRow[];
    totalPendapatan: number;
    totalBeban: number;
    labaRugi: number;
  };
  arusKas: {
    kasAwal: number;
    masuk: number;
    keluar: number;
    kasAkhir: number;
    movements: ArusKasMovement[];
  };
};

function round2(value: number) {
  return Math.round(value * 100) / 100;
}

export async function getLaporan(
  usahaId: number,
  range: PeriodeRange,
): Promise<LaporanData> {
  const [mutasiRows, kasAwalRows, movementRows] = await Promise.all([
    pool.query<RowDataPacket[]>(
      `SELECT
         a.id,
         a.kode,
         a.nama,
         a.tipe,
         COALESCE(SUM(jl.debit), 0) AS debit,
         COALESCE(SUM(jl.kredit), 0) AS kredit
       FROM jurnal_baris jl
       JOIN jurnal j ON j.id = jl.jurnal_id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND j.tanggal BETWEEN ? AND ?
       GROUP BY a.id, a.kode, a.nama, a.tipe
       ORDER BY a.kode ASC`,
      [usahaId, range.start, range.end],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT COALESCE(SUM(jl.debit - jl.kredit), 0) AS kas_awal
       FROM jurnal_baris jl
       JOIN jurnal j ON j.id = jl.jurnal_id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND a.is_kas = 1 AND j.tanggal < ?`,
      [usahaId, range.start],
    ),
    pool.query<RowDataPacket[]>(
      `SELECT
         j.id,
         j.nomor,
         DATE_FORMAT(j.tanggal, '%Y-%m-%d') AS tanggal,
         j.keterangan,
         COALESCE(SUM(CASE WHEN a.is_kas = 1 THEN jl.debit ELSE 0 END), 0) AS masuk,
         COALESCE(SUM(CASE WHEN a.is_kas = 1 THEN jl.kredit ELSE 0 END), 0) AS keluar
       FROM jurnal j
       JOIN jurnal_baris jl ON jl.jurnal_id = j.id
       JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
       WHERE j.usaha_id = ? AND j.tanggal BETWEEN ? AND ?
       GROUP BY j.id, j.nomor, j.tanggal, j.keterangan
       HAVING masuk > 0 OR keluar > 0
       ORDER BY j.tanggal ASC, j.id ASC`,
      [usahaId, range.start, range.end],
    ),
  ]);

  const mutasi: MutasiAkun[] = mutasiRows[0].map((row) => ({
    akunId: Number(row.id),
    kode: String(row.kode),
    nama: String(row.nama),
    tipe: String(row.tipe),
    debit: round2(Number(row.debit ?? 0)),
    kredit: round2(Number(row.kredit ?? 0)),
  }));

  const neracaRows: NeracaSaldoRow[] = [];
  for (const item of mutasi) {
    const net = round2(item.debit - item.kredit);
    if (Math.abs(net) < 0.005) continue;
    neracaRows.push({
      kode: item.kode,
      nama: item.nama,
      debit: net > 0 ? net : 0,
      kredit: net < 0 ? -net : 0,
    });
  }
  const totalDebit = round2(
    neracaRows.reduce((sum, item) => sum + item.debit, 0),
  );
  const totalKredit = round2(
    neracaRows.reduce((sum, item) => sum + item.kredit, 0),
  );

  const pendapatan: LaporanAkunRow[] = [];
  const beban: LaporanAkunRow[] = [];
  for (const item of mutasi) {
    if (item.tipe === "pendapatan") {
      const jumlah = round2(item.kredit - item.debit);
      if (Math.abs(jumlah) >= 0.005) {
        pendapatan.push({ kode: item.kode, nama: item.nama, jumlah });
      }
    } else if (item.tipe === "beban") {
      const jumlah = round2(item.debit - item.kredit);
      if (Math.abs(jumlah) >= 0.005) {
        beban.push({ kode: item.kode, nama: item.nama, jumlah });
      }
    }
  }
  const totalPendapatan = round2(
    pendapatan.reduce((sum, item) => sum + item.jumlah, 0),
  );
  const totalBeban = round2(
    beban.reduce((sum, item) => sum + item.jumlah, 0),
  );
  const labaRugi = round2(totalPendapatan - totalBeban);

  const movements: ArusKasMovement[] = movementRows[0].map((row) => ({
    id: Number(row.id),
    nomor: String(row.nomor),
    tanggal: String(row.tanggal),
    keterangan: String(row.keterangan),
    masuk: round2(Number(row.masuk ?? 0)),
    keluar: round2(Number(row.keluar ?? 0)),
  }));
  const kasAwal = round2(Number(kasAwalRows[0][0]?.kas_awal ?? 0));
  const masuk = round2(
    movements.reduce((sum, item) => sum + item.masuk, 0),
  );
  const keluar = round2(
    movements.reduce((sum, item) => sum + item.keluar, 0),
  );
  const kasAkhir = round2(kasAwal + masuk - keluar);

  return {
    neraca: { rows: neracaRows, totalDebit, totalKredit },
    labaRugi: {
      pendapatan,
      beban,
      totalPendapatan,
      totalBeban,
      labaRugi,
    },
    arusKas: { kasAwal, masuk, keluar, kasAkhir, movements },
  };
}
