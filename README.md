# Presensi Bara Net

Aplikasi presensi karyawan & laporan teknisi **Bara Net**.

- **Frontend**: HTML/CSS/JS statis → di-hosting gratis di **GitHub Pages**
- **Database**: **Google Spreadsheet**, diakses lewat **Google Apps Script** (API JSON)

Fitur: login (pilih nama + password tanggal lahir DDMMYY), Absen Masuk & Pulang dengan **selfie wajib** + GPS, Izin/Sakit/**Libur**, **hari libur kantor**, **tiket gangguan/maintenance** untuk tim teknisi (share WA),
rekap harian/mingguan/bulanan **per karyawan**, info lengkap karyawan, laporan Pemasangan Baru & Maintenance dengan **foto bukti** dan **kirim ke WhatsApp**,
menu Tim untuk admin. Tampilan khusus light mode dan responsif di HP (bisa dipasang ke layar utama).

```
├── index.html               ← halaman aplikasi
├── config.js                ← ISI URL API DI SINI
├── manifest.webmanifest     ← agar bisa "Tambahkan ke layar utama"
├── assets/style.css
├── assets/app.js
├── icons/
└── apps-script/             ← BUKAN untuk GitHub Pages, ditempel ke Apps Script
    ├── Code.gs
    └── appsscript.json
```

---

## Bagian A — Siapkan database (Google Spreadsheet + Apps Script)

1. Buka **https://sheets.new**, beri nama misalnya `Database Presensi Bara Net`.
2. Menu **Ekstensi → Apps Script**.
3. Hapus isi `Code.gs`, lalu tempel seluruh isi **`apps-script/Code.gs`**. Simpan (Ctrl+S).
   > Tidak perlu membuat file HTML. Kalau ada file `Index` dari versi lama, hapus saja.
4. (Disarankan) **⚙️ Setelan project** → centang *Tampilkan file manifes "appsscript.json"* →
   buka `appsscript.json`, ganti dengan isi **`apps-script/appsscript.json`**, lalu simpan.
5. Pilih fungsi **`setup`** di toolbar → **▶ Jalankan** → *Tinjau izin* → pilih akun →
   *Lanjutan* → *Buka project (tidak aman)* → **Izinkan**.
   Sheet **Karyawan, Absensi, Laporan, Pengaturan** akan dibuat beserta 3 contoh karyawan,
   serta folder Google Drive **"Selfie Presensi Bara Net"** (foto absen) dan **"Foto Laporan Bara Net"** (foto bukti laporan).
   > Saat izin diminta, pastikan akses **Google Drive** ikut diizinkan (dipakai untuk foto selfie).
6. **Terapkan → Penerapan baru** → ikon ⚙️ → **Aplikasi web**:
   - Jalankan sebagai: **Saya**
   - Siapa yang memiliki akses: **Siapa saja** ← wajib, jangan "yang memiliki Akun Google"
7. Klik **Terapkan**, lalu salin **URL aplikasi web** (diakhiri `/exec`).
8. Tes: buka URL tersebut di browser, harus muncul teks
   `{"ok":true,"data":{"app":"Presensi Bara Net API","status":"aktif",...}}`.
   Tes daftar nama: tambahkan `?fn=getLoginList` di akhir URL.

> **Setiap kali `Code.gs` diubah:** Terapkan → **Kelola penerapan** → ✏️ Edit →
> Versi: **Versi baru** → Terapkan. (Jangan "Penerapan baru", karena URL-nya akan berubah.)

---

## Bagian B — Upload ke GitHub & aktifkan GitHub Pages

1. Buka file **`config.js`**, isi URL dari langkah A7:
   ```js
   window.CONFIG = {
     API_URL: 'https://script.google.com/macros/s/XXXXXXXX/exec'
   };
   ```
2. Buat repository baru di **https://github.com/new** (misalnya `presensi-baranet`), pilih **Public**.
3. Klik **uploading an existing file**, lalu seret semua file & folder
   (`index.html`, `config.js`, `manifest.webmanifest`, `.nojekyll`, `assets/`, `icons/`).
   Folder `apps-script/` boleh ikut diupload sebagai arsip, tidak berpengaruh.
4. Klik **Commit changes**.
5. Masuk **Settings → Pages** → *Source*: **Deploy from a branch** →
   Branch: **main**, folder **/ (root)** → **Save**.
