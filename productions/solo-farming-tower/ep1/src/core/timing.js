// Solo Farming In The Tower — timing.js
// Word/line timing from words.json + line boundaries.

let T = 0;          // current time (s)
const words = [];   // {w, start, end, line}
const lineWords = []; // per-line word index ranges

function loadTiming(wordsJson) {
  words.length = 0;
  lineWords.length = 0;
  let curLine = -1;
  for (const w of wordsJson) {
    words.push({ w: w.w, start: w.start, end: w.end, line: w.line });
    if (w.line !== curLine) {
      curLine = w.line;
      lineWords.push({ start: words.length - 1, end: words.length - 1 });
    } else {
      lineWords[lineWords.length - 1].end = words.length - 1;
    }
  }
}

// Time at start of line i
function L(i) {
  if (i < 0 || i >= lineWords.length) return T;
  return words[lineWords[i].start].start;
}

// Time at end of line i
function Le(i) {
  if (i < 0 || i >= lineWords.length) return T;
  return words[lineWords[i].end].end;
}

// Words active at time t for line i
function Wd(t, i) {
  if (i < 0 || i >= lineWords.length) return [];
  const s = lineWords[i].start, e = lineWords[i].end;
  const out = [];
  for (let k = s; k <= e; k++) {
    if (words[k].start <= t && t <= words[k].end) out.push(words[k]);
  }
  return out;
}

// All words of line i
function lineWordsIdx(i) {
  if (i < 0 || i >= lineWords.length) return [];
  const s = lineWords[i].start, e = lineWords[i].end;
  return words.slice(s, e + 1);
}

export { T, L, Le, Wd, lineWordsIdx, loadTiming, words, lineWords };
