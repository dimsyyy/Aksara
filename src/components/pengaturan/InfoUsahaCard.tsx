"use client";

import { useActionState, useState } from "react";
import {
  updateInfoUsahaAction,
  type InfoUsahaState,
} from "@/app/actions/pengaturan";
import {
  formatMulaiUsaha,
  JENIS_USAHA,
  JENIS_USAHA_LABELS,
  NAMA_BULAN,
  type JenisUsaha,
} from "@/lib/usaha-meta";
import styles from "@/app/(app)/pengaturan/pengaturan.module.css";

const INITIAL_STATE: InfoUsahaState = {};

export function InfoUsahaCard({
  nama,
  jenis,
  tahunMulai,
  bulanMulai,
  tahunOptions,
  periodeTerkunci,
  canEdit,
}: {
  nama: string;
  jenis: JenisUsaha;
  tahunMulai: number;
  bulanMulai: number;
  tahunOptions: number[];
  periodeTerkunci: boolean;
  canEdit: boolean;
}) {
  const [editing, setEditing] = useState(false);
  const [state, formAction, pending] = useActionState(
    async (previousState: InfoUsahaState, formData: FormData) => {
      const result = await updateInfoUsahaAction(previousState, formData);
      if (result.success) setEditing(false);
      return result;
    },
    INITIAL_STATE,
  );

  if (!editing) {
    return (
      <div className={styles.infoBody}>
        {state.success ? (
          <p className={styles.success} role="status">
            {state.success}
          </p>
        ) : null}
        <dl className={styles.infoGrid}>
          <div className={styles.infoItem}>
            <dt>Nama usaha</dt>
            <dd>{nama}</dd>
          </div>
          <div className={styles.infoItem}>
            <dt>Jenis usaha</dt>
            <dd>{JENIS_USAHA_LABELS[jenis]}</dd>
          </div>
          <div className={styles.infoItem}>
            <dt>Periode awal</dt>
            <dd>{formatMulaiUsaha(tahunMulai, bulanMulai)}</dd>
          </div>
        </dl>
        {canEdit && periodeTerkunci ? (
          <p className={styles.note}>
            Periode awal terkunci karena sudah ada saldo awal atau transaksi
            tercatat.
          </p>
        ) : null}
        {canEdit ? (
          <div className={styles.infoActions}>
            <button
              type="button"
              className={styles.primaryButton}
              onClick={() => setEditing(true)}
            >
              Edit informasi
            </button>
          </div>
        ) : (
          <p className={styles.note}>
            Hanya Pemilik yang dapat mengubah informasi usaha.
          </p>
        )}
      </div>
    );
  }

  return (
    <form action={formAction} className={styles.form} noValidate>
      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor="usaha-nama">
          Nama usaha
        </label>
        <input
          id="usaha-nama"
          name="nama"
          type="text"
          className={styles.input}
          required
          maxLength={120}
          defaultValue={state.nama ?? nama}
        />
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="usaha-jenis">
          Jenis usaha
        </label>
        <select
          id="usaha-jenis"
          name="jenis_usaha"
          className={styles.input}
          defaultValue={state.jenis ?? jenis}
        >
          {JENIS_USAHA.map((value) => (
            <option key={value} value={value}>
              {JENIS_USAHA_LABELS[value]}
            </option>
          ))}
        </select>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="usaha-tahun">
            Tahun mulai
          </label>
          <select
            id="usaha-tahun"
            name="tahun_mulai"
            className={styles.input}
            disabled={periodeTerkunci}
            defaultValue={String(state.tahunMulai ?? tahunMulai)}
          >
            {tahunOptions.map((tahun) => (
              <option key={tahun} value={tahun}>
                {tahun}
              </option>
            ))}
          </select>
          {periodeTerkunci ? (
            <input type="hidden" name="tahun_mulai" value={tahunMulai} />
          ) : null}
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="usaha-bulan">
            Bulan mulai
          </label>
          <select
            id="usaha-bulan"
            name="bulan_mulai"
            className={styles.input}
            disabled={periodeTerkunci}
            defaultValue={String(state.bulanMulai ?? bulanMulai)}
          >
            {NAMA_BULAN.map((nama, index) => (
              <option key={nama} value={index + 1}>
                {nama}
              </option>
            ))}
          </select>
          {periodeTerkunci ? (
            <input type="hidden" name="bulan_mulai" value={bulanMulai} />
          ) : null}
        </div>
      </div>

      <p className={styles.hint}>
        {periodeTerkunci
          ? "Periode awal terkunci karena sudah ada saldo awal atau transaksi tercatat."
          : "Bagan akun yang sudah ada tidak berubah saat jenis usaha diubah."}
      </p>

      <div className={styles.formActions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          {pending ? "Menyimpan..." : "Simpan perubahan"}
        </button>
        <button
          type="button"
          className={styles.ghostButton}
          onClick={() => setEditing(false)}
          disabled={pending}
        >
          Batal
        </button>
      </div>
    </form>
  );
}