6. Tunggu ±1 menit. Aplikasi bisa dibuka di
   `https://USERNAME-GITHUB.github.io/presensi-baranet/`.

> Kalau `config.js` belum diisi, aplikasi menampilkan kotak **"Hubungkan ke database"**:
> URL API bisa ditempel langsung di sana (tersimpan di HP/browser tersebut).
> Tautan **"Ubah koneksi server"** di halaman login dipakai untuk menggantinya.

---

## Bagian C — Pemakaian

| Hal | Keterangan |
|---|---|
| Login | Pilih **nama** dari dropdown, password = **tanggal lahir DDMMYY** (20-01-2002 → `200102`) |
| Akun contoh | *Admin Bara Net* / `200102` (Admin) · *Budi Santoso* / `150895` · *Siti Rahma* / `021198` |
| Pasang di HP | Buka link di Chrome → menu ⋮ → **Tambahkan ke layar utama** |
| Rekap | Hanya data **satu karyawan**: karyawan melihat rekap dirinya sendiri; admin memilih karyawan satu per satu (default dirinya) |
| Keamanan | Salah password 5× → dikunci 15 menit. Sesi login berlaku 6 jam sejak aktivitas terakhir |

### Kontrol dari Spreadsheet

| Sheet | Fungsi |
|---|---|
| **Karyawan** | Tambah/ubah karyawan. **ID unik** + **Tanggal Lahir** (jadi password) wajib. Status *Nonaktif* = tidak muncul & tidak bisa login. Role *Admin* = lihat semua data & menu Tim |
| **Absensi** | 1 baris per karyawan per hari. Bisa dikoreksi manual (Hadir/Terlambat/Izin/Sakit/Alpa/Cuti) |
| **Laporan** | Pemasangan Baru & Maintenance, ID otomatis `PSG-`/`MTC-yyMMdd-001`; kolom **ID Tiket** bila dibuat dari tiket |
| **Tiket** | Tiket gangguan/komplain pelanggan, ID otomatis `TKT-yyMMdd-001`: prioritas, status, teknisi, catatan, ID laporan |
| **Hari Libur** | Daftar libur kantor/nasional (Tanggal, Keterangan). Tidak dihitung hari kerja/alpa. 2 baris contoh — sesuaikan |
| **Pengaturan** | Jam masuk/pulang, toleransi terlambat, hari kerja, wajib GPS, **wajib selfie**, tanggal mulai pencatatan |

### Libur
- **Pengajuan Libur oleh karyawan**: Beranda → *Izin / Sakit / Libur* → pilih **Libur** → tanggal (keterangan opsional). Dicatat berstatus `Libur`, tidak dihitung alpa.
- **Libur kantor/nasional oleh admin**: isi sheet **Hari Libur** (satu baris per tanggal). Otomatis berlaku untuk semua karyawan: bukan hari kerja, tidak alpa, tampil di Beranda ("Hari ini libur: …") dan di Rekap.
- Rekap & Beranda menampilkan jumlah **Libur** terpisah dari Izin/Sakit.

### Tiket gangguan (maintenance)
Alur: **komplain pelanggan → tiket → teknisi ambil → kerjakan → buat laporan → tiket selesai**.
1. Siapa pun (CS/admin/teknisi) membuat tiket: menu **Tiket** → tombol **+** → prioritas (Darurat/Tinggi/Sedang/Rendah), kategori, data pelanggan, keluhan, lokasi GPS, teknisi (opsional).
2. Setelah dibuat, muncul **Share WA**: kirim ke grup teknisi (pilih grup), ke teknisi yang ditugaskan, ke Admin/NOC, atau **Kabari Pelanggan** (pesan sopan berisi nomor tiket & status).
3. Teknisi melihat tiket di menu **Tiket** (badge merah = jumlah tiket aktif) → **Ambil Tiket** → status jadi *Dikerjakan*.
4. Selesai di lapangan → **Buat Laporan** → form Laporan Maintenance terisi otomatis dari tiket (tinggal isi tindakan + foto bukti). Saat laporan disimpan berstatus *Selesai*, tiket otomatis **Selesai** dan terhubung ke ID laporan.
5. Status bisa diubah manual (Open, Dikerjakan, Pending, Selesai, Batal) oleh admin, pelapor, atau teknisi yang menangani.

