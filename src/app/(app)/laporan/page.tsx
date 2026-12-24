import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { PeriodeFilter } from "@/components/dashboard/PeriodeFilter";
import { PrintButton } from "@/components/laporan/PrintButton";
import { requireActiveUsaha } from "@/lib/active-usaha";
import {
  formatRupiah,
  formatTanggalPanjang,
  formatTanggalPendek,
} from "@/lib/format";
import { getLaporan } from "@/lib/laporan";
import { getPeriodeGroups, resolvePeriode } from "@/lib/periode";
import { ROLE_LABELS } from "@/lib/roles";
import { listTransaksiByUsaha } from "@/lib/transaksi";
import { formatMulaiUsaha, JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
import styles from "./laporan.module.css";

const JENIS_LAPORAN = [
  { key: "neraca-saldo", label: "Neraca Saldo" },
  { key: "laba-rugi", label: "Laba Rugi" },
  { key: "posisi-keuangan", label: "Posisi Keuangan" },
  { key: "arus-kas", label: "Arus Kas" },
  { key: "riwayat-transaksi", label: "Riwayat Transaksi" },
] as const;

type JenisLaporan = (typeof JENIS_LAPORAN)[number]["key"];
type LaporanSearchParams = Promise<{ periode?: string; jenis?: string }>;

function resolveJenis(value: string | undefined): JenisLaporan {
  const match = JENIS_LAPORAN.find((item) => item.key === value);
  return match ? match.key : "neraca-saldo";
}

export async function generateMetadata({
  searchParams,
}: {
  searchParams: LaporanSearchParams;
}): Promise<Metadata> {
  const params = await searchParams;
  const jenis = resolveJenis(params.jenis);
  const label =
    JENIS_LAPORAN.find((item) => item.key === jenis)?.label ??
    JENIS_LAPORAN[0].label;
  return { title: `${label} · Aksara` };
}

export default function LaporanPage({
  searchParams,
}: {
  searchParams: LaporanSearchParams;
}) {
  return (
    <Suspense fallback={<LaporanFallback />}>
      <LaporanContent searchParams={searchParams} />
    </Suspense>
  );
}

async function LaporanContent({
  searchParams,
}: {
  searchParams: LaporanSearchParams;
}) {
  const { usaha } = await requireActiveUsaha();

  if (usaha.role !== "pemilik") {
    return (
      <main className={styles.main}>
        <header className={styles.heading}>
          <div>
            <p className={styles.eyebrow}>
              {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai{" "}
              {formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)} ·{" "}
              {ROLE_LABELS[usaha.role]}
            </p>
            <h1 className={styles.title}>Laporan</h1>
          </div>
        </header>
        <section className={styles.locked} aria-labelledby="locked-title">
          <h2 id="locked-title" className={styles.lockedTitle}>
            Laporan khusus Pemilik
          </h2>
          <p className={styles.lockedCopy}>
            Admin dapat mencatat transaksi, tetapi tidak dapat membuat laporan
            keuangan. Hubungi Pemilik usaha untuk membuka laporan ini.
          </p>
        </section>
      </main>
    );
  }

  const params = await searchParams;
  const jenis = resolveJenis(params.jenis);
  const laporanAktif =
    JENIS_LAPORAN.find((item) => item.key === jenis) ?? JENIS_LAPORAN[0];
  const now = new Date();
  const range = resolvePeriode(
    params.periode,
    usaha.tahunMulai,
    usaha.bulanMulai,
    now,
  );
  const periodeGroups = getPeriodeGroups(usaha.tahunMulai, now);
  const data = await getLaporan(usaha.id, range);
  const transaksi =
    jenis === "riwayat-transaksi"
      ? await listTransaksiByUsaha(usaha.id, 500, {
          start: range.start,
          end: range.end,
        })
      : [];
  const { neraca, labaRugi, arusKas, posisiKeuangan } = data;
  const adaLabaRugi =
    labaRugi.pendapatan.length > 0 || labaRugi.beban.length > 0;
  const adaPosisiKeuangan =
    posisiKeuangan.aset.length > 0 ||
    posisiKeuangan.kewajiban.length > 0 ||
    posisiKeuangan.ekuitas.length > 0 ||
    Math.abs(posisiKeuangan.labaBerjalan) >= 0.005;

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>
            {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai{" "}
            {formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)} ·{" "}
            {ROLE_LABELS[usaha.role]}
          </p>
          <h1 className={styles.title}>Laporan</h1>
          <p className={styles.lead}>
            Laporan keuangan {usaha.nama} pada {range.rangeLabel}.
          </p>
        </div>
        <div className={styles.actions}>
          <PeriodeFilter
            groups={periodeGroups}
            currentKey={range.key}
            basePath="/laporan"
            extraParams={{ jenis }}
          />
          <PrintButton label={laporanAktif.label} />
        </div>
      </header>

      <nav
        className={styles.tabs}
        aria-label="Jenis laporan"
        data-print-hide
      >
        {JENIS_LAPORAN.map((item) => {
          const query = new URLSearchParams({
            jenis: item.key,
            periode: range.key,
          });
          return (
            <Link
              key={item.key}
              href={`/laporan?${query.toString()}`}
              scroll={false}
              className={styles.tab}
              aria-current={jenis === item.key ? "page" : undefined}
            >
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className={styles.reports}>
        {jenis === "neraca-saldo" && (
        <section className={styles.card} aria-labelledby="neraca-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="neraca-title" className={styles.cardTitle}>
                Neraca Saldo
              </h2>
              <p className={styles.cardSub}>
                Saldo debit dan kredit per akun pada {range.rangeLabel}
              </p>
            </div>
          </div>

          {neraca.rows.length > 0 ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Kode</th>
                    <th scope="col">Akun</th>
                    <th scope="col" className={styles.num}>
                      Debit
                    </th>
                    <th scope="col" className={styles.num}>
                      Kredit
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {neraca.rows.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td className={styles.num}>
                        {row.debit ? (
                          formatRupiah(row.debit)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                      <td className={styles.num}>
                        {row.kredit ? (
                          formatRupiah(row.kredit)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Total</td>
                    <td className={styles.num}>
                      {formatRupiah(neraca.totalDebit)}
                    </td>
                    <td className={styles.num}>
                      {formatRupiah(neraca.totalKredit)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada mutasi akun</p>
              <p className={styles.emptyCopy}>
                Catat transaksi pada periode ini agar neraca saldo terisi.
              </p>
            </div>
          )}
        </section>
        )}

        {jenis === "laba-rugi" && (
        <section className={styles.card} aria-labelledby="labarugi-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="labarugi-title" className={styles.cardTitle}>
                Laba Rugi
              </h2>
              <p className={styles.cardSub}>
                Pendapatan dikurangi beban pada {range.rangeLabel}
              </p>
            </div>
            <span className={styles.resultTag}>
              {labaRugi.labaRugi >= 0 ? "Laba" : "Rugi"}{" "}
              {formatRupiah(Math.abs(labaRugi.labaRugi))}
            </span>
          </div>

          {adaLabaRugi ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Kode</th>
                    <th scope="col">Akun</th>
                    <th scope="col" className={styles.num}>
                      Jumlah
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={styles.groupRow}>
                    <td colSpan={3}>Pendapatan</td>
                  </tr>
                  {labaRugi.pendapatan.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td className={styles.num}>
                        {formatRupiah(row.jumlah)}
                      </td>
                    </tr>
                  ))}
                  <tr className={styles.subtotalRow}>
                    <td colSpan={2}>Total Pendapatan</td>
                    <td className={styles.num}>
                      {formatRupiah(labaRugi.totalPendapatan)}
                    </td>
                  </tr>

                  <tr className={styles.groupRow}>
                    <td colSpan={3}>Beban</td>
                  </tr>
                  {labaRugi.beban.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td className={styles.num}>
                        {formatRupiah(row.jumlah)}
                      </td>
                    </tr>
                  ))}
                  <tr className={styles.subtotalRow}>
                    <td colSpan={2}>Total Beban</td>
                    <td className={styles.num}>
                      {formatRupiah(labaRugi.totalBeban)}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>
                      {labaRugi.labaRugi >= 0 ? "Laba" : "Rugi"}
                    </td>
                    <td
                      className={`${styles.num} ${
                        labaRugi.labaRugi >= 0
                          ? styles.positif
                          : styles.negatif
                      }`}
                    >
                      {formatRupiah(Math.abs(labaRugi.labaRugi))}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada pendapatan atau beban</p>
              <p className={styles.emptyCopy}>
                Catat penjualan, modal, pembelian, atau beban pada periode ini.
              </p>
            </div>
          )}
        </section>
        )}

        {jenis === "posisi-keuangan" && (
        <section className={styles.card} aria-labelledby="posisi-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="posisi-title" className={styles.cardTitle}>
                Posisi Keuangan
              </h2>
              <p className={styles.cardSub}>
                Aset, kewajiban, dan ekuitas per{" "}
                {formatTanggalPanjang(range.end)}
              </p>
            </div>
            <span className={styles.resultTag}>
              {posisiKeuangan.seimbang ? "Seimbang" : "Tidak seimbang"}
            </span>
          </div>

          {adaPosisiKeuangan ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Kode</th>
                    <th scope="col">Akun</th>
                    <th scope="col" className={styles.num}>
                      Jumlah
                    </th>
                  </tr>
                </thead>
                <tbody>
                  <tr className={styles.groupRow}>
                    <td colSpan={3}>Aset</td>
                  </tr>
                  {posisiKeuangan.aset.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td
                        className={`${styles.num} ${
                          row.jumlah < 0 ? styles.negatif : ""
                        }`}
                      >
                        {formatRupiah(row.jumlah)}
                      </td>
                    </tr>
                  ))}
                  <tr className={styles.subtotalRow}>
                    <td colSpan={2}>Total Aset</td>
                    <td className={styles.num}>
                      {formatRupiah(posisiKeuangan.totalAset)}
                    </td>
                  </tr>

                  <tr className={styles.groupRow}>
                    <td colSpan={3}>Kewajiban</td>
                  </tr>
                  {posisiKeuangan.kewajiban.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td
                        className={`${styles.num} ${
                          row.jumlah < 0 ? styles.negatif : ""
                        }`}
                      >
                        {formatRupiah(row.jumlah)}
                      </td>
                    </tr>
                  ))}
                  <tr className={styles.subtotalRow}>
                    <td colSpan={2}>Total Kewajiban</td>
                    <td className={styles.num}>
                      {formatRupiah(posisiKeuangan.totalKewajiban)}
                    </td>
                  </tr>

                  <tr className={styles.groupRow}>
                    <td colSpan={3}>Ekuitas</td>
                  </tr>
                  {posisiKeuangan.ekuitas.map((row) => (
                    <tr key={row.kode}>
                      <td className={styles.kode}>{row.kode}</td>
                      <td className={styles.akun}>{row.nama}</td>
                      <td
                        className={`${styles.num} ${
                          row.jumlah < 0 ? styles.negatif : ""
                        }`}
                      >
                        {formatRupiah(row.jumlah)}
                      </td>
                    </tr>
                  ))}
                  <tr>
                    <td className={styles.kode}>-</td>
                    <td className={styles.akun}>Laba (Rugi) Berjalan</td>
                    <td
                      className={`${styles.num} ${
                        posisiKeuangan.labaBerjalan < 0 ? styles.negatif : ""
                      }`}
                    >
                      {formatRupiah(posisiKeuangan.labaBerjalan)}
                    </td>
                  </tr>
                  <tr className={styles.subtotalRow}>
                    <td colSpan={2}>Total Ekuitas</td>
                    <td className={styles.num}>
                      {formatRupiah(posisiKeuangan.totalEkuitas)}
                    </td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr>
                    <td colSpan={2}>Total Kewajiban dan Ekuitas</td>
                    <td className={styles.num}>
                      {formatRupiah(posisiKeuangan.totalKewajibanEkuitas)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada posisi keuangan</p>
              <p className={styles.emptyCopy}>
                Catat saldo awal atau transaksi agar posisi keuangan terisi.
              </p>
            </div>
          )}
        </section>
        )}

        {jenis === "arus-kas" && (
        <section className={styles.card} aria-labelledby="aruskas-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="aruskas-title" className={styles.cardTitle}>
                Arus Kas
              </h2>
              <p className={styles.cardSub}>
                Penerimaan dan pengeluaran kas atau bank pada {range.rangeLabel}
              </p>
            </div>
            <span className={styles.resultTag}>
              Saldo {formatRupiah(arusKas.kasAkhir)}
            </span>
          </div>

          <dl className={styles.summary}>
            <div className={styles.summaryRow}>
              <dt>Kas awal periode</dt>
              <dd>{formatRupiah(arusKas.kasAwal)}</dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>Penerimaan kas</dt>
              <dd className={styles.positif}>
                + {formatRupiah(arusKas.masuk)}
              </dd>
            </div>
            <div className={styles.summaryRow}>
              <dt>Pengeluaran kas</dt>
              <dd className={styles.negatif}>
                − {formatRupiah(arusKas.keluar)}
              </dd>
            </div>
            <div className={`${styles.summaryRow} ${styles.summaryTotal}`}>
              <dt>Kas akhir periode</dt>
              <dd>{formatRupiah(arusKas.kasAkhir)}</dd>
            </div>
          </dl>

          {arusKas.movements.length > 0 ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Tanggal</th>
                    <th scope="col">Keterangan</th>
                    <th scope="col" className={styles.num}>
                      Masuk
                    </th>
                    <th scope="col" className={styles.num}>
                      Keluar
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {arusKas.movements.map((item) => (
                    <tr key={item.id}>
                      <td className={styles.tanggal}>
                        {formatTanggalPendek(item.tanggal)}
                      </td>
                      <td className={styles.akun}>
                        {item.keterangan}
                        <span className={styles.nomor}>{item.nomor}</span>
                      </td>
                      <td className={styles.num}>
                        {item.masuk ? (
                          formatRupiah(item.masuk)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                      <td className={styles.num}>
                        {item.keluar ? (
                          formatRupiah(item.keluar)
                        ) : (
                          <span className={styles.muted}>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada pergerakan kas</p>
              <p className={styles.emptyCopy}>
                Transaksi yang melibatkan kas atau bank akan muncul di sini.
              </p>
            </div>
          )}
        </section>
        )}

        {jenis === "riwayat-transaksi" && (
        <section className={styles.card} aria-labelledby="riwayat-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="riwayat-title" className={styles.cardTitle}>
                Riwayat Transaksi
              </h2>
              <p className={styles.cardSub}>
                Transaksi pada {range.rangeLabel}. Edit transaksi tersedia di
                menu Transaksi.
              </p>
            </div>
            <span className={styles.resultTag}>
              {transaksi.length} transaksi
            </span>
          </div>

          {transaksi.length > 0 ? (
            <div className={styles.tableWrap}>
              <table className={styles.table}>
                <thead>
                  <tr>
                    <th scope="col">Tanggal</th>
                    <th scope="col">Nomor</th>
                    <th scope="col">Keterangan</th>
                    <th scope="col">Rincian</th>
                    <th scope="col" className={styles.num}>
                      Nominal
                    </th>
                  </tr>
                </thead>
                <tbody>
                  {transaksi.map((item) => (
                    <tr key={item.id}>
                      <td className={styles.tanggal}>
                        {formatTanggalPendek(item.tanggal)}
                      </td>
                      <td className={styles.kode}>{item.nomor}</td>
                      <td className={styles.akun}>{item.keterangan}</td>
                      <td>{item.rincian}</td>
                      <td
                        className={`${styles.num} ${
                          item.arah === "masuk"
                            ? styles.positif
                            : item.arah === "keluar"
                              ? styles.negatif
                              : ""
                        }`}
                      >
                        {item.arah === "masuk"
                          ? "+"
                          : item.arah === "keluar"
                            ? "−"
                            : ""}
                        {formatRupiah(item.nominal)}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className={styles.empty}>
              <p className={styles.emptyTitle}>Belum ada transaksi</p>
              <p className={styles.emptyCopy}>
                Transaksi yang dicatat pada periode ini akan muncul di sini.
              </p>
            </div>
          )}
        </section>
        )}
      </div>
    </main>
  );
}

function LaporanFallback() {
  return (
    <main className={styles.main}>
      <div className={styles.empty}>
        <p className={styles.emptyCopy}>Memuat laporan...</p>
      </div>
    </main>
  );
}
