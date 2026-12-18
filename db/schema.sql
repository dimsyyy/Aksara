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
