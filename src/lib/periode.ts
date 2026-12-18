export const PERIODE_KEYS = [
  "bulan_ini",
  "bulan_lalu",
  "tiga_bulan",
  "tahun_ini",
] as const;

export type PeriodeKey = (typeof PERIODE_KEYS)[number];

export const PERIODE_OPTIONS: Array<{ value: PeriodeKey; label: string }> = [
  { value: "bulan_ini", label: "Bulan ini" },
  { value: "bulan_lalu", label: "Bulan lalu" },
  { value: "tiga_bulan", label: "3 bulan terakhir" },
  { value: "tahun_ini", label: "Tahun ini" },
];

export type PeriodeRange = {
  key: PeriodeKey;
  label: string;
  rangeLabel: string;
  start: string;
  end: string;
  bucket: "hari" | "bulan";
  bucketLabel: string;
  chartCaption: string;
};

export type ChartPoint = {
  key: string;
  label: string;
  pendapatan: number;
  pengeluaran: number;
};

const tanggalFormatter = new Intl.DateTimeFormat("id-ID", {
  day: "numeric",
  month: "long",
  year: "numeric",
});

const bulanPendekFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "short",
});

const bulanPanjangFormatter = new Intl.DateTimeFormat("id-ID", {
  month: "long",
  year: "numeric",
});

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function isPeriodeKey(value: unknown): value is PeriodeKey {
  return (
    value === "bulan_ini" ||
    value === "bulan_lalu" ||
    value === "tiga_bulan" ||
    value === "tahun_ini"
  );
}

export function resolvePeriode(
  value: unknown,
  now = new Date(),
): PeriodeRange {
  const key: PeriodeKey = isPeriodeKey(value) ? value : "bulan_ini";
  const today = startOfDay(now);
  const year = today.getFullYear();
  const month = today.getMonth();

  let start: Date;
  let end = today;

  if (key === "bulan_lalu") {
    start = new Date(year, month - 1, 1);
    end = new Date(year, month, 0);
  } else if (key === "tiga_bulan") {
    start = new Date(year, month - 2, 1);
  } else if (key === "tahun_ini") {
    start = new Date(year, 0, 1);
  } else {
    start = new Date(year, month, 1);
  }

  const bucket = key === "bulan_ini" || key === "bulan_lalu" ? "hari" : "bulan";
  const rangeLabel = `${tanggalFormatter.format(start)} – ${tanggalFormatter.format(end)}`;
  const bucketLabel = bucket === "hari" ? "per hari" : "per bulan";

  return {
    key,
    label: PERIODE_OPTIONS.find((option) => option.value === key)?.label ?? "Bulan ini",
    rangeLabel,
    start: toDateString(start),
    end: toDateString(end),
    bucket,
    bucketLabel,
    chartCaption: `Pendapatan dan pengeluaran ${bucketLabel} pada ${rangeLabel}.`,
  };
}

export function buildChartPoints(range: PeriodeRange): ChartPoint[] {
  const points: ChartPoint[] = [];
  const start = parseLocalDate(range.start);
  const end = parseLocalDate(range.end);

  if (range.bucket === "hari") {
    for (
      let current = new Date(start);
      current <= end;
      current.setDate(current.getDate() + 1)
    ) {
      const key = toDateString(current);
      points.push({
        key,
        label: String(current.getDate()),
        pendapatan: 0,
        pengeluaran: 0,
      });
    }
    return points;
  }

  for (
    let current = new Date(start.getFullYear(), start.getMonth(), 1);
    current <= end;
    current = new Date(current.getFullYear(), current.getMonth() + 1, 1)
  ) {
    const key = `${current.getFullYear()}-${String(current.getMonth() + 1).padStart(2, "0")}`;
    const label =
      start.getFullYear() === end.getFullYear()
        ? bulanPendekFormatter.format(current)
        : bulanPanjangFormatter.format(current);
    points.push({ key, label, pendapatan: 0, pengeluaran: 0 });
  }

  return points;
}

function parseLocalDate(value: string) {
  const [year, month, day] = value.split("-").map(Number);
  return new Date(year, month - 1, day);
}
