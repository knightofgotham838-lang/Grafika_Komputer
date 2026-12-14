# Jejak Betang | Museum virtual Rumah Betang

Museum 3D interaktif untuk final praktikum Grafika Komputer. Delapan ruang dihubungkan oleh satu serambi panjang. Setiap ruang memiliki pintu bernomor, lampu, serta koleksi yang bisa diklik. Sebelas aset Blender kelompok diekspor ke GLB dan dirakit dalam satu dunia Three.js.

## Perbaikan tampilan V2

Versi ini mempertahankan denah delapan ruang, 37 koleksi, dan menu versi sebelumnya. Model Blender tetap menjadi dasar. Perubahan tampilan dan penempatan objek dilakukan saat Three.js merakit adegan.

| Bagian | Penyebab | Perbaikan dan cara memeriksanya |
| --- | --- | --- |
| Ujung balok di delapan ruang | Bidang dudukan lama berimpit dengan sekat sehingga piksel bergantian menampilkan kedua material. Gejala ini disebut *z-fighting*. Dua panel sekat juga bertumpuk sekitar 2,4 cm. | Setiap sekat sekarang utuh sampai plafon. Setiap balok memiliki dua tumpuan yang terlihat menonjol dari dinding. Pilih **06 Ruang Musik**, ubah ke **Senja**, naikkan eksposur dan geser sudut kamera. |
| Dinding samping | Ujung plafon masuk terlalu jauh ke bidang luar dinding miring. | Plafon dibuat satu bidang dengan tepi yang menumpu pada pelapis dalam. Periksa dari **Samping** di atas jendela. |
| Balai Sanggarahan | Kamera semula berada di antara daun. | Pilih **Bangunan dan halaman** lalu **Balai Sanggarahan** untuk melihat atap, tiang dan lantai balai. Kamera dan pepohonan dipindahkan. Tiang membatasi gerakan saat berjalan dan ketinggian mata mengikuti lantai balai. |
| Pohon di sisi rumah | Posisi batang menyisakan terlalu sedikit ruang untuk tajuk. | Posisi dan ukuran beberapa pohon disesuaikan. Uji mencakup tajuk dan bangunan. |
| Peraga atap | Kamera semula terhalang tudung lampu. | Pilih **05 Arsitektur** lalu **Rangka atap**. Kamera berada di sisi lain lampu. Warna kasau dibuat lebih terang agar mudah dibedakan dari dinding. |
| Pergantian tampilan | Keterangan objek lama bisa tertinggal ketika kembali ke tampilan rumah. | Pilih koleksi, lalu pilih **Depan**, **Samping** atau **Belakang**. Teks dan tombol kini mengikuti tampilan yang dipilih. |

## Menjalankan proyek

1. Ekstrak paket ZIP. Simpan semua folder dan file dengan struktur yang sama.
2. Buka **Game-Jejak-Betang.html** dengan Chrome atau Edge terbaru yang mendukung WebGL 2.
3. Untuk pengembangan dengan file sumber terpisah, jalankan **Mulai.cmd** dengan Node.js, lalu buka http://127.0.0.1:4173. Gunakan `node server.mjs 4174` apabila port 4173 sedang dipakai.

Three.js dan seluruh model tersedia di dalam paket. Koneksi internet hanya diperlukan untuk membuka tautan penelitian. Untuk mengakhiri server, tekan Ctrl+C di jendela server.

## Kontrol

| Aksi | Kontrol |
| --- | --- |
| Putar dan perbesar model | Geser dengan mouse, gulir, atau gunakan + dan − |
| Lihat sisi bangunan | Depan, Samping, Belakang, Interior |
| Periksa elemen | Klik model atau pilih komponen di panel |
| Eksplorasi orang pertama | Mulai jalan, gunakan WASD atau panah, geser untuk melihat, E di dekat pintu, Esc untuk keluar |
| Jelajahi kamar | Pilih kamar di panel, lalu pilih koleksi atau gunakan tombol pintu dan lampu |
| Amati bukaan dan ruang | Buka jendela dan Buka atap |
| Bandingkan pencahayaan | Siang atau Senja, kemudian atur Eksposur |
| Selesaikan kunjungan | Kunjungi delapan ruang |
| Dengarkan koleksi | Pilih gong di Ruang Musik lalu tekan **Bunyikan gong** |

## Tur museum

Untuk demo, tekan **Tur 8 ruang**. Setiap ruang tampil sekitar 6,5 detik. Matikan tur atau pilih ruang untuk berhenti dan melihat koleksi. Tombol **Buka atap** memperlihatkan denah. Menu **Bangunan dan halaman** menyimpan titik pengamatan eksterior.

