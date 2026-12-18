# AGENTS.md — Aksara

## 1. Ringkasan Proyek

**Aksara** adalah aplikasi keuangan sederhana (mirip MyOB) untuk usaha kecil.
Aplikasi ini adalah **aplikasi tugas biasa** — jangan over-engineer, jangan
menambah fitur di luar daftar di bawah, jangan mengubah flow yang sudah ada.

## 2. Batasan Teknis

- **Tema utama:** Hallmark theme **Dusk** — https://www.usehallmark.com/themes/dusk/
  Gunakan plugin/skill `hallmark` sebagai acuan tema.
- **Responsif:** wajib nyaman dipakai di **mobile** dan **laptop**.
- **Animasi web:** gunakan **GSAP** dan **Motion**.
  Contoh: animasi grafik, triggerScroll, animasi card.
- **Database:** sederhana (cukup untuk kebutuhan aplikasi, tidak perlu arsitektur berat).
- **Keamanan:** password di tabel user **wajib di-hash** (jangan simpan plaintext).

## 3. Jenis Usaha & Aturan Akuntansi

Jenis usaha yang didukung:

1. **Perdagangan**
2. **Pertanian**
3. **Perorangan**

Ikuti aturan resmi akuntansi untuk masing-masing jenis usaha (akun, alur
pencatatan, dan penyajian laporan menyesuaikan jenis usaha yang dipilih).

## 4. Peran & Hak Akses

- 1 akun dapat memiliki **banyak usaha**.
- 1 usaha memiliki **beberapa role**: **Admin** dan **Pemilik**.
- **Pemilik**: bisa melakukan semuanya.
- **Admin**: **tidak bisa** generate laporan, **tidak bisa** menghapus transaksi.

## 5. Fitur

### 5.1 Autentikasi

1. Login, Logout.
   - 1 akun mempunyai banyak usaha.
   - 1 usaha mempunyai beberapa role (admin dan pemilik).
   - Pemilik bisa melakukan semuanya, tapi untuk admin tidak bisa generate
     laporan, tidak bisa menghapus transaksi, tidak bisa lihat riwayat.

### 5.2 Dashboard

- Total Pendapatan
- Total Pengeluaran
- Laba/Rugi
- Saldo Kas
- Grafik Keuangan (ada keterangan)
- Transaksi Terbaru
- Filter untuk Periode

### 5.3 Transaksi

**1. Penerimaan**
- Penjualan:
  - Penjualan hasil [usaha]
  - Penjualan aset
  - Pembayaran utang dari pelanggan
- Utang
- Modal:
  - Modal Uang
  - Modal Barang
- Penghasilan Lain
- Pendapatan Diterima Dimuka

**2. Pengeluaran**
- Pembelian benih/barang (jenis usaha)
- Pembelian Aset:
  - Pembelian aset tetap tunai
  - Pembelian aset tetap kredit
- Beban (Tenaga kerja, sewa, transportasi, listrik, telepon, air, umum)
- Penarikan modal
- Stok Opname (Atur Stok)

### 5.4 Data

1. Saldo Awal
2. Data Aset
3. Data Pelanggan
4. Data Supplier
5. Data Bank
6. Data Kategori
7. Data hasil/barang (jenis usaha)

### 5.5 Laporan (bisa save PDF)

1. Laporan Keuangan (Neraca Saldo)
2. Laporan Laba Rugi
3. Laporan Arus Kas
4. Riwayat Transaksi (bisa edit transaksi — hanya pemilik yg bisa)
### 5.6 Pengaturan

- Daftar Pegawai
- Informasi Usaha (ada button edit)
- Ganti Usaha

## 6. Flow Aplikasi

1. Registrasi
2. Login
3. Daftar usaha, Buat Usaha, Pilih Usaha
4. Dashboard
5. Atur data/transaksi/dll
6. Cetak laporan
7. Logout

**Login pegawai:** langsung login berdasarkan username dan password yang sudah
ditambahkan di daftar pegawai oleh admin.

## 7. Aturan untuk Agent

- **Jangan mengubah flow maupun fitur** yang tercantum di dokumen ini.
- Jangan menghapus atau mengganti requirement; boleh menambah detail teknis
  implementasi selama tidak mengubah perilaku yang diminta.
- Hormati pembatasan role di sisi server, bukan hanya di UI
  (admin tidak bisa generate laporan, admin tidak bisa hapus transaksi).
- Password selalu di-hash.
- Semua halaman harus responsif (mobile + laptop).
- Animasi memakai GSAP / Motion, secukupnya dan tidak mengganggu keterbacaan.
- Laporan harus bisa disimpan sebagai PDF.

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
