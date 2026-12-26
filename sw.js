// Offline cache. Bump VERSION whenever any file changes, otherwise returning visitors keep the old site.
const VERSION = 'alatkita-v9';
// Large engines (video, HEIC, OCR, qpdf, QR reader) are cached the first time a tool uses them.
const FILES = [
  './',
  'index.html',
  'manifest.webmanifest',
  'css/style.css',
  'fonts/jakarta.woff2',
  'favicon.ico',
  'icons/apple-180.png',
  'icons/favicon-32.png',
  'icons/favicon-96.png',
  'icons/icon-192.png',
  'icons/icon-512.png',
  'icons/icon.svg',
  'icons/maskable-512.png',
  'icons/maskable.svg',
  'js/app.js',
  'js/core.js',
  'js/doc.js',
  'js/kit.js',
  'js/reflow/engine.js',
  'js/reflow/export.js',
  'js/reflow/reader.js',
  'js/tools.js',
  'js/tools/_img.js',
  'js/tools/_ocr.js',
  'js/tools/_placer.js',
  'js/tools/_single.js',
  'js/tools/_viewer.js',
  'js/tools/addimage.js',
  'js/tools/addtext.js',
  'js/tools/blank.js',
  'js/tools/bookmarks.js',
  'js/tools/calc.js',
  'js/tools/catat.js', 'js/tools/cetak.js',
  'js/tools/compare.js',
  'js/tools/compress.js',
  'js/tools/crop.js',
  'js/tools/data.js',
  'js/tools/delete.js',
  'js/tools/extract.js',
  'js/tools/extractimg.js',
  'js/tools/flatten.js',
  'js/tools/forms.js',
  'js/tools/gambar.js',
  'js/tools/grayscale.js',
  'js/tools/header.js',
  'js/tools/hitung.js',
  'js/tools/img2pdf.js',
  'js/tools/media.js',
  'js/tools/merge.js',
  'js/tools/metadata.js',
  'js/tools/numbers.js',
  'js/tools/nup.js',
  'js/tools/ocr.js',
  'js/tools/organize.js',
  'js/tools/pdf2excel.js',
  'js/tools/pdf2img.js',
  'js/tools/pdf2ppt.js',
  'js/tools/pdf2text.js',
  'js/tools/pdf2word.js',
  'js/tools/pdfbaru.js',
  'js/tools/pdfplus.js',
  'js/tools/protect.js',
  'js/tools/qr.js',
  'js/tools/redact.js',
  'js/tools/reflow.js',
  'js/tools/resize.js',
  'js/tools/reverse.js',
  'js/tools/rotate.js',
  'js/tools/scrub.js',
  'js/tools/sign.js',
  'js/tools/split.js',
  'js/tools/surat.js',
  'js/tools/teks.js',
  'js/tools/unlock.js',
  'js/tools/waktu.js',
  'js/tools/watermark.js',
  'js/ui.js',
  'vendor/gifenc.esm.js',
  'vendor/jsbarcode.min.js',
  'vendor/jszip.min.js',
  'vendor/pdf-lib.esm.min.js',
  'vendor/pdf.min.mjs',
  'vendor/pdf.worker.min.mjs',
  'vendor/qrcode.mjs',
];

self.addEventListener('install', (e) => {
  // Bypass the browser's HTTP cache so a new version never mixes old and new files.
  e.waitUntil(caches.open(VERSION).then((c) => c.addAll(FILES.map((f) => new Request(f, { cache: 'reload' })))).then(() => self.skipWaiting()));
});
self.addEventListener('activate', (e) => {
  e.waitUntil(caches.keys().then((keys) => Promise.all(keys.filter((k) => k !== VERSION).map((k) => caches.delete(k)))).then(() => self.clients.claim()));
});
// Cache first: every page load uses files from one version. app.js offers a reload once a new version is installed.
self.addEventListener('fetch', (e) => {
  const req = e.request;
  if (req.method !== 'GET' || new URL(req.url).origin !== location.origin) return;
  e.respondWith(caches.open(VERSION).then(async (cache) => {
    const hit = await cache.match(req, { ignoreSearch: true });
    if (hit) return hit;
    const res = await fetch(req);
    if (res.status === 200) cache.put(req, res.clone());
    return res;
  }));
});
