import { randomBytes } from "node:crypto";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";

export {
  JENIS_TRANSAKSI,
  JENIS_TRANSAKSI_LABELS,
  TRANSAKSI_CONFIG,
  getArahTransaksi,
  inferTransaksiArah,
  isJenisTransaksi,
} from "./transaksi-meta";
export type { JenisTransaksi } from "./transaksi-meta";

export type Transaksi = {
  id: number;
  nomor: string;
  tanggal: string;
  keterangan: string;
  rincian: string;
  arah: "masuk" | "keluar" | "jurnal";
  nominal: number;
  debitAkunId: number;
  kreditAkunId: number;
};

export type NewTransaksi = {
  usahaId: number;
  userId: number;
  tanggal: string;
  keterangan: string;
  nominal: number;
  debitAkunId: number;
  kreditAkunId: number;
};

export type UpdateTransaksi = Omit<NewTransaksi, "userId"> & { id: number };

export async function listTransaksiByUsaha(
  usahaId: number,
  limit = 100,
  rentang?: { start: string; end: string },
): Promise<Transaksi[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
       j.id,
       j.nomor,
       DATE_FORMAT(j.tanggal, '%Y-%m-%d') AS tanggal,
       j.keterangan,
       COALESCE(SUM(jl.debit), 0) AS total,
       COALESCE(SUM(CASE WHEN a.is_kas = 1 THEN jl.debit - jl.kredit ELSE 0 END), 0) AS kas_bersih,
       MAX(CASE WHEN jl.debit > 0 THEN jl.akun_id END) AS debit_akun_id,
       MAX(CASE WHEN jl.kredit > 0 THEN jl.akun_id END) AS kredit_akun_id,
       GROUP_CONCAT(
         CASE
           WHEN jl.debit > 0 THEN CONCAT(a.nama, ' (debit)')
           ELSE CONCAT(a.nama, ' (kredit)')
         END
         ORDER BY jl.debit DESC, jl.id ASC
         SEPARATOR ' · '
       ) AS rincian
     FROM jurnal j
     JOIN jurnal_baris jl ON jl.jurnal_id = j.id
     JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
     WHERE j.usaha_id = ?
       ${rentang ? "AND j.tanggal BETWEEN ? AND ?" : ""}
     GROUP BY j.id, j.nomor, j.tanggal, j.keterangan
     ORDER BY j.tanggal DESC, j.id DESC
     LIMIT ?`,
    [
      usahaId,
      ...(rentang ? [rentang.start, rentang.end] : []),
      limit,
    ],
  );

  return rows.map((row) => {
    const kasBersih = Number(row.kas_bersih ?? 0);
    const total = Number(row.total ?? 0);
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
      rincian: row.rincian ? String(row.rincian) : "-",
      arah,
      nominal: arah === "jurnal" ? total : Math.abs(kasBersih),
      debitAkunId: Number(row.debit_akun_id ?? 0),
      kreditAkunId: Number(row.kredit_akun_id ?? 0),
    };
  });
}

export async function createTransaksi(input: NewTransaksi): Promise<number> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const tempNomor = `TMP-${randomBytes(8).toString("hex")}`;
    const [result] = await connection.query<ResultSetHeader>(
      `INSERT INTO jurnal (usaha_id, nomor, tanggal, keterangan, created_by)
       VALUES (?, ?, ?, ?, ?)`,
      [
        input.usahaId,
        tempNomor,
        input.tanggal,
        input.keterangan,
        input.userId,
      ],
    );
    const jurnalId = result.insertId;
    const nomor = `TRX-${String(jurnalId).padStart(6, "0")}`;

    await connection.query("UPDATE jurnal SET nomor = ? WHERE id = ?", [
      nomor,
      jurnalId,
    ]);

    const nominal = input.nominal.toFixed(2);
    await connection.query(
      `INSERT INTO jurnal_baris (jurnal_id, akun_id, debit, kredit)
       VALUES ?`,
      [
        [
          [jurnalId, input.debitAkunId, nominal, 0],
          [jurnalId, input.kreditAkunId, 0, nominal],
        ],
      ],
    );

    await connection.commit();
    return jurnalId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function updateTransaksi(input: UpdateTransaksi): Promise<boolean> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [rows] = await connection.query<RowDataPacket[]>(
      `SELECT id FROM jurnal
       WHERE id = ? AND usaha_id = ? AND nomor <> 'SALDO-AWAL'
       LIMIT 1 FOR UPDATE`,
      [input.id, input.usahaId],
    );
    if (!rows[0]) {
      await connection.rollback();
      return false;
    }

    await connection.query(
      `UPDATE jurnal
       SET tanggal = ?, keterangan = ?
       WHERE id = ? AND usaha_id = ?`,
      [input.tanggal, input.keterangan, input.id, input.usahaId],
    );
    await connection.query("DELETE FROM jurnal_baris WHERE jurnal_id = ?", [
      input.id,
    ]);

    const nominal = input.nominal.toFixed(2);
    await connection.query(
      `INSERT INTO jurnal_baris (jurnal_id, akun_id, debit, kredit)
       VALUES ?`,
      [
        [
          [input.id, input.debitAkunId, nominal, 0],
          [input.id, input.kreditAkunId, 0, nominal],
        ],
      ],
    );

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function deleteTransaksi(
  usahaId: number,
  transaksiId: number,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM jurnal WHERE id = ? AND usaha_id = ?",
    [transaksiId, usahaId],
  );
  return result.affectedRows > 0;
}
