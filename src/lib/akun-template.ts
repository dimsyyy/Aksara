import type { SaldoNormal, TipeAkun } from "./akun-meta";
import type { JenisUsaha } from "./usaha-meta";

export type AkunTemplate = {
  kode: string;
  nama: string;
  tipe: TipeAkun;
  saldoNormal: SaldoNormal;
  isKas: boolean;
};

const kasDanBank: AkunTemplate[] = [
  { kode: "1.1.01", nama: "Kas", tipe: "aset", saldoNormal: "debit", isKas: true },
  { kode: "1.1.02", nama: "Bank", tipe: "aset", saldoNormal: "debit", isKas: true },
];

const penyusutan: AkunTemplate[] = [
  { kode: "1.2.01", nama: "Peralatan", tipe: "aset", saldoNormal: "debit", isKas: false },
  { kode: "1.2.02", nama: "Akumulasi Penyusutan Peralatan", tipe: "aset", saldoNormal: "kredit", isKas: false },
];

const kewajiban: AkunTemplate[] = [
  { kode: "2.1.01", nama: "Utang Usaha", tipe: "kewajiban", saldoNormal: "kredit", isKas: false },
  { kode: "2.1.02", nama: "Utang Bank", tipe: "kewajiban", saldoNormal: "kredit", isKas: false },
  { kode: "2.1.03", nama: "Pendapatan Diterima Dimuka", tipe: "kewajiban", saldoNormal: "kredit", isKas: false },
];

const ekuitas: AkunTemplate[] = [
  { kode: "3.1.01", nama: "Modal Pemilik", tipe: "ekuitas", saldoNormal: "kredit", isKas: false },
  { kode: "3.1.02", nama: "Prive Pemilik", tipe: "ekuitas", saldoNormal: "debit", isKas: false },
  { kode: "3.1.03", nama: "Laba Ditahan", tipe: "ekuitas", saldoNormal: "kredit", isKas: false },
];

const pendapatanLain: AkunTemplate[] = [
  { kode: "4.9.01", nama: "Penjualan Aset", tipe: "pendapatan", saldoNormal: "kredit", isKas: false },
  { kode: "4.9.02", nama: "Pendapatan Lain", tipe: "pendapatan", saldoNormal: "kredit", isKas: false },
];

export const AKUN_TEMPLATE: Record<JenisUsaha, AkunTemplate[]> = {
  perdagangan: [
    ...kasDanBank,
    { kode: "1.1.03", nama: "Piutang Usaha", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.04", nama: "Persediaan Barang Dagang", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.05", nama: "Perlengkapan", tipe: "aset", saldoNormal: "debit", isKas: false },
    ...penyusutan,
    ...kewajiban,
    ...ekuitas,
    { kode: "4.1.01", nama: "Penjualan", tipe: "pendapatan", saldoNormal: "kredit", isKas: false },
    ...pendapatanLain,
    { kode: "5.1.01", nama: "Harga Pokok Penjualan", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.02", nama: "Beban Tenaga Kerja", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.03", nama: "Beban Sewa", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.04", nama: "Beban Transportasi", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.05", nama: "Beban Listrik, Telepon, dan Air", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.06", nama: "Beban Umum", tipe: "beban", saldoNormal: "debit", isKas: false },
  ],
  pertanian: [
    ...kasDanBank,
    { kode: "1.1.03", nama: "Piutang Usaha", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.04", nama: "Persediaan Hasil Panen", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.05", nama: "Tanaman Sedang Tumbuh", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.06", nama: "Perlengkapan Pertanian", tipe: "aset", saldoNormal: "debit", isKas: false },
    ...penyusutan,
    ...kewajiban,
    ...ekuitas,
    { kode: "4.1.01", nama: "Penjualan Hasil Pertanian", tipe: "pendapatan", saldoNormal: "kredit", isKas: false },
    ...pendapatanLain,
    { kode: "5.1.01", nama: "Beban Benih dan Bibit", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.02", nama: "Beban Pupuk dan Pestisida", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.03", nama: "Beban Tenaga Kerja", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.04", nama: "Beban Sewa Lahan", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.05", nama: "Beban Transportasi", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.06", nama: "Beban Listrik, Telepon, dan Air", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.07", nama: "Beban Umum", tipe: "beban", saldoNormal: "debit", isKas: false },
  ],
  perorangan: [
    ...kasDanBank,
    { kode: "1.1.03", nama: "Piutang Usaha", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.04", nama: "Perlengkapan", tipe: "aset", saldoNormal: "debit", isKas: false },
    { kode: "1.1.05", nama: "Persediaan Barang", tipe: "aset", saldoNormal: "debit", isKas: false },
    ...penyusutan,
    ...kewajiban,
    ...ekuitas,
    { kode: "4.1.01", nama: "Pendapatan Usaha", tipe: "pendapatan", saldoNormal: "kredit", isKas: false },
    ...pendapatanLain,
    { kode: "5.1.01", nama: "Beban Bahan dan Perlengkapan", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.02", nama: "Beban Tenaga Kerja", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.03", nama: "Beban Sewa", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.04", nama: "Beban Transportasi", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.05", nama: "Beban Listrik, Telepon, dan Air", tipe: "beban", saldoNormal: "debit", isKas: false },
    { kode: "5.1.06", nama: "Beban Umum", tipe: "beban", saldoNormal: "debit", isKas: false },
  ],
};
