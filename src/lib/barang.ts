import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import type { Barang } from "./data-meta";

export async function listBarang(usahaId: number): Promise<Barang[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, nama, COALESCE(satuan, '') AS satuan, harga
     FROM barang
     WHERE usaha_id = ?
     ORDER BY nama ASC, id ASC`,
    [usahaId],
  );

  return rows.map((row) => ({
    id: Number(row.id),
    nama: String(row.nama),
    satuan: String(row.satuan),
    harga: Number(row.harga ?? 0),
  }));
}

export async function createBarang(
  usahaId: number,
  nama: string,
  satuan: string,
  harga: number,
): Promise<void> {
  await pool.query(
    "INSERT INTO barang (usaha_id, nama, satuan, harga) VALUES (?, ?, ?, ?)",
    [usahaId, nama, satuan || null, harga],
  );
}

export async function updateBarang(
  usahaId: number,
  id: number,
  nama: string,
  satuan: string,
  harga: number,
): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM barang WHERE id = ? AND usaha_id = ? LIMIT 1",
    [id, usahaId],
  );
  if (!rows[0]) return false;

  await pool.query(
    "UPDATE barang SET nama = ?, satuan = ?, harga = ? WHERE id = ? AND usaha_id = ?",
    [nama, satuan || null, harga, id, usahaId],
  );
  return true;
}

export async function deleteBarang(
  usahaId: number,
  id: number,
): Promise<boolean> {
  const [result] = await pool.query<ResultSetHeader>(
    "DELETE FROM barang WHERE id = ? AND usaha_id = ?",
    [id, usahaId],
  );
  return result.affectedRows > 0;
}
