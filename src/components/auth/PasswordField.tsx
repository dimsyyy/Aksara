"use client";

import { useState } from "react";
import styles from "./auth-ui.module.css";

type PasswordFieldProps = {
  id: string;
  name: string;
  label: string;
  autoComplete: "current-password" | "new-password";
  placeholder?: string;
  minLength?: number;
};

export function PasswordField({
  id,
  name,
  label,
  autoComplete,
  placeholder = "Minimal 8 karakter",
  minLength,
}: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div className={styles.field} data-reveal>
      <label className={styles.label} htmlFor={id}>
        {label}
      </label>
      <div className={styles.passwordWrap}>
        <input
          id={id}
          name={name}
          type={visible ? "text" : "password"}
          className={`${styles.input} ${styles.passwordInput}`}
          autoComplete={autoComplete}
          required
          minLength={minLength}
          placeholder={placeholder}
        />
        <button
          type="button"
          className={styles.passwordToggle}
          onClick={() => setVisible((current) => !current)}
          aria-pressed={visible}
          aria-label={
            visible ? `Sembunyikan ${label.toLowerCase()}` : `Tampilkan ${label.toLowerCase()}`
          }
        >
          {visible ? "Sembunyikan" : "Tampilkan"}
        </button>
      </div>
    </div>
  );
}
