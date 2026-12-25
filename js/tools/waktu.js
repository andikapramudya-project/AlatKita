// Dates, calendars and clocks.
import { h, _, form, nf, need, isoDate, fromIso, addDays, dayNo, longDate, onLeave, locale } from '../kit.js';
import { field, seg } from '../ui.js';
import { LS } from '../core.js';

const D = {}, Y = new Date().getFullYear();
const unit = (n, id, en) => `${nf(n, 0)} ${_(id, en + (n === 1 ? '' : 's'))}`;
/** Whole years, months and days between two dates. */
export function span(a, b) { let y = b.getFullYear() - a.getFullYear(), m = b.getMonth() - a.getMonth(), d = b.getDate() - a.getDate(); if (d < 0) { m--; const last = new Date(b.getFullYear(), b.getMonth(), 0).getDate(); d = Math.max(0, last - a.getDate()) + b.getDate(); } if (m < 0) { y--; m += 12; } return [y, m, d]; }
const spanText = ([y, m, d]) => [y && unit(y, 'tahun', 'year'), m && unit(m, 'bulan', 'month'), (d || (!y && !m)) && unit(d, 'hari', 'day')].filter(Boolean).join(' ');
const PAS = ['Legi', 'Pahing', 'Pon', 'Wage', 'Kliwon'], HARI = ['Minggu', 'Senin', 'Selasa', 'Rabu', 'Kamis', 'Jumat', 'Sabtu'], ND = [5, 4, 3, 7, 8, 6, 9], NP = [5, 9, 7, 4, 8];
export const weton = (d) => { const p = (((dayNo(d) + 3) % 5) + 5) % 5; return { name: `${HARI[d.getDay()]} ${PAS[p]}`, neptu: ND[d.getDay()] + NP[p], p }; };
const HB = ['Muharram', 'Safar', 'Rabiulawal', 'Rabiulakhir', 'Jumadilawal', 'Jumadilakhir', 'Rajab', 'Syakban', 'Ramadan', 'Syawal', 'Zulkaidah', 'Zulhijah'];
const hf = new Intl.DateTimeFormat('en-u-ca-islamic-umalqura-nu-latn', { day: 'numeric', month: 'numeric', year: 'numeric' });
export const hijri = (d) => { const p = Object.fromEntries(hf.formatToParts(d).map((x) => [x.type, parseInt(x.value, 10)])); return [p.day, p.month, p.year]; };
const hText = ([d, m, y]) => `${d} ${HB[m - 1]} ${y} H`;

