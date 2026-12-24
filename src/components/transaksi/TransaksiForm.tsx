"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import {
  createTransaksiAction,
  type TransaksiFormState,
} from "@/app/actions/transaksi";
import type { Akun } from "@/lib/akun-meta";
import {
  JENIS_TRANSAKSI_LABELS,
  type JenisTransaksi,
} from "@/lib/transaksi-meta";
import styles from "@/app/(app)/transaksi/transaksi.module.css";

const INITIAL_STATE: TransaksiFormState = {};

const JENIS_ORDER: JenisTransaksi[] = [
  "penjualan_tunai",
  "modal",
  "pembelian_tunai",
  "beban",
];

const JENIS_PETUNJUK: Record<JenisTransaksi, string> = {
  penjualan_tunai: "Kas atau bank bertambah, pendapatan usaha bertambah.",
  modal: "Kas atau bank bertambah, modal pemilik bertambah.",
  pembelian_tunai: "Persediaan atau aset bertambah, kas atau bank berkurang.",
  beban: "Beban bertambah, kas atau bank berkurang.",
};

const LAWAN_LABEL: Record<JenisTransaksi, string> = {
  penjualan_tunai: "Akun pendapatan",
  modal: "Akun modal",
  pembelian_tunai: "Akun persediaan atau aset",
  beban: "Akun beban",
};

function lawanSesuai(jenis: JenisTransaksi, akun: Akun) {
  if (jenis === "penjualan_tunai") return akun.tipe === "pendapatan";
  if (jenis === "modal") return akun.tipe === "ekuitas" && akun.saldoNormal === "kredit";
  if (jenis === "pembelian_tunai") return akun.tipe === "aset" && !akun.isKas;
  return akun.tipe === "beban";
}

export function TransaksiForm({
  akun,
  today,
  tahunMulai,
}: {
  akun: Akun[];
  today: string;
  tahunMulai: number;
}) {
  const [state, formAction, pending] = useActionState(
    createTransaksiAction,
    INITIAL_STATE,
  );
  const [jenis, setJenis] = useState<JenisTransaksi>("penjualan_tunai");
  const formRef = useRef<HTMLFormElement>(null);
  const kasAccounts = akun.filter((item) => item.isKas);
  const lawanAccounts = akun.filter((item) => lawanSesuai(jenis, item));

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
          {JENIS_ORDER.map((value) => (
            <option key={value} value={value}>
              {JENIS_TRANSAKSI_LABELS[value]}
            </option>
          ))}
        </select>
        <p className={styles.hint}>{JENIS_PETUNJUK[jenis]}</p>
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
            min={`${tahunMulai}-01-01`}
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
          <label className={styles.label} htmlFor="trx-kas">
            Kas atau bank
          </label>
          <select
            id="trx-kas"
            name="akun_kas"
            className={styles.input}
            required
            defaultValue={state.akunKas ?? kasAccounts[0]?.id ?? ""}
          >
            {kasAccounts.map((item) => (
              <option key={item.id} value={item.id}>
                {item.kode} · {item.nama}
              </option>
            ))}
          </select>
        </div>

        <div className={styles.field}>
          <label className={styles.label} htmlFor="trx-lawan">
            {LAWAN_LABEL[jenis]}
          </label>
          <select
            id="trx-lawan"
            name="akun_lawan"
            className={styles.input}
            required
            defaultValue={state.akunLawan ?? lawanAccounts[0]?.id ?? ""}
            key={jenis}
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
        disabled={pending || kasAccounts.length === 0 || lawanAccounts.length === 0}
        aria-busy={pending}
      >
        {pending ? "Menyimpan..." : "Simpan transaksi"}
      </button>
    </form>
  );
}
