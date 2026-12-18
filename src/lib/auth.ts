import { createHash, randomBytes } from "node:crypto";
import { cookies } from "next/headers";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { pool } from "./db";

export { ROLES, ROLE_LABELS, isRole } from "./roles";
export type { Role } from "./roles";

export const SESSION_COOKIE = "aksara_session";
const SESSION_DAYS = 7;

export type Session = {
  id: number;
  name: string;
  username: string;
  email: string | null;
  activeUsahaId: number | null;
};

function hashToken(token: string) {
  return createHash("sha256").update(token).digest("hex");
}

export async function getSession(): Promise<Session | null> {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return null;

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      `SELECT u.id, u.name, u.username, u.email, s.active_usaha_id
       FROM sessions s
       JOIN users u ON u.id = s.user_id
       WHERE s.id = ? AND s.expires_at > NOW()
       LIMIT 1`,
      [hashToken(token)],
    );
    const row = rows[0];
    if (!row) return null;

    return {
      id: Number(row.id),
      name: String(row.name),
      username: String(row.username),
      email: row.email ? String(row.email) : null,
      activeUsahaId:
        row.active_usaha_id == null ? null : Number(row.active_usaha_id),
    };
  } catch (error) {
    console.error("Gagal membaca sesi:", error);
    return null;
  }
}

export async function createSession(userId: number) {
  const token = randomBytes(32).toString("hex");
  const id = hashToken(token);
  const expiresAt = new Date(Date.now() + SESSION_DAYS * 24 * 60 * 60 * 1000);

  await pool.query("DELETE FROM sessions WHERE expires_at <= NOW()");
  await pool.query(
    "INSERT INTO sessions (id, user_id, active_usaha_id, expires_at) VALUES (?, ?, NULL, ?)",
    [id, userId, expiresAt],
  );

  const store = await cookies();
  store.set(SESSION_COOKIE, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: SESSION_DAYS * 24 * 60 * 60,
  });
}

export async function setActiveUsaha(usahaId: number | null) {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;
  if (!token) return false;

  const [result] = await pool.query<ResultSetHeader>(
    "UPDATE sessions SET active_usaha_id = ? WHERE id = ? AND expires_at > NOW()",
    [usahaId, hashToken(token)],
  );

  return result.affectedRows > 0;
}

export async function destroySession() {
  const store = await cookies();
  const token = store.get(SESSION_COOKIE)?.value;

  if (token) {
    try {
      await pool.query("DELETE FROM sessions WHERE id = ?", [hashToken(token)]);
    } catch (error) {
      console.error("Gagal menghapus sesi:", error);
    }
  }

  store.delete(SESSION_COOKIE);
}
