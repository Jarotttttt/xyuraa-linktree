import { Pix } from '../pix';

// Orang pixel-art. Semua dibangun dari bentuk (bukan matriks karakter) supaya
// proporsi konsisten, bisa dibuat beberapa pose dari satu badan, dan mudah diubah.

const OUT = '#060811';

const C = {
  skin: '#f0c4a8', skinShade: '#c98a70', skinDeep: '#a56a55',
  hair: '#1b2236', hairHi: '#2f3b5c',
  visor: '#0a0f1e', glint: '#67e8f9',
  scarf: '#ff2a85', scarfShade: '#b81a62',
  coat: '#3b4a63', coatDark: '#232d44', coatDeep: '#161d30', coatLight: '#6b7f9e',
  belt: '#0f172a', buckle: '#fbbf24',
  pants: '#1c2438', pantsHi: '#2c3956',
  boot: '#07090f', sole: '#5b6b86',
  white: '#f1f5f9', ember: '#ff5722', emberHot: '#ffd29a',
  cyan: '#38bdf8', magenta: '#ff2a85',
};

/** Cahaya neon kota: cyan dari kiri, magenta dari kanan, sedikit highlight dari atas. */
function neonLight(p: Pix): Pix {
  return p.rim('left', C.cyan, 0.5).rim('right', C.magenta, 0.4).rim('top', '#cfe9ff', 0.28);
}

/** Kepala menghadap kanan. (cx,cy) = pusat kepala. */
function head(p: Pix, cx: number, cy: number, opts: { hood?: boolean; hairColor?: string } = {}) {
  const hair = opts.hairColor ?? C.hair;
  p.ellipse(cx, cy, 4.3, 5, C.skin);
  // bayangan sisi bawah/kanan wajah
  p.rect(cx + 2, cy + 2, 3, 2, C.skinShade);
  p.hline(cx - 1, cy + 5, 4, C.skinShade);
  // hidung
  p.set(cx + 5, cy + 1, C.skin);
  p.set(cx + 5, cy + 2, C.skinShade);
  // rambut / tudung
  if (opts.hood) {
    p.ellipse(cx - 1, cy - 1, 5.8, 6.2, C.coatDark);
    p.ellipse(cx + 1.5, cy + 1.2, 3.6, 3.9, C.skin); // wajah di dalam tudung
    p.rect(cx + 1, cy + 4, 4, 1, C.skinShade);
    p.set(cx + 5, cy + 1, C.skin);
    p.set(cx + 5, cy + 2, C.skinShade);
    p.hline(cx - 4, cy - 5, 7, C.coat);
  } else {
    p.poly(
      [[cx - 5.5, cy + 4], [cx - 5.5, cy - 2], [cx - 3, cy - 5.8], [cx + 2, cy - 6], [cx + 5, cy - 3.5], [cx + 4.6, cy - 2],
       [cx + 1, cy - 3.2], [cx - 1, cy - 1], [cx - 2, cy + 4]],
      hair,
    );
    p.hline(cx - 3, cy - 5, 5, C.hairHi);
    p.set(cx + 3, cy - 4, C.hairHi);
  }
  // visor / kacamata gelap + kilau
  p.rect(cx + 0, cy - 0, 6, 2, C.visor);
  p.set(cx + 4, cy - 0, C.glint);
  p.set(cx + 2, cy - 0, '#1e3a52');
}

function legs(p: Pix, hipY: number, footY: number, xL: number, xR: number) {
  p.rect(xL, hipY, 4, footY - hipY - 2, C.pants);
  p.rect(xR, hipY, 4, footY - hipY - 2, C.pants);
  p.vline(xL + 3, hipY + 1, footY - hipY - 3, C.pantsHi);
  p.vline(xR + 3, hipY + 1, footY - hipY - 3, C.pantsHi);
  // sepatu bot (ujung menghadap kanan) + sol
  p.rect(xL - 1, footY - 3, 7, 3, C.boot);
  p.rect(xR - 1, footY - 3, 8, 3, C.boot);
  p.hline(xL - 1, footY - 1, 7, C.sole);
  p.hline(xR - 1, footY - 1, 8, C.sole);
}

