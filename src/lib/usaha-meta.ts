import type { Role } from "./roles";

export const JENIS_USAHA = ["perdagangan", "pertanian", "perorangan"] as const;
export type JenisUsaha = (typeof JENIS_USAHA)[number];

export const JENIS_USAHA_LABELS: Record<JenisUsaha, string> = {
  perdagangan: "Perdagangan",
  pertanian: "Pertanian",
  perorangan: "Perorangan",
};

export function isJenisUsaha(value: unknown): value is JenisUsaha {
  return (
    value === "perdagangan" ||
    value === "pertanian" ||
    value === "perorangan"
  );
}

export const TAHUN_MULAI_MAX_MUNDUR = 5;

export const NAMA_BULAN = [
  "Januari",
  "Februari",
  "Maret",
  "April",
  "Mei",
  "Juni",
  "Juli",
  "Agustus",
  "September",
  "Oktober",
  "November",
  "Desember",
] as const;

export function getTahunMulaiBounds(now = new Date()) {
  const currentYear = now.getFullYear();
  return {
    min: currentYear - TAHUN_MULAI_MAX_MUNDUR,
    max: currentYear,
  };
}

export function getTahunMulaiOptions(now = new Date()): number[] {
  const { min, max } = getTahunMulaiBounds(now);
  const options: number[] = [];
  for (let tahun = max; tahun >= min; tahun -= 1) {
    options.push(tahun);
  }
  return options;
}

export function isValidTahunMulai(value: number, now = new Date()): boolean {
  const { min, max } = getTahunMulaiBounds(now);
  return Number.isInteger(value) && value >= min && value <= max;
}

export function isValidBulanMulai(value: number): boolean {
  return Number.isInteger(value) && value >= 1 && value <= 12;
}

export function isValidPeriodeMulai(
  tahunMulai: number,
  bulanMulai: number,
  now = new Date(),
): boolean {
  if (!isValidTahunMulai(tahunMulai, now) || !isValidBulanMulai(bulanMulai)) {
    return false;
  }
  return (
    new Date(tahunMulai, bulanMulai - 1, 1) <=
    new Date(now.getFullYear(), now.getMonth(), 1)
  );
}

export function getTanggalMulaiUsaha(
  tahunMulai: number,
  bulanMulai: number,
): string {
  return `${tahunMulai}-${String(bulanMulai).padStart(2, "0")}-01`;
}

export function getTanggalSaldoAwal(
  tahunMulai: number,
  bulanMulai: number,
): string {
  const date = new Date(tahunMulai, bulanMulai - 1, 0);
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export function formatMulaiUsaha(
  tahunMulai: number,
  bulanMulai: number,
): string {
  return `${NAMA_BULAN[bulanMulai - 1] ?? bulanMulai} ${tahunMulai}`;
}

export type UsahaMembership = {
  id: number;
  nama: string;
  jenis: JenisUsaha;
  tahunMulai: number;
  bulanMulai: number;
  role: Role;
};
