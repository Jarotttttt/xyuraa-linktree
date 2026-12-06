// Bank sprite untuk canvas kota. Sprite dibangun secara prosedural (lihat ./pix dan ./sprites/*),
// lalu di-cache sebagai canvas. `scaledSprite` memastikan sprite digambar tajam di semua ukuran layar.

import type { Pix } from './pix';
import { buildSeatedChill, buildSeatedEating, buildSmoker, SMOKER_EMBER } from './sprites/people';
import { buildHorizontalTrain, buildDiagonalTrain } from './sprites/trains';
import { createCafeUmbrellaSprite } from './sprites/umbrella';
import {
  buildCarFront,
  buildCarRear,
  buildCarSide,
  buildDrone,
  buildHover,
  buildMoto,
  buildVanFront,
  buildVanRear,
  PAINT,
} from './sprites/vehicles';

export { SMOKER_EMBER };

export function pixToCanvas(p: Pix): HTMLCanvasElement {
  const canvas = document.createElement('canvas');
  canvas.width = p.w;
  canvas.height = p.h;
  const ctx = canvas.getContext('2d');
  if (ctx) ctx.putImageData(new ImageData(new Uint8ClampedArray(p.data), p.w, p.h), 0, 0);
  return canvas;
}

const flip = (p: Pix) => pixToCanvas(p.flipX());

// ---------------------------------------------------------------------------
// Penskalaan "sharp-bilinear": jauh lebih jelas daripada nearest-neighbor pada skala pecahan.
//  - kelipatan bulat → nearest murni (piksel rata, tanpa blur)
//  - skala pecahan   → upscale nearest ke kelipatan bulat, lalu perkecil halus ke ukuran akhir
// Hasil di-cache per (sprite, tinggi) supaya tidak diulang tiap frame.
// ---------------------------------------------------------------------------
const scaledCache = new WeakMap<HTMLCanvasElement, Map<number, HTMLCanvasElement>>();

export function scaledSprite(src: HTMLCanvasElement, targetH: number): HTMLCanvasElement {
  const h = Math.max(2, Math.round(targetH));
  if (h === src.height) return src;

  let perSprite = scaledCache.get(src);
  if (!perSprite) scaledCache.set(src, (perSprite = new Map()));
  const hit = perSprite.get(h);
  if (hit) return hit;

  const w = Math.max(2, Math.round((src.width * h) / src.height));
  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const ctx = out.getContext('2d');
  if (!ctx) return src;

  const exact = h % src.height === 0;
  if (exact) {
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(src, 0, 0, w, h);
  } else {
    let from = src;
    const k = Math.ceil(h / src.height);
    if (k > 1) {
      from = document.createElement('canvas');
      from.width = src.width * k;
      from.height = src.height * k;
      const up = from.getContext('2d');
      if (up) {
        up.imageSmoothingEnabled = false;
        up.drawImage(src, 0, 0, from.width, from.height);
      }
    }
    ctx.imageSmoothingEnabled = true;
    ctx.imageSmoothingQuality = 'high';
    ctx.drawImage(from, 0, 0, w, h);
  }

  if (perSprite.size > 200) perSprite.clear();
  perSprite.set(h, out);
  return out;
}

// ============================================================================
// 1. NPC
// ============================================================================

export interface NpcSpriteBank {
  smokerIdle: HTMLCanvasElement;
  smokerInhale: HTMLCanvasElement;
  seatedChillFrames: HTMLCanvasElement[];
  seatedEatingFrames: HTMLCanvasElement[];
  cafeUmbrellaCyan: HTMLCanvasElement;
  cafeUmbrellaBurgundy: HTMLCanvasElement;
}

