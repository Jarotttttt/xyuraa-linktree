import { mirrorHalf, Pix } from '../pix';

const OUT = '#060811';

export interface Paint {
  body: string;
  hi: string;
  lo: string;
  accent: string;
}

export const PAINT = {
  cyan: { body: '#2b3b5a', hi: '#5878ad', lo: '#182138', accent: '#00f0ff' },
  violet: { body: '#40399f', hi: '#7a70ea', lo: '#241f66', accent: '#c084fc' },
  steel: { body: '#2e3a52', hi: '#64789c', lo: '#1a2236', accent: '#38bdf8' },
  graphite: { body: '#33343f', hi: '#6a6b7c', lo: '#1c1c25', accent: '#ff2a85' },
  magenta: { body: '#2b3b5a', hi: '#5878ad', lo: '#182138', accent: '#ff2a85' },
  orange: { body: '#3d332e', hi: '#7d6a5c', lo: '#201915', accent: '#f97316' },
} satisfies Record<string, Paint>;

// kaca: kilau langit di atas → gelap di bawah
const GLASS = ['#6bb6e0', '#2a73a8', '#1a4a78', '#12325a', '#0d2444', '#0b1c38', '#0a1830'];
const GLASS_DARK = ['#3b5f86', '#22456b', '#16335a', '#10294a', '#0c2040', '#0a1a36', '#091630'];
const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

/** Isi satu baris dari x0 sampai tepi kanan setengah-sprite (pusat). */
function span(p: Pix, y: number, x0: number, c: string) {
  p.hline(Math.round(x0), y, p.w - Math.round(x0), c);
}

function wheelHalf(p: Pix, x: number, y: number, h: number) {
  p.rect(x, y, 5, h, '#0a0d16');
  p.vline(x + 1, y + 1, h - 2, '#2a3550');
  p.set(x + 1, y + 1, '#5b6b86');
}

interface HalfOpts {
  tall?: boolean; // van
}

/** Setengah badan mobil dari depan/belakang (x=0 tepi luar, x=w-1 tengah). */
function carShellHalf(P: Paint, glass: string[], o: HalfOpts = {}): { p: Pix; y: Record<string, number> } {
  const tall = !!o.tall;
  const HW = tall ? 23 : 22;
  const H = tall ? 36 : 29;
  const p = new Pix(HW, H);
  const Y = tall
    ? { cabTop: 1, cabBot: 14, hood: 15, fascia: 19, bump: 30, wheel: 29 }
    : { cabTop: 1, cabBot: 10, hood: 11, fascia: 16, bump: 23, wheel: 22 };

  // kabin
  for (let y = Y.cabTop; y <= Y.cabBot; y++) span(p, y, lerp(tall ? 4 : 7, tall ? 2 : 3, (y - Y.cabTop) / (Y.cabBot - Y.cabTop)), P.body);
  p.hline(tall ? 5 : 8, Y.cabTop, p.w, P.hi); // atap terang
  // kaca
  const g0 = Y.cabTop + 2;
  for (let y = g0; y <= Y.cabBot - 1; y++) {
    const t = (y - g0) / (Y.cabBot - 1 - g0);
    span(p, y, lerp(tall ? 6 : 9, tall ? 3.5 : 5.5, t), glass[Math.min(glass.length - 1, Math.floor(t * glass.length))]!);
  }
  // kilau diagonal di kaca
  for (let i = 0; i < 4; i++) p.set((tall ? 9 : 10) + i, Y.cabBot - 2 - i, glass[0]!);

  // kap mesin / bagasi
  for (let y = Y.hood; y < Y.fascia; y++) span(p, y, lerp(3, 2, (y - Y.hood) / (Y.fascia - Y.hood)), P.body);
  p.hline(3, Y.hood, p.w, P.hi);
  p.vline(p.w - 2, Y.hood + 1, Y.fascia - Y.hood - 1, P.hi);

  // fasia depan/belakang
  for (let y = Y.fascia; y <= Y.bump - 1; y++) {
    const edge = y === Y.fascia || y === Y.bump - 1 ? 2 : 1;
    span(p, y, edge, y >= Y.fascia + 4 ? P.lo : P.body);
  }
  p.hline(2, Y.fascia, p.w, P.hi);
  // bumper
  p.hline(2, Y.bump, p.w, '#1a2236');
  p.hline(2, Y.bump + 1, p.w, '#10172a');
  p.hline(3, Y.bump, p.w - 3, '#3a4863');
  // spion
  p.rect(0, Y.cabBot - 3, 3, 3, P.body);
  p.set(0, Y.cabBot - 3, P.hi);
  // roda
  wheelHalf(p, 1, Y.wheel, H - Y.wheel - 1);
  return { p, y: Y };
}