// ---------------------------------------------------------------------------
// Perokok berdiri (trench coat, syal magenta, kacamata visor). 30x54.
// ---------------------------------------------------------------------------
export const SMOKER_SIZE = { w: 30, h: 54 };
/** Posisi bara rokok sebagai fraksi lebar/tinggi sprite (dipakai canvas untuk glow + asap). */
export const SMOKER_EMBER = {
  idle: { x: 26.5 / 30, y: 39.5 / 54 },
  inhale: { x: 27.5 / 30, y: 15.5 / 54 },
};

export function buildSmoker(pose: 'idle' | 'inhale'): Pix {
  const p = new Pix(SMOKER_SIZE.w, SMOKER_SIZE.h);

  // lengan jauh (di belakang badan), tangan di saku
  p.poly([[9, 21], [12, 20], [12, 38], [9, 38]], C.coatDark);

  // kaki lebih panjang + sepatu (badan menutup paha)
  legs(p, 41, 52, 11, 16);

  // ekor syal berkibar (kecil)
  p.poly([[10, 19], [13, 18], [11, 23], [7, 25], [6, 22]], C.scarfShade);

  // badan trench coat: bahu 11px, melebar ke bawah
  p.poly([[10, 19], [20, 19], [21, 29], [23, 44], [8, 44], [9, 29]], C.coat);
  p.poly([[10, 19], [13, 19], [13, 44], [8, 44], [9, 29]], C.coatDark); // sisi belakang gelap
  p.poly([[18, 20], [20, 20], [21, 29], [23, 44], [20, 44]], C.coatLight); // tepi depan terang
  p.vline(15, 32, 12, C.coatDark); // lipatan
  p.vline(18, 34, 10, C.coatDark);
  // belt + gesper
  p.hline(9, 30, 13, C.belt);
  p.hline(9, 31, 13, C.coatDeep);
  p.rect(18, 30, 2, 2, C.buckle);
  // kerah tinggi + syal (sempit)
  p.poly([[12, 17], [20, 17], [20, 20], [11, 20]], C.scarf);
  p.hline(11, 20, 9, C.scarfShade);
  p.set(19, 18, '#ff6fae');
  // leher
  p.rect(14, 14, 4, 3, C.skinShade);
  // kepala
  head(p, 16, 8);

  // lengan dekat + rokok
  if (pose === 'idle') {
    p.poly([[18, 20], [22, 21], [23, 30], [20, 33], [17, 30]], C.coat); // lengan atas
    p.poly([[17, 30], [20, 33], [23, 38], [21, 40], [17, 34]], C.coatLight); // lengan bawah turun
    p.rect(21, 38, 3, 3, C.skin); // tangan
    p.set(24, 39, C.white); p.set(25, 39, C.white);
    p.set(26, 39, C.ember);
    p.set(26, 38, C.emberHot);
  } else {
    p.poly([[18, 20], [22, 21], [23, 28], [21, 30], [18, 27]], C.coat); // lengan atas
    p.poly([[19, 28], [22, 28], [24, 20], [22, 16]], C.coatLight); // lengan bawah naik ke mulut
    p.rect(22, 13, 3, 3, C.skin); // tangan dekat mulut
    p.set(23, 12, C.white); p.set(24, 12, C.white); p.set(25, 12, C.white);
    p.set(26, 12, C.ember);
    p.set(26, 11, C.emberHot);
  }

  neonLight(p).outline(OUT);
  p.set(20, 8, C.glint);
  if (pose === 'inhale') p.glow(26.5, 12, 3, C.ember, 0.55);
  else p.glow(26.5, 39.5, 2.5, C.ember, 0.3);
  return p;
}

// ---------------------------------------------------------------------------
// Duduk santai di bangku sambil main HP. 36x32. frame 0 = kepala tegak, 1 = menunduk + layar menyala.
// ---------------------------------------------------------------------------
export const SEATED_SIZE = { w: 36, h: 32 };

function bench(p: Pix, y: number) {
  p.rect(2, y, 32, 3, '#334155');
  p.hline(2, y, 32, '#64748b');
  p.hline(3, y + 3, 30, '#0284c7'); // strip neon di bawah dudukan
  p.vline(5, y + 3, 5, '#1f2937');
  p.vline(30, y + 3, 5, '#1f2937');
}

