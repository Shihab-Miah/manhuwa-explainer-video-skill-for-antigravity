import { ctx, C, lerp, seg, eob } from './lib.js';
import { T, lineWords } from './timing.js';

export const CAP = { y: 1545, size: 120, maxW: 930 };
let caps = [];

function autoChunks(text) {
  const ws = text.toUpperCase().split(/\s+/).filter(Boolean), out = [];
  for (let i = 0; i < ws.length;) {
    const n = ws.length - i === 4 ? 2 : Math.min(3, ws.length - i);
    out.push(ws.slice(i, i + n)); i += n;
  }
  return out.map((c) => {
    const k = c.reduce((b, w, j) => (w.replace(/[^A-Z]/g, '').length > c[b].replace(/[^A-Z]/g, '').length ? j : b), 0);
    return c.map((w, j) => (j === k ? '*' + w : w)).join(' ');
  });
}

export function buildCaptions(script) {
  caps = [];
  script.lines.forEach((ln, i) => {
    const chunks = (ln.caps ? ln.caps.split('|') : autoChunks(ln.text)).map((s) => s.trim()).filter(Boolean);
    const ws = lineWords(i); if (!ws.length) return;
    const counts = chunks.map((c) => c.split(/\s+/).length), N = counts.reduce((a, b) => a + b, 0);
    const nm = (w) => String(w).toLowerCase().replace(/[^a-z0-9']+/g, '');
    const isDevanagari = ws.some((w) => /[\u0900-\u097F]/.test(w.w));
    const clauseStarts = [0];
    if (isDevanagari) {
      for (let k = 0; k < ws.length - 1; k++) {
        if (/[,!?;।]$/.test(String(ws[k].w).trim())) clauseStarts.push(k + 1);
      }
    }

    let acc = 0, from = 0;
    chunks.forEach((c, j) => {
      let sTime;
      if (isDevanagari) {
        if (Array.isArray(ln.capAt) && typeof ln.capAt[j] === 'number') {
          sTime = ln.capAt[j];
        } else if (clauseStarts.length === chunks.length) {
          sTime = ws[clauseStarts[j]].s;
        } else {
          const wIdx = j === 0 ? 0 : Math.min(ws.length - 1, Math.round(acc * ws.length / Math.max(1, N)));
          sTime = ws[wIdx].s;
        }
      } else {
        const first = nm(c.split(/\s+/)[0]);
        let idx = j === 0 ? 0 : ws.findIndex((w, k) => k > from && first && (nm(w.w) === first || (first.length > 2 && nm(w.w).startsWith(first))));
        if (idx < 0) idx = Math.max(from + (j ? 1 : 0), Math.min(ws.length - 1, Math.round(acc * ws.length / N)));
        from = idx;
        sTime = ws[idx].s;
      }
      acc += counts[j];
      caps.push({
        line: i,
        s: sTime - 0.05,
        words: c.split(/\s+/).map((w) => {
          const m = w.match(/^([*~^])(.*)$/);
          return { txt: m ? m[2] : w, col: m ? (m[1] === '~' ? C.cyan : m[1] === '^' ? C.redBright : C.gold) : C.white };
        }),
      });
    });
  });
  caps.forEach((c, k) => {
    const next = caps[k + 1], lineEnd = T.lines[c.line].end;
    c.e = next ? (next.s - lineEnd > 0.7 && next.line !== c.line ? lineEnd + 0.35 : next.s) : T.dur;
  });
  return caps;
}
export const captionList = () => caps;

export function drawCaption(t) {
  const c = caps.find((c) => t >= c.s && t < c.e); if (!c) return;
  const lt = t - c.s, size = CAP.size;
  ctx.font = `900 ${size}px Inter`; ctx.letterSpacing = '-2px';
  const sp = size * 0.25;
  c.words.forEach((w) => (w.w = ctx.measureText(w.txt).width));
  const width = (ws) => ws.reduce((a, w) => a + w.w, 0) + sp * (ws.length - 1);
  let lines = [c.words];
  if (width(c.words) > CAP.maxW && c.words.length > 1) {
    let best = null;
    for (let i = 1; i < c.words.length; i++) {
      const a = c.words.slice(0, i), b = c.words.slice(i), m = Math.max(width(a), width(b));
      if (!best || m < best.m) best = { m, l: [a, b] };
    }
    lines = best.l;
  }
  const fit = Math.min(1, CAP.maxW / Math.max(...lines.map(width)));
  const sc = (lt < 0.18 ? lerp(0.72, 1, eob(seg(lt, 0, 0.18))) : 1) * fit;
  ctx.save(); ctx.translate(540, CAP.y); ctx.scale(sc, sc);
  ctx.textBaseline = 'middle'; ctx.textAlign = 'left'; ctx.lineJoin = 'round';
  const lh = size * 1.05, y0 = -(lines.length - 1) * lh / 2;
  lines.forEach((ln, li) => {
    let x = -width(ln) / 2; const y = y0 + li * lh;
    for (const w of ln) {
      ctx.lineWidth = 28; ctx.strokeStyle = C.ink;
      ctx.strokeText(w.txt, x, y + 10); ctx.strokeText(w.txt, x, y);
      ctx.fillStyle = w.col || C.white; ctx.fillText(w.txt, x, y);
      x += w.w + sp;
    }
  });
  ctx.letterSpacing = '0px'; ctx.restore();
}
