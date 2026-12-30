// CAN YOU SELL AI DESIGNS ON A T-SHIRT? Glow Steps episode: the shot list.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const BOARD = { x: 80, y: 330, w: 920, h: 760 };
const rowTop = (i) => 450 + i * 210, rowMid = (i) => [540, rowTop(i) + 90];
const STEPS = [
  { t: 'Clear the rights', s: "you're responsible" },
  { t: "Don't count on owning it", s: 'AI art may get no copyright' },
  { t: 'Be honest', s: "don't claim human made" },
];

function fitText(str, x, y, max, size, color, o = {}) {
  ctx.save(); ctx.font = `${o.w ?? (o.ui ? 600 : 800)} ${size}px ${o.ui ? 'Inter' : 'Sora'}`;
  const w = ctx.measureText(str).width, s = Math.min(1, max / w); ctx.restore();
  K.text(str, x, y, size * s, color, o);
}
function lockI(x, y) {
  ctx.save(); ctx.translate(x, y); ctx.strokeStyle = C.dim; ctx.lineWidth = 7; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -8, 15, Math.PI, 0); ctx.stroke(); rr(-23, -6, 46, 36, 10); ctx.fillStyle = C.dim; ctx.fill(); circle(0, 12, 5, C.ink); ctx.restore();
}
function checkI(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 30, C.mint);
  ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore();
}
/** step row i (0..2). u: 0 locked → 1 unlocked */
function stepRow(i, u) {
  const x = 110, w = 860, h = 180, y = rowTop(i), cx = x + w / 2, cy = y + h / 2, pop = u > 0 && u < 1 ? 1 + 0.06 * Math.sin(Math.PI * eo(u)) : 1;
  ctx.save(); ctx.translate(cx, cy); ctx.scale(pop, pop); ctx.translate(-cx, -cy);
  if (u < 1) {
    ctx.save(); ctx.globalAlpha *= 1 - eo(u);
    rr(x, y, w, h, 40); ctx.fillStyle = 'rgba(245,243,255,0.05)'; ctx.fill(); ctx.strokeStyle = 'rgba(245,243,255,0.1)'; ctx.lineWidth = 2; ctx.stroke();
    K.text(String(i + 1), x + 70, cy + 2, 70, C.dimmer, { align: 'center' });
    rr(x + 150, cy - 34, 360, 26, 13); ctx.fillStyle = 'rgba(245,243,255,0.1)'; ctx.fill();
    rr(x + 150, cy + 10, 230, 20, 10); ctx.fillStyle = 'rgba(245,243,255,0.07)'; ctx.fill();
    lockI(x + w - 80, cy); ctx.restore();
  }
  if (u > 0) {
    ctx.save(); ctx.globalAlpha *= eo(u);
    K.glass(x, y, w, h, 40, { blur: 30, dy: 10, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.45) });
    K.text(String(i + 1), x + 70, cy + 2, 70, C.paper, { align: 'center' });
    fitText(STEPS[i].t, x + 150, cy - 22, 560, 46, C.paper);
    fitText(STEPS[i].s, x + 150, cy + 34, 560, 28, C.dim, { ui: true });
    checkI(x + w - 80, cy, 0.4 + 0.6 * eob(clamp(u * 1.4)));
    ctx.restore();
  }
  ctx.restore();
}
function heroRow(i, p) {
  const [mx, my] = rowMid(i);
  ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.rot || 0); ctx.scale(p.sx, p.sy); ctx.translate(-mx, -my); ctx.globalAlpha *= p.a ?? 1;
  if (p.clipW != null) { ctx.beginPath(); ctx.rect(mx - 480, my - 120, 960 * p.clipW, 240); ctx.clip(); }
  stepRow(i, 1); ctx.restore();
}
function board(t, lt, o) {
  K.bg(t);
  ctx.save(); ctx.translate(0, 0);
  K.glass(BOARD.x, BOARD.y, BOARD.w, BOARD.h, 48, { blur: 70, dy: 28, top: C.plum, bot: '#1F1740' });
  K.text('your AI tee checklist', 130, 392, 30, C.dim, { ui: true });
  for (let i = 0; i < 3; i++) stepRow(i, o.open.includes(i) ? 1 : i === o.cur ? (o.rowU ?? 0) : 0);
  const rin = eob(clamp((lt + 0.3) / 0.4));
  ctx.save(); ctx.translate(160, 170); ctx.scale(rin, rin); ctx.translate(-160, -170);
  K.ring(160, 170, 70, 3, o.done ?? 0, String(o.label ?? 3), o.pulse ?? 0); ctx.restore();
  K.text('sell AI tees safely', 270, 148, 50, C.paper, { a: rin });
  K.text('three steps', 270, 202, 28, C.dim, { ui: true, a: rin });
  K.pip(940, 178, 0.55, { t, look: -1, lookY: 0.6, happy: o.happy ?? 0 });
  ctx.restore();
}

