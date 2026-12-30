import { PALETTE, clamp, lerp, easeOutBack, makeRng } from './palette.js';
import { drawHatch } from './rig.js';

export function makeGrainPattern(ctx, seed = 4242) {
  const c = document.createElement('canvas');
  c.width = 256; c.height = 256;
  const gctx = c.getContext('2d');
  const rng = makeRng(seed);
  const img = gctx.createImageData(256, 256);
  for (let i = 0; i < img.data.length; i += 4) {
    const v = rng() > 0.5 ? 255 : 20;
    img.data[i] = img.data[i + 1] = img.data[i + 2] = v;
    img.data[i + 3] = Math.floor(rng() * 14);
  }
  gctx.putImageData(img, 0, 0);
  return ctx.createPattern(c, 'repeat');
}

export function drawOfficeBg(ctx, W, H, dark = false) {
  const g = ctx.createLinearGradient(0, 0, 0, H);
  if (dark) {
    g.addColorStop(0, '#101B30'); g.addColorStop(0.55, '#1B3347'); g.addColorStop(1, '#261E24');
  } else {
    g.addColorStop(0, '#1B3A4B'); g.addColorStop(0.58, PALETTE.teal); g.addColorStop(1, '#2C2220');
  }
  ctx.fillStyle = g; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = dark ? 'rgba(110,165,235,0.08)' : 'rgba(255,224,160,0.14)';
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 8;
  ctx.fillRect(70, 220, W - 140, 680); ctx.strokeRect(70, 220, W - 140, 680);
  ctx.fillStyle = PALETTE.pavingA; ctx.fillRect(0, 1210, W, H - 1210);
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.moveTo(0, 1210); ctx.lineTo(W, 1210); ctx.stroke();
  ctx.strokeStyle = 'rgba(27,21,23,0.22)'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) {
    ctx.beginPath(); ctx.moveTo(0, 1290 + i * 110); ctx.lineTo(W, 1290 + i * 110); ctx.stroke();
  }
  drawHatch(ctx, 70, 220, W - 140, 80, 18, 88, 0.14);
}

export function drawSunsetBg(ctx, W, H, sunX = 540, sunY = 580) {
  const sky = ctx.createLinearGradient(0, 0, 0, H);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.45, PALETTE.skyCoral);
  sky.addColorStop(0.72, PALETTE.skyHorizon);
  sky.addColorStop(1, PALETTE.pavingA);
  ctx.fillStyle = sky; ctx.fillRect(0, 0, W, H);
  ctx.fillStyle = 'rgba(255,244,200,0.9)';
  ctx.beginPath(); ctx.arc(sunX, sunY, 130, 0, Math.PI * 2); ctx.fill();
  ctx.fillStyle = '#2B212A'; ctx.fillRect(0, 1210, W, H - 1210);
}

export function drawBadge(ctx, text, x, y, bg, fg = '#FFFFFF', size = 34, rot = 0) {
  ctx.save();
  ctx.translate(x, y); ctx.rotate(rot);
  ctx.font = `900 ${size}px Montserrat, sans-serif`;
  const w = ctx.measureText(text).width + 54;
  ctx.fillStyle = bg; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.roundRect(-w / 2, -size * 0.86, w, size * 1.72, 18); ctx.fill(); ctx.stroke();
  ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 2);
  ctx.restore();
}

export function drawStamp(ctx, text, x, y, progress, rot = -0.10, bg = PALETTE.red) {
  const s = lerp(2.2, 1.0, easeOutBack(clamp(progress)));
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.rotate(rot);
  ctx.fillStyle = bg; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 14;
  ctx.beginPath(); ctx.roundRect(-245, -90, 490, 180, 24); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 100px Montserrat, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text, 0, 4);
  ctx.restore();
}

