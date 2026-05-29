-- ============================================================
-- CSCHRIT — Hostinger MySQL Schema (Phase 1)
-- Import this via phpMyAdmin: select your DB, "Import" tab, upload this file.
-- Requires MySQL 5.7+ or MariaDB 10.2+ (JSON + utf8mb4).
-- ============================================================

SET NAMES utf8mb4;
SET FOREIGN_KEY_CHECKS = 0;

-- ---------- USERS / AUTH ----------
CREATE TABLE IF NOT EXISTS users (
  id              CHAR(36) PRIMARY KEY,
  email           VARCHAR(320) NOT NULL UNIQUE,
  password_hash   VARCHAR(255) NOT NULL,
  email_verified  TINYINT(1) NOT NULL DEFAULT 0,
  verify_token    VARCHAR(64) DEFAULT NULL,
  reset_token     VARCHAR(64) DEFAULT NULL,
  reset_expires   DATETIME DEFAULT NULL,
  created_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at      DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- ROLES ----------
-- role: 'admin' | 'core' | 'user'
CREATE TABLE IF NOT EXISTS user_roles (
  id        CHAR(36) PRIMARY KEY,
  user_id   CHAR(36) NOT NULL,
  role      ENUM('admin','core','user') NOT NULL DEFAULT 'user',
  areas     JSON NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_user_role (user_id, role),
  CONSTRAINT fk_roles_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- STUDENT PROFILES ----------
CREATE TABLE IF NOT EXISTS student_profiles (
  id         CHAR(36) PRIMARY KEY,
  user_id    CHAR(36) NOT NULL UNIQUE,
  email      VARCHAR(320),
  full_name  VARCHAR(200),
  phone      VARCHAR(40),
  college    VARCHAR(200),
  branch     VARCHAR(100),
  year       VARCHAR(20),
  status     ENUM('pending','approved','rejected') NOT NULL DEFAULT 'pending',
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT fk_sp_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- CONTENT TABLES ----------
CREATE TABLE IF NOT EXISTS site_content (
  `key`      VARCHAR(100) PRIMARY KEY,
  `value`    JSON NOT NULL,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS about_pillars (
  id          CHAR(36) PRIMARY KEY,
  icon        VARCHAR(60) NOT NULL DEFAULT 'Shield',
  title       VARCHAR(200) NOT NULL,
  description TEXT NOT NULL,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS administration_members (
  id         CHAR(36) PRIMARY KEY,
  name       VARCHAR(200) NOT NULL,
  post       VARCHAR(200) NOT NULL,
  category   VARCHAR(60) NOT NULL DEFAULT 'leadership',
  message    TEXT NOT NULL DEFAULT (''),
  photo_url  TEXT,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS team_members (
  id           CHAR(36) PRIMARY KEY,
  name         VARCHAR(200) NOT NULL,
  role         VARCHAR(200) NOT NULL,
  photo_url    TEXT,
  linkedin_url TEXT,
  sort_order   INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS events (
  id                CHAR(36) PRIMARY KEY,
  title             VARCHAR(300) NOT NULL,
  description       TEXT NOT NULL,
  location          VARCHAR(300),
  event_date        DATETIME,
  cover_image_url   TEXT,
  max_participants  INT,
  registration_open TINYINT(1) NOT NULL DEFAULT 1,
  sort_order        INT NOT NULL DEFAULT 0,
  created_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at        DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS event_registrations (
  id         CHAR(36) PRIMARY KEY,
  event_id   CHAR(36) NOT NULL,
  user_id    CHAR(36) NOT NULL,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  UNIQUE KEY uq_event_user (event_id, user_id),
  CONSTRAINT fk_er_event FOREIGN KEY (event_id) REFERENCES events(id) ON DELETE CASCADE,
  CONSTRAINT fk_er_user  FOREIGN KEY (user_id)  REFERENCES users(id)  ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS faq_items (
  id         CHAR(36) PRIMARY KEY,
  question   TEXT NOT NULL,
  answer     TEXT NOT NULL,
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS roadmap_phases (
  id           CHAR(36) PRIMARY KEY,
  phase_number VARCHAR(20) NOT NULL,
  title        VARCHAR(300) NOT NULL,
  time_label   VARCHAR(100) NOT NULL,
  progress     INT NOT NULL DEFAULT 0,
  sort_order   INT NOT NULL DEFAULT 0,
  created_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS gallery_items (
  id         CHAR(36) PRIMARY KEY,
  image_url  TEXT NOT NULL,
  title      VARCHAR(300),
  category   VARCHAR(60) NOT NULL DEFAULT 'general',
  sort_order INT NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- SUBMISSIONS ----------
CREATE TABLE IF NOT EXISTS contact_submissions (
  id         CHAR(36) PRIMARY KEY,
  name       VARCHAR(200) NOT NULL,
  email      VARCHAR(320) NOT NULL,
  message    TEXT NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS registrations (
  id         CHAR(36) PRIMARY KEY,
  user_id    CHAR(36) DEFAULT NULL,
  full_name  VARCHAR(200) NOT NULL,
  email      VARCHAR(320) NOT NULL,
  phone      VARCHAR(40) NOT NULL,
  college    VARCHAR(200),
  branch     VARCHAR(100),
  year       VARCHAR(20),
  interest   VARCHAR(200),
  message    TEXT,
  answers    JSON NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS team_applications (
  id         CHAR(36) PRIMARY KEY,
  user_id    CHAR(36) DEFAULT NULL,
  full_name  VARCHAR(200) NOT NULL,
  email      VARCHAR(320) NOT NULL,
  phone      VARCHAR(40) NOT NULL,
  college    VARCHAR(200),
  branch     VARCHAR(100),
  year       VARCHAR(20),
  interest   VARCHAR(200),
  message    TEXT,
  answers    JSON NOT NULL,
  is_read    TINYINT(1) NOT NULL DEFAULT 0,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- ---------- STUDENT PORTAL ----------
CREATE TABLE IF NOT EXISTS announcements (
  id         CHAR(36) PRIMARY KEY,
  title      VARCHAR(300) NOT NULL,
  body       TEXT NOT NULL DEFAULT (''),
  pinned     TINYINT(1) NOT NULL DEFAULT 0,
  published  TINYINT(1) NOT NULL DEFAULT 1,
  created_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS resources (
  id          CHAR(36) PRIMARY KEY,
  title       VARCHAR(300) NOT NULL,
  description TEXT NOT NULL DEFAULT (''),
  type        VARCHAR(40) NOT NULL DEFAULT 'note',
  category    VARCHAR(60) NOT NULL DEFAULT 'general',
  url         TEXT,
  file_path   TEXT,
  published   TINYINT(1) NOT NULL DEFAULT 1,
  sort_order  INT NOT NULL DEFAULT 0,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

CREATE TABLE IF NOT EXISTS certificates (
  id          CHAR(36) PRIMARY KEY,
  user_id     CHAR(36) NOT NULL,
  title       VARCHAR(300) NOT NULL,
  description TEXT,
  file_path   TEXT NOT NULL,
  issued_at   DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  created_at  DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  CONSTRAINT fk_cert_user FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

SET FOREIGN_KEY_CHECKS = 1;

-- ============================================================
-- BOOTSTRAP: create the first admin AFTER you sign up the account.
-- 1. Sign up normally via the site to create a user row.
-- 2. Find your user_id from the users table.
-- 3. Run:
--    UPDATE user_roles SET role='admin' WHERE user_id='YOUR-UUID-HERE';
-- ============================================================