// ── drawings ──
function teePath() {
  ctx.beginPath(); ctx.moveTo(-70, -200); ctx.quadraticCurveTo(0, -150, 70, -200); ctx.lineTo(170, -160); ctx.lineTo(262, -40); ctx.lineTo(190, 12);
  ctx.lineTo(150, -40); ctx.lineTo(150, 210); ctx.lineTo(-150, 210); ctx.lineTo(-150, -40); ctx.lineTo(-190, 12); ctx.lineTo(-262, -40); ctx.lineTo(-170, -160); ctx.closePath();
}
function art(p, t) { // the "AI design": a glowing gradient badge with a star
  if (p <= 0) return; const s = eob(clamp(p));
  ctx.save(); ctx.translate(0, 8); ctx.scale(s, s);
  const g = ctx.createLinearGradient(-90, -90, 90, 90); g.addColorStop(0, C.coral); g.addColorStop(1, C.violetLight);
  ctx.shadowColor = K.rgba(C.coral, 0.6); ctx.shadowBlur = 30; rr(-92, -92, 184, 184, 54); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  K.spark(0, 0, 62, 1, Math.sin(t * 1.5) * 0.15, C.paper); K.spark(52, -52, 20, 0.9, 0.3, C.paper); K.spark(-54, 54, 14, 0.8, 0.1, C.paper);
  ctx.restore();
}
/** t-shirt. o: { art 0..1, a, tag 0..1 } */
function tee(x, y, s, t, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1;
  ctx.shadowColor = 'rgba(8,5,30,0.55)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
  const g = ctx.createLinearGradient(0, -200, 0, 210); g.addColorStop(0, '#4A3A8E'); g.addColorStop(1, '#2F2360');
  teePath(); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  teePath(); ctx.strokeStyle = 'rgba(245,243,255,0.28)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.beginPath(); ctx.moveTo(-70, -200); ctx.quadraticCurveTo(0, -150, 70, -200); ctx.strokeStyle = K.rgba(C.deep, 0.7); ctx.lineWidth = 10; ctx.stroke();
  if (!(o.art > 0)) { ctx.save(); ctx.translate(0, 8); ctx.setLineDash([14, 12]); rr(-92, -92, 184, 184, 54); ctx.strokeStyle = K.rgba(C.violetLight, 0.5); ctx.lineWidth = 4; ctx.stroke(); ctx.restore(); }
  art(o.art ?? 0, t);
  if (o.tag > 0) { // hang tag
    const k = eob(clamp(o.tag)); ctx.save(); ctx.translate(150, -150); ctx.rotate(0.35 + Math.sin(t * 3) * 0.04); ctx.scale(k, k);
    ctx.strokeStyle = C.paper; ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(-30, 40); ctx.stroke();
    ctx.shadowColor = 'rgba(8,5,30,0.5)'; ctx.shadowBlur = 20; rr(-30, 30, 230, 84, 20); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent';
    K.text('made with AI', 85, 74, 30, C.ink, { align: 'center' }); ctx.restore();
  }
  ctx.restore();
}
function pkg(x, y, s, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s);
  rr(-60, -48, 120, 96, 14); ctx.fillStyle = '#C9A06A'; ctx.fill(); ctx.strokeStyle = 'rgba(0,0,0,0.25)'; ctx.lineWidth = 3; ctx.stroke();
  rr(-12, -48, 24, 96, 4); ctx.fillStyle = 'rgba(255,255,255,0.55)'; ctx.fill(); ctx.restore();
}
function printer(x, y, s, t, run) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  rr(-80, -20, 160, 80, 20); ctx.fillStyle = C.violetLight; ctx.fill(); rr(-52, -64, 104, 54, 8); ctx.fillStyle = C.paper; ctx.fill();
  rr(-60, 22, 120, 66, 8); ctx.fillStyle = C.paper; ctx.fill();
  ctx.fillStyle = C.coral; for (let i = 0; i < 3; i++) ctx.fillRect(-40, 36 + i * 16, 80 * (0.5 + 0.5 * Math.sin(t * 6 + i + run * 5)), 6);
  circle(56, 10, 7, C.coral); ctx.restore();
}
function node(x, y, label, sub, a, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  K.glass(-420, -130, 840, 260, 48, { blur: 40, dy: 14 });
  K.text(label, -110, -30, 52, C.paper); K.text(sub, -110, 36, 28, C.dim, { ui: true }); ctx.restore();
}
function arrowDown(x, y1, y2, p) {
  ctx.save(); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([2, 18]);
  const yy = lerp(y1, y2, clamp(p)); ctx.beginPath(); ctx.moveTo(x, y1); ctx.lineTo(x, yy); ctx.stroke(); ctx.setLineDash([]);
  if (p > 0.95) { ctx.beginPath(); ctx.moveTo(x - 20, y2 - 22); ctx.lineTo(x, y2); ctx.lineTo(x + 20, y2 - 22); ctx.stroke(); } ctx.restore();
}

