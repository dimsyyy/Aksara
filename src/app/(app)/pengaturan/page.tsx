import Link from "next/link";
import { Suspense } from "react";
import { InfoUsahaCard } from "@/components/pengaturan/InfoUsahaCard";
import { TambahPegawaiForm } from "@/components/pengaturan/TambahPegawaiForm";
import { requireActiveUsaha } from "@/lib/active-usaha";
import { formatTanggalPendek } from "@/lib/format";
import { ROLE_LABELS } from "@/lib/roles";
import { hasJurnalUsaha, listAnggotaUsaha } from "@/lib/usaha";
import {
  formatMulaiUsaha,
  getTahunMulaiOptions,
  JENIS_USAHA_LABELS,
} from "@/lib/usaha-meta";
import styles from "./pengaturan.module.css";

export default function PengaturanPage() {
  return (
    <Suspense fallback={<PengaturanFallback />}>
      <PengaturanContent />
    </Suspense>
  );
}

async function PengaturanContent() {
  const { session, usaha } = await requireActiveUsaha();
  const [anggota, periodeTerkunci] = await Promise.all([
    listAnggotaUsaha(usaha.id),
    hasJurnalUsaha(usaha.id),
  ]);
  const tahunOptions = Array.from(
    new Set([usaha.tahunMulai, ...getTahunMulaiOptions()]),
  ).sort((a, b) => b - a);

  return (
    <main className={styles.main}>
      <header className={styles.heading}>
        <div>
          <p className={styles.eyebrow}>
            {JENIS_USAHA_LABELS[usaha.jenis]} · Mulai{" "}
            {formatMulaiUsaha(usaha.tahunMulai, usaha.bulanMulai)} ·{" "}
            {ROLE_LABELS[usaha.role]}
          </p>
          <h1 className={styles.title}>Pengaturan</h1>
          <p className={styles.lead}>
            Atur informasi {usaha.nama} dan akun pegawai yang dapat masuk ke
            usaha ini.
          </p>
        </div>
        <Link href="/usaha" className={styles.switchButton}>
          Ganti usaha
        </Link>
      </header>

      <div className={styles.stack}>
        <section className={styles.card} aria-labelledby="info-usaha-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="info-usaha-title" className={styles.cardTitle}>
                Informasi Usaha
              </h2>
              <p className={styles.cardCopy}>
                Data utama yang tampil di dashboard dan laporan.
              </p>
            </div>
          </div>
          <div className={styles.cardBody}>
            <InfoUsahaCard
              nama={usaha.nama}
              jenis={usaha.jenis}
              tahunMulai={usaha.tahunMulai}
              bulanMulai={usaha.bulanMulai}
              tahunOptions={tahunOptions}
              periodeTerkunci={periodeTerkunci}
              canEdit={usaha.role === "pemilik"}
            />
          </div>
        </section>

        <section className={styles.card} aria-labelledby="pegawai-title">
          <div className={styles.cardHeader}>
            <div>
              <h2 id="pegawai-title" className={styles.cardTitle}>
                Daftar Pegawai
              </h2>
              <p className={styles.cardCopy}>
                Akun yang dapat masuk ke {usaha.nama}.
              </p>
            </div>
            <span className={styles.count}>{anggota.length} akun</span>
          </div>
          <div className={styles.cardBody}>
            {anggota.length > 0 ? (
              <ul className={styles.list}>
                {anggota.map((item) => (
                  <li key={item.id} className={styles.employee}>
                    <span className={styles.avatar} aria-hidden="true">
                      {item.nama.charAt(0).toUpperCase()}
                    </span>
                    <span className={styles.employeeMain}>
                      <span className={styles.employeeName}>
                        {item.nama}
                        {item.id === session.id ? (
                          <span className={styles.selfBadge}>Anda</span>
                        ) : null}
                      </span>
                      <span className={styles.employeeMeta}>
                        @{item.username} · Bergabung{" "}
                        {formatTanggalPendek(item.bergabung)}
                      </span>
                    </span>
                    <span
                      className={`${styles.roleBadge} ${
                        item.role === "pemilik" ? styles.roleOwner : ""
                      }`}
                    >
                      {ROLE_LABELS[item.role]}
                    </span>
                  </li>
                ))}
              </ul>
            ) : (
              <p className={styles.note}>Belum ada akun pegawai.</p>
            )}

            <div className={styles.addBox}>
              <h3 className={styles.addTitle}>Tambah pegawai</h3>
              <p className={styles.addCopy}>
                Pegawai baru masuk sebagai Admin dan bisa langsung login.
                Admin dapat mencatat transaksi, tetapi tidak dapat membuat
                laporan, menghapus transaksi, atau melihat riwayat.
              </p>
              <TambahPegawaiForm />
            </div>
          </div>
        </section>
      </div>
    </main>
  );
}

function PengaturanFallback() {
  return (
    <main className={styles.main}>
      <div className={styles.card}>
        <div className={styles.cardBody}>
          <p className={styles.note}>Memuat pengaturan...</p>
        </div>
      </div>
    </main>
  );
}
