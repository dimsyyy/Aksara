import type { Akun } from "./akun-meta";

export const JENIS_PENERIMAAN = [
  "penjualan_tunai",
  "penjualan_aset",
  "pembayaran_piutang",
  "utang",
  "modal",
  "modal_barang",
  "penghasilan_lain",
  "pendapatan_diterima_dimuka",
] as const;

export const JENIS_PENGELUARAN = [
  "pembelian_tunai",
  "pembelian_aset_tunai",
  "pembelian_aset_kredit",
  "beban",
  "penarikan_modal",
  "stok_opname",
] as const;

export const JENIS_TRANSAKSI = [
  ...JENIS_PENERIMAAN,
  ...JENIS_PENGELUARAN,
] as const;
export type JenisTransaksi = (typeof JENIS_TRANSAKSI)[number];

export const JENIS_TRANSAKSI_LABELS: Record<JenisTransaksi, string> = {
  penjualan_tunai: "Penjualan hasil usaha",
  penjualan_aset: "Penjualan aset",
  pembayaran_piutang: "Pembayaran utang pelanggan",
  utang: "Utang",
  modal: "Modal uang",
  modal_barang: "Modal barang",
  penghasilan_lain: "Penghasilan lain",
  pendapatan_diterima_dimuka: "Pendapatan diterima di muka",
  pembelian_tunai: "Pembelian barang/benih",
  pembelian_aset_tunai: "Pembelian aset tetap tunai",
  pembelian_aset_kredit: "Pembelian aset tetap kredit",
  beban: "Beban",
  penarikan_modal: "Penarikan modal",
  stok_opname: "Stok opname",
};

export type TransaksiConfig = {
  utama: (akun: Akun) => boolean;
  lawan: (akun: Akun) => boolean;
  labelUtama: string;
  labelLawan: string;
  petunjuk: string;
};

const namaAkun = (akun: Akun) => akun.nama.toLowerCase();
const isKas = (akun: Akun) => akun.isKas;
const isAsetNonKas = (akun: Akun) =>
  akun.tipe === "aset" && !akun.isKas && akun.saldoNormal === "debit";
const isPiutang = (akun: Akun) =>
  isAsetNonKas(akun) && namaAkun(akun).includes("piutang");
const isPersediaan = (akun: Akun) =>
  isAsetNonKas(akun) &&
  ["persediaan", "tanaman", "perlengkapan"].some((kata) =>
    namaAkun(akun).includes(kata),
  );
const isAsetTetap = (akun: Akun) =>
  isAsetNonKas(akun) && !isPiutang(akun) && !isPersediaan(akun);
const isBarangModal = (akun: Akun) => isAsetNonKas(akun) && !isPiutang(akun);
const isModal = (akun: Akun) =>
  akun.tipe === "ekuitas" &&
  akun.saldoNormal === "kredit" &&
  namaAkun(akun).includes("modal");
const isPrive = (akun: Akun) =>
  akun.tipe === "ekuitas" && akun.saldoNormal === "debit";
const isPendapatanUtama = (akun: Akun) =>
  akun.tipe === "pendapatan" &&
  !namaAkun(akun).includes("penjualan aset") &&
  !namaAkun(akun).includes("pendapatan lain");
const isPenjualanAset = (akun: Akun) =>
  akun.tipe === "pendapatan" && namaAkun(akun).includes("penjualan aset");
const isPendapatanLain = (akun: Akun) =>
  akun.tipe === "pendapatan" && namaAkun(akun).includes("pendapatan lain");
const isUtang = (akun: Akun) =>
  akun.tipe === "kewajiban" && !namaAkun(akun).includes("diterima dimuka");
const isPendapatanDimuka = (akun: Akun) =>
  akun.tipe === "kewajiban" && namaAkun(akun).includes("diterima dimuka");
const isBeban = (akun: Akun) => akun.tipe === "beban";
const isBebanUmum = (akun: Akun) =>
  akun.tipe === "beban" && namaAkun(akun).includes("umum");

