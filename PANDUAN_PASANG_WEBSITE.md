# Panduan memasang HARVESTLIFE sebagai game online

## Isi ZIP
Aplikasi ini adalah aplikasi Node.js + Express + Socket.IO. Folder `public/` berisi game web, sedangkan `server/server.js` menjalankan website dan koneksi multiplayer.

## 1. Siapkan repository GitHub
1. Ekstrak ZIP ini di komputer.
2. Buat repository GitHub baru (disarankan Private).
3. Unggah seluruh isi folder hasil ekstrak ke repository, termasuk `package.json`, `server/`, `public/`, dan `database/`.
4. Jangan unggah file `.env` berisi rahasia. `.env.example` hanya contoh.

## 2. Deploy ke Render
1. Buat akun di Render dan hubungkan GitHub.
2. Pilih **New → Web Service**, lalu pilih repository HARVESTLIFE.
3. Isi:
   - Runtime/Language: Node
   - Build Command: `npm install`
   - Start Command: `npm start`
4. Pilih region yang dekat dengan mayoritas pemain (misalnya Singapore jika tersedia).
5. Tambahkan Environment Variables:
   - `PRODUCER_EMAIL` = `Sigitarianto35@gmail.com`
   - `GOOGLE_CLIENT_ID` = Client ID Web dari Google Cloud Console
6. Deploy. Render akan memberikan alamat `https://nama-layanan.onrender.com`.

## 3. Aktifkan login Google produser
1. Buat OAuth 2.0 Client ID dengan tipe Web application di Google Cloud Console.
2. Masukkan alamat website Render/domain HTTPS ke **Authorized JavaScript origins**.
3. Masukkan Client ID ke environment variable `GOOGLE_CLIENT_ID` di Render, lalu deploy ulang.
4. Jangan pernah menaruh client secret atau password akun Gmail di kode frontend atau ZIP.

## 4. Domain sendiri (opsional)
Beli domain, lalu tambahkan domain itu pada Settings → Custom Domains di Render dan ikuti instruksi DNS/verification. Daftarkan domain HTTPS tersebut juga pada Authorized JavaScript origins Google.

## Catatan penting
- Server sudah mendengarkan `process.env.PORT` dan `0.0.0.0` agar cocok dengan hosting web service.
- Hosting gratis dapat tidur saat tidak aktif sehingga pemain pertama mungkin menunggu server bangun.
- Posisi/nama pemain, chat, dan status kavling disiarkan melalui Socket.IO; status dunia/kavling masih berada di memori server dan dapat kembali awal saat server restart.
- Akun dan save pemain dapat disimpan persisten setelah MySQL, skema database, dan `SESSION_SECRET` dikonfigurasi sesuai bagian 5.
- Login Google produser dan Konsol Data Pemain baru aktif setelah Client ID Google dan domain HTTPS dikonfigurasi.

## 5. Database akun, save online, dan Konsol Data Pemain
Untuk melihat save pemain dari akun produser dan menjaga data tetap ada saat website diperbarui, siapkan database MySQL persisten (jangan menyimpan database di folder deploy yang akan diganti).

1. Buat database MySQL bernama `harvestlife_db`, lalu jalankan seluruh `database/schema.sql`.
2. Tambahkan environment variables di hosting:
   - `MYSQL_URL` = alamat koneksi MySQL lengkap.
   - `SESSION_SECRET` = rahasia acak minimal 32 karakter (simpan sebagai secret hosting, jangan masukkan ke ZIP/repository).
   - `GOOGLE_CLIENT_ID` = Client ID Web Google.
   - `PRODUCER_EMAIL` = `Sigitarianto35@gmail.com`.
3. Deploy ulang. Periksa `/api/config`; `playerAccountsEnabled` harus bernilai `true` sebelum akun dan save server aktif.
4. Akun baru akan memakai login server. Save otomatis disinkronkan ke database. Login pertama akun lokal lama dari perangkat asal akan mencoba memigrasikan save lokal ke server.
5. Login dengan Google produser, lalu buka **KONSOL DATA PEMAIN** untuk melihat pemain online dan save yang sudah tersinkron.

**Jangan hapus localStorage pemain lama sebelum migrasi berhasil.** Database tidak ikut terhapus ketika file website di-deploy ulang, selama `MYSQL_URL` menunjuk ke database persisten yang sama. Lakukan backup database sebelum menjalankan perubahan skema.


## 6. Pemeriksaan database dan backup produser

- Buat database MySQL terkelola/persisten pada penyedia database (contoh: layanan MySQL managed). Jangan gunakan folder lokal aplikasi sebagai tempat database produksi.
- Pilih database `harvestlife_db` dari panel penyedia, lalu jalankan `database/schema.sql` pada database tersebut. Skrip membuat tabel dengan `IF NOT EXISTS` dan tidak menghapus tabel atau save lama.
- Simpan `MYSQL_URL` dan `SESSION_SECRET` hanya pada Environment Variables layanan hosting. Jangan masukkan nilai rahasia ke GitHub atau ZIP.
- Periksa `https://DOMAIN-GAME/api/health`. Status `ready` berarti koneksi, skema, dan konfigurasi akun siap. Jika belum, endpoint akan menyebut status konfigurasi tanpa membuka rahasia.
- Setelah login Google produser, menu Konsol Data Pemain menyediakan tombol **Backup JSON**. Endpoint backup diverifikasi ulang di server dan tidak menyertakan alamat Gmail maupun hash sandi pemain.
- Aktifkan backup otomatis harian dari panel penyedia database (retention disarankan minimal 7–30 hari). Uji pemulihan backup ke database uji sebelum pembaruan besar.

## 7. Aturan pembaruan agar save tidak hilang

1. Jangan mengganti atau menghapus database ketika deploy versi website baru.
2. Buat backup database sebelum perubahan struktur tabel.
3. Gunakan migrasi tambahan (`CREATE TABLE IF NOT EXISTS`, tambah kolom/index) dan hindari `DROP TABLE`, `TRUNCATE`, atau penggantian database.
4. Deploy kode terlebih dahulu hanya jika kompatibel dengan skema lama; jalankan migrasi yang diperlukan; lalu verifikasi `/api/health` dan login uji.
5. Jangan hapus localStorage pemain lama sampai migrasi save akun tersebut berhasil diverifikasi di Konsol Data Pemain.

**Batasan:** ZIP ini menyiapkan koneksi dan fitur aplikasi. Database hosting, kredensial MySQL, Client ID Google, backup terjadwal, serta domain HTTPS tetap harus dibuat dan diisi oleh pemilik akun layanan. Belum ada database cloud yang dibuat otomatis oleh ZIP.


## Panduan publikasi terbaru
Lihat `PANDUAN_PUBLIKASI_ONLINE.md` untuk langkah deploy melalui Render Blueprint, pemeriksaan `/healthz`, database MySQL, OAuth produser, dan domain sendiri.
