import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { getSession, ROLE_LABELS } from "@/lib/auth";
import { getUsahaMembership } from "@/lib/usaha";
import { JENIS_USAHA_LABELS } from "@/lib/usaha-meta";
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
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");

  const isPemilik = usaha.role === "pemilik";

  return (
    <div className={styles.page}>
      <AppHeader
        user={session}
        usaha={{ nama: usaha.nama, role: usaha.role }}
      />

      <main className={styles.main}>
        <section className={styles.card} aria-labelledby="dashboard-title">
          <p className={styles.roleLine}>
            {JENIS_USAHA_LABELS[usaha.jenis]} · {ROLE_LABELS[usaha.role]}
          </p>
          <h1 id="dashboard-title" className={styles.title}>
            {usaha.nama}
          </h1>
          <p className={styles.copy}>
            Dashboard keuangan usaha ini akan dilengkapi pada tahap berikutnya.
            Sementara ini, pilihan usaha dan peran Anda sudah tersimpan.
          </p>

          <dl className={styles.profile}>
            <div className={styles.profileRow}>
              <dt>Jenis usaha</dt>
              <dd>{JENIS_USAHA_LABELS[usaha.jenis]}</dd>
            </div>
            <div className={styles.profileRow}>
              <dt>Peran Anda</dt>
              <dd>{ROLE_LABELS[usaha.role]}</dd>
            </div>
            <div className={styles.profileRow}>
              <dt>Akun</dt>
              <dd>
                {session.name} ({session.username})
              </dd>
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
