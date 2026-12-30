#!/usr/bin/env node
/**
 * BroLoop Ink Studio — Multi-worker deterministic 2D Canvas renderer & encoder.
 *
 * Examples:
 *   node engine/render.mjs --project ./my-ep --preview --safe-zones
 *   node engine/render.mjs --project ./my-ep --workers 8 --encode
 *   node engine/render.mjs --project ./my-ep --range 0-299
 */
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { spawn, execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const REPO_ROOT = path.resolve(__dirname, '..');

function argVal(name, fallback = null) {
  const i = process.argv.indexOf(name);
  return i >= 0 && process.argv[i + 1] ? process.argv[i + 1] : fallback;
}

const projectDir = path.resolve(argVal('--project', process.cwd()));
const isPreview = process.argv.includes('--preview');
const safeZones = process.argv.includes('--safe-zones');
const encodeFlag = process.argv.includes('--encode');
const workers = Math.max(1, Number(argVal('--workers', '1')));
const rangeArg = argVal('--range', null);
const customFramesArg = argVal('--frames', null);
const outName = argVal('--out', 'final.mp4');

const FRAMES_DIR = path.join(projectDir, 'out', 'frames');
const PREVIEW_DIR = path.join(projectDir, 'out', 'preview');
const FINAL_MP4 = path.join(projectDir, 'renders', outName);

const MIME = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.mjs': 'text/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.woff2': 'font/woff2',
  '.png': 'image/png',
  '.jpg': 'image/jpeg',
  '.svg': 'image/svg+xml',
  '.wav': 'audio/wav',
};

function findChromium() {
  if (process.env.CHROME_PATH && fs.existsSync(process.env.CHROME_PATH)) return process.env.CHROME_PATH;
  const cacheBase = path.join(os.homedir(), '.cache', 'ms-playwright');
  if (fs.existsSync(cacheBase)) {
    for (const dir of fs.readdirSync(cacheBase).sort().reverse()) {
      for (const rel of ['chrome-linux64/chrome', 'chrome-headless-shell-linux64/chrome-headless-shell']) {
        const fp = path.join(cacheBase, dir, rel);
        if (fs.existsSync(fp)) return fp;
      }
    }
  }
  for (const fp of ['/usr/bin/google-chrome-stable', '/usr/bin/chromium', '/usr/bin/chromium-browser']) {
    if (fs.existsSync(fp)) return fp;
  }
  return undefined;
}

async function loadPlaywright() {
  for (const spec of [
    'playwright-core',
    'playwright',
    '/home/vikashuvi/Projects/clips/ink-studio/node_modules/playwright-core/index.mjs',
  ]) {
    try {
      return await import(spec);
    } catch {}
  }
  throw new Error('Could not find playwright-core. Run: npm install playwright-core');
}

function encodeFinal() {
  const audioPath = path.join(projectDir, 'audio', 'master.wav');
  if (!fs.existsSync(audioPath)) throw new Error(`Missing audio track: ${audioPath}`);
  fs.mkdirSync(path.dirname(FINAL_MP4), { recursive: true });
  console.log(`Encoding ${FINAL_MP4} (1080x1920 30fps bt709 yuv420p +faststart)...`);
  execFileSync(
    'ffmpeg',
    [
      '-y', '-framerate', '30',
      '-i', path.join(FRAMES_DIR, 'frame-%04d.jpg'),
      '-i', audioPath,
      '-vf', 'scale=in_range=full:out_range=tv,format=yuv420p',
      '-c:v', 'libx264', '-preset', 'medium', '-crf', '18',
      '-color_range', 'tv', '-colorspace', 'bt709', '-color_primaries', 'bt709', '-color_trc', 'bt709',
      '-c:a', 'aac', '-b:a', '192k', '-ar', '48000',
      '-movflags', '+faststart', '-shortest', FINAL_MP4,
    ],
    { stdio: 'inherit' }
  );
  console.log(`DONE: ${FINAL_MP4}`);
}

function runWorkerRange(a, b) {
  return new Promise((resolve, reject) => {
    const child = spawn(
      process.execPath,
      [fileURLToPath(import.meta.url), '--project', projectDir, '--range', `${a}-${b}`, ...(safeZones ? ['--safe-zones'] : [])],
      { stdio: 'inherit' }
    );
    child.on('exit', (code) => (code === 0 ? resolve() : reject(new Error(`Worker ${a}-${b} exited ${code}`))));
  });
}

