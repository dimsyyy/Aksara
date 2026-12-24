"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { listAkunByUsaha } from "@/lib/akun";
import { getSession } from "@/lib/auth";
import { formatRupiah } from "@/lib/format";
import {
  hasTransaksiSelainSaldoAwal,
  saveSaldoAwal,
  type SaldoAwalBaris,
} from "@/lib/saldo-awal";
import { getUsahaMembership } from "@/lib/usaha";
import { getTanggalSaldoAwal } from "@/lib/usaha-meta";

export type SaldoAwalFormState = {
  error?: string;
  success?: string;
};

const SALDO_PATTERN = /^\d{1,12}$/;
const MAKS_SALDO = 999_999_999_999;
const TIPE_NERACA = new Set(["aset", "kewajiban", "ekuitas"]);
const PESAN_TERKUNCI =
  "Saldo awal terkunci karena sudah ada transaksi tercatat. Hapus semua transaksi terlebih dahulu untuk mengubah saldo awal.";

function readText(formData: FormData, key: string) {
  const value = formData.get(key);
  return typeof value === "string" ? value.trim() : "";
}

export async function simpanSaldoAwalAction(
  _previousState: SaldoAwalFormState,
  formData: FormData,
): Promise<SaldoAwalFormState> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!session.activeUsahaId) redirect("/usaha");

  const usaha = await getUsahaMembership(session.id, session.activeUsahaId);
  if (!usaha) redirect("/usaha");

  if (await hasTransaksiSelainSaldoAwal(usaha.id)) {
    return { error: PESAN_TERKUNCI };
  }

  const akun = (await listAkunByUsaha(usaha.id)).filter((item) =>
    TIPE_NERACA.has(item.tipe),
  );
  const baris: SaldoAwalBaris[] = [];
  let totalDebit = 0;
  let totalKredit = 0;

  for (const item of akun) {
    const raw = readText(formData, `saldo_${item.id}`);
    if (!raw || raw === "0") continue;
    if (!SALDO_PATTERN.test(raw)) {
      return {
        error: `Saldo ${item.nama} harus berupa angka bulat 0 atau lebih.`,
      };
    }
    const saldo = Number(raw);
    if (
      !Number.isSafeInteger(saldo) ||
      saldo < 0 ||
      saldo > MAKS_SALDO
    ) {
      return {
        error: `Saldo ${item.nama} tidak boleh lebih dari 999.999.999.999.`,
      };
    }
    if (saldo === 0) continue;

    const debit = item.saldoNormal === "debit" ? saldo : 0;
    const kredit = item.saldoNormal === "kredit" ? saldo : 0;
    totalDebit += debit;
    totalKredit += kredit;
    baris.push({ akunId: item.id, debit, kredit });
  }

  if (totalDebit !== totalKredit) {
    return {
      error: `Saldo awal belum seimbang. Total debit ${formatRupiah(totalDebit)}, total kredit ${formatRupiah(totalKredit)}.`,
    };
  }

  try {
    const tersimpan = await saveSaldoAwal({
      usahaId: usaha.id,
      userId: session.id,
      tanggal: getTanggalSaldoAwal(usaha.tahunMulai, usaha.bulanMulai),
      baris,
    });
    if (!tersimpan) return { error: PESAN_TERKUNCI };
  } catch (error) {
    console.error("Gagal menyimpan saldo awal:", error);
    return {
      error: "Terjadi kendala saat menyimpan saldo awal. Coba lagi.",
    };
  }

  revalidatePath("/data");
  revalidatePath("/dashboard");
  revalidatePath("/laporan");
  revalidatePath("/transaksi");
  return {
    success:
      baris.length > 0
        ? "Saldo awal tersimpan."
        : "Saldo awal dikosongkan.",
  };
}
