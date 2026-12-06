import { useEffect, useRef } from 'react';
import cityscapeUrl from '../../assets/images/cityscape-clean.webp';
import {
  createNpcSpriteBank,
  createVehicleSpriteBank,
  scaledSprite,
  SMOKER_EMBER,
} from '../../utils/pixelSprites';
import {
  createMist,
  createRain,
  CROSS_CARS,
  HIGHWAY_CARS,
  HOVER_CRAFTS,
  NEON_NODES,
  PIXEL_SCALE,
  type AmbientParticle,
  type CrossCar,
  type HighwayCar,
  type HoverCraft,
  type MistBand,
  type RainDrop,
} from './scene';

interface CyberCityCanvasProps {
  highContrast: boolean;
}

export function CyberCityCanvas({ highContrast }: CyberCityCanvasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const pointerRef = useRef({ targetX: 0, targetY: 0, currentX: 0, currentY: 0 });
  const backdropRef = useRef<HTMLImageElement | null>(null);

  useEffect(() => {
    let cancelled = false;
    const img = new Image();
    img.src = cityscapeUrl;
    img.onload = () => {
      if (!cancelled && img.naturalWidth > 0) {
        backdropRef.current = img;
      }
    };
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const buffer = document.createElement('canvas');
    const bctx = buffer.getContext('2d');
    if (!bctx) return;

    const vehicleSprites = createVehicleSpriteBank();
    const npcSprites = createNpcSpriteBank();

    const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    let animationId = 0;
    let screenW = window.innerWidth;
    let screenH = window.innerHeight;
    let pw = Math.ceil(screenW / PIXEL_SCALE);
    let ph = Math.ceil(screenH / PIXEL_SCALE);

    const raindrops: RainDrop[] = [];
    const mistBands: MistBand[] = [];
    const ambientParticles: AmbientParticle[] = [];
    let smokeTimer = 0;
    let steamTimer = 0;
    let dripTimer = 0;

    const neonNodes = NEON_NODES;
    const cars: HighwayCar[] = HIGHWAY_CARS.map((c) => ({ ...c }));
    const crossCars: CrossCar[] = CROSS_CARS.map((c) => ({ ...c }));
    const hoverCrafts: HoverCraft[] = HOVER_CRAFTS.map((c) => ({ ...c }));

    const initParticles = () => {
      raindrops.length = 0;
      mistBands.length = 0;
      raindrops.push(...createRain(pw, ph, highContrast));
      mistBands.push(...createMist(pw));
    };

    const resize = () => {
      screenW = window.innerWidth;
      screenH = window.innerHeight;
      pw = Math.max(240, Math.ceil(screenW / PIXEL_SCALE));
      ph = Math.max(180, Math.ceil(screenH / PIXEL_SCALE));

      canvas.width = screenW;
      canvas.height = screenH;
      canvas.style.width = `${screenW}px`;
      canvas.style.height = `${screenH}px`;

      buffer.width = pw;
      buffer.height = ph;

      ctx.imageSmoothingEnabled = false;
      bctx.imageSmoothingEnabled = false;
      initParticles();
    };

    const onPointerMove = (e: PointerEvent) => {
      pointerRef.current.targetX = (e.clientX / Math.max(1, screenW) - 0.5) * 2;
      pointerRef.current.targetY = (e.clientY / Math.max(1, screenH) - 0.5) * 2;
    };

    resize();
    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    let lastTime = performance.now();

    const drawSpriteAnchored = (
      sprite: HTMLCanvasElement,
      anchorX: number,
      anchorY: number,
      targetHeightPx: number,
      anchorMode: 'bottomCenter' | 'center' = 'bottomCenter'
    ) => {
      const crisp = scaledSprite(sprite, Math.max(4, targetHeightPx));
      const drawW = crisp.width;
      const drawH = crisp.height;
      const dx = Math.round(anchorX - drawW / 2);
      const dy = anchorMode === 'bottomCenter' ? Math.round(anchorY - drawH) : Math.round(anchorY - drawH / 2);
      ctx.drawImage(crisp, dx, dy);
      return { dx, dy, drawW, drawH };
    };

    const drawWithWetReflection = (
      sprite: HTMLCanvasElement,
      sx: number,
      sy: number,
      targetH: number
    ) => {
      const crisp = scaledSprite(sprite, Math.max(4, targetH));
      ctx.save();
      ctx.globalAlpha = highContrast ? 0.10 : 0.24;
      ctx.translate(Math.round(sx), Math.round(sy));
      ctx.scale(1, -0.45);
      ctx.drawImage(crisp, -Math.round(crisp.width / 2), -crisp.height);
      ctx.restore();

      return drawSpriteAnchored(sprite, sx, sy, targetH, 'bottomCenter');
    };

    const draw = (now: number) => {
      const rawDt = (now - lastTime) / 1000;
      const dt = Math.min(rawDt, 0.05);
      lastTime = now;
      const t = now / 1000;

      const motionScale = prefersReducedMotion ? 0 : highContrast ? 0.35 : 1;

      pointerRef.current.currentX += (pointerRef.current.targetX - pointerRef.current.currentX) * 0.05;
      pointerRef.current.currentY += (pointerRef.current.targetY - pointerRef.current.currentY) * 0.05;

      const backdrop = backdropRef.current;
      const imgW = backdrop ? backdrop.naturalWidth : 1376;
      const imgH = backdrop ? backdrop.naturalHeight : 768;
      const baseScale = Math.max(screenW / imgW, screenH / imgH);
      // Fixed integer-snapped scale (eliminates sinusoidal zoom pixel-crawl and NPC jitter)
      const scale = baseScale * 1.04;
      const drawW = Math.round(imgW * scale);
      const drawH = Math.round(imgH * scale);
      const camX = Math.round(-pointerRef.current.currentX * 10 * motionScale);
      const camY = Math.round(-pointerRef.current.currentY * 6 * motionScale);
      const offsetX = Math.round((screenW - drawW) / 2 + camX);
      const offsetY = Math.round((screenH - drawH) / 2 + camY);

      const toX = (u: number) => offsetX + Math.round(u * drawW);
      const toY = (v: number) => offsetY + Math.round(v * drawH);

      ctx.clearRect(0, 0, screenW, screenH);
      ctx.imageSmoothingEnabled = false;

      if (backdrop) {
        ctx.drawImage(backdrop, offsetX, offsetY, drawW, drawH);
      } else {
        const grad = ctx.createLinearGradient(0, 0, 0, screenH);
        grad.addColorStop(0, '#070b18');
        grad.addColorStop(1, '#111936');
        ctx.fillStyle = grad;
        ctx.fillRect(0, 0, screenW, screenH);
      }

      // === LAYER A: SMOOTH, TUNNEL-PADDED CYBER MONORAIL TRAINS ===
      // A1. Horizontal center sky-bridge train: emerges fully from left building, glides smoothly across,
      //     clears completely into right building, dwells naturally in station, then returns!
      {
        const trainH = 0.028 * drawH;
        const trainSpanU = (trainH * (vehicleSprites.monorailHorizTrainRight.width / vehicleSprites.monorailHorizTrainRight.height)) / drawW;
        const leftHideU = 0.542 - trainSpanU * 0.58;
        const rightHideU = 0.719 + trainSpanU * 0.58;

        const cycle = (t * 0.095 * motionScale) % 2; // 0..1 forward, 1..2 return
        const isForward = cycle < 1;
        const localP = isForward ? cycle : cycle - 1;
        // 0.00 -> 0.80 smooth transit, 0.80 -> 1.00 natural tunnel dwell pause
        const travel = Math.min(1, localP / 0.80);
        const centerU = isForward
          ? leftHideU + (rightHideU - leftHideU) * travel
          : rightHideU - (rightHideU - leftHideU) * travel;
        const trainSprite = isForward
          ? vehicleSprites.monorailHorizTrainRight
          : vehicleSprites.monorailHorizTrainLeft;

        ctx.save();
        ctx.beginPath();
        ctx.rect(toX(0.542), toY(0.400), (0.719 - 0.542) * drawW, 0.039 * drawH);
        ctx.clip();
        drawSpriteAnchored(trainSprite, toX(centerU), toY(0.435), trainH, 'bottomCenter');
        ctx.restore();
      }

      // A2. Right elevated monorail train: emerges smoothly from behind skyscrapers at top-left of track,
      //     glides all the way down off the bottom-right edge, pauses naturally, then next train enters!
      {
        const phase = (t * 0.08 * motionScale) % 1;
        const travel = Math.min(1, phase / 0.82); // 18% realistic interval between trains
        const s = -0.34 + travel * 1.84; // -0.34 (hidden behind towers) -> +1.50 (exited off-screen)

        const startU = 0.672;
        const startV = 0.544;
        const endU = 0.918;
        const endV = 0.892;
        const cu = startU + (endU - startU) * s;
        const cv = startV + (endV - startV) * s;

        const depthScale = 0.76 + Math.max(-0.2, Math.min(1.2, s)) * 0.42;
        const trainSprite = vehicleSprites.monorailDiagTrain;
        const th = Math.max(48, Math.round(0.145 * drawH * depthScale));

        ctx.save();
        ctx.beginPath();
        ctx.rect(toX(0.654), toY(0.482), 0.346 * drawW, 0.518 * drawH);
        ctx.clip();
        ctx.imageSmoothingEnabled = false;
        const crispTrain = scaledSprite(trainSprite, th);
        ctx.drawImage(
          crispTrain,
          Math.round(toX(cu) - crispTrain.width * 0.5),
          Math.round(toY(cv) - crispTrain.height * 0.52)
        );
        ctx.restore();
      }

      // === LAYER B: PERSPECTIVE HIGHWAY CYBER VEHICLES ===
      const laneDefs: Array<{ u0: number; u1: number; dir: 1 | -1 }> = [
        { u0: 0.576, u1: 0.622, dir: 1 },
        { u0: 0.588, u1: 0.664, dir: 1 },
        { u0: 0.600, u1: 0.706, dir: -1 },
        { u0: 0.610, u1: 0.748, dir: -1 },
      ];

      // Clip mobil ke area jalan agar tidak "tembus" ke bangunan/tepi.
      ctx.save();
      ctx.beginPath();
      ctx.moveTo(toX(0.548), toY(0.568));
      ctx.lineTo(toX(0.646), toY(0.568));
      ctx.lineTo(toX(0.835), toY(1.02));
      ctx.lineTo(toX(0.455), toY(1.02));
      ctx.closePath();
      ctx.clip();

      for (const car of cars) {
        const lane = laneDefs[car.lane];
        car.t += lane.dir * car.speed * dt * motionScale;
        if (car.t > 1.04) car.t = 0.02;
        if (car.t < 0.02) car.t = 1.04;

        const persp = Math.pow(Math.max(0.02, Math.min(1.05, car.t)), 1.55);
        const u = lane.u0 + (lane.u1 - lane.u0) * persp;
        const v = 0.575 + (1.015 - 0.575) * persp;
        const sx = toX(u);
        const sy = toY(v);

        let sprite = vehicleSprites.sedanApproachCyan;
        if (car.variant === 'sedanViolet') sprite = vehicleSprites.sedanApproachViolet;
        else if (car.variant === 'cruiser') {
          sprite = Math.floor(t * 6 + car.t * 8) % 2 === 0 ? vehicleSprites.cruiserFrameA : vehicleSprites.cruiserFrameB;
        } else if (car.variant === 'van') {
          sprite = lane.dir === 1 ? vehicleSprites.vanApproach : vehicleSprites.vanRecede;
        } else if (car.variant === 'coupeMagenta') {
          sprite = vehicleSprites.coupeRecedeMagenta;
        } else if (car.variant === 'coupeOrange') {
          sprite = vehicleSprites.coupeRecedeOrange;
        } else if (car.variant === 'bike') {
          sprite = lane.dir === 1 ? vehicleSprites.motoApproach : vehicleSprites.motoRecede;
        }

        const heightFrac = car.variant === 'van' ? 0.044 : car.variant === 'bike' ? 0.028 : 0.036;
        const targetH = drawH * (0.008 + persp * heightFrac);
        const targetW = targetH * (sprite.width / sprite.height);

        ctx.save();
        if (lane.dir === 1) {
          ctx.globalAlpha = highContrast ? 0.12 : 0.24;
          ctx.fillStyle = '#00f0ff';
          ctx.beginPath();
          ctx.moveTo(sx - targetW * 0.36, sy - targetH * 0.15);
          ctx.lineTo(sx + targetW * 0.36, sy - targetH * 0.15);
          ctx.lineTo(sx + targetW * 0.65, sy + targetH * 0.95);
          ctx.lineTo(sx - targetW * 0.65, sy + targetH * 0.95);
          ctx.closePath();
          ctx.fill();
        } else {
          ctx.globalAlpha = highContrast ? 0.12 : 0.26;
          ctx.fillStyle = car.variant === 'coupeOrange' ? '#f97316' : '#ff2a85';
          ctx.fillRect(
            Math.round(sx - targetW * 0.38),
            Math.round(sy - targetH * 0.1),
            Math.max(2, Math.round(targetW * 0.16)),
            Math.max(3, Math.round(targetH * 0.85))
          );
          ctx.fillRect(
            Math.round(sx + targetW * 0.22),
            Math.round(sy - targetH * 0.1),
            Math.max(2, Math.round(targetW * 0.16)),
            Math.max(3, Math.round(targetH * 0.85))
          );
        }
        ctx.restore();

        drawSpriteAnchored(sprite, sx, sy, targetH, 'bottomCenter');
      }
      ctx.restore();

      for (const cc of crossCars) {
        cc.u += cc.dir * cc.speed * dt * motionScale;
        if (cc.dir === 1 && cc.u > 0.77) cc.u = 0.45;
        if (cc.dir === -1 && cc.u < 0.45) cc.u = 0.77;

        const sx = toX(cc.u);
        const sy = toY(cc.vBase + (cc.u - 0.5) * 0.042);
        const sprite = cc.dir === 1 ? vehicleSprites.crossCarRight : vehicleSprites.crossCarLeft;
        const targetH = drawH * 0.025;

        ctx.save();
        ctx.globalAlpha = highContrast ? 0.12 : 0.25;
        ctx.fillStyle = cc.dir === 1 ? '#00f0ff' : '#ff2a85';
        ctx.fillRect(Math.round(sx - targetH * 0.9), Math.round(sy - 2), Math.round(targetH * 1.8), 4);
        ctx.restore();

        drawSpriteAnchored(sprite, sx, sy, targetH, 'bottomCenter');
      }

      // === LAYER C: FLYING CYBER HOVER-SPINNERS & DRONES ===
      for (const craft of hoverCrafts) {
        craft.u += craft.dir * craft.speed * dt * motionScale;
        if (craft.dir === 1 && craft.u > craft.maxU) craft.u = craft.minU;
        if (craft.dir === -1 && craft.u < craft.minU) craft.u = craft.maxU;

        const bob = Math.sin(t * 3.1 + craft.phase) * 0.004 * motionScale;
        const sx = toX(craft.u);
        const sy = toY(craft.v + bob);

        let sprite = vehicleSprites.hoverRightCyan;
        if (craft.kind === 'spinnerMagenta') sprite = vehicleSprites.hoverLeftMagenta;
        else if (craft.kind === 'spinnerAmber') sprite = vehicleSprites.hoverRightAmber;
        else if (craft.kind === 'drone') sprite = vehicleSprites.droneCyan;

        const targetH = (craft.kind === 'drone' ? 0.015 : 0.022) * drawH * craft.scale;

        ctx.save();
        ctx.globalAlpha = highContrast ? 0.18 : 0.42;
        ctx.fillStyle = craft.kind === 'spinnerMagenta' ? '#ff2a85' : '#00f0ff';
        const wakeW = targetH * 1.6;
        const wakeX = craft.dir === 1 ? sx - targetH * 2.1 : sx + targetH * 0.5;
        ctx.fillRect(Math.round(wakeX), Math.round(sy - 1), Math.round(wakeW), 2);
        ctx.restore();

        drawSpriteAnchored(sprite, sx, sy, targetH, 'center');
      }

      // === LAYER D1: OUTDOOR CAFE PATIO UMBRELLAS & TERRACE NPC VIGNETTES ===
      // 1. Seated Chill NPC on bench sheltered under a slate-cyan outdoor cafe umbrella
      {
        drawSpriteAnchored(npcSprites.cafeUmbrellaCyan, toX(0.133), toY(0.885), drawH * 0.088, 'bottomCenter');
        const chillFrame = Math.floor(t * 0.7) % 2;
        drawWithWetReflection(npcSprites.seatedChillFrames[chillFrame], toX(0.135), toY(0.888), drawH * 0.048);
      }

      // 2. Seated NPC Eating Ramen sheltered under a warm burgundy outdoor cafe umbrella
      {
        drawSpriteAnchored(npcSprites.cafeUmbrellaBurgundy, toX(0.225), toY(0.873), drawH * 0.086, 'bottomCenter');
        const eatCycle = (t * 1.1) % 3.2;
        const eatFrame = eatCycle < 1.8 ? 0 : 1;
        drawWithWetReflection(npcSprites.seatedEatingFrames[eatFrame], toX(0.224), toY(0.876), drawH * 0.047);
      }

      // 3. Standing Cyberpunk Smoker sheltered under a slate-cyan cafe umbrella + ember & smoke
      {
        drawSpriteAnchored(npcSprites.cafeUmbrellaCyan, toX(0.305), toY(0.869), drawH * 0.094, 'bottomCenter');
        const smokeCycle = t % 4.5;
        const isInhaling = smokeCycle < 1.3;
        const su = 0.304;
        const sv = 0.872;
        const smokerSprite = isInhaling ? npcSprites.smokerInhale : npcSprites.smokerIdle;
        const smokerRect = drawWithWetReflection(smokerSprite, toX(su), toY(sv), drawH * 0.058);

        // Bara rokok: posisinya mengikuti sprite (SMOKER_EMBER), jadi selalu pas di ujung rokok.
        if (!highContrast) {
          const ember = isInhaling ? SMOKER_EMBER.inhale : SMOKER_EMBER.idle;
          const ex = smokerRect.dx + ember.x * smokerRect.drawW;
          const ey = smokerRect.dy + ember.y * smokerRect.drawH;
          ctx.save();
          ctx.globalAlpha = isInhaling ? 0.75 : 0.3;
          ctx.fillStyle = '#ff7a3c';
          ctx.fillRect(Math.round(ex - 1), Math.round(ey - 1), 3, 3);
          ctx.restore();
        }
      }

      // === LAYER D2: AMBIENT NPC PARTICLES (CIGARETTE SMOKE, RAMEN STEAM & UMBRELLA RAIN DRIPS) ===
      if (motionScale > 0) {
        smokeTimer += dt * motionScale;
        steamTimer += dt * motionScale;
        dripTimer += dt * motionScale;

        const smokeCycle = t % 4.5;
        if (smokeCycle >= 1.35 && smokeCycle <= 2.95 && smokeTimer >= 0.22) {
          smokeTimer = 0;
          ambientParticles.push({
            kind: 'smoke',
            u: 0.306,
            v: 0.828,
            vu: 0.002 + Math.random() * 0.002,
            vv: -0.015 - Math.random() * 0.006,
            life: 0,
            maxLife: 1.8,
            phase: Math.random() * 6.28,
          });
        }

        if (steamTimer >= 0.38) {
          steamTimer = 0;
          ambientParticles.push({
            kind: 'steam',
            u: 0.230,
            v: 0.856,
            vu: (Math.random() - 0.5) * 0.0015,
            vv: -0.012,
            life: 0,
            maxLife: 1.15,
            phase: Math.random() * 6.28,
          });
        }

        if (dripTimer >= 0.16) {
          dripTimer = 0;
          const umbrellaRims = [
            { u: 0.109, v: 0.828 },
            { u: 0.157, v: 0.828 },
            { u: 0.201, v: 0.818 },
            { u: 0.249, v: 0.818 },
            { u: 0.280, v: 0.808 },
            { u: 0.330, v: 0.808 },
          ];
          const rim = umbrellaRims[Math.floor(Math.random() * umbrellaRims.length)];
          ambientParticles.push({
            kind: 'drip',
            u: rim.u + (Math.random() - 0.5) * 0.003,
            v: rim.v,
            vu: -0.002,
            vv: 0.088 + Math.random() * 0.025,
            life: 0,
            maxLife: 0.55,
            phase: Math.random() * 6.28,
          });
        }

        for (let i = ambientParticles.length - 1; i >= 0; i--) {
          const pt = ambientParticles[i];
          pt.life += dt * motionScale;
          if (pt.life >= pt.maxLife) {
            ambientParticles.splice(i, 1);
            continue;
          }
          const sway = pt.kind === 'drip' ? 0 : Math.sin(t * 3 + pt.phase) * 0.0018;
          pt.u += (pt.vu + sway) * dt * motionScale;
          pt.v += pt.vv * dt * motionScale;

          const progress = pt.life / pt.maxLife;
          const alpha =
            pt.kind === 'drip'
              ? (1 - progress * 0.5) * (highContrast ? 0.35 : 0.72)
              : Math.sin(progress * Math.PI) * (highContrast ? 0.5 : 0.88);
          const pxPos = Math.round(toX(pt.u));
          const pyPos = Math.round(toY(pt.v));

          ctx.save();
          ctx.globalAlpha = Math.max(0, alpha);
          if (pt.kind === 'smoke') {
            const size = Math.max(2, Math.round((0.004 + progress * 0.007) * drawH));
            ctx.fillStyle = progress < 0.4 ? '#e2e8f0' : '#94a3b8';
            ctx.fillRect(pxPos - Math.floor(size / 2), pyPos - Math.floor(size / 2), size, size);
          } else if (pt.kind === 'steam') {
            const size = Math.max(2, Math.round(0.0038 * drawH));
            ctx.fillStyle = '#fef3c7';
            ctx.fillRect(pxPos, pyPos, size, size);
          } else {
            ctx.fillStyle = '#7dd3fc';
            ctx.fillRect(pxPos, pyPos, 2, 4);
          }
          ctx.restore();
        }
      }

      // === LAYER E: CRISP PIXEL ATMOSPHERE (NEON BLOOMS, MIST, RAIN & SPLASHES) ===
      bctx.clearRect(0, 0, pw, ph);

      if (!highContrast) {
        for (const node of neonNodes) {
          const pulse = 0.55 + 0.45 * Math.sin(t * node.speed + node.phase);
          const nx = Math.round(pw * node.xRatio);
          const ny = Math.round(ph * node.yRatio);
          const grad = bctx.createRadialGradient(nx, ny, 1, nx, ny, node.radius);
          grad.addColorStop(0, node.color);
          grad.addColorStop(1, 'rgba(0,0,0,0)');
          bctx.globalAlpha = pulse;
          bctx.fillStyle = grad;
          bctx.fillRect(nx - node.radius, ny - node.radius, node.radius * 2, node.radius * 2);
        }
        bctx.globalAlpha = 1;

        for (const mist of mistBands) {
          mist.x += mist.speed * dt * motionScale;
          if (mist.speed > 0 && mist.x > pw + 80) mist.x = -mist.width;
          if (mist.speed < 0 && mist.x < -mist.width - 80) mist.x = pw + 60;

          const mx = Math.round(mist.x);
          const my = Math.round(ph * mist.yRatio);
          bctx.fillStyle = mist.color;
          bctx.fillRect(mx, my, mist.width, mist.height);
          bctx.fillRect(mx + 14, my - 4, Math.max(12, mist.width - 28), 4);
          bctx.fillRect(mx + 14, my + mist.height, Math.max(12, mist.width - 28), 4);
        }
      }

      const groundY = Math.floor(ph * 0.85);
      for (const drop of raindrops) {
        drop.x -= drop.speed * 0.16 * dt * motionScale;
        drop.y += drop.speed * dt * motionScale;

        if (drop.y > ph) {
          drop.y = -drop.length;
          drop.x = Math.random() * (pw + 60);
        }
        if (drop.x < -16) {
          drop.x = pw + 10;
        }

        const dx = Math.round(drop.x);
        const dy = Math.round(drop.y);
        bctx.fillStyle = drop.color;
        bctx.globalAlpha = highContrast ? drop.alpha * 0.42 : drop.alpha;

        for (let s = 0; s < drop.length; s++) {
          bctx.fillRect(dx - Math.floor(s * 0.22), dy + s, 1, 1);
        }

        if (dy >= groundY - 3 && dy <= groundY + 5 && !highContrast) {
          bctx.fillRect(dx - 2, groundY, 1, 1);
          bctx.fillRect(dx + 2, groundY, 1, 1);
        }
      }
      bctx.globalAlpha = 1;

      ctx.drawImage(buffer, 0, 0, pw, ph, 0, 0, screenW, screenH);

      if (!document.hidden) animationId = requestAnimationFrame(draw);
    };

    // Hemat baterai/CPU: berhenti menggambar saat tab tersembunyi.
    const onVisibility = () => {
      cancelAnimationFrame(animationId);
      if (!document.hidden) {
        lastTime = performance.now();
        animationId = requestAnimationFrame(draw);
      }
    };
    document.addEventListener('visibilitychange', onVisibility);

    animationId = requestAnimationFrame(draw);

    return () => {
      cancelAnimationFrame(animationId);
      document.removeEventListener('visibilitychange', onVisibility);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, [highContrast]);

  return (
    <div
      className="fixed inset-0 z-0 overflow-hidden bg-[#06070d] pointer-events-none"
      aria-hidden="true"
    >
      {/* Unified real-time handcrafted pixel-art backdrop & living city sprites */}
      <canvas ref={canvasRef} className="pixelated absolute inset-0 block h-full w-full" />

      {/* Balanced readability scrim keeping the living pixel city clearly visible */}
      <div
        className={`absolute inset-0 transition-opacity duration-300 ${
          highContrast
            ? 'bg-gradient-to-b from-[#06070d]/82 via-[#06070d]/72 to-[#06070d]/88'
            : 'bg-gradient-to-b from-[#06070d]/32 via-[#06070d]/20 to-[#06070d]/48'
        }`}
      />
    </div>
  );
}
