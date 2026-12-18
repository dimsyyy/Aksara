import { redirect } from "next/navigation";
import { Suspense } from "react";
import { logoutAction } from "@/app/actions/auth";
import { getSession, ROLE_LABELS } from "@/lib/auth";
import styles from "./dashboard.module.css";

export default function DashboardPage() {
  return (
    <Suspense fallback={null}>
      <DashboardContent />
    </Suspense>
  );
}

async function DashboardContent() {
  const session = await getSession();
  if (!session) redirect("/login");

  const isPemilik = session.role === "pemilik";

  return (
    <div className={styles.page}>
      <header className={styles.topbar}>
        <div className={styles.brand}>
          <span className={styles.brandMark} aria-hidden="true">
            A
          </span>
          <span className={styles.brandName}>Aksara</span>
        </div>
        <form action={logoutAction}>
          <button type="submit" className={styles.logout}>
            Keluar
          </button>
        </form>
      </header>

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="dashboard-title">
          <p className={styles.roleLine}>
            Masuk sebagai {ROLE_LABELS[session.role]}
          </p>
          <h1 id="dashboard-title" className={styles.title}>
            Selamat datang, {session.name}.
          </h1>
          <p className={styles.copy}>
            Halaman ini sementara. Dashboard keuangan lengkap akan dibangun pada
            tahap berikutnya.
          </p>

          <dl className={styles.profile}>
            <div className={styles.profileRow}>
              <dt>Username</dt>
              <dd>{session.username}</dd>
            </div>
            <div className={styles.profileRow}>
              <dt>Email</dt>
              <dd>{session.email ?? "Belum diisi"}</dd>
            </div>
            <div className={styles.profileRow}>
              <dt>Peran</dt>
              <dd>{ROLE_LABELS[session.role]}</dd>
            </div>
          </dl>

          <div className={styles.access}>
            <h2 className={styles.accessTitle}>Hak akses peran</h2>
            <p className={styles.accessCopy}>
              {isPemilik
                ? "Pemilik bisa melakukan semua fitur, termasuk generate laporan, menghapus transaksi, dan melihat riwayat."
                : "Admin bisa mengelola transaksi harian, tetapi tidak bisa generate laporan, menghapus transaksi, atau melihat riwayat."}
            </p>
          </div>
        </section>
      </main>
    </div>
  );
}
