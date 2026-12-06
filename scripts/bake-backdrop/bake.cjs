// Membuat src/assets/images/cityscape-clean.webp: gambar kota dengan mobil/orang/kereta statis dihapus
// (inpainting), karena semuanya digambar ulang sebagai sprite beranimasi di canvas.
// Jalankan SEKALI bila gambar sumber berubah:
//   npm i -D playwright typescript && npx playwright install chromium
//   npx tsc --target ES2022 --module ESNext --lib ES2022,DOM buildCleanBackdrop.ts && node bake.cjs
// lalu ubah cityscape-clean.png menjadi WebP (mis. `cwebp -q 88 cityscape-clean.png -o ../../src/assets/images/cityscape-clean.webp`).
const { chromium } = require('playwright');
const fs = require('fs');

(async () => {
  const browser = await chromium.launch();
  const page = await browser.newPage();
  const source = fs.readFileSync('source.webp').toString('base64');
  const code = fs
    .readFileSync('buildCleanBackdrop.js', 'utf8')
    .replace(/^"use strict";\s*/m, '')
    .replace(/Object\.defineProperty\(exports,[\s\S]*?\);\s*/m, '')
    .replace(/exports\.buildCleanBackdrop\s*=\s*buildCleanBackdrop;\s*/m, '')
    .replace('export function', 'function');
  await page.setContent('<body></body>');
  const png = await page.evaluate(
    async ({ source, code }) => {
      const img = new Image();
      img.src = 'data:image/webp;base64,' + source;
      await img.decode();
      const build = new Function(code + ';return buildCleanBackdrop;')();
      return build(img).toDataURL('image/png');
    },
    { source, code },
  );
  fs.writeFileSync('cityscape-clean.png', Buffer.from(png.split(',')[1], 'base64'));
  await browser.close();
})();
