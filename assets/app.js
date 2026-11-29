/* Presensi Bara Net — frontend (GitHub Pages) */
'use strict';
/* ================= ICONS ================= */
const I = {
  home:'<path d="M3 10.5 12 3l9 7.5V20a1 1 0 0 1-1 1h-5v-6h-6v6H4a1 1 0 0 1-1-1z"/>',
  chart:'<path d="M4 20V10M10 20V4M16 20v-7M22 20H2"/>',
  doc:'<path d="M14 3H6a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2V9z"/><path d="M14 3v6h6M8 13h8M8 17h5"/>',
  user:'<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
  team:'<circle cx="9" cy="8" r="3.5"/><path d="M2 20c1-3.5 3.8-5.5 7-5.5s6 2 7 5.5"/><circle cx="17.5" cy="7" r="2.5"/><path d="M17 12.5c2.5 0 4.3 1.5 5 4"/>',
  in:'<path d="M15 3h4a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2h-4M10 17l5-5-5-5M15 12H3"/>',
  out:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  cal:'<rect x="3" y="4" width="18" height="18" rx="3"/><path d="M16 2v4M8 2v4M3 10h18"/>',
  med:'<rect x="3" y="6" width="18" height="15" rx="3"/><path d="M8 6V4h8v2M12 10v7M8.5 13.5h7"/>',
  wifi:'<path d="M5 12.55a11 11 0 0 1 14.08 0M1.42 9a16 16 0 0 1 21.16 0M8.53 16.11a6 6 0 0 1 6.95 0"/><circle cx="12" cy="20" r="1"/>',
  tool:'<path d="M14.7 6.3a4 4 0 0 0 5 5L21 13l-8 8-3-3 1.3-1.3a4 4 0 0 0-5-5L3 9l3-3 3 3 1.3-1.3a4 4 0 0 0 4.4-1.4z"/>',
  sheet:'<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M3 9h18M3 15h18M9 3v18"/>',
  chev:'<path d="m9 18 6-6-6-6"/>',
  back:'<path d="m15 18-6-6 6-6"/>',
  plus:'<path d="M12 5v14M5 12h14"/>',
  x:'<path d="M18 6 6 18M6 6l12 12"/>',
  logout:'<path d="M9 21H5a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h4M16 17l5-5-5-5M21 12H9"/>',
  pin:'<path d="M12 22s7-6.2 7-12a7 7 0 0 0-14 0c0 5.8 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/>',
  search:'<circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/>',
  refresh:'<path d="M21 12a9 9 0 1 1-2.6-6.4M21 3v6h-6"/>',
  cam:'<path d="M4 8a2 2 0 0 1 2-2h2l1.5-2h5L16 6h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2z"/><circle cx="12" cy="13" r="3.5"/>',
  img:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.8"/><path d="m21 15-5-5L5 21"/>',
  wa:'<path d="M3.5 20.5 5 16.3A8.5 8.5 0 1 1 8 19.2z"/><path d="M9 8.8c0 3.3 2.9 6.2 6.2 6.2l1.3-1.6-2-1-1 .9c-1-.4-2.3-1.7-2.7-2.7l.9-1-1-2z" fill="currentColor" stroke="none"/>',
  ticket:'<path d="M3 8a2 2 0 0 0 2-2h14a2 2 0 0 0 2 2v2a2 2 0 0 0 0 4v2a2 2 0 0 0-2 2H5a2 2 0 0 0-2-2v-2a2 2 0 0 0 0-4z"/><path d="M9 9v6M13 10h3M13 14h3"/>',
  empty:'<rect x="3" y="4" width="18" height="16" rx="3"/><path d="M3 10h18M8 14h4"/>'
};
const ic = (n, extra='') => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" ${extra}>${I[n]}</svg>`;

/* ================= STATE & UTIL ================= */
const S = { tkt:{tampil:'aktif', q:''}, tiketBadge:0, token:null, boot:null, page:'home', offset:0, rekap:{mode:'harian', ref:'', emp:''}, lap:{jenis:'', status:'', bulan:'', q:''}, home:null };
const $ = s => document.querySelector(s);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const store = {
  get(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } },
  set(k,v){ try{ localStorage.setItem(k,v); }catch(e){} },
  del(k){ try{ localStorage.removeItem(k); }catch(e){} }
};
const BLN = ['Januari','Februari','Maret','April','Mei','Juni','Juli','Agustus','September','Oktober','November','Desember'];
const HR = ['Minggu','Senin','Selasa','Rabu','Kamis','Jumat','Sabtu'];
const initials = n => String(n||'?').split(/\s+/).filter(Boolean).slice(0,2).map(w=>w[0]).join('').toUpperCase();
const hm = t => t ? String(t).slice(0,5) : '--:--';
const durStr = m => `${Math.floor(m/60)}j ${m%60}m`;
const fmtTgl = ymd => { if(!ymd) return '-'; const [y,m,d]=ymd.split('-').map(Number); return `${d} ${BLN[m-1]} ${y}`; };
const now = () => new Date(Date.now() + S.offset);
const wib = (d, opt) => new Intl.DateTimeFormat('id-ID', Object.assign({timeZone:'Asia/Jakarta'}, opt)).format(d);
const ymdWib = d => { const p = new Intl.DateTimeFormat('en-CA',{timeZone:'Asia/Jakarta',year:'numeric',month:'2-digit',day:'2-digit'}).format(d); return p; };

/* ================= API (Google Apps Script) ================= */
const API = {
  get url(){ return (store.get('bn_api') || (window.CONFIG && window.CONFIG.API_URL) || '').trim(); },
  set url(v){ v ? store.set('bn_api', v.trim()) : store.del('bn_api'); }
};
async function call(fn, ...args){
  const url = API.url;
  if (!url) { showSetup(true); throw new Error('URL API belum diatur.'); }
  const ctrl = new AbortController();
  const to = setTimeout(() => ctrl.abort(), 30000);
  let j;
  try{
    // text/plain = "simple request" -> tanpa preflight CORS; credentials omit -> bebas masalah multi-akun Google
    const r = await fetch(url, { method:'POST', credentials:'omit', redirect:'follow', signal: ctrl.signal,
      headers:{ 'Content-Type':'text/plain;charset=utf-8' }, body: JSON.stringify({ fn, args }) });
    const txt = await r.text();
    try { j = JSON.parse(txt); }
    catch(e){ throw new Error(/<html/i.test(txt)
      ? 'Server membalas halaman HTML, bukan data. Pastikan akses penerapan Apps Script = "Siapa saja" dan URL diakhiri /exec.'
      : 'Respons server tidak valid.'); }
  }catch(e){
    if (e.name === 'AbortError') throw new Error('Server tidak merespons (30 detik). Periksa koneksi internet lalu coba lagi.');
    if (/Failed to fetch|NetworkError|Load failed|TypeError/i.test(e.message || e.name))
      throw new Error('Tidak dapat terhubung ke server. Periksa internet, URL API, dan akses penerapan "Siapa saja".');
    throw e;
  }finally{ clearTimeout(to); }
  if (!j.ok) {
    if (String(j.error).includes('SESI_HABIS')) { toast('Sesi berakhir, silakan login kembali.', 'warn'); doLogout(true); }
    throw new Error(j.error || 'Terjadi kesalahan.');
  }
  return j.data;
}
let tT;
function toast(msg, type='ok'){
  const t = $('#toast');
  t.className = 'toast ' + type;
  t.innerHTML = `<span>${esc(msg)}</span>`;
  requestAnimationFrame(()=> t.classList.add('show'));
  clearTimeout(tT); tT = setTimeout(()=> t.classList.remove('show'), 4200);
}
const loading = (on, text) => {
  $('#loader').classList.toggle('show', !!on);
  const t = $('#loaderText'); if (t) t.textContent = on && text ? text : '';
};
function statusClass(s){
  s = String(s||'').toLowerCase();
  if (s.includes('terlambat')) return 'b-terlambat';
  if (s.includes('hadir')) return 'b-hadir';
  if (s.includes('sakit')) return 'b-sakit';
  if (s.includes('izin') || s.includes('cuti')) return 'b-izin';
  if (s.includes('alpa')) return 'b-alpa';
  if (s.includes('libur')) return 'b-libur';
  if (s === 'open') return 'b-open';
  if (s.includes('dikerjakan')) return 'b-proses';
  if (s.includes('batal')) return 'b-belum';
  if (s.includes('selesai')) return 'b-selesai';
  if (s.includes('pending')) return 'b-pending';
  if (s.includes('proses')) return 'b-proses';
  return 'b-belum';
}
const letterOf = s => ({hadir:'H',terlambat:'T',izin:'I',sakit:'S',alpa:'A',cuti:'C',libur:'L'})[String(s||'').toLowerCase()] || '–';
function getLoc(){
  return new Promise(res => {
    if (!navigator.geolocation) return res('');
    navigator.geolocation.getCurrentPosition(
      p => res(p.coords.latitude.toFixed(6) + ',' + p.coords.longitude.toFixed(6)),
      () => res(''), { enableHighAccuracy:true, timeout:8000, maximumAge:30000 });
  });
}
const driveId = u => { const m = String(u||'').match(/\/d\/([\w-]{10,})|[?&]id=([\w-]{10,})/); return m ? (m[1]||m[2]) : ''; };
const fotoThumb = (u, lbl) => { const id = driveId(u); return id ? `<a class="thumb" href="${esc(u)}" target="_blank" rel="noopener"><img loading="lazy" src="https://drive.google.com/thumbnail?id=${encodeURIComponent(id)}&sz=w240" alt="" referrerpolicy="no-referrer" onerror="this.parentNode.classList.add('noimg');this.remove()"><span>${lbl}</span></a>` : ''; };
const mapLink = c => c ? `<a href="https://maps.google.com/?q=${encodeURIComponent(c)}" target="_blank" style="color:var(--p)">Lihat peta</a>` : '';

