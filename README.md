# HARVESTLIFE

Prototype multiplayer farming/life simulator berbasis web.

## Menjalankan
1. Install Node.js 18+.
2. Jalankan `npm install`.
3. Siapkan MySQL dan jalankan `database/schema.sql`.
4. Jalankan `npm start`.
5. Buka `http://localhost:3000`.

## Catatan
Prototype ini sudah menyediakan fondasi opening, karakter, dunia 600x600, third-person 3D, joystick, multiplayer Socket.io, map, NPC, inventory, stamina, kavling, dan server.
Fitur produksi seperti autentikasi akun, persistence MySQL penuh, farming 25 petak, pertumbuhan tanaman, ekonomi lengkap, rumah/interior, dan sinkronisasi server-authoritative masih perlu dikembangkan sebelum rilis publik.


## Animasi 1-2-3
- Tombol 1 / keyboard 1: gerakan mencangkul/menyiangi dengan cangkul.
- Tombol 2 / keyboard 2: gerakan menebar benih dengan kantong benih.
- Tombol 3 / keyboard 3: gerakan membungkuk memanen dengan keranjang.
- Saat joystick bergerak, kaki dan tangan membuat animasi berjalan ringan.
- Animasi masih procedural dari Three.js; belum menggunakan model skeletal/GLTF.


## Update: Sistem Farming Aktif
Versi ini menambahkan gameplay kebun dasar yang benar-benar berjalan:
- 25 petak kebun 5x5, 9 terbuka sejak awal.
- 1 = mencangkul petak terdekat.
- 2 = menanam benih yang dipilih.
- 3 = memanen tanaman siap panen.
- 4 = menyiram tanaman.
- 5 = mengisi gembor kembali ke 15/15.
- Pertumbuhan tanaman memakai timer nyata.
- Tanaman harus disiram sebelum bisa matang dan dipanen.
- Hasil panen masuk inventory dengan kualitas BIASA/PERAK/EMAS.
- Katalog 18 tanaman sudah disiapkan; beberapa bibit tersedia langsung untuk pengujian.


## Update: Visual Tanaman & Kebutuhan Air
- Tahapan visual 3D: benih -> tunas -> tanaman besar -> berbuah -> siap panen.
- Setelah sayuran dipanen, visual tanaman langsung hilang dan petak kembali kosong/gembur.
- Tanaman harus disiram kembali maksimal 45 detik setelah penyiraman terakhir selama masa tumbuh; jika terlambat, tanaman mati dan hilang.
- Katalog sayuran ditandai `harvestMode:'SINGLE'`, sehingga setelah panen harus ditanam ulang.
- Pohon buah ditandai `harvestMode:'REPEAT'` dengan waktu tumbuh ulang berbeda per jenis; visual pohon menggunakan footprint 2x2.


## Farming Complete Update
- Visual 18 sayuran dibedakan berdasarkan tipe tanaman.
- Fase visual: benih, tunas, tanaman besar, berbuah, siap panen.
- 5 pohon buah memakai area 2×2 dan mempunyai fase tumbuh sendiri.
- Pohon buah dapat dipanen berulang (REPEAT), lalu kembali ke fase tumbuh.
- Tanaman/pohon mati dan hilang jika melewati batas penyiraman.
- Bibit pohon buah tersedia di inventory dan dapat dipilih untuk ditanam.
- Tombol 1-5 tetap digunakan untuk farming; tombol 2/3/4 otomatis menangani pohon jika pemain berada di area pohon.


## Simple 3D Farming Visual
Visual tanaman dan pohon dibuat sederhana dengan primitive Three.js (sphere, cylinder, cone) agar ringan dan mudah dijalankan di Android/web. Setiap fase tetap memiliki bentuk visual berbeda: benih, tunas, tanaman besar, buah, dan siap panen.

## Farming Update — Pertanian Lanjutan
- Sistem kelembapan tanah dan kebutuhan penyiraman.
- Cuaca dinamis: cerah, mendung, hujan; hujan menyiram tanaman otomatis.
- Pupuk organik: mempercepat pertumbuhan dan meningkatkan peluang kualitas panen.
- Hasil panen 1–3 item secara acak dengan bonus kualitas.
- EXP dan Level Petani dari aktivitas pertanian.
- Tombol/keyboard: 6 = Pupuk.

## NPC Fungsional
NPC warga generik tidak digunakan. NPC yang tersedia dan memiliki fungsi gameplay:
- Pak Jaja: menjual hasil panen.
- Mbak Sari: membeli 18 jenis bibit.
- Pak Budi: upgrade level alat dan kecepatan gerak.
- Bu Tani: panduan pertanian.
- Pak Darto: membeli pupuk dan roti bekal.
- Bu Rina: membeli 6 furnitur rumah.
- Pak Anton: pesanan/pengiriman hasil panen.

Ternak dan memancing sengaja belum diaktifkan pada tahap ini.
NPC dapat didekati lalu gunakan tombol `🤝 NPC`. Data level alat, furnitur, dan pesanan ikut disimpan pada save/load.

### Upgrade Alat — Kegunaan Tiap Level
- Lv 1: alat dasar, jangkauan 8 m, gembor 15/15.
- Lv 2 (300 HC): jangkauan 10 m dan gerak lebih cepat.
- Lv 3 (650 HC): gembor menjadi 18/18 dan jangkauan 12 m.
- Lv 4 (1.200 HC): cangkul dan panen menghemat 1 stamina, jangkauan 14 m.
- Lv 5 (2.000 HC): gembor 20/20, jangkauan 16 m, gerak tercepat, dan +1 hasil setiap panen.
- Keterangan manfaat ditampilkan langsung pada panel Pak Budi sebelum pemain membeli upgrade.


## Opening & Akun
- Opening memakai foto pemain sebagai visual utama.
- Menu LOGIN AKUN menerima Gmail `@gmail.com` pemain dan sandi game minimal 6 karakter.
- Jika database online belum dikonfigurasi, akun lokal prototipe memakai SHA-256 di localStorage. Jika MySQL dan SESSION_SECRET aktif, akun online memakai scrypt di server.
- Data save dipisahkan berdasarkan akun Gmail yang login.
- Jika ada save lama sebelum fitur akun, save lama dimigrasikan saat akun pertama dibuat/login di perangkat yang sama.
- INFO GAME berisi penjelasan gameplay. PENGATURAN sengaja masih kosong/placeholder sesuai tahap pengembangan.
- KELUAR menampilkan pesan agar pemain kembali ke Desa Harapan.
- Menu opening menggunakan transisi fade/zoom saat masuk ke dunia.


## Akun online dan pemantauan produser
Untuk akun dan save lintas perangkat, siapkan MySQL persisten dan environment `MYSQL_URL` serta `SESSION_SECRET` (minimal 32 karakter). Jalankan `database/schema.sql` terlebih dahulu. Akun pemain online memakai hash sandi scrypt di server dan autosave server; tanpa konfigurasi ini, mode lokal tetap digunakan. Login Google produser membuka Konsol Data Pemain yang hanya-baca dan dilindungi verifikasi token di server. Lihat `README_AKUN_PRODUSER_GOOGLE.md` dan `PANDUAN_PASANG_WEBSITE.md` untuk langkah lengkap.


Konsol produser memiliki endpoint kesehatan `/api/health` dan unduhan backup JSON yang dilindungi verifikasi token Google produser. Backup tidak menyertakan username/email maupun hash password. Lihat `PANDUAN_PASANG_WEBSITE.md` untuk setup database dan backup terjadwal.
