// Dark Manhwa Anti-Blur Compositor Primitives & VFX Helpers
export const W = 1080, H = 1920, FPS = 30;
export let ctx = null;
export function setCtx(c) { ctx = c; }

export const C = {
  obsidian: '#05060A',
  ink: '#07080D',
  white: '#FFFFFF',
  gold: '#FFD43B',
  amber: '#FFB830',
  redBright: '#FF3344',
  crimson: '#9E1220',
  cyan: '#4FD1E8',
};

export const TAU = Math.PI * 2;
export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const seg = (t, a, b) => clamp((t - a) / ((b - a) || 1e-6));
export const eo = (t) => 1 - Math.pow(1 - t, 3);
export const eio = (t) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const eob = (t) => { const c1 = 1.70158, c3 = c1 + 1; return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2); };
export const rnd = (i) => { const x = Math.sin(i * 127.1 + 311.7) * 43758.5453; return x - Math.floor(x); };

export function rr(x, y, w, h, r) { ctx.beginPath(); ctx.roundRect(x, y, w, h, r); }
export function glow(x, y, r, color, alpha = 0.5) {
  ctx.save();
  const g = ctx.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, color);
  g.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.globalAlpha = alpha;
  ctx.fillStyle = g;
  ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  ctx.restore();
}
export function pill(text, x, y, size = 32, bg = '#10121C', fg = C.amber, border = C.amber, sc = 1) {
  if (sc <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(sc, sc);
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '2.5px';
  const w = ctx.measureText(text).width + size * 1.4, h = size * 1.65;
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = bg; ctx.fill();
  if (border) { ctx.lineWidth = 4; ctx.strokeStyle = border; ctx.stroke(); }
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle'; ctx.fillText(text, 0, size * 0.04);
  ctx.letterSpacing = '0px'; ctx.restore();
}

// Anti-Blur Smart Plate Renderer:
// - Tall strips (ir <= 0.78): sharp full-bleed cover-fit with low capped zoom (<= 1.08x).
// - Wide/short subpanels (ir > 0.78): rendered at razor-sharp 1:1 ink clarity inside a floating framed
//   manga viewport over an atmospheric dark blurred ambient backdrop (ZERO 4x stretching blur!).
export function drawPlate(img, t = 0, {
  zoom = 1.05, panX = 0, panY = 0, emberCol = C.amber, dustCount = 24,
  vignette = 0.72, forceFull = false, frameColor = null,
} = {}) {
  const ir = img.width / img.height, vr = W / H;

  if (!forceFull && ir > 0.78) {
    // 1. Atmospheric blurred dark backdrop (cached once per plate for 5x faster frame capture!)
    if (!img._amb) {
      let bw = W, bh = H;
      if (ir > vr) { bh = H; bw = H * ir; } else { bw = W; bh = W / ir; }
      const oc = document.createElement('canvas');
      oc.width = W; oc.height = H;
      const octx = oc.getContext('2d');
      octx.filter = 'blur(36px) brightness(0.28) saturate(1.25)';
      octx.translate(W / 2, H / 2);
      octx.scale(1.12, 1.12);
      octx.drawImage(img, -bw / 2, -bh / 2, bw, bh);
      img._amb = oc;
    }
    ctx.drawImage(img._amb, 0, 0);

    // 2. Crisp 1:1 foreground manhwa frame (strictly <= 1.06x zoom, safely above captions!)
    const safeZoom = clamp(zoom, 0.92, 1.06);
    const padX = 28;
    const fw = W - padX * 2;
    const fh = Math.min(1060, fw / ir);
    const actualW = fh * ir;
    const cy = 775;

    ctx.save();
    ctx.translate(W / 2 + panX * 0.5, cy + panY * 0.35);

    // Subtle dark drop shadow behind frame
    ctx.fillStyle = 'rgba(0,0,0,0.72)';
    rr(-actualW / 2 - 10, -fh / 2 + 16, actualW + 20, fh + 16, 22);
    ctx.fill();

    // Clipped crisp frame interior
    rr(-actualW / 2, -fh / 2, actualW, fh, 18);
    ctx.save();
    ctx.clip();
    ctx.scale(safeZoom, safeZoom);
    ctx.drawImage(img, -actualW / 2, -fh / 2, actualW, fh);
    ctx.restore();

    // Crisp rim outline
    rr(-actualW / 2, -fh / 2, actualW, fh, 18);
    ctx.lineWidth = 5;
    ctx.strokeStyle = frameColor || emberCol || '#2D3448';
    ctx.globalAlpha = 0.82;
    ctx.stroke();
    ctx.restore();
  } else {
    // Tall vertical plate: cover-fit with strict capped zoom so lines never degrade
    const safeZoom = clamp(zoom, 0.42, 1.08);
    let dw = W, dh = H;
    if (ir > vr) { dh = H; dw = H * ir; } else { dw = W; dh = W / ir; }
    ctx.save();
    ctx.translate(W / 2 + panX, H / 2 + panY);
    ctx.scale(safeZoom, safeZoom);
    ctx.drawImage(img, -dw / 2, -dh / 2, dw, dh);
    ctx.restore();
  }

  if (vignette > 0.01) {
    const topG = ctx.createLinearGradient(0, 0, 0, 380);
    topG.addColorStop(0, `rgba(5,6,10,${vignette})`);
    topG.addColorStop(1, 'rgba(5,6,10,0)');
    ctx.fillStyle = topG; ctx.fillRect(-100, -100, W + 200, 480);

    const botG = ctx.createLinearGradient(0, 1280, 0, H);
    botG.addColorStop(0, 'rgba(5,6,10,0)');
    botG.addColorStop(0.55, `rgba(5,6,10,${vignette * 0.92})`);
    botG.addColorStop(1, 'rgba(5,6,10,0.96)');
    ctx.fillStyle = botG; ctx.fillRect(-100, 1280, W + 200, 760);
  }

  for (let i = 0; i < dustCount; i++) {
    const px = ((rnd(i * 3) * 1200 + t * (28 + rnd(i) * 40)) % 1160) - 40;
    const py = ((rnd(i * 7) * 1950 - t * (55 + rnd(i * 2) * 80)) % 1950 + 1950) % 1950;
    const r = 2 + rnd(i * 5) * 4.2;
    ctx.save();
    ctx.globalAlpha = 0.42 + 0.38 * Math.sin(t * 5 + i);
    ctx.fillStyle = i % 3 === 0 ? C.white : emberCol;
    ctx.beginPath(); ctx.arc(px, py, r, 0, TAU); ctx.fill();
    ctx.restore();
  }
}

export function drawSpeedLines(t = 0, intensity = 0.35, col = C.white) {
  if (intensity <= 0.01) return;
  ctx.save();
  ctx.translate(W / 2, H * 0.42);
  ctx.globalAlpha = intensity;
  ctx.strokeStyle = col;
  for (let i = 0; i < 36; i++) {
    const a = (i / 36) * TAU + Math.sin(t * 30 + i) * 0.03;
    const r0 = 360 + rnd(i * 11 + Math.floor(t * 24)) * 220;
    const r1 = 980;
    ctx.lineWidth = 2 + rnd(i * 13) * 5;
    ctx.beginPath();
    ctx.moveTo(Math.cos(a) * r0, Math.sin(a) * r0);
    ctx.lineTo(Math.cos(a) * r1, Math.sin(a) * r1);
    ctx.stroke();
  }
  ctx.restore();
}
