"use client";

import { useActionState, useEffect, useRef } from "react";
import {
  tambahPegawaiAction,
  type PegawaiState,
} from "@/app/actions/pengaturan";
import styles from "@/app/(app)/pengaturan/pengaturan.module.css";

const INITIAL_STATE: PegawaiState = {};

export function TambahPegawaiForm() {
  const [state, formAction, pending] = useActionState(
    tambahPegawaiAction,
    INITIAL_STATE,
  );
  const formRef = useRef<HTMLFormElement>(null);

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className={styles.form} noValidate>
      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success ? (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      ) : null}

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="pegawai-nama">
            Nama lengkap
          </label>
          <input
            id="pegawai-nama"
            name="nama"
            type="text"
            className={styles.input}
            required
            maxLength={120}
            placeholder="Contoh: Siti Rahma"
            defaultValue={state.nama ?? ""}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="pegawai-username">
            Username
          </label>
          <input
            id="pegawai-username"
            name="username"
            type="text"
            className={styles.input}
            required
            autoComplete="off"
            autoCapitalize="none"
            spellCheck={false}
            maxLength={30}
            placeholder="siti.rahma"
            defaultValue={state.username ?? ""}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="pegawai-password">
          Password
        </label>
        <input
          id="pegawai-password"
          name="password"
          type="password"
          className={styles.input}
          required
          autoComplete="new-password"
          minLength={8}
          maxLength={72}
          placeholder="Minimal 8 karakter"
        />
        <p className={styles.hint}>
          Pegawai memakai username dan password ini untuk login.
        </p>
      </div>

      <button
        type="submit"
        className={styles.primaryButton}
        disabled={pending}
        aria-busy={pending}
      >
        {pending ? "Menambahkan..." : "Tambah pegawai"}
      </button>
    </form>
  );
}
