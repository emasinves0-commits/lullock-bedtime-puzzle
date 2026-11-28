// The look of Lullock: one night sky, drawn fresh every frame. A deep indigo that
// falls darker as fireflies settle, a soft moon, a ring of slots, and eight fireflies
// glowing on it. The fireflies stay bright while the world dims around them —
// they are the last light in the room.
import { FIREFLIES, PALETTE } from './config.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_BREATH = 'breath';
export const SCREEN_NIGHT = 'night';

const TAU = Math.PI * 2;
const DEG = Math.PI / 180;

/** Darken a hex colour by factor f (1 = as-is, 0 = black). */
function shade(hex, f) {
  const n = Number.parseInt(hex.slice(1), 16);
  const r = Math.round(((n >> 16) & 255) * f);
  const g = Math.round(((n >> 8) & 255) * f);
  const b = Math.round((n & 255) * f);
  return `rgb(${r},${g},${b})`;
}

function lerp(a, b, t) {
  return a + (b - a) * t;
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function layout() {
    const w = canvas.width;
    const h = canvas.height;
    const s = Math.min(w / 1280, h / 720);
    const ox = (w - 1280 * s) / 2;
    const oy = (h - 720 * s) / 2;
    return { w, h, s, ox, oy, cx: 640, cy: 395, ringR: 225, moon: { x: 985, y: 140, r: 52 } };
  }

  function drawSky(L, time, puzzle) {
    const { w, h } = layout();
    const g = ctx.createLinearGradient(0, 0, 0, h);
    g.addColorStop(0, shade(PALETTE.skyTop, 0.35 + 0.65 * L.light));
    g.addColorStop(1, shade(PALETTE.skyBottom, 0.35 + 0.65 * L.light));
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, w, h);
    // Stars, twinkling slowly, dimming with the scene but never going out.
    for (const star of puzzle.stars) {
      const tw = 0.55 + 0.45 * Math.sin(time * star.speed + star.twinkle);
      ctx.globalAlpha = (0.25 + 0.75 * L.light) * tw;
      ctx.fillStyle = PALETTE.star;
      ctx.beginPath();
      ctx.arc(star.x * w, star.y * h, star.r, 0, TAU);
      ctx.fill();
    }
    ctx.globalAlpha = 1;
    // The moon, high and soft.
    const m = layout().moon;
    const glow = ctx.createRadialGradient(m.x, m.y, m.r * 0.4, m.x, m.y, m.r * 2.6);
    glow.addColorStop(0, shade(PALETTE.moonGlow, 0.25 + 0.45 * L.light));
    glow.addColorStop(1, 'rgba(232,217,168,0)');
    ctx.fillStyle = glow;
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r * 2.6, 0, TAU);
    ctx.fill();
    ctx.fillStyle = shade(PALETTE.moon, 0.45 + 0.55 * L.light);
    ctx.beginPath();
    ctx.arc(m.x, m.y, m.r, 0, TAU);
    ctx.fill();
    ctx.fillStyle = shade('#d9cba4', 0.4 + 0.6 * L.light);
    ctx.beginPath();
    ctx.arc(m.x - 16, m.y - 10, 9, 0, TAU);
    ctx.arc(m.x + 14, m.y + 16, 7, 0, TAU);
    ctx.fill();
    // Low hills, darker than the sky, for the ring to rest above.
    ctx.fillStyle = shade(PALETTE.hill, 0.5 + 0.5 * L.light);
    ctx.beginPath();
    ctx.moveTo(0, h);
    ctx.lineTo(0, h * 0.86);
    ctx.quadraticCurveTo(w * 0.3, h * 0.78, w * 0.55, h * 0.88);
    ctx.quadraticCurveTo(w * 0.8, h * 0.96, w, h * 0.84);
    ctx.lineTo(w, h);
    ctx.closePath();
    ctx.fill();
  }

  function drawRing(L, puzzle, time) {
    const { cx, cy, ringR } = layout();
    const light = L.light;
    // The ring itself: a thin circle with quiet tick marks, so turning is visible.
    ctx.strokeStyle = shade(PALETTE.ring, 0.4 + 0.6 * light);
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.arc(cx, cy, ringR, 0, TAU);
    ctx.stroke();
    ctx.lineWidth = 2;
    for (let i = 0; i < 48; i += 1) {
      const a = (i / 48) * TAU;
      const long = i % 6 === 0;
      const r1 = ringR + (long ? 10 : 6);
      const r2 = ringR + (long ? 20 : 12);
      ctx.beginPath();
      ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
      ctx.lineTo(cx + Math.cos(a) * r2, cy + Math.sin(a) * r2);
      ctx.stroke();
    }
    // The eight moon slots, fixed in the sky: small crescent cups waiting for a firefly.
    for (let i = 0; i < FIREFLIES; i += 1) {
      const slot = (i / FIREFLIES) * TAU - Math.PI / 2;
      const x = cx + Math.cos(slot) * ringR;
      const y = cy + Math.sin(slot) * ringR;
      const settled = puzzle.fireflies[i] && puzzle.fireflies[i].settled;
      ctx.strokeStyle = shade(PALETTE.slot, 0.45 + 0.55 * light);
      ctx.lineWidth = settled ? 3 : 2;
      ctx.beginPath();
      ctx.arc(x, y, settled ? 17 : 14, 0, TAU);
      ctx.stroke();
      if (settled) {
        ctx.fillStyle = shade(PALETTE.firefly, 0.5 + 0.5 * light);
        ctx.globalAlpha = 0.35;
        ctx.beginPath();
        ctx.arc(x, y, 26, 0, TAU);
        ctx.fill();
        ctx.globalAlpha = 1;
      }
    }
    // The fireflies, riding the ring: each one glows, and one near its slot glows brighter.
    const gap = puzzle.nearestGap == null ? null : puzzle.nearestGap();
    for (let i = 0; i < puzzle.fireflies.length; i += 1) {
      const fly = puzzle.fireflies[i];
      const where = fly.settled ? fly.slot : fly.angle + puzzle.ringAngle;
      const x = cx + Math.cos(where) * ringR;
      const y = cy + Math.sin(where) * ringR;
      const near = !fly.settled && gap !== null && gap <= 14;
      const breathe = 0.75 + 0.25 * Math.sin(time * 1.6 + fly.pulse);
      const glowR = near ? 34 : 24;
      const halo = ctx.createRadialGradient(x, y, 2, x, y, glowR);
      halo.addColorStop(0, 'rgba(255,217,138,0.85)');
      halo.addColorStop(1, 'rgba(255,217,138,0)');
      ctx.globalAlpha = breathe;
      ctx.fillStyle = halo;
      ctx.beginPath();
      ctx.arc(x, y, glowR, 0, TAU);
      ctx.fill();
      ctx.globalAlpha = 1;
      ctx.fillStyle = PALETTE.fireflyCore;
      ctx.beginPath();
      ctx.arc(x, y, near ? 7 : 5.5, 0, TAU);
      ctx.fill();
    }
  }

  function text(str, x, y, size, color, align = 'center', font = 'Georgia, serif') {
    ctx.fillStyle = color;
    ctx.font = `${size}px ${font}`;
    ctx.textAlign = align;
    ctx.textBaseline = 'middle';
    ctx.fillText(str, x, y);
  }

  function drawTitle(L, puzzle) {
    const { cx } = layout();
    text('Lullock', cx, 88, 64, shade(PALETTE.text, 0.5 + 0.5 * L.light));
    text('Turn the night ring. Settle the fireflies. Drift off.', cx, 146, 22, shade(PALETTE.textDim, 0.5 + 0.5 * L.light), 'center', 'system-ui, sans-serif');
    text('One slow puzzle. It dims. It quiets. It ends with a breath.', cx, 176, 17, shade(PALETTE.textDim, 0.45 + 0.55 * L.light), 'center', 'system-ui, sans-serif');
    text('Click or press Space to begin', cx, 648, 20, shade(PALETTE.text, 0.55 + 0.45 * L.light), 'center', 'system-ui, sans-serif');
    text('No score · No timer · Just wind down', cx, 680, 15, shade(PALETTE.textDim, 0.5 + 0.5 * L.light), 'center', 'system-ui, sans-serif');
  }

  function drawPlayHud(L, puzzle, muted) {
    const { w } = layout();
    const home = puzzle.settled;
    const msg = home === 0
      ? 'Drag the ring, or use ← → — bring a firefly home to its slot'
      : home < FIREFLIES
        ? `${home} of ${FIREFLIES} fireflies home — the night is dimming`
        : 'All home. Breathe…';
    text(msg, 640, 52, 19, shade(PALETTE.textDim, 0.5 + 0.5 * L.light), 'center', 'system-ui, sans-serif');
    text(muted ? '♪ off  (M)' : '♪  (M)', w - 28, 30, 16, shade(PALETTE.textDim, 0.6), 'right', 'system-ui, sans-serif');
  }

  function drawBreath(L, breath) {
    const { cx, cy } = layout();
    const b = breath.state;
    if (!b.active) return;
    const u = breath.phase();
    const r = lerp(46, 150, u);
    const inBreath = breath.breathingIn();
    const label = b.t < 0 ? 'Shhh…' : inBreath ? 'Breathe in…' : '…and out';
    ctx.strokeStyle = shade(PALETTE.breathRing, 0.5 + 0.5 * L.light);
    ctx.lineWidth = 3;
    ctx.globalAlpha = 0.9;
    ctx.beginPath();
    ctx.arc(cx, cy - 30, r, 0, TAU);
    ctx.stroke();
    ctx.globalAlpha = 0.14;
    ctx.fillStyle = PALETTE.breathRing;
    ctx.beginPath();
    ctx.arc(cx, cy - 30, r, 0, TAU);
    ctx.fill();
    ctx.globalAlpha = 1;
    text(label, cx, cy + 150, 30, shade(PALETTE.text, 0.55 + 0.45 * L.light));
    if (b.t >= 0 && !b.done) {
      text(`Breath ${breath.cycle()} of 4`, cx, cy + 196, 16, shade(PALETTE.textDim, 0.5 + 0.5 * L.light), 'center', 'system-ui, sans-serif');
    }
  }

  function drawNight(L) {
    const { cx } = layout();
    text('Good night.', cx, 300, 54, shade(PALETTE.text, 0.55 + 0.45 * L.light));
    text('Sleep well.', cx, 366, 24, shade(PALETTE.textDim, 0.55 + 0.45 * L.light), 'center', 'system-ui, sans-serif');
    text('Click to play again', cx, 648, 19, shade(PALETTE.textDim, 0.5 + 0.5 * L.light), 'center', 'system-ui, sans-serif');
  }

  /** Paint one frame. `view` holds puzzle, breath, screen, muted and time. */
  function draw(view) {
    const { w, h, s, ox, oy } = layout();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.clearRect(0, 0, w, h);
    ctx.setTransform(s, 0, 0, s, ox, oy);
    const L = view.puzzle;
    const time = view.time;
    drawSky(L, time, view.puzzle);
    drawRing(L, view.puzzle, time);
    if (view.screen === SCREEN_TITLE) drawTitle(L, view.puzzle);
    else if (view.screen === SCREEN_PLAY) drawPlayHud(L, view.puzzle, view.muted);
    else if (view.screen === SCREEN_BREATH) drawBreath(L, view.breath);
    else if (view.screen === SCREEN_NIGHT) drawNight(L);
    ctx.setTransform(1, 0, 0, 1, 0, 0);
  }

  return { draw, layout };
}
