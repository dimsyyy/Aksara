"use client";

import { useActionState, useRef } from "react";
import {
  simpanAsetAction,
  simpanBankAction,
  simpanBarangAction,
  simpanKategoriAction,
  type AsetFormState,
  type BankFormState,
  type BarangFormState,
  type KategoriFormState,
} from "@/app/actions/data-master";
import {
  JENIS_KATEGORI,
  JENIS_KATEGORI_LABELS,
  KELOMPOK_ASET,
  type JenisKategori,
  type KelompokAset,
} from "@/lib/data-meta";
import styles from "@/app/(app)/data/data.module.css";

export type MasterJenis = "bank" | "kategori" | "barang" | "aset";

export type MasterRecord = {
  id: number;
  nama: string;
  nomorRekening?: string;
  atasNama?: string;
  jenisKategori?: JenisKategori;
  satuan?: string;
  harga?: number;
  kelompok?: KelompokAset;
  subKelompok?: string;
  masaManfaat?: number;
  tanggalPerolehan?: string;
  hargaPerolehan?: number;
  keterangan?: string;
};

type MasterFormState = {
  error?: string;
  success?: string;
  nama?: string;
  nomorRekening?: string;
  atasNama?: string;
  jenis?: JenisKategori;
  satuan?: string;
  harga?: string;
  kelompok?: KelompokAset;
  subKelompok?: string;
  masaManfaat?: string;
  tanggalPerolehan?: string;
  hargaPerolehan?: string;
  keterangan?: string;
};

type SaveAction = (
  previousState: MasterFormState,
  formData: FormData,
) => Promise<MasterFormState>;

const SAVE_ACTIONS: Record<MasterJenis, SaveAction> = {
  bank: (previousState, formData) =>
    simpanBankAction(previousState as BankFormState, formData),
  kategori: (previousState, formData) =>
    simpanKategoriAction(previousState as KategoriFormState, formData),
  barang: (previousState, formData) =>
    simpanBarangAction(previousState as BarangFormState, formData),
  aset: (previousState, formData) =>
    simpanAsetAction(previousState as AsetFormState, formData),
};

const INITIAL_STATE: MasterFormState = {};

const PLACEHOLDERS: Record<MasterJenis, { nama: string; kedua: string }> = {
  bank: { nama: "Contoh: Bank Mandiri", kedua: "Contoh: 1234567890" },
  kategori: { nama: "Contoh: Penjualan", kedua: "" },
  barang: { nama: "Contoh: Pupuk Urea", kedua: "Contoh: kg" },
  aset: { nama: "Contoh: Mesin Traktor", kedua: "" },
};

