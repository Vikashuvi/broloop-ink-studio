// Signature BroLoop Ink Stickman palette & deterministic timing helpers
// Warm near-black ink + creamy faces + warm-amber vs deep-indigo contrast

export const PALETTE = {
  ink: '#1B1517',
  inkSoft: '#2E2326',
  face: '#F7F5F0',
  faceShade: '#DECFC2',
  blush: '#EA9B8E',

  // Recurring character hues
  heroShirt: '#FFB017',
  heroShade: '#D48600',
  heroOveralls: '#136DAE',
  heroOverallsShade: '#0C4C7D',

  seniorShirt: '#E03825',
  seniorShade: '#A81F12',

  bossCoat: '#253147',
  bossCoatShade: '#162033',
  bossTie: '#E03825',

  mentorShirt: '#23857D',
  mentorShade: '#135155',

  // Set & environment accents
  teal: '#135155',
  tealLight: '#23857D',
  cream: '#FFF3CF',
  awningRed: '#B72024',
  pavingA: '#E4C1A0',
  pavingB: '#DCB7A8',
  wood: '#8D5533',
  woodTop: '#B5764A',

  // Signal / UI colors
  gold: '#FFD447',
  green: '#28C76F',
  red: '#E03825',
  sweat: '#7AD7F0',
  skyTop: '#162547',
  skyCoral: '#D67C65',
  skyHorizon: '#F8C582',
};

// Deterministic PRNG (never use unseeded Math.random() in frame renders!)
export function makeRng(seed = 1337) {
  let s = seed >>> 0;
  return () => {
    s = (s * 1664525 + 1013904223) >>> 0;
    return s / 4294967296;
  };
}

export const clamp = (v, a = 0, b = 1) => Math.max(a, Math.min(b, v));
export const lerp = (a, b, t) => a + (b - a) * t;
export const smoothstep = (a, b, x) => {
  const t = clamp((x - a) / (b - a));
  return t * t * (3 - 2 * t);
};

export function easeOutCubic(t) {
  t = clamp(t);
  return 1 - Math.pow(1 - t, 3);
}

export function easeOutBack(t, s = 1.70158) {
  t = clamp(t);
  const c3 = s + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + s * Math.pow(t - 1, 2);
}

// Anticipation dip -> snappy follow-through
export function anticipate(t, dip = 0.14) {
  t = clamp(t);
  if (t < 0.25) return -Math.sin((t / 0.25) * Math.PI * 0.5) * dip;
  return lerp(-dip, 1, easeOutBack((t - 0.25) / 0.75, 1.35));
}

// Volume-preserving squash & stretch helper
export function squashStretch(amount = 0) {
  // amount > 0 => squash wide, amount < 0 => stretch tall
  const sx = Math.max(0.75, 1 + amount);
  const sy = 1 / sx;
  return { sx, sy };
}

// Crisp 2-frame blink per Ink Stickman acting rules
export function blinkAt(frame, centers = []) {
  for (const c of centers) {
    if (frame === c || frame === c + 1) return 1;
  }
  return 0;
}

// Eyes move 4-8 frames BEFORE head and shoulders follow!
export function eyesFirstTurn(frame, startFrame, target = 1) {
  const eyeT = smoothstep(startFrame, startFrame + 5, frame);
  const headT = smoothstep(startFrame + 6, startFrame + 16, frame);
  return { eye: eyeT * target, head: headT * target };
}

// Rhythmic mouth openness for speaking cues
export function lipSyncOpen(tSec, activeRanges = []) {
  for (const [a, b] of activeRanges) {
    if (tSec >= a && tSec <= b) {
      return 0.25 + 0.75 * Math.abs(Math.sin((tSec - a) * 16.5) * Math.cos((tSec - a) * 7.2));
    }
  }
  return 0;
}

// Decaying camera impact shake for stamps, slaps, and explosions
export function impactShake(tSec, hitTime, duration = 0.45, amp = 20) {
  const dt = tSec - hitTime;
  if (dt < 0 || dt > duration) return { x: 0, y: 0 };
  const decay = 1 - dt / duration;
  return {
    x: Math.sin(dt * 115) * amp * decay,
    y: Math.cos(dt * 145) * amp * 0.48 * decay,
  };
}
