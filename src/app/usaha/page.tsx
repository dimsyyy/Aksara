import { io } from "next/cache";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { AppHeader } from "@/components/app/AppHeader";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import { CreateUsahaForm } from "@/components/usaha/CreateUsahaForm";
import { UsahaList } from "@/components/usaha/UsahaList";
import { getSession } from "@/lib/auth";
import { listUsahaByUser } from "@/lib/usaha";
import { getTahunMulaiOptions } from "@/lib/usaha-meta";
import styles from "./usaha.module.css";

type UsahaSearchParams = Promise<{ error?: string }>;

const ERROR_MESSAGES: Record<string, string> = {
  akses: "Usaha tersebut tidak tersedia untuk akun Anda.",
  gangguan: "Terjadi kendala saat membuka usaha. Coba lagi.",
};

export default function UsahaPage({
  searchParams,
}: {
  searchParams: UsahaSearchParams;
}) {
  return (
    <Suspense fallback={<UsahaFallback />}>
      <UsahaContent searchParams={searchParams} />
    </Suspense>
  );
}

async function UsahaContent({
  searchParams,
}: {
  searchParams: UsahaSearchParams;
}) {
  await io();
  const session = await getSession();
  if (!session) redirect("/login");

  const [items, params] = await Promise.all([
    listUsahaByUser(session.id),
    searchParams,
  ]);
  const error = params.error
    ? (ERROR_MESSAGES[params.error] ?? null)
    : null;

  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <AppHeader user={session} />

      <main className={styles.main}>
        <header className={styles.intro}>
          <p className={styles.eyebrow}>Akun {session.name}</p>
          <h1 className={styles.title}>Pilih usaha</h1>
          <p className={styles.lead}>
            Satu akun bisa mengelola beberapa usaha. Pilih usaha untuk membuka
            dashboard, atau buat usaha baru.
          </p>
        </header>

        {error ? (
          <p className={styles.error} role="alert">
            {error}
          </p>
        ) : null}

        <div className={styles.grid}>
          <section
            className={styles.panel}
            aria-labelledby="usaha-list-title"
          >
            <div className={styles.panelHeader}>
              <h2 id="usaha-list-title" className={styles.panelTitle}>
                Daftar usaha
              </h2>
              <span className={styles.count}>{items.length} usaha</span>
            </div>

            {items.length > 0 ? (
              <UsahaList items={items} />
            ) : (
              <div className={styles.empty}>
                <p className={styles.emptyTitle}>Belum ada usaha</p>
                <p className={styles.emptyCopy}>
                  Buat usaha pertama Anda untuk mulai mencatat transaksi. Anda
                  akan tercatat sebagai Pemilik.
                </p>
              </div>
            )}
          </section>

          <section
            className={styles.panel}
            aria-labelledby="usaha-create-title"
          >
            <div className={styles.panelHeader}>
              <h2 id="usaha-create-title" className={styles.panelTitle}>
                {items.length > 0 ? "Tambah usaha" : "Buat usaha pertama"}
              </h2>
            </div>
            <CreateUsahaForm
              hasUsaha={items.length > 0}
              tahunOptions={getTahunMulaiOptions()}
            />
          </section>
        </div>
      </main>
    </div>
  );
}

function UsahaFallback() {
  return (
    <div className={styles.page}>
      <FinanceBackdrop />
      <div className={styles.fallbackBar} aria-hidden="true" />
      <main className={styles.main}>
        <div className={styles.panel}>
          <p className={styles.loading}>Memuat daftar usaha...</p>
        </div>
      </main>
    </div>
  );
}
