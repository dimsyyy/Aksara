"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./auth-nav.module.css";

export function AuthNav() {
  const pathname = usePathname();
  const isRegister = pathname === "/register";

  return (
    <header className={styles.nav}>
      <Link className={styles.brand} href="/login" aria-label="Aksara">
        <span className={styles.brandMark} aria-hidden="true">
          A
        </span>
        <span className={styles.brandName}>Aksara</span>
      </Link>

      <nav className={styles.actions} aria-label="Navigasi akun">
        <span className={styles.hint}>
          {isRegister ? "Sudah punya akun?" : "Belum punya akun?"}
        </span>
        <Link
          className={styles.action}
          href={isRegister ? "/login" : "/register"}
        >
          {isRegister ? "Masuk" : "Buat akun"}
        </Link>
      </nav>
    </header>
  );
}
