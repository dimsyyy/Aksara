"use client";

import { useActionState, useState } from "react";
import {
  hapusKontakAction,
  type HapusKontakState,
} from "@/app/actions/kontak";
import {
  JENIS_KONTAK_LABELS,
  type JenisKontak,
  type Kontak,
} from "@/lib/kontak-meta";
import styles from "@/app/(app)/data/data.module.css";
import { KontakForm } from "./KontakForm";

const INITIAL_DELETE_STATE: HapusKontakState = {};

function HapusKontakButton({
  id,
  jenis,
  nama,
}: {
  id: number;
  jenis: JenisKontak;
  nama: string;
}) {
  const [state, formAction, pending] = useActionState(
    hapusKontakAction,
    INITIAL_DELETE_STATE,
  );
  const label = JENIS_KONTAK_LABELS[jenis].toLowerCase();

  return (
    <form
      action={formAction}
      className={styles.deleteForm}
      onSubmit={(event) => {
        if (!window.confirm(`Hapus ${label} ${nama}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <input type="hidden" name="jenis" value={jenis} />
      <button
        type="submit"
        className={styles.deleteButton}
        disabled={pending}
        aria-label={`Hapus ${label} ${nama}`}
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

export function KontakItem({
  jenis,
  kontak,
}: {
  jenis: JenisKontak;
  kontak: Kontak;
}) {
  const [editing, setEditing] = useState(false);
  const label = JENIS_KONTAK_LABELS[jenis].toLowerCase();

  if (editing) {
    return (
      <li className={`${styles.item} ${styles.itemEditing}`}>
        <KontakForm
          jenis={jenis}
          kontak={kontak}
          onDone={() => setEditing(false)}
        />
      </li>
    );
  }

  const detail = [kontak.telepon, kontak.alamat].filter(Boolean).join(" · ");

  return (
    <li className={styles.item}>
      <span className={styles.avatar} aria-hidden="true">
        {kontak.nama.charAt(0).toUpperCase()}
      </span>
      <div className={styles.itemMain}>
        <p className={styles.itemName}>{kontak.nama}</p>
        <p className={styles.itemMeta}>{detail || "Belum ada kontak"}</p>
      </div>
      <div className={styles.itemActions}>
        <button
          type="button"
          className={styles.editButton}
          onClick={() => setEditing(true)}
          aria-label={`Edit ${label} ${kontak.nama}`}
        >
          Edit
        </button>
        <HapusKontakButton id={kontak.id} jenis={jenis} nama={kontak.nama} />
      </div>
    </li>
  );
}
