# Mode Produser / Pratinjau HARVESTLIFE
- Mode pratinjau tidak ditampilkan sampai akun Google produser diverifikasi oleh server.
- Akun yang diizinkan: `Sigitarianto35@gmail.com` (diatur di server melalui `PRODUCER_EMAIL`).
- Nama identitas produser: `PAPAH DINO`.
- Server memvalidasi Google ID token dan email terverifikasi menggunakan Google Auth Library.
- Lihat `README_AKUN_PRODUSER_GOOGLE.md` dan `.env.example` untuk langkah aktivasi OAuth.
- Client ID Google dan konfigurasi domain harus disediakan pemilik/deployer; belum tertanam di ZIP.
- Mode pratinjau menyembunyikan karakter pemain dan memberi kamera bebas untuk memeriksa lingkungan.
- Fitur admin yang mengubah data server wajib diberi otorisasi backend tersendiri.
