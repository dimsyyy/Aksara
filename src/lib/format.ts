const rupiahFormatter = new Intl.NumberFormat("id-ID", {
  style: "currency",
  currency: "IDR",
  maximumFractionDigits: 0,
});

const tanggalPendekFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "short",
  year: "numeric",
});

const tanggalPanjangFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

export function formatRupiah(value: number) {
  return rupiahFormatter.format(Math.round(value));
}

export function formatCompactRupiah(value: number) {
  const abs = Math.abs(value);
  const sign = value < 0 ? "-" : "";

  if (abs >= 1_000_000_000) {
    return `${sign}Rp${formatDecimal(abs / 1_000_000_000)} M`;
  }
  if (abs >= 1_000_000) {
    return `${sign}Rp${formatDecimal(abs / 1_000_000)} jt`;
  }
  if (abs >= 1_000) {
    return `${sign}Rp${formatDecimal(abs / 1_000)} rb`;
  }

  return formatRupiah(value);
}

function formatDecimal(value: number) {
  return new Intl.NumberFormat("id-ID", {
    maximumFractionDigits: 1,
  }).format(value);
}

export function parseDateOnly(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}

export function formatTanggalPendek(value: string) {
  return tanggalPendekFormatter.format(parseDateOnly(value));
}

export function formatTanggalPanjang(value: string) {
  return tanggalPanjangFormatter.format(parseDateOnly(value));
}
