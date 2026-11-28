-- Pilih database harvestlife_db pada layanan MySQL sebelum menjalankan file ini.
-- Seluruh pembuatan tabel bersifat IF NOT EXISTS agar tidak menimpa data lama.

CREATE TABLE IF NOT EXISTS akun_pemain (
  id_akun INT AUTO_INCREMENT PRIMARY KEY,
  username VARCHAR(254) UNIQUE NOT NULL,
  password_hash VARCHAR(255) NULL,
  nama_karakter VARCHAR(50) UNIQUE NOT NULL,
  gender ENUM('PRIA','WANITA') NOT NULL DEFAULT 'PRIA',
  warna_baju VARCHAR(12) NOT NULL DEFAULT '0x1976d2',
  stamina INT NOT NULL DEFAULT 100,
  air_gembor INT NOT NULL DEFAULT 15,
  harvest_coin INT NOT NULL DEFAULT 1000,
  kavling_id VARCHAR(20) NULL,
  sedang_online BOOLEAN NOT NULL DEFAULT FALSE,
  terakhir_login DATETIME DEFAULT CURRENT_TIMESTAMP,
  dibuat_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kavling_rumah (
  kavling_id VARCHAR(20) PRIMARY KEY,
  posisi_x FLOAT NOT NULL,
  posisi_z FLOAT NOT NULL,
  id_pemilik INT NULL,
  nama_pemilik VARCHAR(50) NULL,
  FOREIGN KEY (id_pemilik) REFERENCES akun_pemain(id_akun) ON DELETE SET NULL
);

CREATE TABLE IF NOT EXISTS petak_kebun (
  id_record INT AUTO_INCREMENT PRIMARY KEY,
  id_akun INT NOT NULL,
  nomor_petak TINYINT NOT NULL,
  terbuka BOOLEAN DEFAULT FALSE,
  status_petak ENUM('RUMPUT','GEMBUR','TUMBUH','SIAP_PANEN') DEFAULT 'RUMPUT',
  id_bibit VARCHAR(50) NULL,
  jam_berjalan FLOAT DEFAULT 0,
  hari_disiram INT DEFAULT 0,
  pakai_pupuk BOOLEAN DEFAULT FALSE,
  FOREIGN KEY (id_akun) REFERENCES akun_pemain(id_akun) ON DELETE CASCADE,
  UNIQUE KEY unik_petak (id_akun, nomor_petak)
);

CREATE TABLE IF NOT EXISTS tas_pemain (
  id_slot INT AUTO_INCREMENT PRIMARY KEY,
  id_akun INT NOT NULL,
  id_item VARCHAR(50) NOT NULL,
  nama_item VARCHAR(100) NOT NULL,
  kategori ENUM('MAKANAN','BARANG') NOT NULL,
  kualitas ENUM('BIASA','PERAK','EMAS') DEFAULT 'BIASA',
  jumlah INT DEFAULT 1,
  FOREIGN KEY (id_akun) REFERENCES akun_pemain(id_akun) ON DELETE CASCADE
);

CREATE TABLE IF NOT EXISTS penyimpanan_rumah (
  id_simpan INT AUTO_INCREMENT PRIMARY KEY,
  id_akun INT NOT NULL,
  wadah ENUM('KULKAS','PETI') NOT NULL,
  id_item VARCHAR(50) NOT NULL,
  nama_item VARCHAR(100) NOT NULL,
  kualitas ENUM('BIASA','PERAK','EMAS') DEFAULT 'BIASA',
  jumlah INT DEFAULT 1,
  FOREIGN KEY (id_akun) REFERENCES akun_pemain(id_akun) ON DELETE CASCADE
);

-- Jika tabel akun lama memakai kolom username yang lebih pendek, jalankan satu kali:
-- ALTER TABLE akun_pemain MODIFY username VARCHAR(254) NOT NULL;
-- Penyimpanan progres lengkap per akun. Migrasi ini bersifat additive dan tidak menghapus tabel/data lama.
CREATE TABLE IF NOT EXISTS save_data_pemain (
  id_save BIGINT AUTO_INCREMENT PRIMARY KEY,
  id_akun INT NOT NULL,
  data_save JSON NOT NULL,
  disimpan_pada TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  UNIQUE KEY unik_save_akun (id_akun),
  CONSTRAINT fk_save_akun FOREIGN KEY (id_akun) REFERENCES akun_pemain(id_akun) ON DELETE CASCADE
);
