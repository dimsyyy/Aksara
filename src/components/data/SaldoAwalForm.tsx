"use client";

import { useActionState, useState } from "react";
import {
  simpanSaldoAwalAction,
  type SaldoAwalFormState,
} from "@/app/actions/saldo-awal";
import type { Akun } from "@/lib/akun-meta";
import styles from "@/app/(app)/data/data.module.css";

const INITIAL_STATE: SaldoAwalFormState = {};

export function SaldoAwalForm({
  akun,
  initial,
}: {
  akun: Akun[];
  initial: Record<number, number>;
}) {
  const [state, action, pending] = useActionState(
    simpanSaldoAwalAction,
    INITIAL_STATE,
  );
  const [nilai, setNilai] = useState<Record<number, string>>(() => {
    const awal: Record<number, string> = {};
    for (const item of akun) {
      const value = initial[item.id];
      if (value) awal[item.id] = String(value);
    }
    return awal;
  });

  return (
    <form action={action} className={styles.form} noValidate>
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

      <div className={styles.saldoList}>
        {akun.map((item) => (
          <div key={item.id} className={styles.saldoItem}>
            <div className={styles.saldoAkun}>
              <p className={styles.saldoNama}>
                <span className={styles.saldoKode}>{item.kode}</span>{" "}
                {item.nama}
              </p>
              <p className={styles.saldoSide}>
                Saldo normal {item.saldoNormal === "debit" ? "debit" : "kredit"}
              </p>
            </div>
            <input
              id={`saldo-${item.id}`}
              name={`saldo_${item.id}`}
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              className={styles.input}
              aria-label={`Saldo awal ${item.nama}`}
              placeholder="0"
              value={nilai[item.id] ?? ""}
              onChange={(event) =>
                setNilai((previous) => ({
                  ...previous,
                  [item.id]: event.target.value,
                }))
              }
            />
          </div>
        ))}
      </div>

      <div className={styles.formActions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          {pending ? "Menyimpan..." : "Simpan saldo awal"}
        </button>
      </div>
    </form>
  );
}
