import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import type { Bank } from "./data-meta";

export async function listBank(usahaId: number): Promise<Bank[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, nama,
            COALESCE(nomor_rekening, '') AS nomor_rekening,
            COALESCE(atas_nama, '') AS atas_nama
     FROM bank
     WHERE usaha_id = ?
     ORDER BY nama ASC, id ASC`,
    [usahaId],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    nama: String(row.nama),
    nomorRekening: String(row.nomor_rekening),
    atasNama: String(row.atas_nama),
  }));
}

export async function createBank(
  usahaId: number,
  nama: string,
  nomorRekening: string,
  atasNama: string,
): Promise<void> {
  await pool.query(
    "INSERT INTO bank (usaha_id, nama, nomor_rekening, atas_nama) VALUES (?, ?, ?, ?)",
    [usahaId, nama, nomorRekening || null, atasNama || null],
  );
}

export async function updateBank(
  usahaId: number,
  id: number,
  nama: string,
  nomorRekening: string,
  atasNama: string,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM bank WHERE id = ? AND usaha_id = ? LIMIT 1",
    [id, usahaId],
  );
  if (!rows[0]) return false;

  await pool.query(
    "UPDATE bank SET nama = ?, nomor_rekening = ?, atas_nama = ? WHERE id = ? AND usaha_id = ?",
    [nama, nomorRekening || null, atasNama || null, id, usahaId],
  );
  return true;
}

export async function deleteBank(
  usahaId: number,
  id: number,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM bank WHERE id = ? AND usaha_id = ?",
    [id, usahaId],
  );
  return result.affectedRows > 0;
}