Setiap ruang yang dikunjungi melalui tombol, tur atau mode jalan mendapat tanda centang. Kunjungan ulang tidak menambah hitungan. Membuka pintu saja belum dihitung sebagai kunjungan. Penanda kembali kosong saat halaman dimuat ulang.

| No. | Ruang | Jumlah | Koleksi |
| --- | --- | ---: | --- |
| 01 | Bilik Tidur | 5 | Dua dipan, selimut, lemari, tikar |
| 02 | Seni Tenun | 4 | Bingkai tenun, panel kain, gulungan benang, peti kain |
| 03 | Anyaman | 4 | Bakul lantai, bakul gantung, tikar gulung, contoh jalinan |
| 04 | Balai Parung | 5 | Tikar amak, bangku, meja jamuan, bantal, sudut tamu |
| 05 | Arsitektur | 4 | Maket rumah, tiang jihi, tangga hejan, rangka atap |
| 06 | Ruang Musik | 6 | Tiga jenis gong, meja peraga, tikar pemain, bangku |
| 07 | Gerabah | 4 | Guci balanga, tempayan, mangkuk, tahapan pembentukan wadah |
| 08 | Dapur | 5 | Meja, ambalan, tungku dan periuk, peralatan makan, tempayan |

Ada 37 entri koleksi. Satu entri dapat mewakili beberapa benda. Klik nama koleksi untuk mendekatkan kamera atau klik bendanya pada tampilan 3D untuk membaca keterangan. Pilih kembali nomor ruang untuk melihat keseluruhan isi ruang. Gunakan tombol pintu dan lampu untuk mengubah kondisi ruang tersebut.

## Konsep pameran

Bentuk panggung, serambi dan struktur luar mempertahankan model kelompok. Denah delapan ruang adalah interpretasi untuk museum virtual. Jumlah dan susunan ruang ini tidak dimaksudkan sebagai data denah asli yang diukur di lapangan. Bingkai tenun, pola kain, peraga gerabah dan maket dibuat untuk membantu pengunjung memahami proses dan bentuk. Suara gong dibuat dengan sintesis audio.

Aset Blender berisi rumah dan objek dasar. Denah museum, dekorasi, peraga, teks label, interaksi dan pencahayaan dirakit oleh Three.js saat game dibuka. Lihat hasil lengkap di **Game-Jejak-Betang.html**. Empat tampilan hasil revisi tersedia di folder **render**.

## Komponen penilaian

| Aspek | Implementasi |
| --- | --- |
| 3D Modeling | Rumah inti, sungai dan lanting, Balai Sanggarahan, patung, pohon, serta enam aset interior dari Blender |
| Transformation dan Camera | Posisi, rotasi, dan skala aset, orbit kamera, empat sudut pandang, tur, navigasi orang pertama, engsel jendela |
| Lighting | Cahaya hemisfer dan matahari, bayangan, lampu independen di delapan ruang, preset siang dan senja, pengaturan eksposur |
| Textures | Material glTF dari Blender, pola serat kayu prosedural, tekstur tanah, jalan, dan riak sungai |
| Additional Features | Tur delapan ruang, inspeksi dengan raycasting, potongan atap, navigasi tangga, pintu dengan kolisi, suara gong sintetis |

## Jendela, lampu, dan halaman

Klik **Buka jendela** untuk melihat salah satu dari empat daun jendela ulin berayun ke arah luar. Perhatikan ambang, engsel, pengait, dan kisi tegak yang tetap di tempat. Kusen mengikuti ketebalan dinding. Bukaan sekitar 120 × 170 cm dan ambang 85 cm dari lantai merupakan pilihan ukuran model. Di serambi, dua bukaan tambahan memakai kisi tetap dengan palang kayu dan hiasan belah ketupat. Pilih **Bangunan dan halaman** lalu **Jendela serambi** untuk melihatnya.

Pilih **02 Seni Tenun** untuk melihat dudukan lampu tepat di bawah balok plafon. Delapan ruang memakai lampu listrik bertudung anyaman rotan dengan sakelar masing-masing. Bentuk tudung dan hiasan jendela adalah rancangan visual untuk pameran. Keduanya tidak dimaksudkan sebagai benda asli yang didokumentasikan peneliti.

Di menu **Bangunan dan halaman**, lihat empat titik tambahan yang merujuk pada kajian Huma Gantung Buntoi dalam Hamidah dan Garib, *Studi Arsitektur Rumah Betang Kalimantan Tengah*, hlm. 31–32.

