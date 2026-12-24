import Link from "next/link";
import { Suspense } from "react";
import { KontakForm } from "@/components/data/KontakForm";
import { KontakItem } from "@/components/data/KontakItem";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { listKontak } from "@/lib/kontak";
import {
  isJenisKontak,
  JENIS_KONTAK,
  JENIS_KONTAK_DESCRIPTIONS,
  JENIS_KONTAK_LABELS,
  type JenisKontak,
} from "@/lib/kontak-meta";
import { ROLE_LABELS } from "@/lib/roles";
import { JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
import styles from "./data.module.css";

type DataSearchParams = Promise<{ jenis?: string }>;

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
  const jenis: JenisKontak = isJenisKontak(params.jenis)
    ? params.jenis
    : "pelanggan";
  const kontak = await listKontak(usaha.id, jenis);
  const label = JENIS_KONTAK_LABELS[jenis];
  const labelLower = label.toLowerCase();

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <p className={styles.eyebrow}>
          {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai {usaha.tahunMulai} ·{" "}
          {ROLE_LABELS[usaha.role]}
        </p>
        <h1 className={styles.title}>Data</h1>
        <p className={styles.lead}>
          Simpan data pelanggan dan supplier {usaha.nama} agar mudah dipilih
          saat mencatat transaksi.
        </p>
      </header>

      <nav className={styles.tabs} aria-label="Jenis data">
        {JENIS_KONTAK.map((item) => (
          <Link
            key={item}
            href={`/data?jenis=${item}`}
            scroll={false}
            className={styles.tab}
            aria-current={jenis === item ? "page" : undefined}
          >
            {JENIS_KONTAK_LABELS[item]}
          </Link>
        ))}
      </nav>

      <section className={styles.card} aria-labelledby="data-title">
        <div className={styles.cardHeader}>
          <div>
            <h2 id="data-title" className={styles.cardTitle}>
              Data {label}
            </h2>
            <p className={styles.cardCopy}>
              {JENIS_KONTAK_DESCRIPTIONS[jenis]}
            </p>
          </div>
          <span className={styles.count}>{kontak.length} data</span>
        </div>

        <div className={styles.cardBody}>
          {kontak.length > 0 ? (
            <ul className={styles.list}>
              {kontak.map((item) => (
                <KontakItem
                  key={`${jenis}-${item.id}`}
                  jenis={jenis}
                  kontak={item}
                />
              ))}
            </ul>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada data {labelLower}</p>
              <p className={styles.emptyCopy}>
                Tambahkan {labelLower} pertama lewat formulir di bawah.
              </p>
            </div>
          )}

          <div className={styles.addBox}>
            <h3 className={styles.addTitle}>Tambah {labelLower}</h3>
            <p className={styles.addCopy}>
              Nama wajib diisi. Nomor telepon dan alamat boleh dikosongkan.
            </p>
            <KontakForm key={jenis} jenis={jenis} />
          </div>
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
