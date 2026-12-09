// Solo Farming In The Tower — captions.js
// Multi-color English captions synced to Hindi narration clauses.
// Supports *gold ~cyan ^red prefix styling on words.

import { W, H } from './lib.js';

const CAP = { y: 1545, size: 120, maxW: 930, x: W / 2 };

// Parse inline style prefixes: *gold ~cyan ^red
function parseWord(token) {
  let style = 'white';
  let word = token;
  if (token.startsWith('*')) { style = 'gold'; word = token.slice(1); }
  else if (token.startsWith('~')) { style = 'cyan'; word = token.slice(1); }
  else if (token.startsWith('^')) { style = 'redBright'; word = token.slice(1); }
  return { word, style };
}

function buildCaptions(script) {
  // script.lines: [{text, caps}]
  // Returns array of {text, caps, words: [{word, style}], start, end}
  // Timing filled later from words.json clause sync.
  const captions = [];
  for (const line of script.lines) {
    const toks = line.caps.split(/\s+/).filter(Boolean);
    captions.push({
      text: line.text,
      caps: line.caps,
      words: toks.map(parseWord),
      start: 0, end: 0
    });
  }
  return captions;
}

function drawCaption(ctx, t, captions, opacity = 1) {
  // Find active caption line by time
  let active = null;
  for (const c of captions) {
    if (t >= c.start && t <= c.end) { active = c; break; }
  }
  if (!active) return;

  const scale = Math.min(1, W / 1080);
  const font = `bold ${CAP.size * scale}px Inter-Black`;
  ctx.font = font;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  const lineY = CAP.y * scale;
  const maxW = CAP.maxW * scale;

  // Build wrapped words with styles
  const words = active.words;
  const lines = [];
  let cur = [];
  let curW = 0;
  const spaceW = ctx.measureText(' ').width;

  for (const w of words) {
    const ww = ctx.measureText(w.word).width;
    if (curW + ww > maxW && cur.length > 0) {
      lines.push(cur);
      cur = [w];
      curW = ww + spaceW;
    } else {
      cur.push(w);
      curW += ww + spaceW;
    }
  }
  if (cur.length > 0) lines.push(cur);

  const lineH = CAP.size * scale * 1.15;
  const totalH = lines.length * lineH;
  let y = lineY - totalH / 2;

  for (const line of lines) {
    let x = W / 2 - (ctx.measureText(line.map(w => w.word).join(' ')).width) / 2;
    for (const w of line) {
      const styleColor = styleToColor(w.style);
      // glow
      ctx.save();
      ctx.shadowColor = styleColor;
      ctx.shadowBlur = 14 * scale;
      ctx.fillStyle = styleColor;
      ctx.fillText(w.word, x, y + lineH / 2 - 4);
      ctx.restore();
      x += ctx.measureText(w.word).width + spaceW;
    }
    y += lineH;
  }
}

function styleToColor(style) {
  switch (style) {
    case 'gold': return '#FFB830';
    case 'cyan': return '#4FCEE8';
    case 'redBright': return '#FF4D4D';
    default: return '#FFFFFF';
  }
}

export { CAP, parseWord, buildCaptions, drawCaption, styleToColor };
