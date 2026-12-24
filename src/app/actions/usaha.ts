"use server";

import { redirect } from "next/navigation";
import { getSession, setActiveUsaha } from "@/lib/auth";
import {
  createUsahaForUser,
  getUsahaMembership,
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

export type UsahaFormState = {
  error?: string;
  nama?: string;
  jenis?: JenisUsaha;
  tahunMulai?: number;
  bulanMulai?: number;
};

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function createUsahaAction(
  _previousState: UsahaFormState,
  formData: FormData,
): Promise<UsahaFormState> {
  const session = await getSession();
  if (!session) redirect("/login");

  const nama = readText(formData, "nama");
  const jenisValue = formData.get("jenis_usaha");
  const jenis = isJenisUsaha(jenisValue) ? jenisValue : undefined;
  const tahunValue = readText(formData, "tahun_mulai");
  const tahunMulai = /^\d{4}$/.test(tahunValue)
    ? Number(tahunValue)
    : undefined;
  const validTahun =
    tahunMulai !== undefined && isValidTahunMulai(tahunMulai)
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
  const values: UsahaFormState = {
    nama: nama || undefined,
    jenis,
    tahunMulai: validTahun,
    bulanMulai: validBulan,
  };
  const fail = (error: string): UsahaFormState => ({ ...values, error });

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
  if (!isValidPeriodeMulai(validTahun, validBulan)) {
    return fail("Periode awal usaha tidak boleh melewati bulan ini.");
  }

  let usahaId: number;
  try {
    usahaId = await createUsahaForUser(
      session.id,
      nama,
      jenis,
      validTahun,
      validBulan,
    );
  } catch (error) {
    console.error("Gagal membuat usaha:", error);
    return fail("Terjadi kendala saat membuat usaha. Coba lagi.");
  }

  let activated = false;
  try {
    activated = await setActiveUsaha(usahaId);
  } catch (error) {
    console.error("Gagal memilih usaha aktif:", error);
    return fail(
      "Usaha sudah dibuat, tetapi gagal membuka dashboard. Pilih usaha dari daftar.",
    );
  }

  if (!activated) redirect("/login");
  redirect("/dashboard");
}

export async function selectUsahaAction(formData: FormData) {
  const session = await getSession();
  if (!session) redirect("/login");

  const usahaId = Number(formData.get("usahaId"));
  if (!Number.isSafeInteger(usahaId) || usahaId <= 0) {
    redirect("/usaha?error=akses");
  }

  let membership: UsahaMembership | null = null;
  try {
    membership = await getUsahaMembership(session.id, usahaId);
  } catch (error) {
    console.error("Gagal memeriksa akses usaha:", error);
    redirect("/usaha?error=gangguan");
  }

  if (!membership) redirect("/usaha?error=akses");

  let activated = false;
  try {
    activated = await setActiveUsaha(membership.id);
  } catch (error) {
    console.error("Gagal memilih usaha aktif:", error);
    redirect("/usaha?error=gangguan");
  }

  if (!activated) redirect("/login");
  redirect("/dashboard");
}
