import { describe, expect, it } from 'vitest';
import { Pix } from '../pix';
import { buildSeatedChill, buildSeatedEating, buildSmoker, SMOKER_EMBER, SMOKER_SIZE } from './people';
import { buildHorizontalTrain } from './trains';
import { buildCarFront, buildCarRear, buildCarSide, buildDrone, buildHover, buildMoto, PAINT } from './vehicles';

const opaque = (p: Pix) => {
  let n = 0;
  for (let i = 3; i < p.data.length; i += 4) if (p.data[i]! > 200) n++;
  return n;
};

describe('Pix', () => {
  it('flipX dua kali = asli', () => {
    const p = new Pix(5, 3).rect(0, 0, 2, 3, '#ff0000');
    expect(Array.from(p.flipX().flipX().data)).toEqual(Array.from(p.data));
  });
  it('outline hanya menambah piksel di luar bentuk', () => {
    const p = new Pix(7, 7).rect(2, 2, 3, 3, '#ffffff');
    const before = opaque(p);
    p.outline('#000000');
    expect(opaque(p)).toBe(before + 12);
  });
});

describe('sprite orang', () => {
  it('perokok punya ukuran sesuai konstanta dan isi', () => {
    for (const pose of ['idle', 'inhale'] as const) {
      const s = buildSmoker(pose);
      expect(s.w).toBe(SMOKER_SIZE.w);
      expect(s.h).toBe(SMOKER_SIZE.h);
      expect(opaque(s)).toBeGreaterThan(300);
    }
  });
  it('posisi bara berada di dalam sprite', () => {
    for (const e of [SMOKER_EMBER.idle, SMOKER_EMBER.inhale]) {
      expect(e.x).toBeGreaterThan(0); expect(e.x).toBeLessThan(1);
      expect(e.y).toBeGreaterThan(0); expect(e.y).toBeLessThan(1);
    }
  });
  it('frame duduk punya ukuran sama antar-frame', () => {
    expect(buildSeatedChill(0).w).toBe(buildSeatedChill(1).w);
    expect(buildSeatedEating(0).h).toBe(buildSeatedEating(1).h);
  });
});

describe('sprite kendaraan', () => {
  it('semua builder menghasilkan sprite berisi', () => {
    const all = [
      buildCarFront(PAINT.cyan), buildCarRear(PAINT.magenta), buildMoto('front', PAINT.cyan), buildMoto('rear', PAINT.magenta),
      buildCarSide(PAINT.cyan), buildHover(PAINT.cyan, '#00f0ff'), buildDrone(), buildHorizontalTrain(),
    ];
    for (const s of all) expect(opaque(s)).toBeGreaterThan(100);
  });
  it('mobil depan simetris kiri-kanan (selain pelat/lightbar)', () => {
    const s = buildCarFront(PAINT.cyan);
    let diff = 0;
    for (let y = 2; y < s.h - 6; y++)
      for (let x = 0; x < s.w / 2; x++) if (s.alpha(x, y) > 200 !== s.alpha(s.w - 1 - x, y) > 200) diff++;
    expect(diff).toBe(0);
  });
});
