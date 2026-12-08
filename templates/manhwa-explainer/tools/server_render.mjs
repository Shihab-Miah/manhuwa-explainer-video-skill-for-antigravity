import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import http from 'node:http';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.env.PORT || 18771);
const FRAMES_DIR = path.join(ROOT, 'review', 'frames_raw');
const MIME = {
  '.html': 'text/html', '.js': 'text/javascript', '.mjs': 'text/javascript', '.json': 'application/json',
  '.otf': 'font/otf', '.ttf': 'font/ttf', '.wav': 'audio/wav', '.mp3': 'audio/mpeg',
  '.png': 'image/png', '.jpg': 'image/jpeg',
};

const cmd = process.argv[2] || 'serve';

if (cmd === 'serve') {
  fs.mkdirSync(FRAMES_DIR, { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'data'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'review'), { recursive: true });
  fs.mkdirSync(path.join(ROOT, 'renders'), { recursive: true });
  const doneFlag = path.join(ROOT, 'review', 'frames_done.flag');
  const statusFile = path.join(ROOT, 'data', 'render_status.json');
  fs.rmSync(doneFlag, { force: true });

  const srv = http.createServer((req, res) => {
    const urlPath = decodeURIComponent(req.url.split('?')[0]);
    if (req.method === 'GET' && urlPath === '/api/progress') {
      const txt = fs.existsSync(statusFile) ? fs.readFileSync(statusFile, 'utf8') : '{"done":false,"current":0}';
      res.writeHead(200, { 'Content-Type': 'application/json', 'Cache-Control': 'no-store' });
      res.end(txt);
      return;
    }
    if (req.method === 'POST' && urlPath === '/api/progress') {
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        const raw = Buffer.concat(chunks).toString('utf8');
        await fs.promises.writeFile(statusFile, raw);
        try {
          const st = JSON.parse(raw);
          if (st.done) await fs.promises.writeFile(doneFlag, String(Date.now()));
        } catch {}
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      });
      return;
    }
    if (req.method === 'POST' && urlPath === '/api/cues') {
      let body = '';
      req.on('data', (c) => (body += c));
      req.on('end', async () => {
        await fs.promises.writeFile(path.join(ROOT, 'data/cues.json'), body);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      });
      return;
    }
    if (req.method === 'POST' && (urlPath.startsWith('/api/frame/') || urlPath.startsWith('/api/sheetframe/'))) {
      const isSheet = urlPath.startsWith('/api/sheetframe/');
      const idx = urlPath.slice(isSheet ? '/api/sheetframe/'.length : '/api/frame/'.length).replace(/[^0-9]/g, '');
      const dir = isSheet ? path.join(ROOT, 'review', 'sheet_raw') : FRAMES_DIR;
      fs.mkdirSync(dir, { recursive: true });
      const chunks = [];
      req.on('data', (c) => chunks.push(c));
      req.on('end', async () => {
        const raw = Buffer.concat(chunks);
        const isBinaryJpg = (req.headers['content-type'] || '').includes('image/jpeg')
          || (raw.length >= 2 && raw[0] === 0xff && raw[1] === 0xd8);
        const buf = isBinaryJpg ? raw : Buffer.from(raw.toString('utf8').slice(raw.toString('utf8').indexOf(',') + 1), 'base64');
        const file = isSheet ? `s${String(idx).padStart(4, '0')}.jpg` : `f${String(idx).padStart(5, '0')}.jpg`;
        await fs.promises.writeFile(path.join(dir, file), buf);
        res.writeHead(200, { 'Content-Type': 'application/json' });
        res.end('{"ok":true}');
      });
      return;
    }
    const f = path.join(ROOT, urlPath === '/' ? 'index.html' : urlPath);
    if (!f.startsWith(ROOT) || !fs.existsSync(f) || fs.statSync(f).isDirectory()) {
      res.writeHead(404); res.end('Not found'); return;
    }
    res.writeHead(200, { 'Content-Type': MIME[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    fs.createReadStream(f).pipe(res);
  });

  srv.listen(PORT, '127.0.0.1', () => console.log(`SERVER_READY http://127.0.0.1:${PORT}`));
} else if (cmd === 'sheet') {
  const sheetDir = path.join(ROOT, 'review', 'sheet_raw');
  const out = path.join(ROOT, 'review', 'all.jpg');
  const files = fs.readdirSync(sheetDir).filter((f) => f.endsWith('.jpg')).sort();
  const cols = +(process.argv[3] || 10);
  const rows = Math.ceil(files.length / cols);
  const r = spawnSync('ffmpeg', [
    '-v', 'error', '-y', '-framerate', '1',
    '-i', path.join(sheetDir, 's%04d.jpg'),
    '-vf', `scale=216:384,tile=${cols}x${rows}:padding=4:color=black`,
    '-frames:v', '1', '-q:v', '3', out,
  ], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
  console.log(`SHEET_OK ${out} (${files.length} frames)`);
} else if (cmd === 'encode') {
  const outName = process.argv[3] || 'DungeonOdyssey_Ep1_Ch1_V1.0.0.mp4';
  const out = path.join(ROOT, 'renders', outName);
  const mix = path.join(ROOT, 'data', 'mix.wav');
  const hasMix = fs.existsSync(mix);
  const r = spawnSync('ffmpeg', [
    '-v', 'error', '-y',
    '-framerate', '30',
    '-i', path.join(FRAMES_DIR, 'f%05d.jpg'),
    ...(hasMix ? ['-i', mix] : ['-f', 'lavfi', '-i', 'anullsrc=r=48000:cl=stereo']),
    '-map', '0:v', '-map', '1:a',
    '-vf', 'scale=in_range=full:out_range=limited,format=yuv420p',
    '-c:v', 'libx264', '-profile:v', 'main', '-level', '4.0', '-preset', 'veryfast', '-crf', '18',
    '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
    '-c:a', 'aac', '-b:a', '192k', '-shortest', '-movflags', '+faststart',
    out,
  ], { encoding: 'utf8' });
  if (r.status) throw new Error(r.stderr);
  const sz = (fs.statSync(out).size / (1024 * 1024)).toFixed(2);
  console.log(`VIDEO_OK ${out} (${sz} MB)`);
}