/** Mobil dari depan (mendekat): lampu depan menyala, grille neon. */
export function buildCarFront(P: Paint, o: HalfOpts & { lightbar?: [string, string] } = {}): Pix {
  const { p, y: Y } = carShellHalf(P, GLASS, o);
  // lampu depan
  const hy = Y.fascia + 1;
  p.hline(4, hy, 6, '#f0faff');
  p.hline(3, hy + 1, 7, '#bfe9ff');
  p.hline(4, hy + 2, 5, '#7dd3fc');
  p.set(3, hy + 1, '#4aa8d8');
  // grille + bar neon
  p.rect(11, Y.fascia + 3, p.w - 11, 2, '#0a1020');
  p.hline(12, Y.fascia + 4, p.w - 12, P.accent);
  // intake bumper
  p.hline(4, Y.bump, 5, '#05070d');
  const full = mirrorHalf(p);
  // pelat nomor
  full.rect(19, Y.bump - 1, 6, 2, '#cbd5e1');
  full.set(20, Y.bump - 1, '#334155'); full.set(22, Y.bump - 1, '#334155'); full.set(23, Y.bump, '#334155');
  if (o.lightbar) {
    // palang lampu di atap (mobil patroli)
    const mx = Math.floor(full.w / 2);
    full.rect(mx - 7, 0, 7, 2, o.lightbar[0]);
    full.rect(mx, 0, 7, 2, o.lightbar[1]);
  }
  full.outline(OUT);
  const hlY = hy + 1;
  for (const cx of [6, full.w - 7]) full.glow(cx, hlY, 5, '#bfe9ff', 0.55);
  return full;
}

/** Mobil dari belakang (menjauh): lampu rem menyala. */
export function buildCarRear(P: Paint, o: HalfOpts = {}): Pix {
  const { p, y: Y } = carShellHalf(P, GLASS_DARK, o);
  // lip spoiler
  p.hline(3, Y.hood + 1, p.w - 3, P.lo);
  // lampu belakang: cluster luar + bar tipis ke tengah
  const ty = Y.fascia + 1;
  p.hline(2, ty, 8, '#ff2a85');
  p.hline(2, ty + 1, 8, '#ff5c9d');
  p.hline(3, ty + 2, 6, '#c01760');
  p.hline(10, ty + 1, p.w - 10, '#9b1450');
  // knalpot
  if (!o.tall) p.rect(5, Y.bump + 1, 3, 1, '#ff9a3c');
  const full = mirrorHalf(p);
  full.rect(19, Y.bump - 2, 6, 2, '#b8c0cc');
  full.set(20, Y.bump - 2, '#334155'); full.set(22, Y.bump - 2, '#334155'); full.set(23, Y.bump - 1, '#334155');
  // garis aksen di dek belakang
  full.hline(8, Y.hood + 3, full.w - 16, P.accent);
  full.outline(OUT);
  for (const cx of [5, full.w - 6]) full.glow(cx, ty + 1, 5, '#ff2a85', 0.55);
  return full;
}

/** Van: badan kotak lebih tinggi. */
export const buildVanFront = (P: Paint) => buildCarFront(P, { tall: true });
export const buildVanRear = (P: Paint) => buildCarRear(P, { tall: true });