const BASE = 1.05, CY = 720, OYI = 1275;   // hero scale, hero height, illustration centre height

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · HOOK ──
  {
    const st = cut(0), ai = Wd('AI', 0) - st, rl = Wd('really', 0) - st;
    add({ id: 'S01', at: st, note: 'headline + big tee spins in; AI art pops on "AI"; "?" bubble; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 600, p), y: 960, z: lerp(1.0, 1.08, eio(p)), r: lerp(-0.016, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.42, 0.82));
        ctx.save(); ctx.translate(540, 290); ctx.scale(l1, l1); K.text('Sell AI designs', 0, 0, 82, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 400); ctx.scale(l2, l2); ctx.font = '800 100px Sora'; const w = ctx.measureText('on a T-shirt?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('on a T-shirt?', 0, 0, 100, g, { align: 'center' }); ctx.restore();
        const p = eob(seg(lt, 0.15, 0.85));
        tee(540, 1000, 1.4 * Math.max(0.01, p), t, { art: seg(lt, ai, ai + 0.4), rot: lerp(-0.6, 0, p) });
        K.burst(540, 1008, seg(lt, ai, ai + 0.9), 12, 260, 3);
        if (lt > rl) K.bubble('?', 850, 650, eob(seg(lt, rl, rl + 0.3)), 1 - seg(lt, ai - 0.1, ai + 0.2));
        K.pip(210, 1450, 0.7, { t, look: 1, lookY: -0.4, happy: lt > ai ? 1 : 0, wave: seg(lt, ai + 0.1, ai + 0.35) });
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(st + 0.55, 'pop', { gain: 0.45 }); cue(st + rl, 'pop', { gain: 0.4 }); cue(st + ai, 'sparkle', { dur: 0.7 });
  }

  // ── 2 · PRINT ON DEMAND: design → print shop → customer ──
  {
    const st = cut(1), pod = Wd('print', 1) - st, wh = Wd('where', 1) - st, ship = Wd('ships', 1) - st, ord = Wd('order', 1) - st;
    add({ id: 'S02', at: st, note: 'three nodes connected by a dashed line; a package rides down; tilt-down camera',
      cam: (lt, d) => { const e = eo(clamp(lt / 1.6)); return { x: 540, y: lerp(1180, 860, e), z: lerp(1.15, 1.0, e), r: lerp(0.03, 0, e) }; },
      draw(lt, d, t) {
        K.bg(t);
        const Y = [560, 880, 1200];
        const a0 = eo(seg(lt, 0.1, 0.5)), a1 = eo(seg(lt, pod - 0.2, pod + 0.25)), a2 = eo(seg(lt, ship - 0.2, ship + 0.25));
        node(540, Y[0], 'Your design', 'made with AI', a0, 0.6 + 0.4 * a0); tee(250, Y[0], 0.28 * Math.max(0.01, a0), t, { art: 1, a: a0 });
        node(540, Y[1], 'Print shop', 'prints on demand', a1, 0.6 + 0.4 * a1); printer(250, Y[1] - 6, 0.7 * Math.max(0.01, a1), t, seg(lt, pod, pod + 2));
        node(540, Y[2], 'Customer', 'order arrives at the door', a2, 0.6 + 0.4 * a2); pkg(250, Y[2], 0.9 * Math.max(0.01, a2), Math.sin(t * 3) * 0.05 * a2);
        arrowDown(540, Y[0] + 140, Y[1] - 140, seg(lt, pod, pod + 0.5)); arrowDown(540, Y[1] + 140, Y[2] - 140, seg(lt, ship - 0.1, ship + 0.5));
        // token travelling
        const q = seg(lt, wh, ord + 0.4);
        if (q > 0 && q < 1) pkg(740, lerp(Y[0], Y[2], eio(q)), 0.5, Math.sin(q * 12) * 0.2);
        const cq = seg(lt, ship, ship + 0.35); if (cq > 0) K.chip('shop ships it', 540, 1470, eob(cq), -0.04 + Math.sin(t * 2) * 0.012, seg(lt, ship, ship + 0.12));
        K.pip(900, 330, 0.5, { t, look: -1, lookY: 0.4, happy: lt > ship ? 1 : 0 });
      } });
    cue(st, 'whoosh'); cue(st + pod, 'pop'); cue(st + pod + 0.3, 'tock', { gain: 0.4 }); cue(st + ship, 'pop'); cue(st + ship + 0.1, 'slide', { dur: 0.4 });
  }

  // ── 3-5 · THE THREE STEPS ──
  const REV = [
    { // flip in from the right with speed lines
      stamp: (p) => ({ x: lerp(-520, 540, eo(p)), y: 640, rot: -0.12 }),
      pose: (p, after, o) => { o.x = lerp(1500, 540, eo(p)); o.rot = lerp(-0.4, 0, eob(p)); o.sx = BASE * Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, 0, eo(p))))); },
      cam: (lt, at) => ({ x: lerp(585, 510, eio(clamp(lt / (at + 1.4)))), y: 960, z: lerp(1.0, 1.06, eio(clamp(lt / (at + 1.4)))), r: lerp(-0.022, 0.004, eo(clamp(lt / (at + 0.8)))) }),
      extras: (lt, at, e0) => { const p = seg(lt, e0, at); if (p > 0 && p < 1) { ctx.save(); ctx.strokeStyle = C.violetLight; ctx.lineCap = 'round'; for (let i = 0; i < 7; i++) { const y = 600 + i * 40 + rnd(i) * 16, x1 = lerp(1500, 540, eo(p)) + 330, len = 220 + rnd(i + 3) * 260; ctx.globalAlpha = 0.5 * (1 - p); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x1 + len, y); ctx.stroke(); } ctx.restore(); } },
      sfx: (st, at, e0) => { cue(st + e0, 'whoosh'); cue(st + at, 'thud'); },
      dockDelay: 1.05,
    },
    { // drop from the top with a bounce and a shockwave
      stamp: (p) => ({ x: 540, y: lerp(-380, 640, eo(p)), rot: 0.08 }),
      pose: (p, after, o) => { o.y = lerp(-260, CY, p * p); if (after > 0) { const b = Math.exp(-5 * after) * Math.abs(Math.sin(after * 11)), sq = Math.exp(-9 * after) * 0.18; o.y = CY - 90 * b; o.sy = BASE * (1 - sq); o.sx = BASE * (1 + sq * 0.6); } },
      cam: (lt, at) => { const a = lt - at; return { x: 540, y: lerp(640, 960, eo(clamp(lt / (at + 0.4)))), z: lerp(1.14, 1.0, eo(clamp(lt / (at + 0.8)))), r: 0, dy: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 46) * 14 : 0 }; },
      extras: (lt, at) => { const p = seg(lt, at, at + 0.7); if (p > 0 && p < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 10 * (1 - p); ctx.globalAlpha = 0.8 * (1 - p); ctx.beginPath(); ctx.ellipse(540, CY + 110, lerp(120, 640, eo(p)), lerp(30, 150, eo(p)), 0, 0, TAU); ctx.stroke(); ctx.restore(); } },
      sfx: (st, at, e0) => { cue(st + e0, 'zip', { dur: 0.45 }); cue(st + at, 'thud'); cue(st + at + 0.35, 'thud', { gain: 0.45 }); },
      dockDelay: 1.05,
    },
    { // written out left to right with a cursor
      stamp: (p) => ({ x: 540, y: 640, sc: lerp(0.4, 1, eob(p)), rot: lerp(-0.45, -0.05, eo(p)) }),
      pose: (p, after, o) => { o.sx = o.sy = BASE * lerp(0.9, 1, eo(p)); o.clipW = eo(p); },
      cam: (lt, at) => ({ x: lerp(500, 570, lt / 4), y: lerp(1040, 900, eio(clamp(lt / 3))), z: lerp(1.0, 1.1, eio(clamp(lt / 3.4))), r: lerp(-0.03, 0.02, eio(clamp(lt / 3.4))) }),
      extras: (lt, at, e0) => { const p = seg(lt, e0, at); if (p > 0 && p < 1) { const cx = 540 - 480 * BASE + 960 * BASE * eo(p); ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 24; ctx.fillStyle = C.coral; ctx.fillRect(cx - 4, CY - 100, 8, 200); ctx.restore(); } },
      sfx: (st, at, e0) => { for (let k = 0; k < 6; k++) cue(st + e0 + (at - e0) * (k / 6), 'tock', { gain: 0.4 }); cue(st + at, 'pop'); },
      dockDelay: 1.0,
    },
  ];

  // illustrations under the hero (y ~ 1250)
  const ILLU = [
    (lt, t, at, w) => { // Printify name tile + terms doc + magnifier
      const q = eob(seg(lt, w.printify - 0.15, w.printify + 0.3));
      const dq = eob(seg(lt, at + 0.1, at + 0.5));
      ctx.save(); ctx.translate(300, OYI - 10); ctx.rotate(-0.1); ctx.scale(dq, dq);
      K.glass(-150, -130, 300, 260, 30, { blur: 30, dy: 10 }); K.text('terms', 0, -88, 36, C.paper, { align: 'center' });
      ctx.fillStyle = 'rgba(245,243,255,0.25)'; for (let i = 0; i < 5; i++) { rr(-110, -40 + i * 30, i === 4 ? 120 : 220, 14, 7); ctx.fill(); } ctx.restore();
      if (q > 0) K.tile('Printify', 700, OYI - 10, q, { w: 460 });
      const m = seg(lt, w.rights, w.sell); if (m > 0) K.magnifier(lerp(240, 330, eio(m)) + Math.sin(lt * 3) * 12, OYI + 10 + Math.sin(lt * 2) * 20, eob(seg(lt, w.rights, w.rights + 0.3)), 1);
    },
    (lt, t, at, w) => { // tee outline with © that gets struck out
      const q = eob(seg(lt, at + 0.1, at + 0.5)); ctx.save(); ctx.translate(540, OYI); ctx.scale(q, q);
      ctx.save(); ctx.scale(0.8, 0.8); teePath(); ctx.fillStyle = 'rgba(245,243,255,0.05)'; ctx.fill(); ctx.setLineDash([16, 14]); ctx.strokeStyle = K.rgba(C.violetLight, 0.6); ctx.lineWidth = 5; ctx.stroke(); ctx.restore();
      ctx.setLineDash([]); circle(0, 0, 70, K.rgba(C.deep, 0.7)); ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(0, 0, 70, 0, TAU); ctx.stroke(); K.text('\u00a9', 0, 4, 84, C.paper, { align: 'center' });
      const sp = eo(seg(lt, w.copyright, w.copyright + 0.35)); if (sp > 0) { ctx.strokeStyle = C.coral; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-90, -90); ctx.lineTo(-90 + 180 * sp, -90 + 180 * sp); ctx.stroke(); }
      ctx.restore();
    },
    (lt, t, at, w) => { // tee with art + "made with AI" tag swings on
      const q = eob(seg(lt, at + 0.1, at + 0.5)); tee(540, OYI, 0.8 * Math.max(0.01, q), t, { art: 1, tag: seg(lt, w.honest, w.honest + 0.5) });
    },
  ];

  const stepShot = (id, idx, n, kw, chip) => {
    const R = REV[n], st = cut(idx), at = Wd(kw, idx) - st, e0 = Math.max(0.05, at - 0.5), dk = at + R.dockDelay;
    const open = [0, 1, 2].filter((r) => r < n), rm = rowMid(n)[1];
    const w = { rights: idx === 2 ? Wd('rights', idx) - st : 0, sell: idx === 2 ? Wd('sell', idx) - st : 0, printify: idx === 2 ? Wd("printify", idx) - st : 0, copyright: idx === 3 ? Wd('copyright', idx) - st : 0, honest: idx === 4 ? Wd('honest', idx) - st : 0 };
    const cat = Wd(chip.word, idx) - st;
    add({ id, at: st, note: `step ${n + 1}: own reveal + camera`, cam: (lt) => R.cam(lt, at),
      draw(lt, d, t) {
        const rowU = seg(lt, dk + 0.4, dk + 0.75);
        board(t, lt, { open, cur: n, rowU, label: n + (rowU > 0 ? 1 : 0) || '', done: n + eo(seg(lt, dk + 0.4, dk + 0.9)), pulse: Math.sin(Math.PI * seg(lt, dk + 0.4, dk + 0.9)) * 0.9, happy: lt > at ? 1 : 0 });
        const dim = 0.5 * eo(seg(lt, e0 - 0.2, e0 + 0.2)) * (1 - eo(seg(lt, dk + 0.1, dk + 0.5)));
        if (dim > 0) { ctx.fillStyle = K.rgba(C.deep, dim); ctx.fillRect(-300, -300, W + 600, H + 600); }
        const sp = R.stamp(seg(lt, 0.05, 0.55)), sa = seg(lt, 0.05, 0.3) * (1 - eo(seg(lt, dk + 0.1, dk + 0.5)));
        if (sa > 0) K.stamp(String(n + 1), sp.x, sp.y, 700, { rot: sp.rot, sc: sp.sc, a: sa });
        R.extras(lt, at, e0, t);
        if (lt >= e0) {
          const o = { x: 540, y: CY, sx: BASE, sy: BASE, rot: 0, a: 1 };
          R.pose(seg(lt, e0, at), lt - at, o);
          const dockP = eio(seg(lt, dk, dk + 0.45)), idle = Math.sin(t * 3) * 5 * (1 - dockP);
          o.y = lerp(o.y + idle, rm, dockP); o.x = lerp(o.x, 540, dockP); o.sx = lerp(o.sx, 1, dockP); o.sy = lerp(o.sy, 1, dockP); o.rot *= 1 - dockP; o.a = 1 - seg(lt, dk + 0.42, dk + 0.55);
          if (o.a > 0) heroRow(n, o);
        }
        const [bx, by] = rowMid(n); K.burst(bx, by, seg(lt, dk + 0.4, dk + 1.2), 10, 170, n * 7 + 2);
        ILLU[n](lt, t, at, w);
        const cq = seg(lt, cat, cat + 0.35); if (cq > 0) K.chip(chip.txt, 540, 1505, eob(cq), chip.rot + Math.sin(t * 2) * 0.012, seg(lt, cat, cat + 0.12), chip.icon);
      } });
    R.sfx(st, at, e0); cue(st + dk + 0.4, 'pop', { gain: 0.7 }); cue(st + cat, 'pop', { gain: 0.5 });
    if (idx === 2) cue(st + w.printify, 'pop', { gain: 0.45 }); if (idx === 3) cue(st + w.copyright, 'thud', { gain: 0.5 }); if (idx === 4) cue(st + w.honest, 'sparkle', { dur: 0.6, gain: 0.7 });
  };
  stepShot('S03', 2, 0, 'rights', { word: 'responsible', txt: "you're responsible", icon: '', rot: -0.04 });
  stepShot('S04', 3, 1, 'owning', { word: 'copyright', txt: 'may get no copyright', icon: '', rot: 0.04 });
  stepShot('S05', 4, 2, 'honest', { word: 'human', txt: "no fake 'human made'", icon: '', rot: -0.04 });

  // ── 6 · THE TWIST: making is easy, checking is the job ──
  {
    const st = cut(5), eas = Wd('easy', 5) - st, chk = Wd('checking', 5) - st, job = Wd('job', 5) - st, tw = Wd('twist', 5) - st;
    add({ id: 'S06', at: st, note: 'prompt bar types, art pops on "easy"; then magnifier sweeps and flags appear; rotating push-in camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 520, p), y: lerp(900, 980, eio(p)), z: lerp(1.0, 1.14, eio(p)), r: lerp(-0.035, 0.03, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const pb = eob(seg(lt, 0.2, 0.6)); ctx.save(); ctx.translate(540, 440); ctx.scale(pb, pb);
        K.glass(-420, -60, 840, 120, 60, { blur: 30, dy: 10 }); const txt = 'a cat in space', n = Math.round(txt.length * seg(lt, tw + 0.2, eas - 0.1));
        K.text(txt.slice(0, n) + (n < txt.length && Math.floor(t * 4) % 2 ? '|' : ''), -370, 4, 40, C.paper, { ui: true }); ctx.restore();
        tee(540, 930, 1.25, t, { art: seg(lt, eas, eas + 0.35) });
        K.burst(540, 935, seg(lt, eas, eas + 0.9), 12, 280, 9);
        // magnifier sweep + flags
        const m = seg(lt, chk, job + 0.6);
        if (m > 0) { const mx = lerp(380, 700, eio(m)) + Math.sin(m * 9) * 20, my = lerp(820, 1040, eio(m)) + Math.cos(m * 7) * 30; K.magnifier(mx, my, eob(seg(lt, chk, chk + 0.3))); }
        const f1 = eob(seg(lt, chk + 0.5, chk + 0.8)), f2 = eob(seg(lt, job - 0.2, job + 0.1));
        if (f1 > 0) K.note('logo?', 360, 700, f1, -0.08); if (f2 > 0) K.note('name?', 740, 1160, f2, 0.07);
        const cq = seg(lt, job, job + 0.35); if (cq > 0) K.chip('checking is the job', 540, 1478, eob(cq), -0.03, seg(lt, job, job + 0.12), 'eye');
        K.pip(890, 1270, 0.5, { t, look: -1, lookY: -0.3, happy: lt > eas ? 1 : 0 });
      } });
    cue(st, 'whoosh'); for (let k = 0; k < 6; k++) cue(st + tw + 0.2 + k * 0.12, 'tock', { gain: 0.3 }); cue(st + eas, 'sparkle', { dur: 0.7 }); cue(st + chk + 0.5, 'pop', { gain: 0.5 }); cue(st + job - 0.2, 'pop', { gain: 0.5 }); cue(st + job, 'thud', { gain: 0.5 });
  }

  // ── 7 · checklist: logos, names ──
  {
    const st = cut(6), lg = Wd('logos', 6) - st, nm = Wd('names', 6) - st;
    add({ id: 'S07', at: st, note: 'two checklist cards slide in; mint checks land on "logos" and "names"; pull-out camera',
      cam: (lt, d) => ({ x: lerp(600, 540, eo(clamp(lt / 2))), y: lerp(1100, 900, eo(clamp(lt / 2.2))), z: lerp(1.22, 1.0, eo(clamp(lt / 2))), r: lerp(0.02, 0, eo(clamp(lt / 2))) }),
      draw(lt, d, t) {
        K.bg(t);
        const card = (i, label, a0, chkT) => {
          const p = eob(seg(lt, a0, a0 + 0.45)), y = 520 + i * 230; ctx.save(); ctx.translate(lerp(i ? 1400 : -400, 540, eo(seg(lt, a0, a0 + 0.45))), y);
          K.glass(-420, -90, 840, 180, 44, { blur: 34, dy: 12, top: '#43337A', bot: '#2E2358' }); K.text(label, -340, 4, 56, C.paper);
          const c = seg(lt, chkT, chkT + 0.3); if (c > 0) checkI(340, 0, eob(c)); else lockI(340, 0); ctx.restore();
        };
        card(0, 'No logos', 0.15, lg + 0.1); card(1, 'No brand names', 0.45, nm + 0.1);
        tee(540, 1180, 0.8, t, { art: 1 }); K.magnifier(lerp(380, 700, eio(seg(lt, 0.4, d - 0.2))), 1170 + Math.sin(lt * 4) * 20, eob(seg(lt, 0.4, 0.7)));
        K.burst(540, 520, seg(lt, lg + 0.1, lg + 0.9), 9, 200, 1); K.burst(540, 750, seg(lt, nm + 0.1, nm + 0.9), 9, 200, 2);
        const cq = seg(lt, 0.9, 1.25); if (cq > 0) K.chip('check first', 540, 1478, eob(cq), 0.03, seg(lt, 0.9, 1.0), 'eye');
        K.pip(900, 330, 0.5, { t, look: -1, lookY: 0.5, happy: lt > lg ? 1 : 0 });
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: 0.35 }); cue(st + 0.45, 'slide', { dur: 0.35 }); cue(st + lg + 0.1, 'pop'); cue(st + nm + 0.1, 'pop'); cue(st + 0.9, 'pop', { gain: 0.4 });
  }

  // ── 8 · the loop: tee with tag, all three steps mint, YES ──
  {
    const st = cut(7), yes = Wd('Yes', 7) - st, rt = Wd('rights', 7) - st, say = Wd('say', 7) - st, q0 = Wd('Can', 7) - st;
    add({ id: 'S08', at: st, note: 'tee returns; "?" turns into mint check on Yes; tag on "say"; ring completes; confetti; spiral pull camera',
      cam: (lt, d) => { const a = lt - yes; return { x: 540, y: lerp(1050, 940, eo(clamp(lt / 2))), z: lerp(1.18, 1.0, eo(clamp(lt / 2.4))), r: lerp(0.04, 0, eo(clamp(lt / 2.4))), dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 10 : 0, dy: a > 0 ? Math.exp(-6 * a) * Math.cos(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        const spot = eo(seg(lt, yes - 0.1, yes + 0.2)) * (1 - 0.7 * eo(seg(lt, yes + 1.4, yes + 2.2))); K.spot(540, spot);
        const ringIn = eob(clamp((lt + 0.3) / 0.4)); ctx.save(); ctx.translate(160, 170); ctx.scale(ringIn, ringIn); ctx.translate(-160, -170);
        K.ring(160, 170, 70, 3, 3 * eo(seg(lt, rt, rt + 0.9)), '3', Math.sin(Math.PI * seg(lt, rt, rt + 0.9)) * 0.9); ctx.restore();
        K.text('ready to sell', 270, 148, 50, C.paper, { a: ringIn }); K.text('all three steps', 270, 202, 28, C.dim, { ui: true, a: ringIn });
        K.stamp(lt > yes ? 'YES' : '?', 540, 640, lt > yes ? 430 : 640, { a: 0.9, rot: -0.06 });
        tee(540, 990, 1.2, t, { art: 1, tag: seg(lt, say, say + 0.5) });
        K.confetti(lt - yes, 56);
        const cq = seg(lt, rt, rt + 0.35); if (cq > 0) K.chip('clear rights + say so', 540, 1478, eob(cq), -0.03, seg(lt, rt, rt + 0.12), '');
        K.pip(900, 330, 0.5, { t, look: -1, lookY: 0.5, happy: 1, wave: seg(lt, yes + 0.2, yes + 0.5) });
      } });
    cue(st, 'whoosh'); cue(st + rt, 'pop'); cue(st + rt + 0.5, 'sparkle', { dur: 0.6 }); cue(st + say, 'pop', { gain: 0.5 }); cue(st + yes, 'thud'); cue(st + yes + 0.1, 'sparkle', { dur: 0.9 });
  }

  return { shots: S, cues: CUES };
}
