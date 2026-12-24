import Link from "next/link";
import { Suspense } from "react";
import { KontakForm } from "@/components/data/KontakForm";
import { KontakItem } from "@/components/data/KontakItem";
import {
  MasterForm,
  type MasterJenis,
  type MasterRecord,
} from "@/components/data/MasterForm";
import { MasterItem } from "@/components/data/MasterItem";
import { SaldoAwalForm } from "@/components/data/SaldoAwalForm";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { listAkunByUsaha } from "@/lib/akun";
import type { Akun } from "@/lib/akun-meta";
import { listAset } from "@/lib/aset";
import { listBank } from "@/lib/bank";
import { listBarang } from "@/lib/barang";
import {
  getBarangDescription,
  getBarangLabel,
  getTabLabel,
  isJenisData,
  JENIS_DATA,
  JENIS_DATA_LABELS,
  type JenisData,
} from "@/lib/data-meta";
import { listKategori } from "@/lib/kategori";
import { listKontak } from "@/lib/kontak";
import { JENIS_KONTAK_DESCRIPTIONS, type Kontak } from "@/lib/kontak-meta";
import { formatTanggalPanjang } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/roles";
import {
  getSaldoAwal,
  hasTransaksiSelainSaldoAwal,
} from "@/lib/saldo-awal";
import {
  formatMulaiUsaha,
  getTanggalSaldoAwal,
  JENIS_USAHA_LABELS,
} from "@/lib/usaha-meta";
import styles from "./data.module.css";

type DataSearchParams = Promise<{ jenis?: string }>;

const TIPE_NERACA = new Set(["aset", "kewajiban", "ekuitas"]);

