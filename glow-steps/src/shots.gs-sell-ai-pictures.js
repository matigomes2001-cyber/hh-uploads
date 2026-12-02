// CAN YOU SELL AI PICTURES AS STOCK PHOTOS? Glow Steps side-hustle episode: four steps that unlock one by one.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'terms'; K.PILLS[1] = 'words'; K.PILLS[2] = 'zoom in'; K.PILLS[3] = 'tick box';

const TAU = Math.PI * 2;

/** an original "AI picture": violet sky, coral sun, layered hills. v shifts the composition. Centre x,y. */
function art(x, y, w, h, o = {}) {
  const v = o.v ?? 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.globalAlpha *= o.a ?? 1;
  ctx.save(); ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14; rr(-w / 2 - 12, -h / 2 - 12, w + 24, h + 24, 30); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
  rr(-w / 2, -h / 2, w, h, 20); ctx.clip();
  const g = ctx.createLinearGradient(0, -h / 2, 0, h / 2); g.addColorStop(0, '#3B2A7A'); g.addColorStop(0.65, C.violet); g.addColorStop(1, '#FFB3C0');
  ctx.fillStyle = g; ctx.fillRect(-w / 2, -h / 2, w, h);
  const sx = [0.18, -0.2, 0.02, 0.22][v % 4] * w;
  circle(sx, -h * 0.1, h * 0.17, C.coral); circle(sx, -h * 0.1, h * 0.12, '#FF93AA');
  [[0.12, '#6B4FE6', 0], [0.26, '#4A3499', 1.7], [0.38, '#2A1F4D', 3.4]].forEach(([base, col, ph]) => {
    ctx.beginPath(); ctx.moveTo(-w / 2, h / 2);
    for (let i = 0; i <= 20; i++) { const px = -w / 2 + (w * i) / 20; ctx.lineTo(px, h * base - Math.abs(Math.sin(i * 0.33 + ph + v)) * h * 0.2); }
    ctx.lineTo(w / 2, h / 2); ctx.closePath(); ctx.fillStyle = col; ctx.fill();
  });
  [[-0.32, -0.32], [-0.08, -0.4], [0.36, -0.34], [-0.4, -0.12]].forEach(([a, b]) => circle(a * w, b * h, 3.5, C.paper));
  ctx.restore();
}

/** an original cartoon hand with five fingers and a thumb (one too many). Centre of palm at 0,0. hi: 0..1 marks the extra one; n: count shown */
const FING = [[-150, -0.42, 190], [-84, -0.17, 262], [-20, -0.03, 292], [46, 0.1, 278], [110, 0.26, 224]];
function hand(x, y, s, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  const skin = '#FFC9A8', edge = '#B35E6A';
  const cap = (bx, by, ang, len, wd, fill) => { ctx.save(); ctx.translate(bx, by); ctx.rotate(ang); rr(-wd / 2, -len, wd, len + 30, wd / 2); ctx.fillStyle = fill; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = edge; ctx.stroke(); rr(-wd * 0.28, -len + 12, wd * 0.56, 36, 16); ctx.fillStyle = '#FFE3D2'; ctx.fill(); ctx.restore(); };
  rr(-92, 150, 190, 200, 50); ctx.fillStyle = '#6B4FE6'; ctx.fill();
  cap(-125, 95, -1.15, 165, 74, skin);                           // thumb
  FING.forEach(([bx, ang, len], i) => cap(bx, -20, ang, len, 62, i === 4 && (o.hi ?? 0) > 0 ? mix(o.hi) : skin));
  rr(-165, -50, 310, 240, 96); ctx.fillStyle = skin; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = edge; ctx.stroke();
  ctx.fillStyle = skin; ctx.fillRect(-138, -40, 250, 40);
  ctx.beginPath(); ctx.moveTo(-100, 40); ctx.quadraticCurveTo(-30, 100, 60, 60); ctx.strokeStyle = 'rgba(179,94,106,0.55)'; ctx.stroke();
  const n = o.n ?? 0;
  if (n > 0) {
    const tips = [[-125, 95, -1.15, 165], ...FING.map(([bx, ang, len]) => [bx, -20, ang, len])];
    tips.forEach(([bx, by, ang, len], i) => {
      const q = clamp(n - i); if (q <= 0) return;
      const tx = bx + Math.sin(ang) * (len + 38), ty = by - Math.cos(ang) * (len + 38), k = eob(q);
      ctx.save(); ctx.translate(tx, ty); ctx.scale(k, k); circle(0, 0, 33, i === 5 ? C.coral : C.violet); ctx.lineWidth = 4; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.arc(0, 0, 33, 0, TAU); ctx.stroke(); K.text(String(i + 1), 0, 3, 36, C.white, { align: 'center' }); ctx.restore();
    });
  }
  ctx.restore();
}
function mix(a) { const A = [255, 201, 168], B = [255, 107, 139]; return `rgb(${A.map((v, i) => Math.round(lerp(v, B[i], clamp(a)))).join(',')})`; }

