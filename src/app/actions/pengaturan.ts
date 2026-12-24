"use server";

import bcrypt from "bcryptjs";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  createPegawaiForUsaha,
  getUsahaMembership,
  hasJurnalUsaha,
  updateInfoUsaha,
} from "@/lib/usaha";
import {
  getTahunMulaiBounds,
  isJenisUsaha,
  isValidBulanMulai,
  isValidPeriodeMulai,
  isValidTahunMulai,
  type JenisUsaha,
  type UsahaMembership,
} from "@/lib/usaha-meta";

export type InfoUsahaState = {
  error?: string;
  success?: string;
  nama?: string;
  jenis?: JenisUsaha;
  tahunMulai?: number;
  bulanMulai?: number;
};

export type PegawaiState = {
  error?: string;
  success?: string;
  nama?: string;
  username?: string;
};

const USERNAME_PATTERN = /^[a-z0-9._-]{3,30}$/;
const BCRYPT_COST = 12;

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireUsaha(): Promise<{
  userId: number;
  usaha: UsahaMembership;
}> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");

  return { userId: session.id, usaha };
}

export async function updateInfoUsahaAction(
  _previousState: InfoUsahaState,
  formData: FormData,
): Promise<InfoUsahaState> {
  const { usaha } = await requireUsaha();

  if (usaha.role !== "pemilik") {
    return { error: "Hanya Pemilik yang dapat mengubah informasi usaha." };
  }

  const nama = readText(formData, "nama");
  const jenisValue = readText(formData, "jenis_usaha");
  const tahunValue = readText(formData, "tahun_mulai");
  const jenis = isJenisUsaha(jenisValue) ? jenisValue : undefined;
  const tahunMulai = /^\d{4}$/.test(tahunValue) ? Number(tahunValue) : undefined;
  const validTahun =
    tahunMulai !== undefined &&
    (tahunMulai === usaha.tahunMulai || isValidTahunMulai(tahunMulai))
      ? tahunMulai
      : undefined;
  const bulanValue = readText(formData, "bulan_mulai");
  const bulanMulai = /^\d{1,2}$/.test(bulanValue)
    ? Number(bulanValue)
    : undefined;
  const validBulan =
    bulanMulai !== undefined && isValidBulanMulai(bulanMulai)
      ? bulanMulai
      : undefined;
  const values: InfoUsahaState = {
    nama: nama || undefined,
    jenis,
    tahunMulai: validTahun,
    bulanMulai: validBulan,
  };
  const fail = (error: string): InfoUsahaState => ({ ...values, error });

  if (nama.length < 2 || nama.length > 120) {
    return fail("Nama usaha harus 2 sampai 120 karakter.");
  }
  if (!jenis) {
    return fail("Pilih jenis usaha terlebih dahulu.");
  }
  if (validTahun === undefined) {
    const { min, max } = getTahunMulaiBounds();
    return fail(`Tahun mulai usaha harus antara ${min} dan ${max}.`);
  }
  if (validBulan === undefined) {
    return fail("Bulan mulai usaha tidak valid.");
  }
  if (
    !(validTahun === usaha.tahunMulai && validBulan === usaha.bulanMulai) &&
    !isValidPeriodeMulai(validTahun, validBulan)
  ) {
    return fail("Periode awal usaha tidak boleh melewati bulan ini.");
  }
  if (validTahun !== usaha.tahunMulai || validBulan !== usaha.bulanMulai) {
    let adaJurnal = false;
    try {
      adaJurnal = await hasJurnalUsaha(usaha.id);
    } catch (error) {
      console.error("Gagal memeriksa data usaha:", error);
      return fail("Terjadi kendala saat memeriksa data usaha. Coba lagi.");
    }
    if (adaJurnal) {
      return fail(
        "Periode awal terkunci karena sudah ada saldo awal atau transaksi tercatat.",
      );
    }
  }

  try {
    await updateInfoUsaha(usaha.id, nama, jenis, validTahun, validBulan);
  } catch (error) {
    console.error("Gagal memperbarui informasi usaha:", error);
    return fail("Terjadi kendala saat menyimpan informasi usaha. Coba lagi.");
  }

  revalidatePath("/", "layout");
  return { success: "Informasi usaha tersimpan." };
}

export async function tambahPegawaiAction(
  _previousState: PegawaiState,
  formData: FormData,
): Promise<PegawaiState> {
  const { usaha } = await requireUsaha();

  const nama = readText(formData, "nama");
  const username = readText(formData, "username").toLowerCase();
  const password = readText(formData, "password");
  const values: PegawaiState = {
    nama: nama || undefined,
    username: username || undefined,
  };
  const fail = (error: string): PegawaiState => ({ ...values, error });

  if (nama.length < 2 || nama.length > 120) {
    return fail("Nama pegawai harus 2 sampai 120 karakter.");
  }
  if (!USERNAME_PATTERN.test(username)) {
    return fail(
      "Username 3 sampai 30 karakter dan hanya boleh berisi huruf, angka, titik, garis bawah, atau tanda hubung.",
    );
  }
  if (password.length < 8 || password.length > 72) {
    return fail("Password harus 8 sampai 72 karakter.");
  }

  let passwordHash: string;
  try {
    passwordHash = await bcrypt.hash(password, BCRYPT_COST);
  } catch (error) {
    console.error("Gagal mengamankan password pegawai:", error);
    return fail("Terjadi kendala saat menyimpan pegawai. Coba lagi.");
  }

  try {
    await createPegawaiForUsaha(usaha.id, nama, username, passwordHash);
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") {
      return fail("Username sudah dipakai. Pilih username lain.");
    }
    console.error("Gagal menambah pegawai:", error);
    return fail("Terjadi kendala saat menambah pegawai. Coba lagi.");
  }

  revalidatePath("/pengaturan");
  return {
    success: `Pegawai ${nama} ditambahkan dan bisa langsung login sebagai Admin.`,
  };
}
