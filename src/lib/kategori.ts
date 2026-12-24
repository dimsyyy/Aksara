import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import { isJenisKategori, type JenisKategori, type Kategori } from "./data-meta";

export async function listKategori(usahaId: number): Promise<Kategori[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, nama, jenis
     FROM kategori
     WHERE usaha_id = ?
     ORDER BY jenis ASC, nama ASC, id ASC`,
    [usahaId],
  );

  return rows
    .filter((row) => isJenisKategori(row.jenis))
    .map((row) => ({
      id: Number(row.id),
      nama: String(row.nama),
      jenis: row.jenis as JenisKategori,
    }));
}

export async function createKategori(
  usahaId: number,
  nama: string,
  jenis: JenisKategori,
): Promise<void> {
  await pool.query(
    "INSERT INTO kategori (usaha_id, nama, jenis) VALUES (?, ?, ?)",
    [usahaId, nama, jenis],
  );
}

export async function updateKategori(
  usahaId: number,
  id: number,
  nama: string,
  jenis: JenisKategori,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM kategori WHERE id = ? AND usaha_id = ? LIMIT 1",
    [id, usahaId],
  );
  if (!rows[0]) return false;

  await pool.query(
    "UPDATE kategori SET nama = ?, jenis = ? WHERE id = ? AND usaha_id = ?",
    [nama, jenis, id, usahaId],
  );
  return true;
}

export async function deleteKategori(
  usahaId: number,
  id: number,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM kategori WHERE id = ? AND usaha_id = ?",
    [id, usahaId],
  );
  return result.affectedRows > 0;
}
