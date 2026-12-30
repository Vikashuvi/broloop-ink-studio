import { PALETTE, makeRng } from './palette.js';

export function drawHatch(ctx, x, y, w, h, count = 8, seed = 7, alpha = 0.22) {
  const rng = makeRng(seed);
  ctx.save();
  ctx.strokeStyle = `rgba(27,21,23,${alpha})`;
  ctx.lineWidth = 2.6;
  ctx.lineCap = 'round';
  for (let i = 0; i < count; i++) {
    const px = x + rng() * w;
    const py = y + rng() * h;
    const len = 12 + rng() * 18;
    ctx.beginPath();
    ctx.moveTo(px, py);
    ctx.lineTo(px + len * 0.72, py - len * 0.68);
    ctx.stroke();
  }
  ctx.restore();
}

function drawLimb(ctx, r, c, e, w, sleeve = null, ratio = 0.48) {
  ctx.save();
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = w;
  ctx.beginPath();
  ctx.moveTo(r.x, r.y);
  ctx.quadraticCurveTo(c.x, c.y, e.x, e.y);
  ctx.stroke();
  if (sleeve) {
    const t = ratio;
    const mx = (1 - t) * (1 - t) * r.x + 2 * (1 - t) * t * c.x + t * t * e.x;
    const my = (1 - t) * (1 - t) * r.y + 2 * (1 - t) * t * c.y + t * t * e.y;
    const cx = (1 - t) * r.x + t * c.x;
    const cy = (1 - t) * r.y + t * c.y;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = w * 2.2;
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.quadraticCurveTo(cx, cy, mx, my);
    ctx.stroke();
    ctx.strokeStyle = sleeve;
    ctx.lineWidth = w * 1.56;
    ctx.beginPath();
    ctx.moveTo(r.x, r.y);
    ctx.quadraticCurveTo(cx, cy, mx, my);
    ctx.stroke();
  }
  ctx.restore();
}

