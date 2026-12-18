"use client";

import { useActionState } from "react";
import { registerAction, type AuthState } from "@/app/actions/auth";
import { useReveal } from "@/hooks/useReveal";
import { PasswordField } from "./PasswordField";
import styles from "./auth-ui.module.css";

const INITIAL_STATE: AuthState = {};

export function RegisterForm() {
  const [state, formAction, pending] = useActionState(
    registerAction,
    INITIAL_STATE,
  );
  const revealRef = useReveal<HTMLFormElement>();

  return (
    <form
      ref={revealRef}
      action={formAction}
      className={styles.form}
      noValidate
    >
      {state.error ? (
        <p className={styles.error} role="alert" data-reveal>
          {state.error}
        </p>
      ) : null}

      <p className={styles.note} data-reveal>
        Akun baru belum terikat usaha. Setelah masuk, buat usaha pertama Anda
        sebagai Pemilik. Akun Admin untuk pegawai ditambahkan kemudian dari
        daftar pegawai.
      </p>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="register-name">
          Nama lengkap
        </label>
        <input
          id="register-name"
          name="name"
          type="text"
          className={styles.input}
          autoComplete="name"
          required
          placeholder="Nama pemilik usaha"
          defaultValue={state.name ?? ""}
        />
      </div>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="register-username">
          Username
        </label>
        <input
          id="register-username"
          name="username"
          type="text"
          className={styles.input}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="huruf, angka, titik, garis bawah"
          defaultValue={state.username ?? ""}
        />
      </div>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="register-email">
          Email (opsional)
        </label>
        <input
          id="register-email"
          name="email"
          type="email"
          className={styles.input}
          autoComplete="email"
          placeholder="nama@usaha.id"
          defaultValue={state.email ?? ""}
        />
      </div>

      <PasswordField
        id="register-password"
        name="password"
        label="Password"
        autoComplete="new-password"
        minLength={8}
      />

      <PasswordField
        id="register-confirm-password"
        name="confirmPassword"
        label="Konfirmasi password"
        autoComplete="new-password"
        minLength={8}
        placeholder="Ulangi password"
      />

      <button
        type="submit"
        className={styles.submit}
        disabled={pending}
        aria-busy={pending}
        data-reveal
      >
        {pending ? "Menyimpan..." : "Buat akun pemilik"}
      </button>
    </form>
  );
}
