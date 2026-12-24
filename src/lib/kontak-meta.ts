export const JENIS_KONTAK = ["pelanggan", "supplier"] as const;
export type JenisKontak = (typeof JENIS_KONTAK)[number];

export const JENIS_KONTAK_LABELS: Record<JenisKontak, string> = {
  pelanggan: "Pelanggan",
  supplier: "Supplier",
};

export const JENIS_KONTAK_DESCRIPTIONS: Record<JenisKontak, string> = {
  pelanggan: "Orang atau badan yang membeli barang atau jasa dari usaha ini.",
  supplier: "Pemasok barang, bahan, atau jasa untuk usaha ini.",
};

export type Kontak = {
  id: number;
  nama: string;
  telepon: string;
  alamat: string;
};

export function isJenisKontak(value: unknown): value is JenisKontak {
  return value === "pelanggan" || value === "supplier";
}
