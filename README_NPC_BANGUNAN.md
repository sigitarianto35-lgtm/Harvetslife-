# HARVESTLIFE – Update Bangunan & Karakter NPC

Update ini berbasis proyek HARVESTLIFE_LOADING_UPDATED_CLEAN.zip.

## Yang ditambahkan
- Tujuh bangunan 3D mandiri ditempatkan di sekitar lokasi kerja NPC.
- Setiap bangunan memiliki dinding, atap, pintu, jendela, papan nama dan jalan masuk.
- Setiap NPC diberi atribut pekerjaan dan aksesori visual sederhana sesuai profesi.
- Label di atas NPC menampilkan nama dan pekerjaan.
- Lokasi NPC lama dipertahankan agar tombol interaksi dan fungsi layanan yang sudah ada tetap sesuai.

## Bangunan
1. Pak Jaja – Kios Hasil Panen
2. Mbak Sari – Toko Bibit Sari
3. Pak Budi – Bengkel Alat Tani
4. Bu Tani – Pondok Belajar Tani
5. Pak Darto – Gudang Pertanian
6. Bu Rina – Galeri Rumah Rina
7. Pak Anton – Pos Pengiriman

## Interaksi
Sistem interaksi player-NPC, dialog, toko, penjualan, upgrade, dan pesanan dari proyek dasar dipertahankan. Player mendekati NPC untuk menggunakan tombol NPC/BICARA yang sudah tersedia.

## Catatan teknis
- Bangunan dibuat dari primitive Three.js (box, cone, sprite), tidak memerlukan model 3D eksternal.
- Kode diperiksa menggunakan `node --check public/game.js`.
- Jalankan seperti proyek sebelumnya dengan `npm install` lalu `npm start`.