/** Motor + pengendara. dir 'front' = mendekat, 'rear' = menjauh. */
export function buildMoto(dir: 'front' | 'rear', P: Paint, stripe = P.accent): Pix {
  const p = new Pix(20, 30);
  const jacket = '#22304d', jacketHi = '#4a5f8c', pants = '#18203a';
  // roda (lebih pendek, jelas)
  p.rect(8, 22, dir === 'front' ? 4 : 5, 7, '#0a0d16');
  p.vline(9, 23, 5, '#2a3550');
  if (dir === 'front') p.rect(9, 16, 2, 7, '#8a98b4'); // fork
  // lutut + sepatu
  p.rect(3, 14, 4, 6, pants); p.rect(13, 14, 4, 6, pants);
  p.rect(3, 20, 4, 3, '#07090f'); p.rect(13, 20, 4, 3, '#07090f');
  // bodi motor
  p.poly([[7, 13], [13, 13], [14, 21], [6, 21]], P.body);
  p.hline(7, 13, 6, P.hi);
  // setang + genggaman
  p.hline(1, 12, 18, '#8a98b4');
  p.rect(0, 11, 2, 3, '#0a0d16'); p.rect(18, 11, 2, 3, '#0a0d16');
  // lengan
  p.poly([[4, 7], [7, 7], [3, 12], [1, 12]], jacket);
  p.poly([[13, 7], [16, 7], [19, 12], [17, 12]], jacket);
  // torso (lebih lebar)
  p.poly([[3, 6], [17, 6], [17, 13], [3, 13]], jacket);
  p.hline(3, 6, 14, jacketHi);
  p.vline(9, 7, 6, stripe); p.vline(10, 7, 6, stripe);
  // helm (lebih besar)
  p.ellipse(10, 3, 4.6, 4.2, '#34466a');
  p.hline(7, 0, 6, '#6a80ae');
  if (dir === 'front') {
    p.rect(6, 3, 9, 3, '#0a0f1e'); p.set(13, 3, '#67e8f9'); p.hline(7, 3, 3, '#16243f');
    p.rect(8, 13, 5, 2, '#f0faff'); // lampu depan
  } else {
    p.vline(9, 0, 7, stripe); p.vline(10, 0, 7, stripe);
    p.rect(8, 17, 5, 2, '#ff2a85'); p.set(10, 17, '#ff9ac4'); // lampu rem
  }
  p.outline(OUT);
  if (dir === 'front') p.glow(10, 14, 5, '#bfe9ff', 0.5);
  else p.glow(10, 18, 5, '#ff2a85', 0.55);
  return p;
}

/** Mobil tampak samping (melintas di persimpangan), menghadap kanan. */
export function buildCarSide(P: Paint): Pix {
  const p = new Pix(62, 28);
  // body
  p.poly([[2, 17], [3, 13], [13, 12], [19, 5], [36, 5], [45, 12], [58, 13], [60, 17], [60, 21], [2, 21]], P.body);
  p.poly([[2, 18], [60, 18], [60, 21], [2, 21]], P.lo);
  p.hline(20, 5, 16, P.hi); // atap
  p.line(3, 13, 12, 12, P.hi); p.line(46, 12, 58, 13, P.hi);
  // kaca
  for (let y = 7; y <= 11; y++) {
    const t = (y - 7) / 4;
    const x0 = lerp(19.5, 15, t), x1 = lerp(35, 43, t);
    p.hline(Math.round(x0), y, Math.round(x1 - x0), GLASS[Math.min(4, Math.round(t * 4))]!);
  }
  p.vline(28, 6, 6, P.body); p.vline(29, 6, 6, P.lo); // tiang B
  p.line(21, 10, 24, 7, GLASS[0]!);
  // garis pintu + handle
  p.vline(29, 13, 6, P.lo); p.vline(14, 13, 6, P.lo);
  p.hline(31, 13, 3, P.hi);
  // lampu
  p.rect(57, 14, 3, 2, '#f0faff'); p.set(59, 16, '#7dd3fc');
  p.rect(2, 14, 2, 3, '#ff2a85');
  // strip neon bawah
  p.hline(17, 20, 30, P.accent);
  // roda + lengkung roda
  for (const cx of [14, 47]) {
    p.ellipse(cx, 20, 6.2, 5, '#05070d');
    p.ellipse(cx, 21, 4.4, 4.4, '#0d1220');
    p.ellipse(cx, 21, 2.4, 2.4, '#64748b');
    p.set(cx, 21, '#1e293b');
    p.hline(cx - 3, 18, 3, '#2a3550');
  }
  p.outline(OUT);
  p.glow(58.5, 15, 5, '#bfe9ff', 0.5);
  p.glow(3, 15.5, 4, '#ff2a85', 0.5);
  p.glow(32, 24, 12, P.accent, 0.25);
  return p;
}