| Titik | Keterangan dari kajian dan penerapannya di museum |
| --- | --- |
| Kandang ternak | Peneliti mencatat kandang di kompleks saat survei. Model menampilkan kandang berpagar dengan lima ayam. |
| Pagar Bakota | Pagar keliling yang dahulu ada ditampilkan pada tiga sisi darat. Gerbang menghadap tangga rumah. |
| Tempat pandai besi | Pondok terbuka dan meja kerja menggambarkan salah satu fasilitas yang telah hilang saat survei. |
| Sungai dan lanting | Berdasarkan catatan bahwa pernah ada dua dermaga, model memuat dua titian dan lanting, masing-masing dengan perahu di dekatnya. |

Museum menggabungkan unsur dari beberapa masa. Bentuk bangunan penunjang, lokasi, unggas, perahu, rumput, dan tanaman merupakan ilustrasi. Rumpun rumput memiliki ketinggian dan warna hijau tua yang bervariasi. Jalur masuk dan tapak bangunan dibebaskan dari rumput tinggi.

Rumah inti mengikuti aset Blender kelompok. Jurnal memberi konteks lingkungan dan struktur. Dokumentasi Betang Toyoi dan foto dari kelompok menjadi acuan bentuk bukaan. Berkas Blender menyimpan model dasar. Lihat seluruh perubahan lewat game karena kode Three.js menambahkan pelapis dinding, kusen, lampu, dan halaman saat memuat adegan.

Bukti foto lapangan di area Departemen Informatika dan persetujuan dosen mengikuti ketentuan tugas. Daftar sumber tersedia di [referensi](public/referensi/SUMBER.md).

## Pemeriksaan ulang

Jalankan perintah berikut dari folder ini menggunakan Node.js 24 untuk memeriksa versi yang telah diubah. File HTML siap pakai tidak memerlukan Node.js.

```powershell
node build_offline.mjs
node uji-geometri.mjs
node uji-interaksi.mjs
node --experimental-vm-modules uji-aset.mjs
```

- Uji geometri memeriksa sambungan dinding, tujuh sekat, lantai dan plafon dengan 473.384 lintasan. Pintu dan daun jendela ditutup. Dua bukaan kisi serambi yang memang terbuka ditandai dengan batas gerak. Uji terpisah memeriksa empat bukaan luar, delapan dudukan lampu, posisi perabot, 24 balok, 48 tumpuan, 58 titik di luar dinding sepanjang tepi plafon, dan jarak 249 tajuk atau kelompok pohon terhadap tujuh batas struktur.
- Uji interaksi menyimulasikan kontrol tur, 37 entri koleksi, pintu, lampu, jendela, atap, dan beberapa pilihan menu di Node.js. Kamera balai diuji pada tiga rasio lebar terhadap tinggi area 3D. Seluruh 323 lintasan sampel yang mengarah ke model balai mencapai bangunan tanpa terhalang. Untuk 37 koleksi, uji memastikan sedikitnya ada bagian koleksi yang terlihat dari kamera masing-masing. Uji aset memeriksa hubungan modul dan isi sebelas GLB dalam HTML.
- Lihat folder **render** untuk hasil tampilan di Edge. Uji titik sampel tidak mencakup setiap piksel dan setiap sudut kamera. Periksa kembali sudut kamera yang berubah sesudah menyunting model.

## Struktur proyek

| File atau folder | Fungsi |
| --- | --- |
| `index.html`, `style.css`, `app.js` | Antarmuka, perakitan adegan, dan interaksi |
| `details.js` | Kusen, kisi, lampu, pelapis dinding, elemen halaman, dermaga dan vegetasi |
| `interior.js` | Pintu, pencahayaan, perabot, catatan delapan ruang dan penempatan tanaman |
| `Game-Jejak-Betang.html` | Game lengkap yang bisa dibuka langsung secara offline |
| `build_offline.mjs` | Bangun ulang game mandiri dengan `node build_offline.mjs` setelah mengedit sumber |
| `models/` | Sebelas aset glTF Binary |
| `vendor/` | Three.js r183, modul pemuat GLB, OrbitControls, dan lisensi MIT |
| `export_assets.py` | Ekspor ulang aset menggunakan Blender 5.3 |
| `RumahBetang_Jendela_Revisi.blend` | Rumah inti dengan empat bukaan dasar |
| `public/referensi/` | Sumber jurnal, foto daring, dan referensi antarmuka kelompok |
| `render/` | Pratinjau langsung dari game Three.js |

Untuk mengulangi ekspor dari sebelas file Blender sumber, jalankan perintah berikut dengan Blender 5.3.

```powershell
& 'C:\Program Files\Blender Foundation\Blender 5.3\blender.exe' -b --factory-startup --python-exit-code 1 --python .\export_assets.py -- 'C:\KULIAH ITS\SEMESTER 5\GRAKOM\FINAL-PRAKTIKUM' .\models
```
