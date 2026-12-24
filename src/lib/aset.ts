import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import type { Aset } from "./data-meta";

export async function listAset(usahaId: number): Promise<Aset[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, nama,
            DATE_FORMAT(tanggal_perolehan, '%Y-%m-%d') AS tanggal_perolehan,
            harga_perolehan,
            COALESCE(keterangan, '') AS keterangan
     FROM aset
     WHERE usaha_id = ?
     ORDER BY tanggal_perolehan DESC, id DESC`,
    [usahaId],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    nama: String(row.nama),
    tanggalPerolehan: String(row.tanggal_perolehan),
    hargaPerolehan: Number(row.harga_perolehan ?? 0),
    keterangan: String(row.keterangan),
  }));
}

export async function createAset(
  usahaId: number,
  nama: string,
  tanggalPerolehan: string,
  hargaPerolehan: number,
  keterangan: string,
): Promise<void> {
  await pool.query(
    `INSERT INTO aset (usaha_id, nama, tanggal_perolehan, harga_perolehan, keterangan)
     VALUES (?, ?, ?, ?, ?)`,
    [usahaId, nama, tanggalPerolehan, hargaPerolehan, keterangan || null],
  );
}

export async function updateAset(
  usahaId: number,
  id: number,
  nama: string,
  tanggalPerolehan: string,
  hargaPerolehan: number,
  keterangan: string,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM aset WHERE id = ? AND usaha_id = ? LIMIT 1",
    [id, usahaId],
  );
  if (!rows[0]) return false;

  await pool.query(
    `UPDATE aset
     SET nama = ?, tanggal_perolehan = ?, harga_perolehan = ?, keterangan = ?
     WHERE id = ? AND usaha_id = ?`,
    [nama, tanggalPerolehan, hargaPerolehan, keterangan || null, id, usahaId],
  );
  return true;
}

export async function deleteAset(
  usahaId: number,
  id: number,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM aset WHERE id = ? AND usaha_id = ?",
    [id, usahaId],
  );
  return result.affectedRows > 0;
}
