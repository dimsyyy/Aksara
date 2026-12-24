"use client";

import { useActionState } from "react";
import {
  deleteTransaksiAction,
  type HapusTransaksiState,
} from "@/app/actions/transaksi";
import styles from "@/app/(app)/transaksi/transaksi.module.css";

const INITIAL_STATE: HapusTransaksiState = {};

export function DeleteTransaksiButton({
  id,
  nomor,
}: {
  id: number;
  nomor: string;
}) {
  const [state, formAction, pending] = useActionState(
    deleteTransaksiAction,
    INITIAL_STATE,
  );

  return (
    <form
      action={formAction}
      className={styles.deleteForm}
      onSubmit={(event) => {
        if (!window.confirm(`Hapus transaksi ${nomor}?`)) {
          event.preventDefault();
        }
      }}
    >
      <input type="hidden" name="id" value={id} />
      <button
        type="submit"
        className={styles.deleteButton}
        disabled={pending}
        aria-label={`Hapus transaksi ${nomor}`}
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
