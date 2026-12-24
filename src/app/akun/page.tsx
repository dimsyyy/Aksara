import { Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { AppNav } from "@/components/app/AppNav";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { listAkunByUsaha } from "@/lib/akun";
import {
  SALDO_NORMAL_LABELS,
  TIPE_AKUN,
  TIPE_AKUN_DESCRIPTIONS,
  TIPE_AKUN_LABELS,
} from "@/lib/akun-meta";
import { ROLE_LABELS } from "@/lib/roles";
import { JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
import styles from "./akun.module.css";

export default function AkunPage() {
  return (
    <Suspense fallback={<AkunFallback />}>
      <AkunContent />
    </Suspense>
  );
}

async function AkunContent() {
  const { session, usaha } = await requireActiveUsaha();
  const akun = await listAkunByUsaha(usaha.id);
  const groups = TIPE_AKUN.map((tipe) => ({
    tipe,
    items: akun.filter((item) => item.tipe === tipe),
  })).filter((group) => group.items.length > 0);

  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <AppHeader
        user={session}
        usaha={{ nama: usaha.nama, role: usaha.role }}
      />
      <AppNav />

      <main className={styles.main}>
        <header className={styles.heading}>
          <p className={styles.eyebrow}>
            {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai {usaha.tahunMulai} ·{" "}
            {ROLE_LABELS[usaha.role]}
          </p>
          <h1 className={styles.title}>Bagan Akun</h1>
          <p className={styles.lead}>
            Akun bawaan untuk {usaha.nama}, disusun mengikuti jenis usaha{" "}
            {JENIS_USAHA_LABELS[usaha.jenis].toLowerCase()}.
          </p>
        </header>

        <section className={styles.intro} aria-label="Tentang bagan akun">
          <div>
            <h2 className={styles.introTitle}>Dasar pencatatan keuangan</h2>
            <p className={styles.introCopy}>
              Setiap usaha baru otomatis mendapatkan bagan akun ini. Akun
              digunakan sebagai dasar pencatatan transaksi, neraca saldo, laba
              rugi, dan arus kas.
            </p>
          </div>
          <span className={styles.total}>{akun.length} akun</span>
        </section>

        {groups.length > 0 ? (
          <div className={styles.groups}>
            {groups.map(({ tipe, items }) => (
              <section
                key={tipe}
                className={styles.group}
                aria-labelledby={`tipe-${tipe}`}
              >
                <div className={styles.groupHeader}>
                  <div>
                    <h2 id={`tipe-${tipe}`} className={styles.groupTitle}>
                      {TIPE_AKUN_LABELS[tipe]}
                    </h2>
                    <p className={styles.groupCopy}>
                      {TIPE_AKUN_DESCRIPTIONS[tipe]}
                    </p>
                  </div>
                  <span className={styles.count}>{items.length} akun</span>
                </div>

                <ul className={styles.list}>
                  {items.map((item) => (
                    <li key={item.id} className={styles.row}>
                      <span className={styles.kode}>{item.kode}</span>
                      <span className={styles.nama}>{item.nama}</span>
                      <span className={styles.meta}>
                        {item.isKas ? (
                          <span className={styles.badge}>Kas / Bank</span>
                        ) : null}
                        <span className={styles.saldo}>
                          Saldo normal{" "}
                          {SALDO_NORMAL_LABELS[item.saldoNormal].toLowerCase()}
                        </span>
                      </span>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
          </div>
        ) : (
          <section className={styles.empty}>
            <h2 className={styles.emptyTitle}>Bagan akun belum tersedia</h2>
            <p className={styles.emptyCopy}>
              Akun bawaan akan dibuat saat usaha dibuat. Buat usaha baru atau
              hubungi pemilik usaha untuk melengkapi bagan akun.
            </p>
          </section>
        )}
      </main>
    </div>
  );
}

function AkunFallback() {
  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <div className={styles.fallbackBar} aria-hidden="true" />
      <main className={styles.main}>
        <div className={styles.empty}>
          <p className={styles.emptyCopy}>Memuat bagan akun...</p>
        </div>
      </main>
    </div>
  );
}
