export const ROLES = ["pemilik", "admin"] as const;
export type Role = (typeof ROLES)[number];

export const ROLE_LABELS: Record<Role, string> = {
  pemilik: "Pemilik",
  admin: "Admin",
};

export function isRole(value: unknown): value is Role {
  return value === "pemilik" || value === "admin";
}
