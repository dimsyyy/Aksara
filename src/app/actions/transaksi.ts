"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { getUsahaMembership } from "@/lib/usaha";
import { listAkunByUsaha } from "@/lib/akun";
import {
  formatMulaiUsaha,
  getTanggalMulaiUsaha,
  type UsahaMembership,
} from "@/lib/usaha-meta";
import {
  createTransaksi,
  deleteTransaksi,
  getArahTransaksi,
  isJenisTransaksi,
  TRANSAKSI_CONFIG,
  type JenisTransaksi,
} from "@/lib/transaksi";

export type TransaksiFormState = {
  error?: string;
  success?: string;
  jenis?: JenisTransaksi;
  tanggal?: string;
  keterangan?: string;
  nominal?: string;
  akunUtama?: string;
  akunLawan?: string;
};

export type HapusTransaksiState = {
  error?: string;
  success?: string;
};

const NOMINAL_PATTERN = /^\d{1,12}$/;
const TANGGAL_PATTERN = /^\d{4}-\d{2}-\d{2}$/;
const MAKS_NOMINAL = 999_999_999_999;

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

function isValidTanggal(value: string) {
  if (!TANGGAL_PATTERN.test(value)) return false;
  const [year, month, day] = value.split("-").map(Number);
  const date = new Date(year, month - 1, day);
  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export async function createTransaksiAction(
  _previousState: TransaksiFormState,
  formData: FormData,
): Promise<TransaksiFormState> {
  const { userId, usaha } = await requireUsaha();

  const jenisRaw = readText(formData, "jenis");
  const tanggal = readText(formData, "tanggal");
  const keterangan = readText(formData, "keterangan");
  const nominalRaw = readText(formData, "nominal");
  const akunKasRaw = readText(formData, "akun_utama");
  const akunLawanRaw = readText(formData, "akun_lawan");

  const values: TransaksiFormState = {
    jenis: isJenisTransaksi(jenisRaw) ? jenisRaw : undefined,
    tanggal: tanggal || undefined,
    keterangan: keterangan || undefined,
    nominal: nominalRaw || undefined,
    akunUtama: akunKasRaw || undefined,
    akunLawan: akunLawanRaw || undefined,
  };
  const fail = (error: string): TransaksiFormState => ({ ...values, error });

  if (!isJenisTransaksi(jenisRaw)) {
    return fail("Jenis transaksi belum dipilih.");
  }
  const jenis = jenisRaw;

  if (!isValidTanggal(tanggal)) {
    return fail("Tanggal transaksi belum benar.");
  }
  const today = toDateString(new Date());
  const tanggalMulai = getTanggalMulaiUsaha(
    usaha.tahunMulai,
    usaha.bulanMulai,
  );
  if (tanggal < tanggalMulai) {
    return fail(
      `Tanggal tidak boleh sebelum periode awal usaha (${formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)}).`,
    );
  }
  if (tanggal > today) {
    return fail("Tanggal transaksi tidak boleh melewati hari ini.");
  }

  if (!keterangan) {
    return fail("Keterangan transaksi wajib diisi.");
  }
  if (keterangan.length > 255) {
    return fail("Keterangan maksimal 255 karakter.");
  }

  if (!NOMINAL_PATTERN.test(nominalRaw)) {
    return fail("Nominal harus berupa angka bulat lebih dari 0.");
  }
  const nominal = Number(nominalRaw);
  if (!Number.isSafeInteger(nominal) || nominal <= 0 || nominal > MAKS_NOMINAL) {
    return fail("Nominal harus lebih dari 0 dan tidak lebih dari 999.999.999.999.");
  }

  const akunUtamaId = Number(akunKasRaw);
  const akunLawanId = Number(akunLawanRaw);
  if (!Number.isInteger(akunUtamaId) || !Number.isInteger(akunLawanId)) {
    return fail("Akun transaksi belum dipilih.");
  }

  const akun = await listAkunByUsaha(usaha.id);
  const utama = akun.find((item) => item.id === akunUtamaId);
  const lawan = akun.find((item) => item.id === akunLawanId);
  const config = TRANSAKSI_CONFIG[jenis];

  if (!utama || !config.utama(utama)) {
    return fail("Akun utama tidak sesuai dengan jenis transaksi.");
  }
  if (!lawan || !config.lawan(lawan)) {
    return fail("Akun lawan tidak sesuai dengan jenis transaksi.");
  }

  const arah = getArahTransaksi(jenis, utama, lawan);
  if (!arah) {
    return fail("Akun lawan tidak sesuai dengan jenis transaksi.");
  }

  try {
    await createTransaksi({
      usahaId: usaha.id,
      userId,
      tanggal,
      keterangan,
      nominal,
      debitAkunId: arah.debitAkunId,
      kreditAkunId: arah.kreditAkunId,
    });
  } catch (error) {
    console.error("Gagal menyimpan transaksi:", error);
    return fail("Terjadi kendala saat menyimpan transaksi. Coba lagi.");
  }

  revalidatePath("/transaksi");
  revalidatePath("/dashboard");
  return { success: "Transaksi tersimpan." };
}

export async function deleteTransaksiAction(
  _previousState: HapusTransaksiState,
  formData: FormData,
): Promise<HapusTransaksiState> {
  const { usaha } = await requireUsaha();

  if (usaha.role !== "pemilik") {
    return { error: "Hanya Pemilik yang dapat menghapus transaksi." };
  }

  const id = Number(readText(formData, "id"));
  if (!Number.isInteger(id) || id <= 0) {
    return { error: "Transaksi tidak ditemukan." };
  }

  try {
    const deleted = await deleteTransaksi(usaha.id, id);
    if (!deleted) {
      return { error: "Transaksi tidak ditemukan." };
    }
  } catch (error) {
    console.error("Gagal menghapus transaksi:", error);
    return { error: "Terjadi kendala saat menghapus transaksi. Coba lagi." };
  }

  revalidatePath("/transaksi");
  revalidatePath("/dashboard");
  return { success: "Transaksi dihapus." };
}
