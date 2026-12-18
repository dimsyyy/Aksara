"use client";

import { MotionConfig, motion } from "motion/react";
import { useActionState, useState } from "react";
import { loginAction, type AuthState } from "@/app/actions/auth";
import { ROLE_LABELS, type Role } from "@/lib/roles";
import { PasswordField } from "./PasswordField";
import { useReveal } from "./useReveal";
import styles from "./auth-ui.module.css";

const ROLE_OPTIONS: Array<{ value: Role; letter: string; description: string }> = [
  {
    value: "pemilik",
    letter: "P",
    description: "Kelola usaha, laporan, dan riwayat transaksi.",
  },
  {
    value: "admin",
    letter: "A",
    description: "Transaksi harian, tanpa laporan dan riwayat.",
  },
];

const INITIAL_STATE: AuthState = {};

export function LoginForm({ registered }: { registered: boolean }) {
  const [state, formAction, pending] = useActionState(
    loginAction,
    INITIAL_STATE,
  );
  const [roleChoice, setRoleChoice] = useState<Role | null>(null);
  const role = roleChoice ?? state.role ?? "pemilik";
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
          Akun pemilik berhasil dibuat. Silakan masuk.
        </p>
      ) : null}
      {state.error ? (
        <p className={styles.error} role="alert" data-reveal>
          {state.error}
        </p>
      ) : null}

      <fieldset className={styles.roleFieldset} data-reveal>
        <legend className={`${styles.label} ${styles.roleLegend}`}>
          Masuk sebagai
        </legend>
        <MotionConfig reducedMotion="user">
          <div className={styles.roleList}>
            {ROLE_OPTIONS.map((option) => {
              const active = role === option.value;
              return (
                <label
                  key={option.value}
                  className={`${styles.roleOption} ${
                    active ? styles.roleOptionActive : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="role"
                    value={option.value}
                    checked={active}
                    onChange={() => setRoleChoice(option.value)}
                    className={styles.roleInput}
                  />
                  <span className={styles.roleAvatar} aria-hidden="true">
                    {option.letter}
                  </span>
                  <span className={styles.roleText}>
                    <span className={styles.roleName}>
                      {ROLE_LABELS[option.value]}
                    </span>
                    <span className={styles.roleDesc}>{option.description}</span>
                  </span>
                  <span className={styles.roleDot} aria-hidden="true">
                    {active ? (
                      <motion.span
                        layoutId="login-role-dot"
                        className={styles.roleDotFill}
                        transition={{
                          duration: 0.2,
                          ease: [0.22, 1, 0.36, 1],
                        }}
                      />
                    ) : null}
                  </span>
                </label>
              );
            })}
          </div>
        </MotionConfig>
      </fieldset>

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
