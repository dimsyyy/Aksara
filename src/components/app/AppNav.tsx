"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import styles from "./app-nav.module.css";

const LINKS = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/transaksi", label: "Transaksi" },
  { href: "/akun", label: "Bagan Akun" },
];

export function AppNav() {
  const pathname = usePathname();

  return (
    <nav className={styles.nav} aria-label="Navigasi usaha">
      <div className={styles.inner}>
        {LINKS.map((link) => {
          const active = pathname === link.href;
          return (
            <Link
              key={link.href}
              href={link.href}
              className={`${styles.link} ${active ? styles.active : ""}`}
              aria-current={active ? "page" : undefined}
            >
              {link.label}
            </Link>
          );
        })}
      </div>
    </nav>
  );
}