/* ================= LOGIN ================= */
$('#yr').textContent = new Date().getFullYear();
function setSync(state, text){
  const el = $('#lSync'); el.className = 'sync' + (state==='ok' ? ' ok' : ''); el.classList.toggle('hide', state==='hide');
  el.querySelector('span').textContent = text || '';
}
function fillLogin(r){
  const sel = $('#lId');
  if (r.company) {
    $('#loginCompany').textContent = r.company;
    document.querySelectorAll('.company').forEach(e=> e.textContent = r.company);
  }
  if (r.error || !r.list || !r.list.length) { loginErr(r.error || 'Belum ada karyawan terdaftar.'); return false; }
  const cur = sel.value || store.get('bn_id');
  sel.innerHTML = '<option value="" disabled selected>— Pilih nama Anda —</option>' +
    r.list.map(k => `<option value="${esc(k.id)}">${esc(k.nama)}${k.jabatan ? ' · ' + esc(k.jabatan) : ''}</option>`).join('');
  if (cur && r.list.some(k => k.id === cur)) sel.value = cur;
  sel.disabled = false;
  $('#lErr').classList.add('hide');
  return true;
}
function loginErr(msg){
  const sel = $('#lId');
  sel.innerHTML = '<option value="">Daftar karyawan tidak tersedia</option>';
  sel.disabled = true;
  $('#lErrMsg').textContent = msg;
  $('#lErr').classList.remove('hide');
  setSync('hide');
}
async function loadLoginList(){
  if (!API.url) { showSetup(true); setSync('hide'); $('#lId').innerHTML = '<option value="">Hubungkan ke server terlebih dahulu</option>'; return; }
  showSetup(false);
  // 1) tampilkan daftar tersimpan (instan), 2) segarkan dari server
  let cached = null;
  try { cached = JSON.parse(store.get('bn_list') || 'null'); } catch(e){}
  if (cached && cached.list && cached.list.length) fillLogin(cached);
  setSync('wait', cached ? 'Memperbarui daftar nama…' : 'Memuat daftar nama dari server…');
  try{
    const r = await call('getLoginList');
    if (fillLogin(r)) { store.set('bn_list', JSON.stringify(r)); setSync('ok', 'Terhubung ke server'); }
  }catch(e){
    if (cached && cached.list && cached.list.length) setSync('wait', 'Offline: memakai daftar tersimpan');
    else loginErr(e.message);
  }
}
function showSetup(on){
  $('#setupBox').classList.toggle('hide', !on);
  if (on) $('#apiInp').value = API.url;
}
$('#apiSave').onclick = () => {
  const v = $('#apiInp').value.trim();
  if (!/^https:\/\/script\.google\.com\/macros\/s\/.+\/exec$/.test(v)) return toast('URL harus berbentuk https://script.google.com/macros/s/.../exec', 'err');
  API.url = v; store.del('bn_list'); toast('URL API disimpan.'); loadLoginList();
};
$('#apiChange').onclick = () => showSetup($('#setupBox').classList.contains('hide'));
$('#lRetry').onclick = () => { $('#lErr').classList.add('hide'); $('#lId').innerHTML = '<option value="">Memuat daftar karyawan…</option>'; loadLoginList(); };
$('#pwEye').onclick = () => { const p=$('#lPw'); p.type = p.type==='password'?'text':'password'; };
$('#lPw').addEventListener('input', e => e.target.value = e.target.value.replace(/\D/g,'').slice(0,6));
$('#fLogin').onsubmit = async ev => {
  ev.preventDefault();
  const id = $('#lId').value.trim().toUpperCase(), pw = $('#lPw').value.trim();
  if (!id) return toast('Pilih nama Anda terlebih dahulu.', 'err');
  if (pw.length !== 6) return toast('Password harus 6 digit (DDMMYY).', 'err');
  loading(true);
  try{
    const r = await call('login', id, pw);
    store.set('bn_id', id); store.set('bn_tok', r.token);
    S.token = r.token; startApp(r.boot);
    toast('Selamat datang, ' + r.boot.user.nama + '!');
  }catch(e){ toast(e.message, 'err'); }
  finally{ loading(false); }
};

async function resume(){
  const tok = store.get('bn_tok');
  loadLoginList();
  if (!tok) return;
  loading(true);
  try{ S.token = tok; startApp(await call('getSession', tok)); }
  catch(e){ store.del('bn_tok'); S.token=null; }
  finally{ loading(false); }
}

function startApp(boot){
  S.boot = boot;
  S.offset = boot.serverNow - Date.now();
  S.rekap.ref = boot.today;
  S.rekap.emp = boot.user.id;
  S.lap.bulan = boot.today.slice(0,7);
  document.querySelectorAll('.company').forEach(e=> e.textContent = boot.settings.company);
  $('#vLogin').classList.add('hide');
  $('#vApp').classList.remove('hide');
  renderNav(); go('home');
}

async function doLogout(silent){
  if (S.token && !silent) { try{ await call('logout', S.token); }catch(e){} }
  store.del('bn_tok'); S.token=null; S.boot=null;
  $('#lPw').value='';
  loadLoginList();
  $('#vApp').classList.add('hide'); $('#vLogin').classList.remove('hide');
  closeModal();
}

/* ================= NAV ================= */
function renderNav(){
  const items = [['home','Beranda','home'],['tiket','Tiket','ticket'],['laporan','Laporan','doc'],['rekap','Rekap','chart'],['profil','Profil','user']];
  const nT = S.tiketBadge || 0;
  $('#nav').innerHTML = items.map(([k,l,i]) => `<button data-p="${k}" class="${S.page===k?'on':''}">${ic(i)}<span>${l}</span>${k==='tiket'&&nT?`<em class="nbadge">${nT>99?'99+':nT}</em>`:''}</button>`).join('');
  $('#nav').querySelectorAll('button').forEach(b => b.onclick = () => go(b.dataset.p));
}
function go(p, opt){
  S.page = p; renderNav(); window.scrollTo(0,0);
  if (opt) Object.assign(p==='laporan'?S.lap:(p==='tiket'?S.tkt:S.rekap), opt);
  ({home:pHome, rekap:pRekap, laporan:pLaporan, profil:pProfil, tim:pTim, tiket:pTiket})[p]();
}
function header(title, sub, right=''){
  return `<div class="top"><div class="row">
    <div style="flex:1;min-width:0"><h1>${title}</h1>${sub?`<small>${sub}</small>`:''}</div>${right}</div></div>`;
}
const skel = n => Array(n).fill('<div class="skel"></div>').join('');

