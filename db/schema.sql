CREATE TABLE users (
  id int unsigned NOT NULL AUTO_INCREMENT,
  name varchar(120) NOT NULL,
  username varchar(60) NOT NULL,
  email varchar(190) DEFAULT NULL,
  password_hash varchar(255) NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_username (username),
  UNIQUE KEY uq_users_email (email)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usaha (
  id int unsigned NOT NULL AUTO_INCREMENT,
  nama varchar(120) NOT NULL,
  jenis_usaha enum('perdagangan','pertanian','perorangan') NOT NULL,
  tahun_mulai smallint unsigned NOT NULL,
  bulan_mulai tinyint unsigned NOT NULL DEFAULT 1,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_usaha_nama (nama)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE usaha_anggota (
  usaha_id int unsigned NOT NULL,
  user_id int unsigned NOT NULL,
  role enum('pemilik','admin') NOT NULL DEFAULT 'pemilik',
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (usaha_id, user_id),
  KEY idx_usaha_anggota_user (user_id),
  CONSTRAINT fk_usaha_anggota_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE,
  CONSTRAINT fk_usaha_anggota_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE kontak (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  jenis enum('pelanggan','supplier') NOT NULL,
  nama varchar(120) NOT NULL,
  telepon varchar(30) DEFAULT NULL,
  alamat varchar(255) DEFAULT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_kontak_usaha_jenis (usaha_id, jenis, nama),
  CONSTRAINT fk_kontak_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE bank (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  nama varchar(120) NOT NULL,
  nomor_rekening varchar(50) DEFAULT NULL,
  atas_nama varchar(120) DEFAULT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_bank_usaha (usaha_id, nama),
  CONSTRAINT fk_bank_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE kategori (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  nama varchar(120) NOT NULL,
  jenis enum('pendapatan','beban') NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_kategori_usaha_jenis_nama (usaha_id, jenis, nama),
  CONSTRAINT fk_kategori_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE barang (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  nama varchar(120) NOT NULL,
  satuan varchar(30) DEFAULT NULL,
  harga decimal(15,2) NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_barang_usaha (usaha_id, nama),
  CONSTRAINT fk_barang_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE aset (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  nama varchar(120) NOT NULL,
  kelompok varchar(30) NOT NULL DEFAULT 'Lainnya',
  sub_kelompok varchar(120) NOT NULL DEFAULT '',
  masa_manfaat smallint unsigned NOT NULL DEFAULT 0,
  tanggal_perolehan date NOT NULL,
  harga_perolehan decimal(15,2) NOT NULL DEFAULT 0,
  keterangan varchar(255) DEFAULT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_aset_usaha (usaha_id, nama),
  CONSTRAINT fk_aset_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE akun (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  kode varchar(20) NOT NULL,
  nama varchar(120) NOT NULL,
  tipe enum('aset','kewajiban','ekuitas','pendapatan','beban') NOT NULL,
  saldo_normal enum('debit','kredit') NOT NULL,
  is_kas tinyint(1) NOT NULL DEFAULT 0,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_akun_usaha_kode (usaha_id, kode),
  KEY idx_akun_usaha_tipe (usaha_id, tipe),
  CONSTRAINT fk_akun_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE jurnal (
  id int unsigned NOT NULL AUTO_INCREMENT,
  usaha_id int unsigned NOT NULL,
  nomor varchar(40) NOT NULL,
  tanggal date NOT NULL,
  keterangan varchar(255) NOT NULL,
  created_by int unsigned DEFAULT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_jurnal_usaha_nomor (usaha_id, nomor),
  KEY idx_jurnal_usaha_tanggal (usaha_id, tanggal),
  CONSTRAINT fk_jurnal_usaha FOREIGN KEY (usaha_id) REFERENCES usaha (id) ON DELETE CASCADE,
  CONSTRAINT fk_jurnal_created_by FOREIGN KEY (created_by) REFERENCES users (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE jurnal_baris (
  id int unsigned NOT NULL AUTO_INCREMENT,
  jurnal_id int unsigned NOT NULL,
  akun_id int unsigned NOT NULL,
  debit decimal(15,2) NOT NULL DEFAULT 0,
  kredit decimal(15,2) NOT NULL DEFAULT 0,
  PRIMARY KEY (id),
  KEY idx_jurnal_baris_jurnal (jurnal_id),
  KEY idx_jurnal_baris_akun (akun_id),
  CONSTRAINT fk_jurnal_baris_jurnal FOREIGN KEY (jurnal_id) REFERENCES jurnal (id) ON DELETE CASCADE,
  CONSTRAINT fk_jurnal_baris_akun FOREIGN KEY (akun_id) REFERENCES akun (id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE sessions (
  id char(64) NOT NULL,
  user_id int unsigned NOT NULL,
  active_usaha_id int unsigned DEFAULT NULL,
  expires_at datetime NOT NULL,
  created_at timestamp NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_sessions_user (user_id),
  KEY idx_sessions_active_usaha (active_usaha_id),
  KEY idx_sessions_expires (expires_at),
  CONSTRAINT fk_sessions_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE,
  CONSTRAINT fk_sessions_active_usaha FOREIGN KEY (active_usaha_id) REFERENCES usaha (id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
