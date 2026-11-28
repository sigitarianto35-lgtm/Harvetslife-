# Akun Produser HARVESTLIFE

Konfigurasi produser yang ditetapkan:
- Gmail: `Sigitarianto35@gmail.com`
- Nama karakter/identitas produser: `PAPAH DINO`
- Hak: membuka Mode Produser/pratinjau dunia tanpa membuat karakter pemain level 0.

## Yang sudah dipasang pada kode
- Tombol Mode Produser disembunyikan sampai login Google berhasil diverifikasi.
- Login memakai Google Identity Services.
- Server memverifikasi ID token Google menggunakan `google-auth-library`, memeriksa audience/client ID, email terverifikasi, dan mencocokkan email produser di server.
- Akun lain ditolak oleh endpoint verifikasi produser.
- Akun pemain menggunakan autentikasi server jika `MYSQL_URL` dan `SESSION_SECRET` aktif; tanpa konfigurasi database, game tetap memakai mode lokal/prototipe.

## Aktivasi wajib sebelum dipakai online
1. Buat OAuth 2.0 Client ID tipe **Web application** di Google Cloud Console.
2. Daftarkan origin/domain game pada Authorized JavaScript origins (misalnya `http://localhost:3000` untuk uji lokal dan domain HTTPS produksi).
3. Salin Client ID ke `GOOGLE_CLIENT_ID` pada environment server. Atur `PRODUCER_EMAIL=Sigitarianto35@gmail.com`.
4. Jalankan `npm install`, lalu `npm start`. Hosting produksi wajib memakai HTTPS.

**Status:** kode integrasi dan pembatasan email produser sudah disiapkan, tetapi login Google belum aktif sampai Client ID Google milik aplikasi dimasukkan dan domain diotorisasi. ZIP ini tidak memuat password atau rahasia akun Google.

Catatan keamanan: endpoint konsol data pemain dan detail save sudah memverifikasi token produser di server. Mode pratinjau dunia tetap fitur client-side.

## Konsol Data Pemain (read-only)
- Setelah login Google produser berhasil, tombol **KONSOL DATA PEMAIN** akan muncul.
- API daftar pemain dan detail save memverifikasi ulang Google ID token di server pada setiap permintaan; bukan hanya menyembunyikan tombol di browser.
- Produser dapat melihat daftar pemain online, daftar akun yang tersimpan di database, ringkasan HC/level/panen/inventaris/petak/furnitur, serta detail isi tas dan kondisi petak.
- Konsol ini hanya-baca: tidak menyediakan fungsi edit, hapus, atau mengambil alih karakter. Password dan hash password tidak pernah dikirim ke konsol.

## Mengaktifkan akun dan save online
1. Siapkan database MySQL persisten.
2. Jalankan `database/schema.sql` pada database `harvestlife_db` sebelum menjalankan server. Untuk database lama, skrip memperlebar kolom username dan menambahkan tabel save tanpa menghapus save lama.
3. Atur environment server: `MYSQL_URL`, `SESSION_SECRET` (rahasia acak minimal 32 karakter), `GOOGLE_CLIENT_ID`, dan `PRODUCER_EMAIL`.
4. Setelah server aktif, akun baru didaftarkan ke server. Sandi diproses dengan scrypt di server; bukan SHA-256 di browser.
5. Save otomatis dikirim ke server setiap kali autosave berjalan. Ketika pemain lama login di perangkat yang masih memiliki akun lokal, kode mencoba migrasi akun dan save lokal ke server setelah sandinya cocok.

**Penting untuk akun lama:** pemain perlu login dari perangkat/browser tempat akun lokal dan save lamanya masih tersimpan agar migrasi pertama dapat dilakukan. Jangan hapus data browser atau instal ulang sebelum migrasi. Jika database belum dikonfigurasi, game tetap memakai penyimpanan lokal dan konsol tidak dapat melihat save pemain tersebut.
