"use client";

import { useState } from "react";
import type { Akun } from "@/lib/akun-meta";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import type { Transaksi } from "@/lib/transaksi";
import type { TransaksiArah } from "@/lib/transaksi-meta";
import styles from "@/app/(app)/transaksi/transaksi.module.css";
import { DeleteTransaksiButton } from "./DeleteTransaksiButton";
import { TransaksiForm, type EditTransaksiData } from "./TransaksiForm";

export function TransaksiItem({
  item,
  akun,
  today,
  tanggalMulai,
  edit,
}: {
  item: Transaksi;
  akun: Akun[];
  today: string;
  tanggalMulai: string;
  edit: TransaksiArah | null;
}) {
  const [editing, setEditing] = useState(false);

  if (editing && edit) {
    const data: EditTransaksiData = {
      id: item.id,
      jenis: edit.jenis,
      tanggal: item.tanggal,
      keterangan: item.keterangan,
      nominal: item.nominal,
      akunUtamaId: edit.akunUtamaId,
      akunLawanId: edit.akunLawanId,
    };

    return (
      <li className={`${styles.item} ${styles.itemEditing}`}>
        <div className={styles.editBox} data-print-hide>
          <div className={styles.editHeader}>
            <p className={styles.itemTitle}>Edit {item.nomor}</p>
            <button
              type="button"
              className={styles.cancelButton}
              onClick={() => setEditing(false)}
            >
              Batal
            </button>
          </div>
          <TransaksiForm
            akun={akun}
            today={today}
            tanggalMulai={tanggalMulai}
            transaksi={data}
            onSuccess={() => setEditing(false)}
          />
        </div>
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <div className={styles.itemMain}>
        <p className={styles.itemTitle}>{item.keterangan}</p>
        <p className={styles.itemMeta}>
          {formatTanggalPendek(item.tanggal)} · {item.nomor}
        </p>
        <p className={styles.itemRincian}>{item.rincian}</p>
      </div>
      <div className={styles.itemSide}>
        <span className={`${styles.amount} ${styles[item.arah]}`}>
          {item.arah === "masuk" ? "+" : item.arah === "keluar" ? "−" : ""}
          {formatRupiah(item.nominal)}
        </span>
        <div className={styles.itemActions} data-print-hide>
          {edit ? (
            <button
              type="button"
              className={styles.editButton}
              onClick={() => setEditing(true)}
              aria-label={`Edit transaksi ${item.nomor}`}
            >
              Edit
            </button>
          ) : null}
          <DeleteTransaksiButton id={item.id} nomor={item.nomor} />
        </div>
      </div>
    </li>
  );
}