D.umur = () => ({
  fields: [{ k: 'a', type: 'date', label: _('Tanggal lahir', 'Date of birth'), v: '2000-01-01' }, { k: 'b', type: 'date', label: _('Dihitung sampai', 'As of'), v: isoDate() }],
  compute: ({ a, b }) => { if (!a || !b) return null; const A = fromIso(a), B = fromIso(b); need(B >= A, 'Tanggal lahir harus sebelum tanggal akhir.', 'The birth date must come first.'); const n = dayNo(B) - dayNo(A); let nx = new Date(B.getFullYear(), A.getMonth(), A.getDate()); if (nx < B) nx = new Date(B.getFullYear() + 1, A.getMonth(), A.getDate()); const w = weton(A), z = [[120, 'Capricorn'], [219, 'Aquarius'], [321, 'Pisces'], [420, 'Aries'], [521, 'Taurus'], [621, 'Gemini'], [723, 'Cancer'], [823, 'Leo'], [923, 'Virgo'], [1023, 'Libra'], [1122, 'Scorpio'], [1222, 'Sagittarius'], [1300, 'Capricorn']].find((x) => (A.getMonth() + 1) * 100 + A.getDate() < x[0])[1];
    return { bigLabel: _('Umur', 'Age'), big: spanText(span(A, B)), rows: [[_('Lahir hari', 'Born on'), A.toLocaleDateString(locale(), { weekday: 'long' })], [_('Total hari', 'Total days'), nf(n, 0)], [_('Total minggu', 'Total weeks'), nf(Math.floor(n / 7), 0)], [_('Ulang tahun berikutnya', 'Next birthday'), nx.getTime() === B.getTime() ? _('Hari ini. Selamat ulang tahun!', 'Today. Happy birthday!') : unit(dayNo(nx) - dayNo(B), 'hari lagi', 'day')], [_('Weton', 'Javanese weton'), `${w.name}, neptu ${w.neptu}`], [_('Tanggal hijriah', 'Hijri date'), hText(hijri(A))], ['Zodiak', z]] }; },
});
D.selisihtanggal = () => ({
  fields: [{ k: 'a', type: 'date', label: _('Dari tanggal', 'From'), v: isoDate(), half: true }, { k: 'b', type: 'date', label: _('Sampai tanggal', 'To'), v: `${Y}-12-31`, half: true }, { k: 'i', type: 'check', label: _('Hitung juga hari terakhir', 'Include the last day') }],
  compute: ({ a, b, i }) => { if (!a || !b) return null; let A = fromIso(a), B = fromIso(b); if (B < A) [A, B] = [B, A]; const n = dayNo(B) - dayNo(A) + (i ? 1 : 0); let k = 0; for (let j = 0; j < Math.min(n, 40000); j++) { const w = (A.getDay() + j) % 7; if (w && w < 6) k++; } return { bigLabel: _('Selisih', 'Difference'), big: unit(n, 'hari', 'day'), rows: [[_('Dalam kalender', 'On the calendar'), spanText(span(A, i ? addDays(B, 1) : B))], [_('Minggu', 'Weeks'), `${Math.floor(n / 7)} ${_('minggu', 'weeks')} ${n % 7} ${_('hari', 'days')}`], [_('Senin sampai Jumat', 'Monday to Friday'), unit(k, 'hari', 'day')]] }; },
});
D.tambahhari = () => ({
  fields: [{ k: 'a', type: 'date', label: _('Tanggal awal', 'Start date'), v: isoDate() }, { k: 'o', type: 'seg', label: _('Arah', 'Direction'), opts: [[1, _('Ditambah', 'Add')], [-1, _('Dikurangi', 'Subtract')]] }, { k: 'n', type: 'num', label: _('Banyak', 'Amount'), v: 40, half: true }, { k: 'u', type: 'select', half: true, label: _('Satuan', 'Unit'), opts: [['d', _('Hari', 'Days')], ['wd', _('Hari kerja', 'Working days')], ['w', _('Minggu', 'Weeks')], ['m', _('Bulan', 'Months')], ['y', _('Tahun', 'Years')]] }],
  compute: ({ a, o, n, u }) => { if (!a || !(n >= 0)) return null; need(n <= 40000, 'Angkanya terlalu besar.', 'The number is too large.'); n = Math.floor(n); const A = fromIso(a); let r; if (u === 'd' || u === 'w') r = addDays(A, o * n * (u === 'w' ? 7 : 1)); else if (u === 'wd') { r = A; let k = n; while (k) { r = addDays(r, o); if (r.getDay() % 6) k--; } } else { const m = A.getMonth() + o * n * (u === 'y' ? 12 : 1); r = new Date(A.getFullYear(), m, Math.min(A.getDate(), new Date(A.getFullYear(), m + 1, 0).getDate())); } return { bigLabel: _('Tanggalnya', 'The date is'), big: longDate(r), rows: [[_('Weton', 'Javanese weton'), weton(r).name], [_('Hijriah', 'Hijri'), hText(hijri(r))]], note: u === 'wd' ? _('Hari kerja dihitung Senin sampai Jumat, tanpa hari libur nasional.', 'Working days are Monday to Friday, without public holidays.') : u === 'd' ? _('Untuk selamatan 7, 40, atau 100 hari, hari wafat biasanya dihitung sebagai hari pertama. Kurangi 1 dari jumlahnya.', 'For the Javanese 7, 40 or 100-day memorials the day of death usually counts as day one, so use one day less.') : null }; },
});
D.weton = () => ({
  fields: [{ k: 'a', type: 'date', label: _('Tanggal lahir', 'Date of birth'), v: '2000-01-01' }, { k: 'b', type: 'date', label: _('Tanggal lahir pasangan (boleh kosong)', 'Partner’s date of birth (optional)') }],
  compute: ({ a, b }) => { if (!a) return null; const A = fromIso(a), w = weton(A); let nx = addDays(new Date(), 0); nx = new Date(nx.getFullYear(), nx.getMonth(), nx.getDate()); while ((dayNo(nx) - dayNo(A)) % 35) nx = addDays(nx, 1); const v = b && weton(fromIso(b)); return { bigLabel: 'Weton', big: w.name, rows: [['Neptu', w.neptu], [_('Weton berikutnya', 'Next weton'), longDate(nx)], v && [_('Weton pasangan', 'Partner’s weton'), `${v.name}, neptu ${v.neptu}`], v && [_('Jumlah neptu', 'Combined neptu'), w.neptu + v.neptu]], note: _('Hari Jawa berganti saat matahari terbenam. Kalau lahir setelah magrib, pakai tanggal berikutnya.', 'The Javanese day starts at sunset. For births after sunset, use the next date.') }; },
});
D.hijriah = () => ({
  fields: [{ k: 'm', type: 'seg', label: _('Arah', 'Direction'), opts: [['h', _('Masehi ke hijriah', 'Gregorian to Hijri')], ['g', _('Hijriah ke masehi', 'Hijri to Gregorian')]] }, { k: 'a', type: 'date', label: _('Tanggal masehi', 'Gregorian date'), v: isoDate(), show: (V) => V.m === 'h' }, { k: 'd', type: 'num', label: _('Tanggal', 'Day'), v: 1, half: true, show: (V) => V.m === 'g' }, { k: 'b', type: 'select', half: true, label: _('Bulan', 'Month'), v: 9, opts: HB.map((x, i) => [i + 1, x]), show: (V) => V.m === 'g' }, { k: 'y', type: 'num', label: _('Tahun hijriah', 'Hijri year'), v: hijri(new Date())[2], half: true, show: (V) => V.m === 'g' }],
  compute: ({ m, a, d, b, y }) => { const note = _('Memakai kalender Umm al-Qura. Penetapan pemerintah lewat sidang isbat bisa berbeda satu hari.', 'Uses the Umm al-Qura calendar. Official sightings can differ by a day.'); if (m === 'h') return a ? { bigLabel: _('Tanggal hijriah', 'Hijri date'), big: hText(hijri(fromIso(a))), note } : null; if (!(d >= 1 && d <= 30 && y)) return null; need(y >= 1300 && y <= 1600, 'Isi tahun hijriah 1300 sampai 1600.', 'Enter a Hijri year from 1300 to 1600.'); let x = addDays(new Date(622, 6, 16), Math.floor((y - 1) * 354.36707 + (b - 1) * 29.53 + d) - 6); for (let i = 0; i < 14; i++, x = addDays(x, 1)) { const q = hijri(x); if (q[0] === d && q[1] === +b && q[2] === y) return { bigLabel: _('Tanggal masehi', 'Gregorian date'), big: longDate(x), note }; } need(false, 'Bulan itu hanya punya 29 hari.', 'That month only has 29 days.'); },
});
const ZONES = [['Asia/Jakarta', 'WIB (Jakarta)'], ['Asia/Makassar', 'WITA (Makassar)'], ['Asia/Jayapura', 'WIT (Jayapura)'], ['Asia/Singapore', 'Singapura'], ['Asia/Kuala_Lumpur', 'Kuala Lumpur'], ['Asia/Riyadh', 'Makkah / Riyadh'], ['Asia/Tokyo', 'Tokyo'], ['Asia/Seoul', 'Seoul'], ['Asia/Hong_Kong', 'Hong Kong'], ['Asia/Taipei', 'Taipei'], ['Asia/Kolkata', 'India'], ['Asia/Dubai', 'Dubai'], ['Europe/Istanbul', 'Istanbul'], ['Africa/Cairo', 'Kairo'], ['Europe/London', 'London'], ['Europe/Amsterdam', 'Amsterdam'], ['Europe/Berlin', 'Berlin'], ['America/New_York', 'New York'], ['America/Los_Angeles', 'Los Angeles'], ['Australia/Sydney', 'Sydney'], ['UTC', 'UTC']];
const zoneOffset = (tz, ms) => { const p = Object.fromEntries(new Intl.DateTimeFormat('en-US', { timeZone: tz, hourCycle: 'h23', year: 'numeric', month: 'numeric', day: 'numeric', hour: 'numeric', minute: 'numeric', second: 'numeric' }).formatToParts(ms).map((x) => [x.type, +x.value])); return Date.UTC(p.year, p.month - 1, p.day, p.hour, p.minute, p.second) - Math.floor(ms / 1000) * 1000; };
D.zonawaktu = () => {
  const n = new Date();
  return { fields: [{ k: 'z', type: 'select', label: _('Zona asal', 'From zone'), opts: ZONES }, { k: 'd', type: 'date', label: _('Tanggal', 'Date'), v: isoDate(n), half: true }, { k: 't', type: 'time', label: _('Jam', 'Time'), v: `${String(n.getHours()).padStart(2, '0')}:${String(n.getMinutes()).padStart(2, '0')}`, half: true }],
    compute: ({ z, d, t }) => { if (!d || !t) return null; const g = Date.parse(`${d}T${t}:00Z`); let ms = g - zoneOffset(z, g); ms = g - zoneOffset(z, ms); return { table: { head: [_('Kota', 'City'), _('Waktu', 'Time'), 'UTC'], rows: ZONES.map(([k, l]) => { const o = zoneOffset(k, ms) / 36e5; return [l, new Date(ms).toLocaleString(locale(), { timeZone: k, weekday: 'short', day: 'numeric', month: 'short', hour: '2-digit', minute: '2-digit', hourCycle: 'h23' }), (o >= 0 ? '+' : '') + nf(o)]; }) } }; } };
};
D.jamkerja = () => ({
  fields: [{ k: 'r', type: 'rows', label: _('Jam masuk dan pulang', 'Clock in and out'), cols: [{ k: 'a', label: _('Masuk', 'In'), type: 'time' }, { k: 'b', label: _('Pulang', 'Out'), type: 'time' }, { k: 'p', label: _('Istirahat (menit)', 'Break (min)'), type: 'num', w: '84px' }], v: [{ a: '08:00', b: '17:00', p: 60 }, { a: '08:15', b: '17:30', p: 60 }], blank: { a: '08:00', b: '17:00', p: 60 }, add: _('Tambah hari', 'Add day') }, { k: 'u', type: 'money', label: _('Upah per jam (boleh kosong)', 'Hourly pay (optional)') }],
  compute: ({ r, u }) => { const m = (x) => { const [a, b] = x.split(':').map(Number); return a * 60 + b; }, f = (x) => `${Math.floor(x / 60)} ${_('jam', 'h')} ${x % 60} ${_('menit', 'min')}`; const L = r.filter((x) => x.a && x.b).map((x) => { let d = m(x.b) - m(x.a); if (d < 0) d += 1440; return Math.max(0, d - (x.p || 0)); }); if (!L.length) return null; const s = L.reduce((a, b) => a + b, 0); return { bigLabel: _('Total jam kerja', 'Total hours'), big: f(s), rows: [[_('Dalam desimal', 'In decimals'), nf(s / 60, 2) + ' ' + _('jam', 'hours')], [_('Rata-rata per hari', 'Average per day'), f(Math.round(s / L.length))], u > 0 && [_('Upah', 'Pay'), 'Rp' + nf(s / 60 * u, 0)]] }; },
});

