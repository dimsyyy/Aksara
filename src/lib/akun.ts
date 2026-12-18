import type { PoolConnection, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";
import {
  isSaldoNormal,
  isTipeAkun,
  type Akun,
} from "./akun-meta";
import { AKUN_TEMPLATE } from "./akun-template";
import type { JenisUsaha } from "./usaha-meta";

export async function seedAkunDefault(
  connection: PoolConnection,
  usahaId: number,
  jenis: JenisUsaha,
) {
  const rows = AKUN_TEMPLATE[jenis].map((akun) => [
    usahaId,
    akun.kode,
    akun.nama,
    akun.tipe,
    akun.saldoNormal,
    akun.isKas ? 1 : 0,
  ]);

  await connection.query(
    `INSERT INTO akun (usaha_id, kode, nama, tipe, saldo_normal, is_kas)
     VALUES ?`,
    [rows],
  );
}

export async function listAkunByUsaha(usahaId: number): Promise<Akun[]> {
  const [rows] = await pool.query<RowDataPacket[]>(
    `SELECT id, kode, nama, tipe, saldo_normal, is_kas
     FROM akun
     WHERE usaha_id = ?
     ORDER BY kode ASC`,
    [usahaId],
  );

  return rows
    .filter(
      (row) => isTipeAkun(row.tipe) && isSaldoNormal(row.saldo_normal),
    )
    .map((row) => ({
      id: Number(row.id),
      kode: String(row.kode),
      nama: String(row.nama),
      tipe: row.tipe,
      saldoNormal: row.saldo_normal,
      isKas: Boolean(row.is_kas),
    }));
}
