import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { seedAkunDefault } from "./akun";
import { pool } from "./db";
import { isRole } from "./roles";
import {
  isJenisUsaha,
  type JenisUsaha,
  type UsahaMembership,
} from "./usaha-meta";

function parseMembership(row: RowDataPacket): UsahaMembership | null {
  if (!isJenisUsaha(row.jenis) || !isRole(row.role)) return null;

  return {
    id: Number(row.id),
    nama: String(row.nama),
    jenis: row.jenis,
    tahunMulai: Number(row.tahun_mulai),
    role: row.role,
  };
}

export async function listUsahaByUser(
  userId: number,
): Promise<UsahaMembership[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.nama, u.jenis_usaha AS jenis, u.tahun_mulai, ua.role
     FROM usaha u
     JOIN usaha_anggota ua ON ua.usaha_id = u.id
     WHERE ua.user_id = ?
     ORDER BY u.nama ASC, u.id ASC`,
    [userId],
  );

  return rows
    .map(parseMembership)
    .filter((item): item is UsahaMembership => item !== null);
}

export async function getUsahaMembership(
  userId: number,
  usahaId: number,
): Promise<UsahaMembership | null> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.nama, u.jenis_usaha AS jenis, u.tahun_mulai, ua.role
     FROM usaha u
     JOIN usaha_anggota ua ON ua.usaha_id = u.id
     WHERE u.id = ? AND ua.user_id = ?
     LIMIT 1`,
    [usahaId, userId],
  );

  const row = rows[0];
  return row ? parseMembership(row) : null;
}

export async function createUsahaForUser(
  userId: number,
  nama: string,
  jenis: JenisUsaha,
  tahunMulai: number,
): Promise<number> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query<ResultSetHeader>(
      "INSERT INTO usaha (nama, jenis_usaha, tahun_mulai) VALUES (?, ?, ?)",
      [nama, jenis, tahunMulai],
    );
    const usahaId = result.insertId;

    await connection.query(
      "INSERT INTO usaha_anggota (usaha_id, user_id, role) VALUES (?, ?, 'pemilik')",
      [usahaId, userId],
    );

    await seedAkunDefault(connection, usahaId, jenis);

    await connection.commit();
    return usahaId;
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}