export default function DataPage({
  searchParams,
}: {
  searchParams: DataSearchParams;
}) {
  return (
    <Suspense fallback={<DataFallback />}>
      <DataContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DataContent({
  searchParams,
}: {
  searchParams: DataSearchParams;
}) {
  const { usaha } = await requireActiveUsaha();
  const params = await searchParams;
  const jenis: JenisData = isJenisData(params.jenis)
    ? params.jenis
    : "pelanggan";
  const kontakJenis =
    jenis === "pelanggan" || jenis === "supplier" ? jenis : null;
  const masterJenis: MasterJenis | null =
    jenis === "bank" || jenis === "kategori" || jenis === "barang"
      ? jenis
      : jenis === "aset"
        ? "aset"
        : null;
  const isSaldoAwal = jenis === "saldo_awal";

  let kontak: Kontak[] = [];
  let items: MasterRecord[] = [];
  let akunNeraca: Akun[] = [];
  let saldoAwal: Record<number, number> = {};
  let saldoTerkunci = false;

  if (kontakJenis) {
    kontak = await listKontak(usaha.id, kontakJenis);
  } else if (masterJenis === "bank") {
    items = (await listBank(usaha.id)).map((item) => ({
      id: item.id,
      nama: item.nama,
      nomorRekening: item.nomorRekening,
      atasNama: item.atasNama,
    }));
  } else if (masterJenis === "kategori") {
    items = (await listKategori(usaha.id)).map((item) => ({
      id: item.id,
      nama: item.nama,
      jenisKategori: item.jenis,
    }));
  } else if (masterJenis === "barang") {
    items = (await listBarang(usaha.id)).map((item) => ({
      id: item.id,
      nama: item.nama,
      satuan: item.satuan,
      harga: item.harga,
    }));
  } else if (masterJenis === "aset") {
    items = (await listAset(usaha.id)).map((item) => ({
      id: item.id,
      nama: item.nama,
      kelompok: item.kelompok,
      subKelompok: item.subKelompok,
      masaManfaat: item.masaManfaat,
      tanggalPerolehan: item.tanggalPerolehan,
      hargaPerolehan: item.hargaPerolehan,
      keterangan: item.keterangan,
    }));
  } else if (isSaldoAwal) {
    const [akun, tersimpan, terkunci] = await Promise.all([
      listAkunByUsaha(usaha.id),
      getSaldoAwal(usaha.id),
      hasTransaksiSelainSaldoAwal(usaha.id),
    ]);
    akunNeraca = akun.filter((item) => TIPE_NERACA.has(item.tipe));
    saldoAwal = tersimpan;
    saldoTerkunci = terkunci;
  }

  const label =
    jenis === "barang" ? getBarangLabel(usaha.jenis) : JENIS_DATA_LABELS[jenis];
  const labelLower = label.toLowerCase();
  const count = kontakJenis ? kontak.length : items.length;
  const description = kontakJenis
    ? JENIS_KONTAK_DESCRIPTIONS[kontakJenis]
    : jenis === "bank"
      ? "Rekening bank milik usaha untuk mencatat pembayaran dan penerimaan."
      : jenis === "kategori"
        ? "Kelompokkan pendapatan dan beban agar laporan lebih rapi."
        : jenis === "aset"
          ? "Catat aset tetap milik usaha beserta kelompok, masa manfaat, tanggal, dan harga perolehannya."
          : isSaldoAwal
            ? `Isi saldo akun aset, kewajiban, dan ekuitas per ${formatTanggalPanjang(getTanggalSaldoAwal(usaha.tahunMulai, usaha.bulanMulai))}.`
            : getBarangDescription(usaha.jenis);
  const addCopy = kontakJenis
    ? "Nama wajib diisi. Nomor telepon dan alamat boleh dikosongkan."
    : jenis === "bank"
      ? "Nama bank wajib diisi. Nomor rekening dan atas nama boleh dikosongkan."
      : jenis === "kategori"
        ? "Nama dan jenis kategori wajib diisi. Nama tidak boleh sama untuk jenis yang sama."
        : jenis === "aset"
          ? "Nama, kelompok, sub kelompok, masa manfaat, tanggal perolehan, dan harga perolehan wajib diisi. Keterangan boleh dikosongkan."
          : "Nama wajib diisi. Satuan dan harga boleh dikosongkan.";

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>
          {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai{" "}
          {formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)} ·{" "}
          {ROLE_LABELS[usaha.role]}
        </p>
        <h1 className={styles.title}>Data</h1>
        <p className={styles.lead}>
          Kelola data master {usaha.nama}: pelanggan, supplier, bank, kategori,
          barang, aset, dan saldo awal.
        </p>
      </header>

      <nav className={styles.tabs} aria-label="Jenis data">
        {JENIS_DATA.map((item) => (
          <Link
            key={item}
            href={`/data?jenis=${item}`}
            scroll={false}
            className={styles.tab}
            aria-current={jenis === item ? "page" : undefined}
          >
            {getTabLabel(item, usaha.jenis)}
          </Link>
        ))}
      </nav>

      <section className={styles.card} aria-labelledby="data-title">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="data-title" className={styles.cardTitle}>
              {isSaldoAwal ? "Saldo Awal" : `Data ${label}`}
            </h2>
            <p className={styles.cardCopy}>{description}</p>
          </div>
          {isSaldoAwal ? null : (
            <span className={styles.count}>{count} data</span>
          )}
        </div>

        <div className={styles.cardBody}>
          {isSaldoAwal ? (
            <SaldoAwalForm
              key={`${usaha.tahunMulai}-${usaha.bulanMulai}`}
              akun={akunNeraca}
              initial={saldoAwal}
              terkunci={saldoTerkunci}
            />
          ) : (
            <>
              {count > 0 ? (
                <ul className={styles.list}>
                  {kontakJenis
                    ? kontak.map((item) => (
                        <KontakItem
                          key={`${kontakJenis}-${item.id}`}
                          jenis={kontakJenis}
                          kontak={item}
                        />
                      ))
                    : masterJenis
                      ? items.map((item) => (
                          <MasterItem
                            key={`${masterJenis}-${item.id}`}
                            jenis={masterJenis}
                            item={item}
                            label={label}
                          />
                        ))
                      : null}
                </ul>
              ) : (
                <div className={styles.empty}>
                  <p className={styles.emptyTitle}>
                    Belum ada data {labelLower}
                  </p>
                  <p className={styles.emptyCopy}>
                    Tambahkan {labelLower} pertama lewat formulir di bawah.
                  </p>
                </div>
              )}

              <div className={styles.addBox}>
                <h3 className={styles.addTitle}>Tambah {labelLower}</h3>
                <p className={styles.addCopy}>{addCopy}</p>
                {kontakJenis ? (
                  <KontakForm key={kontakJenis} jenis={kontakJenis} />
                ) : masterJenis ? (
                  <MasterForm
                    key={masterJenis}
                    jenis={masterJenis}
                    label={label}
                  />
                ) : null}
              </div>
            </>
          )}
        </div>
      </section>
    </main>
  );
}

function DataFallback() {
  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.cardBody}>
          <p className={styles.note}>Memuat data...</p>
        </div>
      </div>
    </main>
  );
}
