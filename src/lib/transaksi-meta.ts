export const JENIS_TRANSAKSI = [
  "penjualan_tunai",
  "modal",
  "pembelian_tunai",
  "beban",
] as const;
export type JenisTransaksi = (typeof JENIS_TRANSAKSI)[number];

export const JENIS_TRANSAKSI_LABELS: Record<JenisTransaksi, string> = {
  penjualan_tunai: "Penjualan tunai",
  modal: "Modal pemilik",
  pembelian_tunai: "Pembelian tunai",
  beban: "Beban",
};

export function isJenisTransaksi(value: unknown): value is JenisTransaksi {
  return (
    value === "penjualan_tunai" ||
    value === "modal" ||
    value === "pembelian_tunai" ||
    value === "beban"
  );
}
