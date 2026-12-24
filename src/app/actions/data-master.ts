"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getSession } from "@/lib/auth";
import { createBank, deleteBank, updateBank } from "@/lib/bank";
import { createBarang, deleteBarang, updateBarang } from "@/lib/barang";
import {
  isJenisKategori,
  JENIS_KATEGORI_LABELS,
  type JenisKategori,
} from "@/lib/data-meta";
import {
  createKategori,
  deleteKategori,
  updateKategori,
} from "@/lib/kategori";
import { getUsahaMembership } from "@/lib/usaha";
import type { UsahaMembership } from "@/lib/usaha-meta";

export type BankFormState = {
  error?: string;
  success?: string;
  nama?: string;
  nomorRekening?: string;
  atasNama?: string;
};

export type KategoriFormState = {
  error?: string;
  success?: string;
  nama?: string;
  jenis?: JenisKategori;
};

export type BarangFormState = {
  error?: string;
  success?: string;
  nama?: string;
  satuan?: string;
  harga?: string;
};

export type HapusMasterState = {
  error?: string;
  success?: string;
};

const REKENING_PATTERN = /^[-0-9.\s]+$/;
const HARGA_PATTERN = /^\d{1,12}$/;
const MAKS_HARGA = 999_999_999_999;

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

function readEditId(formData: FormData) {
  const raw = readText(formData, "id");
  if (!raw) return { isEdit: false, id: null as number | null, valid: true };
  const id = Number(raw);
  const valid = Number.isSafeInteger(id) && id > 0;
  return { isEdit: true, id: valid ? id : null, valid };
}

async function requireUsaha(): Promise<UsahaMembership> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");
  return usaha;
}

export async function simpanBankAction(
  _previousState: BankFormState,
  formData: FormData,
): Promise<BankFormState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  const nama = readText(formData, "nama");
  const nomorRekening = readText(formData, "nomor_rekening");
  const atasNama = readText(formData, "atas_nama");
  const values: BankFormState = {
    nama: nama || undefined,
    nomorRekening: nomorRekening || undefined,
    atasNama: atasNama || undefined,
  };
  const fail = (error: string): BankFormState => ({ ...values, error });

  if (!valid) return fail("Data bank tidak ditemukan.");
  if (nama.length < 2 || nama.length > 120) {
    return fail("Nama bank harus 2 sampai 120 karakter.");
  }
  if (nomorRekening.length > 50) {
    return fail("Nomor rekening maksimal 50 karakter.");
  }
  if (nomorRekening && !REKENING_PATTERN.test(nomorRekening)) {
    return fail("Nomor rekening hanya boleh berisi angka dan tanda - .");
  }
  if (atasNama.length > 120) {
    return fail("Atas nama maksimal 120 karakter.");
  }

  try {
    if (isEdit) {
      const updated = await updateBank(
        usaha.id,
        id as number,
        nama,
        nomorRekening,
        atasNama,
      );
      if (!updated) return fail("Data bank tidak ditemukan.");
    } else {
      await createBank(usaha.id, nama, nomorRekening, atasNama);
    }
  } catch (error) {
    console.error("Gagal menyimpan data bank:", error);
    return fail("Terjadi kendala saat menyimpan data bank. Coba lagi.");
  }

  revalidatePath("/data");
  return {
    success: isEdit ? "Data bank diperbarui." : `Bank ${nama} ditambahkan.`,
  };
}

export async function hapusBankAction(
  _previousState: HapusMasterState,
  formData: FormData,
): Promise<HapusMasterState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  if (!isEdit || !valid) return { error: "Data bank tidak ditemukan." };

  try {
    const deleted = await deleteBank(usaha.id, id as number);
    if (!deleted) return { error: "Data bank tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus data bank:", error);
    return { error: "Terjadi kendala saat menghapus data bank. Coba lagi." };
  }

  revalidatePath("/data");
  return { success: "Data bank dihapus." };
}