export function buildSeatedChill(frame: 0 | 1): Pix {
  const p = new Pix(SEATED_SIZE.w, SEATED_SIZE.h);
  bench(p, 23);

  // badan miring sedikit ke belakang, hoodie
  p.poly([[8, 12], [18, 12], [19, 22], [8, 23]], C.coat);
  p.poly([[8, 12], [11, 12], [11, 23], [8, 23]], C.coatDark);
  p.poly([[16, 13], [19, 13], [20, 22], [17, 22]], C.coatLight);
  // paha ke depan, betis turun
  p.rect(10, 20, 14, 4, C.pants);
  p.hline(10, 20, 14, C.pantsHi);
  p.rect(22, 22, 4, 8, C.pants);
  p.vline(25, 23, 6, C.pantsHi);
  p.rect(21, 28, 8, 3, C.boot);
  p.hline(21, 30, 8, C.sole);
  // lengan memegang HP
  const dy = frame === 1 ? 1 : 0;
  p.poly([[16, 14], [19, 14], [22, 19 + dy], [20, 21 + dy], [16, 18]], C.coatLight);
  p.rect(21, 17 + dy, 3, 3, C.skin);
  // HP + glow
  p.rect(23, 14 + dy, 2, 4, '#0b1220');
  p.vline(24, 14 + dy, 4, frame === 1 ? '#67e8f9' : '#22b8d6');
  p.glow(25, 16 + dy, 5, '#00f0ff', frame === 1 ? 0.5 : 0.28);
  // kepala (tudung)
  head(p, 14, 7 + dy, { hood: true });
  neonLight(p).outline(OUT);
  return p;
}

// ---------------------------------------------------------------------------
// Duduk makan ramen di meja kecil. 40x32. frame 0 = menyuap ke mangkuk, 1 = sumpit ke mulut.
// ---------------------------------------------------------------------------
export const EATING_SIZE = { w: 40, h: 32 };

export function buildSeatedEating(frame: 0 | 1): Pix {
  const p = new Pix(EATING_SIZE.w, EATING_SIZE.h);

  // bangku
  p.rect(3, 23, 14, 3, '#334155');
  p.hline(3, 23, 14, '#64748b');
  p.vline(5, 26, 5, '#1f2937');
  p.vline(14, 26, 5, '#1f2937');
  // meja
  p.rect(22, 20, 17, 2, '#475569');
  p.hline(22, 20, 17, '#94a3b8');
  p.vline(30, 22, 9, '#1f2937');
  p.hline(26, 30, 9, '#1f2937');

  // badan (jaket)
  p.poly([[5, 11], [15, 11], [16, 22], [5, 23]], '#7a3140');
  p.poly([[5, 11], [8, 11], [8, 23], [5, 23]], '#4a1d2a');
  p.poly([[13, 12], [16, 12], [17, 22], [14, 22]], '#b4586a');
  // kaki
  p.rect(7, 21, 13, 3, C.pants);
  p.rect(18, 22, 4, 8, C.pants);
  p.vline(21, 23, 6, C.pantsHi);
  p.rect(17, 28, 8, 3, C.boot);
  p.hline(17, 30, 8, C.sole);
  // mangkuk ramen + uap
  p.poly([[26, 14 + 0], [35, 14], [34, 19], [27, 19]], '#e2e8f0');
  p.hline(26, 14, 10, '#f8fafc');
  p.hline(27, 15, 8, '#f59e0b'); // kuah
  p.set(29, 15, '#fde68a'); p.set(32, 15, '#fb7185');
  p.hline(28, 19, 6, '#94a3b8');
  p.set(30, 11, '#ffffff66'); p.set(31, 10, '#ffffff44'); p.set(29, 9, '#ffffff33'); p.set(32, 8, '#ffffff22');
  // lengan + sumpit
  if (frame === 0) {
    p.poly([[12, 13], [15, 13], [24, 16], [24, 19], [14, 17]], '#b4586a');
    p.rect(24, 15, 3, 3, C.skin);
    p.line(26, 16, 30, 14, '#fbbf24');
  } else {
    p.poly([[12, 13], [15, 13], [21, 12], [21, 15], [14, 16]], '#b4586a');
    p.rect(20, 9, 3, 3, C.skin);
    p.line(22, 10, 25, 8, '#fbbf24');
    p.set(25, 8, '#f59e0b');
  }
  head(p, 11, 5 + (frame === 1 ? 1 : 0), { hairColor: '#2b1a3a' });
  neonLight(p).outline(OUT);
  p.glow(30, 14, 6, '#ffb347', 0.25);
  return p;
}
