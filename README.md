# Jejak Betang

Jejak Betang adalah museum virtual 3D Rumah Betang Kalimantan Tengah. Kamu bisa mengelilingi bangunan, masuk ke delapan ruang pamer, dan melihat 37 entri koleksi. Proyek ini dibuat oleh Kelompok 4, Grafika Komputer A, Institut Teknologi Sepuluh Nopember.

## Cara membuka museum

1. Di halaman GitHub ini, klik tombol hijau **Code**, lalu pilih **Download ZIP**.
2. Ekstrak ZIP dan buka folder hasil ekstraknya.
3. Klik dua kali **[Game-Jejak-Betang.html](./Game-Jejak-Betang.html)**. Jika perlu, klik kanan pada file di komputermu, pilih **Open with**, lalu pilih Chrome atau Edge.

Demo berjalan offline setelah diunduh. Kamu tidak perlu memasang aplikasi tambahan atau menjalankan server.

## Cara menjelajah

| Yang ingin kamu lakukan | Kontrol |
| --- | --- |
| Melihat sekeliling rumah | Geser dengan mouse. Gulir untuk memperbesar atau memperkecil. |
| Mengunjungi ruang pamer | Pilih ruang di panel kanan, atau klik **Tur 8 ruang** untuk tur otomatis. |
| Membaca keterangan koleksi | Klik benda di tampilan 3D atau pilih namanya di panel. |
| Berjalan di museum | Klik **Mulai jalan**, gunakan **WASD** atau tombol panah, dan geser mouse untuk melihat sekitar. Tekan **E** di dekat pintu untuk membukanya dan **Esc** untuk keluar dari mode jalan. |
| Melihat denah atau mengubah suasana | Coba **Buka atap**, **Buka jendela**, atau pilih **Siang** dan **Senja**. |
| Mendengarkan gong | Masuk ke **Ruang Musik**, pilih koleksi gong, lalu klik **Bunyikan gong**. |

## Isi repository

| Folder atau file | Isi |
| --- | --- |
| **Game-Jejak-Betang.html** | File demo yang dibuka langsung. Model dan pustaka 3D sudah tertanam di dalamnya. |
| **models/** | Model 3D hasil ekspor Blender dalam format GLB. |
| **vendor/** | Pustaka Three.js dan modul pendukung. |
| **public/referensi/** | Referensi arsitektur dan dokumentasi Rumah Betang. |
| **render/** | Tangkapan layar museum. |
| **index.html**, **style.css**, **app.js**, **interior.js**, **details.js** | Kode untuk tampilan, kamera, interaksi, tata ruang, dan detail bangunan. |
| **Mulai.cmd**, **server.mjs**, **build_offline.mjs** | Berkas pengembangan untuk menjalankan proyek secara lokal dan membuat ulang demo HTML. |
| **RumahBetang_Jendela_Revisi.blend**, **export_assets.py**, **uji-*.mjs** | Berkas Blender, skrip ekspor aset, dan skrip pemeriksaan proyek. |