export function drawDustBurst(ctx, x, y, p, count = 8) {
  if (p <= 0 || p >= 1) return;
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha = 1 - p;
  for (let i = 0; i < count; i++) {
    const a = (i / count) * Math.PI * 2;
    const r = 64 + p * 190;
    ctx.fillStyle = PALETTE.cream; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.ellipse(Math.cos(a) * r, Math.sin(a) * r * 0.55, 28 * (1 - p * 0.4), 18 * (1 - p * 0.4), 0, 0, Math.PI * 2);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();
}

export function drawSmokePlume(ctx, x, y, dt, puffs = 8) {
  if (dt <= 0) return;
  for (let i = 0; i < puffs; i++) {
    const cyc = (dt * 0.8 + i * 0.14) % 1.2;
    const px = x + Math.sin(i * 2.1 + dt * 2) * (110 + cyc * 130);
    const py = y - cyc * 290;
    const r = 40 + cyc * 52;
    ctx.save(); ctx.globalAlpha = Math.max(0, 0.86 - cyc * 0.65);
    ctx.fillStyle = i % 2 === 0 ? '#E8E4DC' : '#4A4449';
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6;
    ctx.beginPath(); ctx.arc(px, py, r, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.restore();
  }
}

export function drawConfetti(ctx, W, t, count = 30) {
  const colors = [PALETTE.gold, PALETTE.seniorShirt, '#38BDF8', PALETTE.green];
  for (let i = 0; i < count; i++) {
    const cx = (i * 97 + t * (40 + (i % 5) * 18)) % W;
    const cy = (i * 131 + t * (160 + (i % 4) * 45)) % 1260;
    ctx.save(); ctx.translate(cx, cy); ctx.rotate(t * 3 + i);
    ctx.fillStyle = colors[i % colors.length];
    ctx.fillRect(-10, -5, 20, 10);
    ctx.restore();
  }
}

export function drawSpotlight(ctx, W, H, x, y, color = 'rgba(255,212,71,0.22)') {
  const sp = ctx.createRadialGradient(x, y, 40, x, y + 60, 660);
  sp.addColorStop(0, color);
  sp.addColorStop(1, 'rgba(0,0,0,0)');
  ctx.fillStyle = sp; ctx.fillRect(0, 0, W, H);
}

export function drawTogglePanel(ctx, x, y, label, slide, isOff) {
  ctx.save();
  ctx.fillStyle = '#1E293B'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 10;
  ctx.beginPath(); ctx.roundRect(x - 420, y - 170, 840, 340, 30); ctx.fill(); ctx.stroke();
  ctx.fillStyle = PALETTE.cream; ctx.font = '900 34px Montserrat, sans-serif'; ctx.textAlign = 'center';
  ctx.fillText(label, x, y - 94);
  ctx.fillStyle = isOff ? PALETTE.red : PALETTE.green;
  ctx.beginPath(); ctx.roundRect(x - 220, y - 40, 440, 134, 67); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFF8E8';
  ctx.beginPath(); ctx.arc(lerp(x + 146, x - 146, slide), y + 27, 52, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  ctx.fillStyle = '#FFFFFF'; ctx.font = '900 44px Montserrat, sans-serif';
  ctx.fillText(isOff ? 'OFF' : 'ON', isOff ? x + 92 : x - 95, y + 43);
  ctx.restore();
}

export function drawCaption(ctx, W, H, captions, t) {
  const active = captions.find((c) => t >= c.start && t < c.end);
  if (!active) return;
  const lines = active.text.split('\n');
  const cy = H * 0.72;
  ctx.save();
  ctx.font = '800 58px Montserrat, sans-serif';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.lineJoin = 'round';
  ctx.shadowColor = 'rgba(0,0,0,0.72)'; ctx.shadowBlur = 18; ctx.shadowOffsetY = 6;
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 22;
  lines.forEach((ln, i) => ctx.strokeText(ln, W / 2, cy + (i - (lines.length - 1) / 2) * 72));
  ctx.shadowColor = 'transparent'; ctx.fillStyle = '#FFFFFF';
  lines.forEach((ln, i) => ctx.fillText(ln, W / 2, cy + (i - (lines.length - 1) / 2) * 72));
  ctx.restore();
}

export function drawPostProcess(ctx, W, H, grainPat, t, duration) {
  const vg = ctx.createRadialGradient(W / 2, H * 0.45, H * 0.25, W / 2, H / 2, H * 0.7);
  vg.addColorStop(0, 'rgba(0,0,0,0)');
  vg.addColorStop(1, 'rgba(18,12,18,0.34)');
  ctx.fillStyle = vg; ctx.fillRect(0, 0, W, H);
  ctx.save(); ctx.globalAlpha = 0.48; ctx.fillStyle = grainPat; ctx.fillRect(0, 0, W, H); ctx.restore();
  ctx.fillStyle = 'rgba(255,243,207,0.22)'; ctx.fillRect(60, 46, W - 120, 6);
  ctx.fillStyle = PALETTE.gold; ctx.fillRect(60, 46, (W - 120) * clamp(t / duration), 6);
}

// Optional YouTube Shorts UI safe-zone overlay for --safe-zones preview checks!
export function drawSafeZoneGuides(ctx, W, H) {
  ctx.save();
  ctx.fillStyle = 'rgba(255, 64, 64, 0.16)';
  ctx.fillRect(0, 0, W, 140);            // Top bar
  ctx.fillRect(0, H - 360, W, 360);      // Bottom handle/title area
  ctx.fillRect(W - 130, 920, 130, 680);  // Right Like/Comment/Share rail
  ctx.strokeStyle = 'rgba(255, 80, 80, 0.85)';
  ctx.lineWidth = 4;
  ctx.setLineDash([14, 10]);
  ctx.strokeRect(40, 140, W - 170, H - 500);
  ctx.setLineDash([]);
  ctx.font = '800 22px Montserrat, sans-serif';
  ctx.fillStyle = '#FFDFDF';
  ctx.fillText('SHORTS SAFE ZONE', 56, 174);
  ctx.restore();
}
