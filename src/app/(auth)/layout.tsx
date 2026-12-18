import Image from "next/image";
import type { ReactNode } from "react";
import { AuthNav } from "@/components/auth/AuthNav";
import styles from "./auth.module.css";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className={styles.page}>
      <div className={styles.photoFrame} aria-hidden="true">
        <Image
          className={styles.photo}
          src="/images/vallee-brouillard-1920.jpg"
          alt=""
          fill
          priority
          sizes="100vw"
        />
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

      <footer className={styles.credit}>
        <p>
          Foto:{" "}
          <a
            href="https://commons.wikimedia.org/wiki/File:Vallee-brouillard.jpg"
            target="_blank"
            rel="noreferrer"
          >
            Thomas Bresson
          </a>
          , CC BY 3.0, Wikimedia Commons
        </p>
      </footer>
    </div>
  );
}
