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

export type UsahaMembership = {
  id: number;
  nama: string;
  jenis: JenisUsaha;
  role: Role;
};
