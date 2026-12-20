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

export type UsahaMembership = {
  id: number;
  nama: string;
  jenis: JenisUsaha;
  tahunMulai: number;
  role: Role;
};
