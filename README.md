<p align="center">
  <img src="icons/icon.svg" width="80" height="80" alt="Logo AlatKita">
</p>

<h1 align="center">AlatKita</h1>

<p align="center">260 alat gratis untuk pekerjaan sehari-hari, langsung di browser, tanpa mengunggah file ke server.</p>

<p align="center">
  <img alt="Jumlah alat: 260" src="https://img.shields.io/badge/alat-260-0a6cf0?style=flat-square">
  <img alt="Pemrosesan di perangkat" src="https://img.shields.io/badge/pemrosesan-di%20perangkat-1f9d55?style=flat-square">
  <img alt="PWA, bisa offline" src="https://img.shields.io/badge/PWA-bisa%20offline-5e5ce6?style=flat-square">
  <img alt="Bahasa Indonesia dan Inggris" src="https://img.shields.io/badge/bahasa-ID%20%7C%20EN-555?style=flat-square">
  <img alt="Hosting: Vercel" src="https://img.shields.io/badge/hosting-Vercel-000?style=flat-square">
</p>

<p align="center">
  <a href="https://alat-kita.vercel.app/"><b>Buka AlatKita</b></a>
</p>

<p align="center">
  <a href="#tampilan">Tampilan</a> ·
  <a href="#fitur-unggulan">Fitur</a> ·
  <a href="#daftar-alat">Daftar alat</a> ·
  <a href="#menjalankan-secara-lokal">Menjalankan</a> ·
  <a href="#deploy">Deploy</a> ·
  <a href="#struktur-proyek">Struktur</a>
</p>

<p align="center">
  <img src="docs/screenshots/desktop-terang.webp" width="900" alt="Beranda AlatKita di desktop dalam mode terang">
</p>

---

## Ringkasan

AlatKita mengumpulkan alat untuk PDF, foto, video, audio, surat, keuangan, tanggal, teks, dan bahan siap cetak dalam satu situs. File diproses di dalam browser dengan JavaScript dan WebAssembly, sehingga tidak pernah dikirim ke server mana pun.

- **Privat.** Tidak ada unggahan, akun, analitik, atau pelacakan. Semua pustaka disimpan di repositori ini, tanpa CDN pihak ketiga.
- **Bisa offline.** Setelah kunjungan pertama, sebagian besar alat berfungsi tanpa internet. Mesin besar (video, HEIC, OCR, enkripsi PDF, pembaca QR) ikut tersimpan setelah pertama kali dipakai.
- **Mudah ditemukan lagi.** Favorit, riwayat, dan alat yang sering dipakai diingat di perangkat pengguna saja.
- **Ringan.** Situs statis tanpa framework dan tanpa proses build.

## Tampilan

Antarmukanya bergaya *liquid glass* dengan mode terang dan gelap, dan dirancang lebih dulu untuk ponsel.

<p align="center">
  <img src="docs/screenshots/ponsel.webp" width="800" alt="Tampilan ponsel: beranda, daftar kategori, dan simulasi cicilan">
</p>

<p align="center">
  <img src="docs/screenshots/desktop-gelap.webp" width="800" alt="Simulasi cicilan di desktop dalam mode gelap">
</p>

## Fitur unggulan

- **Mode baca & EPUB.** Menyusun ulang PDF (buku, modul, jurnal dua kolom) menjadi teks yang mengalir agar nyaman dibaca di HP. Header, footer, dan nomor halaman dibuang, kata yang terpotong disambung kembali, dan judul bab menjadi daftar isi. Hasilnya bisa disimpan sebagai HTML offline, EPUB, Word (DOCX), atau PDF ukuran HP.
- **OCR.** Mengenali teks pada PDF hasil scan atau foto, lalu menghasilkan PDF yang bisa dicari dan disalin, atau file teks biasa. PDF scan juga bisa langsung dibuka di Mode baca.
- **Kompres.** Mengompres ulang gambar di dalam PDF dengan tiga tingkat kualitas, lalu merapikan struktur file tanpa mengurangi kualitas teks.
- **Sensor.** Tandai area dengan menyeret atau cari kata (nama, NIK, nomor rekening). Halaman yang disensor disimpan ulang sebagai gambar, sehingga teks di balik kotak hitam benar-benar hilang.
- **Bandingkan.** Menampilkan kata yang ditambah dan dihapus antara dua versi dokumen, lengkap dengan laporan HTML yang bisa diunduh.
- **PDF ke Excel.** Membaca kolom tabel dari posisi teks dan mengenali format angka Indonesia (1.250.000 dan 12,5).