/* ================= HOME ================= */
let clockT;
function pHome(){
  const u = S.boot.user;
  $('#page').innerHTML = `
  <div class="top">
    <div class="row">
      <div class="avatar">${esc(initials(u.nama))}</div>
      <div style="flex:1;min-width:0"><h1>Halo, ${esc(u.nama.split(' ')[0])} 👋</h1><small>${esc(u.jabatan||'-')} · ${esc(S.boot.settings.company)}</small></div>
      <button class="ibtn" id="bRef" title="Muat ulang">${ic('refresh')}</button>
    </div>
    <div class="clock"><b id="clk">--:--:--</b><span id="clkD"></span></div>
  </div>
  <div class="sheet" id="homeBody">${skel(3)}</div>`;
  $('#bRef').onclick = loadHome;
  tick(); clearInterval(clockT); clockT = setInterval(tick, 1000);
  loadHome();
}
function tick(){
  const c = $('#clk'); if(!c){ clearInterval(clockT); return; }
  const d = now();
  c.textContent = wib(d,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\./g,':') + ' WIB';
  $('#clkD').textContent = wib(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'});
}
async function loadHome(){
  try{
    const h = await call('getHome', S.token);
    S.home = h; S.offset = h.serverNow - Date.now();
    renderHome(h);
  }catch(e){ $('#homeBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
function ring(min, target){
  const pct = Math.min(1, min / Math.max(1,target)), R=26, C=2*Math.PI*R;
  return `<div class="ring"><svg width="62" height="62"><circle cx="31" cy="31" r="${R}" stroke="#EEF1FA" stroke-width="5" fill="none"/>
    <circle cx="31" cy="31" r="${R}" stroke="${pct>=1?'var(--grn)':'var(--org)'}" stroke-width="5" fill="none" stroke-linecap="round" stroke-dasharray="${C}" stroke-dashoffset="${C*(1-pct)}"/></svg>
    <div><span>${durStr(min)}<small>dari ${Math.round(target/60)} jam</small></span></div></div>`;
}
function renderHome(h){
  const st = S.boot.settings, r = h.rec;
  const target = toMin(st.jamPulang) - toMin(st.jamMasuk);
  const nowHm = wib(now(),{hour:'2-digit',minute:'2-digit',hour12:false}).replace('.',':');
  let worked = 0;
  if (r && r.masuk) worked = Math.max(0, toMin(r.pulang || nowHm) - toMin(r.masuk));
  const izin = r && !r.masuk;
  const canIn = !r && h.hariKerja !== undefined;
  const canOut = r && r.masuk && !r.pulang;
  const statusTxt = r ? r.status : (h.hariKerja ? 'Belum Absen' : 'Hari Libur');
  S.tiketBadge = h.tiket ? h.tiket.aktif : 0; renderNav();
  const totalWeek = h.week.reduce((a,b)=>a+b.menit,0);
  const maxH = Math.max(8, Math.ceil(Math.max(...h.week.map(w=>w.menit))/60));
  const b = h.bulan;
  const tk = h.tiket || {aktif:0, saya:0, open:0};
  const tiles = [
    ['izin','Izin / Sakit / Libur','med','c-pur'],
    ['tiket','Tiket Gangguan','ticket','c-red', tk.aktif ? `${tk.aktif} aktif${tk.saya?` · ${tk.saya} untuk Anda`:''}` : 'Tidak ada tiket aktif'],
    ['psg','Laporan Pemasangan','wifi','c-grn'],
    ['mtc','Laporan Maintenance','tool','c-org']
  ];
  $('#homeBody').innerHTML = `
    <div class="card">
      <h3>Absensi Hari Ini <span class="badge ${statusClass(statusTxt)}">${esc(statusTxt)}</span></h3>
      ${h.liburKantor ? `<div class="hint" style="margin:-4px 0 12px;background:var(--yel-s);color:#8A6A00">🎉 <span>Hari ini libur: <b>${esc(h.liburKantor)}</b></span></div>` : ''}
      <div class="ttab">
        <div class="h">Tanggal</div><div class="h">Jam Masuk</div><div class="h">Jam Pulang</div>
        <div class="v">${esc(fmtTgl(h.today).replace(/ (\d{4})$/,' $1'))}</div>
        <div class="v" style="color:var(--grn)">${hm(r&&r.masuk)}</div>
        <div class="v" style="color:var(--org)">${hm(r&&r.pulang)}</div>
      </div>
      ${r && (r.fotoMasuk||r.fotoPulang) ? `<div class="thumbs">${fotoThumb(r.fotoMasuk,'Masuk')}${fotoThumb(r.fotoPulang,'Pulang')}</div>` : ''}
      <div class="today-foot">
        <div style="font-size:12px" class="muted">
          Jadwal: <b style="color:var(--tx)">${esc(st.jamMasuk)} – ${esc(st.jamPulang)}</b><br>
          ${r && r.ket ? esc(r.ket) : `Toleransi terlambat ${st.toleransi} menit`}
        </div>
        ${izin ? `<div class="letter ${statusClass(r.status)}" style="width:56px;height:56px;border-radius:16px;font-size:20px">${letterOf(r.status)}</div>` : ring(worked, target)}
      </div>
    </div>

    <div class="btns">
      <button class="btn pri" id="bIn" ${r?'disabled':''}>${ic('in')} Absen Masuk</button>
      <button class="btn soft" id="bOut" ${canOut?'':'disabled'}>${ic('out')} Absen Pulang</button>
    </div>

    <div class="grid2">
      ${tiles.map(([k,l,i,c,sub])=>`<button class="tile ${c}" data-k="${k}"><div class="ic">${ic(i)}${k==='tiket'&&tk.aktif?`<em class="nbadge">${tk.aktif}</em>`:''}</div><b>${l}${sub?`<small>${esc(sub)}</small>`:''}</b></button>`).join('')}
    </div>

    <div class="card">
      <h3>Jam Kerja Minggu Ini <small>${esc(h.bulanLabel)}</small></h3>
      <div class="chart-total"><b>${durStr(totalWeek)}</b><small>Total minggu ini</small></div>
      <div class="chart">
        ${[maxH, Math.round(maxH*2/3), Math.round(maxH/3), 0].map(v=>`<div class="gl" style="bottom:${(v/maxH)*100*(126/150)+ (24/150)*100}%"><i>${v}j</i></div>`).join('')}
        ${h.week.map(w=>`<div class="bar ${w.today?'on':''}" title="${durStr(w.menit)}"><div style="height:${Math.max(3,(w.menit/60/maxH)*126)}px;${w.status&&!w.menit?'background:var(--pur-s)':''}"></div><span>${w.hari[0]}</span></div>`).join('')}
      </div>
    </div>

    <div class="card">
      <h3>Kehadiran Bulan Ini <small>${esc(h.bulanLabel)}</small></h3>
      <div class="stats">
        <div class="stat c-blue"><b>${b.hadir}</b><span>Hadir</span></div>
        <div class="stat c-org"><b>${b.terlambat}</b><span>Terlambat</span></div>
        <div class="stat c-red"><b>${b.alpa}</b><span>Alpa</span></div>
        <div class="stat c-pur"><b>${b.izin}</b><span>Izin</span></div>
        <div class="stat c-cyn"><b>${b.sakit}</b><span>Sakit</span></div>
        <div class="stat c-yel"><b>${b.libur||0}</b><span>Libur</span></div>
      </div>
    </div>

    <div class="list">
      <button class="li c-blue" data-k="profil"><div class="ic">${ic('user')}</div><span>Profil Saya</span>${ic('chev','class="chev"')}</button>
      ${S.boot.isAdmin ? `
      <button class="li c-pur" data-k="tim"><div class="ic">${ic('team')}</div><span>Data Karyawan & Status Hari Ini</span>${ic('chev','class="chev"')}</button>
      <a class="li c-grn" href="${esc(S.boot.sheetUrl)}" target="_blank" style="color:inherit;text-decoration:none"><div class="ic">${ic('sheet')}</div><span>Buka Database Spreadsheet</span>${ic('chev','class="chev"')}</a>` : ''}
    </div>`;

  $('#bIn').onclick = () => doAbsen('MASUK');
  $('#bOut').onclick = () => doAbsen('PULANG');
  document.querySelectorAll('#homeBody [data-k]').forEach(el => el.onclick = () => {
    const k = el.dataset.k;
    if (k==='izin') openIzin();
    else if (k==='tiket') go('tiket', {tampil: tk.saya ? 'saya' : 'aktif'});
    else if (k==='psg') go('laporan',{jenis:'Pemasangan Baru'});
    else if (k==='mtc') go('laporan',{jenis:'Maintenance'});
    else go(k);
  });
}
const toMin = t => { const m = String(t||'').match(/(\d{1,2})[:.](\d{2})/); return m ? (+m[1])*60 + (+m[2]) : 0; };

/* ================= SELFIE ================= */
const CAM = { stream:null, foto:null, loc:'' };
function stopCam(){
  if (CAM.stream) { CAM.stream.getTracks().forEach(t => t.stop()); CAM.stream = null; }
}
async function startCam(){
  stopCam();
  const v = $('#camVideo');
  if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) throw new Error('nocam');
  CAM.stream = await navigator.mediaDevices.getUserMedia({ video:{ facingMode:'user', width:{ideal:720}, height:{ideal:960} }, audio:false });
  v.srcObject = CAM.stream;
  await v.play().catch(()=>{});
}
/* Gambar sumber (video/gambar) ke canvas persegi 4:5, beri watermark, kompres JPEG */
function makePhoto(src, sw, sh, mirror, jenis){
  const W = 600, H = 750;
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  const r = Math.max(W / sw, H / sh), dw = sw * r, dh = sh * r;
  g.save();
  if (mirror) { g.translate(W, 0); g.scale(-1, 1); }
  g.drawImage(src, (W - dw) / 2, (H - dh) / 2, dw, dh);
  g.restore();
  // watermark
  const d = now();
  const lines = [
    `${S.boot.user.nama} · ${jenis === 'MASUK' ? 'ABSEN MASUK' : 'ABSEN PULANG'}`,
    wib(d,{weekday:'long',day:'numeric',month:'long',year:'numeric'}) + ' · ' + wib(d,{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\./g,':') + ' WIB',
    CAM.loc ? '📍 ' + CAM.loc : '📍 Lokasi tidak tersedia'
  ];
  const grd = g.createLinearGradient(0, H - 150, 0, H);
  grd.addColorStop(0, 'rgba(14,26,43,0)'); grd.addColorStop(1, 'rgba(14,26,43,.78)');
  g.fillStyle = grd; g.fillRect(0, H - 150, W, 150);
  g.fillStyle = '#5A78F0'; g.fillRect(22, H - 112, 5, 90);
  g.fillStyle = '#fff'; g.textBaseline = 'alphabetic';
  g.font = '600 24px Poppins, Arial, sans-serif'; g.fillText(lines[0], 40, H - 86, W - 60);
  g.font = '400 19px Poppins, Arial, sans-serif'; g.fillText(lines[1], 40, H - 56, W - 60);
  g.fillText(lines[2], 40, H - 28, W - 60);
  g.font = '700 18px Poppins, Arial, sans-serif'; g.textAlign = 'right';
  g.fillText((S.boot.settings.company || 'Bara Net').toUpperCase(), W - 22, 38);
  return c.toDataURL('image/jpeg', 0.72);
}
/* Foto bukti laporan: perkecil (maks 1280px), watermark, kompres JPEG */
function loadImg(file){
  return new Promise((res, rej) => {
    const img = new Image();
    img.onload = () => res(img);
    img.onerror = () => rej(new Error('format foto tidak didukung'));
    img.src = URL.createObjectURL(file);
  });
}
async function makeEvidence(file, info){
  const img = await loadImg(file);
  const MAX = 1280, sc = Math.min(1, MAX / Math.max(img.naturalWidth, img.naturalHeight));
  const W = Math.round(img.naturalWidth * sc), H = Math.round(img.naturalHeight * sc);
  const c = document.createElement('canvas'); c.width = W; c.height = H;
  const g = c.getContext('2d');
  g.drawImage(img, 0, 0, W, H); URL.revokeObjectURL(img.src);
  const fs = Math.max(14, Math.round(W / 40)), lh = Math.round(fs * 1.45), pad = Math.round(fs * 0.9);
  const d = now();
  const lines = [
    `${info.jenis.toUpperCase()} · ${info.id}${info.pel ? ' · ' + info.pel : ''}`,
    `${wib(d,{day:'numeric',month:'long',year:'numeric'})} ${wib(d,{hour:'2-digit',minute:'2-digit',hour12:false}).replace('.',':')} WIB · Teknisi: ${S.boot.user.nama}`,
    info.koor ? `📍 ${info.koor}` : '📍 Lokasi tidak tersedia'
  ];
  const bh = lh * lines.length + pad * 2;
  g.fillStyle = 'rgba(14,26,43,.62)'; g.fillRect(0, H - bh, W, bh);
  g.fillStyle = '#5A78F0'; g.fillRect(0, H - bh, Math.max(4, fs / 3), bh);
  g.fillStyle = '#fff'; g.textBaseline = 'top';
  lines.forEach((t, i) => { g.font = `${i ? 400 : 600} ${fs}px Poppins, Arial, sans-serif`; g.fillText(t, pad + fs / 2, H - bh + pad + i * lh, W - pad * 3); });
  g.font = `700 ${fs}px Poppins, Arial, sans-serif`; g.textAlign = 'right'; g.textBaseline = 'top';
  g.fillStyle = 'rgba(14,26,43,.45)'; const tw = g.measureText((S.boot.settings.company||'Bara Net').toUpperCase()).width;
  g.fillRect(W - tw - pad * 2, 0, tw + pad * 2, fs + pad * 1.4);
  g.fillStyle = '#fff'; g.fillText((S.boot.settings.company||'Bara Net').toUpperCase(), W - pad, pad * 0.7);
  return c.toDataURL('image/jpeg', 0.74);
}

function showPreview(dataUrl){
  CAM.foto = dataUrl;
  $('#camPrev').src = dataUrl;
  $('#camBox').classList.add('shot');
  $('#bShot').classList.add('hide'); $('#bRetake').classList.remove('hide');
  $('#bConf').disabled = false;
  stopCam();
}
function camFallback(msg){
  $('#camBox').classList.add('nocam');
  $('#camMsg').innerHTML = esc(msg) + '<br><b>Ketuk tombol di bawah untuk membuka kamera.</b>';
  $('#bShot').classList.add('hide'); $('#bFile').classList.remove('hide');
}

function doAbsen(jenis){
  const lbl = jenis==='MASUK' ? 'Absen Masuk' : 'Absen Pulang';
  const wajib = S.boot.settings.wajibSelfie !== false;
  CAM.foto = null; CAM.loc = '';
  openModal(`
    <h2>${lbl}<button class="x" id="camClose">${ic('x','width="18"')}</button></h2>
    <div class="cam-head">
      <div><b id="camClock">--:--</b><span>${wib(now(),{weekday:'long',day:'numeric',month:'long',year:'numeric'})}</span></div>
      <span class="badge ${jenis==='MASUK'?'b-blue':'b-terlambat'}">${jenis==='MASUK'?'Masuk':'Pulang'}</span>
    </div>
    <div class="cam" id="camBox">
      <video id="camVideo" playsinline muted autoplay></video>
      <img id="camPrev" alt="Selfie">
      <div class="cam-frame"></div>
      <div class="cam-msg" id="camMsg">Membuka kamera…</div>
    </div>
    <div class="cam-loc" id="camLoc">${ic('pin','width="14"')} <span>Mengambil lokasi GPS…</span></div>
    <input type="file" id="camFile" accept="image/*" capture="user" class="hide">
    <div class="btns" style="margin:12px 0 10px">
      <button class="btn soft" id="bShot">${ic('cam')} Ambil Selfie</button>
      <button class="btn soft hide" id="bFile">${ic('cam')} Buka Kamera</button>
      <button class="btn ghost hide" id="bRetake">${ic('refresh')} Ulangi</button>
      <button class="btn pri" id="bConf" ${wajib?'disabled':''}>Kirim ${lbl}</button>
    </div>
    <p class="muted" style="font-size:11.5px;text-align:center">${wajib?'Selfie <b>wajib</b>. Pastikan wajah terlihat jelas.':'Selfie opsional.'} Foto disimpan bersama data absensi.</p>`);
  const close = () => { stopCam(); clearInterval(ct); closeModal(); };
  $('#camClose').onclick = close;
  MODAL_ON_CLOSE = () => { stopCam(); clearInterval(ct); };
  const tickC = () => { const el=$('#camClock'); if(el) el.textContent = wib(now(),{hour:'2-digit',minute:'2-digit',second:'2-digit',hour12:false}).replace(/\./g,':'); };
  tickC(); const ct = setInterval(tickC, 1000);

  getLoc().then(l => {
    CAM.loc = l;
    const el = $('#camLoc'); if (!el) return;
    el.classList.toggle('ok', !!l);
    el.querySelector('span').innerHTML = l ? 'Lokasi: ' + esc(l) + ' · ' + mapLink(l) : (S.boot.settings.wajibGps ? 'Lokasi GPS wajib — izinkan akses lokasi' : 'Lokasi tidak tersedia (opsional)');
  });

  startCam().then(() => { $('#camMsg').classList.add('hide'); })
    .catch(e => camFallback(e && e.name === 'NotAllowedError'
      ? 'Izin kamera ditolak. Aktifkan izin kamera untuk situs ini di pengaturan browser.'
      : 'Kamera langsung tidak tersedia di perangkat/browser ini.'));

  $('#bShot').onclick = () => {
    const v = $('#camVideo');
    if (!v.videoWidth) return toast('Kamera belum siap, tunggu sebentar.','warn');
    showPreview(makePhoto(v, v.videoWidth, v.videoHeight, true, jenis));
  };
  $('#bFile').onclick = () => $('#camFile').click();
  $('#camFile').onchange = e => {
    const f = e.target.files && e.target.files[0]; if (!f) return;
    const img = new Image();
    img.onload = () => { showPreview(makePhoto(img, img.naturalWidth, img.naturalHeight, false, jenis)); URL.revokeObjectURL(img.src); };
    img.onerror = () => toast('Gagal membaca foto. Coba lagi.','err');
    img.src = URL.createObjectURL(f);
  };
  $('#bRetake').onclick = () => {
    CAM.foto = null; $('#camBox').classList.remove('shot'); $('#bRetake').classList.add('hide');
    if (wajib) $('#bConf').disabled = true;
    if ($('#camBox').classList.contains('nocam')) { $('#bFile').classList.remove('hide'); $('#camFile').value=''; $('#camFile').click(); }
    else { $('#bShot').classList.remove('hide'); $('#camMsg').classList.remove('hide'); $('#camMsg').textContent='Membuka kamera…';
      startCam().then(()=>$('#camMsg').classList.add('hide')).catch(()=>camFallback('Kamera tidak dapat dibuka ulang.')); }
  };
  $('#bConf').onclick = async () => {
    if (wajib && !CAM.foto) return toast('Ambil selfie terlebih dahulu.','err');
    if (S.boot.settings.wajibGps && !CAM.loc) { loading(true); CAM.loc = await getLoc(); loading(false); }
    loading(true);
    try{
      const r = await call('absen', S.token, jenis, CAM.loc, CAM.foto || '');
      close(); toast(r.msg, r.warn ? 'warn' : 'ok'); loadHome();
    }catch(e){ toast(e.message,'err'); }
    finally{ loading(false); }
  };
}

function openIzin(){
  const t = S.boot.today;
  openModal(`
    <h2>Izin / Sakit / Libur<button class="x" onclick="closeModal()">${ic('x','width="18"')}</button></h2>
    <div class="seg" id="izJenis"><button class="on" data-v="Izin">Izin</button><button data-v="Sakit">Sakit</button><button data-v="Libur">Libur</button></div>
    <div class="row2">
      <div class="fld"><label>Tanggal Mulai</label><input type="date" class="inp" id="izM" value="${t}"></div>
      <div class="fld"><label>Tanggal Selesai</label><input type="date" class="inp" id="izS" value="${t}"></div>
    </div>
    <div class="fld"><label id="izKL">Keterangan / Alasan *</label><textarea class="inp" id="izK" placeholder="Contoh: Keperluan keluarga"></textarea></div>
    <p class="muted" id="izInfo" style="font-size:11.5px;margin:-4px 0 14px">Hanya hari kerja yang dicatat. Hari yang sudah absen masuk akan dilewati.</p>
    <button class="btn pri block" id="izGo">Kirim Pengajuan</button>`);
  let jenis = 'Izin';
  const syncIz = () => {
    const lib = jenis === 'Libur';
    $('#izKL').textContent = lib ? 'Keterangan (opsional)' : 'Keterangan / Alasan *';
    $('#izK').placeholder = jenis==='Sakit' ? 'Contoh: Demam, ada surat dokter' : (lib ? 'Contoh: Libur shift / tukar jadwal dengan Budi' : 'Contoh: Keperluan keluarga');
    $('#izInfo').textContent = lib
      ? 'Libur dicatat pada hari kerja yang dipilih dan tidak dihitung alpa. Hari libur kantor/nasional sudah otomatis libur.'
      : 'Hanya hari kerja yang dicatat. Hari yang sudah absen masuk akan dilewati.';
  };
  $('#izJenis').querySelectorAll('button').forEach(b => b.onclick = () => {
    jenis = b.dataset.v; $('#izJenis').querySelectorAll('button').forEach(x=>x.classList.toggle('on', x===b)); syncIz();
  });
  $('#izM').onchange = () => { if ($('#izS').value < $('#izM').value) $('#izS').value = $('#izM').value; };
  $('#izGo').onclick = async () => {
    const ket = $('#izK').value.trim();
    if (!ket && jenis !== 'Libur') return toast('Keterangan wajib diisi.','err');
    loading(true);
    try{
      const r = await call('ajukanIzin', S.token, {jenis, mulai:$('#izM').value, selesai:$('#izS').value, ket});
      closeModal(); toast(r.msg); if (S.page==='home') loadHome();
    }catch(e){ toast(e.message,'err'); }
    finally{ loading(false); }
  };
}

/* ================= REKAP ================= */
function pRekap(){
  const R = S.rekap;
  if (!R.emp) R.emp = S.boot.user.id;
  if (!S.boot.isAdmin) R.emp = S.boot.user.id;
  $('#page').innerHTML = header('Rekap Absensi', 'Rekap per karyawan') + `
  <div class="sheet">
    <div class="seg" id="rkMode">
      ${['harian','mingguan','bulanan'].map(m=>`<button data-m="${m}" class="${R.mode===m?'on':''}">${m[0].toUpperCase()+m.slice(1)}</button>`).join('')}
    </div>
    <div class="filter-row">
      ${R.mode==='bulanan'
        ? `<input type="month" class="inp" id="rkRef" value="${R.ref.slice(0,7)}">`
        : `<input type="date" class="inp" id="rkRef" value="${R.ref}">`}
      ${S.boot.isAdmin ? `<select class="inp" id="rkEmp"><option value="${esc(R.emp)}">Memuat…</option></select>` : ''}
    </div>
    <div id="rkBody">${skel(3)}</div>
  </div>`;
  $('#rkMode').querySelectorAll('button').forEach(b => b.onclick = () => { R.mode = b.dataset.m; pRekap(); });
  $('#rkRef').onchange = e => { R.ref = e.target.value.length===7 ? e.target.value+'-01' : e.target.value; loadRekap(); };
  if ($('#rkEmp')) $('#rkEmp').onchange = e => { R.emp = e.target.value; loadRekap(); };
  loadRekap();
}
async function loadRekap(){
  const R = S.rekap;
  $('#rkBody').innerHTML = skel(3);
  try{
    const d = await call('getRekap', S.token, R.mode, R.ref, R.emp);
    const sel = $('#rkEmp');
    if (sel && sel.options.length <= 1 && d.karyawan.length) {
      sel.innerHTML = '<option value="ALL">Semua Karyawan</option>' + d.karyawan.map(k=>`<option value="${esc(k.id)}">${esc(k.nama)}${k.id===S.boot.user.id?' (Saya)':''}</option>`).join('');
      sel.value = R.emp;
    }
    renderRekap(d);
  }catch(e){ $('#rkBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
function renderRekap(d){
  if (!d.target) return renderRekapSemua(d);
  const t = d.totals;
  const k = d.target || d.summary[0] || {};
  let html = `
  <div class="att" style="margin-bottom:14px">
    <div class="att-h" style="margin-bottom:0"><div class="avatar sm">${esc(initials(k.nama))}</div>
      <div class="n"><b>${esc(k.nama||'-')}</b><small>${esc(k.jabatan||'')} · ${esc(k.id||'')}</small></div>
      <span class="badge b-blue">${durStr(k.menit||0)}</span></div>
  </div>
  <div class="card">
    <h3>${esc(d.label)} <small>${d.hariKerja} hari kerja</small></h3>
    <div class="stats">
      <div class="stat c-blue"><b>${t.hadir}</b><span>Hadir</span></div>
      <div class="stat c-org"><b>${t.terlambat}</b><span>Terlambat</span></div>
      <div class="stat c-red"><b>${t.alpa}</b><span>Alpa</span></div>
      <div class="stat c-pur"><b>${t.izin}</b><span>Izin</span></div>
      <div class="stat c-cyn"><b>${t.sakit}</b><span>Sakit</span></div>
      <div class="stat c-yel"><b>${t.libur||0}</b><span>Libur</span></div>
    </div>
    ${d.liburKantor && d.liburKantor.length ? `<div class="libk">${d.liburKantor.map(x=>`<div>🎉 <b>${esc(x.tglLabel)}</b> · ${esc(x.ket)}</div>`).join('')}<small>Hari libur kantor tidak dihitung hari kerja.</small></div>` : ''}
  </div>
  <div class="card">
    <h3>Laporan Teknisi <small>periode ini</small></h3>
    <div class="stats">
      <div class="stat c-grn"><b>${t.pemasangan}</b><span>Pemasangan</span></div>
      <div class="stat c-org"><b>${t.maintenance}</b><span>Maintenance</span></div>
      <div class="stat c-blue"><b>${t.lapSelesai}</b><span>Selesai</span></div>
    </div>
  </div>`;

  html += `<div class="sec-title">Detail Absensi (${d.records.length})</div>`;
  if (!d.records.length) html += `<div class="empty">${ic('empty')}<br>Belum ada data absensi pada periode ini.</div>`;
  html += d.records.map(r => `
    <div class="att">
      <div class="att-h">
        <div class="avatar sm">${esc(initials(r.nama))}</div>
        <div class="n"><b>${esc(r.nama)}</b><small>${esc(r.jabatan||r.id)}</small></div>
        <div class="letter ${statusClass(r.status)}">${letterOf(r.status)}</div>
      </div>
      <div class="ttab">
        <div class="h">Tanggal</div><div class="h">Masuk</div><div class="h">Pulang</div>
        <div class="v">${esc(r.hari.slice(0,3))}, ${esc(r.tglLabel)}</div>
        <div class="v">${hm(r.masuk)}</div><div class="v">${hm(r.pulang)}</div>
      </div>
      <div style="display:flex;justify-content:space-between;align-items:center;margin-top:10px;gap:8px">
        <span class="badge ${statusClass(r.status)}">${esc(r.status)}</span>
        <span class="muted" style="font-size:11.5px">${esc(r.durasi||'')}</span>
      </div>
      ${(r.fotoMasuk||r.fotoPulang) ? `<div class="thumbs">${fotoThumb(r.fotoMasuk,'Masuk')}${fotoThumb(r.fotoPulang,'Pulang')}</div>` : ''}
      ${r.ket ? `<div class="ket">📝 ${esc(r.ket)}</div>` : ''}
      ${(r.lokMasuk||r.lokPulang) ? `<div class="ket">📍 ${r.lokMasuk?'Masuk: '+mapLink(r.lokMasuk):''} ${r.lokPulang?' · Pulang: '+mapLink(r.lokPulang):''}</div>` : ''}
    </div>`).join('');
  $('#rkBody').innerHTML = html;
}

function renderRekapSemua(d){
  const t = d.totals, rows = d.summary.slice().sort((a,b) => b.hadir - a.hadir || a.nama.localeCompare(b.nama));
  $('#rkBody').innerHTML = `
  <div class="card">
    <h3>${esc(d.label)} <small>${d.hariKerja} hari kerja · ${rows.length} karyawan</small></h3>
    <div class="tbl-wrap"><table class="tbl" style="min-width:640px">
      <thead><tr><th>Nama</th><th class="n">Masuk</th><th class="n">Tepat Waktu</th><th class="n">Terlambat</th><th class="n">Libur</th><th class="n">Izin/Cuti</th><th class="n">Sakit</th><th class="n">Alpa</th><th class="n">Jam Kerja</th></tr></thead>
      <tbody>${rows.map(o => `<tr><td><b>${esc(o.nama)}</b><br><small class="muted">${esc(o.jabatan||'')}</small></td>
        <td class="n"><b>${o.hadir}</b></td><td class="n">${o.hadir - o.terlambat}</td><td class="n">${o.terlambat}</td><td class="n">${o.libur||0}</td>
        <td class="n">${o.izin}</td><td class="n">${o.sakit}</td><td class="n">${o.alpa}</td><td class="n">${durStr(o.menit||0)}</td></tr>`).join('')}</tbody>
      <tfoot><tr><td><b>Total</b></td><td class="n"><b>${t.hadir}</b></td><td class="n"><b>${t.hadir - t.terlambat}</b></td><td class="n"><b>${t.terlambat}</b></td><td class="n"><b>${t.libur||0}</b></td>
        <td class="n"><b>${t.izin}</b></td><td class="n"><b>${t.sakit}</b></td><td class="n"><b>${t.alpa}</b></td><td class="n"><b>${durStr(t.menit||0)}</b></td></tr></tfoot>
    </table></div>
    <small class="muted">Masuk = tepat waktu + terlambat. Pilih nama karyawan di atas untuk melihat detail hariannya.</small>
  </div>
  <div class="card">
    <h3>Laporan Teknisi <small>periode ini</small></h3>
    <div class="stats">
      <div class="stat c-grn"><b>${t.pemasangan}</b><span>Pemasangan</span></div>
      <div class="stat c-org"><b>${t.maintenance}</b><span>Maintenance</span></div>
      <div class="stat c-blue"><b>${t.lapSelesai}</b><span>Selesai</span></div>
    </div>
  </div>`;
}

/* ================= LAPORAN ================= */
function pLaporan(){
  const L = S.lap;
  $('#page').innerHTML = header('Laporan Pelanggan', 'Pemasangan & Maintenance') + `
  <div class="sheet">
    <div class="seg" id="lpJenis">
      ${[['','Semua'],['Pemasangan Baru','Pemasangan'],['Maintenance','Maintenance']].map(([v,l])=>`<button data-v="${v}" class="${L.jenis===v?'on':''}">${l}</button>`).join('')}
    </div>
    <div class="filter-row">
      <div class="inp-ic">${ic('search')}<input class="inp" id="lpQ" placeholder="Cari pelanggan / ID" value="${esc(L.q)}"></div>
      <input type="month" class="inp" id="lpBln" value="${esc(L.bulan)}" style="max-width:150px">
    </div>
    <div class="chips" id="lpSt">
      ${[['','Semua Status'],['Proses','Proses'],['Pending','Pending'],['Selesai','Selesai']].map(([v,l])=>`<button class="chip ${L.status===v?'on':''}" data-v="${v}">${l}</button>`).join('')}
    </div>
    <div id="lpBody">${skel(3)}</div>
  </div>
  <button class="fab" id="lpAdd" title="Buat laporan">${ic('plus')}</button>`;
  $('#lpJenis').querySelectorAll('button').forEach(b => b.onclick = () => { L.jenis = b.dataset.v; pLaporan(); });
  $('#lpSt').querySelectorAll('button').forEach(b => b.onclick = () => { L.status = b.dataset.v; pLaporan(); });
  $('#lpBln').onchange = e => { L.bulan = e.target.value; loadLap(); };
  let qt; $('#lpQ').oninput = e => { clearTimeout(qt); qt = setTimeout(()=>{ L.q = e.target.value; loadLap(); }, 400); };
  $('#lpAdd').onclick = () => openLapForm(null);
  loadLap();
}
let LAPS = [];
async function loadLap(){
  $('#lpBody').innerHTML = skel(3);
  try{
    const d = await call('getLaporan', S.token, S.lap);
    LAPS = d.list;
    const c = d.count;
    let html = `<div class="stats" style="margin-bottom:14px">
      <div class="stat c-grn"><b>${c.pemasangan}</b><span>Pemasangan</span></div>
      <div class="stat c-org"><b>${c.maintenance}</b><span>Maintenance</span></div>
      <div class="stat c-blue"><b>${c.selesai}</b><span>Selesai</span></div></div>`;
    if (!LAPS.length) html += `<div class="empty">${ic('empty')}<br>Belum ada laporan. Tekan tombol + untuk membuat laporan.</div>`;
    html += LAPS.map((l,i) => `
      <button class="lap ${l.jenis==='Maintenance'?'c-org':'c-grn'}" data-i="${i}">
        <div class="t"><div><b>${esc(l.namaPel)}</b><div class="id">${esc(l.id)} ${l.idPel?'· '+esc(l.idPel):''}</div></div>
          <span class="badge ${statusClass(l.status)}">${esc(l.status)}</span></div>
        <p>${esc(l.detail)}</p>
        <div class="meta">
          <span>${l.jenis==='Maintenance'?'🛠️':'📶'} ${esc(l.jenis)}${l.kategori?' · '+esc(l.kategori):''}</span>
          <span>📅 ${esc(l.tglLabel)}</span>
          ${l.foto && l.foto.length ? `<span>📷 ${l.foto.length} foto</span>` : ''}
          ${S.boot.isAdmin?`<span>👷 ${esc(l.teknisi)}</span>`:''}
        </div>
      </button>`).join('');
    $('#lpBody').innerHTML = html;
    $('#lpBody').querySelectorAll('.lap').forEach(b => b.onclick = () => openLapForm(LAPS[+b.dataset.i]));
  }catch(e){ $('#lpBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
function openLapForm(l, pre){
  const o = S.boot.opsi;
  const v = l || Object.assign({ jenis: S.lap.jenis || 'Pemasangan Baru', tanggal: S.boot.today, status:'Proses' }, pre || {});
  const tiketId = (l && l.tiketId) || (pre && pre.tiketId) || '';
  const odpV = odpParse(v);
  const f = (id, label, val, ph='', type='text') => `<div class="fld"><label>${label}</label><input class="inp" id="${id}" type="${type}" value="${esc(val||'')}" placeholder="${ph}"></div>`;
  openModal(`
    <h2>${l ? 'Detail Laporan' : 'Laporan Baru'}<button class="x" onclick="closeModal()">${ic('x','width="18"')}</button></h2>
    ${l ? `<button type="button" class="btn wa block" id="fWa" style="margin-bottom:12px">${ic('wa')} Kirim Laporan ke WhatsApp</button>` : ''}
    ${l ? `<div class="hint" style="margin:0 0 14px">${ic('doc')}<span><b>${esc(l.id)}</b> · oleh ${esc(l.teknisi)}<br>Dibuat ${esc(l.dibuat)}${l.diperbarui&&l.diperbarui!==l.dibuat?' · diperbarui '+esc(l.diperbarui):''}</span></div>` : ''}
    ${tiketId ? `<div class="hint" style="margin:0 0 14px;background:var(--red-s);color:var(--red)">${ic('ticket')}<span>Laporan untuk tiket <b>${esc(tiketId)}</b>. Status tiket ikut diperbarui saat laporan disimpan.</span></div>` : ''}
    <div class="seg" id="fJenis">${o.jenis.map(j=>`<button data-v="${j}" class="${v.jenis===j?'on':''}">${j==='Maintenance'?'Maintenance':'Pemasangan'}</button>`).join('')}</div>
    <div class="row2">
      ${f('fTgl','Tanggal',v.tanggal,'','date')}
      <div class="fld"><label>Status</label><select class="inp" id="fSt">${o.status.map(s=>`<option ${v.status===s?'selected':''}>${s}</option>`).join('')}</select></div>
    </div>
    <div class="fld" id="wKat"><label>Kategori Gangguan</label><select class="inp" id="fKat"><option value="">— Pilih —</option>${o.kategori.map(k=>`<option ${v.kategori===k?'selected':''}>${k}</option>`).join('')}</select></div>
    <div id="wPel">
    <div class="row2">${f('fIdP','ID Pelanggan',v.idPel,'BN-00123')}${f('fHp','No HP Pelanggan',v.hpPel,'08xxxx','tel')}</div>
    ${f('fNama','Nama Pelanggan *',v.namaPel,'Nama lengkap')}
    <div class="fld"><label>Alamat *</label><textarea class="inp" id="fAl" style="min-height:64px" placeholder="Alamat lengkap pemasangan">${esc(v.alamat||'')}</textarea></div>
    <div class="row2">${f('fPkt','Paket / Layanan',v.paket,'20 Mbps')}${f('fOdp','ODP',v.odp,'ODP-XX-01')}</div>
    </div>
    <div id="wOdp" class="hide">
    ${f('oNama','Nama ODP *',odpV.nama,'contoh: ODP CBD-01')}
    ${f('oArea','Area ODP *',odpV.area,'contoh: Cibedug RW 13')}
    <div class="fld"><label>Hasil Pengecekan</label>
      ${ODP_CEK.map((c,i)=>`<label style="display:flex;align-items:center;gap:10px;padding:9px 2px;font-weight:500;color:inherit"><input type="checkbox" id="oCek${i}" style="width:20px;height:20px;flex:none" ${odpV.cek[i]?'checked':''}> ${c}</label>`).join('')}
    </div>
    ${f('oPort','Port Terpakai / Total',odpV.port,'contoh: 6/8')}
    </div>
    <div class="row2">${f('fSn','SN Perangkat',v.sn,'ZTEG...')}${f('fRed','Redaman (dBm)',v.redaman,'-19.5')}</div>
    <div class="fld"><label id="lDet">Detail Pekerjaan / Keluhan *</label><textarea class="inp" id="fDet" placeholder="Jelaskan pekerjaan atau keluhan pelanggan">${esc(odpV.isOdp ? odpV.catatan : (v.detail||''))}</textarea></div>
    <div class="fld"><label>Tindakan / Hasil</label><textarea class="inp" id="fTin" placeholder="Apa yang dikerjakan & hasilnya">${esc(v.tindakan||'')}</textarea></div>
    ${f('fMat','Material Digunakan',v.material,'Kabel drop 80m, ONT 1, Patchcord 1')}
    <div class="fld"><label id="lFoto">Foto Bukti</label>
      <div class="pgrid" id="pGrid"></div>
      <p class="muted" id="pHint" style="font-size:11.5px;margin-top:6px"></p>
      <input type="file" id="pCam" accept="image/*" capture="environment" class="hide">
      <input type="file" id="pGal" accept="image/*" multiple class="hide">
    </div>
    <div class="fld"><label>Koordinat Lokasi</label>
      <div style="display:flex;gap:8px"><input class="inp" id="fKoor" value="${esc(v.koordinat||'')}" placeholder="-6.2,106.8">
      <button type="button" class="btn soft" id="fGps" style="flex:none;padding:0 14px;height:46px">${ic('pin')}</button></div>
      ${v.koordinat?`<div style="font-size:12px;margin-top:6px">${mapLink(v.koordinat)}</div>`:''}
    </div>
    <div class="fld"><label>Teknisi</label><input class="inp" value="${esc((l && l.teknisi) || S.boot.user.nama)}" readonly style="background:#F2F4FB"></div>
    <button class="btn pri block" id="fSave" style="margin-top:6px">${l?'Simpan Perubahan':'Simpan Laporan'}</button>`);
  let jenis = v.jenis;
  const MAXF = S.boot.settings.maxFotoLap || 6, WAJIBF = S.boot.settings.wajibFotoLap !== false;
  const P = { lama: (l && l.foto) ? l.foto.slice() : [], baru: [] };
  const renderP = () => {
    const n = P.lama.length + P.baru.length;
    $('#pGrid').innerHTML =
      P.lama.map((u,i)=>`<div class="pitem">${fotoThumb(u, 'Foto ' + (i+1))}<button type="button" class="pdel" data-t="lama" data-i="${i}">×</button></div>`).join('') +
      P.baru.map((d,i)=>`<div class="pitem"><a class="thumb"><img src="${d}" alt=""><span>Baru</span></a><button type="button" class="pdel" data-t="baru" data-i="${i}">×</button></div>`).join('') +
      (n < MAXF ? `<button type="button" class="padd" id="pAddCam">${ic('cam')}<span>Kamera</span></button>
                   <button type="button" class="padd" id="pAddGal">${ic('img')}<span>Galeri</span></button>` : '');
    $('#lFoto').innerHTML = `Foto Bukti ${WAJIBF?'*':''} <span class="muted">(${n}/${MAXF})</span>`;
    $('#pGrid').querySelectorAll('.pdel').forEach(b => b.onclick = () => { P[b.dataset.t].splice(+b.dataset.i,1); renderP(); });
    if ($('#pAddCam')) $('#pAddCam').onclick = () => { $('#pCam').value=''; $('#pCam').click(); };
    if ($('#pAddGal')) $('#pAddGal').onclick = () => { $('#pGal').value=''; $('#pGal').click(); };
  };
  const addFiles = async files => {
    const list = Array.from(files || []).filter(f => /^image\//.test(f.type) || /\.(jpe?g|png|webp|heic)$/i.test(f.name));
    const room = MAXF - P.lama.length - P.baru.length;
    if (list.length > room) toast(`Maksimal ${MAXF} foto. ${list.length - room} foto tidak ditambahkan.`, 'warn');
    if (!list.length) return;
    loading(true);
    let koor = $('#fKoor').value.trim();
    if (!koor) { koor = await getLoc(); if (koor) $('#fKoor').value = koor; }
    for (const f of list.slice(0, room)) {
      try { P.baru.push(await makeEvidence(f, { id: l ? l.id : 'Laporan baru', jenis, pel: isOdp() ? $('#oNama').value.trim() : $('#fNama').value.trim(), koor })); }
      catch(e){ toast('Gagal memproses foto: ' + e.message, 'err'); }
    }
    loading(false); renderP();
  };
  if ($('#fWa')) $('#fWa').onclick = () => openWaShare(l, []);
  $('#pCam').onchange = e => addFiles(e.target.files);
  $('#pGal').onchange = e => addFiles(e.target.files);
  const isOdp = () => jenis==='Maintenance' && $('#fKat').value===KAT_ODP;
  const syncJ = () => {
    $('#wKat').classList.toggle('hide', jenis!=='Maintenance');
    const odp = isOdp();
    $('#wPel').classList.toggle('hide', odp); $('#wOdp').classList.toggle('hide', !odp);
    $('#fSn').closest('.fld').classList.toggle('hide', odp);
    $('#fRed').previousElementSibling.textContent = odp ? 'Redaman Port ODP (dBm)' : 'Redaman (dBm)';
    $('#fDet').placeholder = odp ? 'Temuan di ODP, misalnya kabel kendur atau port rusak' : 'Jelaskan pekerjaan atau keluhan pelanggan';
    if (odp) { $('#lDet').textContent = 'Catatan / Temuan'; $('#pHint').textContent = 'Saran: foto ODP sebelum & sesudah dibersihkan, susunan patchcore, kunci ODP, dan hasil ukur redaman.'; return; }
    $('#lDet').textContent = jenis==='Maintenance' ? 'Keluhan / Gangguan *' : 'Detail Pemasangan *';
    $('#pHint').textContent = jenis==='Maintenance'
      ? 'Saran: foto kondisi sebelum & sesudah perbaikan, perangkat, dan hasil tes kecepatan/redaman.'
      : 'Saran: foto rumah pelanggan, ONT/router terpasang, ODP, redaman, dan hasil tes kecepatan.';
  };
  renderP();
  syncJ();
  $('#fKat').onchange = syncJ;
  $('#fJenis').querySelectorAll('button').forEach(b => b.onclick = () => {
    jenis = b.dataset.v; $('#fJenis').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); syncJ();
  });
  $('#fGps').onclick = async () => {
    loading(true); const c = await getLoc(); loading(false);
    if (c) { $('#fKoor').value = c; toast('Lokasi berhasil diambil.'); } else toast('Gagal mengambil lokasi. Pastikan GPS & izin lokasi aktif.','err');
  };
  $('#fSave').onclick = async () => {
    const d = { id: l ? l.id : '', jenis, tanggal:$('#fTgl').value, status:$('#fSt').value, kategori:$('#fKat').value,
      idPel:$('#fIdP').value, hpPel:$('#fHp').value, namaPel:$('#fNama').value, alamat:$('#fAl').value, paket:$('#fPkt').value,
      odp:$('#fOdp').value, sn:$('#fSn').value, redaman:$('#fRed').value, detail:$('#fDet').value, tindakan:$('#fTin').value,
      material:$('#fMat').value, koordinat:$('#fKoor').value, fotoLama: P.lama, fotoBaru: P.baru, tiketId };
    if (isOdp()) {
      const nm = $('#oNama').value.trim(), ar = $('#oArea').value.trim();
      if (!nm || !ar) return toast('Isi Nama ODP dan Area ODP.','err');
      Object.assign(d, { namaPel: nm, alamat: ar, odp: nm, idPel:'', hpPel:'', paket:'', sn:'',
        detail: odpDetail(ODP_CEK.map((c,i) => $('#oCek'+i).checked), $('#oPort').value.trim(), $('#fDet').value.trim()) });
    }
    if (!d.namaPel.trim() || !d.alamat.trim() || !d.detail.trim()) return toast('Lengkapi kolom bertanda *.','err');
    if (WAJIBF && !P.lama.length && !P.baru.length) return toast('Foto bukti wajib dilampirkan (minimal 1 foto).','err');
    loading(true, P.baru.length ? `Mengunggah ${P.baru.length} foto…` : '');
    try{
      const r = await call('saveLaporan', S.token, d);
      const files = P.baru.map((u,i) => dataUrlToFile(u, `${r.id}_${i+1}.jpg`));
      closeModal(); toast(r.msg); if (S.page==='laporan') loadLap();
      if (r.lap) setTimeout(() => openWaShare(r.lap, files, true), 350);
    }
    catch(e){ toast(e.message,'err'); }
    finally{ loading(false); }
  };
}

/* ================= PERAWATAN ODP ================= */
const KAT_ODP = 'Perawatan / Pengecekan ODP';
const ODP_CEK = ['Kondisi ODP bersih', 'Kabel patchcore rapi', 'ODP terkunci', 'Box / cover ODP tidak rusak', 'Label port jelas terbaca'];
function odpDetail(cek, port, catatan){
  return ['Pengecekan ODP:'].concat(ODP_CEK.map((c,i) => (cek[i] ? '✅ ' : '❌ ') + c))
    .concat(port ? ['Port terpakai: ' + port] : []).concat(catatan ? ['Catatan: ' + catatan] : []).join('\n');
}
function odpParse(v){
  const isOdp = v.jenis === 'Maintenance' && v.kategori === KAT_ODP, t = isOdp ? String(v.detail||'') : '';
  const cek = ODP_CEK.map(c => t.indexOf('✅ ' + c) >= 0);
  const port = (t.match(/Port terpakai: (.*)/) || [])[1] || '';
  const catatan = (t.match(/Catatan: ([\s\S]*)/) || [])[1] || '';
  return { isOdp, nama: isOdp ? (v.odp || v.namaPel || '') : '', area: isOdp ? (v.alamat || '') : '', cek, port, catatan };
}

/* ================= KIRIM KE WHATSAPP ================= */
const normWa = v => { let n = String(v||'').replace(/\D/g,''); if (!n) return ''; if (n[0]==='0') n = '62'+n.slice(1); else if (n[0]==='8') n = '62'+n; return n.length >= 10 ? n : ''; };
function waText(l){
  const company = (S.boot.settings.company || 'Bara Net').toUpperCase();
  const mtc = l.jenis === 'Maintenance';
  const L = [];
  L.push(`*LAPORAN ${mtc ? 'MAINTENANCE' : 'PEMASANGAN BARU'} — ${company}*`);
  L.push('');
  L.push(`🆔 ID Laporan : ${l.id}`);
  L.push(`📅 Tanggal    : ${fmtTgl(l.tanggal)}`);
  L.push(`📌 Status     : *${l.status}*`);
  if (l.tiketId) L.push(`🎫 No. Tiket  : ${l.tiketId}`);
  L.push('');
  if (mtc && l.kategori === KAT_ODP) {
    L.push('*Data ODP*');
    L.push(`📦 Nama ODP : ${l.odp || l.namaPel}`);
    L.push(`📍 Area ODP : ${l.alamat}`);
    if (l.redaman) L.push(`📶 Redaman  : ${l.redaman} dBm`);
    L.push(''); L.push('*Hasil Perawatan / Pengecekan ODP*');
    L.push(String(l.detail || '-').replace(/^Pengecekan ODP:\n/, ''));
    if (l.tindakan) { L.push(''); L.push('*Tindakan / Hasil*'); L.push(l.tindakan); }
    if (l.material) { L.push(''); L.push(`🧰 Material : ${l.material}`); }
    if (l.koordinat) { L.push(''); L.push(`📍 Lokasi : https://maps.google.com/?q=${String(l.koordinat).replace(/\s+/g,"")}`); }
    if (l.foto && l.foto.length) { L.push(''); L.push(`📷 *Foto Bukti (${l.foto.length})*`); l.foto.forEach((u,i) => L.push(`${i+1}. ${u}`)); }
    L.push('');
    L.push(`👷 Teknisi : ${l.teknisi || S.boot.user.nama}`);
    L.push(`_Dikirim dari Aplikasi Presensi ${S.boot.settings.company || 'Bara Net'}_`);
    return L.join('\n');
  }
  L.push('*Data Pelanggan*');
  L.push(`👤 Nama   : ${l.namaPel}${l.idPel ? ' (' + l.idPel + ')' : ''}`);
  if (l.hpPel) L.push(`📞 No HP  : ${l.hpPel}`);
  L.push(`🏠 Alamat : ${l.alamat}`);
  if (l.paket) L.push(`📦 Paket  : ${l.paket}`);
  if (mtc && l.kategori) L.push(`⚠️ Gangguan : ${l.kategori}`);
  const teknis = [l.odp && `ODP: ${l.odp}`, l.sn && `SN: ${l.sn}`, l.redaman && `Redaman: ${l.redaman} dBm`].filter(Boolean);
  if (teknis.length) { L.push(''); L.push('*Data Teknis*'); teknis.forEach(t => L.push('• ' + t)); }
  L.push('');
  L.push(`*${mtc ? 'Keluhan / Gangguan' : 'Detail Pemasangan'}*`);
  L.push(l.detail || '-');
  if (l.tindakan) { L.push(''); L.push('*Tindakan / Hasil*'); L.push(l.tindakan); }
  if (l.material) { L.push(''); L.push(`🧰 Material : ${l.material}`); }
  if (l.koordinat) { L.push(''); L.push(`📍 Lokasi : https://maps.google.com/?q=${String(l.koordinat).replace(/\s+/g,"")}`); }
  if (l.foto && l.foto.length) { L.push(''); L.push(`📷 *Foto Bukti (${l.foto.length})*`); l.foto.forEach((u,i) => L.push(`${i+1}. ${u}`)); }
  L.push('');
  L.push(`👷 Teknisi : ${l.teknisi || S.boot.user.nama}`);
  L.push(`_Dikirim dari Aplikasi Presensi ${S.boot.settings.company || 'Bara Net'}_`);
  return L.join('\n');
}
function dataUrlToFile(u, name){
  const [h, b64] = u.split(','); const bin = atob(b64); const arr = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) arr[i] = bin.charCodeAt(i);
  return new File([arr], name, { type: (h.match(/data:(.*?);/)||[])[1] || 'image/jpeg' });
}
function openWa(num, text){
  const url = num ? `https://wa.me/${num}?text=${encodeURIComponent(text)}` : `https://wa.me/?text=${encodeURIComponent(text)}`;
  window.open(url, '_blank', 'noopener') || (location.href = url);
}
/** Jendela kirim WhatsApp umum. opt = { info, text, targets:[{label, num, text}], files } */
function waModal(opt){
  const text = opt.text;
  const files = opt.files || [];
  const canFiles = files.length && navigator.canShare && navigator.canShare({ files, text });
  const targets = (opt.targets || []).filter(t => t.num);
  openModal(`
    <h2>Kirim ke WhatsApp<button class="x" onclick="closeModal()">${ic('x','width="18"')}</button></h2>
    ${opt.info ? `<div class="hint" style="margin:0 0 14px;background:var(--grn-s);color:#15803D">${ic('doc')}<span>${opt.info}</span></div>` : ''}
    <div class="wa-prev" id="waPrev">${esc(text)}</div>
    <div class="wa-opts">
      ${canFiles ? `<button class="btn wa block" id="waFiles">${ic('wa')} Kirim + ${files.length} Foto <small>(pilih WhatsApp)</small></button>` : ''}
      <button class="btn ${canFiles ? 'wa-soft' : 'wa'} block" id="waPick">${ic('wa')} Pilih Kontak / Grup WhatsApp</button>
      ${targets.map((t,i)=>`<button class="btn wa-soft block" data-wa="${i}">${ic('wa')} ${esc(t.label)} <small>+${esc(t.num)}</small></button>`).join('')}
      <button class="btn ghost block" id="waCopy">${ic('doc')} Salin Teks</button>
    </div>
    ${opt.note ? `<p class="muted" style="font-size:11.5px;text-align:center;margin-top:10px">${opt.note}</p>` : ''}`);
  $('#waPick').onclick = () => openWa('', text);
  document.querySelectorAll('[data-wa]').forEach(b => b.onclick = () => { const t = targets[+b.dataset.wa]; openWa(t.num, t.text || text); });
  if ($('#waFiles')) $('#waFiles').onclick = async () => {
    try { await navigator.share({ files, text }); }
    catch(e){ if (e.name !== 'AbortError') { toast('Berbagi foto tidak didukung, mengirim teks saja.','warn'); openWa('', text); } }
  };
  $('#waCopy').onclick = async () => {
    try { await navigator.clipboard.writeText(text); toast('Teks disalin.'); }
    catch(e){ const r = document.createRange(); r.selectNodeContents($('#waPrev')); const sl = getSelection(); sl.removeAllRanges(); sl.addRange(r); toast('Tekan Salin pada teks yang terpilih.','warn'); }
  };
}
function openWaShare(l, files, afterSave){
  waModal({
    info: afterSave ? `Laporan <b>${esc(l.id)}</b> tersimpan. Kirim sekarang ke WhatsApp?` : '',
    text: waText(l), files,
    targets: [
      { label: 'Kirim ke Admin/NOC', num: S.boot.settings.waLaporan },
      { label: 'Kirim ke Pelanggan', num: normWa(l.hpPel) }
    ],
    note: 'Foto bukti ikut terkirim sebagai link Google Drive di dalam pesan.'
  });
}

/* ================= TIKET MAINTENANCE ================= */
const PRIO_C = { Darurat:'c-red', Tinggi:'c-org', Sedang:'c-blue', Rendah:'c-grn' };
let TKTS = [], TEKNISI = [];
function umur(t){
  const d = new Date(`${t.tanggal}T${t.jam||'00:00'}:00+07:00`), m = Math.max(0, Math.round((now() - d) / 60000));
  if (m < 60) return `${m} menit lalu`; if (m < 1440) return `${Math.floor(m/60)} jam lalu`; return `${Math.floor(m/1440)} hari lalu`;
}
function pTiket(){
  const T = S.tkt;
  $('#page').innerHTML = header('Tiket Gangguan', 'Komplain pelanggan untuk tim teknisi') + `
  <div class="sheet">
    <div class="chips" id="tkTab">
      ${[['aktif','Aktif'],['saya','Tiket Saya'],['selesai','Selesai'],['semua','Semua']].map(([v,l])=>`<button class="chip ${T.tampil===v?'on':''}" data-v="${v}">${l}</button>`).join('')}
    </div>
    <div class="inp-ic" style="margin-bottom:14px">${ic('search')}<input class="inp" id="tkQ" placeholder="Cari pelanggan, ID tiket, alamat…" value="${esc(T.q)}"></div>
    <div id="tkBody">${skel(3)}</div>
  </div>
  <button class="fab" id="tkAdd" title="Buat tiket" style="background:var(--red);box-shadow:0 10px 24px rgba(239,68,68,.35)">${ic('plus')}</button>`;
  $('#tkTab').querySelectorAll('button').forEach(b => b.onclick = () => { T.tampil = b.dataset.v; pTiket(); });
  let qt; $('#tkQ').oninput = e => { clearTimeout(qt); qt = setTimeout(()=>{ T.q = e.target.value; loadTiket(); }, 400); };
  $('#tkAdd').onclick = () => openTiket(null);
  loadTiket();
}
async function loadTiket(){
  $('#tkBody').innerHTML = skel(3);
  try{
    const d = await call('getTiket', S.token, S.tkt);
    TKTS = d.list; TEKNISI = d.teknisi; const c = d.count;
    S.tiketBadge = c.open + c.dikerjakan + c.pending; renderNav();
    let html = `<div class="stats" style="margin-bottom:14px">
      <div class="stat c-red"><b>${c.open}</b><span>Open</span></div>
      <div class="stat c-blue"><b>${c.dikerjakan}</b><span>Dikerjakan</span></div>
      <div class="stat c-org"><b>${c.pending}</b><span>Pending</span></div></div>`;
    if (c.saya && S.tkt.tampil !== 'saya') html += `<button class="hint" style="width:100%;text-align:left;margin:0 0 14px" id="tkMine">${ic('ticket')}<span>Ada <b>${c.saya} tiket aktif</b> yang ditugaskan ke Anda. Ketuk untuk melihat.</span></button>`;
    if (!TKTS.length) html += `<div class="empty">${ic('empty')}<br>Tidak ada tiket. Tekan tombol + untuk membuat tiket dari komplain pelanggan.</div>`;
    html += TKTS.map((t,i) => `
      <button class="lap ${PRIO_C[t.prioritas]||'c-blue'}" data-i="${i}">
        <div class="t"><div><b>${esc(t.namaPel)}</b><div class="id">${esc(t.id)}${t.idPel?' · '+esc(t.idPel):''}</div></div>
          <span class="badge ${statusClass(t.status)}">${esc(t.status)}</span></div>
        <p>${esc(t.keluhan)}</p>
        <div class="meta">
          <span class="prio ${PRIO_C[t.prioritas]||''}">● ${esc(t.prioritas)}</span>
          ${t.kategori?`<span>⚠️ ${esc(t.kategori)}</span>`:''}
          <span>🕒 ${esc(umur(t))}</span>
          <span>${t.teknisi ? '👷 ' + esc(t.teknisi) : '<b style="color:var(--red)">Belum ada teknisi</b>'}</span>
          ${t.laporanId?`<span>📄 ${esc(t.laporanId)}</span>`:''}
        </div>
      </button>`).join('');
    $('#tkBody').innerHTML = html;
    if ($('#tkMine')) $('#tkMine').onclick = () => { S.tkt.tampil = 'saya'; pTiket(); };
    $('#tkBody').querySelectorAll('.lap').forEach(b => b.onclick = () => openTiket(TKTS[+b.dataset.i]));
  }catch(e){ $('#tkBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}
async function ensureTeknisi(){
  if (TEKNISI.length) return;
  try { const d = await call('getTiket', S.token, {tampil:'aktif', q:'#none#'}); TEKNISI = d.teknisi; } catch(e){}
}
async function openTiket(t){
  if (!TEKNISI.length) { loading(true); await ensureTeknisi(); loading(false); }
  const o = S.boot.opsi, me = S.boot.user;
  const v = t || { prioritas:'Sedang', status:'Open' };
  const mine = t && t.teknisiId && t.teknisiId.toUpperCase() === me.id.toUpperCase();
  const canEdit = !t || S.boot.isAdmin || !t.teknisiId || mine || (t.pelaporId||'').toUpperCase() === me.id.toUpperCase();
  const aktif = !t || ['Open','Dikerjakan','Pending'].includes(t.status);
  const f = (id, label, val, ph='', type='text') => `<div class="fld"><label>${label}</label><input class="inp" id="${id}" type="${type}" value="${esc(val||'')}" placeholder="${ph}" ${canEdit?'':'disabled'}></div>`;
  openModal(`
    <h2>${t ? 'Tiket ' + esc(t.id) : 'Tiket Baru'}<button class="x" onclick="closeModal()">${ic('x','width="18"')}</button></h2>
    ${t ? `<div class="tk-head">
        <span class="badge ${statusClass(t.status)}">${esc(t.status)}</span>
        <span class="muted">Dilaporkan ${esc(t.pelapor||'-')} · ${esc(t.tglLabel)} ${esc(t.jam)} (${esc(umur(t))})</span>
      </div>
      <div class="tk-act">
        <button type="button" class="btn wa" id="tWa">${ic('wa')} Share WA</button>
        ${aktif && !mine ? `<button type="button" class="btn pri" id="tAmbil">${ic('tool')} Ambil Tiket</button>` : ''}
        ${!t.laporanId && t.status !== 'Batal' && (mine || S.boot.isAdmin) ? `<button type="button" class="btn soft" id="tLap">${ic('doc')} Buat Laporan</button>` : ''}
      </div>
      ${t.laporanId ? `<div class="hint" style="margin:0 0 14px">${ic('doc')}<span>Laporan maintenance: <b>${esc(t.laporanId)}</b>${t.selesai?` · selesai ${esc(t.selesai)}`:''}</span></div>` : ''}
      ${!canEdit ? `<div class="hint" style="margin:0 0 14px;background:var(--org-s);color:#B45309">${ic('user')}<span>Tiket ditangani <b>${esc(t.teknisi)}</b>. Anda hanya dapat melihat.</span></div>` : ''}` : ''}
    <div class="fld"><label>Prioritas</label>
      <div class="seg prio-seg" id="tPrio">${o.prioritas.map(p=>`<button type="button" data-v="${p}" class="${v.prioritas===p?'on':''} ${PRIO_C[p]}" ${canEdit?'':'disabled'}>${p}</button>`).join('')}</div></div>
    <div class="row2">
      <div class="fld"><label>Kategori Gangguan</label><select class="inp" id="tKat" ${canEdit?'':'disabled'}><option value="">— Pilih —</option>${o.kategori.map(k=>`<option ${v.kategori===k?'selected':''}>${k}</option>`).join('')}</select></div>
      ${f('tIdP','ID Pelanggan',v.idPel,'BN-00123')}
    </div>
    ${f('tNama','Nama Pelanggan *',v.namaPel,'Nama lengkap')}
    <div class="row2">${f('tHp','No HP / WA Pelanggan',v.hpPel,'08xxxx','tel')}${f('tPkt','Paket / Layanan',v.paket,'20 Mbps')}</div>
    <div class="fld"><label>Alamat *</label><textarea class="inp" id="tAl" style="min-height:60px" placeholder="Alamat lengkap pelanggan" ${canEdit?'':'disabled'}>${esc(v.alamat||'')}</textarea></div>
    <div class="fld"><label>Keluhan Pelanggan *</label><textarea class="inp" id="tKel" placeholder="Contoh: Internet mati sejak pagi, lampu LOS merah" ${canEdit?'':'disabled'}>${esc(v.keluhan||'')}</textarea></div>
    <div class="fld"><label>Koordinat Lokasi</label>
      <div style="display:flex;gap:8px"><input class="inp" id="tKoor" value="${esc(v.koordinat||'')}" placeholder="-6.2,106.8" ${canEdit?'':'disabled'}>
      ${canEdit?`<button type="button" class="btn soft" id="tGps" style="flex:none;padding:0 14px;height:46px">${ic('pin')}</button>`:''}</div>
      ${v.koordinat?`<div style="font-size:12px;margin-top:6px">${mapLink(v.koordinat)}</div>`:''}</div>
    <div class="row2">
      <div class="fld"><label>Teknisi</label><select class="inp" id="tTek" ${canEdit?'':'disabled'}><option value="">— Belum ditugaskan —</option>${TEKNISI.map(k=>`<option value="${esc(k.id)}" ${(v.teknisiId||'').toUpperCase()===k.id.toUpperCase()?'selected':''}>${esc(k.nama)}</option>`).join('')}</select></div>
      <div class="fld"><label>Status</label><select class="inp" id="tSt" ${canEdit?'':'disabled'}>${o.statusTiket.map(x=>`<option ${v.status===x?'selected':''}>${x}</option>`).join('')}</select></div>
    </div>
    ${t ? `<div class="fld"><label>Catatan Teknisi</label><textarea class="inp" id="tCat" style="min-height:60px" placeholder="Progres / kendala di lapangan" ${canEdit?'':'disabled'}>${esc(v.catatan||'')}</textarea></div>` : ''}
    ${canEdit ? `<button class="btn ${t?'pri':'red-solid'} block" id="tSave">${t?'Simpan Perubahan':'Buat Tiket'}</button>` : ''}`);
  let prio = v.prioritas;
  $('#tPrio').querySelectorAll('button').forEach(b => b.onclick = () => { prio = b.dataset.v; $('#tPrio').querySelectorAll('button').forEach(x=>x.classList.toggle('on',x===b)); });
  if ($('#tGps')) $('#tGps').onclick = async () => { loading(true); const c = await getLoc(); loading(false); if (c) { $('#tKoor').value = c; toast('Lokasi berhasil diambil.'); } else toast('Gagal mengambil lokasi.','err'); };
  if ($('#tWa')) $('#tWa').onclick = () => openTiketShare(t);
  if ($('#tLap')) $('#tLap').onclick = () => { closeModal(); setTimeout(() => openLapForm(null, {
      jenis:'Maintenance', tiketId:t.id, idPel:t.idPel, namaPel:t.namaPel, hpPel:t.hpPel, alamat:t.alamat, paket:t.paket,
      kategori:t.kategori, detail:t.keluhan, tindakan:t.catatan, koordinat:t.koordinat, status:'Selesai' }), 300); };
  if ($('#tAmbil')) $('#tAmbil').onclick = async () => {
    loading(true);
    try { const r = await call('saveTiket', S.token, { id:t.id, ambil:true }); closeModal(); toast(r.msg); if (S.page==='tiket') loadTiket(); setTimeout(()=>openTiket(r.tiket), 350); }
    catch(e){ toast(e.message,'err'); } finally { loading(false); }
  };
  if ($('#tSave')) $('#tSave').onclick = async () => {
    const d = { id: t ? t.id : '', prioritas: prio, kategori:$('#tKat').value, idPel:$('#tIdP').value, namaPel:$('#tNama').value,
      hpPel:$('#tHp').value, paket:$('#tPkt').value, alamat:$('#tAl').value, keluhan:$('#tKel').value, koordinat:$('#tKoor').value,
      teknisiId:$('#tTek').value, status:$('#tSt').value, catatan: $('#tCat') ? $('#tCat').value : '' };
    if (!d.namaPel.trim() || !d.alamat.trim() || !d.keluhan.trim()) return toast('Lengkapi nama, alamat, dan keluhan pelanggan.','err');
    loading(true);
    try{
      const r = await call('saveTiket', S.token, d);
      closeModal(); toast(r.msg); if (S.page==='tiket') loadTiket(); else if (S.page==='home') loadHome();
      if (!t && r.tiket) setTimeout(() => openTiketShare(r.tiket, true), 350);
    }catch(e){ toast(e.message,'err'); }
    finally{ loading(false); }
  };
}
function tiketText(t){
  const company = (S.boot.settings.company || 'Bara Net').toUpperCase();
  const pr = { Darurat:'🔴', Tinggi:'🟠', Sedang:'🔵', Rendah:'🟢' }[t.prioritas] || '🔵';
  const L = [
    `*🎫 TIKET GANGGUAN — ${company}*`, '',
    `🆔 No. Tiket : ${t.id}`,
    `📅 Masuk     : ${fmtTgl(t.tanggal)} ${t.jam||''} WIB`,
    `${pr} Prioritas : *${t.prioritas}*`,
    `📌 Status    : *${t.status}*`, '',
    '*Data Pelanggan*',
    `👤 Nama   : ${t.namaPel}${t.idPel ? ' (' + t.idPel + ')' : ''}`
  ];
  if (t.hpPel) L.push(`📞 No HP  : ${t.hpPel}`);
  L.push(`🏠 Alamat : ${t.alamat}`);
  if (t.paket) L.push(`📦 Paket  : ${t.paket}`);
  if (t.koordinat) L.push(`📍 Maps   : https://maps.google.com/?q=${String(t.koordinat).replace(/\s+/g,'')}`);
  L.push('', `*Keluhan${t.kategori ? ' — ' + t.kategori : ''}*`, t.keluhan || '-', '');
  L.push(`👷 Teknisi : ${t.teknisi || '_belum ditugaskan_'}`);
  if (t.catatan) L.push(`📝 Catatan : ${t.catatan}`);
  if (t.laporanId) L.push(`📄 Laporan : ${t.laporanId}`);
  L.push(`🗣️ Pelapor : ${t.pelapor || S.boot.user.nama}`);
  if (['Open','Dikerjakan'].includes(t.status) && !t.teknisi) L.push('', '_Mohon teknisi yang tersedia segera mengambil tiket ini di aplikasi._');
  return L.join('\n');
}
function tiketTextPelanggan(t){
  const c = S.boot.settings.company || 'Bara Net';
  const st = {
    Open: 'sudah kami terima dan akan segera ditindaklanjuti oleh tim teknisi kami.',
    Dikerjakan: `sedang ditangani oleh teknisi kami${t.teknisi ? ' (' + t.teknisi + ')' : ''}.`,
    Pending: 'sedang dalam proses dan menunggu tindak lanjut. Kami akan mengabari Anda kembali.',
    Selesai: 'telah *selesai* ditangani. Silakan cek kembali koneksi internet Anda.',
    Batal: 'telah dibatalkan.'
  }[t.status] || 'sedang kami proses.';
  return [
    `Halo Bapak/Ibu *${t.namaPel}*,`, '',
    `Terima kasih telah menghubungi *${c}*. Keluhan Anda dengan nomor tiket *${t.id}* ${st}`, '',
    `Keluhan: ${t.keluhan}`, '',
    t.status === 'Selesai' ? 'Bila masih ada kendala, silakan balas pesan ini dengan menyebutkan nomor tiket.' : 'Mohon kesediaannya menunggu. Bila ada informasi tambahan, silakan balas pesan ini.',
    '', `Salam,`, `Tim ${c}`
  ].join('\n');
}
function openTiketShare(t, afterSave){
  const tek = TEKNISI.find(k => k.id.toUpperCase() === (t.teknisiId||'').toUpperCase());
  waModal({
    info: afterSave ? `Tiket <b>${esc(t.id)}</b> dibuat. Bagikan ke grup teknisi sekarang?` : '',
    text: tiketText(t),
    targets: [
      { label: 'Kirim ke Teknisi ' + (t.teknisi || ''), num: tek ? tek.hp : '' },
      { label: 'Kirim ke Admin/NOC', num: S.boot.settings.waLaporan },
      { label: 'Kabari Pelanggan', num: normWa(t.hpPel), text: tiketTextPelanggan(t) }
    ],
    note: '"Kabari Pelanggan" mengirim pesan khusus yang sopan untuk pelanggan (nomor tiket & status).'
  });
}

/* ================= PROFIL ================= */
function pProfil(){
  const u = S.boot.user;
  const rows = [
    ['ID Karyawan',u.id],['Nama Lengkap',u.nama],['Tanggal Lahir',fmtTgl(u.tglLahir)],['Jenis Kelamin',u.jk],
    ['Jabatan',u.jabatan],['Divisi',u.divisi],['No HP',u.hp],['Email',u.email],['Alamat',u.alamat],
    ['Tanggal Bergabung',fmtTgl(u.tglBergabung)],['Status',u.status],['Hak Akses',u.role]
  ];
  $('#page').innerHTML = `
  <div class="top" style="padding-bottom:56px"><div class="phead">
    <div class="avatar">${esc(initials(u.nama))}</div>
    <h1>${esc(u.nama)}</h1><small>${esc(u.jabatan||'-')} · ${esc(u.id)}</small>
  </div></div>
  <div class="sheet">
    <div class="card"><h3>Informasi Karyawan</h3>
      ${rows.map(([k,v])=>`<div class="kv"><span>${k}</span><b>${esc(v||'-')}</b></div>`).join('')}
    </div>
    <div class="card"><h3>Jadwal Kerja</h3>
      <div class="kv"><span>Jam Masuk</span><b>${esc(S.boot.settings.jamMasuk)}</b></div>
      <div class="kv"><span>Jam Pulang</span><b>${esc(S.boot.settings.jamPulang)}</b></div>
      <div class="kv"><span>Toleransi</span><b>${S.boot.settings.toleransi} menit</b></div>
      <div class="kv"><span>Hari Kerja</span><b>${S.boot.settings.hariKerja.map(n=>HR[n%7]).join(', ')}</b></div>
    </div>
    <p class="muted" style="font-size:11.5px;text-align:center;margin:-2px 10px 14px">Data salah? Hubungi admin untuk memperbarui di spreadsheet.</p>
    <button class="btn red block" id="bOutApp">${ic('logout')} Keluar</button>
  </div>`;
  $('#bOutApp').onclick = () => doLogout();
}

/* ================= TIM (ADMIN) ================= */
async function pTim(){
  $('#page').innerHTML = header('Data Karyawan', 'Status kehadiran hari ini', `<a class="ibtn" href="${esc(S.boot.sheetUrl)}" target="_blank" title="Buka spreadsheet">${ic('sheet')}</a>`) +
    `<div class="sheet"><div id="tmBody">${skel(4)}</div></div>`;
  try{
    const list = await call('getTim', S.token);
    const aktif = list.filter(e=>!/non/i.test(e.status));
    const cnt = k => aktif.filter(e=>e.hariIni && new RegExp(k,'i').test(e.hariIni.status)).length;
    const belum = aktif.filter(e=>!e.hariIni).length;
    $('#tmBody').innerHTML = `
      <div class="card"><h3>Hari Ini <small>${aktif.length} karyawan aktif</small></h3>
        <div class="stats">
          <div class="stat c-blue"><b>${cnt('hadir')}</b><span>Hadir</span></div>
          <div class="stat c-org"><b>${cnt('terlambat')}</b><span>Terlambat</span></div>
          <div class="stat c-red"><b>${belum}</b><span>Belum Absen</span></div>
          <div class="stat c-pur"><b>${cnt('izin|cuti')}</b><span>Izin</span></div>
          <div class="stat c-cyn"><b>${cnt('sakit')}</b><span>Sakit</span></div>
          <div class="stat c-yel"><b>${cnt('libur')}</b><span>Libur</span></div>
          <div class="stat c-grn"><b>${aktif.filter(e=>e.hariIni&&e.hariIni.pulang).length}</b><span>Sudah Pulang</span></div>
        </div></div>
      ${list.map((e,i)=>{
        const h = e.hariIni, st = h ? h.status : 'Belum Absen';
        return `<div class="att">
          <div class="att-h"><div class="avatar sm">${esc(initials(e.nama))}</div>
            <div class="n"><b>${esc(e.nama)}</b><small>${esc(e.jabatan||'-')} · ${esc(e.id)}${/non/i.test(e.status)?' · <span style="color:var(--red)">Nonaktif</span>':''}</small></div>
            <span class="badge ${statusClass(st)}">${esc(st)}</span></div>
          <div class="ttab"><div class="h">Masuk</div><div class="h">Pulang</div><div class="h">Role</div>
            <div class="v">${hm(h&&h.masuk)}</div><div class="v">${hm(h&&h.pulang)}</div><div class="v">${esc(e.role)}</div></div>
          <details style="margin-top:10px"><summary style="font-size:12px;color:var(--p);cursor:pointer;font-weight:500">Info lengkap</summary>
            ${[['Tanggal Lahir',fmtTgl(e.tglLahir)],['Jenis Kelamin',e.jk],['Divisi',e.divisi],['No HP',e.hp],['Email',e.email],['Alamat',e.alamat],['Bergabung',fmtTgl(e.tglBergabung)]]
              .map(([k,v])=>`<div class="kv"><span>${k}</span><b>${esc(v||'-')}</b></div>`).join('')}
            <button class="btn soft block" style="height:40px;margin-top:8px;font-size:13px" onclick="S.rekap.emp='${esc(e.id)}';S.rekap.mode='bulanan';go('rekap')">Lihat rekap bulanan</button>
          </details>
        </div>`;}).join('')}`;
  }catch(e){ $('#tmBody').innerHTML = `<div class="empty">${esc(e.message)}</div>`; }
}

/* ================= MODAL ================= */
function openModal(html){ $('#mbox').innerHTML = '<div class="grab"></div>' + html; $('#modal').classList.add('open'); document.body.style.overflow='hidden'; }
let MODAL_ON_CLOSE = null;
function closeModal(){ if (MODAL_ON_CLOSE) { const f = MODAL_ON_CLOSE; MODAL_ON_CLOSE = null; f(); } $('#modal').classList.remove('open'); document.body.style.overflow=''; }
$('#modal').addEventListener('click', e => { if (e.target.id==='modal') closeModal(); });

resume();
