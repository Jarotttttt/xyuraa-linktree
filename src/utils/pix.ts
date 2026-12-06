// Toolkit pixel-art kecil tanpa DOM: gambar bentuk dasar ke buffer RGBA, lalu
// beri outline / rim-light otomatis. Dipakai untuk membangun semua sprite
// (orang, kendaraan, kereta) supaya konsisten dan mudah diubah.

export type RGBA = readonly [number, number, number, number];

const colorCache = new Map<string, RGBA>();

/** '#rgb' | '#rrggbb' | '#rrggbbaa' → [r,g,b,a] (a 0..255) */
export function rgba(c: string): RGBA {
  const hit = colorCache.get(c);
  if (hit) return hit;
  let h = c.replace('#', '');
  if (h.length === 3) h = h.split('').map((x) => x + x).join('');
  if (h.length === 6) h += 'ff';
  const n = parseInt(h, 16);
  const out: RGBA = [(n >>> 24) & 255, (n >>> 16) & 255, (n >>> 8) & 255, n & 255];
  colorCache.set(c, out);
  return out;
}

export class Pix {
  readonly data: Uint8ClampedArray;

  constructor(
    readonly w: number,
    readonly h: number,
  ) {
    this.data = new Uint8ClampedArray(w * h * 4);
  }

