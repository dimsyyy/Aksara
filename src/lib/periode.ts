export const PERIODE_BULAN_TERAKHIR = [1, 3, 5] as const;
export type BulanTerakhir = (typeof PERIODE_BULAN_TERAKHIR)[number];

export type PeriodeOption = {
  value: string;
  label: string;
};

export type PeriodeGroup = {
  label: string;
  options: PeriodeOption[];
};

export type PeriodeRange = {
  key: string;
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

const DEFAULT_PERIODE = "1_bulan";
const LEGACY_TAHUN_INI = "tahun_ini";
const LEGACY_BULAN_INI = "bulan_ini";
const LEGACY_BULAN_LALU = "bulan_lalu";
const LEGACY_TIGA_BULAN = "tiga_bulan";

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

const LABEL_BULAN: Record<BulanTerakhir, string> = {
  1: "1 bulan terakhir",
  3: "3 bulan terakhir",
  5: "5 bulan terakhir",
};

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

function startOfDay(date: Date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

export function getPeriodeGroups(
  tahunMulai: number,
  now = new Date(),
): PeriodeGroup[] {
  const currentYear = now.getFullYear();
  const startYear = Math.min(tahunMulai, currentYear);

  const tahunOptions: PeriodeOption[] = [];
  for (let tahun = startYear; tahun <= currentYear; tahun += 1) {
    tahunOptions.push({
      value: `tahun_${tahun}`,
      label: String(tahun),
    });
  }

  return [
    {
      label: "Periode terakhir",
      options: PERIODE_BULAN_TERAKHIR.map((bulan) => ({
        value: `${bulan}_bulan`,
        label: LABEL_BULAN[bulan],
      })),
    },
    {
      label: "Tahun usaha",
      options: tahunOptions,
    },
  ];
}

type ParsedPeriode =
  | { kind: "bulan_lalu" }
  | { kind: "bulan_terakhir"; bulan: BulanTerakhir }
  | { kind: "tahun"; tahun: number };

function parsePeriode(
  value: unknown,
  tahunMulai: number,
  currentYear: number,
): ParsedPeriode | null {
  if (typeof value !== "string") return null;

  if (value === DEFAULT_PERIODE || value === LEGACY_BULAN_INI) {
    return { kind: "bulan_terakhir", bulan: 1 };
  }
  if (value === LEGACY_BULAN_LALU) return { kind: "bulan_lalu" };
  if (value === LEGACY_TIGA_BULAN) {
    return { kind: "bulan_terakhir", bulan: 3 };
  }
  if (value === LEGACY_TAHUN_INI) {
    return { kind: "tahun", tahun: currentYear };
  }

  const bulanMatch = /^(\d+)_bulan$/.exec(value);
  if (bulanMatch) {
    const bulan = Number(bulanMatch[1]);
    if ((PERIODE_BULAN_TERAKHIR as readonly number[]).includes(bulan)) {
      return { kind: "bulan_terakhir", bulan: bulan as BulanTerakhir };
    }
    return null;
  }

  const tahunMatch = /^tahun_(\d{4})$/.exec(value);
  if (tahunMatch) {
    const tahun = Number(tahunMatch[1]);
    const startYear = Math.min(tahunMulai, currentYear);
    if (tahun >= startYear && tahun <= currentYear) {
      return { kind: "tahun", tahun };
    }
    return null;
  }

  return null;
}

export function resolvePeriode(
  value: unknown,
  tahunMulai: number,
  bulanMulai: number,
  now = new Date(),
): PeriodeRange {
  const today = startOfDay(now);
  const currentYear = today.getFullYear();
  const parsed =
    parsePeriode(value, tahunMulai, currentYear) ??
    parsePeriode(DEFAULT_PERIODE, tahunMulai, currentYear)!;

  let start: Date;
  let end = today;
  let bucket: "hari" | "bulan";
  let label: string;
  let key: string;

  if (parsed.kind === "bulan_lalu") {
    const year = today.getFullYear();
    const month = today.getMonth();
    start = new Date(year, month - 1, 1);
    end = new Date(year, month, 0);
    bucket = "hari";
    label = "Bulan lalu";
    key = LEGACY_BULAN_LALU;
  } else if (parsed.kind === "bulan_terakhir") {
    const { bulan } = parsed;
    start = new Date(
      today.getFullYear(),
      today.getMonth() - (bulan - 1),
      1,
    );
    bucket = bulan === 1 ? "hari" : "bulan";
    label = LABEL_BULAN[bulan];
    key = `${bulan}_bulan`;
  } else if (parsed.kind === "tahun") {
    const { tahun } = parsed;
    const startYear = Math.min(tahunMulai, currentYear);
    start = new Date(
      tahun,
      tahun === startYear ? bulanMulai - 1 : 0,
      1,
    );
    if (tahun < currentYear) {
      end = new Date(tahun, 11, 31);
    }
    bucket = "bulan";
    label = String(tahun);
    key = `tahun_${tahun}`;
  } else {
    start = new Date(today.getFullYear(), today.getMonth(), 1);
    bucket = "hari";
    label = LABEL_BULAN[1];
    key = DEFAULT_PERIODE;
  }

  const rangeLabel = `${tanggalFormatter.format(start)} – ${tanggalFormatter.format(end)}`;
  const bucketLabel = bucket === "hari" ? "per hari" : "per bulan";

  return {
    key,
    label,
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