## Daftar alat

| Kategori | Jumlah |
| --- | ---: |
| PDF | 60 |
| Gambar & QR | 29 |
| Audio & video | 25 |
| Surat & dokumen | 23 |
| Keuangan & kerja | 27 |
| Hitung & sekolah | 15 |
| Kesehatan | 12 |
| Waktu & tanggal | 10 |
| Teks | 19 |
| Siap cetak | 14 |
| Data & developer | 18 |
| Keamanan | 8 |
| **Total** | **260** |

<details>
<summary><b>Lihat nama semua alat</b></summary>

| Kategori | Alat |
| --- | --- |
| **PDF** (60) | Gabung PDF, Pisah PDF, Atur halaman, Putar PDF, Hapus halaman, Ambil halaman, Balik urutan, Sisipkan halaman kosong, Beberapa halaman per lembar, Potong PDF, Ubah ukuran halaman, Tanda tangan PDF, Tambah watermark, Nomor halaman, Tambah teks, Tambah gambar, Edit properti, Header & footer, Isi formulir, Tambah bookmark, Mode baca & EPUB, PDF ke Word, Gambar ke PDF, PDF ke gambar, PDF ke teks, PDF ke Excel, PDF ke PowerPoint, OCR PDF, Ambil gambar, Kompres PDF, PDF hitam putih, Ratakan PDF, Bandingkan PDF, Hapus metadata, Kunci PDF, Buka kunci PDF, Sensor PDF, Buat buklet, Gabung scan bolak-balik, Belah halaman ganda, Hapus halaman kosong, Tambah margin PDF, Cetak poster, Stempel PDF, Lampiran PDF, Hapus komentar, PDF ke gambar panjang, PDF ke Markdown, PDF mode gelap, Perbaiki PDF rusak, Info PDF, Pasang kop surat, Gandakan halaman, Scan dokumen, Word ke PDF, Excel ke PDF, Luruskan scan PDF, Cari di banyak PDF, PDF jadi gambar (anti salin), Atur warna PDF |
| **Gambar & QR** (29) | Kompres foto, Ubah ukuran foto, Konversi gambar, Putar & balik foto, Watermark foto, Atur cahaya & warna, Efek foto, Hapus latar polos, Bersihkan tanda tangan, Foto bulat & bentuk, Bingkai tangkapan layar, Hapus lokasi foto, Kolase foto, Foto jadi GIF, Potong foto, Pas foto, Sensor foto, Potong foto grid, Buat meme, Palet warna dari foto, Favicon & ikon situs, Buat kode QR, Baca QR & barcode, Buat barcode, Cetak KTP & kartu, Foto profil tanpa terpotong, Tanggal & lokasi di foto, Ubah DPI foto, Stiker WhatsApp |
| **Audio & video** (25) | Kompres video, Potong video, Ubah bentuk video, Konversi video, Video ke MP3, Suara video, Kecepatan video, Putar video, Teks di video, Filter video, Video ke GIF, Ambil gambar dari video, Gabung video, Foto jadi video, Potong audio, Konversi audio, Tempo & nada audio, Efek audio, Gabung audio, Rekam suara, Rekam layar & kamera, Teleprompter, Geser subtitle, Suara tidur & nada, Metronom |
| **Surat & dokumen** (23) | Surat lamaran kerja, Buat CV, Invoice & penawaran, Kwitansi, Slip gaji, Surat izin sekolah, Surat izin & cuti kerja, Surat pengunduran diri, Surat kuasa, Surat pernyataan, Surat keterangan kerja, Surat undangan resmi, Perjanjian sewa, Perjanjian utang piutang, Perjanjian jual beli, Surat rekomendasi, Surat pengaduan, Notulen rapat, Berita acara serah terima, Tanda terima, Surat tugas, Surat izin orang tua, Surat peringatan (SP) |
| **Keuangan & kerja** (27) | Simulasi cicilan & KPR, Pajak gaji PPh 21, Hitung THR, Upah lembur, Iuran BPJS, Konversi gaji, Kalkulator zakat, Hitung diskon, Hitung PPN, Harga jual & laba, Titik impas usaha, Bagi tagihan, Bandingkan harga satuan, Biaya listrik, Biaya BBM perjalanan, Bunga deposito, Pertumbuhan investasi, Target tabungan, Dana darurat, Lunasi kartu kredit, Dampak inflasi, Catatan keuangan, Hitung pesangon, Cek bunga sebenarnya, Percepat lunas pinjaman, Hitung nilai emas, Hitung uang tunai |
| **Hitung & sekolah** (15) | Kalkulator ilmiah, Konversi satuan, Grafik fungsi, Hitung persen, Nilai akhir yang dibutuhkan, Hitung IPK, Statistik data, Pecahan, Luas & volume, KPK & FPB, Persamaan kuadrat, Perbandingan senilai, Permutasi & kombinasi, Konversi bilangan, Angka Romawi |
| **Kesehatan** (12) | BMI & berat ideal, Kebutuhan kalori, Kebutuhan air minum, Jam tidur ideal, Hari perkiraan lahir, Masa subur, Zona detak jantung, Pace lari, Lemak tubuh, Cek tekanan darah, Kalori terbakar, Biaya merokok |
| **Waktu & tanggal** (10) | Hitung umur, Selisih tanggal, Tambah atau kurangi hari, Weton Jawa, Kalender hijriah, Zona waktu dunia, Hitung jam kerja, Timer & stopwatch, Pomodoro, Hitung mundur acara |
| **Teks** (19) | Hitung kata & karakter, Ubah huruf besar kecil, Terbilang, Rapikan teks, Cari & ganti, Urutkan & saring baris, Ambil email & nomor, Bandingkan teks, Link WhatsApp, Undian & acak nama, Bagi kelompok, Huruf unik, Bacakan teks, Markdown ke HTML, Daftar ke koma, Ulang teks, Sandi & kode, Teks contoh, Daftar belanja & tugas |
| **Siap cetak** (14) | Kalender cetak, Kertas bergaris & kotak, Jadwal pelajaran, Pelacak kebiasaan, Sertifikat massal, Label undangan, Kartu nama, Soal matematika anak, Sudoku, Teks ke tulisan tangan, Daftar hadir, Kupon undian bernomor, Cari kata, Latihan menulis anak |
| **Data & developer** (18) | Excel ke CSV & JSON, Gabung Excel & CSV, Buat ZIP, Buka ZIP, CSV ke JSON, Rapikan JSON, Rapikan XML, Base64, URL encode & decode, Baca JWT, Uji regex, Unix timestamp, UUID & ID acak, Kode warna, Kontras warna, Gradien CSS, Excel ke kontak HP, Hapus data ganda |
| **Keamanan** (8) | Buat kata sandi, Cek kekuatan sandi, Sensor data pribadi, Kunci teks rahasia, Baca NIK, Cek nomor kartu & IMEI, Hash & checksum, Kunci file |

