// Solo Farming In The Tower — Canvas 2.5D renderer core (lib.js)
// Mirrors dungeon-odyssey-manhwa-series/ep1/src/core/lib.js with anti-blur framing fixes.
const W = 1080, H = 1920, FPS = 30;

const C = {
  black: '#000000',
  dark: '#111418',
  fog: '#1a1e24',
  gold: '#FFB830',
  cyan: '#4FCEE8',
  red: '#FF4D4D',
  white: '#FFFFFF',
  amber: '#FFB830'
};

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }
function lerp(a, b, t) { return a + (b - a) * t; }

// Easing functions
const eo = t => 1 - Math.pow(1 - t, 3);            // ease-out
const eio = t => t < 0.5 ? 8 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2; // ease-in-out
const eob = t => 1 - Math.pow(1 - t, 4);           // ease-out-back-ish
const seg = (t, points) => {                       // segmented linear easing
  if (points.length === 0) return t;
  const n = points.length - 1;
  const x = clamp(t, 0, 1) * n;
  const i = Math.floor(x);
  const j = Math.min(i + 1, n);
  const f = x - i;
  return lerp(points[i], points[j], f);
};

function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.arcTo(x + w, y, x + w, y + r, r);
  ctx.lineTo(x + w, y + h - r);
  ctx.arcTo(x + w, y + h, x + w - r, y + h, r);
  ctx.lineTo(x + r, y + h);
  ctx.arcTo(x, y + h, x, y + h - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

// Anti-blur framed plate renderer (V2 rule: never cover-stretch short/wide plates)
function drawPlate(ctx, img, t, opts = {}) {
  const {
    zoom = 1.0,
    forceFull = false,
    panX = 0,
    panY = 0,
    captionSafe = true
  } = opts;
  const ir = img.width / img.height;
  const vr = W / H; // 0.5625

  // 1. Atmospheric blurred dark backdrop (cached once per plate via img._amb)
  if (!img._amb && !forceFull) {
    const oc = document.createElement('canvas');
    oc.width = W; oc.height = H;
    const octx = oc.getContext('2d');
    octx.filter = 'blur(36px) brightness(0.26) saturate(1.25)';
    octx.translate(W / 2, H / 2);
    octx.scale(1.14, 1.14);
    // fit image to cover canvas
    let bw = W, bh = H;
    if (ir > vr) { bh = H; bw = H * ir; } else { bw = W; bh = W / ir; }
    octx.drawImage(img, -bw / 2 + panX, -bh / 2 + panY, bw, bh);
    img._amb = oc;
  }
  if (!forceFull) ctx.drawImage(img._amb, 0, 0);

  // 2. Foreground plate
  let drawW, drawH, dx, dy;
  if (forceFull || ir > 0.78) {
    // Tall/native plate: cover-scale with small zoom cap
    const z = clamp(zoom, 0.94, 1.07);
    const s = Math.max(W / img.width, H / img.height) * z;
    drawW = img.width * s; drawH = img.height * s;
    dx = (W - drawW) / 2 + panX * (1 - z) * 200;
    dy = (H - drawH) / 2 + panY * (1 - z) * 200;
    ctx.drawImage(img, dx, dy, drawW, drawH);
  } else {
    // Wide/short plate: crisp 1:1 framed viewport over blurred backdrop
    const z = clamp(zoom, 0.92, 1.06);
    const padX = 28;
    const fw = W - padX * 2;
    const fh = Math.min(1060, fw / ir); // max 1060 tall to stay above captions
    const actualW = fh * ir;
    const cx = W / 2 + panX * 60;
    const cy = captionSafe ? 775 : H / 2;
    drawPlateFrame(ctx, cx, cy, actualW, fh, z);
    ctx.save();
    ctx.translate(cx - actualW * z / 2, cy - fh * z / 2);
    ctx.scale(z, z);
    ctx.drawImage(img, 0, 0, actualW, fh);
    ctx.restore();
  }
}

function drawPlateFrame(ctx, cx, cy, fw, fh, z) {
  const pad = 10;
  const frameW = fw * z + pad * 2;
  const frameH = fh * z + pad * 2;
  ctx.fillStyle = '#0a0c10';
  roundRect(ctx, cx - frameW / 2, cy - frameH / 2, frameW, frameH, 14);
  ctx.fill();
  ctx.strokeStyle = '#2a2e36';
  ctx.lineWidth = 4;
  roundRect(ctx, cx - frameW / 2, cy - frameH / 2, frameW, frameH, 14);
  ctx.stroke();
  // inner glow
  ctx.strokeStyle = 'rgba(79, 206, 232, 0.35)';
  ctx.lineWidth = 2;
  roundRect(ctx, cx - (fw * z) / 2 - 2, cy - (fh * z) / 2 - 2, fw * z + 4, fh * z + 4, 12);
  ctx.stroke();
}

function drawSpeedLines(ctx, t, count = 12, color = 'rgba(79, 206, 232, 0.15)') {
  ctx.save();
  ctx.strokeStyle = color;
  ctx.lineWidth = 2;
  const phase = (t * 600) % W;
  for (let i = 0; i < count; i++) {
    const x = (phase + i * (W / count)) % W;
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x - 60, H);
    ctx.stroke();
  }
  ctx.restore();
}

function pill(ctx, x, y, w, h, r, fill, stroke, lw) {
  roundRect(ctx, x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = lw || 2; ctx.stroke(); }
}

function glow(ctx, x, y, radius, color, intensity = 1) {
  const g = ctx.createRadialGradient(x, y, 0, x, y, radius);
  g.addColorStop(0, color.replace(')', `, ${intensity * 0.8})`).replace('rgb(', 'rgba('));
  g.addColorStop(1, color.replace(')', ', 0)').replace('rgb(', 'rgba('));
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.arc(x, y, radius, 0, Math.PI * 2);
  ctx.fill();
}

export { W, H, FPS, C, clamp, lerp, eo, eio, eob, seg, roundRect, drawPlate, drawPlateFrame, drawSpeedLines, pill, glow };
