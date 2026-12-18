"use server";

import bcrypt from "bcryptjs";
import type { ResultSetHeader, RowDataPacket } from "mysql2/promise";
import { redirect } from "next/navigation";
import {
  createSession,
  destroySession,
  isRole,
  type Role,
} from "@/lib/auth";
import { pool } from "@/lib/db";

export type AuthState = {
  error?: string;
  success?: string;
  role?: Role;
  name?: string;
  username?: string;
  email?: string;
};

const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;
const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const BCRYPT_COST = 12;

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function registerAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const name = readText(formData, "name");
  const username = readText(formData, "username").toLowerCase();
  const email = readText(formData, "email").toLowerCase();
  const password = readText(formData, "password");
  const confirmPassword = readText(formData, "confirmPassword");
  const values = { name, username, email: email || undefined };

  const fail = (error: string): AuthState => ({ ...values, error });

  if (name.length < 2 || name.length > 120) {
    return fail("Nama lengkap harus 2 sampai 120 karakter.");
  }
  if (!USERNAME_PATTERN.test(username)) {
    return fail(
      "Username 3 sampai 30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.",
    );
  }
  if (email && (email.length > 190 || !EMAIL_PATTERN.test(email))) {
    return fail("Format email belum benar.");
  }
  if (password.length < 8 || password.length > 72) {
    return fail("Password harus 8 sampai 72 karakter.");
  }
  if (password !== confirmPassword) {
    return fail("Konfirmasi password belum sama.");
  }

  try {
    const [existing] = await pool.query<RowDataPacket[]>(
      "SELECT id FROM users WHERE username = ? OR (? <> '' AND email = ?) LIMIT 1",
      [username, email, email],
    );
    if (existing.length > 0) {
      return fail("Username atau email sudah dipakai.");
    }

    const passwordHash = await bcrypt.hash(password, BCRYPT_COST);
    await pool.query<ResultSetHeader>(
      "INSERT INTO users (name, username, email, password_hash, role) VALUES (?, ?, ?, ?, 'pemilik')",
      [name, username, email || null, passwordHash],
    );
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") {
      return fail("Username atau email sudah dipakai.");
    }
    console.error("Registrasi gagal:", error);
    return fail("Terjadi kendala saat menyimpan akun. Coba lagi.");
  }

  redirect("/login?registered=1");
}

export async function loginAction(
  _previousState: AuthState,
  formData: FormData,
): Promise<AuthState> {
  const username = readText(formData, "username").toLowerCase();
  const password = readText(formData, "password");
  const roleValue = formData.get("role");
  const requestedRole = isRole(roleValue) ? roleValue : undefined;
  const values: AuthState = { username: username || undefined, role: requestedRole };

  const fail = (error: string): AuthState => ({ ...values, error });

  if (!username || !password) {
    return fail("Username dan password wajib diisi.");
  }
  if (!requestedRole) {
    return fail("Pilih peran masuk terlebih dahulu.");
  }

  try {
    const [rows] = await pool.query<RowDataPacket[]>(
      "SELECT id, password_hash, role FROM users WHERE username = ? LIMIT 1",
      [username],
    );
    const user = rows[0];
    const passwordOk = user
      ? await bcrypt.compare(password, String(user.password_hash))
      : false;

    if (!user || !passwordOk || user.role !== requestedRole) {
      return fail("Username, password, atau peran tidak sesuai.");
    }

    await createSession(Number(user.id));
  } catch (error) {
    console.error("Login gagal:", error);
    return fail("Terjadi kendala saat masuk. Coba lagi.");
  }

  redirect("/dashboard");
}

export async function logoutAction() {
  await destroySession();
  redirect("/login");
}
