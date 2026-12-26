// Tool catalogue. Each PDF tool has its own module in js/tools/<id>.js; other tools share a module per subject.

// Sections inside the PDF category
export const CATS = [
  { id: 'organize', icon: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>', name: { id: 'Atur halaman', en: 'Organize pages' } },
  { id: 'edit', icon: '<path d="M4 20h4L19 9a2.8 2.8 0 0 0-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>', name: { id: 'Edit & tanda tangan', en: 'Edit & sign' } },
  { id: 'convert', icon: '<path d="M4 8h13M13 4l4 4-4 4"/><path d="M20 16H7M11 20l-4-4 4-4"/>', name: { id: 'Konversi', en: 'Convert' } },
  { id: 'optimize', icon: '<path d="M4 6h10M18 6h2M4 12h4M12 12h8M4 18h12M20 18h0"/><circle cx="16" cy="6" r="2"/><circle cx="10" cy="12" r="2"/><circle cx="18" cy="18" r="2"/>', name: { id: 'Optimasi', en: 'Optimize' } },
  { id: 'security', icon: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>', name: { id: 'Keamanan & privasi', en: 'Security & privacy' } },
];

const ic = {
  merge: '<path d="M6 4v5a4 4 0 0 0 4 4h4a4 4 0 0 1 4 4v3"/><path d="M18 4v5a4 4 0 0 1-4 4"/><path d="M15 17l3 3 3-3"/>',
  split: '<path d="M12 3v18" stroke-dasharray="2 3"/><rect x="3" y="5" width="6" height="14" rx="1.5"/><rect x="15" y="5" width="6" height="14" rx="1.5"/>',
  rotate: '<path d="M20 11a8 8 0 1 0-2.3 5.7"/><path d="M20 4v7h-7"/>',
  organize: '<rect x="3" y="3" width="7" height="9" rx="1.5"/><rect x="14" y="3" width="7" height="9" rx="1.5"/><rect x="3" y="15" width="7" height="6" rx="1.5"/><path d="M14 18h7M18 15l3 3-3 3"/>',
  del: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13h6"/>',
  extract: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h4"/><path d="M14 3v5h5v4"/><path d="M15 16h6M18 13l3 3-3 3"/>',
  reverse: '<path d="M7 4v16M4 17l3 3 3-3"/><path d="M17 20V4M14 7l3-3 3 3"/>',
  blank: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M12 11v6M9 14h6"/>',
  nup: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M12 3v18M3 12h18"/>',
  img2pdf: '<rect x="3" y="4" width="18" height="16" rx="2"/><circle cx="9" cy="10" r="2"/><path d="M21 16l-5-5-9 9"/>',
  pdf2img: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5"/><circle cx="10" cy="12" r="1.5"/><path d="M17 18l-4-4-5 5"/>',
  text: '<path d="M5 6V4h14v2M12 4v16M9 20h6"/>',
  watermark: '<path d="M12 3s6 6.5 6 11a6 6 0 0 1-12 0c0-4.5 6-11 6-11z"/>',
  numbers: '<path d="M4 6h2v6M4 12h4"/><path d="M12 6h8M12 12h8M12 18h8"/><path d="M4 16h3l-3 4h3"/>',
  sign: '<path d="M3 17c3-1 4-8 6-8s0 9 3 9 3-5 5-5 2 3 4 3"/><path d="M3 21h18"/>',
  addtext: '<path d="M4 7V5h11v2M9.5 5v12M7 17h5"/><path d="M17 12v8M13 16h8"/>',
  addimg: '<rect x="3" y="5" width="13" height="13" rx="2"/><path d="M16 14l-4-4-9 8"/><path d="M19 3v6M16 6h6"/>',
  info: '<circle cx="12" cy="12" r="9"/><path d="M12 11v6M12 7.5v.5"/>',
  word: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M8 12l1.5 6 2.5-5 2.5 5L16 12"/>',
  sheet: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
  slides: '<rect x="3" y="4" width="18" height="12" rx="2"/><path d="M12 16v4M8 20h8"/>',
  ocr: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3"/><path d="M8 10h8M8 14h5"/>',
  compress: '<path d="M4 14h6v6M20 10h-6V4M14 10l7-7M3 21l7-7"/>',
  lock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3"/>',
  unlock: '<rect x="4" y="10" width="16" height="11" rx="2"/><path d="M8 10V7a4 4 0 0 1 7.5-2"/>',
  redact: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><rect x="8" y="11" width="8" height="3" fill="currentColor"/><path d="M8 17h5"/>',
  crop: '<path d="M6 2v14a2 2 0 0 0 2 2h14"/><path d="M18 22V8a2 2 0 0 0-2-2H2"/>',
  gray: '<circle cx="12" cy="12" r="9"/><path d="M12 3v18" /><path d="M12 3a9 9 0 0 1 0 18z" fill="currentColor"/>',
  flatten: '<path d="M12 3l9 5-9 5-9-5z"/><path d="M3 13l9 5 9-5"/>',
  compare: '<rect x="3" y="4" width="7" height="16" rx="1.5"/><rect x="14" y="4" width="7" height="16" rx="1.5"/><path d="M10 9h4M10 15h4"/>',
  scrub: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M9 13l2 2 4-4"/>',
  images: '<rect x="7" y="3" width="14" height="14" rx="2"/><path d="M3 7v12a2 2 0 0 0 2 2h12"/><circle cx="12" cy="8" r="1.5"/><path d="M21 13l-4-4-6 6"/>',
  resize: '<rect x="3" y="3" width="18" height="18" rx="2"/><path d="M14 10l7-7M15 3h6v6M10 14l-7 7M3 15v6h6"/>',
  form: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M7 9h4M7 14h10"/><rect x="14" y="8" width="3" height="2"/>',
  header: '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M4 7h16M4 17h16"/>',
  reflow: '<rect x="3" y="3" width="8" height="18" rx="1.5"/><path d="M5.5 7h3M5.5 10h3M5.5 13h3"/><rect x="14" y="6" width="7" height="15" rx="1.5"/><path d="M16 10h3M16 13h3M16 16h2"/><path d="M11 9.5l3 0"/>',
  bookmark: '<path d="M6 3h12v18l-6-4-6 4z"/>',
};

const T = (id, cat, icon, name, desc, extra = {}) => ({ id, cat, icon: ic[icon], name, desc, group: 'pdf', ...extra });

export const TOOLS = [
  // Organize
  T('merge', 'organize', 'merge', { id: 'Gabung PDF', en: 'Merge PDF' }, { id: 'Satukan beberapa PDF dan atur urutannya.', en: 'Combine several PDFs and set their order.' }, { accept: '.pdf,application/pdf', multiple: true, kw: 'combine join satukan' }),
  T('split', 'organize', 'split', { id: 'Pisah PDF', en: 'Split PDF' }, { id: 'Pecah per halaman, per rentang, atau setiap N halaman.', en: 'Split by page, by range, or every N pages.' }, { accept: '.pdf,application/pdf', kw: 'pecah bagi' }),
  T('organize', 'organize', 'organize', { id: 'Atur halaman', en: 'Organize pages' }, { id: 'Seret untuk mengurutkan, putar, gandakan, atau hapus halaman.', en: 'Drag to reorder, rotate, duplicate or remove pages.' }, { accept: '.pdf,application/pdf', multiple: true, kw: 'urutkan reorder susun' }),
  T('rotate', 'organize', 'rotate', { id: 'Putar PDF', en: 'Rotate PDF' }, { id: 'Putar satu halaman atau semuanya 90, 180, 270 derajat.', en: 'Turn one page or all of them by 90, 180 or 270 degrees.' }, { accept: '.pdf,application/pdf', kw: 'rotasi' }),
  T('delete', 'organize', 'del', { id: 'Hapus halaman', en: 'Delete pages' }, { id: 'Pilih halaman yang tidak perlu lalu buang.', en: 'Pick the pages you do not need and remove them.' }, { accept: '.pdf,application/pdf', kw: 'remove buang' }),
  T('extract', 'organize', 'extract', { id: 'Ambil halaman', en: 'Extract pages' }, { id: 'Simpan halaman pilihan sebagai PDF baru.', en: 'Save chosen pages as a new PDF.' }, { accept: '.pdf,application/pdf', kw: 'ekstrak select' }),
  T('reverse', 'organize', 'reverse', { id: 'Balik urutan', en: 'Reverse order' }, { id: 'Urutkan halaman dari terakhir ke pertama.', en: 'Order pages from last to first.' }, { accept: '.pdf,application/pdf', kw: 'terbalik' }),
  T('blank', 'organize', 'blank', { id: 'Sisipkan halaman kosong', en: 'Insert blank pages' }, { id: 'Tambahkan halaman kosong di posisi yang kamu pilih.', en: 'Add empty pages where you need them.' }, { accept: '.pdf,application/pdf', kw: 'kosong insert' }),
  T('nup', 'organize', 'nup', { id: 'Beberapa halaman per lembar', en: 'Pages per sheet' }, { id: 'Cetak 2, 4, atau 6 halaman dalam satu lembar.', en: 'Fit 2, 4 or 6 pages onto one sheet.' }, { accept: '.pdf,application/pdf', kw: 'n-up print cetak' }),
  T('crop', 'organize', 'crop', { id: 'Potong PDF', en: 'Crop PDF' }, { id: 'Pangkas margin atau pilih area halaman.', en: 'Trim margins or pick an area of the page.' }, { accept: '.pdf,application/pdf', kw: 'pangkas margin trim' }),
  T('resize', 'organize', 'resize', { id: 'Ubah ukuran halaman', en: 'Resize pages' }, { id: 'Sesuaikan ke A4, Letter, atau ukuran lain.', en: 'Fit pages to A4, Letter or a custom size.' }, { accept: '.pdf,application/pdf', kw: 'a4 f4 folio letter ukuran kertas' }),

  // Edit & sign
  T('sign', 'edit', 'sign', { id: 'Tanda tangan PDF', en: 'Sign PDF' }, { id: 'Gambar, ketik, atau unggah tanda tangan lalu tempatkan.', en: 'Draw, type or upload a signature and place it.' }, { accept: '.pdf,application/pdf', kw: 'ttd signature paraf' }),
  T('watermark', 'edit', 'watermark', { id: 'Tambah watermark', en: 'Add watermark' }, { id: 'Cap teks di setiap halaman, miring atau berulang.', en: 'Stamp text on every page, diagonal or tiled.' }, { accept: '.pdf,application/pdf', kw: 'cap tanda air' }),
  T('numbers', 'edit', 'numbers', { id: 'Nomor halaman', en: 'Page numbers' }, { id: 'Beri nomor halaman dan pilih letaknya.', en: 'Number pages and choose where they go.' }, { accept: '.pdf,application/pdf', kw: 'penomoran page number' }),
  T('addtext', 'edit', 'addtext', { id: 'Tambah teks', en: 'Add text' }, { id: 'Ketik teks baru di mana saja pada halaman.', en: 'Type new text anywhere on a page.' }, { accept: '.pdf,application/pdf', kw: 'tulis edit teks' }),
  T('addimage', 'edit', 'addimg', { id: 'Tambah gambar', en: 'Add image' }, { id: 'Tempel logo, stempel, atau foto ke halaman.', en: 'Place a logo, stamp or photo on a page.' }, { accept: '.pdf,application/pdf', kw: 'logo stempel cap' }),
  T('metadata', 'edit', 'info', { id: 'Edit properti', en: 'Edit properties' }, { id: 'Ubah judul, penulis, subjek, dan kata kunci.', en: 'Change title, author, subject and keywords.' }, { accept: '.pdf,application/pdf', kw: 'metadata judul author' }),
  T('header', 'edit', 'header', { id: 'Header & footer', en: 'Header & footer' }, { id: 'Tambahkan teks di atas atau bawah setiap halaman.', en: 'Add text above or below every page.' }, { accept: '.pdf,application/pdf', kw: 'kop kepala kaki footer header' }),
  T('forms', 'edit', 'form', { id: 'Isi formulir', en: 'Fill in forms' }, { id: 'Isi kolom formulir PDF lalu simpan.', en: 'Complete fillable PDF fields and save.' }, { accept: '.pdf,application/pdf', kw: 'form formulir isian fill' }),
  T('bookmarks', 'edit', 'bookmark', { id: 'Tambah bookmark', en: 'Add bookmarks' }, { id: 'Buat daftar isi yang bisa diklik.', en: 'Build a clickable table of contents.' }, { accept: '.pdf,application/pdf', kw: 'outline daftar isi toc penanda' }),

  // Convert
  T('reflow', 'convert', 'reflow', { id: 'Mode baca & EPUB', en: 'Reading mode & EPUB' }, { id: 'Susun ulang PDF agar nyaman dibaca di HP. Simpan sebagai HTML offline atau EPUB.', en: 'Reflow a PDF for comfortable phone reading. Save as offline HTML or EPUB.' }, { accept: '.pdf,application/pdf', kw: 'reflow epub html baca ebook buku kindle novel mobile hp' }),
  T('pdf2word', 'convert', 'word', { id: 'PDF ke Word', en: 'PDF to Word' }, { id: 'Ubah PDF menjadi DOCX yang bisa diedit.', en: 'Turn a PDF into an editable DOCX.' }, { accept: '.pdf,application/pdf', kw: 'docx word doc' }),
  T('img2pdf', 'convert', 'img2pdf', { id: 'Gambar ke PDF', en: 'Images to PDF' }, { id: 'Ubah JPG, PNG, atau WebP menjadi satu PDF.', en: 'Turn JPG, PNG or WebP into one PDF.' }, { accept: 'image/jpeg,image/png,image/webp,image/gif,image/bmp,.jpg,.jpeg,.png,.webp', multiple: true, kw: 'jpg png foto' }),
  T('pdf2img', 'convert', 'pdf2img', { id: 'PDF ke gambar', en: 'PDF to images' }, { id: 'Simpan setiap halaman sebagai JPG atau PNG.', en: 'Save every page as JPG or PNG.' }, { accept: '.pdf,application/pdf', kw: 'jpg png foto' }),
  T('pdf2text', 'convert', 'text', { id: 'PDF ke teks', en: 'PDF to text' }, { id: 'Ambil semua teks ke file .txt.', en: 'Pull all text into a .txt file.' }, { accept: '.pdf,application/pdf', kw: 'txt salin copy' }),
  T('pdf2excel', 'convert', 'sheet', { id: 'PDF ke Excel', en: 'PDF to Excel' }, { id: 'Pindahkan tabel ke XLSX.', en: 'Move tables into XLSX.' }, { accept: '.pdf,application/pdf', kw: 'xlsx excel tabel spreadsheet' }),
  T('pdf2ppt', 'convert', 'slides', { id: 'PDF ke PowerPoint', en: 'PDF to PowerPoint' }, { id: 'Jadikan setiap halaman satu slide.', en: 'Turn every page into a slide.' }, { accept: '.pdf,application/pdf', kw: 'pptx powerpoint slide presentasi' }),
  T('ocr', 'convert', 'ocr', { id: 'OCR PDF', en: 'OCR PDF' }, { id: 'Jadikan hasil scan atau foto dokumen bisa dicari dan disalin.', en: 'Make scans and document photos searchable and copyable.' }, { accept: '.pdf,application/pdf,image/jpeg,image/png,image/webp', multiple: true, kw: 'scan teks kenali recognize foto' }),
  T('extractimg', 'convert', 'images', { id: 'Ambil gambar', en: 'Extract images' }, { id: 'Simpan gambar yang ada di dalam PDF.', en: 'Save the pictures inside a PDF.' }, { accept: '.pdf,application/pdf', kw: 'foto gambar image ekstrak' }),

  // Optimize
  T('compress', 'optimize', 'compress', { id: 'Kompres PDF', en: 'Compress PDF' }, { id: 'Perkecil ukuran file dengan kualitas pilihan.', en: 'Make the file smaller at a quality you pick.' }, { accept: '.pdf,application/pdf', kw: 'perkecil kecilkan ukuran size reduce' }),
  T('grayscale', 'optimize', 'gray', { id: 'PDF hitam putih', en: 'Grayscale PDF' }, { id: 'Ubah halaman berwarna menjadi abu-abu.', en: 'Convert colour pages to gray.' }, { accept: '.pdf,application/pdf', kw: 'abu-abu grayscale hitam putih' }),
  T('flatten', 'optimize', 'flatten', { id: 'Ratakan PDF', en: 'Flatten PDF' }, { id: 'Kunci isian formulir agar tidak berubah.', en: 'Lock form fields so they cannot change.' }, { accept: '.pdf,application/pdf', kw: 'flatten kunci formulir' }),
  T('compare', 'optimize', 'compare', { id: 'Bandingkan PDF', en: 'Compare PDFs' }, { id: 'Lihat perbedaan teks antara dua PDF.', en: 'See text differences between two PDFs.' }, { accept: '.pdf,application/pdf', multiple: true, kw: 'beda diff bandingkan revisi' }),

  // Security
  T('scrub', 'security', 'scrub', { id: 'Hapus metadata', en: 'Remove metadata' }, { id: 'Bersihkan judul, penulis, dan info aplikasi pembuat.', en: 'Clear title, author and creator details.' }, { accept: '.pdf,application/pdf', kw: 'privasi bersihkan' }),
  T('protect', 'security', 'lock', { id: 'Kunci PDF', en: 'Protect PDF' }, { id: 'Tambahkan kata sandi untuk membuka file.', en: 'Add a password to open the file.' }, { accept: '.pdf,application/pdf', kw: 'password sandi enkripsi encrypt' }),
  T('unlock', 'security', 'unlock', { id: 'Buka kunci PDF', en: 'Unlock PDF' }, { id: 'Hapus kata sandi yang kamu ketahui.', en: 'Remove a password you know.' }, { accept: '.pdf,application/pdf', kw: 'password sandi decrypt' }),
  T('redact', 'security', 'redact', { id: 'Sensor PDF', en: 'Redact PDF' }, { id: 'Hitamkan teks sensitif secara permanen.', en: 'Black out sensitive text for good.' }, { accept: '.pdf,application/pdf', kw: 'sensor hitamkan redaksi rahasia' }),
];

// ---------- Tools beyond PDF ----------
Object.assign(ic, {
  image: ic.img2pdf, music: '<path d="M9 18V6l11-2v12"/><circle cx="6.5" cy="18" r="2.5"/><circle cx="17.5" cy="16" r="2.5"/>', video: '<rect x="3" y="6" width="12" height="12" rx="2"/><path d="M15 11l6-3.5v9L15 13"/>',
  letter: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M4 7l8 6 8-6"/>', doc: '<path d="M14 3H7a2 2 0 0 0-2 2v14a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V8z"/><path d="M14 3v5h5M9 13h6M9 17h4"/>',
  money: '<rect x="3" y="6" width="18" height="12" rx="2"/><circle cx="12" cy="12" r="2.6"/><path d="M6.5 12h.01M17.5 12h.01"/>', calc: '<rect x="5" y="3" width="14" height="18" rx="2"/><path d="M8.5 7h7M8.5 12h.01M12 12h.01M15.5 12h.01M8.5 16.5h.01M12 16.5h.01M15.5 16.5h.01"/>',
  heart: '<path d="M12 20s-7.5-4.6-7.5-10A4.3 4.3 0 0 1 12 7.2 4.3 4.3 0 0 1 19.5 10c0 5.4-7.5 10-7.5 10z"/>', clock: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5.5l3.5 2"/>', calendar: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4"/>',
  print: '<path d="M7 8V3h10v5M7 17H5a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2h-2"/><rect x="7" y="14" width="10" height="7" rx="1"/>', code: '<path d="M8.5 7L3.5 12l5 5M15.5 7l5 5-5 5"/>', shield: '<path d="M12 3l8 3v6c0 4.5-3.4 8.3-8 9-4.6-.7-8-4.5-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
  percent: '<path d="M18 6L6 18"/><circle cx="7.5" cy="7.5" r="2"/><circle cx="16.5" cy="16.5" r="2"/>', receipt: '<path d="M6 3h12v18l-2.4-1.6L13.2 21l-2.4-1.6L8.4 21 6 19.4z"/><path d="M9 8h6M9 12h6"/>', bank: '<path d="M3 10l9-6 9 6M5 10v8M10 10v8M14 10v8M19 10v8M3 20h18"/>', chart: '<path d="M4 4v16h16"/><path d="M7 15l4-4 3 3 5-6"/>',
  target: '<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>', umbrella: '<path d="M3 12a9 9 0 0 1 18 0zM12 12v6.5a2 2 0 0 0 4 0"/>', card: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 10h18M7 15h3"/>', tag: '<path d="M4 4h8l8 8-8 8-8-8z"/><path d="M8 8h.01"/>', users: '<circle cx="9" cy="8" r="3.2"/><path d="M3 20c0-3.5 2.7-6 6-6s6 2.5 6 6"/><path d="M16 5.2a3.2 3.2 0 0 1 0 5.8M18 14.6c1.9.9 3 2.9 3 5.4"/>',
  fuel: '<path d="M5 21V5a2 2 0 0 1 2-2h5a2 2 0 0 1 2 2v16M3.5 21h12M7.5 8h4"/><path d="M14 12h2a2 2 0 0 1 2 2v2.5a1.5 1.5 0 0 0 3 0V9l-3-3"/>', bolt: '<path d="M13 3L5 13.5h6L10 21l9-11h-6.5z"/>', brief: '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a1.5 1.5 0 0 1 1.5-1.5h3A1.5 1.5 0 0 1 15 5v2M3 12.5h18"/>', gift: '<rect x="4" y="11" width="16" height="9" rx="1"/><path d="M3 7.5h18V11H3zM12 7.5V20M12 7.5S10.5 3 8 4s.5 3.5 4 3.500zM12 7.500S13.5 3 16 4s-.5 3.5-4 3.500z"/>', moon: '<path d="M20 13.500A8.5 8.5 0 1 1 10.5 4a6.6 6.6 0 0 0 9.5 9.500z"/>',
  ruler: '<rect x="2.5" y="8" width="19" height="8" rx="1.5"/><path d="M6.5 8v3M10 8v4M13.5 8v3M17 8v4"/>', school: '<path d="M2.5 9.500L12 5l9.5 4.500L12 14z"/><path d="M6.5 11.500V16c1.5 1.6 3.4 2.3 5.5 2.300s4-.7 5.5-2.300v-4.500M21 10v5"/>', shapes: '<circle cx="8" cy="8" r="4.5"/><rect x="12.5" y="12.5" width="8" height="8" rx="1"/><path d="M4 20.500l3.5-6 3.5 6z"/>', hashi: '<path d="M9 4L7 20M17 4l-2 16M4 9h16M3.5 15h16"/>', dice: '<rect x="4" y="4" width="16" height="16" rx="3"/><path d="M8.5 8.500h.01M15.5 8.500h.01M12 12h.01M8.5 15.500h.01M15.5 15.500h.01"/>',
  drop: ic.watermark, pulse: '<path d="M3 12h4l2.5-6.500L14 18l2.5-6H21"/>', run: '<circle cx="14.5" cy="4.5" r="1.8"/><path d="M7 9l4-2 3 2.5 1.5 3H19M11 7l-1.5 5.500L13 15v5.500M9.5 13L7.5 17H4"/>', baby: '<circle cx="12" cy="12" r="8.5"/><path d="M9 11h.01M15 11h.01M9.5 15c1.5 1.2 3.5 1.2 5 0M12 3.500c0 1.5-1 2-2 2"/>',
  type: ic.text, swap: '<path d="M4 8h14l-3.5-3.500M20 16H6l3.5 3.5"/>', list: '<path d="M9 6h11M9 12h11M9 18h11M4.5 6h.01M4.5 12h.01M4.5 18h.01"/>', broom: '<path d="M19 4l-7 7M9 10l5 5-3 5.5-7.5-7.500z"/>', filter: '<path d="M4 5h16l-6 7.500V19l-4 1.500v-8z"/>', quote: '<path d="M4 6h16M4 11h16M4 16h9"/>', smile: '<circle cx="12" cy="12" r="9"/><path d="M8.5 14.500c1.8 2 5.2 2 7 0M9 9.500h.01M15 9.500h.01"/>', chat: '<path d="M4 5h16v11H10l-4.5 4v-4H4z"/>', speaker: '<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500z"/><path d="M15.5 9a4 4 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>',
  globe: '<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.5 2.6 3.8 5.6 3.8 9s-1.3 6.4-3.8 9c-2.5-2.6-3.8-5.6-3.8-9S9.5 5.6 12 3z"/>', timer: '<circle cx="12" cy="13.5" r="7.5"/><path d="M12 13.500V9.500M9.5 3h5"/>', wave: '<path d="M3 12h1.500M7 8v8M10.5 5v14M14 8.500v7M17.5 6.500v11M21 11v2"/>', mic: '<rect x="9" y="3" width="6" height="11" rx="3"/><path d="M5.5 11.500a6.5 6.5 0 0 0 13 0M12 18v3"/>', screen: '<rect x="3" y="4" width="18" height="12.5" rx="2"/><path d="M9 20.500h6M12 16.500v4"/><circle cx="12" cy="10.2" r="2"/>', scissors: '<circle cx="6.5" cy="6.5" r="2.5"/><circle cx="6.5" cy="17.5" r="2.5"/><path d="M8.7 8L20 17.500M8.7 16L20 6.5"/>', gauge: '<path d="M4 17a8.5 8.5 0 1 1 16 0"/><path d="M12 15l4-5"/>', mute: '<path d="M4 9.500v5h3.500L12 19V5L7.5 9.500zM16 9.500l5 5M21 9.500l-5 5"/>', film: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M8 5v14M16 5v14M3 12h18"/>',
  qr: '<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v2M14 20h2M18.5 18.500H20V20"/>', barcode: '<path d="M4 6v12M7 6v12M10.5 6v12M13 6v12M17 6v12M20 6v12"/>', scan: ic.ocr, idcard: '<rect x="3" y="5" width="18" height="14" rx="2"/><circle cx="8.5" cy="11" r="2"/><path d="M5.5 16c.5-1.7 1.6-2.5 3-2.500s2.5.8 3 2.500M14.5 10H18M14.5 14H18"/>', wand: '<path d="M4 20L15 9M17.5 3.500v3M16 5h3M20 10.500v2M19 11.500h2"/>', sun: '<circle cx="12" cy="12" r="4"/><path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.600L7 7M17 17l1.4 1.400M18.4 5.600L17 7M7 17l-1.4 1.4"/>', palette: '<path d="M12 3a9 9 0 1 0 0 18c1.5 0 2-1 1.5-2.2-.6-1.5.4-2.8 2-2.800H18a3 3 0 0 0 3-3C21 7 17 3 12 3z"/><path d="M7.5 12h.01M9.5 7.500h.01M14.5 7.500h.01"/>', pin: '<path d="M12 21s-6.5-6-6.5-11.500a6.5 6.5 0 0 1 13 0C18.5 15 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.3"/>',
  plusday: '<rect x="3.5" y="5" width="17" height="16" rx="2"/><path d="M3.5 10h17M8 3v4M16 3v4M12 12.500v5M9.5 15h5"/>', search2: '<circle cx="11" cy="11" r="7"/><path d="M20 20l-3.5-3.5"/>', copy2: '<rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2"/>',
  key: '<circle cx="8" cy="15" r="4"/><path d="M11 12l8.5-8.500M16 7l3 3"/>', braces: '<path d="M9 4c-2.5 0-3 1.2-3 3v2.500C6 11 5 12 3.5 12 5 12 6 13 6 14.500V17c0 1.8.5 3 3 3M15 4c2.5 0 3 1.2 3 3v2.500c0 1.5 1 2.5 2.5 2.5-1.5 0-2.5 1-2.5 2.500V17c0 1.8-.5 3-3 3"/>', link: '<path d="M10 14a4 4 0 0 0 6 .5l3-3a4.2 4.2 0 0 0-6-6l-1.5 1.500M14 10a4 4 0 0 0-6-.5l-3 3a4.2 4.2 0 0 0 6 6l1.5-1.5"/>', box: '<path d="M3.5 7.500L12 3l8.5 4.500v9L12 21l-8.5-4.500z"/><path d="M3.5 7.500L12 12l8.5-4.500M12 12v9"/>', award: '<circle cx="12" cy="9" r="5.5"/><path d="M8.5 13.500L7 21l5-2.5 5 2.5-1.5-7.5"/>', grid: ic.nup, puzzle: '<rect x="3.5" y="3.5" width="17" height="17" rx="1.5"/><path d="M9.2 3.500v17M14.8 3.500v17M3.5 9.200h17M3.5 14.800h17"/>', tasks: '<path d="M4 6.500l1.5 1.500L8.5 5M4 16.500L5.5 18l3-3M12 7h8M12 17h8"/>',
});

export const GROUPS = [
  { id: 'pdf', icon: ic.doc, name: { id: 'PDF', en: 'PDF' }, desc: { id: 'Gabung, kompres, tanda tangan, dan ubah PDF ke format lain.', en: 'Merge, compress, sign and convert PDFs.' } },
  { id: 'gambar', icon: ic.image, name: { id: 'Gambar & QR', en: 'Images & QR' }, desc: { id: 'Kecilkan foto, buat pas foto, ganti latar, dan buat kode QR.', en: 'Shrink photos, make ID photos, change backgrounds and create QR codes.' } },
  { id: 'media', icon: ic.video, name: { id: 'Audio & video', en: 'Audio & video' }, desc: { id: 'Potong, kompres, gabung, dan rekam.', en: 'Trim, compress, join and record.' } },
  { id: 'dokumen', icon: ic.letter, name: { id: 'Surat & dokumen', en: 'Letters & documents' }, desc: { id: 'Isi formulir, lalu unduh sebagai PDF atau Word.', en: 'Fill in a form, then download as PDF or Word. Letters are in Indonesian.' } },
  { id: 'uang', icon: ic.money, name: { id: 'Keuangan & kerja', en: 'Money & work' }, desc: { id: 'Cicilan, pajak, THR, BPJS, zakat, dan tagihan.', en: 'Loans, Indonesian tax, holiday bonus, zakat and bills.' } },
  { id: 'hitung', icon: ic.calc, name: { id: 'Hitung & sekolah', en: 'Maths & school' }, desc: { id: 'Kalkulator, konversi satuan, nilai, dan statistik.', en: 'Calculators, unit conversion, grades and statistics.' } },
  { id: 'sehat', icon: ic.heart, name: { id: 'Kesehatan', en: 'Health' }, desc: { id: 'BMI, kalori, kehamilan, tidur, dan lari.', en: 'BMI, calories, pregnancy, sleep and running.' } },
  { id: 'waktu', icon: ic.clock, name: { id: 'Waktu & tanggal', en: 'Time & dates' }, desc: { id: 'Umur, weton, hijriah, zona waktu, dan timer.', en: 'Age, calendars, time zones and timers.' } },
  { id: 'teks', icon: ic.type, name: { id: 'Teks', en: 'Text' }, desc: { id: 'Hitung kata, rapikan teks, terbilang, dan acak nama.', en: 'Count words, clean up text and draw names.' } },
  { id: 'cetak', icon: ic.print, name: { id: 'Siap cetak', en: 'Printables' }, desc: { id: 'Kalender, kertas bergaris, sertifikat, label, dan latihan soal.', en: 'Calendars, lined paper, certificates, labels and worksheets.' } },
  { id: 'data', icon: ic.code, name: { id: 'Data & developer', en: 'Data & developer' }, desc: { id: 'Excel, CSV, JSON, warna, dan regex.', en: 'Excel, CSV, JSON, colours and regex.' } },
  { id: 'aman', icon: ic.shield, name: { id: 'Keamanan', en: 'Security' }, desc: { id: 'Kata sandi, enkripsi, dan sensor data pribadi.', en: 'Passwords, encryption and hiding personal data.' } },
];

const IMGS = 'image/*,.heic,.heif,.jpg,.jpeg,.png,.webp,.gif,.bmp,.svg,.avif', VIDS = 'video/*,.mp4,.mov,.mkv,.webm,.m4v,.avi,.3gp', AUDS = 'audio/*,.mp3,.wav,.m4a,.ogg,.opus,.flac,.aac', PDF = '.pdf,application/pdf';
/** One tool per line: id|icon|nama|name|deskripsi|description|kata kunci. */
const add = (group, module, extra, lines) => {
  for (const line of lines.trim().split('\n')) {
    const [id, icon, nid, nen, did, den, kw = ''] = line.trim().split('|');
    if (!ic[icon]) throw new Error('No icon ' + icon);
    TOOLS.push({ id, cat: null, group, module, icon: ic[icon], name: { id: nid, en: nen }, desc: { id: did, en: den }, kw, ...extra });
  }
};
add('pdf', 'pdfplus', { cat: 'organize', accept: PDF }, `
pdfbuklet|reflow|Buat buklet|Booklet|Susun halaman agar bisa dilipat menjadi buku kecil.|Arrange pages to fold into a small book.|booklet buku lipat cetak
pdfselang|merge|Gabung scan bolak-balik|Interleave scans|Satukan scan sisi depan dan sisi belakang secara selang-seling.|Combine scans of front and back sides in order.|interleave alternate duplex adf
pdfbelah|split|Belah halaman ganda|Split double pages|Pisahkan scan buku yang dua halamannya jadi satu.|Separate book scans with two pages on one sheet.|spread scan buku half
pdfkosong|del|Hapus halaman kosong|Remove blank pages|Cari dan buang halaman kosong secara otomatis.|Find and drop empty pages automatically.|blank empty scan
pdfmargin|resize|Tambah margin PDF|Add PDF margins|Beri ruang kosong di pinggir untuk jilid atau catatan.|Add space at the edges for binding or notes.|jilid pinggir binding
pdfposter|grid|Cetak poster|Poster print|Perbesar halaman ke beberapa lembar A4.|Enlarge a page over several A4 sheets.|besar tile banner spanduk`);
add('pdf', 'pdfplus', { cat: 'edit', accept: PDF }, `
pdfstempel|award|Stempel PDF|Stamp PDF|Beri cap LUNAS, DISETUJUI, atau tulisan sendiri.|Add a PAID, APPROVED or custom stamp.|cap lunas approved tanggal
pdflampiran|link|Lampiran PDF|PDF attachments|Selipkan file ke dalam PDF atau ambil yang sudah ada.|Attach files to a PDF or take them out.|attach attachment sisip file
pdfanotasi|broom|Hapus komentar|Remove comments|Buang stabilo, catatan, dan coretan dari PDF.|Remove highlights, notes and drawings.|annotation highlight stabilo markup`);
add('pdf', 'pdfplus', { cat: 'convert', accept: PDF }, `
pdfpanjang|images|PDF ke gambar panjang|PDF to long image|Sambung semua halaman menjadi satu gambar memanjang.|Join all pages into one tall image.|long jpg screenshot
pdfmarkdown|code|PDF ke Markdown|PDF to Markdown|Ambil judul dan paragraf dalam format Markdown.|Get headings and paragraphs as Markdown.|md notion obsidian`);
add('pdf', 'pdfplus', { cat: 'optimize', accept: PDF }, `
pdfgelap|moon|PDF mode gelap|Dark mode PDF|Balik warna halaman agar nyaman dibaca malam hari.|Invert page colours for reading at night.|dark invert malam sepia
pdfperbaiki|wand|Perbaiki PDF rusak|Repair PDF|Pulihkan PDF yang tidak bisa dibuka.|Recover a PDF that will not open.|repair corrupt rusak error
pdfinfo|info|Info PDF|PDF info|Lihat ukuran kertas, jumlah kata, pembuat, dan rincian lain.|See page size, word count, creator and more.|detail ukuran jumlah kata`);
add('pdf', 'pdfbaru', { cat: 'convert', accept: 'image/*,.heic,.heif', multiple: true }, `
pdfscan|img2pdf|Scan dokumen|Scan documents|Foto dokumen dengan kamera, luruskan, lalu jadikan PDF.|Photograph documents, straighten them and make a PDF.|scan scanner kamera foto ktp ijazah camscanner`);
add('pdf', 'pdfbaru', { cat: 'convert', accept: '.docx,.txt,.md,text/plain,application/vnd.openxmlformats-officedocument.wordprocessingml.document' }, `
wordpdf|word|Word ke PDF|Word to PDF|Ubah file DOCX, TXT, atau Markdown menjadi PDF.|Turn DOCX, TXT or Markdown files into PDF.|docx doc txt markdown teks konversi`);
add('pdf', 'pdfbaru', { cat: 'convert', accept: '.xlsx,.csv,.tsv,text/csv,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet' }, `
excelpdf|sheet|Excel ke PDF|Excel to PDF|Ubah tabel Excel atau CSV menjadi PDF.|Turn Excel or CSV tables into PDF.|xlsx csv tabel spreadsheet konversi`);
add('pdf', 'pdfbaru', { cat: 'edit', accept: PDF }, `
pdflurus|crop|Luruskan scan PDF|Straighten scans|Tegakkan halaman hasil scan yang miring secara otomatis.|Fix tilted scanned pages automatically.|deskew miring scan lurus`);
add('pdf', 'pdfbaru', { cat: 'optimize', accept: PDF, multiple: true }, `
pdfcari|info|Cari di banyak PDF|Search in PDFs|Temukan kata di beberapa PDF sekaligus.|Find words across several PDFs at once.|search find temukan kata dokumen`);
add('pdf', 'pdfplus', { cat: 'optimize', accept: PDF }, `
pdfraster|images|PDF jadi gambar (anti salin)|Rasterize PDF|Buat teks PDF tidak mudah disalin atau diedit.|Make PDF text hard to copy or edit.|rasterize flatten anti copy kunci
pdfwarna|sun|Atur warna PDF|Adjust PDF colours|Ubah kecerahan, kontras, dan saturasi halaman.|Change brightness, contrast and saturation.|brightness contrast terang gelap scan pudar`);
add('gambar', 'gambar', { accept: IMGS, multiple: true }, `
imgkompres|compress|Kompres foto|Compress images|Kecilkan ukuran foto, bisa sampai batas KB tertentu.|Make photos smaller, down to a KB limit you set.|perkecil kecilkan 200kb 100kb 500kb ukuran file cpns upload jpg
imgukuran|resize|Ubah ukuran foto|Resize images|Ganti ukuran piksel, termasuk ukuran Instagram dan YouTube.|Change pixel size, with Instagram and YouTube presets.|resize pixel instagram story thumbnail dimensi
imgkonversi|swap|Konversi gambar|Convert images|Ubah HEIC, PNG, WebP, atau SVG menjadi JPG dan sebaliknya.|Turn HEIC, PNG, WebP or SVG into JPG and back.|heic iphone jpg png webp svg avif
imgputar|rotate|Putar & balik foto|Rotate & flip|Putar, cerminkan, atau luruskan foto miring.|Turn, mirror or straighten photos.|rotate flip mirror miring
imgwatermark|watermark|Watermark foto|Watermark images|Beri nama atau tanda air pada foto.|Put your name or mark on photos.|tanda air hak cipta logo
imgatur|sun|Atur cahaya & warna|Adjust light & colour|Perbaiki kecerahan, kontras, warna, dan ketajaman.|Fix brightness, contrast, colour and sharpness.|edit foto terang kontras saturasi tajam enhance
imgefek|wand|Efek foto|Photo effects|Sketsa pensil, hitam putih, foto jadul, dan lainnya.|Pencil sketch, black and white, vintage and more.|filter sketsa sepia blur pixel duotone
imghapuslatar|scissors|Hapus latar polos|Remove plain background|Buat latar transparan atau ganti warnanya.|Make a plain background transparent or change its colour.|background transparan png putih merah biru
ttdbersih|sign|Bersihkan tanda tangan|Clean up a signature|Ubah foto tanda tangan menjadi PNG transparan.|Turn a photo of a signature into a transparent PNG.|ttd signature transparan
imgbentuk|shapes|Foto bulat & bentuk|Round & shaped photos|Potong foto menjadi lingkaran, hati, atau sudut membulat.|Cut photos into circles, hearts or rounded corners.|circle lingkaran profil rounded
imgbingkai|screen|Bingkai tangkapan layar|Screenshot frame|Beri latar dan bingkai agar screenshot lebih rapi.|Give screenshots a background and frame.|screenshot mockup browser presentasi
fotometa|pin|Hapus lokasi foto|Remove photo location|Lihat lalu hapus data lokasi dan kamera dari foto.|View and remove location and camera data.|exif gps metadata privasi
kolase|images|Kolase foto|Photo collage|Susun beberapa foto dalam satu gambar.|Arrange several photos in one picture.|collage gabung sambung foto stitch
gifbuat|film|Foto jadi GIF|Images to GIF|Buat animasi GIF dari beberapa gambar.|Make an animated GIF from pictures.|animasi gif boomerang`);
add('gambar', 'gambar', { accept: IMGS }, `
imgpotong|crop|Potong foto|Crop image|Pilih bagian foto dengan rasio bebas atau tetap.|Choose part of a photo, freely or with a fixed ratio.|crop rasio pangkas
pasfoto|idcard|Pas foto|ID photo|Buat pas foto 2x3, 3x4, 4x6 dan lembar siap cetak.|Make ID photos and a ready-to-print sheet.|3x4 4x6 2x3 ktp visa latar merah biru ijazah
imgsensor|redact|Sensor foto|Censor image|Tutup wajah, pelat nomor, atau alamat.|Cover faces, number plates or addresses.|blur pixel wajah nik privasi
imgbelah|grid|Potong foto grid|Split image into grid|Bagi foto untuk grid Instagram atau carousel.|Split a photo for an Instagram grid or carousel.|instagram 3x3 9 bagian carousel
meme|smile|Buat meme|Meme maker|Tambahkan teks atas dan bawah pada gambar.|Add top and bottom text to an image.|lucu teks caption
paletwarna|palette|Palet warna dari foto|Colours from a photo|Ambil warna utama dan kode HEX dari gambar.|Get the main colours and HEX codes from a picture.|color picker hex pipet
favicon|globe|Favicon & ikon situs|Favicon maker|Buat ikon situs lengkap dari satu gambar.|Create a full site icon set from one image.|ico website icon pwa`);
add('gambar', 'qr', {}, `
qrbuat|qr|Buat kode QR|Create QR code|Untuk tautan, WhatsApp, Wi-Fi, kontak, dan lokasi.|For links, WhatsApp, Wi-Fi, contacts and places.|qr code qris wifi barcode generator
qrbaca|scan|Baca QR & barcode|Read QR & barcodes|Pindai dari kamera atau foto.|Scan from the camera or a photo.|scan scanner kamera
barcode|barcode|Buat barcode|Create barcode|Code 128, EAN-13, UPC, dan lainnya.|Code 128, EAN-13, UPC and more.|ean13 code128 produk toko`);
add('media', 'media', { accept: VIDS }, `
vidkompres|compress|Kompres video|Compress video|Kecilkan video agar muat dikirim lewat WhatsApp atau email.|Shrink videos for WhatsApp or email.|perkecil whatsapp 16mb ukuran
vidpotong|scissors|Potong video|Trim video|Ambil bagian video yang kamu perlukan.|Keep only the part you need.|cut trim klip
vidukuran|resize|Ubah bentuk video|Reshape video|Sesuaikan untuk TikTok, Reels, Instagram, atau YouTube.|Fit TikTok, Reels, Instagram or YouTube.|9:16 vertical crop resize story
vidkonversi|swap|Konversi video|Convert video|Ubah MOV, MKV, atau WebM menjadi MP4.|Turn MOV, MKV or WebM into MP4.|mp4 mov mkv webm
vidaudio|music|Video ke MP3|Video to MP3|Ambil suara dari video.|Get the sound out of a video.|mp3 ekstrak audio lagu
vidsuara|mute|Suara video|Video sound|Hilangkan, ganti, atau tambahkan musik ke video.|Remove, replace or add music to a video.|mute bisu musik backsound
vidcepat|gauge|Kecepatan video|Video speed|Percepat, perlambat, atau putar mundur video.|Speed up, slow down or reverse a video.|slow motion timelapse fast reverse
vidputar|rotate|Putar video|Rotate video|Perbaiki video yang miring atau terbalik.|Fix sideways or upside-down videos.|rotate flip mirror
vidteks|addtext|Teks di video|Text on video|Tambahkan judul, keterangan, atau watermark.|Add a title, caption or watermark.|watermark caption tulisan
vidfilter|sun|Filter video|Video filters|Atur terang, warna hangat, hitam putih, dan lainnya.|Brighter, warmer, black and white and more.|warna brightness kontras
vidgif|film|Video ke GIF|Video to GIF|Ubah potongan video menjadi GIF.|Turn part of a video into a GIF.|animasi gif
vidframe|images|Ambil gambar dari video|Frames from video|Simpan satu atau banyak gambar dari video.|Save one or many pictures from a video.|screenshot frame thumbnail`);
add('media', 'media', { accept: VIDS, multiple: true }, `
vidgabung|merge|Gabung video|Join videos|Satukan beberapa video secara berurutan.|Join several videos one after another.|merge sambung`);
add('media', 'media', { accept: IMGS, multiple: true }, `
vidfoto|images|Foto jadi video|Photos to video|Buat video slideshow dengan musik.|Make a slideshow video with music.|slideshow kenangan musik`);
add('media', 'media', { accept: AUDS }, `
audpotong|scissors|Potong audio|Trim audio|Buat nada dering atau ambil bagian lagu.|Make ringtones or keep part of a song.|cut ringtone nada dering mp3
audkonversi|swap|Konversi audio|Convert audio|Ubah ke MP3, M4A, WAV, atau OGG.|Convert to MP3, M4A, WAV or OGG.|mp3 wav m4a ogg opus voice note
audcepat|gauge|Tempo & nada audio|Audio tempo & pitch|Percepat rekaman atau ubah nadanya.|Speed up a recording or change its pitch.|speed pitch key lagu
audefek|wave|Efek audio|Audio effects|Ratakan volume, bass, gema, 8D, dan karaoke.|Normalise, bass, echo, 8D and karaoke.|volume bass karaoke normalize noise`);
add('media', 'media', { accept: AUDS, multiple: true }, `
audgabung|merge|Gabung audio|Join audio|Sambung atau tumpuk beberapa file audio.|Join or mix several audio files.|merge mix lagu`);
add('media', 'media', {}, `
rekamsuara|mic|Rekam suara|Voice recorder|Rekam mikrofon dan simpan sebagai MP3.|Record the microphone and save as MP3.|voice recorder mp3 memo
rekamlayar|screen|Rekam layar & kamera|Screen & camera recorder|Rekam layar komputer atau kamera.|Record your computer screen or camera.|screen recorder webcam tutorial
teleprompter|quote|Teleprompter|Teleprompter|Baca naskah yang bergerak saat merekam video.|Read a scrolling script while filming.|naskah pidato
subtitle|chat|Geser subtitle|Subtitle shifter|Perbaiki waktu dan ubah format SRT atau VTT.|Fix timing and convert SRT or VTT.|srt vtt sinkron sync
nada|speaker|Suara tidur & nada|Noise & tones|Brown noise, suara hujan, dan nada frekuensi.|Brown noise, rain-like sound and pure tones.|white noise frekuensi tes speaker fokus
metronom|timer|Metronom|Metronome|Penjaga tempo untuk latihan musik.|Keep time while practising.|bpm tempo musik`);
add('dokumen', 'surat', {}, `
lamaran|brief|Surat lamaran kerja|Job application letter|Isi data, langsung jadi surat lamaran.|Fill in your details to get an application letter.|kerja cover letter loker
cv|idcard|Buat CV|CV maker|Daftar riwayat hidup rapi dan mudah dibaca sistem HRD.|A tidy CV that hiring systems can read.|riwayat hidup resume ats
invoice|receipt|Invoice & penawaran|Invoice & quote|Buat tagihan, penawaran, PO, atau nota penjualan.|Create invoices, quotes, purchase orders or receipts.|faktur tagihan nota po umkm
kwitansi|receipt|Kwitansi|Payment receipt|Bukti pembayaran lengkap dengan terbilang.|A receipt with the amount in words.|bukti bayar pembayaran
slipgaji|money|Slip gaji|Payslip|Rincian gaji, tunjangan, dan potongan karyawan.|Salary, allowances and deductions.|payroll gaji karyawan
izinsekolah|school|Surat izin sekolah|School absence note|Untuk anak yang sakit atau ada acara keluarga.|For a child who is ill or away.|sakit tidak masuk siswa
izinkerja|calendar|Surat izin & cuti kerja|Work leave letter|Izin tidak masuk, sakit, atau cuti tahunan.|Absence, sick leave or annual leave.|cuti izin kantor
resign|extract|Surat pengunduran diri|Resignation letter|Surat resign yang sopan.|A polite resignation letter.|resign mundur keluar kerja
kuasa|users|Surat kuasa|Power of attorney|Beri wewenang kepada orang lain untuk mengurus sesuatu.|Authorise someone to act for you.|wakil ambil bpkb
pernyataan|doc|Surat pernyataan|Statement letter|Pernyataan resmi dengan tempat meterai.|A formal statement with room for a duty stamp.|meterai cpns
ketkerja|brief|Surat keterangan kerja|Employment certificate|Untuk karyawan aktif atau yang sudah berhenti.|For current or former employees.|paklaring pengalaman kerja
undangan|letter|Surat undangan resmi|Formal invitation|Undangan rapat atau acara dengan kop surat.|A meeting or event invitation with letterhead.|rapat acara
sewa|bank|Perjanjian sewa|Rental agreement|Kontrak sewa rumah, kos, ruko, atau kendaraan.|A lease for a house, room, shop or vehicle.|kontrak rumah kos ruko
hutang|money|Perjanjian utang piutang|Loan agreement|Catat pinjaman uang antara dua pihak.|Record a loan between two people.|hutang pinjam uang
jualbeli|tag|Perjanjian jual beli|Sale agreement|Untuk jual beli motor, mobil, atau barang lain.|For selling a vehicle or other item.|motor mobil tanah
rekomendasi|award|Surat rekomendasi|Recommendation letter|Untuk beasiswa, kuliah, atau pekerjaan.|For scholarships, study or work.|beasiswa referensi
pengaduan|chat|Surat pengaduan|Complaint letter|Keluhan resmi untuk barang atau layanan.|A formal complaint about a product or service.|komplain keluhan refund
notulen|tasks|Notulen rapat|Meeting minutes|Catatan rapat, keputusan, dan tindak lanjut.|Discussion, decisions and follow-ups.|rapat meeting catatan`);
add('uang', 'calc', {}, `
cicilan|bank|Simulasi cicilan & KPR|Loan & mortgage|Hitung angsuran KPR, motor, atau pinjaman.|Work out monthly payments on a loan.|kredit kpr angsuran anuitas flat bunga
pph21|receipt|Pajak gaji PPh 21|Income tax PPh 21|Perkirakan pajak gaji setahun sesuai tarif progresif.|Estimate yearly Indonesian salary tax.|pajak ptkp penghasilan gaji bersih
thr|gift|Hitung THR|Holiday bonus (THR)|THR penuh atau prorata sesuai masa kerja.|Full or pro-rated holiday bonus.|tunjangan hari raya lebaran
lembur|clock|Upah lembur|Overtime pay|Lembur hari kerja dan hari libur.|Overtime on work days and holidays.|overtime jam upah
bpjs|shield|Iuran BPJS|BPJS contributions|Bagian karyawan dan perusahaan.|Employee and employer shares.|ketenagakerjaan kesehatan jht jp
gajikonversi|swap|Konversi gaji|Salary converter|Ubah gaji bulanan ke harian, per jam, atau tahunan.|Monthly pay to daily, hourly or yearly.|per jam harian umr
zakat|moon|Kalkulator zakat|Zakat calculator|Zakat penghasilan, harta, emas, dan fitrah.|Zakat on income, savings, gold and fitrah.|baznas nisab emas fitrah mal
diskon|percent|Hitung diskon|Discount|Harga setelah diskon, termasuk diskon bertingkat.|Price after one or several discounts.|potongan harga sale promo
ppn|percent|Hitung PPN|VAT (PPN)|Tambah atau keluarkan PPN dari harga.|Add or take out Indonesian VAT.|pajak vat dpp 11% 12%
margin|tag|Harga jual & laba|Price & margin|Tentukan harga jual dari modal dan target laba.|Set a selling price from cost and margin.|untung markup hpp jualan
bep|target|Titik impas usaha|Break-even point|Berapa yang harus terjual agar balik modal.|How much to sell to cover costs.|bep modal usaha umkm
splitbill|users|Bagi tagihan|Split the bill|Bagi rata termasuk pajak dan layanan.|Split evenly with tax and service.|patungan makan split
hargasatuan|tag|Bandingkan harga satuan|Unit price|Cari kemasan yang paling hemat.|Find the pack with the best value.|murah hemat belanja
listrik|bolt|Biaya listrik|Electricity cost|Perkirakan tagihan dari daya alat dan tarif PLN.|Estimate the bill from appliances and PLN rates.|pln token kwh watt
bbm|fuel|Biaya BBM perjalanan|Fuel cost|Hitung liter dan biaya bensin.|Fuel needed and its cost.|bensin pertalite mudik km
deposito|bank|Bunga deposito|Time deposit|Hasil deposito setelah pajak.|Deposit returns after tax.|bunga tabungan bank
investasi|chart|Pertumbuhan investasi|Investment growth|Simulasi menabung rutin dengan bunga berbunga.|Regular saving with compound growth.|reksadana saham compound
target|target|Target tabungan|Savings goal|Berapa yang harus ditabung tiap bulan.|How much to save each month.|nabung tujuan menikah haji
danadarurat|umbrella|Dana darurat|Emergency fund|Jumlah ideal sesuai pengeluaranmu.|A suitable amount for your spending.|tabungan aman
kartukredit|card|Lunasi kartu kredit|Credit card payoff|Lama pelunasan dan total bunga.|Time to pay off and total interest.|bunga hutang paylater
inflasi|chart|Dampak inflasi|Inflation|Nilai uang di masa depan.|What money will be worth later.|nilai uang harga`);
add('hitung', 'hitung', {}, `
kalkulator|calc|Kalkulator ilmiah|Scientific calculator|Sin, log, pangkat, dan riwayat hitungan.|Sin, log, powers and a history.|calculator scientific
konversi|ruler|Konversi satuan|Unit converter|Panjang, berat, luas, suhu, data, dan lainnya.|Length, weight, area, temperature, data and more.|cm inch kg pound hektar celcius
grafik|chart|Grafik fungsi|Function plotter|Gambar grafik persamaan matematika.|Plot mathematical functions.|plot fungsi kurva`);
add('hitung', 'calc', {}, `
persen|percent|Hitung persen|Percentages|Persen dari angka, kenaikan, dan penurunan.|Percent of a number, rises and falls.|persentase naik turun
nilaiakhir|school|Nilai akhir yang dibutuhkan|Final grade needed|Berapa nilai ujian agar lulus.|The exam score you need to pass.|uas uts ujian target
ipk|school|Hitung IPK|GPA|IP semester dan IPK dari SKS dan nilai.|Term and overall GPA.|ip sks kuliah gpa
statistik|chart|Statistik data|Statistics|Rata-rata, median, modus, dan simpangan baku.|Mean, median, mode and standard deviation.|mean median modus rata-rata standar deviasi
pecahan|percent|Pecahan|Fractions|Tambah, kurang, kali, bagi, dan sederhanakan.|Add, subtract, multiply, divide, simplify.|fraction sederhana
bangun|shapes|Luas & volume|Area & volume|Bangun datar dan bangun ruang.|Flat shapes and solids.|lingkaran segitiga tabung kubus keliling
kpkfpb|hashi|KPK & FPB|LCM & GCD|Lengkap dengan faktor prima.|With prime factors.|faktor prima
kuadrat|chart|Persamaan kuadrat|Quadratic equations|Akar, puncak, dan langkah penyelesaian.|Roots, vertex and steps.|abc rumus akar
rasio|swap|Perbandingan senilai|Ratios|Cari nilai yang belum diketahui.|Find the missing value.|rasio skala proporsi
kombinasi|dice|Permutasi & kombinasi|Permutations|Hitung peluang dan susunan.|Count arrangements and selections.|peluang faktorial
basis|hashi|Konversi bilangan|Number bases|Biner, oktal, desimal, dan heksadesimal.|Binary, octal, decimal and hex.|biner hex desimal
romawi|type|Angka Romawi|Roman numerals|Ubah dua arah.|Convert both ways.|roman`);
add('sehat', 'calc', {}, `
bmi|ruler|BMI & berat ideal|BMI & ideal weight|Dengan batas untuk orang Asia.|With Asian cut-offs.|berat badan ideal gemuk kurus
kalori|bolt|Kebutuhan kalori|Calorie needs|Kalori harian untuk turun, tetap, atau naik berat.|Daily calories to lose, keep or gain weight.|tdee bmr diet
airminum|drop|Kebutuhan air minum|Water intake|Perkiraan sesuai berat dan aktivitas.|Based on weight and activity.|minum gelas
tidur|moon|Jam tidur ideal|Sleep times|Waktu tidur dan bangun sesuai siklus tidur.|Bed and wake times by sleep cycle.|siklus bangun
hpl|baby|Hari perkiraan lahir|Due date|Usia kehamilan dan perkiraan kelahiran.|Pregnancy week and due date.|hamil kehamilan hpht
masasubur|calendar|Masa subur|Fertile window|Perkiraan ovulasi dan haid berikutnya.|Estimated ovulation and next period.|haid ovulasi menstruasi
detakjantung|pulse|Zona detak jantung|Heart rate zones|Rentang detak untuk tiap intensitas olahraga.|Target ranges for exercise.|cardio maksimal
pace|run|Pace lari|Running pace|Pace, waktu, dan jarak lari.|Pace, time and distance.|marathon 5k 10k kecepatan
lemak|gauge|Lemak tubuh|Body fat|Perkiraan dari lingkar tubuh.|Estimate from measurements.|body fat navy`);
add('waktu', 'waktu', {}, `
umur|calendar|Hitung umur|Age calculator|Umur tepat dalam tahun, bulan, dan hari.|Exact age in years, months and days.|usia ulang tahun lahir
selisihtanggal|swap|Selisih tanggal|Days between dates|Hitung hari dan hari kerja antara dua tanggal.|Days and working days between dates.|jarak hari kerja
tambahhari|plusday|Tambah atau kurangi hari|Add or subtract days|Cari tanggal setelah sekian hari.|Find a date some days away.|tanggal nanti jatuh tempo
weton|moon|Weton Jawa|Javanese weton|Pasaran, neptu, dan hari peringatan.|Javanese day, neptu and memorial days.|jawa neptu pasaran primbon selamatan
hijriah|moon|Kalender hijriah|Hijri date|Ubah tanggal masehi ke hijriah dan sebaliknya.|Convert Gregorian and Hijri dates.|islam hijri ramadan
zonawaktu|globe|Zona waktu dunia|World time zones|WIB, WITA, WIT, dan kota lain.|Compare times across cities.|wib wita wit meeting
jamkerja|brief|Hitung jam kerja|Work hours|Total jam dari absensi masuk dan pulang.|Total hours from start and end times.|absen timesheet
timer|timer|Timer & stopwatch|Timer & stopwatch|Hitung waktu maju atau mundur.|Count up or down.|alarm waktu masak
pomodoro|target|Pomodoro|Pomodoro|Fokus belajar dengan jeda teratur.|Focus with regular breaks.|fokus belajar kerja
hitungmundur|clock|Hitung mundur acara|Countdown|Berapa lama lagi menuju hari penting.|Time left until a big day.|countdown lebaran nikah tahun baru`);
add('teks', 'teks', {}, `
hitungkata|quote|Hitung kata & karakter|Word counter|Jumlah kata, karakter, dan waktu baca.|Words, characters and reading time.|word count karakter huruf
ubahkapital|type|Ubah huruf besar kecil|Change case|HURUF BESAR, huruf kecil, Judul, dan lainnya.|UPPER, lower, Title and more.|kapital uppercase lowercase
terbilang|money|Terbilang|Number to words|Ubah angka menjadi kalimat, termasuk rupiah.|Write numbers out in words.|rupiah angka huruf kwitansi
bersihteks|broom|Rapikan teks|Clean up text|Buang spasi ganda, baris patah, dan format aneh.|Remove extra spaces and broken lines.|spasi enter salin pdf
cariganti|search2|Cari & ganti|Find & replace|Ganti banyak kata sekaligus.|Replace many words at once.|replace find
aturbaris|list|Urutkan & saring baris|Sort & filter lines|Urutkan, hapus duplikat, dan beri nomor.|Sort, remove duplicates and number lines.|duplikat abjad sort
ambildata|filter|Ambil email & nomor|Extract emails & numbers|Kumpulkan email, nomor HP, dan tautan dari teks.|Collect emails, phone numbers and links.|ekstrak telepon link
bandingteks|compare|Bandingkan teks|Compare text|Lihat bedanya dua versi tulisan.|See how two versions differ.|diff beda revisi
linkwa|chat|Link WhatsApp|WhatsApp link|Buat tautan chat tanpa simpan nomor.|Make a chat link without saving the number.|wa.me whatsapp chat
acak|dice|Undian & acak nama|Random picker|Pilih nama, angka, koin, atau dadu.|Pick names, numbers, coins or dice.|spin arisan giveaway random
bagikelompok|users|Bagi kelompok|Make groups|Bagi daftar nama menjadi kelompok acak.|Split names into random groups.|tim kelas acak
gayahuruf|wand|Huruf unik|Fancy text|Gaya huruf untuk bio dan nama.|Text styles for bios and names.|instagram font bio keren
bacakan|speaker|Bacakan teks|Read aloud|Dengarkan teks dengan suara perangkat.|Listen to text with your device’s voice.|text to speech suara
markdown|code|Markdown ke HTML|Markdown to HTML|Tulis Markdown dan lihat hasilnya.|Write Markdown and preview it.|md html
daftarkoma|list|Daftar ke koma|List to commas|Ubah baris menjadi teks dipisah koma dan sebaliknya.|Turn lines into comma-separated text and back.|csv kolom excel
ulangteks|copy2|Ulang teks|Repeat text|Gandakan teks berkali-kali.|Repeat text many times.|repeat spam
sandikode|key|Sandi & kode|Ciphers|Morse, Caesar, biner, dan sandi Pramuka.|Morse, Caesar, binary and more.|morse pramuka caesar
lorem|quote|Teks contoh|Placeholder text|Lorem ipsum dan versi bahasa Indonesia.|Lorem ipsum, also in Indonesian.|lorem ipsum dummy`);
add('cetak', 'cetak', {}, `
kalender|calendar|Kalender cetak|Printable calendar|Bulanan atau setahun, bisa dengan tanggal hijriah.|Monthly or yearly, with optional Hijri dates.|2026 2027 calendar
kertas|list|Kertas bergaris & kotak|Lined & grid paper|Garis, kotak, titik, milimeter, dan not balok.|Lined, grid, dotted, graph and music paper.|milimeter blok strimin bullet journal
jadwal|puzzle|Jadwal pelajaran|Timetable|Jadwal sekolah atau kerja satu lembar.|A one-page school or work timetable.|roster mingguan
habit|tasks|Pelacak kebiasaan|Habit tracker|Lembar centang untuk satu bulan.|A month of tick boxes.|habit tracker rutin
sertifikat|award|Sertifikat massal|Bulk certificates|Satu halaman untuk setiap nama.|One page for every name.|piagam penghargaan peserta
label|tag|Label undangan|Address labels|Cetak nama undangan di label 103 atau A4.|Print names on label sheets.|undangan 103 stiker alamat
kartunama|idcard|Kartu nama|Business cards|Sepuluh kartu per lembar, bisa dengan QR.|Ten cards per sheet, with an optional QR.|business card
soalmtk|calc|Soal matematika anak|Maths worksheets|Latihan hitung lengkap dengan kunci jawaban.|Practice sums with an answer key.|sd latihan tambah kurang kali
sudoku|puzzle|Sudoku|Sudoku|Teka-teki sudoku siap cetak.|Printable sudoku puzzles.|game teka-teki`);
add('data', 'data', { accept: '.xlsx,.csv,.tsv,.txt', multiple: true }, `
excelcsv|sheet|Excel ke CSV & JSON|Excel to CSV & JSON|Ubah XLSX, CSV, dan JSON tanpa Excel.|Convert between XLSX, CSV and JSON.|xlsx csv json spreadsheet
gabungtabel|merge|Gabung Excel & CSV|Merge spreadsheets|Satukan beberapa tabel menjadi satu file.|Combine several tables into one file.|excel merge rekap`);
add('data', 'data', { multiple: true, any: true }, `
zipbuat|box|Buat ZIP|Create ZIP|Bungkus beberapa file menjadi satu.|Pack several files into one.|arsip kompres`);
add('data', 'data', { accept: '.zip' }, `
zipbuka|box|Buka ZIP|Open ZIP|Lihat dan ambil isi file ZIP.|See and extract the contents of a ZIP.|ekstrak unzip arsip`);
add('data', 'data', {}, `
csvjson|swap|CSV ke JSON|CSV to JSON|Ubah dua arah langsung dari teks.|Convert both ways from pasted text.|konversi tabel
json|braces|Rapikan JSON|JSON formatter|Rapikan, perkecil, dan cari kesalahan.|Format, minify and find errors.|format validate beautify
xml|code|Rapikan XML|XML formatter|Rapikan atau perkecil XML dan HTML.|Format or minify XML and HTML.|html format
base64|type|Base64|Base64|Ubah teks ke Base64 dan sebaliknya.|Encode and decode Base64.|encode decode
urlkode|link|URL encode & decode|URL encode & decode|Baca atau buat tautan dengan parameter.|Read or build links with parameters.|utm query link
jwt|key|Baca JWT|JWT decoder|Lihat isi token tanpa mengirimnya.|See inside a token without sending it.|token login
regex|filter|Uji regex|Regex tester|Coba pola dan lihat hasilnya langsung.|Try patterns and see matches live.|pattern regexp
timestamp|clock|Unix timestamp|Unix timestamp|Ubah angka waktu menjadi tanggal.|Turn epoch time into dates.|epoch tanggal
uuid|hashi|UUID & ID acak|UUID generator|Buat banyak ID sekaligus.|Create many IDs at once.|guid nanoid
warna|palette|Kode warna|Colour codes|HEX, RGB, HSL, dan paduan warna.|HEX, RGB, HSL and colour schemes.|hex rgb hsl color
kontras|sun|Kontras warna|Colour contrast|Periksa keterbacaan sesuai WCAG.|Check readability against WCAG.|wcag aksesibilitas
gradien|palette|Gradien CSS|CSS gradient|Buat gradien dan salin kodenya.|Build a gradient and copy the code.|gradient background`);
add('aman', 'data', {}, `
buatsandi|key|Buat kata sandi|Password generator|Kata sandi kuat atau gabungan kata yang mudah diingat.|Strong passwords or memorable phrases.|password random
ceksandi|shield|Cek kekuatan sandi|Password strength|Perkirakan waktu untuk menebaknya.|Estimate how long it takes to guess.|password kuat aman
sensorteks|redact|Sensor data pribadi|Hide personal data|Tutup NIK, nomor HP, dan email di dalam teks.|Mask ID numbers, phones and emails in text.|privasi nik mask
enkripteks|lock|Kunci teks rahasia|Encrypt text|Kunci pesan dengan kata sandi.|Lock a message with a password.|aes enkripsi rahasia
ceknik|idcard|Baca NIK|NIK reader|Lihat tanggal lahir dan wilayah dari susunan NIK.|Read birth date and region from an Indonesian ID number.|ktp nik
ceknomor|card|Cek nomor kartu & IMEI|Card & IMEI check|Periksa apakah susunan nomornya benar.|Check that a number is well formed.|luhn imei isbn
hash|hashi|Hash & checksum|Hash & checksum|MD5, SHA-1, dan SHA-256 dari teks atau file.|MD5, SHA-1 and SHA-256 of text or files.|md5 sha256`);
add('aman', 'data', { multiple: true, any: true }, `
enkripfile|lock|Kunci file|Encrypt files|Kunci file apa pun dengan kata sandi.|Lock any file with a password.|aes enkripsi rahasia`);

add('pdf', 'pdfplus', { cat: 'edit', accept: PDF }, `
pdfkop|header|Pasang kop surat|Add letterhead|Tempelkan kop surat dari PDF atau gambar ke dokumen.|Put a PDF or image letterhead on a document.|letterhead kop header instansi logo`);
add('pdf', 'pdfplus', { cat: 'organize', accept: PDF }, `
pdfgandakan|copy2|Gandakan halaman|Duplicate pages|Salin halaman yang sama beberapa kali.|Repeat pages as many times as you need.|copy duplikat salin perbanyak`);
add('gambar', 'gambar', { accept: IMGS, multiple: true }, `
cetakktp|idcard|Cetak KTP & kartu|Print ID cards|Depan dan belakang KTP, SIM, atau kartu dalam satu lembar A4.|Front and back of an ID card on one A4 sheet.|ktp sim fotokopi depan belakang kartu npwp bpjs scan
fotoutuh|resize|Foto profil tanpa terpotong|Full photo, no crop|Jadikan foto kotak atau tegak dengan latar buram.|Make photos square or tall with a blurred background.|dp whatsapp profil instagram story status blur tanpa crop
fototanggal|pin|Tanggal & lokasi di foto|Date & place on photo|Beri keterangan waktu dan tempat untuk laporan kegiatan.|Add time and place for activity reports.|timestamp geotag dokumentasi laporan kegiatan lapangan stempel waktu
fotodpi|ruler|Ubah DPI foto|Change photo DPI|Atur resolusi 300 DPI untuk cetak atau syarat unggah.|Set 300 DPI for print or upload rules.|300 dpi resolusi cetak ukuran cm
stikerwa|smile|Stiker WhatsApp|WhatsApp stickers|Ubah foto menjadi stiker ukuran 512 × 512.|Turn photos into 512 × 512 stickers.|sticker wa webp telegram`);
add('dokumen', 'surat', {}, `
serahterima|sign|Berita acara serah terima|Handover record|Untuk serah terima barang, aset, atau pekerjaan.|For handing over goods, assets or work.|bast berita acara aset inventaris
tandaterima|receipt|Tanda terima|Delivery receipt|Bukti penyerahan barang atau dokumen.|Proof that goods or documents were received.|bukti terima barang dokumen
surattugas|brief|Surat tugas|Assignment letter|Tugaskan satu orang atau lebih untuk suatu kegiatan.|Assign one or more people to a task.|dinas penugasan perjalanan
izinortu|users|Surat izin orang tua|Parental consent|Untuk kegiatan sekolah, kemah, atau lomba anak.|For school trips, camps or contests.|persetujuan wali siswa kemah lomba study tour
peringatan|chat|Surat peringatan (SP)|Warning letter|SP 1, SP 2, dan SP 3 untuk karyawan.|First, second and final warnings for staff.|sp1 sp2 sp3 teguran karyawan`);
add('uang', 'catat', {}, `
catatuang|list|Catatan keuangan|Money tracker|Catat pemasukan dan pengeluaran setiap hari.|Note income and spending every day.|pengeluaran pemasukan kas harian buku kas anggaran budget`);
add('uang', 'calc', {}, `
pesangon|umbrella|Hitung pesangon|Severance pay|Perkiraan hak saat PHK, pensiun, atau perusahaan tutup.|Estimate pay after layoff, retirement or closure.|phk pensiun uang penghargaan masa kerja uu 27 2026
bungaflat|percent|Cek bunga sebenarnya|Real interest rate|Ketahui bunga asli dari pinjaman, paylater, atau kredit motor.|Find the true rate of a loan or pay-later plan.|flat efektif paylater pinjol kredit motor
pelunasan|target|Percepat lunas pinjaman|Pay a loan off early|Lihat bunga yang dihemat jika bayar lebih.|See the interest saved by paying extra.|pelunasan dipercepat kpr extra payment
emas|award|Hitung nilai emas|Gold value|Hitung nilai emas dari berat, kadar, dan harga hari ini.|Work out gold value from weight, purity and price.|gold karat perhiasan antam gram
uangtunai|money|Hitung uang tunai|Cash counter|Jumlahkan uang kas per pecahan.|Add up cash by note and coin.|kas kasir pecahan tutup toko lembar`);
add('sehat', 'calc', {}, `
tensi|pulse|Cek tekanan darah|Blood pressure check|Lihat arti angka tensi kamu.|See what your reading means.|tensi hipertensi darah tinggi rendah sistolik diastolik
kaloribakar|run|Kalori terbakar|Calories burned|Dari jalan, lari, bersepeda, dan olahraga lain.|For walking, running, cycling and more.|olahraga membakar kalori met jalan lari
biayarokok|money|Biaya merokok|Cost of smoking|Hitung uang yang habis untuk rokok.|See how much smoking costs you.|rokok berhenti hemat vape`);
add('teks', 'catat', {}, `
daftarbelanja|tasks|Daftar belanja & tugas|Shopping & to-do list|Centang satu per satu, lalu kirim lewat WhatsApp.|Tick items off and share by WhatsApp.|checklist todo catatan belanja pasar tugas`);
add('cetak', 'cetak', {}, `
tulisantangan|sign|Teks ke tulisan tangan|Text to handwriting|Ubah ketikan menjadi tulisan tangan di kertas bergaris.|Turn typing into handwriting on lined paper.|handwriting tulis tangan catatan tugas
daftarhadir|users|Daftar hadir|Attendance sheet|Lembar absensi dengan kolom tanda tangan.|Sign-in sheet with a signature column.|absensi absen presensi rapat
kupon|gift|Kupon undian bernomor|Numbered raffle tickets|Nomor urut otomatis dengan sobekan.|Automatic numbers with a tear-off stub.|tiket kupon doorprize jalan sehat nomor
carikata|search2|Cari kata|Word search|Buat teka-teki mencari kata beserta jawabannya.|Make a word search puzzle with answers.|word search teka teki anak permainan
latihantulis|type|Latihan menulis anak|Handwriting practice|Lembar menebalkan huruf dan kata.|Tracing sheets for letters and words.|menebalkan huruf tk paud calistung tracing`);
add('data', 'data', { accept: '.xlsx,.csv,.tsv,.txt' }, `
kontakvcf|users|Excel ke kontak HP|Excel to phone contacts|Simpan banyak nomor sekaligus ke kontak.|Save many numbers to your phone at once.|vcf vcard kontak simpan nomor wa massal
hapusganda|filter|Hapus data ganda|Remove duplicate rows|Buang baris yang sama di Excel atau CSV.|Drop repeated rows in Excel or CSV.|duplikat dobel unik excel`);

export const POPULAR = ['merge', 'imgkompres', 'compress', 'pasfoto', 'qrbuat', 'pdf2word', 'lamaran', 'vidkompres', 'cicilan', 'img2pdf', 'invoice', 'umur'];

export const byId = (id) => TOOLS.find((x) => x.id === id);
export const catOf = (id) => CATS.find((c) => c.id === id);
export const groupOf = (id) => GROUPS.find((g) => g.id === id);

/** Ranked search over names, keywords and descriptions in both languages. boost(id) lifts tools this visitor uses often. */
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
export function find(q, boost = () => 0) {
  const W = norm(q).split(/[^a-z0-9%]+/).filter((w) => w && !/^(ke|to|the|a|dan|and|di|untuk|cara|buat|bikin|how|for)$/.test(w));
  const all = rank(W.length ? W : norm(q).split(/\s+/).filter(Boolean), boost);
  if (all.length || W.length < 2) return all;
  const seen = new Map(); // nothing has every word: rank by how many words fit
  for (const w of W) rank([w]).forEach((x, i) => seen.set(x, (seen.get(x) || 0) + 100 - Math.min(i, 90)));
  return [...seen].sort((a, b) => b[1] - a[1]).map((x) => x[0]).slice(0, 12);
}
const HAY = new Map();
const hay = (x) => { let v = HAY.get(x); if (!v) { const g = groupOf(x.group); HAY.set(x, (v = [norm(x.name.id + ' ' + x.name.en), norm(`${x.kw} ${x.id}`), norm(`${x.desc.id} ${x.desc.en} ${g.name.id} ${g.name.en}`)])); } return v; };
function rank(W, boost = () => 0) {
  if (!W.length) return [];
  return TOOLS.map((x) => {
    const [name, kw, rest] = hay(x);
    let s = 0;
    for (const w of W) {
      const at = (h) => (new RegExp('(^|[^a-z0-9])' + w.replace('%', '\\%') + '($|[^a-z0-9])').test(h) ? 3 : new RegExp('(^|[^a-z0-9])' + w.replace('%', '\\%')).test(h) ? 2 : w.length > 2 && h.includes(w) ? 1 : 0);
      const v = Math.max(at(name) * 10, at(kw) * 6, at(rest) * 2);
      if (!v) return null;
      s += v;
    }
    return { x, s: s + (norm(x.name.id).startsWith(W[0]) || norm(x.name.en).startsWith(W[0]) ? 6 : 0) - x.name.id.length / 100 + boost(x.id) };
  }).filter(Boolean).sort((a, b) => b.s - a.s).map((r) => r.x);
}