### Selfie absen
- Saat Absen Masuk/Pulang, kamera depan terbuka otomatis. Tombol kirim aktif setelah selfie diambil.
- Foto diberi watermark (nama, jenis absen, tanggal, jam WIB, koordinat GPS) lalu dikompres (±50–100 KB).
- Foto tersimpan di Google Drive: `Selfie Presensi Bara Net / yyyy-MM /`, link-nya di kolom **Foto Masuk** & **Foto Pulang** sheet Absensi.
- Foto tampil sebagai thumbnail di Beranda & Rekap (klik untuk melihat ukuran penuh).
- Jika kamera diblokir, aplikasi menawarkan tombol **Buka Kamera** (kamera bawaan HP).
- Matikan kewajiban selfie: sheet Pengaturan → **Wajib Selfie** = `Tidak`.

### Foto bukti laporan (Pemasangan & Maintenance)
- Di form laporan ada bagian **Foto Bukti**: tombol **Kamera** (kamera belakang) dan **Galeri** (bisa pilih beberapa sekaligus). Maks **6 foto** per laporan.
- Setiap foto otomatis diperkecil (maks 1280 px, ±50–200 KB) dan diberi watermark: jenis laporan, ID laporan, nama pelanggan, tanggal & jam WIB, nama teknisi, koordinat GPS.
- Foto tersimpan di Google Drive: `Foto Laporan Bara Net / yyyy-MM /`, link-nya di kolom **Foto Bukti** sheet Laporan (satu link per baris).
- Saat membuka laporan lama, foto bisa dihapus (tombol ×) atau ditambah.
- Minimal 1 foto wajib; matikan di sheet Pengaturan → **Wajib Foto Laporan** = `Tidak`.

### Kirim laporan ke WhatsApp
- Setelah laporan disimpan, otomatis muncul pilihan **Kirim ke WhatsApp**. Laporan lama juga bisa dikirim: buka laporan → tombol hijau **Kirim Laporan ke WhatsApp**.
- Isi pesan otomatis tersusun rapi (format tebal WhatsApp): ID, tanggal, status, data pelanggan, data teknis (ODP/SN/redaman), keluhan/detail, tindakan, material, link Google Maps, link foto bukti, nama teknisi.
- Tujuan pengiriman:
  - **Pilih Kontak / Grup WhatsApp** — pilih sendiri chat atau grup tujuan.
  - **Kirim ke Admin/NOC** — muncul bila nomor diisi di sheet Pengaturan → **WhatsApp Laporan** (format `628xxxx`).
  - **Kirim ke Pelanggan** — memakai No HP pelanggan di laporan (otomatis diubah ke format 62).
  - **Kirim + Foto** — (Android/Chrome) membagikan file foto asli bersama teks; pilih WhatsApp di menu berbagi.
  - **Salin Teks Laporan** — untuk ditempel manual.

Hapus/ganti 3 karyawan contoh sebelum dipakai. Daftar nama di halaman login diperbarui otomatis
(maks. 60 detik) setelah sheet Karyawan diedit; menu **Bara Net → Segarkan daftar nama login**
di spreadsheet untuk memperbarui seketika.

### Mengatasi masalah

| Gejala | Solusi |
|---|---|
| Kotak merah "Server membalas halaman HTML" | Akses penerapan belum **Siapa saja**, atau URL bukan yang `/exec` |
| "Tidak dapat terhubung ke server" | Cek internet & URL di `config.js` |
| Perubahan kode tidak berlaku | Kelola penerapan → Edit → **Versi baru** |
| "Sheet Karyawan belum ada" | Jalankan fungsi `setup` di Apps Script |
| Menu Tiket error "Sheet Tiket belum ada" | Jalankan ulang fungsi `setup` lalu buat **Versi baru** |
| "Izin kamera ditolak" | Chrome: ikon gembok di address bar → Izin situs → Kamera: Izinkan |
| Foto gagal tersimpan / error Drive | Jalankan ulang fungsi `setup` di Apps Script, izinkan akses Google Drive, lalu buat **Versi baru** |
| Thumbnail foto berupa ikon 📷 | Akun Google Workspace membatasi berbagi link; foto tetap tersimpan & bisa dibuka dari spreadsheet |
| Tampilan jadi gelap di HP Samsung | Samsung Internet → menu → matikan *Mode gelap* untuk situs, atau buka dengan Chrome |
| Jam salah | Pastikan `appsscript.json` berisi `"timeZone": "Asia/Jakarta"` |