function startServer() {
  return new Promise((resolve) => {
    const server = http.createServer((req, res) => {
      const urlPath = (req.url || '/').split('?')[0];
      if (urlPath === '/favicon.ico') { res.writeHead(204); res.end(); return; }
      const rel = urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, '');
      // Serve /engine/* directly from repo root so projects stay tiny!
      const fp = rel.startsWith('engine/')
        ? path.join(REPO_ROOT, rel)
        : path.join(projectDir, rel);
      if (!fs.existsSync(fp)) { res.writeHead(404); res.end('Not found'); return; }
      res.writeHead(200, { 'Content-Type': MIME[path.extname(fp)] || 'application/octet-stream' });
      fs.createReadStream(fp).pipe(res);
    });
    server.listen(0, '127.0.0.1', () => resolve({ server, url: `http://127.0.0.1:${server.address().port}/` }));
  });
}

async function main() {
  fs.mkdirSync(isPreview ? PREVIEW_DIR : FRAMES_DIR, { recursive: true });
  const tlPath = path.join(projectDir, 'audio', 'timeline.json');
  const totalFrames = fs.existsSync(tlPath) ? JSON.parse(fs.readFileSync(tlPath, 'utf8')).frames : 1800;

  // Parent fan-out coordinator when --workers > 1
  if (!rangeArg && !customFramesArg && !isPreview && workers > 1) {
    fs.rmSync(FRAMES_DIR, { recursive: true, force: true });
    fs.mkdirSync(FRAMES_DIR, { recursive: true });
    const chunk = Math.ceil(totalFrames / workers);
    const jobs = [];
    for (let w = 0; w < workers; w++) {
      const a = w * chunk;
      const b = Math.min(totalFrames - 1, a + chunk - 1);
      if (a <= b) jobs.push(runWorkerRange(a, b));
    }
    await Promise.all(jobs);
    if (encodeFlag) encodeFinal();
    return;
  }

  const { chromium } = await loadPlaywright();
  const { server, url } = await startServer();
  const browser = await chromium.launch({
    executablePath: findChromium(),
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox', '--disable-dev-shm-usage', '--window-size=1080,1920'],
  });

  try {
    const context = await browser.newContext({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
    const page = await context.newPage();
    page.on('console', (m) => { if (m.type() === 'error') console.error('[browser]', m.text()); });
    page.on('pageerror', (e) => console.error('[pageerror]', e.message));

    await page.goto(url + (safeZones ? '?safeZones=1' : ''), { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__READY === true, { timeout: 30000 });

    const frameList = customFramesArg
      ? customFramesArg.split(',').map(Number)
      : rangeArg
      ? (() => { const [a, b] = rangeArg.split('-').map(Number); return Array.from({ length: b - a + 1 }, (_, i) => a + i); })()
      : isPreview
      ? Array.from({ length: 12 }, (_, i) => Math.min(totalFrames - 1, Math.round((i + 0.5) * (totalFrames / 12))))
      : Array.from({ length: totalFrames }, (_, i) => i);

    const outDir = isPreview ? PREVIEW_DIR : FRAMES_DIR;
    const t0 = Date.now();
    for (let idx = 0; idx < frameList.length; idx++) {
      const f = Math.max(0, Math.min(totalFrames - 1, frameList[idx]));
      const dataUrl = await page.evaluate((fn) => {
        window.renderFrame(fn);
        return document.getElementById('stage').toDataURL('image/jpeg', 0.94);
      }, f);
      const name = isPreview ? `preview-${String(f).padStart(4, '0')}.jpg` : `frame-${String(f).padStart(4, '0')}.jpg`;
      fs.writeFileSync(path.join(outDir, name), Buffer.from(dataUrl.replace(/^data:image\/jpeg;base64,/, ''), 'base64'));
      if (isPreview || idx % 60 === 0 || idx === frameList.length - 1) {
        console.log(`  [${name}] ${idx + 1}/${frameList.length} (${((Date.now() - t0) / 1000).toFixed(1)}s)`);
      }
    }
    if (encodeFlag && !isPreview && !rangeArg && !customFramesArg) encodeFinal();
  } finally {
    await browser.close();
    server.close();
  }
}

main().catch((e) => { console.error(e); process.exit(1); });
