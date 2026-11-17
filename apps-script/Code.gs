/**
 * =====================================================================
 *  PRESENSI BARA NET  —  API (Google Apps Script + Google Spreadsheet)
 * =====================================================================
 *  Frontend di-hosting di GitHub Pages, file ini hanya berfungsi sebagai
 *  API JSON yang membaca/menulis ke spreadsheet.
 *  Deploy: Terapkan > Aplikasi web > Jalankan sebagai: Saya > Akses: Siapa saja
 *  Sheet yang dipakai (dibuat otomatis oleh fungsi setup()):
 *   - Karyawan    : data lengkap karyawan + role (Admin / Karyawan)
 *   - Absensi     : 1 baris = 1 karyawan per hari (masuk, pulang, izin, sakit)
 *   - Laporan     : laporan Pemasangan Baru & Maintenance pelanggan
 *   - Pengaturan  : jam kerja, toleransi, hari kerja, format password, dll
 *
 *  Login  : pilih Nama Karyawan + password = tanggal lahir format DDMMYY (contoh 200102)
 * =====================================================================
 */

const APP = {
  TZ: 'Asia/Jakarta',
  SESSION_SEC: 21600, // 6 jam
  MAX_LOGIN_FAIL: 5,
  LOCK_MIN: 15
};

const HEADERS = {
  Karyawan: ['ID Karyawan', 'Nama Lengkap', 'Tanggal Lahir', 'Jenis Kelamin', 'Jabatan', 'Divisi',
    'No HP', 'Email', 'Alamat', 'Tanggal Bergabung', 'Status', 'Role'],
  Absensi: ['Tanggal', 'ID Karyawan', 'Nama', 'Jabatan', 'Status', 'Jam Masuk', 'Lokasi Masuk',
    'Jam Pulang', 'Lokasi Pulang', 'Durasi Kerja', 'Keterangan', 'Diperbarui', 'Foto Masuk', 'Foto Pulang'],
  Laporan: ['ID Laporan', 'Tanggal', 'Jenis', 'Kategori', 'ID Pelanggan', 'Nama Pelanggan', 'No HP Pelanggan',
    'Alamat', 'Paket/Layanan', 'ODP', 'SN Perangkat', 'Redaman (dBm)', 'Detail Pekerjaan / Keluhan',
    'Tindakan / Hasil', 'Material Digunakan', 'Status', 'ID Teknisi', 'Nama Teknisi', 'Koordinat',
    'Dibuat', 'Diperbarui', 'Foto Bukti', 'ID Tiket'],
  Tiket: ['ID Tiket', 'Tanggal', 'Jam', 'Prioritas', 'Status', 'Kategori', 'ID Pelanggan', 'Nama Pelanggan',
    'No HP Pelanggan', 'Alamat', 'Paket/Layanan', 'Keluhan', 'Koordinat', 'ID Pelapor', 'Nama Pelapor',
    'ID Teknisi', 'Nama Teknisi', 'Catatan Teknisi', 'ID Laporan', 'Dibuat', 'Diperbarui', 'Selesai'],
  'Hari Libur': ['Tanggal', 'Keterangan'],
  Pengaturan: ['Pengaturan', 'Nilai', 'Keterangan']
};

const DEFAULT_SETTINGS = [
  ['Nama Perusahaan', 'Bara Net', 'Ditampilkan di aplikasi'],
  ['Jam Masuk', '08:00', 'Format HH:mm'],
  ['Jam Pulang', '17:00', 'Format HH:mm'],
  ['Toleransi Terlambat (menit)', '15', 'Lewat dari jam masuk + toleransi = Terlambat'],
  ['Hari Kerja', '1,2,3,4,5,6', '1=Senin, 2=Selasa, ... 6=Sabtu, 7=Minggu'],
  ['Format Password', 'ddMMyy', 'Password = tanggal lahir. ddMMyy -> 200102'],
  ['Wajib Lokasi GPS', 'Tidak', 'Ya / Tidak'],
  ['Wajib Foto Laporan', 'Ya', 'Ya / Tidak. Minimal 1 foto bukti untuk laporan Pemasangan & Maintenance'],
  ['WhatsApp Laporan', '', 'Nomor WA admin/NOC tujuan laporan, format 628xxxx (kosongkan bila tidak ada)'],
  ['Wajib Selfie', 'Ya', 'Ya / Tidak. Foto disimpan di Google Drive folder "Selfie Presensi Bara Net"'],
  ['Mulai Pencatatan', '', 'Format yyyy-MM-dd. Alpa hanya dihitung mulai tanggal ini']
];

const JENIS_LAPORAN = ['Pemasangan Baru', 'Maintenance'];
const STATUS_LAPORAN = ['Proses', 'Pending', 'Selesai'];
const KATEGORI_GANGGUAN = ['LOS / Kabel Putus', 'Internet Lambat', 'Tidak Bisa Konek', 'Ganti Perangkat',
  'Relokasi', 'Upgrade/Downgrade Paket', 'Lainnya'];
const STATUS_TIKET = ['Open', 'Dikerjakan', 'Pending', 'Selesai', 'Batal'];
const PRIORITAS_TIKET = ['Darurat', 'Tinggi', 'Sedang', 'Rendah'];
const STATUS_ABSEN = ['Hadir', 'Terlambat', 'Izin', 'Sakit', 'Libur', 'Cuti', 'Alpa'];
const HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'];
const BULAN = ['Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni', 'Juli', 'Agustus', 'September',
  'Oktober', 'November', 'Desember'];

/* ============================ API ============================ */

const API_FN = ['ping', 'getLoginList', 'login', 'logout', 'getSession', 'getHome', 'absen', 'ajukanIzin',
  'getTiket', 'saveTiket',
  'getRekap', 'getLaporan', 'saveLaporan', 'getTim'];

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
function run_(fnName, args) {
  try {
    if (API_FN.indexOf(fnName) < 0) throw new Error('Fungsi tidak dikenal: ' + fnName);
    return { ok: true, data: globalThis[fnName].apply(null, args || []) };
  } catch (err) {
    return { ok: false, error: String(err && err.message || err) };
  }
}

/** POST body (text/plain): {"fn":"login","args":["BN001","200102"]} */
function doPost(e) {
  let req = {};
  try { req = JSON.parse((e && e.postData && e.postData.contents) || '{}'); }
  catch (err) { return json_({ ok: false, error: 'Format request tidak valid.' }); }
  return json_(run_(req.fn, req.args));
}

