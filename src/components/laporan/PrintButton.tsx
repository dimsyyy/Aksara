"use client";

import styles from "@/app/(app)/laporan/laporan.module.css";

export function PrintButton() {
  return (
    <button
      type="button"
      className={styles.printButton}
      onClick={() => window.print()}
    >
      Simpan PDF
    </button>
  );
}
