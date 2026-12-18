export const TIPE_AKUN = [
  "aset",
  "kewajiban",
  "ekuitas",
  "pendapatan",
  "beban",
] as const;

export type TipeAkun = (typeof TIPE_AKUN)[number];

export const TIPE_AKUN_LABELS: Record<TipeAkun, string> = {
  aset: "Aset",
  kewajiban: "Kewajiban",
  ekuitas: "Ekuitas",
  pendapatan: "Pendapatan",
  beban: "Beban",
};

export const TIPE_AKUN_DESCRIPTIONS: Record<TipeAkun, string> = {
  aset: "Harta dan sumber daya usaha.",
  kewajiban: "Utang dan kewajiban kepada pihak lain.",
  ekuitas: "Modal dan klaim pemilik.",
  pendapatan: "Penghasilan dari kegiatan usaha.",
  beban: "Biaya yang dikeluarkan untuk usaha.",
};

export const SALDO_NORMAL = ["debit", "kredit"] as const;
export type SaldoNormal = (typeof SALDO_NORMAL)[number];

export const SALDO_NORMAL_LABELS: Record<SaldoNormal, string> = {
  debit: "Debit",
  kredit: "Kredit",
};

export function isTipeAkun(value: unknown): value is TipeAkun {
  return value === "aset" || value === "kewajiban" || value === "ekuitas" || value === "pendapatan" || value === "beban";
}

export function isSaldoNormal(value: unknown): value is SaldoNormal {
  return value === "debit" || value === "kredit";
}

export type Akun = {
  id: number;
  kode: string;
  nama: string;
  tipe: TipeAkun;
  saldoNormal: SaldoNormal;
  isKas: boolean;
};
