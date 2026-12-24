import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { seedAkunDefault } from "./akun";
import { pool } from "./db";
import { isRole, type Role } from "./roles";
import {
  isJenisUsaha,
  type JenisUsaha,
  type UsahaMembership,
} from "./usaha-meta";

export type AnggotaUsaha = {
  id: number;
  nama: string;
  username: string;
  role: Role;
  bergabung: string;
};

function parseMembership(row: RowDataPacket): UsahaMembership | null {
  if (!isJenisUsaha(row.jenis) || !isRole(row.role)) return null;

  return {
    id: Number(row.id),
    nama: String(row.nama),
    jenis: row.jenis,
    tahunMulai: Number(row.tahun_mulai),
    bulanMulai: Number(row.bulan_mulai ?? 1),
    role: row.role,
  };
}

export async function listUsahaByUser(
  userId: number,
): Promise<UsahaMembership[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.nama, u.jenis_usaha AS jenis, u.tahun_mulai, u.bulan_mulai, ua.role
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
    `SELECT u.id, u.nama, u.jenis_usaha AS jenis, u.tahun_mulai, u.bulan_mulai, ua.role
     FROM usaha u
     JOIN usaha_anggota ua ON ua.usaha_id = u.id
     WHERE u.id = ? AND ua.user_id = ?
     LIMIT 1`,
    [usahaId, userId],
  );

  const row = rows[0];
  return row ? parseMembership(row) : null;
}

export async function listAnggotaUsaha(usahaId: number): Promise<AnggotaUsaha[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT u.id, u.name, u.username, ua.role,
            DATE_FORMAT(ua.created_at, '%Y-%m-%d') AS bergabung
     FROM usaha_anggota ua
     JOIN users u ON u.id = ua.user_id
     WHERE ua.usaha_id = ?
     ORDER BY FIELD(ua.role, 'pemilik', 'admin'), u.name ASC, u.id ASC`,
    [usahaId],
  );

  return rows
    .filter((row) => isRole(row.role))
    .map((row) => ({
      id: Number(row.id),
      nama: String(row.name),
      username: String(row.username),
      role: row.role,
      bergabung: String(row.bergabung),
    }));
}

export async function hasJurnalUsaha(usahaId: number): Promise<boolean> {
  const [rows] = await pool.query<RowDataPacket[]>(
    "SELECT id FROM jurnal WHERE usaha_id = ? LIMIT 1",
    [usahaId],
  );
  return rows.length > 0;
}

export async function updateInfoUsaha(
  usahaId: number,
  nama: string,
  jenis: JenisUsaha,
  tahunMulai: number,
  bulanMulai: number,
): Promise<void> {
  await pool.query(
    "UPDATE usaha SET nama = ?, jenis_usaha = ?, tahun_mulai = ?, bulan_mulai = ? WHERE id = ?",
    [nama, jenis, tahunMulai, bulanMulai, usahaId],
  );
}

export async function createPegawaiForUsaha(
  usahaId: number,
  nama: string,
  username: string,
  passwordHash: string,
): Promise<void> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query<ResultSetHeader>(
      "INSERT INTO users (name, username, email, password_hash) VALUES (?, ?, NULL, ?)",
      [nama, username, passwordHash],
    );

    await connection.query(
      "INSERT INTO usaha_anggota (usaha_id, user_id, role) VALUES (?, ?, 'admin')",
      [usahaId, result.insertId],
    );

    await connection.commit();
  } catch (error) {
    await connection.rollback();
    throw error;
  } finally {
    connection.release();
  }
}

export async function createUsahaForUser(
  userId: number,
  nama: string,
  jenis: JenisUsaha,
  tahunMulai: number,
  bulanMulai: number,
): Promise<number> {
  const connection = await pool.getConnection();

  try {
    await connection.beginTransaction();

    const [result] = await connection.query<ResultSetHeader>(
      "INSERT INTO usaha (nama, jenis_usaha, tahun_mulai, bulan_mulai) VALUES (?, ?, ?, ?)",
      [nama, jenis, tahunMulai, bulanMulai],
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