export function createNpcSpriteBank(): NpcSpriteBank {
  return {
    smokerIdle: pixToCanvas(buildSmoker('idle')),
    smokerInhale: pixToCanvas(buildSmoker('inhale')),
    seatedChillFrames: [pixToCanvas(buildSeatedChill(0)), pixToCanvas(buildSeatedChill(1))],
    seatedEatingFrames: [pixToCanvas(buildSeatedEating(0)), pixToCanvas(buildSeatedEating(1))],
    cafeUmbrellaCyan: createCafeUmbrellaSprite({
      panelLight: '#334155',
      panelMid: '#1e293b',
      panelDark: '#0f172a',
      ribDark: '#090d16',
      rimHighlight: '#64748b',
      trimAccent: '#0284c7',
      underGlow: '#164e63',
    }),
    cafeUmbrellaBurgundy: createCafeUmbrellaSprite({
      panelLight: '#6b213a',
      panelMid: '#4c1629',
      panelDark: '#2e0d19',
      ribDark: '#16060d',
      rimHighlight: '#9d4460',
      trimAccent: '#d97706',
      underGlow: '#78350f',
    }),
  };
}

// ============================================================================
// 2. Kendaraan
// ============================================================================

export interface VehicleSpriteBank {
  sedanApproachCyan: HTMLCanvasElement;
  sedanApproachViolet: HTMLCanvasElement;
  cruiserFrameA: HTMLCanvasElement;
  cruiserFrameB: HTMLCanvasElement;
  vanApproach: HTMLCanvasElement;
  vanRecede: HTMLCanvasElement;
  coupeRecedeMagenta: HTMLCanvasElement;
  coupeRecedeOrange: HTMLCanvasElement;
  motoApproach: HTMLCanvasElement;
  motoRecede: HTMLCanvasElement;
  crossCarRight: HTMLCanvasElement;
  crossCarLeft: HTMLCanvasElement;
  hoverRightCyan: HTMLCanvasElement;
  hoverLeftMagenta: HTMLCanvasElement;
  hoverRightAmber: HTMLCanvasElement;
  droneCyan: HTMLCanvasElement;
  monorailHorizTrainRight: HTMLCanvasElement;
  monorailHorizTrainLeft: HTMLCanvasElement;
  monorailDiagTrain: HTMLCanvasElement;
}

export function createVehicleSpriteBank(): VehicleSpriteBank {
  const horizTrain = buildHorizontalTrain();
  return {
    sedanApproachCyan: pixToCanvas(buildCarFront(PAINT.cyan)),
    sedanApproachViolet: pixToCanvas(buildCarFront(PAINT.violet)),
    // patroli: lampu atap bergantian merah/cyan
    cruiserFrameA: pixToCanvas(buildCarFront(PAINT.steel, { lightbar: ['#ff2a85', '#00f0ff'] })),
    cruiserFrameB: pixToCanvas(buildCarFront(PAINT.steel, { lightbar: ['#00f0ff', '#ff2a85'] })),
    vanApproach: pixToCanvas(buildVanFront(PAINT.steel)),
    vanRecede: pixToCanvas(buildVanRear(PAINT.graphite)),
    coupeRecedeMagenta: pixToCanvas(buildCarRear(PAINT.magenta)),
    coupeRecedeOrange: pixToCanvas(buildCarRear(PAINT.orange)),
    motoApproach: pixToCanvas(buildMoto('front', PAINT.cyan)),
    motoRecede: pixToCanvas(buildMoto('rear', PAINT.magenta, '#ff2a85')),
    crossCarRight: pixToCanvas(buildCarSide(PAINT.cyan)),
    crossCarLeft: flip(buildCarSide(PAINT.cyan)),
    hoverRightCyan: pixToCanvas(buildHover(PAINT.cyan, '#00f0ff')),
    hoverLeftMagenta: flip(buildHover(PAINT.magenta, '#ff2a85')),
    hoverRightAmber: pixToCanvas(buildHover(PAINT.orange, '#f97316')),
    droneCyan: pixToCanvas(buildDrone()),
    monorailHorizTrainRight: pixToCanvas(horizTrain),
    monorailHorizTrainLeft: flip(horizTrain),
    monorailDiagTrain: pixToCanvas(buildDiagonalTrain()),
  };
}
