// Text tools. Everything runs while typing; nothing leaves the page.
import { h, _, form, nf, rp, need, copyText, table, textOut, onLeave } from '../kit.js';
import { icon, I, toast } from '../core.js';

const D = {};
const SAMPLE = () => _('Tempel atau ketik teks di sini.', 'Paste or type your text here.');
const T = (extra = {}) => ({ k: 's', type: 'area', label: _('Teks', 'Text'), lines: 9, ph: SAMPLE(), ...extra });
const cap = (w) => w.charAt(0).toUpperCase() + w.slice(1);
const words = (s) => s.match(/[\p{L}\p{N}]+(?:[’'-][\p{L}\p{N}]+)*/gu) || [];

/** Indonesian words for a whole number (BigInt-safe up to quadrillions). */
export function terbilang(n) {
  const S = ['', 'satu', 'dua', 'tiga', 'empat', 'lima', 'enam', 'tujuh', 'delapan', 'sembilan', 'sepuluh', 'sebelas'];
  const f = (x) => {
    if (x < 12) return S[x]; if (x < 20) return S[x - 10] + ' belas'; if (x < 100) return S[Math.floor(x / 10)] + ' puluh ' + S[x % 10];
    if (x < 200) return 'seratus ' + f(x - 100); if (x < 1000) return S[Math.floor(x / 100)] + ' ratus ' + f(x % 100);
    if (x < 2000) return 'seribu ' + f(x - 1000);
    for (const [v, w] of [[1e15, 'kuadriliun'], [1e12, 'triliun'], [1e9, 'miliar'], [1e6, 'juta'], [1e3, 'ribu']]) if (x >= v) return f(Math.floor(x / v)) + ` ${w} ` + f(x % v);
  };
  return n === 0 ? 'nol' : f(n).replace(/\s+/g, ' ').trim();
}

D.hitungkata = () => ({
  fields: [T()], compute: ({ s }) => {
    const w = words(s), sen = s.split(/[.!?…]+(?:\s|$)/).filter((x) => x.trim()).length, par = s.split(/\n+/).filter((x) => x.trim()).length, mins = (n, r) => { const m = n / r; return m < 1 ? _('kurang dari 1 menit', 'under 1 minute') : nf(Math.ceil(m), 0) + _(' menit', ' min'); };
    const c = {}; w.forEach((x) => { x = x.toLowerCase(); if (x.length > 3) c[x] = (c[x] || 0) + 1; }); const top = Object.entries(c).filter((x) => x[1] > 1).sort((a, b) => b[1] - a[1]).slice(0, 10);
    const len = [...s].length;
    return { bigLabel: _('Jumlah kata', 'Words'), big: nf(w.length, 0), rows: [[_('Karakter', 'Characters'), nf(len, 0)], [_('Tanpa spasi', 'Without spaces'), nf([...s.replace(/\s/g, '')].length, 0)], [_('Kalimat', 'Sentences'), nf(sen, 0)], [_('Paragraf', 'Paragraphs'), nf(par, 0)], [_('Lama membaca', 'Reading time'), mins(w.length, 200)], [_('Lama diucapkan', 'Speaking time'), mins(w.length, 130)], [_('Sisa untuk X (280)', 'Left for X (280)'), nf(280 - len, 0)]], table: top.length ? { head: [_('Kata yang sering muncul', 'Frequent words'), _('Kali', 'Times')], rows: top } : null };
  },
});
D.ubahkapital = () => ({
  fields: [T(), { k: 'm', type: 'select', label: _('Ubah menjadi', 'Change to'), opts: [['title', _('Huruf Besar Tiap Kata', 'Title Case')], ['sent', _('Huruf besar di awal kalimat', 'Sentence case')], ['up', _('SEMUA HURUF BESAR', 'UPPERCASE')], ['low', _('semua huruf kecil', 'lowercase')], ['slug', 'url-slug'], ['camel', 'camelCase'], ['pascal', 'PascalCase'], ['snake', 'snake_case'], ['const', 'CONSTANT_CASE'], ['alt', 'sElAnG sElInG'], ['inv', _('kEBALIKAN', 'iNVERTED')]] }],
  compute: ({ s, m }) => {
    if (!s) return null; const small = /^(di|ke|dari|dan|yang|atau|untuk|dengan|pada|dalam|of|the|a|an|and|or|in|on|to|for)$/, ws = (x) => words(x.normalize('NFD').replace(/[\u0300-\u036f]/g, '')).map((w) => w.toLowerCase().replace(/['’-]/g, ''));
    const line = (f) => s.split('\n').map(f).join('\n');
    const r = { title: () => { let first = true; return s.toLowerCase().replace(/[\p{L}\p{N}'’]+/gu, (w) => { const o = first || !small.test(w) ? cap(w) : w; first = false; return o; }); }, sent: () => s.toLowerCase().replace(/(^|[.!?]\s+|\n\s*)(\p{L})/gu, (a, b, c) => b + c.toUpperCase()), up: () => s.toUpperCase(), low: () => s.toLowerCase(), slug: () => line((x) => ws(x).join('-')), camel: () => line((x) => ws(x).map((w, i) => (i ? cap(w) : w)).join('')), pascal: () => line((x) => ws(x).map(cap).join('')), snake: () => line((x) => ws(x).join('_')), const: () => line((x) => ws(x).join('_').toUpperCase()), alt: () => { let i = 0; return s.replace(/\p{L}/gu, (c) => (i++ % 2 ? c.toUpperCase() : c.toLowerCase())); }, inv: () => s.replace(/\p{L}/gu, (c) => (c === c.toUpperCase() ? c.toLowerCase() : c.toUpperCase())) }[m]();
    return { text: r };
  },
});
D.cariganti = () => ({
  fields: [T(), { k: 'a', type: 'text', label: _('Cari', 'Find'), half: true }, { k: 'b', type: 'text', label: _('Ganti dengan', 'Replace with'), half: true }, { k: 'c', type: 'check', label: _('Bedakan huruf besar dan kecil', 'Match case') }, { k: 'w', type: 'check', label: _('Hanya kata utuh', 'Whole words only') }, { k: 'r', type: 'check', label: _('Pakai regex', 'Use regex') }],
  compute: ({ s, a, b, c, w, r }) => { if (!s || !a) return s ? { text: s } : null; let re; try { re = new RegExp((w ? '(?<![\\p{L}\\p{N}])' : '') + (r ? a : a.replace(/[.*+?^${}()|[\]\\/-]/g, '\\$&')) + (w ? '(?![\\p{L}\\p{N}])' : ''), 'gu' + (c ? '' : 'i')); } catch { need(false, 'Pola regex tidak valid.', 'The regex pattern is not valid.'); } const n = (s.match(re) || []).length; return { bigLabel: _('Diganti', 'Replaced'), big: nf(n, 0), text: s.replace(re, r ? b : () => b) }; },
});
D.aturbaris = () => ({
  fields: [T({ label: _('Daftar, satu per baris', 'List, one per line') }), { k: 'o', type: 'select', label: _('Urutan', 'Order'), opts: [['n', _('Biarkan', 'Keep')], ['az', 'A → Z'], ['za', 'Z → A'], ['len', _('Terpendek dulu', 'Shortest first')], ['rev', _('Balik urutan', 'Reverse')], ['rnd', _('Acak', 'Shuffle')]] },
    { k: 'd', type: 'check', label: _('Hapus baris yang sama', 'Remove duplicates'), v: true }, { k: 'e', type: 'check', label: _('Hapus baris kosong', 'Remove empty lines'), v: true }, { k: 't', type: 'check', label: _('Rapikan spasi di ujung', 'Trim spaces'), v: true }, { k: 'n', type: 'check', label: _('Beri nomor', 'Number the lines') },
    { k: 'p', type: 'text', label: _('Tambah di depan', 'Add before'), half: true }, { k: 'q', type: 'text', label: _('Tambah di belakang', 'Add after'), half: true }, { k: 'f', type: 'text', label: _('Hanya baris yang memuat', 'Only lines containing') }],
  compute: ({ s, o, d, e, t, n, p, q, f }) => { if (!s) return null; let L = s.split(/\r?\n/); const a = L.length; if (t) L = L.map((x) => x.trim()); if (e) L = L.filter((x) => x.trim()); if (f) L = L.filter((x) => x.toLowerCase().includes(f.toLowerCase())); if (d) L = [...new Set(L)]; const cmp = (x, y) => x.localeCompare(y, 'id', { numeric: true, sensitivity: 'base' }); if (o === 'az') L.sort(cmp); if (o === 'za') L.sort((x, y) => cmp(y, x)); if (o === 'len') L.sort((x, y) => x.length - y.length); if (o === 'rev') L.reverse(); if (o === 'rnd') shuffle(L); return { rows: [[_('Baris', 'Lines'), `${nf(a, 0)} → ${nf(L.length, 0)}`]], text: L.map((x, i) => (n ? `${i + 1}. ` : '') + p + x + q).join('\n') }; },
});
D.bersihteks = () => ({
  fields: [T(), { k: 'l', type: 'check', label: _('Sambung baris yang terputus (teks salinan PDF)', 'Join broken lines (text copied from a PDF)') }, { k: 'x', type: 'check', label: _('Hapus spasi berlebih', 'Remove extra spaces'), v: true }, { k: 'z', type: 'check', label: _('Hapus karakter tak terlihat', 'Remove invisible characters'), v: true }, { k: 'q', type: 'check', label: _('Luruskan tanda kutip', 'Straighten quotes') }, { k: 'e', type: 'check', label: _('Hapus emoji', 'Remove emoji') }, { k: 'g', type: 'check', label: _('Hapus tag HTML', 'Strip HTML tags') }, { k: 'a', type: 'check', label: _('Hapus tanda aksen (é menjadi e)', 'Remove accents (é to e)') }, { k: 'p', type: 'check', label: _('Hapus tanda baca', 'Remove punctuation') }],
  compute: ({ s, l, x, z, q, e, g, a, p }) => { if (!s) return null; let r = s; if (g) r = new DOMParser().parseFromString(r.replace(/<(br|\/p|\/div|\/li|\/h\d)[^>]*>/gi, '\n'), 'text/html').body.textContent; if (z) r = r.replace(/[\u200B-\u200D\u2060\uFEFF\u00AD]/g, '').replace(/\u00A0/g, ' '); if (e) r = r.replace(/[\p{Extended_Pictographic}\u{1F1E6}-\u{1F1FF}\u{1F3FB}-\u{1F3FF}\uFE0F]/gu, ''); if (q) r = r.replace(/[“”„]/g, '"').replace(/[‘’]/g, "'"); if (a) r = r.normalize('NFD').replace(/[\u0300-\u036f]/g, ''); if (p) r = r.replace(/[\p{P}\p{S}]/gu, ''); if (l) r = r.replace(/(\p{L})-\n(\p{Ll})/gu, '$1$2').replace(/([^\n])\n(?!\n)/g, '$1 '); if (x) r = r.replace(/[ \t]+/g, ' ').replace(/ *\n */g, '\n').replace(/\n{3,}/g, '\n\n').trim(); return { rows: [[_('Karakter', 'Characters'), `${nf(s.length, 0)} → ${nf(r.length, 0)}`]], text: r }; },
});
D.ambildata = () => ({
  fields: [T(), { k: 'm', type: 'select', label: _('Yang diambil', 'What to extract'), opts: [['mail', 'Email'], ['url', _('Tautan', 'Links')], ['tel', _('Nomor telepon Indonesia', 'Indonesian phone numbers')], ['num', _('Angka', 'Numbers')], ['tag', 'Hashtag'], ['at', _('Akun (@nama)', 'Mentions (@name)')]] }],
  compute: ({ s, m }) => { if (!s) return null; const re = { mail: /[\w.+-]+@[\w-]+(?:\.[\w-]+)+/g, url: /https?:\/\/[^\s<>"')\]]+/g, tel: /(?:\+62|62|0)[\s-]?(?:8\d{1,2}|[2-79]\d{1,2})(?:[\s-]?\d{3,4}){2,3}/g, num: /-?\d+(?:[.,]\d+)*/g, tag: /#[\p{L}\p{N}_]+/gu, at: /(?<![\w.])@[\w.]{2,}/g }[m]; const r = [...new Set(s.match(re) || [])]; return { bigLabel: _('Ditemukan', 'Found'), big: nf(r.length, 0), text: r.join('\n') }; },
});
D.bandingteks = () => ({
  wide: true, delay: 200,
  fields: [{ k: 'a', type: 'area', label: _('Teks lama', 'Old text'), lines: 8 }, { k: 'b', type: 'area', label: _('Teks baru', 'New text'), lines: 8 }],
  compute: ({ a, b }) => {
    if (!a || !b) return null; const A = a.match(/\s+|[^\s]+/g) || [], B = b.match(/\s+|[^\s]+/g) || []; const D2 = diff(A, B); const el = h('div', { class: 'diff', style: { whiteSpace: 'pre-wrap' } }, D2.map(([k, x]) => (k === '-' ? h('del', null, x) : k === '+' ? h('ins', null, x) : x)));
    const cnt = (k) => D2.filter((x) => x[0] === k).reduce((n, x) => n + words(x[1]).length, 0); return { rows: [[_('Kata ditambah', 'Words added'), nf(cnt('+'), 0)], [_('Kata dihapus', 'Words removed'), nf(cnt('-'), 0)]], node: el };
  },
});
function diff(a, b) {
  let s = 0; while (s < a.length && s < b.length && a[s] === b[s]) s++; let e = 0; while (e < a.length - s && e < b.length - s && a[a.length - 1 - e] === b[b.length - 1 - e]) e++;
  const x = a.slice(s, a.length - e), y = b.slice(s, b.length - e); need(x.length * y.length < 2.5e7, 'Teksnya terlalu panjang. Coba per bagian.', 'The text is too long. Try it in parts.');
  const W = y.length + 1, M = new Uint32Array((x.length + 1) * W); for (let i = x.length - 1; i >= 0; i--) for (let j = y.length - 1; j >= 0; j--) M[i * W + j] = x[i] === y[j] ? M[(i + 1) * W + j + 1] + 1 : Math.max(M[(i + 1) * W + j], M[i * W + j + 1]);
  const out = []; const put = (k, v) => { const l = out[out.length - 1]; if (l && l[0] === k) l[1] += v; else out.push([k, v]); }; put('=', a.slice(0, s).join('')); let i = 0, j = 0;
  while (i < x.length || j < y.length) if (i < x.length && j < y.length && x[i] === y[j]) { put('=', x[i]); i++; j++; } else if (j >= y.length || (i < x.length && M[(i + 1) * W + j] >= M[i * W + j + 1])) put('-', x[i++]); else put('+', y[j++]); put('=', a.slice(a.length - e).join('')); return out;
}
D.terbilang = () => ({
  fields: [{ k: 'n', type: 'money', label: _('Angka', 'Number'), v: 1250000 }, { k: 'r', type: 'check', label: _('Tambahkan “rupiah”', 'Add “rupiah”'), v: true }, { k: 'c', type: 'seg', label: _('Huruf', 'Letters'), opts: [['s', _('Kalimat', 'Sentence')], ['t', _('Tiap Kata', 'Title')], ['u', _('BESAR', 'UPPER')]] }],
  compute: ({ n, r, c }) => { if (!Number.isFinite(n)) return null; need(n < 9e15, 'Angkanya terlalu besar.', 'The number is too large.'); let s = terbilang(n) + (r ? ' rupiah' : ''); s = c === 'u' ? s.toUpperCase() : c === 't' ? s.replace(/\b\w/g, (x) => x.toUpperCase()) : cap(s); return { rows: [[_('Angka', 'Number'), rp(n)]], text: s, name: null }; },
});
const range = (a, b) => (c) => { const o = c.charCodeAt(0); return o >= 65 && o <= 90 ? String.fromCodePoint(a + o - 65) : o >= 97 && o <= 122 ? String.fromCodePoint(b + o - 97) : c; };
const FANCY = [['Bold', range(0x1D400, 0x1D41A)], ['Bold sans', range(0x1D5D4, 0x1D5EE)], ['Italic sans', range(0x1D608, 0x1D622)], ['Bold script', range(0x1D4D0, 0x1D4EA)], ['Bold fraktur', range(0x1D56C, 0x1D586)], ['Monospace', range(0x1D670, 0x1D68A)], ['Bubble', range(0x24B6, 0x24D0)], ['Square', range(0x1F130, 0x1F130)], ['Fullwidth', range(0xFF21, 0xFF41)], ['Small caps', (c) => ({ a: 'ᴀ', b: 'ʙ', c: 'ᴄ', d: 'ᴅ', e: 'ᴇ', f: 'ꜰ', g: 'ɢ', h: 'ʜ', i: 'ɪ', j: 'ᴊ', k: 'ᴋ', l: 'ʟ', m: 'ᴍ', n: 'ɴ', o: 'ᴏ', p: 'ᴘ', q: 'ǫ', r: 'ʀ', s: 'ꜱ', t: 'ᴛ', u: 'ᴜ', v: 'ᴠ', w: 'ᴡ', x: 'x', y: 'ʏ', z: 'ᴢ' }[c.toLowerCase()] || c)], ['Strikethrough', (c) => c + '\u0336'], ['Underline', (c) => c + '\u0332'], ['Upside down', null]];
const FLIP = 'abcdefghijklmnopqrstuvwxyz.,?!\'"()&_', PILF = 'ɐqɔpǝɟƃɥᴉɾʞlɯuodbɹsʇnʌʍxʎz˙\'¿¡,„)(⅋‾';
D.gayahuruf = () => ({
  fields: [{ k: 's', type: 'text', label: _('Teks', 'Text'), v: _('Halo semuanya', 'Hello everyone') }],
  compute: ({ s }) => (s ? { node: h('ul', { class: 'pickrows' }, FANCY.map(([n, f]) => { const r = f ? [...s].map(f).join('') : [...s.toLowerCase()].map((c) => (FLIP.includes(c) ? [...PILF][FLIP.indexOf(c)] : c)).reverse().join(''); return h('li', null, h('span', null, r, h('small', null, n)), h('button', { class: 'btn small', type: 'button', onclick: () => copyText(r) }, icon(I.copy), _('Salin', 'Copy'))); })), note: _('Pembaca layar kesulitan membaca huruf seperti ini, jadi pakai seperlunya.', 'Screen readers struggle with these letters, so use them sparingly.') } : null),
});
const MORSE = Object.fromEntries('A.- B-... C-.-. D-.. E. F..-. G--. H.... I.. J.--- K-.- L.-.. M-- N-. O--- P.--. Q--.- R.-. S... T- U..- V...- W.-- X-..- Y-.-- Z--.. 0----- 1.---- 2..--- 3...-- 4....- 5..... 6-.... 7--... 8---.. 9----. ?..--.. !-.-.-- /-..-. @.--.-. :---... =-...- +.-.-.'.split(' ').map((x) => [x[0], x.slice(1)])); MORSE['.'] = '.-.-.-'; MORSE[','] = '--..--'; MORSE['-'] = '-....-';
const NATO = 'Alfa Bravo Charlie Delta Echo Foxtrot Golf Hotel India Juliett Kilo Lima Mike November Oscar Papa Quebec Romeo Sierra Tango Uniform Victor Whiskey X-ray Yankee Zulu'.split(' ');
const caesar = (s, k) => s.replace(/[a-z]/gi, (c) => { const b = c < 'a' ? 65 : 97; return String.fromCharCode((c.charCodeAt(0) - b + k + 26) % 26 + b); });
const utf = new TextEncoder();
const bytes = (s, base, pad) => [...utf.encode(s)].map((b) => b.toString(base).padStart(pad, '0')).join(' ');
const unbytes = (s, base) => { const a = s.trim().split(/[\s,]+/).map((x) => parseInt(x, base)); need(a.every((x) => x >= 0 && x < 256), 'Kodenya tidak valid.', 'The code is not valid.'); return new TextDecoder().decode(new Uint8Array(a)); };
D.sandikode = () => ({
  fields: [T({ lines: 6 }), { k: 'm', type: 'select', label: _('Kode', 'Code'), opts: [['morse', 'Morse'], ['bin', _('Biner', 'Binary')], ['hex', _('Heksadesimal', 'Hexadecimal')], ['dec', 'ASCII'], ['caesar', _('Sandi Caesar', 'Caesar cipher')], ['rot13', 'ROT13'], ['atbash', 'Atbash'], ['nato', _('Ejaan NATO', 'NATO alphabet')], ['rev', _('Balik huruf', 'Reverse letters')]] }, { k: 'd', type: 'seg', label: _('Arah', 'Direction'), opts: [['e', _('Teks ke kode', 'Text to code')], ['d', _('Kode ke teks', 'Code to text')]], show: (V) => !['rot13', 'atbash', 'nato', 'rev'].includes(V.m) }, { k: 'k', type: 'num', label: _('Geseran', 'Shift'), v: 3, half: true, show: (V) => V.m === 'caesar' }],
  compute: ({ s, m, d, k }) => { if (!s) return null; const e = d === 'e'; const back = Object.fromEntries(Object.entries(MORSE).map(([a, b]) => [b, a]));
    const r = { morse: () => (e ? s.toUpperCase().split('\n').map((l) => l.trim().split(/\s+/).map((w) => [...w].map((c) => MORSE[c] || c).join(' ')).join(' / ')).join('\n') : s.replace(/[–—]/g, '-').replace(/[•·]/g, '.').split('\n').map((l) => l.trim().split(/\s*\/\s*/).map((w) => w.split(/\s+/).map((c) => back[c] || '?').join('')).join(' ')).join('\n')), bin: () => (e ? bytes(s, 2, 8) : unbytes(s, 2)), hex: () => (e ? bytes(s, 16, 2) : unbytes(/\s/.test(s.trim()) ? s : s.replace(/(..)/g, '$1 '), 16)), dec: () => (e ? bytes(s, 10, 1) : unbytes(s, 10)), caesar: () => caesar(s, ((k || 0) % 26) * (e ? 1 : -1)), rot13: () => caesar(s, 13), atbash: () => s.replace(/[a-z]/gi, (c) => { const b = c < 'a' ? 65 : 97; return String.fromCharCode(b + 25 - (c.charCodeAt(0) - b)); }), nato: () => [...s.toUpperCase()].map((c) => (c >= 'A' && c <= 'Z' ? NATO[c.charCodeAt(0) - 65] : c === ' ' ? '|' : c)).join(' '), rev: () => [...s].reverse().join('') }[m](); return { text: r }; },
});
const LOREM = 'lorem ipsum dolor sit amet consectetur adipiscing elit sed do eiusmod tempor incididunt ut labore et dolore magna aliqua enim ad minim veniam quis nostrud exercitation ullamco laboris nisi aliquip ex ea commodo consequat duis aute irure in reprehenderit voluptate velit esse cillum fugiat nulla pariatur excepteur sint occaecat cupidatat non proident sunt culpa qui officia deserunt mollit anim id est laborum'.split(' ');
D.lorem = () => ({
  fields: [{ k: 'n', type: 'num', label: _('Banyak', 'Amount'), v: 3, half: true }, { k: 'm', type: 'select', half: true, label: _('Satuan', 'Unit'), opts: [['p', _('Paragraf', 'Paragraphs')], ['s', _('Kalimat', 'Sentences')], ['w', _('Kata', 'Words')]] }],
  compute: ({ n, m }) => { if (!(n > 0)) return null; n = Math.min(500, Math.floor(n)); let i = 0; const w = (k) => Array.from({ length: k }, () => LOREM[(i++ * 7 + (i >> 3)) % LOREM.length]), sen = () => cap(w(8 + (i % 7)).join(' ')) + '.', par = () => Array.from({ length: 5 }, sen).join(' '); const s = m === 'w' ? w(n).join(' ') : Array.from({ length: n }, m === 'p' ? par : sen).join(m === 'p' ? '\n\n' : ' '); return { text: s }; },
});
D.daftarkoma = () => ({
  fields: [T({ label: _('Daftar', 'List'), ph: 'apel\njeruk\nmangga' }), { k: 'm', type: 'seg', label: _('Arah', 'Direction'), opts: [['j', _('Baris jadi satu baris', 'Lines to one line')], ['s', _('Pecah jadi baris', 'Split into lines')]] }, { k: 'd', type: 'text', label: _('Pemisah', 'Separator'), v: ', ', half: true }, { k: 'q', type: 'select', label: _('Apit dengan', 'Wrap in'), half: true, opts: [['', _('Tidak ada', 'Nothing')], ["'", "' '"], ['"', '" "']] }],
  compute: ({ s, m, d, q }) => (s ? { text: m === 'j' ? s.split(/\r?\n/).map((x) => x.trim()).filter(Boolean).map((x) => q + x + q).join(d) : s.split(d.trim() || /\s+/).map((x) => x.trim().replace(/^['"]|['"]$/g, '')).filter(Boolean).join('\n') } : null),
});
D.ulangteks = () => ({ fields: [{ k: 's', type: 'text', label: _('Teks', 'Text'), v: 'Semangat!' }, { k: 'n', type: 'num', label: _('Berapa kali', 'Times'), v: 10, half: true }, { k: 'd', type: 'select', label: _('Pemisah', 'Separator'), half: true, opts: [['\n', _('Baris baru', 'New line')], [' ', _('Spasi', 'Space')], ['', _('Tidak ada', 'None')]] }], compute: ({ s, n, d }) => { if (!s || !(n > 0)) return null; need(s.length * n < 2e6, 'Hasilnya terlalu panjang.', 'The result is too long.'); return { text: Array(Math.floor(n)).fill(s).join(d) }; } });

const esc = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
/** Small Markdown to HTML converter (headings, lists, quotes, code, tables, links, emphasis). Input is escaped first. */
export function mdToHtml(src) {
  const inl = (s) => { const code = []; s = esc(s).replace(/`([^`]+)`/g, (a, c) => { code.push(c); return `\u0001${code.length - 1}\u0001`; }); const url = (u) => (/^(https?:|mailto:|#|\/|\.)/i.test(u) ? u : '#'); return s.replace(/!\[([^\]]*)\]\(([^)\s]+)\)/g, (a, t2, u) => `<img alt="${t2}" src="${url(u)}">`).replace(/\[([^\]]+)\]\(([^)\s]+)\)/g, (a, t2, u) => `<a href="${url(u)}">${t2}</a>`).replace(/\*\*(.+?)\*\*|__(.+?)__/g, (a, x, y) => `<strong>${x || y}</strong>`).replace(/(?<![\w*])\*([^*\n]+)\*|(?<!\w)_([^_\n]+)_(?!\w)/g, (a, x, y) => `<em>${x || y}</em>`).replace(/~~(.+?)~~/g, '<del>$1</del>').replace(/\u0001(\d+)\u0001/g, (a, i) => `<code>${code[i]}</code>`); };
  const L = src.replace(/\r/g, '').split('\n'), out = []; let i = 0;
  while (i < L.length) {
    const l = L[i]; let m;
    if (/^```/.test(l)) { const c = []; i++; while (i < L.length && !/^```/.test(L[i])) c.push(L[i++]); i++; out.push(`<pre><code>${esc(c.join('\n'))}</code></pre>`); }
    else if ((m = /^(#{1,6})\s+(.*)/.exec(l))) { out.push(`<h${m[1].length}>${inl(m[2])}</h${m[1].length}>`); i++; }
    else if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(l)) { out.push('<hr>'); i++; }
    else if (/^>/.test(l)) { const c = []; while (i < L.length && /^>/.test(L[i])) c.push(L[i++].replace(/^>\s?/, '')); out.push(`<blockquote>${mdToHtml(c.join('\n'))}</blockquote>`); }
    else if (/^\s*([-*+]|\d+[.)])\s+/.test(l)) { const ol = /^\s*\d/.test(l), c = []; while (i < L.length && /^\s*([-*+]|\d+[.)])\s+/.test(L[i])) c.push(`<li>${inl(L[i++].replace(/^\s*([-*+]|\d+[.)])\s+/, ''))}</li>`); out.push(`<${ol ? 'ol' : 'ul'}>${c.join('')}</${ol ? 'ol' : 'ul'}>`); }
    else if (/\|/.test(l) && /^\s*\|?[\s:|-]+$/.test(L[i + 1] || '') && /-/.test(L[i + 1])) { const row = (x) => x.trim().replace(/^\||\|$/g, '').split('|').map((c) => inl(c.trim())); const hd = row(l); i += 2; const b = []; while (i < L.length && /\|/.test(L[i])) b.push(row(L[i++])); out.push(`<table><thead><tr>${hd.map((x) => `<th>${x}</th>`).join('')}</tr></thead><tbody>${b.map((r) => `<tr>${r.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table>`); }
    else if (!l.trim()) i++;
    else { const c = []; do c.push(L[i++]); while (i < L.length && L[i].trim() && !/^(#{1,6}\s|>|```|\s*([-*+]|\d+[.)])\s)/.test(L[i])); out.push(`<p>${inl(c.join('\n')).replace(/\n/g, '<br>')}</p>`); }
  }
  return out.join('\n');
}
D.markdown = () => ({
  wide: true, fields: [T({ label: 'Markdown', lines: 16, v: _('# Judul\n\nTulis **tebal**, *miring*, atau [tautan](https://example.com).\n\n- Butir satu\n- Butir dua\n\n| Nama | Nilai |\n| --- | --- |\n| Ani | 90 |', '# Heading\n\nWrite **bold**, *italic* or a [link](https://example.com).\n\n- Item one\n- Item two\n\n| Name | Score |\n| --- | --- |\n| Ani | 90 |') })],
  compute: ({ s }) => { if (!s) return null; const html = mdToHtml(s); return { node: h('div', null, h('div', { class: 'prose', html }), h('details', { class: 'more' }, h('summary', null, _('Lihat HTML', 'Show HTML')), textOut(html, 'dokumen.html', 'text/html;charset=utf-8'))) }; },
});

// ---------- Random ----------
export const rnd = (n) => { const a = new Uint32Array(1), lim = Math.floor(2 ** 32 / n) * n; do crypto.getRandomValues(a); while (a[0] >= lim); return a[0] % n; };
export const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = rnd(i + 1); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const names = (s) => s.split(/[\n,;]+/).map((x) => x.trim()).filter(Boolean);
D.acak = () => ({
  action: _('Acak lagi', 'Draw again'),
  fields: [{ k: 'm', type: 'select', label: _('Jenis', 'Type'), opts: [['name', _('Undian nama', 'Name draw')], ['num', _('Angka acak', 'Random numbers')], ['coin', _('Lempar koin', 'Coin flip')], ['dice', _('Lempar dadu', 'Dice roll')]] },
    { k: 's', type: 'area', label: _('Nama, satu per baris', 'Names, one per line'), v: 'Ani\nBudi\nCitra\nDewi\nEko', show: (V) => V.m === 'name' }, { k: 'a', type: 'num', label: _('Dari', 'From'), v: 1, half: true, show: (V) => V.m === 'num' }, { k: 'b', type: 'num', label: _('Sampai', 'To'), v: 100, half: true, show: (V) => V.m === 'num' }, { k: 'n', type: 'num', label: _('Berapa hasil', 'How many'), v: 1, half: true }, { k: 'u', type: 'check', label: _('Jangan ada yang sama', 'No repeats'), v: true, show: (V) => V.m === 'name' || V.m === 'num' }],
  compute: ({ m, s, a, b, n, u }) => { n = Math.max(1, Math.min(1000, Math.floor(n || 1))); let r = []; if (m === 'name') { const L = names(s); if (!L.length) return null; r = u ? shuffle(L).slice(0, n) : Array.from({ length: n }, () => L[rnd(L.length)]); } else if (m === 'num') { a = Math.ceil(a); b = Math.floor(b); need(b >= a && b - a < 1e9, 'Batas atas harus lebih besar.', 'The upper limit must be higher.'); if (u) { need(n <= b - a + 1, 'Rentangnya tidak cukup untuk hasil yang berbeda semua.', 'The range is too small for unique results.'); const S = new Set(); while (S.size < n) S.add(a + rnd(b - a + 1)); r = [...S]; } else r = Array.from({ length: n }, () => a + rnd(b - a + 1)); } else if (m === 'coin') r = Array.from({ length: n }, () => (rnd(2) ? _('Angka', 'Heads') : _('Gambar', 'Tails'))); else r = Array.from({ length: n }, () => 1 + rnd(6)); return { bigLabel: _('Hasil', 'Result'), big: r.length <= 6 ? r.join(', ') : _(`${r.length} hasil`, `${r.length} results`), rows: m === 'dice' && n > 1 ? [[_('Jumlah', 'Sum'), r.reduce((x, y) => x + y, 0)]] : null, text: r.length > 6 ? r.join('\n') : null }; },
});
D.bagikelompok = () => ({
  action: _('Acak lagi', 'Shuffle again'),
  fields: [{ k: 's', type: 'area', label: _('Nama, satu per baris', 'Names, one per line'), lines: 8, v: 'Ani\nBudi\nCitra\nDewi\nEko\nFajar\nGita\nHadi' }, { k: 'm', type: 'seg', label: _('Bagi menurut', 'Split by'), opts: [['g', _('Jumlah kelompok', 'Number of groups')], ['p', _('Orang per kelompok', 'People per group')]] }, { k: 'n', type: 'num', label: _('Banyak', 'Amount'), v: 2, half: true }],
  compute: ({ s, m, n }) => { const L = shuffle(names(s)); if (!L.length || !(n >= 1)) return null; const g = Math.min(L.length, m === 'g' ? Math.floor(n) : Math.ceil(L.length / Math.floor(n))), G = Array.from({ length: g }, () => []); L.forEach((x, i) => G[i % g].push(x)); return { text: G.map((x, i) => `${_('Kelompok', 'Group')} ${i + 1}: ${x.join(', ')}`).join('\n'), name: 'kelompok.txt' }; },
});
D.linkwa = () => ({
  fields: [{ k: 'n', type: 'tel', label: _('Nomor WhatsApp', 'WhatsApp number'), ph: '0812 3456 7890', hint: _('Tidak perlu disimpan di kontak.', 'No need to save it as a contact.') }, { k: 's', type: 'area', label: _('Pesan (boleh kosong)', 'Message (optional)'), lines: 4 }],
  compute: ({ n, s }) => { let d = n.replace(/\D/g, ''); if (!d) return null; if (d.startsWith('0')) d = '62' + d.slice(1); else if (d.startsWith('8')) d = '62' + d; need(d.length >= 10 && d.length <= 15, 'Nomor ini sepertinya belum lengkap.', 'This number looks incomplete.'); const u = `https://wa.me/${d}${s ? '?text=' + encodeURIComponent(s) : ''}`; return { node: h('div', null, textOut(u, null), h('div', { class: 'outacts' }, h('a', { class: 'btn small primary', href: u, target: '_blank', rel: 'noopener noreferrer' }, _('Buka WhatsApp', 'Open WhatsApp')))) }; },
});

// ---------- Speech ----------
D.bacakan = () => {
  const syn = window.speechSynthesis; if (!syn) return { fields: [], compute: () => need(false, 'Browser ini tidak punya suara bawaan.', 'This browser has no built-in voices.') };
  const box = h('div', { class: 'outacts' }); let V; onLeave(() => syn.cancel());
  const voices = () => syn.getVoices().sort((a, b) => b.lang.startsWith('id') - a.lang.startsWith('id') || a.lang.localeCompare(b.lang));
  const pick = h('select', { 'aria-label': _('Suara', 'Voice') }); const fill = () => pick.replaceChildren(...voices().map((v) => h('option', { value: v.voiceURI }, `${v.name} (${v.lang})`))); fill(); syn.onvoiceschanged = fill;
  const say = () => { syn.cancel(); if (!V.s.trim()) return toast(_('Isi teksnya dulu.', 'Enter some text first.'), true); for (const p of V.s.match(/[^.!?\n]+[.!?\n]*/g) || []) { const u = new SpeechSynthesisUtterance(p); const v = syn.getVoices().find((x) => x.voiceURI === pick.value); if (v) { u.voice = v; u.lang = v.lang; } u.rate = V.r; u.pitch = V.p; syn.speak(u); } };
  box.append(h('button', { class: 'btn small primary', type: 'button', onclick: say }, _('Bacakan', 'Read aloud')), h('button', { class: 'btn small', type: 'button', onclick: () => (syn.paused ? syn.resume() : syn.pause()) }, _('Jeda / lanjut', 'Pause / resume')), h('button', { class: 'btn small', type: 'button', onclick: () => syn.cancel() }, _('Berhenti', 'Stop')));
  const node = h('div', { class: 'stack' }, h('label', { class: 'field' }, h('span', { class: 'lbl' }, _('Suara', 'Voice')), pick), box, h('p', { class: 'note' }, _('Suara berasal dari perangkatmu, jadi pilihannya berbeda di tiap HP dan komputer. Beberapa suara butuh internet.', 'Voices come from your device, so the choice varies. Some voices need internet.')));
  return { fields: [T(), { k: 'r', type: 'range', label: _('Kecepatan', 'Speed'), min: .5, max: 2, step: .1, v: 1, fmt: (x) => nf(x, 1) + '×' }, { k: 'p', type: 'range', label: _('Nada', 'Pitch'), min: .5, max: 1.5, step: .1, v: 1, fmt: (x) => nf(x, 1) }], compute: (v) => { V = v; return node; } };
};
export function mount(root, tool) { form(root, D[tool.id]); }
export const ids = Object.keys(D);
