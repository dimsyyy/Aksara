"use client";

import { useActionState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { useReveal } from "@/hooks/useReveal";
import { PasswordField } from "./PasswordField";
import styles from "./auth-ui.module.css";

const INITIAL_STATE: AuthState = {};

export function LoginForm({ registered }: { registered: boolean }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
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
      {registered ? (
        <p className={styles.success} role="status" data-reveal>
          Akun berhasil dibuat. Silakan masuk.
        </p>
      ) : null}
      {state.error ? (
        <p className={styles.error} role="alert" data-reveal>
          {state.error}
        </p>
      ) : null}

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="login-username">
          Username
        </label>
        <input
          id="login-username"
          name="username"
          type="text"
          className={styles.input}
          autoComplete="username"
          autoCapitalize="none"
          spellCheck={false}
          required
          placeholder="nama.akun"
          defaultValue={state.username ?? ""}
        />
      </div>

      <PasswordField
        id="login-password"
        name="password"
        label="Password"
        autoComplete="current-password"
        placeholder=""
      />

      <button
        type="submit"
        className={styles.submit}
        disabled={pending}
        aria-busy={pending}
        data-reveal
      >
        {pending ? "Memeriksa..." : "Masuk"}
      </button>
    </form>
  );
}