/** Hover-spinner (menghadap kanan): kanopi kaca, sirip ekor, thruster menyala. */
export function buildHover(P: Paint, thruster: string): Pix {
  const p = new Pix(70, 28);
  const ox = 8;
  // fuselage
  p.poly(
    [[ox + 58, 15], [ox + 50, 10], [ox + 36, 9], [ox + 12, 10], [ox + 3, 12], [ox + 2, 16], [ox + 9, 20], [ox + 44, 20], [ox + 55, 18]],
    P.body,
  );
  p.poly([[ox + 3, 16], [ox + 58, 16], [ox + 55, 19], [ox + 44, 20], [ox + 9, 20]], P.lo);
  p.hline(ox + 12, 10, 38, P.hi);
  // kanopi
  for (let y = 5; y <= 10; y++) {
    const t = (y - 5) / 5;
    p.hline(Math.round(lerp(ox + 38, ox + 33, t)), y, Math.round(lerp(10, 20, t)), GLASS[Math.min(5, Math.round(t * 5))]!);
  }
  p.line(ox + 38, 9, ox + 41, 6, GLASS[0]!);
  // sirip ekor
  p.poly([[ox + 6, 11], [ox + 3, 3], [ox + 11, 3], [ox + 16, 10]], P.lo);
  p.line(ox + 4, 3, ox + 11, 3, P.accent);
  // strip aksen
  p.hline(ox + 10, 14, 44, P.accent);
  // nozzle thruster
  p.rect(ox - 1, 12, 4, 6, '#0d1220');
  p.hline(ox - 1, 12, 4, '#3a4863');
  // lampu navigasi bawah
  for (const x of [ox + 18, ox + 30, ox + 42]) p.set(x, 19, P.accent);
  p.outline(OUT);
  // nyala thruster (di kiri belakang)
  p.rect(ox - 5, 13, 4, 4, thruster);
  p.rect(ox - 7, 14, 3, 2, '#ffffff');
  p.glow(ox - 4, 15, 8, thruster, 0.6);
  p.glow(ox + 56, 15.5, 4, '#bfe9ff', 0.4);
  return p;
}

/** Drone patroli: badan + mata cyan + 2 baling-baling blur. */
export function buildDrone(): Pix {
  const p = new Pix(30, 18);
  // lengan + kaki
  p.line(9, 8, 3, 5, '#475569'); p.line(20, 8, 26, 5, '#475569');
  p.line(11, 12, 9, 16, '#475569'); p.line(18, 12, 20, 16, '#475569');
  // baling-baling (blur)
  p.ellipse(3, 4, 4, 1.2, '#a5f3fc88'); p.ellipse(26, 4, 4, 1.2, '#a5f3fc88');
  p.set(3, 4, '#e0f2fe'); p.set(26, 4, '#e0f2fe');
  // badan
  p.ellipse(14.5, 9, 6, 4, '#2d3855');
  p.hline(10, 6, 9, '#5b6f98');
  p.rect(11, 9, 8, 2, '#0a0f1e');
  p.hline(12, 9, 6, '#00f0ff');
  p.set(14, 5, '#ff2a85');
  p.outline(OUT);
  p.glow(14.5, 10, 6, '#00f0ff', 0.35);
  return p;
}
