"use client";

import { useActionState, useRef } from "react";
import {
  tambahKontakAction,
  ubahKontakAction,
  type KontakFormState,
} from "@/app/actions/kontak";
import {
  JENIS_KONTAK_LABELS,
  type JenisKontak,
  type Kontak,
} from "@/lib/kontak-meta";
import styles from "@/app/(app)/data/data.module.css";

const INITIAL_STATE: KontakFormState = {};

export function KontakForm({
  jenis,
  kontak,
  onDone,
}: {
  jenis: JenisKontak;
  kontak?: Kontak;
  onDone?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = Boolean(kontak);
  const [tambahState, tambahAction, tambahPending] = useActionState(
    async (previousState: KontakFormState, formData: FormData) => {
      const result = await tambahKontakAction(previousState, formData);
      if (result.success) formRef.current?.reset();
      return result;
    },
    INITIAL_STATE,
  );
  const [ubahState, ubahAction, ubahPending] = useActionState(
    async (previousState: KontakFormState, formData: FormData) => {
      const result = await ubahKontakAction(previousState, formData);
      if (result.success) onDone?.();
      return result;
    },
    INITIAL_STATE,
  );

  const state = isEdit ? ubahState : tambahState;
  const action = isEdit ? ubahAction : tambahAction;
  const pending = isEdit ? ubahPending : tambahPending;
  const label = JENIS_KONTAK_LABELS[jenis].toLowerCase();
  const idSuffix = kontak ? `-${kontak.id}` : "";

  return (
    <form ref={formRef} action={action} className={styles.form} noValidate>
      {kontak ? (
        <input type="hidden" name="id" value={kontak.id} />
      ) : null}
      <input type="hidden" name="jenis" value={jenis} />

      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}
      {!isEdit && state.success ? (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      ) : null}

      <div className={styles.row}>
        <div className={styles.field}>
          <label
            className={styles.label}
            htmlFor={`kontak-nama${idSuffix}`}
          >
            Nama {label}
          </label>
          <input
            id={`kontak-nama${idSuffix}`}
            name="nama"
            type="text"
            className={styles.input}
            required
            maxLength={120}
            placeholder={
              jenis === "pelanggan"
                ? "Contoh: Toko Sinar Jaya"
                : "Contoh: CV Sumber Tani"
            }
            defaultValue={state.nama ?? kontak?.nama ?? ""}
          />
        </div>

        <div className={styles.field}>
          <label
            className={styles.label}
            htmlFor={`kontak-telepon${idSuffix}`}
          >
            Nomor telepon
          </label>
          <input
            id={`kontak-telepon${idSuffix}`}
            name="telepon"
            type="tel"
            className={styles.input}
            maxLength={30}
            placeholder="Opsional"
            defaultValue={state.telepon ?? kontak?.telepon ?? ""}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`kontak-alamat${idSuffix}`}>
          Alamat
        </label>
        <input
          id={`kontak-alamat${idSuffix}`}
          name="alamat"
          type="text"
          className={styles.input}
          maxLength={255}
          placeholder="Opsional"
          defaultValue={state.alamat ?? kontak?.alamat ?? ""}
        />
      </div>

      <div className={styles.formActions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          {pending
            ? "Menyimpan..."
            : isEdit
              ? "Simpan perubahan"
              : `Tambah ${label}`}
        </button>
        {isEdit ? (
          <button
            type="button"
            className={styles.ghostButton}
            onClick={onDone}
            disabled={pending}
          >
            Batal
          </button>
        ) : null}
      </div>
    </form>
  );
}
