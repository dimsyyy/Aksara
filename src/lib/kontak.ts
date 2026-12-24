import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import type { JenisKontak, Kontak } from "./kontak-meta";

export async function listKontak(
  usahaId: number,
  jenis: JenisKontak,
): Promise<Kontak[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, nama,
            COALESCE(telepon, '') AS telepon,
            COALESCE(alamat, '') AS alamat
     FROM kontak
     WHERE usaha_id = ? AND jenis = ?
     ORDER BY nama ASC, id ASC`,
    [usahaId, jenis],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    nama: String(row.nama),
    telepon: String(row.telepon),
    alamat: String(row.alamat),
  }));
}

export async function createKontak(
  usahaId: number,
  jenis: JenisKontak,
  nama: string,
  telepon: string,
  alamat: string,
): Promise<void> {
  await pool.query(
    "INSERT INTO kontak (usaha_id, jenis, nama, telepon, alamat) VALUES (?, ?, ?, ?, ?)",
    [usahaId, jenis, nama, telepon || null, alamat || null],
  );
}

export async function updateKontak(
  usahaId: number,
  id: number,
  jenis: JenisKontak,
  nama: string,
  telepon: string,
  alamat: string,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM kontak WHERE id = ? AND usaha_id = ? AND jenis = ? LIMIT 1",
    [id, usahaId, jenis],
  );
  if (!rows[0]) return false;

  await pool.query(
    "UPDATE kontak SET nama = ?, telepon = ?, alamat = ? WHERE id = ? AND usaha_id = ? AND jenis = ?",
    [nama, telepon || null, alamat || null, id, usahaId, jenis],
  );
  return true;
}

export async function deleteKontak(
  usahaId: number,
  id: number,
  jenis: JenisKontak,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM kontak WHERE id = ? AND usaha_id = ? AND jenis = ?",
    [id, usahaId, jenis],
  );
  return result.affectedRows > 0;
}
