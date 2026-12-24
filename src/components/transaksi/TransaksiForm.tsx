"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTransaksiAction,
  updateTransaksiAction,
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

export type EditTransaksiData = {
  id: number;
  jenis: JenisTransaksi;
  tanggal: string;
  keterangan: string;
  nominal: number;
  akunUtamaId: number;
  akunLawanId: number;
};

export function TransaksiForm({
  akun,
  today,
  tanggalMulai,
  transaksi,
  onSuccess,
}: {
  akun: Akun[];
  today: string;
  tanggalMulai: string;
  transaksi?: EditTransaksiData;
  onSuccess?: () => void;
}) {
  const [state, formAction, pending] = useActionState(
    transaksi ? updateTransaksiAction : createTransaksiAction,
    INITIAL_STATE,
  );
  const [jenis, setJenis] = useState<JenisTransaksi>(
    transaksi?.jenis ?? "penjualan_tunai",
  );
  const formRef = useRef<HTMLFormElement>(null);
  const idPrefix = transaksi ? `edit-${transaksi.id}` : "trx";
  const config = TRANSAKSI_CONFIG[jenis];
  const utamaAccounts = akun.filter(config.utama);
  const lawanAccounts = akun.filter(config.lawan);
  const akunUtama = state.akunUtama ?? (transaksi ? String(transaksi.akunUtamaId) : "");
  const akunLawan = state.akunLawan ?? (transaksi ? String(transaksi.akunLawanId) : "");
  const utamaDefault =
    utamaAccounts.find((item) => String(item.id) === akunUtama)?.id ??
    utamaAccounts[0]?.id ??
    "";
  const lawanDefault =
    lawanAccounts.find((item) => String(item.id) === akunLawan)?.id ??
    lawanAccounts[0]?.id ??
    "";

  useEffect(() => {
    if (!state.success) return;
    if (transaksi) {
      onSuccess?.();
    } else {
      formRef.current?.reset();
    }
  }, [state, transaksi, onSuccess]);

  return (
    <form
      ref={formRef}
      action={formAction}
      className={styles.form}
      noValidate
    >
      {transaksi ? (
        <input type="hidden" name="id" value={transaksi.id} />
      ) : null}
      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}
      {state.success && !transaksi ? (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${idPrefix}-jenis`}>
          Jenis transaksi
        </label>
        <select
          id={`${idPrefix}-jenis`}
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
          <label className={styles.label} htmlFor={`${idPrefix}-tanggal`}>
            Tanggal
          </label>
          <input
            id={`${idPrefix}-tanggal`}
            name="tanggal"
            type="date"
            className={styles.input}
            required
            min={tanggalMulai}
            max={today}
            defaultValue={state.tanggal ?? transaksi?.tanggal ?? today}
          />
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}-nominal`}>
            Nominal (Rp)
          </label>
          <input
            id={`${idPrefix}-nominal`}
            name="nominal"
            type="text"
            inputMode="numeric"
            className={styles.input}
            required
            placeholder="Contoh: 1500000"
            defaultValue={
              state.nominal ??
              (transaksi ? String(transaksi.nominal) : "")
            }
          />
        </div>
      </div>

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`${idPrefix}-keterangan`}>
          Keterangan
        </label>
        <input
          id={`${idPrefix}-keterangan`}
          name="keterangan"
          type="text"
          className={styles.input}
          required
          maxLength={255}
          placeholder="Contoh: Penjualan barang dagangan"
          defaultValue={state.keterangan ?? transaksi?.keterangan ?? ""}
        />
      </div>

      <div className={styles.row}>
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`${idPrefix}-utama`}>
            {config.labelUtama}
          </label>
          <select
            id={`${idPrefix}-utama`}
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
          <label className={styles.label} htmlFor={`${idPrefix}-lawan`}>
            {config.labelLawan}
          </label>
          <select
            id={`${idPrefix}-lawan`}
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
        disabled={
          pending || utamaAccounts.length === 0 || lawanAccounts.length === 0
        }
        aria-busy={pending}
      >
        {pending
          ? "Menyimpan..."
          : transaksi
            ? "Simpan perubahan"
            : "Simpan transaksi"}
      </button>
    </form>
  );
}