export async function simpanKategoriAction(
  _previousState: KategoriFormState,
  formData: FormData,
): Promise<KategoriFormState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  const nama = readText(formData, "nama");
  const jenisRaw = readText(formData, "jenis");
  const jenis = isJenisKategori(jenisRaw) ? jenisRaw : undefined;
  const values: KategoriFormState = {
    nama: nama || undefined,
    jenis,
  };
  const fail = (error: string): KategoriFormState => ({ ...values, error });

  if (!valid) return fail("Data kategori tidak ditemukan.");
  if (nama.length < 2 || nama.length > 120) {
    return fail("Nama kategori harus 2 sampai 120 karakter.");
  }
  if (!jenis) return fail("Pilih jenis kategori terlebih dahulu.");

  try {
    if (isEdit) {
      const updated = await updateKategori(
        usaha.id,
        id as number,
        nama,
        jenis,
      );
      if (!updated) return fail("Data kategori tidak ditemukan.");
    } else {
      await createKategori(usaha.id, nama, jenis);
    }
  } catch (error) {
    const code = (error as { code?: string }).code;
    if (code === "ER_DUP_ENTRY") {
      return fail(
        `Kategori dengan nama itu sudah ada untuk jenis ${JENIS_KATEGORI_LABELS[jenis].toLowerCase()}.`,
      );
    }
    console.error("Gagal menyimpan data kategori:", error);
    return fail("Terjadi kendala saat menyimpan data kategori. Coba lagi.");
  }

  revalidatePath("/data");
  return {
    success: isEdit
      ? "Data kategori diperbarui."
      : `Kategori ${nama} ditambahkan.`,
  };
}

export async function hapusKategoriAction(
  _previousState: HapusMasterState,
  formData: FormData,
): Promise<HapusMasterState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  if (!isEdit || !valid) return { error: "Data kategori tidak ditemukan." };

  try {
    const deleted = await deleteKategori(usaha.id, id as number);
    if (!deleted) return { error: "Data kategori tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus data kategori:", error);
    return {
      error: "Terjadi kendala saat menghapus data kategori. Coba lagi.",
    };
  }

  revalidatePath("/data");
  return { success: "Data kategori dihapus." };
}

export async function simpanBarangAction(
  _previousState: BarangFormState,
  formData: FormData,
): Promise<BarangFormState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  const nama = readText(formData, "nama");
  const satuan = readText(formData, "satuan");
  const hargaRaw = readText(formData, "harga");
  const values: BarangFormState = {
    nama: nama || undefined,
    satuan: satuan || undefined,
    harga: hargaRaw || undefined,
  };
  const fail = (error: string): BarangFormState => ({ ...values, error });

  if (!valid) return fail("Data barang tidak ditemukan.");
  if (nama.length < 2 || nama.length > 120) {
    return fail("Nama barang atau hasil harus 2 sampai 120 karakter.");
  }
  if (satuan.length > 30) {
    return fail("Satuan maksimal 30 karakter.");
  }
  if (hargaRaw && !HARGA_PATTERN.test(hargaRaw)) {
    return fail("Harga harus berupa angka bulat 0 atau lebih.");
  }
  const harga = hargaRaw ? Number(hargaRaw) : 0;
  if (!Number.isSafeInteger(harga) || harga < 0 || harga > MAKS_HARGA) {
    return fail("Harga tidak boleh lebih dari 999.999.999.999.");
  }

  try {
    if (isEdit) {
      const updated = await updateBarang(
        usaha.id,
        id as number,
        nama,
        satuan,
        harga,
      );
      if (!updated) return fail("Data barang tidak ditemukan.");
    } else {
      await createBarang(usaha.id, nama, satuan, harga);
    }
  } catch (error) {
    console.error("Gagal menyimpan data barang:", error);
    return fail("Terjadi kendala saat menyimpan data barang. Coba lagi.");
  }

  revalidatePath("/data");
  return {
    success: isEdit
      ? "Data barang diperbarui."
      : `Data ${nama} ditambahkan.`,
  };
}

export async function hapusBarangAction(
  _previousState: HapusMasterState,
  formData: FormData,
): Promise<HapusMasterState> {
  const usaha = await requireUsaha();
  const { isEdit, id, valid } = readEditId(formData);
  if (!isEdit || !valid) return { error: "Data barang tidak ditemukan." };

  try {
    const deleted = await deleteBarang(usaha.id, id as number);
    if (!deleted) return { error: "Data barang tidak ditemukan." };
  } catch (error) {
    console.error("Gagal menghapus data barang:", error);
    return {
      error: "Terjadi kendala saat menghapus data barang. Coba lagi.",
    };
  }

  revalidatePath("/data");
  return { success: "Data barang dihapus." };
}