export function MasterForm({
  jenis,
  label,
  record,
  onDone,
}: {
  jenis: MasterJenis;
  label: string;
  record?: MasterRecord;
  onDone?: () => void;
}) {
  const formRef = useRef<HTMLFormElement>(null);
  const isEdit = Boolean(record);
  const save = SAVE_ACTIONS[jenis];
  const [tambahState, tambahAction, tambahPending] = useActionState(
    async (previousState: MasterFormState, formData: FormData) => {
      const result = await save(previousState, formData);
      if (result.success) formRef.current?.reset();
      return result;
    },
    INITIAL_STATE,
  );
  const [ubahState, ubahAction, ubahPending] = useActionState(
    async (previousState: MasterFormState, formData: FormData) => {
      const result = await save(previousState, formData);
      if (result.success) onDone?.();
      return result;
    },
    INITIAL_STATE,
  );

  const state = isEdit ? ubahState : tambahState;
  const action = isEdit ? ubahAction : tambahAction;
  const pending = isEdit ? ubahPending : tambahPending;
  const labelLower = label.toLowerCase();
  const idSuffix = record ? `-${record.id}` : "";
  const namaLabel =
    jenis === "bank"
      ? "Nama bank"
      : jenis === "kategori"
        ? "Nama kategori"
        : jenis === "aset"
          ? "Nama aset"
          : `Nama ${labelLower}`;

  return (
    <form ref={formRef} action={action} className={styles.form} noValidate>
      {record ? <input type="hidden" name="id" value={record.id} /> : null}

      {state.error ? (
        <p className={styles.error} role="alert">
          {state.error}
        </p>
      ) : null}
      {!isEdit && state.success ? (
        <p className={styles.success} role="status">
          {state.success}
        </p>
      ) : null}

      <div className={styles.field}>
        <label className={styles.label} htmlFor={`master-nama${idSuffix}`}>
          {namaLabel}
        </label>
        <input
          id={`master-nama${idSuffix}`}
          name="nama"
          type="text"
          className={styles.input}
          required
          maxLength={120}
          placeholder={PLACEHOLDERS[jenis].nama}
          defaultValue={state.nama ?? record?.nama ?? ""}
        />
      </div>

      {jenis === "bank" ? (
        <div className={styles.row}>
          <div className={styles.field}>
            <label
              className={styles.label}
              htmlFor={`master-rekening${idSuffix}`}
            >
              Nomor rekening
            </label>
            <input
              id={`master-rekening${idSuffix}`}
              name="nomor_rekening"
              type="text"
              inputMode="numeric"
              className={styles.input}
              maxLength={50}
              placeholder={PLACEHOLDERS.bank.kedua}
              defaultValue={state.nomorRekening ?? record?.nomorRekening ?? ""}
            />
          </div>
          <div className={styles.field}>
            <label
              className={styles.label}
              htmlFor={`master-atasnama${idSuffix}`}
            >
              Atas nama
            </label>
            <input
              id={`master-atasnama${idSuffix}`}
              name="atas_nama"
              type="text"
              className={styles.input}
              maxLength={120}
              placeholder="Opsional"
              defaultValue={state.atasNama ?? record?.atasNama ?? ""}
            />
          </div>
        </div>
      ) : null}

      {jenis === "kategori" ? (
        <div className={styles.field}>
          <label className={styles.label} htmlFor={`master-jenis${idSuffix}`}>
            Jenis kategori
          </label>
          <select
            id={`master-jenis${idSuffix}`}
            name="jenis"
            className={styles.input}
            defaultValue={state.jenis ?? record?.jenisKategori ?? "pendapatan"}
          >
            {JENIS_KATEGORI.map((item) => (
              <option key={item} value={item}>
                {JENIS_KATEGORI_LABELS[item]}
              </option>
            ))}
          </select>
        </div>
      ) : null}

      {jenis === "barang" ? (
        <div className={styles.row}>
          <div className={styles.field}>
            <label
              className={styles.label}
              htmlFor={`master-satuan${idSuffix}`}
            >
              Satuan
            </label>
            <input
              id={`master-satuan${idSuffix}`}
              name="satuan"
              type="text"
              className={styles.input}
              maxLength={30}
              placeholder="Opsional"
              defaultValue={state.satuan ?? record?.satuan ?? ""}
            />
          </div>
          <div className={styles.field}>
            <label
              className={styles.label}
              htmlFor={`master-harga${idSuffix}`}
            >
              Harga
            </label>
            <input
              id={`master-harga${idSuffix}`}
              name="harga"
              type="number"
              inputMode="numeric"
              min={0}
              step={1}
              className={styles.input}
              placeholder="Opsional"
              defaultValue={
                state.harga ?? (record?.harga ? String(record.harga) : "")
              }
            />
          </div>
        </div>
      ) : null}

      {jenis === "aset" ? (
        <>
          <div className={styles.row}>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-kelompok${idSuffix}`}
              >
                Kelompok aset
              </label>
              <select
                id={`master-kelompok${idSuffix}`}
                name="kelompok"
                className={styles.input}
                required
                defaultValue={state.kelompok ?? record?.kelompok ?? ""}
              >
                <option value="" disabled>
                  Pilih kelompok
                </option>
                {KELOMPOK_ASET.map((item) => (
                  <option key={item} value={item}>
                    {item}
                  </option>
                ))}
              </select>
            </div>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-sub-kelompok${idSuffix}`}
              >
                Sub kelompok aset
              </label>
              <input
                id={`master-sub-kelompok${idSuffix}`}
                name="sub_kelompok"
                type="text"
                className={styles.input}
                required
                maxLength={120}
                placeholder="Contoh: Mesin kantor"
                defaultValue={state.subKelompok ?? record?.subKelompok ?? ""}
              />
            </div>
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-masa-manfaat${idSuffix}`}
              >
                Masa manfaat (tahun)
              </label>
              <input
                id={`master-masa-manfaat${idSuffix}`}
                name="masa_manfaat"
                type="number"
                inputMode="numeric"
                min={1}
                max={100}
                step={1}
                className={styles.input}
                required
                placeholder="Contoh: 4"
                defaultValue={
                  state.masaManfaat ??
                  (record?.masaManfaat ? String(record.masaManfaat) : "")
                }
              />
            </div>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-tanggal${idSuffix}`}
              >
                Tanggal perolehan
              </label>
              <input
                id={`master-tanggal${idSuffix}`}
                name="tanggal_perolehan"
                type="date"
                className={styles.input}
                required
                defaultValue={
                  state.tanggalPerolehan ?? record?.tanggalPerolehan ?? ""
                }
              />
            </div>
          </div>
          <div className={styles.row}>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-harga-perolehan${idSuffix}`}
              >
                Harga perolehan
              </label>
              <input
                id={`master-harga-perolehan${idSuffix}`}
                name="harga_perolehan"
                type="number"
                inputMode="numeric"
                min={1}
                step={1}
                className={styles.input}
                required
                placeholder="Contoh: 15000000"
                defaultValue={
                  state.hargaPerolehan ??
                  (record?.hargaPerolehan ? String(record.hargaPerolehan) : "")
                }
              />
            </div>
            <div className={styles.field}>
              <label
                className={styles.label}
                htmlFor={`master-keterangan${idSuffix}`}
              >
                Keterangan
              </label>
              <input
                id={`master-keterangan${idSuffix}`}
                name="keterangan"
                type="text"
                className={styles.input}
                maxLength={255}
                placeholder="Opsional"
                defaultValue={state.keterangan ?? record?.keterangan ?? ""}
              />
            </div>
          </div>
        </>
      ) : null}

      <div className={styles.formActions}>
        <button
          type="submit"
          className={styles.primaryButton}
          disabled={pending}
          aria-busy={pending}
        >
          {pending
            ? "Menyimpan..."
            : isEdit
              ? "Simpan perubahan"
              : `Tambah ${labelLower}`}
        </button>
        {isEdit ? (
          <button
            type="button"
            className={styles.ghostButton}
            onClick={onDone}
            disabled={pending}
          >
            Batal
          </button>
        ) : null}
      </div>
    </form>
  );
}
