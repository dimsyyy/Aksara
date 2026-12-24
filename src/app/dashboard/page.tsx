import { Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { AppNav } from "@/components/app/AppNav";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import { KeuanganChart } from "@/components/dashboard/KeuanganChart";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { getDashboardData } from "@/lib/dashboard";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import { getPeriodeGroups, resolvePeriode } from "@/lib/periode";
import { ROLE_LABELS } from "@/lib/roles";
import { JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
import styles from "./dashboard.module.css";

type DashboardSearchParams = Promise<{ periode?: string }>;

export default function DashboardPage({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  return (
    <Suspense fallback={<DashboardFallback />}>
      <DashboardContent searchParams={searchParams} />
    </Suspense>
  );
}

async function DashboardContent({
  searchParams,
}: {
  searchParams: DashboardSearchParams;
}) {
  const { session, usaha } = await requireActiveUsaha();
  const params = await searchParams;
  const now = new Date();
  const range = resolvePeriode(params.periode, usaha.tahunMulai, now);
  const periodeGroups = getPeriodeGroups(usaha.tahunMulai, now);
  const data = await getDashboardData(usaha.id, range);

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
          <div className={styles.headingText}>
            <p className={styles.eyebrow}>
              {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai {usaha.tahunMulai} ·{" "}
              {ROLE_LABELS[usaha.role]}
            </p>
            <h1 className={styles.title}>Dashboard</h1>
            <p className={styles.lead}>
              Ringkasan keuangan {usaha.nama} pada {range.rangeLabel}.
            </p>
          </div>

          <form method="get" action="/dashboard" className={styles.filter}>
            <label htmlFor="periode" className={styles.filterLabel}>
              Periode
            </label>
            <div className={styles.filterRow}>
              <select
                id="periode"
                name="periode"
                className={styles.select}
                defaultValue={range.key}
              >
                {periodeGroups.map((group) => (
                  <optgroup key={group.label} label={group.label}>
                    {group.options.map((option) => (
                      <option key={option.value} value={option.value}>
                        {option.label}
                      </option>
                    ))}
                  </optgroup>
                ))}
                {range.key === "bulan_lalu" ? (
                  <option value="bulan_lalu">Bulan lalu</option>
                ) : null}
              </select>
              <button type="submit" className={styles.filterButton}>
                Terapkan
              </button>
            </div>
          </form>
        </header>

        <section className={styles.stats} aria-label="Ringkasan keuangan">
          <article className={styles.stat}>
            <p className={styles.statLabel}>Total Pendapatan</p>
            <p className={`${styles.statValue} ${styles.income}`}>
              {formatRupiah(data.pendapatan)}
            </p>
            <p className={styles.statHint}>Pada {range.rangeLabel}</p>
          </article>

          <article className={styles.stat}>
            <p className={styles.statLabel}>Total Pengeluaran</p>
            <p className={`${styles.statValue} ${styles.expense}`}>
              {formatRupiah(data.pengeluaran)}
            </p>
            <p className={styles.statHint}>Pada {range.rangeLabel}</p>
          </article>

          <article className={styles.stat}>
            <p className={styles.statLabel}>Laba / Rugi</p>
            <p
              className={`${styles.statValue} ${
                data.labaRugi >= 0 ? styles.income : styles.expense
              }`}
            >
              {formatRupiah(data.labaRugi)}
            </p>
            <p className={styles.statHint}>Pendapatan dikurangi beban</p>
          </article>

          <article className={styles.stat}>
            <p className={styles.statLabel}>Saldo Kas</p>
            <p className={styles.statValue}>{formatRupiah(data.saldoKas)}</p>
            <p className={styles.statHint}>
              Per {formatTanggalPendek(range.end)}
            </p>
          </article>
        </section>

        <div className={styles.grid}>
          <section
            className={`${styles.panel} ${styles.chartPanel}`}
            aria-labelledby="chart-title"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="chart-title" className={styles.panelTitle}>
                  Grafik Keuangan
                </h2>
                <p className={styles.panelSub}>
                  Pendapatan dan pengeluaran {range.bucketLabel}
                </p>
              </div>
              <span className={styles.periodTag}>{range.label}</span>
            </div>
            <KeuanganChart
              points={data.series}
              caption={range.chartCaption}
              bucketLabel={range.bucketLabel}
            />
          </section>

          <section className={styles.panel} aria-labelledby="recent-title">
            <div className={styles.panelHeader}>
              <div>
                <h2 id="recent-title" className={styles.panelTitle}>
                  Transaksi Terbaru
                </h2>
                <p className={styles.panelSub}>5 transaksi terakhir</p>
              </div>
              <span className={styles.periodTag}>{range.label}</span>
            </div>

            {data.recent.length > 0 ? (
              <ul className={styles.recentList}>
                {data.recent.map((transaction) => (
                  <li key={transaction.id} className={styles.recentItem}>
                    <div className={styles.recentMain}>
                      <p className={styles.recentKeterangan}>
                        {transaction.keterangan}
                      </p>
                      <p className={styles.recentMeta}>
                        {formatTanggalPendek(transaction.tanggal)} ·{" "}
                        {transaction.nomor} ·{" "}
                        <span className={styles.recentArah}>
                          {transaction.arah === "masuk"
                            ? "Masuk"
                            : transaction.arah === "keluar"
                              ? "Keluar"
                              : "Jurnal"}
                        </span>
                      </p>
                    </div>
                    <span
                      className={`${styles.recentAmount} ${styles[transaction.arah]}`}
                    >
                      {transaction.arah === "masuk"
                        ? "+"
                        : transaction.arah === "keluar"
                          ? "−"
                          : ""}
                      {formatRupiah(transaction.nominal)}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.emptyRecent}>
                <p className={styles.emptyTitle}>Belum ada transaksi</p>
                <p className={styles.emptyCopy}>
                  Transaksi yang dicatat pada periode ini akan muncul di sini.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function DashboardFallback() {
  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <div className={styles.fallbackBar} aria-hidden="true" />
      <main className={styles.main}>
        <div className={styles.panel}>
          <p className={styles.loading}>Memuat dashboard...</p>
        </div>
      </main>
    </div>
  );
}
