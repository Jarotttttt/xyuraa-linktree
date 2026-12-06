import { Pix } from '../pix';

const OUT = '#060811';

interface CarOpts {
  w: number;
  accent: string;
  head?: boolean; // gerbong depan (menghadap kanan)
  tail?: boolean; // gerbong belakang
}

/** Satu gerbong monorail tampak samping, tinggi 24px. */
function trainCar(o: CarOpts): Pix {
  const { w, accent } = o;
  const p = new Pix(w, 24);
  // badan
  p.rect(0, 2, w, 15, '#111b33');
  p.hline(0, 1, w, '#94a3b8'); // atap
  p.hline(0, 2, w, '#475569');
  // jendela
  for (let x = 4; x + 5 < w - 3; x += 8) {
    p.rect(x, 4, 6, 3, '#dff3ff');
    p.rect(x, 7, 6, 2, '#7dd3fc');
    p.rect(x, 9, 6, 2, '#1d87c4');
    if ((x / 8) % 3 === 1) p.rect(x, 4, 6, 3, '#ffe9a8'); // satu jendela hangat
  }
  // strip neon + rok
  p.hline(0, 13, w, accent);
  p.hline(0, 14, w, '#0a1226');
  p.rect(0, 15, w, 3, '#1b2744');
  for (let x = 12; x < w - 4; x += 16) p.vline(x, 4, 13, '#0a1226'); // sambungan pintu
  // bogie
  p.rect(4, 18, w - 8, 2, '#0a0d16');
  for (const x of [8, w - 12]) { p.rect(x, 19, 4, 3, '#2a3550'); p.hline(x, 19, 4, '#64748b'); }
  if (o.head) {
    // hidung miring: potong sudut kanan-atas, kaca depan + lampu
    for (let y = 0; y <= 18; y++) {
      const cut = Math.max(0, 6 - Math.floor(y * 0.5));
      for (let x = w - cut; x < w; x++) p.erase(x, y);
    }
    p.rect(w - 8, 4, 6, 6, '#7dd3fc');
    p.rect(w - 8, 4, 6, 2, '#dff3ff');
    p.rect(w - 4, 12, 3, 2, '#ffffff');
  }
  if (o.tail) p.rect(0, 11, 2, 3, '#ff2a85');
  return p;
}

export function buildHorizontalTrain(cars = 4, carW = 48): Pix {
  const coupler = 3;
  const total = cars * carW + (cars - 1) * coupler;
  const p = new Pix(total + 2, 26);
  for (let i = 0; i < cars; i++) {
    const car = trainCar({ w: carW, accent: i === cars - 1 ? '#00f0ff' : i === 0 ? '#ff2a85' : '#9d4edd', head: i === cars - 1, tail: i === 0 });
    p.blit(car, 1 + i * (carW + coupler), 1);
    if (i < cars - 1) p.rect(1 + i * (carW + coupler) + carW, 8, coupler, 8, '#0a1226'); // sambungan fleksibel
  }
  p.outline(OUT);
  p.glow(total - 1, 16, 6, '#ffffff', 0.35);
  return p;
}

/** Kereta di rel miring: tampak samping yang digeser (shear) mengikuti kemiringan rel. */
export function buildDiagonalTrain(slope = 0.78): Pix {
  const side = new Pix(3 * 40 + 6 + 2, 26);
  for (let i = 0; i < 3; i++) {
    const car = trainCar({ w: 40, accent: i === 2 ? '#00f0ff' : '#ff2a85', head: i === 2, tail: i === 0 });
    side.blit(car, 1 + i * 43, 1);
    if (i < 2) side.rect(1 + i * 43 + 40, 8, 3, 8, '#0a1226');
  }
  const sheared = side.stretch(1, 1.35).shearY(slope);
  sheared.outline(OUT);
  return sheared;
}
