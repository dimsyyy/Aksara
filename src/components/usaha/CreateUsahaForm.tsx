"use client";

import { MotionConfig, motion } from "motion/react";
import { useActionState, useState } from "react";
import { createUsahaAction, type UsahaFormState } from "@/app/actions/usaha";
import { useReveal } from "@/hooks/useReveal";
import {
  NAMA_BULAN,
  type JenisUsaha,
} from "@/lib/usaha-meta";
import styles from "./usaha-ui.module.css";

const JENIS_OPTIONS: Array<{
  value: JenisUsaha;
  letter: string;
  label: string;
  description: string;
}> = [
  {
    value: "perdagangan",
    letter: "D",
    label: "Perdagangan",
    description: "Jual beli barang dan stok.",
  },
  {
    value: "pertanian",
    letter: "T",
    label: "Pertanian",
    description: "Biaya tanam, panen, dan hasil.",
  },
  {
    value: "perorangan",
    letter: "P",
    label: "Perorangan",
    description: "Usaha jasa dan keperluan pribadi.",
  },
];

const INITIAL_STATE: UsahaFormState = {};

export function CreateUsahaForm({
  hasUsaha,
  tahunOptions,
}: {
  hasUsaha: boolean;
  tahunOptions: number[];
}) {
  const [state, formAction, pending] = useActionState(
    createUsahaAction,
    INITIAL_STATE,
  );
  const [choice, setChoice] = useState<JenisUsaha | null>(null);
  const [tahun, setTahun] = useState<number>(
    state.tahunMulai ?? tahunOptions[0] ?? new Date().getFullYear(),
  );
  const [bulan, setBulan] = useState<number>(
    state.bulanMulai ?? new Date().getMonth() + 1,
  );
  const jenis = choice ?? state.jenis ?? "perdagangan";
  const revealRef = useReveal<HTMLFormElement>();
  const tahunTerbaru = tahunOptions[0] ?? tahun;
  const tahunTerlama = tahunOptions[tahunOptions.length - 1] ?? tahun;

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
        {hasUsaha
          ? "Usaha baru akan ditambahkan ke akun ini dan Anda tercatat sebagai Pemilik."
          : "Usaha pertama Anda akan langsung tercatat atas nama Anda sebagai Pemilik."}
      </p>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="usaha-nama">
          Nama usaha
        </label>
        <input
          id="usaha-nama"
          name="nama"
          type="text"
          className={styles.input}
          autoComplete="organization"
          required
          placeholder="Contoh: Toko Sumber Rezeki"
          defaultValue={state.nama ?? ""}
        />
      </div>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="usaha-tahun-mulai">
          Tahun mulai usaha
        </label>
        <select
          id="usaha-tahun-mulai"
          name="tahun_mulai"
          className={styles.input}
          value={tahun}
          onChange={(event) => setTahun(Number(event.target.value))}
        >
          {tahunOptions.map((option) => (
            <option key={option} value={option}>
              {option}
            </option>
          ))}
        </select>
        <p className={styles.fieldHint}>
          Pilih bebas mulai tahun ini ({tahunTerbaru}) sampai 5 tahun ke
          belakang ({tahunTerlama}).
        </p>
      </div>

      <div className={styles.field} data-reveal>
        <label className={styles.label} htmlFor="usaha-bulan-mulai">
          Bulan mulai usaha
        </label>
        <select
          id="usaha-bulan-mulai"
          name="bulan_mulai"
          className={styles.input}
          value={bulan}
          onChange={(event) => setBulan(Number(event.target.value))}
        >
          {NAMA_BULAN.map((nama, index) => (
            <option key={nama} value={index + 1}>
              {nama}
            </option>
          ))}
        </select>
        <p className={styles.fieldHint}>
          Pencatatan transaksi dimulai dari bulan ini. Saldo awal dicatat
          sehari sebelum periode awal dimulai.
        </p>
      </div>

      <fieldset className={styles.typeFieldset} data-reveal>
        <legend className={`${styles.label} ${styles.typeLegend}`}>
          Jenis usaha
        </legend>
        <MotionConfig reducedMotion="user">
          <div className={styles.typeList}>
            {JENIS_OPTIONS.map((option) => {
              const active = jenis === option.value;
              return (
                <label
                  key={option.value}
                  className={`${styles.typeOption} ${
                    active ? styles.typeOptionActive : ""
                  }`}
                >
                  <input
                    type="radio"
                    name="jenis_usaha"
                    value={option.value}
                    checked={active}
                    onChange={() => setChoice(option.value)}
                    className={styles.typeInput}
                  />
                  <span className={styles.typeAvatar} aria-hidden="true">
                    {option.letter}
                  </span>
                  <span className={styles.typeText}>
                    <span className={styles.typeName}>{option.label}</span>
                    <span className={styles.typeDesc}>
                      {option.description}
                    </span>
                  </span>
                  <span className={styles.typeDot} aria-hidden="true">
                    {active ? (
                      <motion.span
                        layoutId="usaha-jenis-dot"
                        className={styles.typeDotFill}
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

      <button
        type="submit"
        className={styles.submit}
        disabled={pending}
        aria-busy={pending}
        data-reveal
      >
        {pending
          ? "Menyimpan..."
          : hasUsaha
            ? "Tambah usaha"
            : "Buat usaha"}
      </button>
    </form>
  );
}
