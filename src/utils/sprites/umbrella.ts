// Payung kafe (dipertahankan dari versi lama).
export function createCafeUmbrellaSprite(opts: {
  panelLight: string;
  panelMid: string;
  panelDark: string;
  ribDark: string;
  rimHighlight: string;
  trimAccent: string;
  underGlow: string;
}): HTMLCanvasElement {
  const w = 46;
  const h = 44;
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d');
  if (!ctx) return canvas;

  const px = (x: number, y: number, color: string) => {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    ctx.fillStyle = color;
    ctx.fillRect(x, y, 1, 1);
  };

  // Top finial cap
  px(22, 0, '#060811');
  px(23, 0, '#060811');
  px(21, 1, '#060811');
  px(22, 1, '#94a3b8');
  px(23, 1, '#64748b');
  px(24, 1, '#060811');

  // Curved octagonal cafe umbrella dome (rows 2..11)
  const halfWidths = [5, 9, 13, 16, 18, 20, 21, 22, 22, 22];
  for (let i = 0; i < halfWidths.length; i++) {
    const y = 2 + i;
    const hw = halfWidths[i];
    const xL = 23 - hw;
    const xR = 22 + hw;

    for (let x = xL; x <= xR; x++) {
      const isOuterEdge = x === xL || x === xR || i === 0;
      if (isOuterEdge) {
        px(x, y, '#060811');
        continue;
      }

      // Compute normalized angle across dome for crisp panel ribs
      const rel = (x - 22.5) / Math.max(1, hw);
      const isRib =
        Math.abs(rel) < 0.04 ||
        Math.abs(Math.abs(rel) - 0.36) < 0.055 ||
        Math.abs(Math.abs(rel) - 0.72) < 0.055;

      if (isRib) {
        px(x, y, i <= 3 ? opts.rimHighlight : opts.ribDark);
      } else if (i === 1 && rel < 0.25) {
        // Subtle rain sheen on top-left dome
        px(x, y, opts.rimHighlight);
      } else if (rel < -0.36) {
        px(x, y, i < 6 ? opts.panelMid : opts.panelDark);
      } else if (rel < 0.0) {
        px(x, y, opts.panelLight);
      } else if (rel < 0.36) {
        px(x, y, opts.panelMid);
      } else {
        px(x, y, opts.panelDark);
      }
    }
  }

  // Scalloped cafe valance skirt + subtle neon/lantern piping (rows 12..14)
  for (let x = 1; x <= 44; x++) {
    const scallop = (x - 1) % 7;
    if (x === 1 || x === 44) {
      px(x, 12, '#060811');
      px(x, 13, '#060811');
      continue;
    }

    // Accent piping stripe right under canopy fold
    px(x, 12, scallop === 0 ? opts.ribDark : opts.trimAccent);
    // Scalloped valance cloth
    if (scallop === 0 || scallop === 6) {
      px(x, 13, '#060811');
    } else {
      px(x, 13, x < 23 ? opts.panelMid : opts.panelDark);
      px(x, 14, '#060811');
    }
  }

  // Soft shaded underside glow near center pole (rows 14..15)
  for (let x = 12; x <= 33; x++) {
    if (x >= 16 && x <= 29) {
      px(x, 14, opts.underGlow);
    }
    if (x >= 19 && x <= 26) {
      px(x, 15, '#090d16');
    }
  }

  // Slender metallic cafe umbrella pole (rows 14..39)
  for (let y = 14; y <= 39; y++) {
    px(21, y, '#060811');
    px(22, y, y < 18 ? '#334155' : '#64748b');
    px(23, y, '#1e293b');
    px(24, y, '#060811');
  }

  // Weighted circular cafe umbrella stand at ground (rows 39..43)
  for (let x = 20; x <= 25; x++) {
    px(x, 39, x === 20 || x === 25 ? '#060811' : '#475569');
  }
  for (let x = 16; x <= 29; x++) {
    px(x, 40, x === 16 || x === 29 ? '#060811' : '#64748b');
    px(x, 41, x === 16 || x === 29 ? '#060811' : '#334155');
    px(x, 42, x === 16 || x === 29 ? '#060811' : '#1e293b');
    px(x, 43, '#060811');
  }

  return canvas;
}