// ---------- Live clocks ----------
let audio;
export function beep(times = 3, f = 880) { try { audio ||= new (window.AudioContext || window.webkitAudioContext)(); audio.resume(); for (let i = 0; i < times; i++) { const o = audio.createOscillator(), g = audio.createGain(), t = audio.currentTime + i * .35; o.frequency.value = f; g.gain.setValueAtTime(.0001, t); g.gain.exponentialRampToValueAtTime(.3, t + .02); g.gain.exponentialRampToValueAtTime(.0001, t + .28); o.connect(g).connect(audio.destination); o.start(t); o.stop(t + .3); } } catch { /* no audio */ } }
const pad = (n) => String(n).padStart(2, '0');
const clock = (ms, cs) => { ms = Math.max(0, ms); const s = Math.floor(ms / 1000), hh = Math.floor(s / 3600); return (hh ? hh + ':' : '') + pad(Math.floor(s % 3600 / 60)) + ':' + pad(s % 60) + (cs ? '.' + pad(Math.floor(ms % 1000 / 10)) : ''); };
let lock; const awake = async (on) => { try { if (on) lock = await navigator.wakeLock?.request('screen'); else { lock?.release(); lock = null; } } catch { /* not supported */ } };

const LIVE = {
  timer(root) {
    let mode = 'down', left = 5 * 6e4, total = left, from = 0, run = false, iv; const face = h('div', { class: 'clockface', role: 'timer' }), laps = h('ol', { class: 'laps' });
    const mi = h('input', { type: 'text', inputmode: 'numeric', value: '5' }), se = h('input', { type: 'text', inputmode: 'numeric', value: '0' }); let elapsed = 0;
    const now = () => (mode === 'down' ? left - (run ? Date.now() - from : 0) : elapsed + (run ? Date.now() - from : 0));
    const draw = () => { const v = now(); face.textContent = clock(mode === 'down' ? Math.ceil(v / 1000) * 1000 : v, mode === 'up'); if (mode === 'down' && run && v <= 0) { stop(); left = 0; face.textContent = '00:00'; beep(6); document.title = _('Waktu habis', 'Time is up'); } };
    const go = h('button', { class: 'btn primary', type: 'button', onclick: () => (run ? stop() : start()) }), lap = h('button', { class: 'btn', type: 'button', onclick: () => laps.prepend(h('li', null, clock(now(), true))) }, _('Catat putaran', 'Lap'));
    const label = () => { go.textContent = run ? _('Jeda', 'Pause') : _('Mulai', 'Start'); };
    function start() { if (mode === 'down' && left <= 0) set(); beep(0); from = Date.now(); run = true; iv = setInterval(draw, mode === 'up' ? 31 : 200); awake(true); label(); }
    function stop() { const v = now(); if (mode === 'down') left = v; else elapsed = v; run = false; clearInterval(iv); awake(false); label(); draw(); }
    function set() { total = Math.max(0, (parseInt(mi.value, 10) || 0) * 6e4 + (parseInt(se.value, 10) || 0) * 1000); left = total; draw(); }
    const reset = () => { if (run) stop(); if (mode === 'down') set(); else { elapsed = 0; laps.replaceChildren(); draw(); } };
    [mi, se].forEach((x) => x.addEventListener('input', () => { if (run) stop(); set(); }));
    const inputs = h('div', { class: 'row timerset' }, field(_('Menit', 'Minutes'), mi), field(_('Detik', 'Seconds'), se)), quick = h('div', { class: 'chips' }, [1, 3, 5, 10, 15, 25, 30, 60].map((n) => h('button', { class: 'chip', type: 'button', onclick: () => { mi.value = n; se.value = 0; if (run) stop(); set(); } }, n + _(' menit', ' min'))));
    const modeSeg = seg([['down', _('Timer', 'Timer')], ['up', 'Stopwatch']], mode, (m) => { if (run) stop(); mode = m; elapsed = 0; inputs.hidden = quick.hidden = m === 'up'; lap.hidden = laps.hidden = m === 'down'; reset(); });
    lap.hidden = laps.hidden = true; label(); set(); onLeave(() => { clearInterval(iv); awake(false); });
    root.append(h('div', { class: 'live' }, modeSeg, face, h('div', { class: 'liveacts' }, go, h('button', { class: 'btn', type: 'button', onclick: reset }, _('Ulang', 'Reset')), lap), inputs, quick, laps));
  },
  pomodoro(root) {
    const P = [[25, _('Fokus', 'Focus')], [5, _('Istirahat pendek', 'Short break')], [15, _('Istirahat panjang', 'Long break')]]; let ph = 0, done = 0, end = 0, left = P[0][0] * 6e4, run = false, iv;
    const face = h('div', { class: 'clockface', role: 'timer' }), st = h('p', { class: 'livelabel' }), task = h('input', { type: 'text', value: LS.get('pdfdika.pomo') || '', placeholder: _('Misalnya: kerjakan laporan bab 2', 'For example: write report chapter 2'), oninput: () => LS.set('pdfdika.pomo', task.value) }), go = h('button', { class: 'btn primary', type: 'button', onclick: () => { if (run) { left = end - Date.now(); run = false; clearInterval(iv); awake(false); } else { beep(0); end = Date.now() + left; run = true; iv = setInterval(tick, 250); awake(true); } draw(); } });
    const inp = P.map((p, i) => h('input', { type: 'text', inputmode: 'numeric', value: p[0], oninput: (e) => { p[0] = Math.max(1, Math.min(180, parseInt(e.target.value, 10) || 1)); if (!run && ph === i) { left = p[0] * 6e4; draw(); } } }));
    const next = () => { if (ph === 0) { done++; ph = done % 4 ? 1 : 2; } else ph = 0; left = P[ph][0] * 6e4; end = Date.now() + left; draw(); };
    const tick = () => { if (Date.now() >= end) { beep(4); next(); } draw(); };
    const draw = () => { const v = run ? end - Date.now() : left; face.textContent = clock(Math.ceil(v / 1000) * 1000); st.textContent = `${P[ph][1]}, ${_(`${done} sesi selesai`, `${done} sessions done`)}`; go.textContent = run ? _('Jeda', 'Pause') : _('Mulai', 'Start'); if (run) document.title = face.textContent + ' ' + P[ph][1]; };
    draw(); onLeave(() => { clearInterval(iv); awake(false); });
    root.append(h('div', { class: 'live' }, st, face, h('div', { class: 'liveacts' }, go, h('button', { class: 'btn', type: 'button', onclick: next }, _('Lewati', 'Skip'))), field(_('Yang sedang dikerjakan', 'Working on'), task), h('div', { class: 'row timerset' }, P.map((p, i) => field(p[1] + _(' (menit)', ' (min)'), inp[i])))));
  },
  hitungmundur(root) {
    let iv; const f = form(root, { fields: [{ k: 'n', type: 'text', label: _('Nama acara', 'Event'), v: _('Tahun baru', 'New Year') }, { k: 'd', type: 'date', label: _('Tanggal', 'Date'), v: `${Y + 1}-01-01`, half: true }, { k: 't', type: 'time', label: _('Jam', 'Time'), v: '00:00', half: true }], compute: ({ n, d, t }) => { clearInterval(iv); if (!d) return null; const T = new Date(`${d}T${t || '00:00'}`), big = h('strong'), lab = h('span', null, n || _('Hitung mundur', 'Countdown')); const draw = () => { const x = T - Date.now(), a = Math.abs(x); big.textContent = `${Math.floor(a / 864e5)} ${_('hari', 'days')} ${clock(a % 864e5)}` + (x < 0 ? _(' yang lalu', ' ago') : ''); }; draw(); iv = setInterval(draw, 1000); return { node: h('div', { class: 'big' }, lab, big), rows: [[_('Tanggal', 'Date'), longDate(T)]] }; } });
    f.out.removeAttribute('aria-live'); onLeave(() => clearInterval(iv));
  },
};
export function mount(root, tool) { if (LIVE[tool.id]) LIVE[tool.id](root); else form(root, D[tool.id]); }
export const ids = [...Object.keys(D), ...Object.keys(LIVE)];