function drawHand(ctx, x, y, r = 19) {
  ctx.save();
  ctx.fillStyle = PALETTE.face;
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 6;
  ctx.beginPath();
  ctx.arc(x, y, r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(x - 5, y + 3);
  ctx.lineTo(x - 4, y + 9);
  ctx.moveTo(x + 4, y + 3);
  ctx.lineTo(x + 5, y + 9);
  ctx.stroke();
  ctx.restore();
}

/**
 * Reusable parametric Ink Stickman rig.
 * Returns { leftHand: {x,y}, rightHand: {x,y}, head: {x,y} } in canvas space
 * so props (phones, notes, coins, coffee cups, toggles) lock cleanly onto hands.
 */
export function drawStickman(ctx, opts = {}) {
  const {
    role = 'hero', // 'hero' | 'senior' | 'boss' | 'mentor'
    x = 540, y = 1210, scale = 1.0,
    scaleX = 1.0, scaleY = 1.0,
    lean = 0, tilt = 0, turn = 0,
    walk = 0, walkAmp = 0, breath = 0,
    eyeX = 0, eyeY = 0, blink = 0,
    expr = 'neutral', // neutral|smug|grin|worried|tired|shock|talk
    talkOpen = 0,
    sweat = 0, shock = 0, eyeBags = 0,
    hatLift = 0, hatTilt = 0, hatLabel = 'CEO',
    glassesDrop = 0, coolShades = false,
    lHand = [-0.62, 0.85], rHand = [0.62, 0.85],
    lBend = [-0.25, 0.20], rBend = [0.25, 0.20],
    showLegs = true, showShadow = true,
  } = opts;

  const isBoss = role === 'boss';
  const isSenior = role === 'senior';
  const isMentor = role === 'mentor';

  const hd = isBoss ? 226 : isSenior ? 208 : isMentor ? 204 : 186;
  const hr = hd * 0.5;
  const tw = hd * 0.77;
  const th = hd * (isBoss ? 1.12 : 1.02);
  const legL = hd * 1.10;
  const lw = Math.max(9, hd * 0.056);

  ctx.save();
  ctx.translate(x, y);
  ctx.scale(scale * scaleX, scale * scaleY);

  if (showLegs && showShadow) {
    ctx.fillStyle = 'rgba(20,14,18,0.34)';
    ctx.beginPath();
    ctx.ellipse(0, 6, hd * 0.65, 22, 0, 0, Math.PI * 2);
    ctx.fill();
  }

  const bob = Math.sin(walk * 2) * 10 * walkAmp + breath * 5;
  const hipY = -legL + bob;
  const shY = hipY - th;
  const headY = shY - hr * 0.94;

  ctx.save();
  ctx.translate(0, hipY);
  ctx.rotate(lean);
  ctx.translate(0, -hipY);

  // Legs
  if (showLegs) {
    const stride = Math.sin(walk) * 68 * walkAmp;
    const pants = isBoss ? '#1E2534' : isSenior ? '#303846' : isMentor ? '#2B3A42' : PALETTE.heroOveralls;
    const hl = -tw * 0.28, hrX = tw * 0.28;
    const fl = hl + stride, fr = hrX - stride;
    const liftL = Math.max(0, -Math.cos(walk)) * 28 * walkAmp;
    const liftR = Math.max(0, Math.cos(walk)) * 28 * walkAmp;
    drawLimb(ctx, { x: hl, y: hipY - 6 }, { x: (hl + fl) / 2 - 10, y: (hipY - liftL) / 2 }, { x: fl, y: -liftL - 10 }, lw, pants, 0.88);
    drawLimb(ctx, { x: hrX, y: hipY - 6 }, { x: (hrX + fr) / 2 + 10, y: (hipY - liftR) / 2 }, { x: fr, y: -liftR - 10 }, lw, pants, 0.88);
    [[fl, -liftL], [fr, -liftR]].forEach(([fx, fy]) => {
      ctx.fillStyle = '#332421';
      ctx.strokeStyle = PALETTE.ink;
      ctx.lineWidth = 6;
      ctx.beginPath();
      ctx.ellipse(fx + 14, fy - 4, 28, 15, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
  }

  // Torso
  const shirt = isBoss ? PALETTE.bossCoat : isSenior ? PALETTE.seniorShirt : isMentor ? PALETTE.mentorShirt : PALETTE.heroShirt;
  const shirtShade = isBoss ? PALETTE.bossCoatShade : isSenior ? PALETTE.seniorShade : isMentor ? PALETTE.mentorShade : PALETTE.heroShade;
  ctx.save();
  ctx.beginPath();
  ctx.roundRect(-tw / 2, shY, tw, th, [34, 34, 20, 20]);
  ctx.fillStyle = shirt;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = shirtShade;
  ctx.globalAlpha = 0.55;
  ctx.fillRect(tw * 0.14, shY, tw * 0.42, th);
  ctx.globalAlpha = 1;

  if (isBoss) {
    ctx.fillStyle = PALETTE.face;
    ctx.beginPath();
    ctx.moveTo(-tw * 0.24, shY);
    ctx.lineTo(0, shY + th * 0.44);
    ctx.lineTo(tw * 0.24, shY);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = PALETTE.bossTie;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(-14, shY + 8);
    ctx.lineTo(14, shY + 8);
    ctx.lineTo(18, shY + th * 0.56);
    ctx.lineTo(0, shY + th * 0.66);
    ctx.lineTo(-18, shY + th * 0.56);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.gold;
    ctx.beginPath();
    ctx.arc(-tw * 0.25, shY + th * 0.30, 8, 0, Math.PI * 2);
    ctx.fill();
  } else if (isSenior) {
    ctx.fillStyle = '#FFD9D4';
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(0, shY + 4, 28, 0, Math.PI);
    ctx.fill();
    ctx.stroke();
    ctx.fillStyle = PALETTE.seniorShade;
    ctx.fillRect(tw * 0.08, shY + th * 0.36, tw * 0.28, 28);
    ctx.strokeRect(tw * 0.08, shY + th * 0.36, tw * 0.28, 28);
  } else if (isMentor) {
    ctx.fillStyle = PALETTE.cream;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.fillRect(-tw / 2 + 12, shY + th * 0.32, tw - 24, th * 0.68);
    ctx.strokeRect(-tw / 2 + 12, shY + th * 0.32, tw - 24, th * 0.68);
  } else {
    const oy = shY + th * 0.36;
    ctx.fillStyle = PALETTE.heroOveralls;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 5;
    ctx.fillRect(-tw / 2 - 4, oy, tw + 8, th * 0.72);
    ctx.strokeRect(-tw / 2 - 4, oy, tw + 8, th * 0.72);
    [-1, 1].forEach((s) => {
      const sx = s * tw * 0.28;
      ctx.fillStyle = PALETTE.heroOveralls;
      ctx.fillRect(sx - 12, shY - 4, 24, th * 0.44);
      ctx.strokeRect(sx - 12, shY - 4, 24, th * 0.44);
      ctx.fillStyle = PALETTE.gold;
      ctx.beginPath();
      ctx.arc(sx, oy + 16, 8, 0, Math.PI * 2);
      ctx.fill();
      ctx.stroke();
    });
    // Intern/employee ID lanyard card
    ctx.fillStyle = '#FFF8E8';
    ctx.fillRect(-20, oy + 32, 40, 48);
    ctx.strokeRect(-20, oy + 32, 40, 48);
    ctx.fillStyle = PALETTE.seniorShirt;
    ctx.fillRect(-20, oy + 32, 40, 14);
  }
  drawHatch(ctx, tw * 0.14, shY + 20, tw * 0.3, th * 0.7, 9, isBoss ? 11 : isSenior ? 22 : 33, 0.22);
  ctx.restore();

  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.roundRect(-tw / 2, shY, tw, th, [34, 34, 20, 20]);
  ctx.stroke();

  // Head
  ctx.save();
  ctx.translate(0, shY + 6);
  ctx.rotate(tilt);
  ctx.translate(0, -(shY + 6));
  const hx = turn * 16;

  if (shock > 0.05) {
    ctx.save();
    ctx.translate(hx, headY);
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 7;
    for (let i = 0; i < 12; i++) {
      const a = (i / 12) * Math.PI * 2 + 0.1;
      if (Math.sin(a) > 0.6) continue;
      ctx.beginPath();
      ctx.moveTo(Math.cos(a) * hr * 1.18, Math.sin(a) * hr * 1.18);
      ctx.lineTo(Math.cos(a) * hr * (1.62 + (i % 2) * 0.25) * shock, Math.sin(a) * hr * (1.62 + (i % 2) * 0.25) * shock);
      ctx.stroke();
    }
    ctx.restore();
  }

  // Ears
  [-1, 1].forEach((s) => {
    ctx.fillStyle = s > 0 ? PALETTE.faceShade : PALETTE.face;
    ctx.strokeStyle = PALETTE.ink;
    ctx.lineWidth = 6.5;
    ctx.beginPath();
    ctx.ellipse(hx + s * hr * 0.94, headY + 4, hr * 0.19, hr * 0.25, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();
  });

  // Face base
  ctx.save();
  ctx.beginPath();
  ctx.ellipse(hx, headY, hr * 0.96, hr * 0.96, 0, 0, Math.PI * 2);
  ctx.fillStyle = PALETTE.face;
  ctx.fill();
  ctx.clip();
  ctx.fillStyle = PALETTE.faceShade;
  ctx.globalAlpha = 0.55;
  ctx.beginPath();
  ctx.ellipse(hx + hr * 0.58, headY + hr * 0.08, hr * 0.7, hr * 1.1, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  const fx = hx + turn * hr * 0.22;
  ctx.fillStyle = PALETTE.blush;
  ctx.globalAlpha = 0.42;
  ctx.beginPath();
  ctx.ellipse(fx - hr * 0.44, headY + hr * 0.18, hr * 0.20, hr * 0.12, 0, 0, Math.PI * 2);
  ctx.ellipse(fx + hr * 0.44, headY + hr * 0.18, hr * 0.20, hr * 0.12, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.globalAlpha = 1;
  if (isSenior || isBoss) drawHatch(ctx, fx - hr * 0.52, headY + hr * 0.34, hr * 1.0, hr * 0.45, 16, 44, 0.22);
  ctx.restore();
  ctx.strokeStyle = PALETTE.ink;
  ctx.lineWidth = 7.5;
  ctx.beginPath();
  ctx.ellipse(hx, headY, hr * 0.96, hr * 0.96, 0, 0, Math.PI * 2);
  ctx.stroke();

  // Eyes / Cool BroLoop Shades
  const eSep = hr * 0.34, ey = headY - hr * 0.08;
  const pxS = eyeX * hr * 0.09, pyS = eyeY * hr * 0.06;
  const isShock = expr === 'shock';
  const isSmug = expr === 'smug';
  const isTired = expr === 'tired';

  if (coolShades) {
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath(); ctx.roundRect(fx - hr * 0.66, ey - hr * 0.22, hr * 0.58, hr * 0.38, 12); ctx.fill();
    ctx.beginPath(); ctx.roundRect(fx + hr * 0.08, ey - hr * 0.22, hr * 0.58, hr * 0.38, 12); ctx.fill();
    ctx.fillRect(fx - hr * 0.12, ey - hr * 0.12, hr * 0.24, 12);
    ctx.strokeStyle = '#FFFFFF'; ctx.lineWidth = 6; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(fx - hr * 0.52, ey + hr * 0.06); ctx.lineTo(fx - hr * 0.34, ey - hr * 0.12); ctx.stroke();
    ctx.fillStyle = PALETTE.seniorShirt;
    ctx.beginPath(); ctx.moveTo(fx + hr * 0.28, ey - hr * 0.14); ctx.lineTo(fx + hr * 0.50, ey - hr * 0.02); ctx.lineTo(fx + hr * 0.28, ey + hr * 0.10); ctx.closePath(); ctx.fill();
  } else {
    [-1, 1].forEach((s) => {
      const ex = fx + s * eSep;
      if (blink > 0.5) {
        ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 7.5; ctx.lineCap = 'round';
        ctx.beginPath(); ctx.moveTo(ex - 16, ey + 4); ctx.quadraticCurveTo(ex, ey + 13, ex + 16, ey + 4); ctx.stroke();
      } else {
        const rx = isShock ? hr * 0.22 : hr * 0.17;
        const ry = isShock ? hr * 0.27 : (isTired || isSmug) ? hr * 0.12 : hr * 0.17;
        ctx.fillStyle = '#FFFFFF'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5.5;
        ctx.beginPath(); ctx.ellipse(ex, ey, rx, ry, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
        const pr = isShock ? hr * 0.05 : hr * 0.075;
        ctx.fillStyle = PALETTE.ink; ctx.beginPath(); ctx.arc(ex + pxS, ey + pyS, pr, 0, Math.PI * 2); ctx.fill();
        ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(ex + pxS - 3, ey + pyS - 3, 2.8, 0, Math.PI * 2); ctx.fill();
        if (isSmug) {
          ctx.fillStyle = PALETTE.face; ctx.fillRect(ex - rx - 2, ey - ry - 3, rx * 2 + 4, ry * 0.85);
          ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5.5;
          ctx.beginPath(); ctx.moveTo(ex - rx, ey); ctx.lineTo(ex + rx, ey); ctx.stroke();
        }
      }
      if (eyeBags > 0.1) {
        ctx.strokeStyle = `rgba(92,68,88,${eyeBags * 0.72})`; ctx.lineWidth = 4;
        ctx.beginPath(); ctx.arc(ex, ey + hr * 0.10, hr * 0.16, 0.25, Math.PI - 0.25); ctx.stroke();
      }
      ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = isBoss ? 12 : 9; ctx.lineCap = 'round';
      const by0 = ey - hr * (isShock ? 0.46 : isSmug ? (s < 0 ? 0.30 : 0.22) : isTired ? 0.26 : 0.30);
      const by1 = ey - hr * (isShock ? 0.44 : isSmug ? (s < 0 ? 0.22 : 0.30) : isTired ? 0.34 : 0.30);
      ctx.beginPath(); ctx.moveTo(ex - hr * 0.18, by0); ctx.lineTo(ex + hr * 0.18, by1); ctx.stroke();
    });
  }

  if (isSenior && !coolShades) {
    const gy = ey + 4 + glassesDrop;
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6; ctx.fillStyle = 'rgba(20,25,38,0.68)';
    [-1, 1].forEach((s) => {
      ctx.beginPath(); ctx.roundRect(fx + s * eSep - 26, gy - 16, 52, 32, 8); ctx.fill(); ctx.stroke();
    });
    ctx.beginPath(); ctx.moveTo(fx - eSep + 26, gy - 4); ctx.lineTo(fx + eSep - 26, gy - 4); ctx.stroke();
  }

  // Nose
  ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(fx, ey + hr * 0.08); ctx.quadraticCurveTo(fx + 10, ey + hr * 0.26, fx - 2, ey + hr * 0.28); ctx.stroke();

  // Mouth (supports lip-sync talkOpen!)
  const my = headY + hr * 0.49;
  ctx.save(); ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6.5; ctx.lineCap = 'round';
  if (isShock) {
    ctx.fillStyle = '#5E1A22'; ctx.beginPath(); ctx.ellipse(fx, my + 10, hr * 0.26, hr * 0.29, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFFFFF'; ctx.fillRect(fx - 18, my - 14, 36, 12);
    ctx.fillStyle = '#E06268'; ctx.beginPath(); ctx.ellipse(fx, my + 24, 18, 10, 0, 0, Math.PI * 2); ctx.fill();
  } else if (expr === 'talk' || talkOpen > 0.08) {
    const open = Math.max(0.2, talkOpen);
    ctx.fillStyle = '#5E1A22'; ctx.beginPath(); ctx.ellipse(fx, my, hr * 0.19, hr * 0.18 * open, 0, 0, Math.PI * 2); ctx.fill(); ctx.stroke();
  } else if (expr === 'grin') {
    ctx.fillStyle = '#FFFFFF'; ctx.beginPath(); ctx.arc(fx, my - 6, hr * 0.28, 0.12, Math.PI - 0.12); ctx.closePath(); ctx.fill(); ctx.stroke();
  } else if (expr === 'smug') {
    ctx.beginPath(); ctx.moveTo(fx - hr * 0.22, my + 4); ctx.quadraticCurveTo(fx + hr * 0.08, my + 14, fx + hr * 0.26, my - 10); ctx.stroke();
  } else if (isTired || expr === 'worried') {
    ctx.beginPath(); ctx.moveTo(fx - hr * 0.20, my + 10); ctx.quadraticCurveTo(fx, my - 8, fx + hr * 0.20, my + 10); ctx.stroke();
  } else {
    ctx.beginPath(); ctx.moveTo(fx - hr * 0.18, my); ctx.quadraticCurveTo(fx, my + 8, fx + hr * 0.18, my); ctx.stroke();
  }
  ctx.restore();

  if (isBoss) {
    ctx.fillStyle = PALETTE.ink;
    ctx.beginPath();
    ctx.ellipse(fx - 20, my - 14, 24, 11, -0.2, 0, Math.PI * 2);
    ctx.ellipse(fx + 20, my - 14, 24, 11, 0.2, 0, Math.PI * 2);
    ctx.fill();
  }

  // Hair / independent hat
  if (isBoss) {
    ctx.save();
    ctx.translate(hx, headY - hr * 0.72 - hatLift);
    ctx.rotate(hatTilt);
    ctx.fillStyle = '#1E273A'; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6.5;
    ctx.beginPath(); ctx.arc(0, 0, hr * 0.80, Math.PI, 0); ctx.closePath(); ctx.fill(); ctx.stroke();
    ctx.fillStyle = PALETTE.gold; ctx.beginPath(); ctx.roundRect(-hr * 0.90, -14, hr * 1.80, 26, 8); ctx.fill(); ctx.stroke();
    ctx.fillStyle = '#FFF8E8'; ctx.font = '900 22px Montserrat, sans-serif'; ctx.textAlign = 'center';
    ctx.fillText(hatLabel, 0, -28);
    ctx.restore();
  } else {
    ctx.fillStyle = isSenior ? '#4A312C' : isMentor ? '#5C524E' : PALETTE.ink;
    ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 6;
    ctx.beginPath();
    ctx.moveTo(hx - hr * 0.95, headY - hr * 0.18);
    ctx.quadraticCurveTo(hx - hr * 0.96, headY - hr * 1.0, hx - hr * 0.42, headY - hr * 1.04);
    ctx.lineTo(hx - hr * 0.18, headY - hr * 1.24);
    ctx.lineTo(hx + hr * 0.04, headY - hr * 1.02);
    ctx.lineTo(hx + hr * 0.24, headY - hr * 1.22);
    ctx.lineTo(hx + hr * 0.42, headY - hr * 0.98);
    ctx.quadraticCurveTo(hx + hr * 0.96, headY - hr * 0.96, hx + hr * 0.96, headY - hr * 0.18);
    ctx.lineTo(hx + hr * 0.56, headY - hr * 0.44);
    ctx.lineTo(hx + hr * 0.20, headY - hr * 0.30);
    ctx.lineTo(hx - hr * 0.12, headY - hr * 0.50);
    ctx.lineTo(hx - hr * 0.48, headY - hr * 0.32);
    ctx.closePath(); ctx.fill(); ctx.stroke();
  }

  if (sweat > 0.02) {
    const sx = hx - hr * 0.78, sy = headY - hr * 0.40 + sweat * hr * 0.52;
    ctx.fillStyle = PALETTE.sweat; ctx.strokeStyle = PALETTE.ink; ctx.lineWidth = 4.5;
    ctx.beginPath();
    ctx.moveTo(sx, sy - 18);
    ctx.bezierCurveTo(sx + 14, sy, sx + 14, sy + 18, sx, sy + 18);
    ctx.bezierCurveTo(sx - 14, sy + 18, sx - 14, sy, sx, sy - 18);
    ctx.fill(); ctx.stroke();
  }
  ctx.restore();

  // Arms
  const shLX = -tw * 0.44, shRX = tw * 0.44, armY = shY + 24;
  const le = { x: shLX + lHand[0] * hd, y: armY + lHand[1] * hd };
  const lc = { x: (shLX + le.x) / 2 + lBend[0] * hd, y: (armY + le.y) / 2 + lBend[1] * hd };
  const re = { x: shRX + rHand[0] * hd, y: armY + rHand[1] * hd };
  const rc = { x: (shRX + re.x) / 2 + rBend[0] * hd, y: (armY + re.y) / 2 + rBend[1] * hd };
  drawLimb(ctx, { x: shLX, y: armY }, lc, le, lw, shirt, 0.48);
  drawLimb(ctx, { x: shRX, y: armY }, rc, re, lw, shirt, 0.48);
  drawHand(ctx, le.x, le.y, isBoss ? 22 : 18);
  drawHand(ctx, re.x, re.y, isBoss ? 22 : 18);

  ctx.restore();
  ctx.restore();

  // Return approximate canvas-space prop sockets for world-tracked objects
  const toWorld = (pt) => ({ x: x + pt.x * scale * scaleX, y: y + pt.y * scale * scaleY });
  return { leftHand: toWorld(le), rightHand: toWorld(re), head: toWorld({ x: 0, y: headY }) };
}
