import type { ReactNode } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import { FinanceBackdrop } from "@/components/layout/FinanceBackdrop";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <FinanceBackdrop tone="auth" />

      <AuthNav />

      <div className={styles.content}>
        <section className={styles.intro}>
          <h1 className={styles.headline}>
            Pembukuan rapi, usaha tenang
          </h1>
          <p className={styles.lead}>
            Aksara mencatat transaksi dan menyusun laporan usaha kecil Anda.
          </p>
          <ul className={styles.businessList}>
            <li>Perdagangan</li>
            <li>Pertanian</li>
            <li>Perorangan</li>
          </ul>
        </section>

        <div className={styles.panelSlot}>{children}</div>
      </div>

    </div>
  );
}
