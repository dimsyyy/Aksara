import { Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { AppNav } from "@/components/app/AppNav";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import { DeleteTransaksiButton } from "@/components/transaksi/DeleteTransaksiButton";
import { TransaksiForm } from "@/components/transaksi/TransaksiForm";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { listAkunByUsaha } from "@/lib/akun";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/roles";
import { listTransaksiByUsaha } from "@/lib/transaksi";
import { JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
import styles from "./transaksi.module.css";

function toDateString(date: Date) {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, "0");
  const day = String(date.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
}

export default function TransaksiPage() {
  return (
    <Suspense fallback={<TransaksiFallback />}>
      <TransaksiContent />
    </Suspense>
  );
}

async function TransaksiContent() {
  const { session, usaha } = await requireActiveUsaha();
  const akun = await listAkunByUsaha(usaha.id);
  const isPemilik = usaha.role === "pemilik";
  const transaksi = isPemilik ? await listTransaksiByUsaha(usaha.id) : [];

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
          <h1 className={styles.title}>Transaksi</h1>
          <p className={styles.lead}>
            Catat penerimaan dan pengeluaran {usaha.nama}. Setiap transaksi
            otomatis masuk ke jurnal dan ringkasan dashboard.
          </p>
        </header>

        <div className={styles.layout}>
          <section className={styles.panel} aria-labelledby="form-title">
            <div className={styles.panelHeader}>
              <h2 id="form-title" className={styles.panelTitle}>
                Catat transaksi
              </h2>
              <p className={styles.panelSub}>
                Penerimaan dan pengeluaran tunai atau bank
              </p>
            </div>
            <TransaksiForm
              akun={akun}
              today={toDateString(new Date())}
              tahunMulai={usaha.tahunMulai}
            />
          </section>

          <section
            className={styles.listPanel}
            aria-labelledby="riwayat-title"
          >
            <div className={styles.panelHeader}>
              <div>
                <h2 id="riwayat-title" className={styles.panelTitle}>
                  Riwayat transaksi
                </h2>
                <p className={styles.panelSub}>
                  {isPemilik
                    ? `${transaksi.length} transaksi tercatat`
                    : "Hanya dapat dilihat Pemilik"}
                </p>
              </div>
            </div>

            {!isPemilik ? (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>Riwayat terkunci</p>
                <p className={styles.emptyCopy}>
                  Admin dapat mencatat transaksi, tetapi riwayat, edit, dan
                  hapus transaksi hanya untuk Pemilik usaha.
                </p>
              </div>
            ) : transaksi.length > 0 ? (
              <ul className={styles.list}>
                {transaksi.map((item) => (
                  <li key={item.id} className={styles.item}>
                    <div className={styles.itemMain}>
                      <p className={styles.itemTitle}>{item.keterangan}</p>
                      <p className={styles.itemMeta}>
                        {formatTanggalPendek(item.tanggal)} · {item.nomor}
                      </p>
                      <p className={styles.itemRincian}>{item.rincian}</p>
                    </div>
                    <div className={styles.itemSide}>
                      <span
                        className={`${styles.amount} ${styles[item.arah]}`}
                      >
                        {item.arah === "masuk"
                          ? "+"
                          : item.arah === "keluar"
                            ? "−"
                            : ""}
                        {formatRupiah(item.nominal)}
                      </span>
                      <DeleteTransaksiButton
                        id={item.id}
                        nomor={item.nomor}
                      />
                    </div>
                  </li>
                ))}
              </ul>
            ) : (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>Belum ada transaksi</p>
                <p className={styles.emptyCopy}>
                  Transaksi pertama yang dicatat lewat formulir akan muncul di
                  sini.
                </p>
              </div>
            )}
          </section>
        </div>
      </main>
    </div>
  );
}

function TransaksiFallback() {
  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <div className={styles.fallbackBar} aria-hidden="true" />
      <main className={styles.main}>
        <div className={styles.empty}>
          <p className={styles.emptyCopy}>Memuat transaksi...</p>
        </div>
      </main>
    </div>
  );
}
