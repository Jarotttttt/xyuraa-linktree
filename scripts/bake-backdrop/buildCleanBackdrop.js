"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.buildCleanBackdrop = buildCleanBackdrop;
function buildCleanBackdrop(img) {
    const w = img.naturalWidth;
    const h = img.naturalHeight;
    const off = document.createElement('canvas');
    off.width = w;
    off.height = h;
    const octx = off.getContext('2d');
    if (!octx)
        return off;
    octx.imageSmoothingEnabled = false;
    octx.drawImage(img, 0, 0, w, h);
    const imgData = octx.getImageData(0, 0, w, h);
    const src = new Uint8ClampedArray(imgData.data);
    const dst = imgData.data;
    const samplePixel = (x, y) => {
        const cx = Math.max(0, Math.min(w - 1, Math.round(x)));
        const cy = Math.max(0, Math.min(h - 1, Math.round(y)));
        const idx = (cy * w + cx) * 4;
        return [src[idx], src[idx + 1], src[idx + 2]];
    };
    // Smooth feathered directional inpaint along an ellipse (for vertical figures / compact cars)
    const inpaintEllipseAlongAxis = (cu, cv, ru, rv, axisDx, axisDy) => {
        const cx = cu * w;
        const cy = cv * h;
        const rx = ru * w;
        const ry = rv * h;
        const minX = Math.max(0, Math.floor(cx - rx));
        const maxX = Math.min(w - 1, Math.ceil(cx + rx));
        const minY = Math.max(0, Math.floor(cy - ry));
        const maxY = Math.min(h - 1, Math.ceil(cy + ry));
        const len = Math.hypot(axisDx, axisDy) || 1;
        const ux = axisDx / len;
        const uy = axisDy / len;
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                const nx = (x - cx) / rx;
                const ny = (y - cy) / ry;
                const dist = Math.hypot(nx, ny);
                if (dist >= 1)
                    continue;
                const step = Math.max(rx, ry) * 1.15;
                const [r1, g1, b1] = samplePixel(x - ux * step, y - uy * step);
                const [r2, g2, b2] = samplePixel(x + ux * step, y + uy * step);
                const proj = nx * ux + ny * uy;
                const mix = Math.max(0, Math.min(1, (proj + 1) * 0.5));
                const bayer = ((x & 1) ^ (y & 1)) === 0 ? 2 : -2;
                const targetR = r1 + (r2 - r1) * mix + bayer;
                const targetG = g1 + (g2 - g1) * mix + bayer;
                const targetB = b1 + (b2 - b1) * mix + bayer;
                const feather = dist > 0.72 ? 1 - (dist - 0.72) / 0.28 : 1;
                const idx = (y * w + x) * 4;
                dst[idx] = Math.max(0, Math.min(255, Math.round(dst[idx] * (1 - feather) + targetR * feather)));
                dst[idx + 1] = Math.max(0, Math.min(255, Math.round(dst[idx + 1] * (1 - feather) + targetG * feather)));
                dst[idx + 2] = Math.max(0, Math.min(255, Math.round(dst[idx + 2] * (1 - feather) + targetB * feather)));
            }
        }
    };
    // Tilted capsule inpainting along track centerline (completely erases diagonal static trains!)
    const inpaintCapsuleAlongTrack = (u0, v0, u1, v1, radiusPx) => {
        const x0 = u0 * w;
        const y0 = v0 * h;
        const x1 = u1 * w;
        const y1 = v1 * h;
        const dx = x1 - x0;
        const dy = y1 - y0;
        const lenSq = dx * dx + dy * dy || 1;
        const len = Math.sqrt(lenSq);
        const ux = dx / len;
        const uy = dy / len;
        const minX = Math.max(0, Math.floor(Math.min(x0, x1) - radiusPx));
        const maxX = Math.min(w - 1, Math.ceil(Math.max(x0, x1) + radiusPx));
        const minY = Math.max(0, Math.floor(Math.min(y0, y1) - radiusPx));
        const maxY = Math.min(h - 1, Math.ceil(Math.max(y0, y1) + radiusPx));
        for (let y = minY; y <= maxY; y++) {
            for (let x = minX; x <= maxX; x++) {
                const tProj = Math.max(0, Math.min(1, ((x - x0) * dx + (y - y0) * dy) / lenSq));
                const px = x0 + tProj * dx;
                const py = y0 + tProj * dy;
                const dist = Math.hypot(x - px, y - py);
                if (dist >= radiusPx)
                    continue;
                // Sample clean track ahead & behind the static train ends
                const [r1, g1, b1] = samplePixel(x0 - ux * 16 + (x - px) * 0.7, y0 - uy * 16 + (y - py) * 0.7);
                const [r2, g2, b2] = samplePixel(x1 + ux * 18 + (x - px) * 0.7, y1 + uy * 18 + (y - py) * 0.7);
                const bayer = ((x & 1) ^ (y & 1)) === 0 ? 2 : -2;
                const targetR = r1 + (r2 - r1) * tProj + bayer;
                const targetG = g1 + (g2 - g1) * tProj + bayer;
                const targetB = b1 + (b2 - b1) * tProj + bayer;
                const normDist = dist / radiusPx;
                const feather = normDist > 0.7 ? 1 - (normDist - 0.7) / 0.3 : 1;
                const idx = (y * w + x) * 4;
                dst[idx] = Math.max(0, Math.min(255, Math.round(dst[idx] * (1 - feather) + targetR * feather)));
                dst[idx + 1] = Math.max(0, Math.min(255, Math.round(dst[idx + 1] * (1 - feather) + targetG * feather)));
                dst[idx + 2] = Math.max(0, Math.min(255, Math.round(dst[idx + 2] * (1 - feather) + targetB * feather)));
            }
        }
    };
    // 1. Clean static horizontal monorail train by extending each skyscraper column vertically
    {
        const xStart = Math.round(0.542 * w);
        const xEnd = Math.round(0.720 * w);
        const yTop = Math.round(0.411 * h);
        const yBottom = Math.round(0.433 * h);
        const refTop = Math.round(0.398 * h);
        for (let x = xStart; x <= xEnd; x++) {
            for (let y = yTop; y <= yBottom; y++) {
                const refY = refTop + ((y - yTop) % 10);
                const [r, g, b] = samplePixel(x, refY);
                const idx = (y * w + x) * 4;
                dst[idx] = r;
                dst[idx + 1] = g;
                dst[idx + 2] = b;
            }
        }
    }
    // 2. Clean 100% of static right-diagonal monorail train (from rear to nose) + left static bridge shuttle
    inpaintCapsuleAlongTrack(0.724, 0.620, 0.828, 0.774, 24);
    inpaintCapsuleAlongTrack(0.156, 0.580, 0.205, 0.554, 16);
    // 3. Clean frozen static vehicles on central highway along perspective lane slopes
    inpaintEllipseAlongAxis(0.606, 0.848, 0.025, 0.022, 0.04, 0.44);
    inpaintEllipseAlongAxis(0.684, 0.866, 0.029, 0.023, 0.11, 0.44);
    inpaintEllipseAlongAxis(0.579, 0.694, 0.013, 0.020, 0.04, 0.44);
    inpaintEllipseAlongAxis(0.600, 0.715, 0.013, 0.020, 0.05, 0.44);
    inpaintEllipseAlongAxis(0.660, 0.744, 0.016, 0.021, 0.09, 0.44);
    inpaintEllipseAlongAxis(0.635, 0.966, 0.020, 0.036, 0.05, 0.44);
    inpaintEllipseAlongAxis(0.680, 0.924, 0.020, 0.032, 0.11, 0.44);
    inpaintEllipseAlongAxis(0.724, 0.935, 0.022, 0.030, 0.13, 0.44);
    inpaintEllipseAlongAxis(0.498, 0.854, 0.028, 0.020, 0.25, 0.01);
    // 4. Clean frozen static people on the terrace & bottom-left street horizontally along terrace slope
    inpaintEllipseAlongAxis(0.058, 0.958, 0.022, 0.042, 1.0, -0.05);
    inpaintEllipseAlongAxis(0.114, 0.868, 0.015, 0.038, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.156, 0.835, 0.032, 0.068, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.184, 0.790, 0.016, 0.036, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.252, 0.875, 0.015, 0.036, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.272, 0.785, 0.014, 0.032, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.306, 0.840, 0.024, 0.072, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.340, 0.788, 0.014, 0.034, 1.0, -0.14);
    inpaintEllipseAlongAxis(0.220, 0.955, 0.015, 0.038, 1.0, -0.05);
    inpaintEllipseAlongAxis(0.268, 0.960, 0.024, 0.040, 1.0, -0.05);
    octx.putImageData(imgData, 0, 0);
    return off;
}
