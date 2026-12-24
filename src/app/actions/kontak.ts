"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import {
  createKontak,
  deleteKontak,
  updateKontak,
} from "@/lib/kontak";
import {
  isJenisKontak,
  JENIS_KONTAK_LABELS,
  type JenisKontak,
} from "@/lib/kontak-meta";
import { getUsahaMembership } from "@/lib/usaha";
import type { UsahaMembership } from "@/lib/usaha-meta";

export type KontakFormState = {
  error?: string;
  success?: string;
  jenis?: JenisKontak;
  nama?: string;
  telepon?: string;
  alamat?: string;
};

export type HapusKontakState = {
  error?: string;
  success?: string;
};

const TELEPON_PATTERN = /^[-0-9+().\s]+$/;

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

async function requireUsaha(): Promise<UsahaMembership> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");
  return usaha;
}

function parseKontak(formData: FormData) {
  const jenisRaw = readText(formData, "jenis");
  const jenis = isJenisKontak(jenisRaw) ? jenisRaw : undefined;
  const nama = readText(formData, "nama");
  const telepon = readText(formData, "telepon");
  const alamat = readText(formData, "alamat");
  const values: KontakFormState = {
    jenis,
    nama: nama || undefined,
    telepon: telepon || undefined,
    alamat: alamat || undefined,
  };

  if (!jenis) {
    return { values, jenis, nama, telepon, alamat, error: "Jenis data belum dipilih." };
  }
  const label = JENIS_KONTAK_LABELS[jenis].toLowerCase();
  if (nama.length < 2 || nama.length > 120) {
    return {
      values,
      jenis,
      nama,
      telepon,
      alamat,
      error: `Nama ${label} harus 2 sampai 120 karakter.`,
    };
  }
  if (telepon.length > 30) {
    return {
      values,
      jenis,
      nama,
      telepon,
      alamat,
      error: "Nomor telepon maksimal 30 karakter.",
    };
  }
  if (telepon && !TELEPON_PATTERN.test(telepon)) {
    return {
      values,
      jenis,
      nama,
      telepon,
      alamat,
      error: "Nomor telepon hanya boleh berisi angka dan tanda + - ( ) .",
    };
  }
  if (alamat.length > 255) {
    return {
      values,
      jenis,
      nama,
      telepon,
      alamat,
      error: "Alamat maksimal 255 karakter.",
    };
  }

  return { values, jenis, nama, telepon, alamat, error: undefined };
}

export async function tambahKontakAction(
  _previousState: KontakFormState,
  formData: FormData,
): Promise<KontakFormState> {
  const usaha = await requireUsaha();
  const parsed = parseKontak(formData);
  if (parsed.error || !parsed.jenis) {
    return { ...parsed.values, error: parsed.error };
  }

  try {
    await createKontak(
      usaha.id,
      parsed.jenis,
      parsed.nama,
      parsed.telepon,
      parsed.alamat,
    );
  } catch (error) {
    console.error("Gagal menambah data kontak:", error);
    return {
      ...parsed.values,
      error: "Terjadi kendala saat menyimpan data. Coba lagi.",
    };
  }

  revalidatePath("/data");
  return {
    success: `${JENIS_KONTAK_LABELS[parsed.jenis]} ${parsed.nama} ditambahkan.`,
  };
}

export async function ubahKontakAction(
  _previousState: KontakFormState,
  formData: FormData,
): Promise<KontakFormState> {
  const usaha = await requireUsaha();
  const id = Number(readText(formData, "id"));
  const parsed = parseKontak(formData);
  if (parsed.error || !parsed.jenis) {
    return { ...parsed.values, error: parsed.error };
  }
  if (!Number.isSafeInteger(id) || id <= 0) {
    return { ...parsed.values, error: "Data tidak ditemukan." };
  }

  try {
    const updated = await updateKontak(
      usaha.id,
      id,
      parsed.jenis,
      parsed.nama,
      parsed.telepon,
      parsed.alamat,
    );
    if (!updated) {
      return { ...parsed.values, error: "Data tidak ditemukan." };
    }
  } catch (error) {
    console.error("Gagal memperbarui data kontak:", error);
    return {
      ...parsed.values,
      error: "Terjadi kendala saat menyimpan data. Coba lagi.",
    };
  }

  revalidatePath("/data");
  return { success: "Data diperbarui." };
}

export async function hapusKontakAction(
  _previousState: HapusKontakState,
  formData: FormData,
): Promise<HapusKontakState> {
  const usaha = await requireUsaha();
  const id = Number(readText(formData, "id"));
  const jenisRaw = readText(formData, "jenis");
  const jenis = isJenisKontak(jenisRaw) ? jenisRaw : undefined;
  if (!Number.isSafeInteger(id) || id <= 0 || !jenis) {
    return { error: "Data tidak ditemukan." };
  }

  try {
    const deleted = await deleteKontak(usaha.id, id, jenis);
    if (!deleted) {
      return { error: "Data tidak ditemukan." };
    }
  } catch (error) {
    console.error("Gagal menghapus data kontak:", error);
    return { error: "Terjadi kendala saat menghapus data. Coba lagi." };
  }

  revalidatePath("/data");
  return { success: "Data dihapus." };
}
