# Nama pemain di atas kepala — HARVESTLIFE

- Nama karakter pemain sendiri ditampilkan sebagai label di atas kepala.
- Label mengikuti posisi karakter, tetap menghadap kamera, dan memakai latar gelap agar terbaca.
- Nama karakter yang dipilih saat membuat karakter langsung dipakai; nama dari data save juga dipulihkan saat melanjutkan permainan.
- Pemain lain yang tersambung melalui Socket.IO ditampilkan sebagai karakter 3D dengan label nama.
- Label pemain lain dibuat saat pemain masuk, diperbarui saat bergerak, dan dihapus saat koneksi terputus.
- Server mengirim daftar pemain lain tanpa memasukkan pemain itu sendiri.
- Nama dibatasi maksimal 22 karakter agar label tetap rapi.
- Nama khusus pembuat game dapat ditulis sebagai **Papahdino** pada karakter produser.

Catatan: sinkronisasi karakter multiplayer berjalan pada server Socket.IO prototipe ini. Sistem autentikasi/otorisasi produser yang aman tetap memerlukan Google OAuth dan pemeriksaan server terpisah.