  /** Bangun dari baris karakter + palet. '.' dan ' ' = transparan. Baris pendek di-pad. */
  static fromRows(rows: readonly string[], palette: Record<string, string>): Pix {
    const w = rows.reduce((m, r) => Math.max(m, r.length), 1);
    const p = new Pix(w, rows.length);
    rows.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        const ch = row[x]!;
        if (ch === '.' || ch === ' ') continue;
        const col = palette[ch];
        if (col) p.set(x, y, col);
      }
    });
    return p;
  }

  inside(x: number, y: number) {
    return x >= 0 && y >= 0 && x < this.w && y < this.h;
  }

  alpha(x: number, y: number) {
    return this.inside(x, y) ? this.data[(y * this.w + x) * 4 + 3]! : 0;
  }

  get(x: number, y: number): RGBA {
    if (!this.inside(x, y)) return [0, 0, 0, 0];
    const i = (y * this.w + x) * 4;
    return [this.data[i]!, this.data[i + 1]!, this.data[i + 2]!, this.data[i + 3]!];
  }

  /** Tulis piksel. Warna semi-transparan di-blend di atas isi lama. */
  set(x: number, y: number, c: string | RGBA) {
    x = Math.round(x);
    y = Math.round(y);
    if (!this.inside(x, y)) return this;
    const [r, g, b, a] = typeof c === 'string' ? rgba(c) : c;
    const i = (y * this.w + x) * 4;
    const d = this.data;
    if (a >= 255) {
      d[i] = r; d[i + 1] = g; d[i + 2] = b; d[i + 3] = 255;
    } else if (a > 0) {
      const da = d[i + 3]! / 255;
      const sa = a / 255;
      const oa = sa + da * (1 - sa);
      d[i] = (r * sa + d[i]! * da * (1 - sa)) / oa;
      d[i + 1] = (g * sa + d[i + 1]! * da * (1 - sa)) / oa;
      d[i + 2] = (b * sa + d[i + 2]! * da * (1 - sa)) / oa;
      d[i + 3] = oa * 255;
    }
    return this;
  }

  rect(x: number, y: number, w: number, h: number, c: string) {
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) this.set(x + xx, y + yy, c);
    return this;
  }

  hline(x: number, y: number, len: number, c: string) {
    return this.rect(x, y, len, 1, c);
  }

  vline(x: number, y: number, len: number, c: string) {
    return this.rect(x, y, 1, len, c);
  }

  line(x0: number, y0: number, x1: number, y1: number, c: string) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0);
    const sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) {
      this.set(x0, y0, c);
      if (x0 === x1 && y0 === y1) break;
      const e2 = 2 * err;
      if (e2 >= dy) { err += dy; x0 += sx; }
      if (e2 <= dx) { err += dx; y0 += sy; }
    }
    return this;
  }

  ellipse(cx: number, cy: number, rx: number, ry: number, c: string) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++)
      for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
        const nx = (x - cx) / (rx + 0.35), ny = (y - cy) / (ry + 0.35);
        if (nx * nx + ny * ny <= 1) this.set(x, y, c);
      }
    return this;
  }

  /** Isi poligon (even-odd, sampel di pusat piksel). */
  poly(pts: ReadonlyArray<readonly [number, number]>, c: string) {
    const ys = pts.map((p) => p[1]);
    const y0 = Math.max(0, Math.floor(Math.min(...ys))), y1 = Math.min(this.h - 1, Math.ceil(Math.max(...ys)));
    for (let y = y0; y <= y1; y++) {
      const sy = y + 0.5;
      const xs: number[] = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i]!;
        const [bx, by] = pts[(i + 1) % pts.length]!;
        if ((ay <= sy && by > sy) || (by <= sy && ay > sy)) xs.push(ax + ((sy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.ceil(xs[i]! - 0.5); x < xs[i + 1]! - 0.5 + 1e-6; x++) this.set(x, y, c);
    }
    return this;
  }

  /** Halo lembut (bloom) di sekitar titik. Hanya menambah piksel semi-transparan. */
  glow(cx: number, cy: number, r: number, c: string, strength = 0.5) {
    const [R, G, B] = rgba(c);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++)
      for (let x = Math.floor(cx - r); x <= Math.ceil(cx + r); x++) {
        const d = Math.hypot(x - cx, y - cy) / r;
        if (d <= 1) this.set(x, y, [R, G, B, Math.round(255 * strength * (1 - d) * (1 - d))]);
      }
    return this;
  }

  blit(src: Pix, ox: number, oy: number) {
    for (let y = 0; y < src.h; y++)
      for (let x = 0; x < src.w; x++) {
        const px = src.get(x, y);
        if (px[3] > 0) this.set(ox + x, oy + y, px);
      }
    return this;
  }

  flipX() {
    const out = new Pix(this.w, this.h);
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) out.set(this.w - 1 - x, y, this.get(x, y));
    return out;
  }

  /** Hapus piksel (jadi transparan). */
  erase(x: number, y: number) {
    if (this.inside(x, y)) this.data[(y * this.w + x) * 4 + 3] = 0;
    return this;
  }

  /** Perbesar/perkecil nearest-neighbor (sx, sy boleh pecahan). */
  stretch(sx: number, sy: number) {
    const out = new Pix(Math.round(this.w * sx), Math.round(this.h * sy));
    for (let y = 0; y < out.h; y++)
      for (let x = 0; x < out.w; x++) out.set(x, y, this.get(Math.min(this.w - 1, Math.floor(x / sx)), Math.min(this.h - 1, Math.floor(y / sy))));
    return out;
  }

  /** Kopi persegi (x,y,w,h) ke Pix baru. */
  crop(x: number, y: number, w: number, h: number) {
    const out = new Pix(w, h);
    for (let yy = 0; yy < h; yy++) for (let xx = 0; xx < w; xx++) out.set(xx, yy, this.get(x + xx, y + yy));
    return out;
  }

  /** Outline 1px di piksel kosong yang bersebelahan (4 arah) dengan piksel terisi. Dipanggil terakhir sebelum lampu/halo. */
  outline(c: string) {
    const mark: Array<[number, number]> = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        if (this.alpha(x, y) > 0) continue;
        if (this.alpha(x - 1, y) > 200 || this.alpha(x + 1, y) > 200 || this.alpha(x, y - 1) > 200 || this.alpha(x, y + 1) > 200)
          mark.push([x, y]);
      }
    for (const [x, y] of mark) this.set(x, y, c);
    return this;
  }

  /** Rim-light: piksel terisi yang tepi atasnya (atau kiri/kanan/bawah) kosong dicampur dengan warna `c`. */
  rim(dir: 'top' | 'left' | 'right' | 'bottom', c: string, mix = 0.7) {
    const [dx, dy] = dir === 'top' ? [0, -1] : dir === 'bottom' ? [0, 1] : dir === 'left' ? [-1, 0] : [1, 0];
    const [R, G, B] = rgba(c);
    const hits: Array<[number, number]> = [];
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++)
        if (this.alpha(x, y) > 200 && this.alpha(x + dx, y + dy) === 0) hits.push([x, y]);
    for (const [x, y] of hits) {
      const i = (y * this.w + x) * 4;
      const d = this.data;
      d[i] = d[i]! + (R - d[i]!) * mix;
      d[i + 1] = d[i + 1]! + (G - d[i + 1]!) * mix;
      d[i + 2] = d[i + 2]! + (B - d[i + 2]!) * mix;
    }
    return this;
  }

  /** Geser tiap kolom ke bawah sebesar x*slope (untuk membuat tampak samping jadi diagonal). */
  shearY(slope: number) {
    const out = new Pix(this.w, this.h + Math.ceil(this.w * slope));
    for (let x = 0; x < this.w; x++) {
      const off = Math.round(x * slope);
      for (let y = 0; y < this.h; y++) out.set(x, y + off, this.get(x, y));
    }
    return out;
  }
}

/** Gambar sisi kiri lalu cerminkan: untuk tampak depan/belakang yang simetris. */
export function mirrorHalf(half: Pix, oddCenter = false): Pix {
  const full = new Pix(half.w * 2 - (oddCenter ? 1 : 0), half.h);
  full.blit(half, 0, 0);
  full.blit(half.flipX(), half.w - (oddCenter ? 1 : 0), 0);
  return full;
}
