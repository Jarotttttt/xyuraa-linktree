# Xyuraa — Developer Portfolio

React 19 · Vite · TypeScript (strict) · Tailwind v4 · Motion · Biome · Vitest

```bash
npm install
npm run dev         # http://localhost:3000
npm run build       # typecheck + build produksi
npm run lint        # Biome (lint + format check)
npm run format      # Biome, perbaiki otomatis
npm test            # Vitest
```

## Mengedit konten (tanpa menyentuh komponen)

| Mau ubah…                  | Edit file              |
| -------------------------- | ---------------------- |
| Email, handle sosial media | `src/data/site.ts`     |
| Daftar skill               | `src/data/skills.ts`   |
| Proyek                     | `src/data/projects.ts` |
| Semua teks UI (ID / EN)    | `src/i18n/copy.ts`     |

URL memakai hash: `/#skills`, `/#projects`, `/#contact` — tombol Back/Forward browser berfungsi.

## Environment (`.env.example`)

- `SITE_URL` — URL publik; dipakai untuk `og:image`, canonical, dan JSON-LD.
- `VITE_FORMSPREE_ID` — opsional. Diisi → form kontak mengirim langsung lewat Formspree.
  Kosong → form menyiapkan `mailto:`.

## Sprite & canvas kota

- `src/utils/pix.ts` — toolkit pixel-art kecil (tanpa DOM): bentuk dasar, outline & rim-light otomatis.
- `src/utils/sprites/` — `people.ts`, `vehicles.ts`, `trains.ts`, `umbrella.ts`. Semua sprite dibangun dari kode,
  jadi warna, ukuran, dan pose bisa diubah dari satu tempat dan diuji (`sprites.test.ts`).
- `src/utils/pixelSprites.ts` — bank sprite + `scaledSprite()` (penskalaan sharp-bilinear agar tetap tajam di semua layar).
- `src/components/CyberCity/scene.ts` — jalur mobil, hover-craft, titik neon, hujan & kabut.
- `src/assets/images/cityscape-clean.webp` — latar yang sudah dibersihkan dari objek statis (di-bake sekali).
  Cara membuat ulang: `scripts/bake-backdrop/`.

## SEO

Situs ini SPA. `plugins/seoFallback.ts` menyisipkan konten statis (nama, bio, skill) + JSON-LD ke `index.html`
saat build, jadi crawler dan preview link tanpa JavaScript tetap melihat isinya. Ini bukan SSR penuh.

## Deploy

Cloudflare Pages atau Vercel (header cache sudah di `public/_headers` dan `vercel.json`).
Build command `npm run build`, output `dist`. Set `SITE_URL` (dan `VITE_FORMSPREE_ID` bila perlu) di environment.

Ikon brand: [Simple Icons](https://simpleicons.org) (CC0).
