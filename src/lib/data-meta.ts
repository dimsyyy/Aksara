import type { JenisUsaha } from "./usaha-meta";

export const JENIS_DATA = [
  "pelanggan",
  "supplier",
  "bank",
  "kategori",
  "barang",
  "aset",
  "saldo_awal",
] as const;
export type JenisData = (typeof JENIS_DATA)[number];

export const JENIS_DATA_LABELS: Record<JenisData, string> = {
  pelanggan: "Pelanggan",
  supplier: "Supplier",
  bank: "Bank",
  kategori: "Kategori",
  barang: "Barang",
  aset: "Aset",
  saldo_awal: "Saldo Awal",
};

export const JENIS_KATEGORI = ["pendapatan", "beban"] as const;
export type JenisKategori = (typeof JENIS_KATEGORI)[number];

export const JENIS_KATEGORI_LABELS: Record<JenisKategori, string> = {
  pendapatan: "Pendapatan",
  beban: "Beban",
};

export type Bank = {
  id: number;
  nama: string;
  nomorRekening: string;
  atasNama: string;
};

export type Kategori = {
  id: number;
  nama: string;
  jenis: JenisKategori;
};

export type Barang = {
  id: number;
  nama: string;
  satuan: string;
  harga: number;
};

export type Aset = {
  id: number;
  nama: string;
  kelompok: KelompokAset;
  subKelompok: string;
  masaManfaat: number;
  tanggalPerolehan: string;
  hargaPerolehan: number;
  keterangan: string;
};

export const KELOMPOK_ASET = [
  "Kelompok I",
  "Kelompok II",
  "Kelompok III",
  "Bangunan",
  "Lainnya",
] as const;
export type KelompokAset = (typeof KELOMPOK_ASET)[number];

export function isKelompokAset(value: unknown): value is KelompokAset {
  return (
    typeof value === "string" &&
    (KELOMPOK_ASET as readonly string[]).includes(value)
  );
}

export function isJenisData(value: unknown): value is JenisData {
  return (
    value === "pelanggan" ||
    value === "supplier" ||
    value === "bank" ||
    value === "kategori" ||
    value === "barang" ||
    value === "aset" ||
    value === "saldo_awal"
  );
}

export function isJenisKategori(value: unknown): value is JenisKategori {
  return value === "pendapatan" || value === "beban";
}

export function getBarangLabel(jenis: JenisUsaha) {
  if (jenis === "pertanian") return "Hasil";
  if (jenis === "perorangan") return "Barang/Jasa";
  return "Barang";
}

export function getBarangDescription(jenis: JenisUsaha) {
  if (jenis === "pertanian") {
    return "Hasil panen atau produk pertanian yang dihasilkan usaha ini.";
  }
  if (jenis === "perorangan") {
    return "Barang atau jasa yang ditawarkan usaha ini.";
  }
  return "Barang yang dijual atau dipakai usaha ini.";
}

export function getTabLabel(jenis: JenisData, usaha: JenisUsaha) {
  return jenis === "barang" ? getBarangLabel(usaha) : JENIS_DATA_LABELS[jenis];
}
