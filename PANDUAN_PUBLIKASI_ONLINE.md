# HARVESTLIFE — Publikasi Website Online

ZIP ini menyiapkan aplikasi Node.js agar dapat dipasang sebagai website HTTPS di Render. Saya tidak dapat menerbitkannya ke akun hosting milik pemilik game dari sini; pemilik perlu menghubungkan repository dan mengisi layanan eksternal.

## A. Unggah ke GitHub
1. Ekstrak ZIP.
2. Buka folder `harvestlife_next`.
3. Buat repository GitHub baru (Private disarankan).
4. Unggah ISI folder `harvestlife_next` ke root repository. Pastikan `render.yaml`, `package.json`, `server/`, `public/`, dan `database/` berada di root repository.
5. Jangan unggah `.env` asli atau kredensial. `.env.example` aman sebagai contoh.

## B. Deploy website
1. Buat/login ke Render.
2. Pilih New > Blueprint, lalu hubungkan repository GitHub tadi.
3. Render membaca `render.yaml` dan membuat Web Service `harvestlife-game`.
4. Saat diminta, isi `GOOGLE_CLIENT_ID` dengan OAuth 2.0 Client ID bertipe Web dari Google Cloud.
5. Isi `MYSQL_URL` dengan URL koneksi database MySQL terkelola/persisten.
6. Pastikan `SESSION_SECRET` dibuat otomatis oleh Render. Jangan menggantinya pada deploy biasa karena itu akan membatalkan token sesi pemain yang sedang berlaku.
7. Deploy. Render memberikan alamat HTTPS, misalnya `https://harvestlife-game.onrender.com`.

`healthCheckPath` menggunakan `/healthz` supaya web service dapat hidup meskipun database/Google OAuth belum selesai dikonfigurasi. `/api/health` adalah pemeriksaan kesiapan fitur akun dan database.

## C. Database MySQL
1. Buat MySQL managed database pada penyedia yang mendukung koneksi dari Render.
2. Buat database `harvestlife_db`.
3. Jalankan seluruh isi `database/schema.sql` satu kali pada database tersebut.
4. Masukkan URL koneksi ke environment variable `MYSQL_URL` di Render.
5. Setelah redeploy, buka `https://ALAMAT-WEBSITE/api/health`. Status `ready` menandakan fitur akun/save server siap.

Jangan menyimpan database produksi di disk sementara web service. Jangan menghapus database saat memperbarui website. Aktifkan backup otomatis di penyedia MySQL.

## D. Login produser Google
1. Di Google Cloud Console, siapkan OAuth consent screen dan OAuth Client ID tipe Web.
2. Tambahkan alamat website HTTPS Render ke Authorized JavaScript origins.
3. Tambahkan domain khusus bila nanti dipasang.
4. Masukkan Client ID ke `GOOGLE_CLIENT_ID` di Render.
5. Pastikan `PRODUCER_EMAIL` tetap `Sigitarianto35@gmail.com`.
6. Redeploy dan uji tombol login produser.

Jangan pernah menaruh Google client secret, MYSQL_URL, atau SESSION_SECRET di file frontend, repository publik, maupun membagikannya lewat chat.

## E. Domain sendiri
Di Render, buka Settings > Custom Domains, tambahkan domain yang dimiliki, lalu ikuti instruksi DNS. Setelah HTTPS aktif, tambahkan domain itu ke Authorized JavaScript origins Google.

## F. Uji setelah online
- Buka `/healthz`: harus membalas `alive`.
- Buka `/api/health`: idealnya `ready` setelah database dan skema tersedia.
- Buka halaman utama dan coba masuk dunia dari dua browser/perangkat untuk uji koneksi Socket.IO.
- Buat akun uji, simpan permainan, login kembali, lalu periksa data dari Konsol Produser.
- Uji backup dan pemulihan database sebelum mengajak pemain umum.

## Batasan yang perlu diketahui
- ZIP ini adalah paket siap-deploy, bukan situs yang sudah diterbitkan. Pembuatan akun Render/GitHub/Google Cloud dan database membutuhkan tindakan pemilik.
- Posisi, chat, dan status kavling multiplayer saat ini berada di memori proses server; dapat kembali awal ketika server restart. Save akun pemain disimpan ke MySQL setelah fitur database aktif. Jangan anggap seluruh keadaan dunia multiplayer sudah persisten.
- Pemain lama yang masih memiliki save lokal harus login dari perangkat asal untuk migrasi. Jangan hapus localStorage atau data browser sebelum save terverifikasi di database.
- Sebelum membuka untuk publik, lakukan pengujian beban, backup/restore, keamanan, dan uji lintas perangkat.
