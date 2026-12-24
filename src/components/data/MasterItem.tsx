"use client";

import { useActionState, useState } from "react";
import {
  hapusAsetAction,
  hapusBankAction,
  hapusBarangAction,
  hapusKategoriAction,
  type HapusMasterState,
} from "@/app/actions/data-master";
import { JENIS_KATEGORI_LABELS } from "@/lib/data-meta";
import { formatRupiah, formatTanggalPendek } from "@/lib/format";
import styles from "@/app/(app)/data/data.module.css";
import {
  MasterForm,
  type MasterJenis,
  type MasterRecord,
} from "./MasterForm";

const INITIAL_DELETE_STATE: HapusMasterState = {};

const DELETE_ACTIONS = {
  bank: hapusBankAction,
  kategori: hapusKategoriAction,
  barang: hapusBarangAction,
  aset: hapusAsetAction,
};

function getDetail(jenis: MasterJenis, item: MasterRecord) {
  if (jenis === "bank") {
    const detail = [item.nomorRekening, item.atasNama]
      .filter(Boolean)
      .join(" · ");
    return detail || "Belum ada detail rekening";
  }
  if (jenis === "kategori") {
    return item.jenisKategori
      ? JENIS_KATEGORI_LABELS[item.jenisKategori]
      : "Belum ada jenis";
  }
  if (jenis === "aset") {
    const detail = [
      item.kelompok,
      item.subKelompok,
      item.masaManfaat ? `${item.masaManfaat} tahun` : "",
      item.tanggalPerolehan
        ? formatTanggalPendek(item.tanggalPerolehan)
        : "",
      item.hargaPerolehan ? formatRupiah(item.hargaPerolehan) : "",
      item.keterangan ?? "",
    ]
      .filter(Boolean)
      .join(" · ");
    return detail || "Belum ada detail aset";
  }
  const harga = item.harga ? formatRupiah(item.harga) : "";
  return [item.satuan, harga].filter(Boolean).join(" · ") || "Belum ada detail";
}

function HapusMasterButton({
  jenis,
  item,
  label,
}: {
  jenis: MasterJenis;
  item: MasterRecord;
  label: string;
}) {
  const [state, formAction, pending] = useActionState(
    DELETE_ACTIONS[jenis],
    INITIAL_DELETE_STATE,
  );
  const labelLower = label.toLowerCase();

  return (
    <form
      action={formAction}
      className={styles.deleteForm}
      onSubmit={(event) => {
        if (!window.confirm(`Hapus ${labelLower} ${item.nama}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={item.id} />
      <button
        type="submit"
        className={styles.deleteButton}
        disabled={pending}
        aria-label={`Hapus ${labelLower} ${item.nama}`}
      >
        {pending ? "Menghapus..." : "Hapus"}
      </button>
      {state.error ? (
        <p className={styles.rowError} role="alert">
          {state.error}
        </p>
      ) : null}
    </form>
  );
}

export function MasterItem({
  jenis,
  item,
  label,
}: {
  jenis: MasterJenis;
  item: MasterRecord;
  label: string;
}) {
  const [editing, setEditing] = useState(false);
  const labelLower = label.toLowerCase();

  if (editing) {
    return (
      <li className={`${styles.item} ${styles.itemEditing}`}>
        <MasterForm
          jenis={jenis}
          label={label}
          record={item}
          onDone={() => setEditing(false)}
        />
      </li>
    );
  }

  return (
    <li className={styles.item}>
      <span className={styles.avatar} aria-hidden="true">
        {item.nama.charAt(0).toUpperCase()}
      </span>
      <div className={styles.itemMain}>
        <p className={styles.itemName}>{item.nama}</p>
        <p className={styles.itemMeta}>{getDetail(jenis, item)}</p>
      </div>
      <div className={styles.itemActions}>
        <button
          type="button"
          className={styles.editButton}
          onClick={() => setEditing(true)}
          aria-label={`Edit ${labelLower} ${item.nama}`}
        >
          Edit
        </button>
        <HapusMasterButton jenis={jenis} item={item} label={label} />
      </div>
    </li>
  );
}
