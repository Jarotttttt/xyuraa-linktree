// Tipe + data awal adegan kota (jalur mobil, hover-craft, titik neon) dan pembuat hujan/kabut.
// Dipisah dari komponen supaya mudah diubah tanpa menyentuh loop gambar.

export const PIXEL_SCALE = 2;

export interface RainDrop {
  x: number;
  y: number;
  length: number;
  speed: number;
  alpha: number;
  color: string;
}

export interface MistBand {
  x: number;
  yRatio: number;
  width: number;
  height: number;
  speed: number;
  color: string;
}

export interface NeonPulseNode {
  xRatio: number;
  yRatio: number;
  radius: number;
  color: string;
  phase: number;
  speed: number;
}

export interface HighwayCar {
  lane: 0 | 1 | 2 | 3; // 0,1 = approaching, 2,3 = receding
  t: number;
  speed: number;
  variant: 'sedanCyan' | 'sedanViolet' | 'cruiser' | 'van' | 'coupeMagenta' | 'coupeOrange' | 'bike';
}

export interface CrossCar {
  u: number;
  vBase: number;
  dir: 1 | -1;
  speed: number;
}

export interface HoverCraft {
  u: number;
  v: number;
  dir: 1 | -1;
  speed: number;
  scale: number;
  phase: number;
  kind: 'spinnerCyan' | 'spinnerMagenta' | 'spinnerAmber' | 'drone';
  minU: number;
  maxU: number;
}

export interface AmbientParticle {
  kind: 'smoke' | 'steam' | 'drip';
  u: number;
  v: number;
  vu: number;
  vv: number;
  life: number;
  maxLife: number;
  phase: number;
}

export const NEON_NODES: readonly NeonPulseNode[] = [
  { xRatio: 0.16, yRatio: 0.36, radius: 48, color: 'rgba(0, 240, 255, 0.17)', phase: 0.2, speed: 1.8 },
  { xRatio: 0.37, yRatio: 0.31, radius: 56, color: 'rgba(255, 42, 133, 0.15)', phase: 1.6, speed: 2.3 },
  { xRatio: 0.56, yRatio: 0.44, radius: 52, color: 'rgba(157, 78, 221, 0.16)', phase: 3.1, speed: 1.5 },
  { xRatio: 0.78, yRatio: 0.34, radius: 54, color: 'rgba(0, 240, 255, 0.16)', phase: 4.4, speed: 2.1 },
  { xRatio: 0.24, yRatio: 0.78, radius: 58, color: 'rgba(0, 240, 255, 0.14)', phase: 0.9, speed: 2.5 },
  { xRatio: 0.66, yRatio: 0.80, radius: 60, color: 'rgba(255, 42, 133, 0.14)', phase: 2.4, speed: 2.2 },
];

/** Posisi awal; canvas menyalin lalu menganimasikannya. */
export const HIGHWAY_CARS: readonly HighwayCar[] = [
  { lane: 0, t: 0.10, speed: 0.14, variant: 'sedanCyan' },
  { lane: 0, t: 0.44, speed: 0.14, variant: 'cruiser' },
  { lane: 0, t: 0.78, speed: 0.14, variant: 'bike' },

  { lane: 1, t: 0.22, speed: 0.175, variant: 'van' },
  { lane: 1, t: 0.68, speed: 0.175, variant: 'sedanViolet' },

  { lane: 2, t: 0.16, speed: 0.165, variant: 'coupeMagenta' },
  { lane: 2, t: 0.62, speed: 0.165, variant: 'bike' },

  { lane: 3, t: 0.08, speed: 0.135, variant: 'van' },
  { lane: 3, t: 0.46, speed: 0.135, variant: 'coupeOrange' },
  { lane: 3, t: 0.82, speed: 0.135, variant: 'coupeMagenta' },
];

export const CROSS_CARS: readonly CrossCar[] = [
  { u: 0.48, vBase: 0.848, dir: 1, speed: 0.068 },
  { u: 0.72, vBase: 0.866, dir: -1, speed: 0.056 },
];

export const HOVER_CRAFTS: readonly HoverCraft[] = [
  { u: 0.59, v: 0.818, dir: 1, speed: 0.048, scale: 1.0, phase: 0.3, kind: 'spinnerCyan', minU: 0.51, maxU: 0.76 },
  { u: 0.69, v: 0.854, dir: -1, speed: 0.044, scale: 1.05, phase: 2.1, kind: 'spinnerMagenta', minU: 0.52, maxU: 0.77 },
  { u: 0.24, v: 0.35, dir: 1, speed: 0.055, scale: 0.72, phase: 1.2, kind: 'drone', minU: 0.04, maxU: 0.96 },
  { u: 0.76, v: 0.48, dir: -1, speed: 0.068, scale: 0.82, phase: 3.7, kind: 'spinnerAmber', minU: 0.04, maxU: 0.96 },
  { u: 0.45, v: 0.28, dir: 1, speed: 0.046, scale: 0.65, phase: 4.5, kind: 'drone', minU: 0.04, maxU: 0.96 },
];

export function createRain(pw: number, ph: number, highContrast: boolean): RainDrop[] {
  const count = highContrast ? 60 : Math.min(240, Math.floor(pw / 2.6));
  const drops: RainDrop[] = [];
  for (let i = 0; i < count; i++) {
    const isForeground = Math.random() > 0.62;
    drops.push({
      x: Math.random() * pw,
      y: Math.random() * ph,
      length: isForeground ? 9 + Math.floor(Math.random() * 6) : 5 + Math.floor(Math.random() * 4),
      speed: isForeground ? 330 + Math.random() * 120 : 210 + Math.random() * 80,
      alpha: isForeground ? 0.46 : 0.24,
      color: Math.random() > 0.8 ? '#ff6ec7' : '#00f0ff',
    });
  }
  return drops;
}

const MIST_COLORS = ['rgba(157, 78, 221, 0.11)', 'rgba(0, 240, 255, 0.08)', 'rgba(255, 42, 133, 0.06)'];

export function createMist(pw: number): MistBand[] {
  const bands: MistBand[] = [];
  for (let i = 0; i < 6; i++) {
    bands.push({
      x: (pw / 4) * i - 40,
      yRatio: 0.58 + (i % 3) * 0.11,
      width: 140 + Math.floor(Math.random() * 120),
      height: 24 + Math.floor(Math.random() * 20),
      speed: (i % 2 === 0 ? 1 : -1) * (4 + Math.random() * 5),
      color: MIST_COLORS[i % MIST_COLORS.length]!,
    });
  }
  return bands;
}
