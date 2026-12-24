"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTransaksiAction,
  type TransaksiFormState,
} from "@/app/actions/transaksi";
import type { Akun } from "@/lib/akun-meta";
import {
  JENIS_PENERIMAAN,
  JENIS_PENGELUARAN,
  JENIS_TRANSAKSI_LABELS,
  TRANSAKSI_CONFIG,
  type JenisTransaksi,
} from "@/lib/transaksi-meta";
import styles from "@/app/(app)/transaksi/transaksi.module.css";

const INITIAL_STATE: TransaksiFormState = {};

export function TransaksiForm({
  akun,
  today,
  tanggalMulai,
}: {
  akun: Akun[];
  today: string;
  tanggalMulai: string;
}) {
  const [state, formAction, pending] = useActionState(
    createTransaksiAction,
    INITIAL_STATE,
  );
  const [jenis, setJenis] = useState<JenisTransaksi>("penjualan_tunai");
  const formRef = useRef<HTMLFormElement>(null);
  const config = TRANSAKSI_CONFIG[jenis];
  const utamaAccounts = akun.filter(config.utama);
  const lawanAccounts = akun.filter(config.lawan);
  const utamaDefault =
    utamaAccounts.find((item) => String(item.id) === state.akunUtama)?.id ??
    utamaAccounts[0]?.id ??
    "";
  const lawanDefault =
    lawanAccounts.find((item) => String(item.id) === state.akunLawan)?.id ??
    lawanAccounts[0]?.id ??
    "";

  useEffect(() => {
    if (state.success) formRef.current?.reset();
  }, [state]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      noValidate
    >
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

      <div className={styles.field}>
        <label className={styles.label} htmlFor="trx-jenis">
          Jenis transaksi
        </label>
        <select
          id="trx-jenis"
          name="jenis"
          className={styles.input}
          value={jenis}
          onChange={(event) => setJenis(event.target.value as JenisTransaksi)}
        >
          <optgroup label="Penerimaan">
            {JENIS_PENERIMAAN.map((value) => (
              <option key={value} value={value}>
                {JENIS_TRANSAKSI_LABELS[value]}
              </option>
            ))}
          </optgroup>
          <optgroup label="Pengeluaran">
            {JENIS_PENGELUARAN.map((value) => (
              <option key={value} value={value}>
                {JENIS_TRANSAKSI_LABELS[value]}
              </option>
            ))}
          </optgroup>
        </select>
        <p className={styles.hint}>{config.petunjuk}</p>
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="trx-tanggal">
            Tanggal
          </label>
          <input
            id="trx-tanggal"
            name="tanggal"
            type="date"
            className={styles.input}
            required
            min={tanggalMulai}
            max={today}
            defaultValue={state.tanggal ?? today}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="trx-nominal">
            Nominal (Rp)
          </label>
          <input
            id="trx-nominal"
            name="nominal"
            type="text"
            inputMode="numeric"
            className={styles.input}
            required
            placeholder="Contoh: 1500000"
            defaultValue={state.nominal ?? ""}
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor="trx-keterangan">
          Keterangan
        </label>
        <input
          id="trx-keterangan"
          name="keterangan"
          type="text"
          className={styles.input}
          required
          maxLength={255}
          placeholder="Contoh: Penjualan barang dagangan"
          defaultValue={state.keterangan ?? ""}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor="trx-utama">
            {config.labelUtama}
          </label>
          <select
            id="trx-utama"
            name="akun_utama"
            className={styles.input}
            required
            key={`utama-${jenis}`}
            defaultValue={utamaDefault}
          >
            {utamaAccounts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.kode} · {item.nama}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="trx-lawan">
            {config.labelLawan}
          </label>
          <select
            id="trx-lawan"
            name="akun_lawan"
            className={styles.input}
            required
            key={`lawan-${jenis}`}
            defaultValue={lawanDefault}
          >
            {lawanAccounts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.kode} · {item.nama}
              </option>
            ))}
          </select>
        </div>
      </div>

      <button
        type="submit"
        className={styles.submit}
        disabled={pending || utamaAccounts.length === 0 || lawanAccounts.length === 0}
        aria-busy={pending}
      >
        {pending ? "Menyimpan..." : "Simpan transaksi"}
      </button>
    </form>
  );
}