/** gradient label pill with centred text */
function tag(str, x, y, size, s = 1, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.font = `800 ${size}px Sora`;
  const w = ctx.measureText(str).width + size * 1.5, h = size * 2; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(-w / 2, -h / 2, w, h, h * 0.35); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  K.text(str, 0, 4, size, C.white, { align: 'center' }); ctx.restore();
}
function gradTitle(str, y, size, s) {
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text(str, 0, 0, size, g, { align: 'center' }); ctx.restore();
}
function cross(x, y, r, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const k = lerp(2.2, 1, eo(p)); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 3); circle(0, 0, r, C.coral);
  ctx.strokeStyle = C.white; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const W0 = { pics: Wd('pictures', 0), stock: Wd('stock', 0), photos: Wd('photos', 0) };
  const W1 = { adobe: Wd('adobe', 1), can: Wd('can', 1), only: Wd('only', 1), play: Wd('play', 1), rules: Wd('rules', 1) };
  const W2 = { check: Wd('check', 2), ai: Wd('ai', 2), terms: Wd('terms', 2), sell: Wd('sell', 2), makes: Wd('makes', 2) };
  const W3 = { keep: Wd('keep', 3), artist: Wd('artist', 3), real: Wd('real', 3), brands: Wd('brands', 3), out: Wd('out', 3), prompt: Wd('prompt', 3), title: Wd('title', 3), keys: Wd('keywords', 3) };
  const W4 = { zoom: Wd('zoom', 4), hunt: Wd('hunt', 4), mist: Wd('mistakes', 4), hand: Wd('hand', 4), extra: Wd('extra', 4), finger: Wd('finger', 4) };
  const W5 = { upload: Wd('upload', 5), tick: Wd('tick', 5), box: Wd('box', 5), made: Wd('made', 5), gen: Wd('generative', 5) };
  const W6 = { flood: Wd('flood', 6), near: Wd('near', 6), copies: Wd('copies', 6), pic: Wd('picture', 6) };
  const W7 = { count: Wd('count', 7), spam: Wd('spam', 7) };
  const W8 = { nothing: Wd('nothing', 8), sale: Wd('sale', 8), now: Wd('now', 8), say: Wd('say', 8), friend: Wd('friend', 8), asks: Wd('asks', 8) };

  const UT = [W2.makes - 0.1, W3.keys + 0.15, W4.finger + 0.02, W5.gen + 0.2];
  const PS = [cut(2), cut(3), cut(4), cut(5)];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.4));
  const curAt = (t) => (t < PS[0] || t >= cut(6) ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : 3);
  const started = (t) => PS.filter((p) => t >= p).length;
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {};
    if (t < PS[i]) return { a: i === 0 ? 0 : 0.6 * seg(t, PS[0], PS[0] + 0.5) };
    if (i === 0) { pp.sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(p))))); pp.rot = (1 - eo(p)) * -0.2; }
    if (i === 1) { const a = t - PS[1]; pp.dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)); }
    if (i === 2) { const k = lerp(2.0, 1, eo(p)); pp.sx = pp.sy = k; pp.a = clamp(0.4 + p * 2); }
    if (i === 3) { pp.dy = lerp(240, 0, eo(p)); pp.rot = Math.sin(p * 10) * 0.07 * (1 - p); pp.a = clamp(0.3 + p * 3); }
    return pp;
  };
  const header = (t) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.max(1, started(t))), pulse * 0.9);
    K.text('Sell AI pictures', 250, 318, 50, C.paper); K.text('on Adobe Stock', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x, x + 0.8), 7, 90, 5 + i * 7));
  };
  const unlockCue = (x) => { cue(x, 'pop', { gain: 0.8 }); cue(x + 0.02, 'sparkle', { dur: 0.7, gain: 0.65 }); };

  // ── 1 · HOOK: headline, four AI pictures fly in from four sides, a question tag swings ──
  const GRID = [[320, 760, -0.07, -900, 0], [760, 730, 0.06, 0, -900], [310, 1120, 0.05, 0, 900], [755, 1100, -0.05, 900, 0]];
  const grid = (t, t0, o = {}) => GRID.forEach(([x, y, r, gx, gy], i) => {
    const ox = o.sides ? (i % 2 ? 900 : -900) : gx, oy = o.sides ? 0 : gy;
    const p = eo(seg(t, t0 + i * 0.16, t0 + i * 0.16 + 0.5)); if (p <= 0) return;
    art(x + ox * (1 - p), y + oy * (1 - p) + Math.sin(t * 2 + i * 1.7) * 7, 370, 290, { v: i, rot: r + (1 - p) * 0.5 * (i % 2 ? 1 : -1), a: o.a ?? 1 });
  });
  add({ id: 'S01', at: 0, note: 'headline; four pictures fly in from four sides; question tag drops at "stock"; drifting roll',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(505, 575, p), y: 950, z: lerp(1.0, 1.06, eio(p)), r: lerp(-0.014, 0.012, p) }; },
    draw(lt, d, t) {
      K.bg(t);
      const l1 = eob(seg(lt, 0.0, 0.4)), l2 = eob(seg(lt, 0.18, 0.62));
      ctx.save(); ctx.translate(540, 350); ctx.scale(l1, l1); K.text('Can you sell', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
      gradTitle('AI pictures?', 470, 112, l2);
      grid(t, 0.15, { sides: true });
      const q = seg(t, W0.stock - 0.1, W0.stock + 0.35);
      if (q > 0) tag('as stock photos?', 540, lerp(700, 930, eob(q)), 52, eob(q), clamp(q * 3), Math.sin(t * 3) * 0.04 - 0.04);
      K.burst(540, 930, seg(t, W0.photos, W0.photos + 0.7), 10, 330, 3);
      K.pip(540, 1362, 0.66, { t, look: Math.sin(t * 1.5), lookY: -0.8 });
    } });
  cue(0.05, 'pop', { gain: 0.5 }); [0, 1, 2, 3].forEach((i) => cue(0.2 + i * 0.16, 'whoosh', { gain: 0.35 })); cue(W0.stock, 'thud', { gain: 0.55 }); cue(W0.photos, 'pop', { gain: 0.55 });

  // ── 2a · "On Adobe Stock, you can": name tile, one picture goes up into the shelf ──
  {
    const st = cut(1), mid = W1.only - 0.08;
    add({ id: 'S02', at: st, note: 'Adobe Stock name tile rises; a picture floats up into it; big "yes, you can" tag spins in; tilt-up camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1060, 890, eo(p)), z: lerp(1.08, 1.0, eo(p)), r: lerp(0.018, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const a = eo(seg(t, W1.adobe - 0.2, W1.adobe + 0.3));
        K.tile('Adobe Stock', 540, lerp(900, 500, a), 1.35, { by: 'stock picture library', w: 580, a: clamp(a * 2.5) });
        const up = eio(seg(t, W1.adobe + 0.1, W1.can + 0.2));
        art(540, lerp(1500, 930, up), 520, 390, { v: 0, rot: (1 - up) * -0.25 });
        if (up > 0 && up < 1) K.chevrons(540, lerp(1500, 930, up) + 190, t, 0.8);
        const y = seg(t, W1.can - 0.1, W1.can + 0.35);
        if (y > 0) tag('yes, you can', 540, 1300, 62, eob(y), clamp(y * 3), (1 - eo(y)) * -1.2 - 0.04);
        K.burst(830, 1210, seg(t, W1.can + 0.1, W1.can + 0.8), 7, 110, 8); K.burst(250, 1390, seg(t, W1.can + 0.2, W1.can + 0.9), 7, 110, 19);
      } });
    cue(st, 'whoosh'); cue(W1.adobe, 'pop', { gain: 0.5 }); cue(W1.adobe + 0.15, 'slide', { dur: 0.6, gain: 0.45 }); cue(W1.can, 'pop', { gain: 0.7 }); cue(W1.can + 0.15, 'sparkle', { dur: 0.5, gain: 0.5 });

    // ── 2b · "but only if you play by the rules": a gate of four locked rule bars slams over the picture ──
    add({ id: 'S03', at: mid, note: 'four locked rule bars slam over the picture one by one; shake; "play by the rules" tag; zoom-out with shake',
      cam: (lt, d, t) => { const a = t - (W1.rules); return { x: lerp(580, 540, eo(lt / d)), y: 930, z: lerp(1.12, 1.0, eo(clamp(lt / 0.9))), r: 0, dx: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 48) * 14 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        K.tile('Adobe Stock', 540, 440, 1.2, { by: 'stock picture library', w: 580 });
        art(540, 920, 680, 640, { v: 0 });
        for (let i = 0; i < 4; i++) {
          const x0 = mid + 0.1 + i * 0.24, p = seg(t, x0, x0 + 0.3); if (p <= 0) continue;
          const y = 685 + i * 156, dir = i % 2 ? 1 : -1;
          ctx.save(); ctx.translate(540 + dir * (1 - eo(p)) * 950, y);
          K.glass(-370, -62, 740, 124, 38, { blur: 24, dy: 8, edge: K.rgba(C.coral, 0.7) });
          K.text('RULE ' + (i + 1), -320, 3, 44, C.paper);
          ctx.strokeStyle = C.dim; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(290, -12, 16, Math.PI, 0); ctx.stroke(); rr(265, -12, 50, 40, 10); ctx.fillStyle = C.dim; ctx.fill();
          K.text(['tool terms', 'clean words', 'no glitches', 'AI label'][i], -90, 3, 40, C.violetLight, { ui: true, w: 700 });
          ctx.restore();
        }
        const q = seg(t, W1.play - 0.05, W1.play + 0.35);
        if (q > 0) tag('if you follow the rules', 540, 1390, 46, eob(q), clamp(q * 3), 0.03);
      } });
    [0, 1, 2, 3].forEach((i) => cue(mid + 0.35 + i * 0.24, 'thud', { gain: 0.4 })); cue(mid, 'whoosh', { gain: 0.5 }); cue(W1.play, 'pop', { gain: 0.55 });
  }

  // ── 3 · step one: the tool's terms page unrolls, a magnifier finds the line ──
  {
    const st = cut(2), PX = 170, PY = 610, PW = 740;
    add({ id: 'S04', at: st, note: 'step 1 pill flips in; a terms page unrolls downward; magnifier scans to the line "can I sell it?"; coral highlight; step 1 unlocks; slow pan',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(505, 575, eio(p)), y: lerp(940, 920, p), z: lerp(1.0, 1.045, eio(p)), r: lerp(0.01, -0.008, p) }; },
      draw(lt, d, t) {
        header(t);
        const un = eo(seg(t, st + 0.2, W2.check + 0.35)), h = 700 * un;
        if (h > 30) {
          ctx.save(); ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; rr(PX, PY, PW, h, 36); ctx.fillStyle = C.paper; ctx.fill(); ctx.restore();
          ctx.save(); rr(PX, PY, PW, h, 36); ctx.clip();
          K.text('Your AI tool: Terms', PX + 48, PY + 76, 48, C.ink);
          rr(PX + 48, PY + 128, PW - 96, 6, 3); ctx.fillStyle = K.rgba(C.ink, 0.15); ctx.fill();
          [0.9, 0.72, 0.84, 0, 0.8, 0.62, 0.88].forEach((f, i) => { if (!f) return; rr(PX + 48, PY + 175 + i * 68, (PW - 96) * f, 22, 11); ctx.fillStyle = K.rgba(C.ink, 0.22); ctx.fill(); });
          const hi = eo(seg(t, W2.terms + 0.15, W2.sell + 0.15)), ly = PY + 175 + 3 * 68 + 11;
          ctx.fillStyle = K.rgba(C.coral, 0.12); rr(PX + 34, ly - 44, PW - 68, 88, 22); ctx.fill();
          ctx.fillStyle = K.rgba(C.coral, 0.45); rr(PX + 34, ly - 44, (PW - 68) * hi, 88, 22); ctx.fill();
          K.text('Can I sell what it makes?', PX + 56, ly + 2, 42, C.ink, { a: seg(t, W2.terms - 0.2, W2.terms + 0.2) });
          ctx.restore();
          if (un < 1) { rr(PX - 20, PY + h - 22, PW + 40, 44, 22); ctx.fillStyle = C.violetLight; ctx.fill(); }
        }
        const m = seg(t, W2.check, W2.check + 0.3), mv = eio(seg(t, W2.check, W2.terms + 0.2)), mv2 = eio(seg(t, W2.sell - 0.05, W2.makes));
        if (m > 0) K.magnifier(lerp(300, 720, mv) + mv2 * 40, lerp(740, 890, mv) + mv2 * 200, eob(m) * 0.95, 1);
        K.burst(540, 890, seg(t, W2.sell + 0.1, W2.sell + 0.8), 9, 300, 4);
        chip('read the terms', 540, 1420, t, W2.terms - 0.05, -0.04, 'eye');
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 0.7, gain: 0.55 }); cue(W2.check, 'pop', { gain: 0.5 }); cue(W2.terms, 'pop', { gain: 0.5 }); cue(W2.terms + 0.15, 'zip', { dur: 0.5, gain: 0.5 }); unlockCue(UT[0]);
  }

  // ── 4a · step two: three risky words get knocked out of the prompt ──
  {
    const st = cut(3), mid = W3.out + 0.05;
    const ITEMS = [['artist names', W3.artist, 790], ['real people', W3.real, 950], ['brands', W3.brands, 1110]];
    add({ id: 'S05', at: st, note: 'step 2 pill drops with a shockwave; three word cards enter each differently and get stamped with a coral cross; rolling push',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 525, p), y: lerp(900, 930, p), z: lerp(1.0, 1.045, eio(p)), r: Math.sin(p * 3.14) * -0.016 }; },
      draw(lt, d, t) {
        header(t);
        K.text('Leave these out:', 540, 650, 50, C.paper, { align: 'center', a: seg(lt, 0.05, 0.3) });
        ITEMS.forEach(([, at, y], i) => { const a = seg(lt, 0.15 + i * 0.1, 0.4 + i * 0.1) * (1 - seg(t, at - 0.2, at)); if (a > 0) { ctx.save(); ctx.globalAlpha *= a; ctx.setLineDash([18, 14]); rr(180, y - 64, 720, 128, 40); ctx.strokeStyle = K.rgba(C.violetLight, 0.45); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); } });
        ITEMS.forEach(([s, at, y], i) => {
          const p = seg(t, at - 0.2, at + 0.2); if (p <= 0) return;
          ctx.save(); ctx.translate(540, y);
          if (i === 0) ctx.translate(-(1 - eo(p)) * 900, 0);
          if (i === 1) { ctx.scale(eob(p), eob(p)); }
          if (i === 2) { ctx.translate((1 - eo(p)) * 900, 0); ctx.rotate((1 - eo(p)) * 0.5); }
          const x = seg(t, at + 0.22, at + 0.48), sh = x > 0 && x < 1 ? Math.sin(x * 30) * 10 * (1 - x) : 0;
          ctx.translate(sh, 0);
          K.glass(-360, -64, 720, 128, 40, { blur: 26, dy: 10, edge: K.rgba(C.coral, 0.3 + 0.6 * x) });
          K.text(s, -300, 3, 56, C.paper);
          const sk = eo(seg(t, at + 0.3, at + 0.6));
          if (sk > 0) { ctx.font = '800 56px Sora'; const w = ctx.measureText(s).width; ctx.fillStyle = C.coral; rr(-308, -1, (w + 16) * sk, 10, 5); ctx.fill(); }
          cross(285, 0, 38, x);
          ctx.restore();
        });
        K.pip(540, 1278, 0.5, { t, look: 0, lookY: -1 });
        chip('keep them out', 540, 1450, t, W3.out - 0.2, 0.04, 'pen', 1);
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.32, 'thud', { gain: 0.6 }); ITEMS.forEach(([, at], i) => { cue(at - 0.15, i === 1 ? 'pop' : 'slide', { dur: 0.3, gain: 0.5 }); cue(at + 0.25, 'thud', { gain: 0.5 }); });

    // ── 4b · prompt, title, keywords: three fields light up one by one ──
    const F = [['PROMPT', 'a quiet mountain sunset', W3.prompt], ['TITLE', 'Sunset over violet hills', W3.title], ['KEYWORDS', 'sunset, hills, calm sky', W3.keys]];
    add({ id: 'S06', at: mid, note: 'an upload sheet with three fields; each lights up on its word and clean text types in; step 2 unlocks; diagonal drift',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 560, eo(p)), y: lerp(1000, 910, eo(p)), z: lerp(1.05, 1.015, p), r: lerp(0.016, -0.006, eo(p)) }; },
      draw(lt, d, t) {
        header(t);
        const inP = eo(seg(lt, 0, 0.35));
        ctx.save(); ctx.translate(0, (1 - inP) * 500); ctx.globalAlpha *= clamp(0.3 + inP);
        K.glass(150, 610, 780, 700, 48, { blur: 50, dy: 20, top: '#2D2358', bot: '#1F1745' });
        F.forEach(([lab, val, at], i) => {
          const y = 660 + i * 210, on = seg(t, at - 0.12, at + 0.18);
          rr(190, y, 700, 180, 34); ctx.fillStyle = K.rgba(C.deep, 0.75); ctx.fill();
          ctx.strokeStyle = on > 0 ? K.rgba(C.coral, 0.35 + 0.65 * eo(on)) : 'rgba(245,243,255,0.12)'; ctx.lineWidth = on > 0 ? 5 : 2; ctx.stroke();
          K.text(lab, 230, y + 50, 32, on > 0 ? C.coralLight : C.dim, { ui: true, w: 700 });
          const tp = seg(t, at - 0.05, at + 0.35), sh = val.slice(0, Math.round(val.length * tp));
          if (tp > 0) K.text(sh, 230, y + 118, 42, C.paper, { ui: true, w: 700 });
          else { rr(230, y + 106, 360 - i * 40, 20, 10); ctx.fillStyle = K.rgba(C.violetLight, 0.2); ctx.fill(); }
          if (on > 0 && on < 1) K.burst(850, y + 50, on, 6, 80, i * 3);
        });
        ctx.restore();
        chip('prompt · title · keywords', 540, 1420, t, W3.keys - 0.15, -0.03, '', 2);
      } });
    cue(mid, 'whoosh', { gain: 0.5 }); F.forEach(([, , at]) => { cue(at - 0.1, 'pop', { gain: 0.5 }); cue(at + 0.05, 'tock', { gain: 0.35 }); }); unlockCue(UT[1]);
  }

  // ── 5a · step three: zoom in and hunt ──
  {
    const st = cut(4), mid = W4.hand - 0.25;
    add({ id: 'S07', at: st, note: 'step 3 pill slams down; a picture of someone waving; magnifier circles hunting, "zoom in" brackets close in; handheld sway',
      cam: (lt, d, t) => ({ x: 540 + Math.sin(t * 2.1) * 20, y: 930 + Math.cos(t * 1.7) * 16, z: lerp(1.0, 1.045, eio(lt / d)), r: Math.sin(t * 1.4) * 0.01 }),
      draw(lt, d, t) {
        header(t);
        const p = eob(seg(lt, 0.1, 0.55));
        ctx.save(); ctx.translate(540, 970); ctx.scale(p, p);
        art(0, 0, 760, 600, { v: 2 });
        ctx.save(); rr(-380, -300, 760, 600, 20); ctx.clip(); hand(60, 150, 0.52); ctx.restore();
        ctx.restore();
        const z = seg(t, W4.zoom - 0.05, W4.zoom + 0.4);
        if (z > 0) { const k = lerp(1.35, 1, eo(z)); ctx.save(); ctx.translate(600, 1010); ctx.scale(k, k); ctx.globalAlpha *= clamp(z * 3); ctx.strokeStyle = C.coral; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; [[-1, -1], [1, -1], [1, 1], [-1, 1]].forEach(([a, b]) => { ctx.beginPath(); ctx.moveTo(a * 220, b * 220 - b * 70); ctx.lineTo(a * 220, b * 220); ctx.lineTo(a * 220 - a * 70, b * 220); ctx.stroke(); }); ctx.restore(); }
        const h = seg(t, W4.hunt - 0.15, mid);
        if (h > 0) K.magnifier(600 + Math.cos(h * 5.5) * 190 * (1 - h * 0.7), 960 + Math.sin(h * 5.5) * 170 * (1 - h * 0.7), 1.05 * eob(clamp(h * 4)), 1);
        chip('zoom right in', 540, 1420, t, W4.zoom, -0.04, 'eye');
      } });
    cue(st, 'zip', { dur: 0.35 }); cue(st + 0.2, 'thud', { gain: 0.6 }); cue(W4.zoom, 'whoosh', { gain: 0.6 }); cue(W4.hunt, 'slide', { dur: 0.8, gain: 0.45 }); cue(W4.mist, 'tock', { gain: 0.4 });

    // ── 5b · a hand with an extra finger: count to six ──
    add({ id: 'S08', at: mid, note: 'hard zoom into the hand; numbers pop on each finger, the sixth turns coral on "extra"; step 3 unlocks; punch-in settling',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(930, 950, p), z: lerp(1.2, 1.0, eo(clamp(lt / 0.45))) + 0.03 * p, r: lerp(-0.035, 0.008, eo(clamp(lt / 0.8))) }; },
      draw(lt, d, t) {
        header(t);
        ctx.save(); ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20; rr(140, 590, 800, 740, 44); ctx.fillStyle = '#3B2A7A'; ctx.fill(); ctx.restore();
        ctx.save(); rr(140, 590, 800, 740, 44); ctx.clip();
        circle(235, 690, 78, K.rgba(C.coral, 0.8));
        const n = lerp(0, 5, seg(t, mid + 0.15, W4.extra - 0.05)) + seg(t, W4.extra, W4.extra + 0.25);
        hand(575, 1060 + Math.sin(t * 2) * 5, 0.98, { n, hi: seg(t, W4.extra, W4.extra + 0.25) });
        ctx.restore();
        rr(140, 590, 800, 740, 44); ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.stroke();
        K.burst(800, 850, seg(t, W4.extra + 0.05, W4.extra + 0.8), 10, 180, 11);
        chip('extra finger? redo', 540, 1420, t, W4.extra + 0.05, 0.04, '', 1);
      } });
    cue(mid, 'whoosh'); for (let k = 0; k < 5; k++) cue(mid + 0.2 + k * 0.17, 'tock', { gain: 0.4 }); cue(W4.extra + 0.05, 'thud', { gain: 0.6 }); unlockCue(UT[2]);
  }

  // ── 6 · step four: upload, then tick the box ──
  {
    const st = cut(5);
    add({ id: 'S09', at: st, note: 'step 4 pill rises with chevrons; upload sheet: bar fills at "upload", a cursor taps the box at "tick", label lights at "generative"; step 4 unlocks, ring full; low push',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(580, 530, eio(p)), y: lerp(1060, 920, eo(clamp(lt / 1.6))), z: lerp(1.0, 1.045, eio(p)), r: lerp(-0.012, 0.008, p) }; },
      draw(lt, d, t) {
        header(t);
        const sl = eo(seg(lt, 0.1, 0.6));
        ctx.save(); ctx.translate((1 - sl) * 950, 0);
        K.glass(150, 600, 780, 720, 48, { blur: 50, dy: 20, top: '#2D2358', bot: '#1F1745' });
        art(540, 805, 400, 290, { v: 0 });
        const up = eio(seg(t, W5.upload - 0.4, W5.upload + 0.4));
        rr(220, 995, 640, 30, 15); ctx.fillStyle = K.rgba(C.deep, 0.85); ctx.fill();
        if (up > 0) { const g = ctx.createLinearGradient(220, 0, 860, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); rr(220, 995, Math.max(30, 640 * up), 30, 15); ctx.fillStyle = g; ctx.fill(); }
        K.text(up < 1 ? 'uploading…' : 'uploaded', 540, 1062, 30, C.dim, { ui: true, align: 'center' });
        const tk = seg(t, W5.box - 0.05, W5.box + 0.3), glowA = seg(t, W5.made, W5.gen + 0.2);
        rr(190, 1120, 700, 160, 36); ctx.fillStyle = K.rgba(C.deep, 0.75); ctx.fill(); ctx.strokeStyle = K.rgba(C.coral, 0.25 + 0.75 * Math.max(glowA, seg(t, W5.tick, W5.tick + 0.2))); ctx.lineWidth = 5; ctx.stroke();
        ctx.save(); ctx.translate(278, 1200); const k = 1 + 0.2 * Math.sin(Math.PI * tk); ctx.scale(k, k);
        rr(-44, -44, 88, 88, 22); ctx.fillStyle = tk > 0 ? C.violet : 'rgba(245,243,255,0.08)'; ctx.fill(); ctx.strokeStyle = C.paper; ctx.lineWidth = 6; ctx.stroke();
        if (tk > 0) { ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-22, 2); const a = clamp(tk * 2), b = clamp(tk * 2 - 1); ctx.lineTo(lerp(-22, -6, a), lerp(2, 20, a)); if (b > 0) ctx.lineTo(lerp(-6, 24, b), lerp(20, -18, b)); ctx.stroke(); }
        ctx.restore();
        K.text('Created using', 356, 1174, 42, C.paper);
        K.text('generative AI tools', 356, 1230, 42, glowA > 0.5 ? C.coralLight : C.paper);
        ctx.restore();
        const cp = eio(seg(t, W5.tick - 0.4, W5.box - 0.05)), ca = seg(t, W5.tick - 0.4, W5.tick - 0.2) * (1 - seg(t, W5.made, W5.made + 0.3));
        if (ca > 0) { ctx.save(); ctx.translate(lerp(760, 296, cp), lerp(1420, 1214, cp)); ctx.globalAlpha *= ca; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 86); ctx.lineTo(22, 66); ctx.lineTo(40, 104); ctx.lineTo(60, 94); ctx.lineTo(42, 58); ctx.lineTo(70, 56); ctx.closePath(); ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.lineJoin = 'round'; ctx.strokeStyle = C.ink; ctx.stroke(); ctx.restore(); }
        if (t > W5.box - 0.05 && t < W5.box + 0.9) K.ripple(278, 1200, t - W5.box, 1 - seg(t, W5.box + 0.5, W5.box + 0.9));
        chip('always label it', 540, 1420, t, W5.gen - 0.1, -0.04, 'pen', 3);
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(W5.upload - 0.35, 'slide', { dur: 0.7, gain: 0.5 }); cue(W5.box, 'tock', { gain: 0.8 }); cue(W5.box + 0.1, 'pop', { gain: 0.6 }); cue(W5.gen - 0.1, 'pop', { gain: 0.4 }); unlockCue(UT[3]);
  }

  // ── 7 · don't flood it: copies multiply ──
  const cell = (i) => [219 + (i % 4) * 214, 685 + Math.floor(i / 4) * 188];
  const ORDER = [5, 6, 9, 10, 1, 4, 14, 7, 2, 13, 8, 11, 0, 15, 3, 12];
  const titles = (lt) => { ctx.save(); const p = eob(seg(lt, 0, 0.4)); ctx.translate(540, 380); ctx.scale(p, p); K.text("Don't flood it", 0, 0, 80, C.paper, { align: 'center' }); ctx.restore(); K.text('with near copies', 540, 480, 46, C.violetLight, { align: 'center', a: seg(lt, 0.2, 0.5) }); };
  {
    const st = cut(6);
    add({ id: 'S10', at: st, note: 'one picture splits into sixteen near copies that multiply outward, faster on "copies"; steady pull-back with roll',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(920, 940, p), z: lerp(1.3, 1.0, eio(clamp(p * 1.15))), r: lerp(0.05, -0.012, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t); titles(lt);
        ORDER.forEach((c, k) => {
          const t0 = k === 0 ? st : lerp(W6.flood - 0.1, W6.pic + 0.2, Math.pow((k - 1) / 15, 0.75)), p = seg(t, t0, t0 + 0.28); if (p <= 0) return;
          const [x, y] = cell(c), [ox, oy] = cell(5);
          art(lerp(ox, x, eo(p)), lerp(oy, y, eo(p)), 178, 140, { v: 0, rot: (rnd(c) - 0.5) * 0.09 + Math.sin(t * 5 + c) * 0.012 });
        });
        const n = ORDER.filter((c, k) => k === 0 || t > lerp(W6.flood - 0.1, W6.pic + 0.2, Math.pow((k - 1) / 15, 0.75))).length;
        tag('copies: ' + n, 540, 1420, 48, 1, seg(t, W6.flood, W6.flood + 0.3), -0.03);
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 10; k++) cue(W6.flood + k * 0.2, 'pop', { gain: 0.22 + k * 0.025 });

    const s2 = cut(7);
    add({ id: 'S11', at: s2, note: 'copies grey out, a big SPAM stamp slams down at "spam" with shake, copies drop away; stamp-side tilt',
      cam: (lt, d, t) => { const a = t - W7.spam; return { x: lerp(500, 540, eo(lt / d)), y: 930, z: lerp(1.0, 1.05, eio(lt / d)), r: lerp(-0.012, 0.016, lt / d), dx: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 52) * 16 : 0, dy: a > 0 ? Math.exp(-7 * a) * Math.cos(a * 43) * 14 : 0 }; },
      draw(lt, d, t) {
        K.bg(t); titles(1 + lt);
        const grey = seg(t, s2 + 0.1, W7.spam);
        for (let c = 0; c < 16; c++) {
          const [x, y] = cell(c), fall = c === 5 ? 0 : Math.max(0, t - W7.spam - 0.25 - rnd(c) * 0.3);
          art(x, y + fall * fall * 1500, 178, 140, { v: 0, rot: (rnd(c) - 0.5) * 0.09 + fall * (rnd(c + 4) - 0.5) * 5 });
          if (grey > 0 && c !== 5) { ctx.save(); ctx.translate(x, y + fall * fall * 1500); ctx.rotate((rnd(c) - 0.5) * 0.09 + fall * (rnd(c + 4) - 0.5) * 5); rr(-101, -82, 202, 164, 30); ctx.fillStyle = K.rgba(C.deep, 0.55 * clamp(grey * 1.6 - c * 0.04)); ctx.fill(); ctx.restore(); }
        }
        const p = seg(t, W7.spam - 0.12, W7.spam + 0.08);
        if (p > 0) { ctx.save(); ctx.translate(540, 967); ctx.rotate(-0.16); const k = lerp(3, 1, eo(p)); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 2.5); rr(-300, -112, 600, 224, 36); ctx.fillStyle = K.rgba(C.deep, 0.94); ctx.fill(); ctx.strokeStyle = C.coral; ctx.lineWidth = 16; ctx.stroke(); K.text('SPAM', 0, 8, 140, C.coral, { align: 'center' }); ctx.restore(); }
        tag('quality beats quantity', 540, 1420, 42, eob(seg(t, W7.spam + 0.1, W7.spam + 0.45)), seg(t, W7.spam + 0.1, W7.spam + 0.25), 0.03);
      } });
    cue(s2, 'zip', { dur: 0.5, gain: 0.5 }); cue(W7.spam, 'thud'); cue(W7.spam + 0.35, 'slide', { dur: 0.5, gain: 0.5 });
  }

  // ── 8 · loop: no sale promised, a friend asks the opening question ──
  {
    const st = cut(8), mid = W8.now - 0.05;
    add({ id: 'S12', at: st, note: 'one good picture with a blank price tag swinging; "no sale promised"; slow push under a spotlight',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(590, 520, eio(p)), y: lerp(880, 940, p), z: lerp(1.0, 1.09, eio(p)), r: 0 }; },
      draw(lt, d, t) {
        K.bg(t); K.spot(540, 0.8 * eo(seg(lt, 0, 0.5)));
        const p = eo(seg(lt, 0, 0.45));
        art(540, lerp(300, 830, p), 600, 460, { v: 0, rot: -0.03 + Math.sin(t * 1.8) * 0.012 });
        const q = seg(t, W8.sale - 0.35, W8.sale);
        if (q > 0) { ctx.save(); ctx.translate(780, 1055); ctx.rotate(Math.sin((t - W8.sale) * 5) * 0.18 * Math.exp(-(t - W8.sale + 0.35)) + 0.16); ctx.scale(eob(q), eob(q)); ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -30); ctx.lineTo(0, 40); ctx.stroke(); K.glass(-85, 40, 170, 150, 28, { blur: 20, dy: 8, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.coral, 0.8) }); circle(0, 62, 9, C.paper); K.text('?', 0, 125, 80, C.coralLight, { align: 'center' }); ctx.restore(); }
        if (q > 0) tag('no sale promised', 540, 1360, 52, eob(q), clamp(q * 3), -0.03);
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'sparkle', { dur: 0.5, gain: 0.35 }); cue(W8.sale - 0.2, 'pop', { gain: 0.6 });

    add({ id: 'S13', at: mid, note: 'Pip and a friend bubble: "Can I sell AI pictures?" pops on "friend"; the four hook pictures fly back in; sweeping pull-out to the opening layout',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 505, eo(p)), y: lerp(1030, 950, eio(p)), z: lerp(1.14, 1.0, eio(p)), r: lerp(0.025, -0.014, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        grid(t, mid + 0.02, { sides: true });
        const q = seg(t, W8.friend - 0.15, W8.friend + 0.25);
        const l = eob(seg(lt, 0.05, 0.45));
        ctx.save(); ctx.translate(540, 350); ctx.scale(l, l); K.text('Now you know', 0, 0, 80, C.paper, { align: 'center' }); ctx.restore();
        gradTitle('what to say', 462, 92, eob(seg(lt, 0.25, 0.65)));
        if (q > 0) { ctx.save(); ctx.translate(540, 925); ctx.scale(eob(q), eob(q)); ctx.rotate(-0.025); K.glass(-400, -84, 800, 168, 70, { blur: 50, dy: 20, top: '#5A45A8', bot: '#3A2A78', edge: K.rgba(C.paper, 0.6) }); ctx.beginPath(); ctx.moveTo(220, 80); ctx.lineTo(300, 150); ctx.lineTo(300, 78); ctx.closePath(); ctx.fillStyle = '#3A2A78'; ctx.fill(); K.text('Can I sell AI pictures?', 0, 4, 54, C.white, { align: 'center' }); ctx.restore(); }
        K.pip(lerp(1250, 800, eo(seg(lt, 0.2, 0.8))), 1362, 0.66, { t, look: -1, lookY: -0.7, happy: t > W8.friend ? 1 : 0, wave: seg(t, W8.friend, W8.friend + 0.3) });
      } });
    cue(mid, 'whoosh', { gain: 0.6 }); [0, 1, 2, 3].forEach((i) => cue(mid + 0.08 + i * 0.16, 'slide', { dur: 0.25, gain: 0.35 })); cue(W8.friend, 'pop', { gain: 0.7 }); cue(W8.asks + 0.1, 'sparkle', { dur: 0.7, gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