</details>

## Teknologi

| Bagian | Pustaka |
| --- | --- |
| Membuat dan mengubah PDF | [pdf-lib](https://pdf-lib.js.org/) |
| Pratinjau, teks, dan Mode baca | [PDF.js](https://mozilla.github.io/pdf.js/) |
| OCR | [Tesseract.js](https://tesseract.projectnaptha.com/) dengan data bahasa `ind` dan `eng` |
| Enkripsi, dekripsi, dan optimasi struktur | [qpdf](https://qpdf.sourceforge.io/) (WebAssembly) |
| Arsip ZIP, EPUB, dan DOCX | [JSZip](https://stuk.github.io/jszip/) |
| Video dan audio | [Mediabunny](https://mediabunny.dev/) dengan WebCodecs, encoder MP3 LAME |
| Foto HEIC | [heic-to](https://github.com/hoppergee/heic-to) (libheif) |
| QR dan barcode | [qrcode-generator](https://github.com/kazuhikoarase/qrcode-generator), [jsQR](https://github.com/cozmo/jsQR), [JsBarcode](https://github.com/lindell/JsBarcode) |
| GIF | [gifenc](https://github.com/mattdesl/gifenc) |
| Huruf | [Plus Jakarta Sans](https://github.com/tokotype/PlusJakartaSans) |

Antarmuka ditulis dengan HTML, CSS, dan modul JavaScript murni, tanpa framework.

## Menjalankan secara lokal

Tidak ada dependensi yang perlu dipasang. Jalankan server statis apa pun dari folder proyek:

```bash
python3 -m http.server 8000
```

Lalu buka <http://localhost:8000>.

## Deploy

Situs tayang di <https://alat-kita.vercel.app/>, di-hosting di [Vercel](https://vercel.com) dari cabang `main`. Pengaturan proyeknya:

| Pengaturan | Nilai |
| --- | --- |
| Framework Preset | Other |
| Build Command | Kosong |
| Output Directory | Kosong |
| Root Directory | `./` |

Setelah repositori terhubung, setiap perubahan di `main` tayang otomatis dan setiap pull request mendapat alamat pratinjau.

**Sebelum merilis perubahan:**

1. Naikkan nilai `VERSION` di `sw.js` agar pengunjung mendapatkan versi terbaru.
2. Jika ada file baru yang dipakai situs, masukkan ke daftar `FILES` di `sw.js`. Pustaka besar di `vendor/` (tesseract, qpdf, mediabunny, heic, jsqr) sengaja tidak dimasukkan karena baru disimpan saat pertama kali dipakai.

## Struktur proyek

```
├── index.html            Kerangka aplikasi
├── css/style.css         Gaya, token warna, tema gelap, dan animasi
├── js/
│   ├── app.js            Beranda, pencarian, favorit, router, dan teks antarmuka (ID/EN)
│   ├── core.js           Utilitas bersama dan pemuat pustaka
│   ├── ui.js             Komponen: area pilih file, daftar file, kisi halaman, panel
│   ├── kit.js            Formulir, kalkulator, dan alat file sederhana
│   ├── doc.js            Membuat surat menjadi PDF dan Word
│   ├── tools.js          Daftar kategori dan alat
│   ├── tools/            Alat PDF lama satu file per alat, alat lain satu file per topik
│   └── reflow/           Mesin Mode baca, pembaca HTML, dan ekspor EPUB/DOCX/PDF
├── docs/screenshots/     Gambar untuk README
├── vendor/               Pustaka pihak ketiga (disimpan lokal)
├── fonts/  icons/        Huruf dan ikon aplikasi
├── manifest.webmanifest  Konfigurasi PWA
└── sw.js                 Service worker untuk mode offline
```

## Catatan hitungan

Tarif pajak, BPJS, dan zakat adalah perkiraan dan bisa berubah. Periksa aturan terbaru sebelum dipakai untuk keputusan resmi. Contoh surat perlu dibaca ulang sebelum ditandatangani.

## Lisensi pihak ketiga

<details>
<summary><b>Lihat daftar lisensi</b></summary>

| Komponen | Lisensi |
| --- | --- |
| pdf-lib | MIT |
| PDF.js | Apache-2.0 |
| Tesseract.js dan tesseract.js-core | Apache-2.0 |
| Data bahasa Tesseract (tessdata) | Apache-2.0 |
| qpdf | Apache-2.0 |
| JSZip | MIT atau GPL-3.0 |
| Mediabunny | MPL-2.0 |
| LAME (encoder MP3) | LGPL |
| heic-to dan libheif | LGPL-3.0 |
| jsQR | Apache-2.0 |
| qrcode-generator, JsBarcode, gifenc | MIT |
| Caveat, Patrick Hand, Indie Flower (tulisan tangan) | SIL Open Font License 1.1 |
| Plus Jakarta Sans | SIL Open Font License 1.1 |

</details>

---

<p align="center">© 2026 AlatKita by <b>Andika Pramudya</b></p>