export const TRANSAKSI_CONFIG: Record<JenisTransaksi, TransaksiConfig> = {
  penjualan_tunai: {
    utama: isKas,
    lawan: isPendapatanUtama,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun pendapatan usaha",
    petunjuk: "Kas atau bank bertambah, pendapatan usaha bertambah.",
  },
  penjualan_aset: {
    utama: isKas,
    lawan: isPenjualanAset,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun penjualan aset",
    petunjuk: "Kas atau bank bertambah, pendapatan penjualan aset bertambah.",
  },
  pembayaran_piutang: {
    utama: isKas,
    lawan: isPiutang,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun piutang",
    petunjuk: "Kas atau bank bertambah, piutang pelanggan berkurang.",
  },
  utang: {
    utama: isKas,
    lawan: isUtang,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun utang",
    petunjuk: "Kas atau bank bertambah, utang usaha atau bank bertambah.",
  },
  modal: {
    utama: isKas,
    lawan: isModal,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun modal",
    petunjuk: "Kas atau bank bertambah, modal pemilik bertambah.",
  },
  modal_barang: {
    utama: isBarangModal,
    lawan: isModal,
    labelUtama: "Akun barang atau aset",
    labelLawan: "Akun modal",
    petunjuk: "Barang atau aset bertambah, modal pemilik bertambah.",
  },
  penghasilan_lain: {
    utama: isKas,
    lawan: isPendapatanLain,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun pendapatan lain",
    petunjuk: "Kas atau bank bertambah, penghasilan lain bertambah.",
  },
  pendapatan_diterima_dimuka: {
    utama: isKas,
    lawan: isPendapatanDimuka,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun pendapatan diterima di muka",
    petunjuk:
      "Kas atau bank bertambah, kewajiban pendapatan diterima di muka bertambah.",
  },
  pembelian_tunai: {
    utama: isKas,
    lawan: isPersediaan,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun persediaan atau perlengkapan",
    petunjuk: "Persediaan atau perlengkapan bertambah, kas atau bank berkurang.",
  },
  pembelian_aset_tunai: {
    utama: isKas,
    lawan: isAsetTetap,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun aset tetap",
    petunjuk: "Aset tetap bertambah, kas atau bank berkurang.",
  },
  pembelian_aset_kredit: {
    utama: isAsetTetap,
    lawan: isUtang,
    labelUtama: "Akun aset tetap",
    labelLawan: "Akun utang",
    petunjuk: "Aset tetap bertambah, utang usaha atau bank bertambah.",
  },
  beban: {
    utama: isKas,
    lawan: isBeban,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun beban",
    petunjuk: "Beban bertambah, kas atau bank berkurang.",
  },
  penarikan_modal: {
    utama: isKas,
    lawan: isPrive,
    labelUtama: "Kas atau bank",
    labelLawan: "Akun prive",
    petunjuk: "Prive bertambah, kas atau bank berkurang.",
  },
  stok_opname: {
    utama: isPersediaan,
    lawan: (akun) => isPendapatanLain(akun) || isBebanUmum(akun),
    labelUtama: "Akun persediaan",
    labelLawan: "Akun selisih stok",
    petunjuk:
      "Pilih Pendapatan Lain jika stok bertambah, atau Beban Umum jika stok berkurang.",
  },
};

const UTAMA_DI_DEBIT: JenisTransaksi[] = [
  "penjualan_tunai",
  "penjualan_aset",
  "pembayaran_piutang",
  "utang",
  "modal",
  "modal_barang",
  "penghasilan_lain",
  "pendapatan_diterima_dimuka",
  "pembelian_aset_kredit",
];

export function getArahTransaksi(
  jenis: JenisTransaksi,
  utama: Akun,
  lawan: Akun,
): { debitAkunId: number; kreditAkunId: number } | null {
  if (jenis === "stok_opname") {
    if (lawan.tipe === "pendapatan") {
      return { debitAkunId: utama.id, kreditAkunId: lawan.id };
    }
    if (lawan.tipe === "beban") {
      return { debitAkunId: lawan.id, kreditAkunId: utama.id };
    }
    return null;
  }

  return UTAMA_DI_DEBIT.includes(jenis)
    ? { debitAkunId: utama.id, kreditAkunId: lawan.id }
    : { debitAkunId: lawan.id, kreditAkunId: utama.id };
}

export type TransaksiArah = {
  jenis: JenisTransaksi;
  akunUtamaId: number;
  akunLawanId: number;
};

export function inferTransaksiArah(
  akun: Akun[],
  debitAkunId: number,
  kreditAkunId: number,
): TransaksiArah | null {
  const debit = akun.find((item) => item.id === debitAkunId);
  const kredit = akun.find((item) => item.id === kreditAkunId);
  if (!debit || !kredit) return null;

  for (const jenis of JENIS_TRANSAKSI) {
    const config = TRANSAKSI_CONFIG[jenis];
    const pasangan: [Akun, Akun][] = [
      [debit, kredit],
      [kredit, debit],
    ];
    for (const [utama, lawan] of pasangan) {
      if (!config.utama(utama) || !config.lawan(lawan)) continue;
      const arah = getArahTransaksi(jenis, utama, lawan);
      if (
        arah?.debitAkunId === debitAkunId &&
        arah.kreditAkunId === kreditAkunId
      ) {
        return { jenis, akunUtamaId: utama.id, akunLawanId: lawan.id };
      }
    }
  }
  return null;
}

export function isJenisTransaksi(value: unknown): value is JenisTransaksi {
  return (
    typeof value === "string" &&
    (JENIS_TRANSAKSI as readonly string[]).includes(value)
  );
}
