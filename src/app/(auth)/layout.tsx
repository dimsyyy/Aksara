import type { ReactNode } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <div className={styles.photoFrame} aria-hidden="true">
        <picture>
          <source
            media="(max-width: 920px)"
            srcSet="/images/bg-finance-potrait.webp"
          />
          <img
            className={styles.photo}
            src="/images/bg-finance-landscape.webp"
            alt=""
            fetchPriority="high"
          />
        </picture>
      </div>
      <div className={styles.scrim} aria-hidden="true" />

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