/** GET untuk tes cepat di browser: .../exec  atau  .../exec?fn=getLoginList */
function doGet(e) {
  const fn = e && e.parameter && e.parameter.fn;
  if (!fn) return json_({ ok: true, data: { app: 'Presensi Bara Net API', status: 'aktif', waktu: fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss') } });
  if (['ping', 'getLoginList'].indexOf(fn) < 0) return json_({ ok: false, error: 'Gunakan POST untuk fungsi ini.' });
  return json_(run_(fn, []));
}

function ping() { return { pong: true, waktu: fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss') }; }

function onOpen() {
  SpreadsheetApp.getUi().createMenu('Bara Net')
    .addItem('Setup / Perbaiki Sheet', 'setup')
    .addItem('Segarkan daftar nama login', 'clearCache')
    .addToUi();
}
function onEdit(e) {
  // daftar nama di halaman login langsung diperbarui saat sheet Karyawan diedit
  try { if (e && e.range && e.range.getSheet().getName() === 'Karyawan') CacheService.getScriptCache().remove('LOGIN_LIST'); } catch (err) {}
}
function clearCache() { CacheService.getScriptCache().remove('LOGIN_LIST'); return 'Cache dibersihkan.'; }

/* ============================ SETUP ============================ */

function setup() {
  const ss = ss_();
  ss.setSpreadsheetTimeZone(APP.TZ);

  Object.keys(HEADERS).forEach(function (name) {
    const sh = ss.getSheetByName(name) || ss.insertSheet(name);
    const h = HEADERS[name];
    if (sh.getLastRow() === 0) sh.getRange(1, 1, 1, h.length).setValues([h]);
    else ensureHeaders_(sh, h); // tambah kolom baru bila sheet dari versi lama
    sh.getRange(1, 1, 1, sh.getLastColumn())
      .setFontWeight('bold').setBackground('#0E1A2B').setFontColor('#FFFFFF');
    sh.setFrozenRows(1);
  });

  const kar = ss.getSheetByName('Karyawan');
  const abs = ss.getSheetByName('Absensi');
  const lap = ss.getSheetByName('Laporan');
  const set = ss.getSheetByName('Pengaturan');

  // Format kolom
  kar.getRange('A:A').setNumberFormat('@');
  kar.getRange('G:G').setNumberFormat('@');
  kar.getRange('C2:C').setNumberFormat('dd/MM/yyyy');
  kar.getRange('J2:J').setNumberFormat('dd/MM/yyyy');
  abs.getRange('A:N').setNumberFormat('@');
  lap.getRange('A:W').setNumberFormat('@');
  set.getRange('A:C').setNumberFormat('@');

  // Validasi data (dropdown) supaya rapi saat diedit di spreadsheet
  const list = function (arr) { return SpreadsheetApp.newDataValidation().requireValueInList(arr, true).build(); };
  kar.getRange('D2:D').setDataValidation(list(['Laki-laki', 'Perempuan']));
  kar.getRange('K2:K').setDataValidation(list(['Aktif', 'Nonaktif']));
  kar.getRange('L2:L').setDataValidation(list(['Admin', 'Karyawan']));
  abs.getRange('E2:E').setDataValidation(list(STATUS_ABSEN));
  const tkt = ss.getSheetByName('Tiket');
  tkt.getRange('A:V').setNumberFormat('@');
  tkt.getRange('D2:D').setDataValidation(list(PRIORITAS_TIKET));
  tkt.getRange('E2:E').setDataValidation(list(STATUS_TIKET));
  tkt.getRange('F2:F').setDataValidation(list(KATEGORI_GANGGUAN));
  const hl = ss.getSheetByName('Hari Libur');
  hl.getRange('A2:A').setNumberFormat('dd/MM/yyyy');
  hl.setColumnWidth(1, 130); hl.setColumnWidth(2, 320);
  if (hl.getLastRow() < 2) {
    hl.getRange(2, 1, 2, 2).setValues([
      [new Date(2026, 11, 25), 'Hari Raya Natal (contoh, sesuaikan)'],
      [new Date(2027, 0, 1), 'Tahun Baru Masehi (contoh, sesuaikan)']
    ]);
  }
  lap.getRange('C2:C').setDataValidation(list(JENIS_LAPORAN));
  lap.getRange('P2:P').setDataValidation(list(STATUS_LAPORAN));

  // Pengaturan default
  if (set.getLastRow() < 2) {
    const rows = DEFAULT_SETTINGS.map(function (r) { return r.slice(); });
    rows[rows.length - 1][1] = today_();
    set.getRange(2, 1, rows.length, 3).setValues(rows);
  }
  else {
    // tambahkan baris pengaturan baru yang belum ada (upgrade dari versi lama)
    const ada = set.getRange(2, 1, set.getLastRow() - 1, 1).getValues().map(function (r) { return str_(r[0]); });
    DEFAULT_SETTINGS.forEach(function (r) {
      if (ada.indexOf(r[0]) < 0) set.getRange(set.getLastRow() + 1, 1, 1, 3).setValues([[r[0], r[0] === 'Mulai Pencatatan' ? today_() : r[1], r[2]]]);
    });
  }
  set.setColumnWidth(1, 220); set.setColumnWidth(2, 140); set.setColumnWidth(3, 360);

  // Contoh karyawan
  if (kar.getLastRow() < 2) {
    kar.getRange(2, 1, 3, 12).setValues([
      ['BN001', 'Admin Bara Net', new Date(2002, 0, 20), 'Laki-laki', 'Manager Operasional', 'Manajemen',
        '081200000001', 'admin@baranet.id', 'Kantor Bara Net', new Date(2022, 0, 3), 'Aktif', 'Admin'],
      ['BN002', 'Budi Santoso', new Date(1995, 7, 15), 'Laki-laki', 'Teknisi Lapangan', 'Teknis',
        '081200000002', 'budi@baranet.id', 'Jl. Melati No. 5', new Date(2023, 2, 1), 'Aktif', 'Karyawan'],
      ['BN003', 'Siti Rahma', new Date(1998, 10, 2), 'Perempuan', 'Customer Service', 'Layanan',
        '081200000003', 'siti@baranet.id', 'Jl. Kenanga No. 12', new Date(2024, 5, 10), 'Aktif', 'Karyawan']
    ]);
  }
  kar.autoResizeColumns(1, 12);

  // Hapus sheet kosong bawaan
  ['Sheet1', 'Sheet', 'Lembar1', 'Lembar 1'].forEach(function (n) {
    const s = ss.getSheetByName(n);
    if (s && s.getLastRow() === 0 && ss.getSheets().length > 1) ss.deleteSheet(s);
  });

  CacheService.getScriptCache().remove('LOGIN_LIST');
  selfieFolder_(); // membuat folder Drive + meminta izin akses Drive
  laporanFolder_();
  return 'Setup selesai. Sheet Karyawan, Absensi, Laporan, dan Pengaturan siap dipakai.';
}

/* ============================ HELPERS ============================ */

let SS_MEMO_ = null;
function ss_() {
  if (SS_MEMO_) return SS_MEMO_;
  const s = SS_MEMO_ = SpreadsheetApp.getActiveSpreadsheet();
  if (!s) throw new Error('Script harus dibuat dari spreadsheet (menu Ekstensi > Apps Script).');
  return s;
}
const SHEET_MEMO_ = {};
function sheet_(name) {
  if (SHEET_MEMO_[name]) return SHEET_MEMO_[name];
  const sh = ss_().getSheetByName(name);
  if (sh) SHEET_MEMO_[name] = sh;
  if (!sh) throw new Error('Sheet "' + name + '" belum ada. Jalankan fungsi setup() terlebih dahulu.');
  return sh;
}
function fmt_(d, p) { return Utilities.formatDate(d, APP.TZ, p); }
function today_() { return fmt_(new Date(), 'yyyy-MM-dd'); }
function str_(v) { return v === null || v === undefined ? '' : String(v).trim(); }
function safe_(v) {
  const s = str_(v).slice(0, 1000);
  return /^[=]/.test(s) ? "'" + s : s; // cegah formula injection
}
function parseDate_(v) {
  if (v instanceof Date && !isNaN(v)) return v;
  const s = str_(v); if (!s) return null;
  let m = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (m) return new Date(+m[1], +m[2] - 1, +m[3]);
  m = s.match(/^(\d{1,2})[\/\-.](\d{1,2})[\/\-.](\d{2,4})$/);
  if (m) { let y = +m[3]; if (y < 100) y += (y > 40 ? 1900 : 2000); return new Date(y, +m[2] - 1, +m[1]); }
  return null;
}
function cellDate_(v) {
  const d = parseDate_(v);
  return d ? fmt_(d, 'yyyy-MM-dd') : str_(v);
}
function cellTime_(v) { return v instanceof Date ? fmt_(v, 'HH:mm:ss') : str_(v); }
function cellStamp_(v) { return v instanceof Date ? fmt_(v, 'yyyy-MM-dd HH:mm:ss') : str_(v); }
function normWa_(v) {
  let n = str_(v).replace(/[^\d]/g, '');
  if (!n) return '';
  if (n.indexOf('0') === 0) n = '62' + n.slice(1);
  else if (n.indexOf('8') === 0) n = '62' + n;
  return n.length >= 10 ? n : '';
}
function toMin_(t) {
  const m = str_(t).match(/(\d{1,2})[:.](\d{2})/);
  return m ? (+m[1]) * 60 + (+m[2]) : 0;
}
function addDays_(ymd, n) {
  const d = parseDate_(ymd);
  return fmt_(new Date(d.getFullYear(), d.getMonth(), d.getDate() + n), 'yyyy-MM-dd');
}
function labelTanggal_(ymd) {
  const d = parseDate_(ymd);
  return HARI[d.getDay()] + ', ' + d.getDate() + ' ' + BULAN[d.getMonth()] + ' ' + d.getFullYear();
}
function labelPendek_(ymd) {
  const d = parseDate_(ymd);
  return d.getDate() + ' ' + BULAN[d.getMonth()].slice(0, 3) + ' ' + d.getFullYear();
}

function ensureHeaders_(sh, want) {
  const have = headers_(sh);
  const miss = want.filter(function (k) { return have.indexOf(k) < 0; });
  if (!miss.length) return;
  const c = have.length + 1;
  sh.getRange(1, c, 1, miss.length).setValues([miss])
    .setFontWeight('bold').setBackground('#0E1A2B').setFontColor('#FFFFFF');
}

/* ---------- Foto (Google Drive): selfie absen & bukti laporan ---------- */
const MAX_FOTO_LAP = 6;
function driveFolder_(propKey, name) {
  const props = PropertiesService.getScriptProperties();
  const id = props.getProperty(propKey);
  if (id) { try { const f = DriveApp.getFolderById(id); if (!f.isTrashed()) return f; } catch (e) { /* buat ulang */ } }
  const f = DriveApp.createFolder(name);
  props.setProperty(propKey, f.getId());
  return f;
}
function selfieFolder_() { return driveFolder_('SELFIE_FOLDER', 'Selfie Presensi Bara Net'); }
function laporanFolder_() { return driveFolder_('LAPORAN_FOLDER', 'Foto Laporan Bara Net'); }
function subFolder_(root, name) {
  const it = root.getFoldersByName(name);
  return it.hasNext() ? it.next() : root.createFolder(name);
}
function saveImage_(dataUrl, folder, baseName) {
  const m = String(dataUrl || '').match(/^data:image\/(jpeg|jpg|png|webp);base64,(.+)$/);
  if (!m) throw new Error('Foto tidak valid. Silakan ambil ulang foto.');
  const bytes = Utilities.base64Decode(m[2]);
  if (bytes.length < 3000) throw new Error('Foto terlalu kecil/kosong. Silakan ambil ulang foto.');
  if (bytes.length > 4 * 1024 * 1024) throw new Error('Ukuran foto terlalu besar (maks 4 MB).');
  const ext = m[1] === 'png' ? 'png' : (m[1] === 'webp' ? 'webp' : 'jpg');
  const blob = Utilities.newBlob(bytes, 'image/' + (ext === 'jpg' ? 'jpeg' : ext), baseName.replace(/[^\w.\-]+/g, '-') + '.' + ext);
  const file = folder.createFile(blob);
  try { file.setSharing(DriveApp.Access.ANYONE_WITH_LINK, DriveApp.Permission.VIEW); } catch (e) { /* kebijakan domain */ }
  return 'https://drive.google.com/file/d/' + file.getId() + '/view';
}
function saveSelfie_(dataUrl, emp, jenis, now) {
  const folder = subFolder_(selfieFolder_(), fmt_(now, 'yyyy-MM'));
  return saveImage_(dataUrl, folder, fmt_(now, 'yyyy-MM-dd_HHmmss') + '_' + emp.id + '_' + jenis + '_' + emp.nama);
}

function headers_(sh) {
  return sh.getRange(1, 1, 1, sh.getLastColumn()).getValues()[0].map(str_);
}
const TABLE_MEMO_ = {};  // cache baca sheet selama satu eksekusi (dibersihkan saat menulis)
function readTable_(name) {
  if (!TABLE_MEMO_[name]) TABLE_MEMO_[name] = readTableRaw_(name);
  return TABLE_MEMO_[name].map(function (o) { return Object.assign({}, o); });
}
function readTableRaw_(name) {
  const sh = sheet_(name);
  const values = sh.getDataRange().getValues();
  const h = (values.shift() || []).map(str_);
  return values.map(function (r, i) {
    const o = { _row: i + 2 };
    h.forEach(function (k, j) { if (k) o[k] = r[j]; });
    return o;
  }).filter(function (o) { return h.some(function (k) { return k && str_(o[k]) !== ''; }); });
}
function appendObj_(name, obj) {
  delete TABLE_MEMO_[name];
  const sh = sheet_(name);
  const h = headers_(sh);
  const row = h.map(function (k) { return obj[k] !== undefined ? obj[k] : ''; });
  const r = sh.getLastRow() + 1;
  sh.getRange(r, 1, 1, h.length).setValues([row]);
  return r;
}
function updateObj_(name, rowNum, obj) {
  delete TABLE_MEMO_[name];
  const sh = sheet_(name);
  const h = headers_(sh);
  const cur = sh.getRange(rowNum, 1, 1, h.length).getValues()[0];
  h.forEach(function (k, j) { if (obj[k] !== undefined) cur[j] = obj[k]; });
  sh.getRange(rowNum, 1, 1, h.length).setValues([cur]);
}

let SETTINGS_MEMO_ = null;
function settings_() {
  if (!SETTINGS_MEMO_) SETTINGS_MEMO_ = settingsRaw_();
  return JSON.parse(JSON.stringify(SETTINGS_MEMO_));
}
function settingsRaw_() {
  const raw = {};
  DEFAULT_SETTINGS.forEach(function (r) { raw[r[0]] = r[1]; });
  try {
    sheet_('Pengaturan').getDataRange().getValues().slice(1).forEach(function (r) {
      const k = str_(r[0]);
      if (k) raw[k] = r[1] instanceof Date ? fmt_(r[1], /mulai/i.test(k) ? 'yyyy-MM-dd' : 'HH:mm') : str_(r[1]);
    });
  } catch (e) { /* pakai default */ }
  return {
    company: raw['Nama Perusahaan'] || 'Bara Net',
    jamMasuk: raw['Jam Masuk'] || '08:00',
    jamPulang: raw['Jam Pulang'] || '17:00',
    toleransi: parseInt(raw['Toleransi Terlambat (menit)'], 10) || 0,
    hariKerja: str_(raw['Hari Kerja']).split(/[,\s]+/).map(Number).filter(function (n) { return n >= 1 && n <= 7; }),
    pwFormat: raw['Format Password'] || 'ddMMyy',
    wajibGps: /^(ya|yes|true|1|wajib)$/i.test(str_(raw['Wajib Lokasi GPS'])),
    wajibSelfie: !/^(tidak|no|false|0)$/i.test(str_(raw['Wajib Selfie'] || 'Ya')),
    waLaporan: normWa_(raw['WhatsApp Laporan']),
    wajibFotoLap: !/^(tidak|no|false|0)$/i.test(str_(raw['Wajib Foto Laporan'] || 'Ya')),
    mulai: raw['Mulai Pencatatan'] instanceof Date ? fmt_(raw['Mulai Pencatatan'], 'yyyy-MM-dd') : cellDate_(raw['Mulai Pencatatan'])
  };
}

/* ============================ KARYAWAN & SESI ============================ */

function empObj_(r) {
  return {
    id: str_(r['ID Karyawan']) || str_(r['Nama Lengkap'] || r['Nama']),
    nama: str_(r['Nama Lengkap'] || r['Nama']),
    tglLahir: r['Tanggal Lahir'] ? cellDate_(r['Tanggal Lahir']) : '',
    jk: str_(r['Jenis Kelamin']),
    jabatan: str_(r['Jabatan']),
    divisi: str_(r['Divisi']),
    hp: str_(r['No HP']),
    email: str_(r['Email']),
    alamat: str_(r['Alamat']),
    tglBergabung: r['Tanggal Bergabung'] ? cellDate_(r['Tanggal Bergabung']) : '',
    status: str_(r['Status']) || 'Aktif',
    role: /admin/i.test(str_(r['Role'])) ? 'Admin' : 'Karyawan'
  };
}
let EMP_MEMO_ = null; // cache selama satu eksekusi
function employees_() {
  if (!EMP_MEMO_) EMP_MEMO_ = readTable_('Karyawan').map(empObj_).filter(function (e) { return e.id; });
  return EMP_MEMO_.map(function (e) { return Object.assign({}, e); });
}
function isActive_(e) { return !/non|keluar|resign/i.test(e.status); }
function findEmp_(id) {
  id = str_(id).toUpperCase();
  return employees_().find(function (e) { return e.id.toUpperCase() === id; });
}
function sameId_(a, b) { return str_(a).toUpperCase() === str_(b).toUpperCase(); }

/** Daftar nama karyawan aktif untuk dropdown di halaman login (tanpa data sensitif). */
function getLoginList() {
  const cache = CacheService.getScriptCache();
  const hit = cache.get('LOGIN_LIST');
  if (hit) return JSON.parse(hit);
  const res = buildLoginList_();
  if (!res.error) cache.put('LOGIN_LIST', JSON.stringify(res), 60); // segar tiap 60 detik
  return res;
}
function buildLoginList_() {
  const s = settings_();
  const sh = ss_().getSheetByName('Karyawan');
  if (!sh) throw new Error('Sheet "Karyawan" belum ada. Buka Apps Script lalu jalankan fungsi setup.');
  const list = employees_().filter(function (e) { return isActive_(e) && e.nama; })
    .map(function (e) { return { id: e.id, nama: e.nama, jabatan: e.jabatan }; })
    .sort(function (a, b) { return a.nama.localeCompare(b.nama); });
  return {
    company: s.company,
    list: list,
    error: list.length ? '' : 'Belum ada karyawan berstatus Aktif di sheet "Karyawan". Isi minimal kolom Nama Lengkap, Tanggal Lahir, dan Status = Aktif.'
  };
}

function login(id, pw) {
  id = str_(id).toUpperCase(); pw = str_(pw);
  if (!id || !pw) throw new Error('Pilih nama dan isi password.');
  const cache = CacheService.getScriptCache();
  const failKey = 'F_' + id;
  const fails = parseInt(cache.get(failKey) || '0', 10);
  if (fails >= APP.MAX_LOGIN_FAIL) throw new Error('Terlalu banyak percobaan salah. Coba lagi ' + APP.LOCK_MIN + ' menit lagi.');

  const e = findEmp_(id);
  const s = settings_();
  const d = e ? parseDate_(e.tglLahir) : null;
  if (!e || !d || fmt_(d, s.pwFormat) !== pw) {
    cache.put(failKey, String(fails + 1), APP.LOCK_MIN * 60);
    if (e && !d) throw new Error('Tanggal lahir Anda belum diisi di database. Hubungi admin.');
    throw new Error('Password salah. Password = tanggal lahir (DDMMYY).');
  }
  if (!isActive_(e)) throw new Error('Akun Anda tidak aktif. Hubungi admin.');
  cache.remove(failKey);
  const token = Utilities.getUuid();
  cache.put('S_' + token, e.id, APP.SESSION_SEC);
  return { token: token, boot: boot_(e) };
}

function logout(token) {
  CacheService.getScriptCache().remove('S_' + token);
  return true;
}

function auth_(token) {
  const cache = CacheService.getScriptCache();
  const id = token ? cache.get('S_' + token) : null;
  if (!id) throw new Error('SESI_HABIS');
  const e = findEmp_(id);
  if (!e || !isActive_(e)) throw new Error('SESI_HABIS');
  cache.put('S_' + token, e.id, APP.SESSION_SEC);
  return e;
}

function boot_(e) {
  const s = settings_();
  return {
    user: e,
    isAdmin: e.role === 'Admin',
    settings: { company: s.company, jamMasuk: s.jamMasuk, jamPulang: s.jamPulang, toleransi: s.toleransi,
      hariKerja: s.hariKerja, wajibGps: s.wajibGps, wajibSelfie: s.wajibSelfie,
      wajibFotoLap: s.wajibFotoLap, maxFotoLap: MAX_FOTO_LAP, waLaporan: s.waLaporan },
    sheetUrl: e.role === 'Admin' ? ss_().getUrl() : '',
    serverNow: Date.now(),
    today: today_(),
    opsi: { jenis: JENIS_LAPORAN, status: STATUS_LAPORAN, kategori: KATEGORI_GANGGUAN, prioritas: PRIORITAS_TIKET, statusTiket: STATUS_TIKET }
  };
}

function getSession(token) { return boot_(auth_(token)); }

/* ============================ ABSENSI ============================ */

function absRec_(r) {
  return {
    row: r._row,
    tanggal: cellDate_(r['Tanggal']),
    id: str_(r['ID Karyawan']),
    nama: str_(r['Nama']),
    jabatan: str_(r['Jabatan']),
    status: str_(r['Status']),
    masuk: cellTime_(r['Jam Masuk']),
    lokMasuk: str_(r['Lokasi Masuk']),
    pulang: cellTime_(r['Jam Pulang']),
    lokPulang: str_(r['Lokasi Pulang']),
    durasi: str_(r['Durasi Kerja']),
    ket: str_(r['Keterangan']),
    fotoMasuk: str_(r['Foto Masuk']),
    fotoPulang: str_(r['Foto Pulang'])
  };
}
function absensi_() { return readTable_('Absensi').map(absRec_); }

function getHome(token) {
  const e = auth_(token);
  const t = today_();
  const rec = absensi_().find(function (x) { return x.tanggal === t && sameId_(x.id, e.id); }) || null;
  const bulan = rekap_(e, 'bulanan', t, e.id);
  const s = settings_();
  const dow = parseDate_(t).getDay() || 7;
  // Grafik jam kerja minggu ini (Senin–Minggu)
  const wr = range_('mingguan', t);
  const mine = absensi_().filter(function (x) { return sameId_(x.id, e.id) && x.tanggal >= wr.start && x.tanggal <= wr.end; });
  const week = [];
  for (let i = 0; i < 7; i++) {
    const tg = addDays_(wr.start, i);
    const r = mine.find(function (x) { return x.tanggal === tg; });
    let m = 0;
    if (r && r.masuk) {
      const end = r.pulang || (tg === t ? fmt_(new Date(), 'HH:mm:ss') : r.masuk);
      m = Math.max(0, toMin_(end) - toMin_(r.masuk));
    }
    week.push({ tanggal: tg, hari: HARI[parseDate_(tg).getDay()].slice(0, 3), menit: m, status: r ? r.status : '', today: tg === t });
  }
  const tk = tiketCount_(e);
  return {
    week: week,
    today: t,
    todayLabel: labelTanggal_(t),
    hariKerja: isWorkday_(t, s.hariKerja),
    liburKantor: holidays_()[t] || '',
    tiket: tk,
    rec: rec,
    bulan: bulan.totals,
    bulanLabel: bulan.label,
    serverNow: Date.now()
  };
}

function absen(token, jenis, lokasi, foto) {
  const e = auth_(token);
  const s = settings_();
  lokasi = safe_(lokasi);
  if (s.wajibGps && !lokasi) throw new Error('Lokasi GPS wajib aktif untuk absen. Izinkan akses lokasi lalu coba lagi.');
  if (s.wajibSelfie && !foto) throw new Error('Selfie wajib diambil sebelum absen.');
  ensureHeaders_(sheet_('Absensi'), HEADERS.Absensi);

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const now = new Date();
    const tgl = fmt_(now, 'yyyy-MM-dd');
    const jam = fmt_(now, 'HH:mm:ss');
    const stamp = fmt_(now, 'yyyy-MM-dd HH:mm:ss');
    const rec = absensi_().find(function (x) { return x.tanggal === tgl && sameId_(x.id, e.id); });

    if (jenis === 'MASUK') {
      if (rec) {
        if (rec.masuk) throw new Error('Anda sudah absen masuk hari ini pukul ' + rec.masuk + '.');
        throw new Error('Hari ini Anda tercatat ' + rec.status + '. Absen masuk tidak bisa dilakukan.');
      }
      const telat = toMin_(jam) - toMin_(s.jamMasuk);
      const late = telat > s.toleransi;
      const urlFoto = foto ? saveSelfie_(foto, e, 'Masuk', now) : '';
      appendObj_('Absensi', {
        'Foto Masuk': urlFoto,
        'Tanggal': tgl, 'ID Karyawan': e.id, 'Nama': e.nama, 'Jabatan': e.jabatan,
        'Status': late ? 'Terlambat' : 'Hadir', 'Jam Masuk': jam, 'Lokasi Masuk': lokasi,
        'Keterangan': late ? 'Terlambat ' + telat + ' menit' : '', 'Diperbarui': stamp
      });
      return { msg: late ? 'Absen masuk tercatat ' + jam.slice(0, 5) + '. Anda terlambat ' + telat + ' menit.'
        : 'Absen masuk tercatat ' + jam.slice(0, 5) + '. Selamat bekerja!', warn: late };
    }

    if (jenis === 'PULANG') {
      if (!rec || !rec.masuk) throw new Error('Anda belum absen masuk hari ini.');
      if (rec.pulang) throw new Error('Anda sudah absen pulang pukul ' + rec.pulang + '.');
      const dur = Math.max(0, toMin_(jam) - toMin_(rec.masuk));
      let ket = rec.ket;
      const early = toMin_(jam) < toMin_(s.jamPulang);
      if (early) ket = (ket ? ket + '; ' : '') + 'Pulang cepat';
      const urlFoto = foto ? saveSelfie_(foto, e, 'Pulang', now) : '';
      updateObj_('Absensi', rec.row, {
        'Foto Pulang': urlFoto,
        'Jam Pulang': jam, 'Lokasi Pulang': lokasi,
        'Durasi Kerja': Math.floor(dur / 60) + ' jam ' + (dur % 60) + ' menit',
        'Keterangan': safe_(ket), 'Diperbarui': stamp
      });
      return { msg: 'Absen pulang tercatat ' + jam.slice(0, 5) + (early ? ' (pulang sebelum jam ' + s.jamPulang + ').' : '. Terima kasih, hati-hati di jalan!'), warn: early };
    }
    throw new Error('Jenis absen tidak dikenal.');
  } finally {
    lock.releaseLock();
  }
}

function ajukanIzin(token, d) {
  const e = auth_(token);
  const s = settings_();
  const jenis = ['Izin', 'Sakit', 'Libur'].indexOf(d && d.jenis) >= 0 ? d.jenis : 'Izin';
  const ket = safe_(d && d.ket) || (jenis === 'Libur' ? 'Libur' : '');
  if (!ket) throw new Error('Keterangan wajib diisi.');
  const mulai = cellDate_(d.mulai || today_());
  const selesai = cellDate_(d.selesai || mulai);
  if (!parseDate_(mulai) || !parseDate_(selesai)) throw new Error('Tanggal tidak valid.');
  if (selesai < mulai) throw new Error('Tanggal selesai tidak boleh sebelum tanggal mulai.');
  if (mulai < addDays_(today_(), -7)) throw new Error('Pengajuan mundur maksimal 7 hari ke belakang.');
  const days = [];
  for (let t = mulai; t <= selesai; t = addDays_(t, 1)) {
    if (isWorkday_(t, s.hariKerja)) days.push(t);
    if (days.length > 31) throw new Error('Maksimal pengajuan 31 hari kerja.');
  }
  if (!days.length) throw new Error('Rentang tanggal tidak berisi hari kerja (sudah hari libur).');

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
    const all = absensi_();
    let ok = 0; const skip = [];
    days.forEach(function (t) {
      const rec = all.find(function (x) { return x.tanggal === t && sameId_(x.id, e.id); });
      if (rec && rec.masuk) { skip.push(labelPendek_(t)); return; }
      const obj = { 'Status': jenis, 'Keterangan': ket, 'Diperbarui': stamp };
      if (rec) updateObj_('Absensi', rec.row, obj);
      else appendObj_('Absensi', Object.assign({ 'Tanggal': t, 'ID Karyawan': e.id, 'Nama': e.nama, 'Jabatan': e.jabatan }, obj));
      ok++;
    });
    let msg = jenis + ' tercatat untuk ' + ok + ' hari kerja.';
    if (skip.length) msg += ' Dilewati (sudah absen masuk): ' + skip.join(', ') + '.';
    return { msg: msg };
  } finally {
    lock.releaseLock();
  }
}

/* ============================ REKAP ============================ */

function range_(mode, ref) {
  ref = str_(ref);
  if (/^\d{4}-\d{2}$/.test(ref)) ref += '-01';
  const d = parseDate_(ref) || parseDate_(today_());
  let st, en, label;
  if (mode === 'mingguan') {
    const dow = (d.getDay() + 6) % 7;
    st = new Date(d.getFullYear(), d.getMonth(), d.getDate() - dow);
    en = new Date(st.getFullYear(), st.getMonth(), st.getDate() + 6);
    label = 'Pekan ' + labelPendek_(fmt_(st, 'yyyy-MM-dd')) + ' – ' + labelPendek_(fmt_(en, 'yyyy-MM-dd'));
  } else if (mode === 'bulanan') {
    st = new Date(d.getFullYear(), d.getMonth(), 1);
    en = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    label = BULAN[d.getMonth()] + ' ' + d.getFullYear();
  } else {
    st = en = d;
    label = labelTanggal_(fmt_(d, 'yyyy-MM-dd'));
  }
  return { start: fmt_(st, 'yyyy-MM-dd'), end: fmt_(en, 'yyyy-MM-dd'), label: label };
}

/** Hari libur kantor/nasional dari sheet "Hari Libur": { 'yyyy-MM-dd': 'Keterangan' } */
let HOLIDAY_MEMO_ = null;
function holidays_() {
  if (HOLIDAY_MEMO_) return HOLIDAY_MEMO_;
  const out = {};
  if (ss_().getSheetByName('Hari Libur')) {
    readTable_('Hari Libur').forEach(function (r) {
      const t = cellDate_(r['Tanggal']);
      if (/^\d{4}-\d{2}-\d{2}$/.test(t)) out[t] = str_(r['Keterangan']) || 'Hari libur';
    });
  }
  return (HOLIDAY_MEMO_ = out);
}
function isWorkday_(t, hk) {
  const dow = parseDate_(t).getDay() || 7;
  return hk.indexOf(dow) >= 0 && !holidays_()[t];
}
function workdays_(start, end, hk) {
  const out = [];
  if (end < start) return out;
  for (let t = start; t <= end; t = addDays_(t, 1)) if (isWorkday_(t, hk)) out.push(t);
  return out;
}

function rekap_(e, mode, ref, filterId) {
  const admin = e.role === 'Admin';
  const s = settings_();
  const r = range_(mode, ref);
  const today = today_();

  // selalu dibatasi ke satu karyawan (filterId); karyawan biasa hanya dirinya sendiri
  const target = admin && filterId ? filterId : e.id;
  let emps = (admin ? employees_().filter(isActive_) : [e]).filter(function (x) { return sameId_(x.id, target); });
  const ids = {};
  emps.forEach(function (x) { ids[x.id.toUpperCase()] = true; });

  const recs = absensi_().filter(function (x) {
    return x.tanggal >= r.start && x.tanggal <= r.end && ids[x.id.toUpperCase()];
  });

  // Alpa dihitung sampai kemarin; hari ini dihitung alpa bila sudah lewat jam pulang
  const nowMin = toMin_(fmt_(new Date(), 'HH:mm'));
  let lastDay = r.end < today ? r.end : (nowMin >= toMin_(s.jamPulang) ? today : addDays_(today, -1));
  if (lastDay > r.end) lastDay = r.end;
  const wd = workdays_(r.start, lastDay, s.hariKerja);

  const lapAll = readTable_('Laporan').map(lapObj_).filter(function (l) {
    return l.tanggal >= r.start && l.tanggal <= r.end && ids[l.teknisiId.toUpperCase()];
  });

  const summary = emps.map(function (emp) {
    const mine = recs.filter(function (x) { return sameId_(x.id, emp.id); });
    const tanggalAda = {};
    const o = { id: emp.id, nama: emp.nama, jabatan: emp.jabatan, hadir: 0, terlambat: 0, izin: 0, sakit: 0, libur: 0, alpa: 0, menit: 0 };
    mine.forEach(function (x) {
      tanggalAda[x.tanggal] = true;
      if (x.masuk) {
        o.hadir++;
        if (/terlambat/i.test(x.status)) o.terlambat++;
        if (x.pulang) o.menit += Math.max(0, toMin_(x.pulang) - toMin_(x.masuk));
      } else if (/sakit/i.test(x.status)) o.sakit++;
      else if (/libur/i.test(x.status)) o.libur++;
      else if (/izin|cuti/i.test(x.status)) o.izin++;
      else if (/alpa/i.test(x.status)) o.alpa++;
    });
    const joined = [emp.tglBergabung || '', s.mulai || ''].sort().pop() || '0000-00-00';
    o.alpa += wd.filter(function (t) { return !tanggalAda[t] && t >= joined; }).length;
    const lapMine = lapAll.filter(function (l) { return sameId_(l.teknisiId, emp.id); });
    o.pemasangan = lapMine.filter(function (l) { return l.jenis === 'Pemasangan Baru'; }).length;
    o.maintenance = lapMine.filter(function (l) { return l.jenis === 'Maintenance'; }).length;
    return o;
  });

  const totals = { hadir: 0, terlambat: 0, izin: 0, sakit: 0, libur: 0, alpa: 0, menit: 0, pemasangan: 0, maintenance: 0 };
  summary.forEach(function (o) { Object.keys(totals).forEach(function (k) { totals[k] += o[k] || 0; }); });
  totals.lapSelesai = lapAll.filter(function (l) { return l.status === 'Selesai'; }).length;
  totals.lapProses = lapAll.length - totals.lapSelesai;

  recs.sort(function (a, b) { return a.tanggal < b.tanggal ? 1 : a.tanggal > b.tanggal ? -1 : a.nama.localeCompare(b.nama); });

  return {
    mode: mode, label: r.label, start: r.start, end: r.end,
    hariKerja: wd.length,
    liburKantor: Object.keys(holidays_()).filter(function (t) { return t >= r.start && t <= r.end; }).sort()
      .map(function (t) { return { tanggal: t, tglLabel: labelPendek_(t), ket: holidays_()[t] }; }),
    records: recs.map(function (x) { const y = Object.assign({}, x); delete y.row; y.tglLabel = labelPendek_(x.tanggal); y.hari = HARI[parseDate_(x.tanggal).getDay()]; return y; }),
    summary: summary,
    totals: totals,
    karyawan: admin ? employees_().filter(isActive_).map(function (x) { return { id: x.id, nama: x.nama }; }) : []
  };
}

/** Rekap selalu untuk SATU karyawan: karyawan = dirinya sendiri; admin = karyawan yang dipilih (default dirinya). */
function getRekap(token, mode, ref, filterId) {
  const e = auth_(token);
  const target = (e.role === 'Admin' && str_(filterId)) ? str_(filterId) : e.id;
  const res = rekap_(e, mode, ref, target);
  if (!res.summary.length) throw new Error('Karyawan tidak ditemukan atau tidak aktif.');
  res.target = res.summary[0];
  return res;
}

/* ============================ LAPORAN PELANGGAN ============================ */

function lapObj_(r) {
  return {
    row: r._row,
    id: str_(r['ID Laporan']),
    tanggal: cellDate_(r['Tanggal']),
    jenis: str_(r['Jenis']),
    kategori: str_(r['Kategori']),
    idPel: str_(r['ID Pelanggan']),
    namaPel: str_(r['Nama Pelanggan']),
    hpPel: str_(r['No HP Pelanggan']),
    alamat: str_(r['Alamat']),
    paket: str_(r['Paket/Layanan']),
    odp: str_(r['ODP']),
    sn: str_(r['SN Perangkat']),
    redaman: str_(r['Redaman (dBm)']),
    detail: str_(r['Detail Pekerjaan / Keluhan']),
    tindakan: str_(r['Tindakan / Hasil']),
    material: str_(r['Material Digunakan']),
    status: str_(r['Status']) || 'Proses',
    teknisiId: str_(r['ID Teknisi']),
    teknisi: str_(r['Nama Teknisi']),
    koordinat: str_(r['Koordinat']),
    dibuat: cellStamp_(r['Dibuat']),
    diperbarui: cellStamp_(r['Diperbarui']),
    tiketId: str_(r['ID Tiket']),
    foto: str_(r['Foto Bukti']).split(/[\s,]+/).filter(function (u) { return /^https?:\/\//.test(u); })
  };
}

function getLaporan(token, f) {
  const e = auth_(token);
  f = f || {};
  const admin = e.role === 'Admin';
  const q = str_(f.q).toLowerCase();
  let list = readTable_('Laporan').map(lapObj_).filter(function (l) {
    if (!admin && !sameId_(l.teknisiId, e.id)) return false;
    if (f.jenis && l.jenis !== f.jenis) return false;
    if (f.status && l.status !== f.status) return false;
    if (f.bulan && l.tanggal.slice(0, 7) !== f.bulan) return false;
    if (q && [l.id, l.namaPel, l.idPel, l.alamat, l.teknisi, l.detail].join(' ').toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  list.sort(function (a, b) { return (b.tanggal + b.dibuat).localeCompare(a.tanggal + a.dibuat); });
  const count = { total: list.length, pemasangan: 0, maintenance: 0, selesai: 0, proses: 0, pending: 0 };
  list.forEach(function (l) {
    if (l.jenis === 'Pemasangan Baru') count.pemasangan++; else count.maintenance++;
    if (l.status === 'Selesai') count.selesai++; else if (l.status === 'Pending') count.pending++; else count.proses++;
  });
  return { list: list.slice(0, 300).map(function (l) { delete l.row; l.tglLabel = labelPendek_(l.tanggal); return l; }), count: count };
}

function saveLaporan(token, d) {
  const e = auth_(token);
  d = d || {};
  if (JENIS_LAPORAN.indexOf(d.jenis) < 0) throw new Error('Pilih jenis laporan.');
  if (!str_(d.namaPel)) throw new Error('Nama pelanggan wajib diisi.');
  if (!str_(d.alamat)) throw new Error('Alamat pelanggan wajib diisi.');
  if (!str_(d.detail)) throw new Error('Detail pekerjaan / keluhan wajib diisi.');
  const status = STATUS_LAPORAN.indexOf(d.status) >= 0 ? d.status : 'Proses';
  const stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
  const s = settings_();
  const fotoLama = Array.isArray(d.fotoLama) ? d.fotoLama.map(str_) : [];
  const fotoBaru = Array.isArray(d.fotoBaru) ? d.fotoBaru.filter(Boolean) : [];
  if (fotoLama.length + fotoBaru.length > MAX_FOTO_LAP) throw new Error('Maksimal ' + MAX_FOTO_LAP + ' foto per laporan.');
  if (s.wajibFotoLap && fotoLama.length + fotoBaru.length < 1) throw new Error('Foto bukti wajib dilampirkan (minimal 1 foto).');
  ensureHeaders_(sheet_('Laporan'), HEADERS.Laporan);
  const obj = {
    'Tanggal': cellDate_(d.tanggal) || today_(),
    'Jenis': d.jenis,
    'Kategori': d.jenis === 'Maintenance' ? safe_(d.kategori) : '',
    'ID Pelanggan': safe_(d.idPel),
    'Nama Pelanggan': safe_(d.namaPel),
    'No HP Pelanggan': safe_(d.hpPel),
    'Alamat': safe_(d.alamat),
    'Paket/Layanan': safe_(d.paket),
    'ODP': safe_(d.odp),
    'SN Perangkat': safe_(d.sn),
    'Redaman (dBm)': safe_(d.redaman),
    'Detail Pekerjaan / Keluhan': safe_(d.detail),
    'Tindakan / Hasil': safe_(d.tindakan),
    'Material Digunakan': safe_(d.material),
    'Status': status,
    'ID Tiket': safe_(d.tiketId),
    'Koordinat': safe_(d.koordinat),
    'Diperbarui': stamp
  };

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const all = readTable_('Laporan').map(lapObj_);
    if (d.id) {
      const cur = all.find(function (l) { return l.id === d.id; });
      if (!cur) throw new Error('Laporan tidak ditemukan.');
      if (e.role !== 'Admin' && !sameId_(cur.teknisiId, e.id)) throw new Error('Anda tidak berhak mengubah laporan ini.');
      const keep = cur.foto.filter(function (u) { return fotoLama.indexOf(u) >= 0; });
      obj['Foto Bukti'] = keep.concat(saveLapPhotos_(fotoBaru, d.id, obj, keep.length)).join('\n');
      updateObj_('Laporan', cur.row, obj);
      linkTiket_(d.tiketId, d.id, status, d.tindakan, e);
      return { msg: 'Laporan ' + d.id + ' diperbarui.', id: d.id, lap: lapById_(d.id) };
    }
    const prefix = (d.jenis === 'Maintenance' ? 'MTC' : 'PSG') + '-' + fmt_(new Date(), 'yyMMdd') + '-';
    const n = all.filter(function (l) { return l.id.indexOf(prefix) === 0; }).length + 1;
    const id = prefix + ('00' + n).slice(-3);
    obj['Foto Bukti'] = saveLapPhotos_(fotoBaru, id, obj, 0).join('\n');
    appendObj_('Laporan', Object.assign(obj, {
      'ID Laporan': id, 'ID Teknisi': e.id, 'Nama Teknisi': e.nama, 'Dibuat': stamp
    }));
    linkTiket_(d.tiketId, id, status, d.tindakan, e);
    return { msg: 'Laporan ' + id + ' tersimpan.', id: id, lap: lapById_(id) };
  } finally {
    lock.releaseLock();
  }
}

function lapById_(id) {
  const l = readTable_('Laporan').map(lapObj_).find(function (x) { return x.id === id; });
  if (!l) return null;
  delete l.row; l.tglLabel = labelPendek_(l.tanggal);
  return l;
}
function saveLapPhotos_(list, id, obj, startNo) {
  if (!list.length) return [];
  const folder = subFolder_(laporanFolder_(), obj['Tanggal'].slice(0, 7));
  return list.map(function (dataUrl, i) {
    return saveImage_(dataUrl, folder, id + '_' + fmt_(new Date(), 'yyyyMMdd-HHmmss') + '_' + (startNo + i + 1) + '_' + String(obj['Nama Pelanggan']).replace(/^'/, ''));
  });
}

/* ============================ TIKET MAINTENANCE ============================ */

function tktObj_(r) {
  return {
    row: r._row,
    id: str_(r['ID Tiket']),
    tanggal: cellDate_(r['Tanggal']),
    jam: cellTime_(r['Jam']).slice(0, 5),
    prioritas: str_(r['Prioritas']) || 'Sedang',
    status: str_(r['Status']) || 'Open',
    kategori: str_(r['Kategori']),
    idPel: str_(r['ID Pelanggan']),
    namaPel: str_(r['Nama Pelanggan']),
    hpPel: str_(r['No HP Pelanggan']),
    alamat: str_(r['Alamat']),
    paket: str_(r['Paket/Layanan']),
    keluhan: str_(r['Keluhan']),
    koordinat: str_(r['Koordinat']),
    pelaporId: str_(r['ID Pelapor']),
    pelapor: str_(r['Nama Pelapor']),
    teknisiId: str_(r['ID Teknisi']),
    teknisi: str_(r['Nama Teknisi']),
    catatan: str_(r['Catatan Teknisi']),
    laporanId: str_(r['ID Laporan']),
    dibuat: cellStamp_(r['Dibuat']),
    diperbarui: cellStamp_(r['Diperbarui']),
    selesai: cellStamp_(r['Selesai'])
  };
}
function tikets_() {
  if (!ss_().getSheetByName('Tiket')) return [];
  return readTable_('Tiket').map(tktObj_).filter(function (t) { return t.id; });
}
function tiketAktif_(t) { return ['Open', 'Dikerjakan', 'Pending'].indexOf(t.status) >= 0; }
function tiketById_(id) {
  const t = tikets_().find(function (x) { return x.id === id; });
  if (!t) return null;
  delete t.row; t.tglLabel = labelPendek_(t.tanggal);
  return t;
}
function tiketCount_(e) {
  const all = tikets_();
  return {
    open: all.filter(function (t) { return t.status === 'Open'; }).length,
    aktif: all.filter(tiketAktif_).length,
    saya: all.filter(function (t) { return tiketAktif_(t) && sameId_(t.teknisiId, e.id); }).length
  };
}
function canEditTiket_(e, t) {
  return e.role === 'Admin' || sameId_(t.pelaporId, e.id) || sameId_(t.teknisiId, e.id) || !t.teknisiId;
}

/** f = { tampil: 'aktif'|'saya'|'selesai'|'semua', q } — semua karyawan (tim) dapat melihat tiket */
function getTiket(token, f) {
  const e = auth_(token);
  f = f || {};
  const q = str_(f.q).toLowerCase();
  const all = tikets_();
  const prio = function (p) { const i = PRIORITAS_TIKET.indexOf(p); return i < 0 ? 9 : i; };
  let list = all.filter(function (t) {
    if (f.tampil === 'aktif' && !tiketAktif_(t)) return false;
    if (f.tampil === 'saya' && !(sameId_(t.teknisiId, e.id) || sameId_(t.pelaporId, e.id))) return false;
    if (f.tampil === 'selesai' && tiketAktif_(t)) return false;
    if (q && [t.id, t.namaPel, t.idPel, t.alamat, t.keluhan, t.teknisi, t.kategori].join(' ').toLowerCase().indexOf(q) < 0) return false;
    return true;
  });
  list.sort(function (a, b) {
    const aa = tiketAktif_(a) ? 0 : 1, bb = tiketAktif_(b) ? 0 : 1;
    if (aa !== bb) return aa - bb;
    if (aa === 0 && prio(a.prioritas) !== prio(b.prioritas)) return prio(a.prioritas) - prio(b.prioritas);
    return (b.tanggal + b.jam).localeCompare(a.tanggal + a.jam);
  });
  const count = {
    open: all.filter(function (t) { return t.status === 'Open'; }).length,
    dikerjakan: all.filter(function (t) { return t.status === 'Dikerjakan'; }).length,
    pending: all.filter(function (t) { return t.status === 'Pending'; }).length,
    selesai: all.filter(function (t) { return t.status === 'Selesai'; }).length,
    saya: all.filter(function (t) { return tiketAktif_(t) && sameId_(t.teknisiId, e.id); }).length
  };
  return {
    list: list.slice(0, 300).map(function (t) { delete t.row; t.tglLabel = labelPendek_(t.tanggal); return t; }),
    count: count,
    teknisi: employees_().filter(isActive_).map(function (x) { return { id: x.id, nama: x.nama, jabatan: x.jabatan, hp: normWa_(x.hp) }; })
  };
}

/** Buat / ubah tiket. d.ambil = true untuk mengambil tiket oleh pengguna sendiri. */
function saveTiket(token, d) {
  const e = auth_(token);
  d = d || {};
  const stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
  ensureHeaders_(sheet_('Tiket'), HEADERS.Tiket);

  const lock = LockService.getScriptLock();
  lock.waitLock(15000);
  try {
    const all = tikets_();

    // --- ambil tiket ---
    if (d.id && d.ambil) {
      const cur = all.find(function (t) { return t.id === d.id; });
      if (!cur) throw new Error('Tiket tidak ditemukan.');
      if (!tiketAktif_(cur)) throw new Error('Tiket sudah ' + cur.status + '.');
      if (cur.teknisiId && !sameId_(cur.teknisiId, e.id) && e.role !== 'Admin')
        throw new Error('Tiket sudah diambil oleh ' + cur.teknisi + '.');
      updateObj_('Tiket', cur.row, { 'ID Teknisi': e.id, 'Nama Teknisi': e.nama,
        'Status': cur.status === 'Open' ? 'Dikerjakan' : cur.status, 'Diperbarui': stamp });
      return { msg: 'Tiket ' + cur.id + ' Anda ambil. Silakan menuju lokasi pelanggan.', id: cur.id, tiket: tiketById_(cur.id) };
    }

    if (!str_(d.namaPel)) throw new Error('Nama pelanggan wajib diisi.');
    if (!str_(d.alamat)) throw new Error('Alamat pelanggan wajib diisi.');
    if (!str_(d.keluhan)) throw new Error('Keluhan pelanggan wajib diisi.');
    const prioritas = PRIORITAS_TIKET.indexOf(d.prioritas) >= 0 ? d.prioritas : 'Sedang';
    let tek = null;
    if (str_(d.teknisiId)) { tek = findEmp_(d.teknisiId); if (!tek) throw new Error('Teknisi tidak ditemukan.'); }
    let status = STATUS_TIKET.indexOf(d.status) >= 0 ? d.status : (tek ? 'Dikerjakan' : 'Open');
    if (status === 'Open' && tek) status = 'Dikerjakan';
    if (status === 'Dikerjakan' && !tek) status = 'Open';

    const obj = {
      'Prioritas': prioritas, 'Status': status,
      'Kategori': safe_(d.kategori),
      'ID Pelanggan': safe_(d.idPel), 'Nama Pelanggan': safe_(d.namaPel), 'No HP Pelanggan': safe_(d.hpPel),
      'Alamat': safe_(d.alamat), 'Paket/Layanan': safe_(d.paket), 'Keluhan': safe_(d.keluhan),
      'Koordinat': safe_(d.koordinat),
      'ID Teknisi': tek ? tek.id : '', 'Nama Teknisi': tek ? tek.nama : '',
      'Catatan Teknisi': safe_(d.catatan),
      'Diperbarui': stamp
    };

    if (d.id) {
      const cur = all.find(function (t) { return t.id === d.id; });
      if (!cur) throw new Error('Tiket tidak ditemukan.');
      if (!canEditTiket_(e, cur)) throw new Error('Tiket ini ditangani ' + cur.teknisi + '. Hanya admin, pelapor, atau teknisi tersebut yang dapat mengubah.');
      if (status === 'Selesai' && cur.status !== 'Selesai') obj['Selesai'] = stamp;
      if (status !== 'Selesai') obj['Selesai'] = '';
      updateObj_('Tiket', cur.row, obj);
      return { msg: 'Tiket ' + cur.id + ' diperbarui.', id: cur.id, tiket: tiketById_(cur.id) };
    }

    const now = new Date();
    const prefix = 'TKT-' + fmt_(now, 'yyMMdd') + '-';
    const n = all.filter(function (t) { return t.id.indexOf(prefix) === 0; }).length + 1;
    const id = prefix + ('00' + n).slice(-3);
    appendObj_('Tiket', Object.assign(obj, {
      'ID Tiket': id, 'Tanggal': fmt_(now, 'yyyy-MM-dd'), 'Jam': fmt_(now, 'HH:mm'),
      'ID Pelapor': e.id, 'Nama Pelapor': e.nama, 'Dibuat': stamp,
      'Selesai': status === 'Selesai' ? stamp : ''
    }));
    return { msg: 'Tiket ' + id + ' dibuat.', id: id, tiket: tiketById_(id) };
  } finally {
    lock.releaseLock();
  }
}

/** Hubungkan laporan maintenance ke tiket asalnya (dipanggil dari saveLaporan, di dalam lock). */
function linkTiket_(tiketId, lapId, lapStatus, tindakan, e) {
  tiketId = str_(tiketId);
  if (!tiketId || !ss_().getSheetByName('Tiket')) return;
  const cur = tikets_().find(function (t) { return t.id === tiketId; });
  if (!cur) return;
  const stamp = fmt_(new Date(), 'yyyy-MM-dd HH:mm:ss');
  const obj = { 'ID Laporan': lapId, 'Diperbarui': stamp };
  if (!cur.teknisiId) { obj['ID Teknisi'] = e.id; obj['Nama Teknisi'] = e.nama; }
  if (!cur.catatan && tindakan) obj['Catatan Teknisi'] = safe_(tindakan);
  if (lapStatus === 'Selesai') { obj['Status'] = 'Selesai'; if (!cur.selesai) obj['Selesai'] = stamp; }
  else if (cur.status === 'Open') obj['Status'] = 'Dikerjakan';
  updateObj_('Tiket', cur.row, obj);
}

/* ============================ TIM (ADMIN) ============================ */

function getTim(token) {
  const e = auth_(token);
  if (e.role !== 'Admin') throw new Error('Menu ini khusus admin.');
  const t = today_();
  const recs = absensi_().filter(function (x) { return x.tanggal === t; });
  return employees_().map(function (emp) {
    const r = recs.find(function (x) { return sameId_(x.id, emp.id); });
    emp.hariIni = r ? { status: r.status, masuk: r.masuk, pulang: r.pulang, ket: r.ket } : null;
    return emp;
  });
}
