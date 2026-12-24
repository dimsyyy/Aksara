"use client";

import styles from "@/app/(app)/laporan/laporan.module.css";

export function PrintButton({ label }: { label: string }) {
  return (
    <button
      type="button"
      className={styles.printButton}
      onClick={() => window.print()}
      title="Simpan sebagai PDF lewat dialog cetak"
    >
      Cetak {label}
    </button>
  );
}
