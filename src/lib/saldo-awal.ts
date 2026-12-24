import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";

export const NOMOR_JURNAL_SALDO_AWAL = "SALDO-AWAL";

export type SaldoAwalBaris = {
  akunId: number;
  debit: number;
  kredit: number;
};

export async function getSaldoAwal(
  usahaId: number,
): Promise<Record<number, number>> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT
       jl.akun_id,
       COALESCE(SUM(CASE
         WHEN a.saldo_normal = 'debit' THEN jl.debit - jl.kredit
         ELSE jl.kredit - jl.debit
       END), 0) AS saldo
     FROM jurnal j
     JOIN jurnal_baris jl ON jl.jurnal_id = j.id
     JOIN akun a ON a.id = jl.akun_id AND a.usaha_id = j.usaha_id
     WHERE j.usaha_id = ? AND j.nomor = ?
     GROUP BY jl.akun_id`,
    [usahaId, NOMOR_JURNAL_SALDO_AWAL],
  );

  const saldo: Record<number, number> = {};
  for (const row of rows) {
    saldo[Number(row.akun_id)] = Number(row.saldo ?? 0);
  }
  return saldo;
}

export async function hasTransaksiSelainSaldoAwal(
  usahaId: number,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM jurnal WHERE usaha_id = ? AND nomor <> ? LIMIT 1",
    [usahaId, NOMOR_JURNAL_SALDO_AWAL],
  );
  return rows.length > 0;
}

export async function saveSaldoAwal(input: {
  usahaId: number;
  userId: number;
  tanggal: string;
  baris: SaldoAwalBaris[];
}): Promise<boolean> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [existing] = await connection.query<RowDataPacket[]>(
      "SELECT id FROM jurnal WHERE usaha_id = ? AND nomor <> ? LIMIT 1 FOR UPDATE",
      [input.usahaId, NOMOR_JURNAL_SALDO_AWAL],
    );
    if (existing.length > 0) {
      await connection.rollback();
      return false;
    }

    await connection.query(
      "DELETE FROM jurnal WHERE usaha_id = ? AND nomor = ?",
      [input.usahaId, NOMOR_JURNAL_SALDO_AWAL],
    );

    if (input.baris.length > 0) {
      const [result] = await connection.query<ResultSetHeader>(
        `INSERT INTO jurnal (usaha_id, nomor, tanggal, keterangan, created_by)
         VALUES (?, ?, ?, ?, ?)`,
        [
          input.usahaId,
          NOMOR_JURNAL_SALDO_AWAL,
          input.tanggal,
          "Saldo awal",
          input.userId,
        ],
      );
      const jurnalId = result.insertId;

      await connection.query(
        `INSERT INTO jurnal_baris (jurnal_id, akun_id, debit, kredit)
         VALUES ?`,
        [
          input.baris.map((baris) => [
            jurnalId,
            baris.akunId,
            baris.debit.toFixed(2),
            baris.kredit.toFixed(2),
          ]),
        ],
      );
    }

    await connection.commit();
    return true;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
