// CAN YOU USE AI TO DO FIVERR GIGS? Glow Steps side-hustle episode: four steps that unlock one by one (edit it, honor it, be real, try one).
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'edit it'; K.PILLS[1] = 'honor it'; K.PILLS[2] = 'be real'; K.PILLS[3] = 'try one';
const TAU = Math.PI * 2;

function tag(str, x, y, size, s = 1, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.font = `800 ${size}px Sora`;
  const w = ctx.measureText(str).width + size * 1.5, h = size * 2; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(-w / 2, -h / 2, w, h, h * 0.35); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  K.text(str, 0, 4, size, C.white, { align: 'center' }); ctx.restore();
}
function gradTitle(str, y, size, s, a = 1) {
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text(str, 0, 0, size, g, { align: 'center', a }); ctx.restore();
}
function cross(x, y, r, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const k = lerp(2.2, 1, eo(p)); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 3); circle(0, 0, r, C.coral);
  ctx.strokeStyle = C.white; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}
/** a paper doc card. centre x,y. o: { lines: 0..6 written, edit: 0..1 rewritten in violet, label, s, rot, a } */
const LW = [0.86, 0.7, 0.8, 0.55, 0.76, 0.46];
function doc(x, y, w, h, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot ?? 0); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.globalAlpha *= o.a ?? 1;
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rr(-w / 2, -h / 2, w, h, 34); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(-w / 2, -h / 2, w, h, 34); ctx.clip(); ctx.fillStyle = C.violet; ctx.fillRect(-w / 2, -h / 2, w, 84); ctx.restore();
  if (o.label) K.text(o.label, -w / 2 + 36, -h / 2 + 44, 34, C.white);
  const n = o.lines ?? 6, ed = o.edit ?? 0;
  for (let i = 0; i < 6; i++) {
    const ly = -h / 2 + 150 + i * ((h - 200) / 5.4), full = (w - 90) * LW[i], p = clamp(n - i);
    if (p > 0) { rr(-w / 2 + 45, ly - 11, full * eo(p), 22, 11); ctx.fillStyle = '#C7BEEA'; ctx.fill(); }
    const q = clamp(ed * 6.4 - i);
    if (q > 0) { rr(-w / 2 + 45, ly - 11, full * eo(q), 22, 11); ctx.fillStyle = i % 2 ? C.violet : C.coral; ctx.fill(); if (q < 1) circle(-w / 2 + 45 + full * eo(q), ly, 15, C.violetDark); }
  }
  ctx.restore();
}
/** a rubber stamp that slams down. p 0..1 */
function slam(str, x, y, size, p, rot = -0.12, col = C.coral) {
  if (p <= 0) return; const k = lerp(2.6, 1, eo(clamp(p * 1.6)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 4);
  ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width + 70, h = size * 1.7;
  ctx.shadowColor = rgbaS(col, 0.7); ctx.shadowBlur = 30; rr(-w / 2, -h / 2, w, h, 20); ctx.fillStyle = 'rgba(21,18,46,0.82)'; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-w / 2, -h / 2, w, h, 20); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); K.text(str, 0, 4, size, col, { align: 'center' }); ctx.restore();
}
const rgbaS = (hex, a) => K.rgba(hex, a);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const W0 = { gigs: Wd('gigs', 0), fiverr: Wd('fiverr', 0), rules: Wd('rules', 0) };
  const W1 = { three: Wd('three', 1), rules: Wd('rules', 1) };
  const W2 = { one: Wd('one', 2), help: Wd('help', 2), hand: Wd('hand', 2), first: Wd('first', 2), draft: Wd('draft', 2) };
  const W3 = { generic: Wd('generic', 3), unedited: Wd('unedited', 3), meet: Wd('meet', 3), standards: Wd('standards', 3) };
  const W4 = { two: Wd('two', 4), client: Wd('client', 4), asks: Wd('asks', 4), without: Wd('without', 4), honor: Wd('honor', 4) };
  const W5 = { never: Wd('never', 5), lie: Wd('lie', 5), it: Wd('it', 5) };
  const W6 = { made: Wd('made', 6), mis: Wd('misrepresenting', 6), cancelled: Wd('cancelled', 6), refunded: Wd('refunded', 6), account: Wd('account', 6), suspended: Wd('suspended', 6) };
  const W7 = { pick: Wd('pick', 7), skill: Wd('skill', 7), grammar: Wd('grammar', 7), use: Wd('use', 7), helper: Wd('helper', 7), rewrite: Wd('rewrite', 7), truly: Wd('truly', 7), yours: Wd('yours', 7) };
  const W8 = { yes: Wd('yes', 8), as: Wd('as', 8), work: Wd('work', 8) };

  const UT = [W3.standards + 0.05, W4.honor + 0.2, W6.suspended + 0.25, W7.yours + 0.05];
  const PS = [cut(2), cut(4), cut(5), cut(7)];
  const PE = [cut(1) + 0.15, cut(1) + 0.4, cut(1) + 0.65, cut(1) + 0.9];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.4));
  const curAt = (t) => (t < PS[0] || t >= cut(8) ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : 3);
  const started = (t) => PS.filter((p) => t >= p).length;
  const pillPose = (i, t) => {
    const p = seg(t, PE[i], PE[i] + 0.55); if (t < PE[i]) return { a: 0 };
    if (i === 0) return { sx: Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(p))))), rot: (1 - eo(p)) * -0.2 };
    if (i === 1) { const a = t - PE[1]; return { dy: a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -26 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)) }; }
    if (i === 2) { const k = lerp(2.0, 1, eo(p)); return { sx: k, sy: k, a: clamp(0.4 + p * 2) }; }
    return { dy: lerp(240, 0, eo(p)), rot: Math.sin(p * 10) * 0.07 * (1 - p), a: clamp(0.3 + p * 3) };
  };
  const header = (t) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.round(done) || 0), pulse * 0.9);
    K.text('Use AI on Fiverr', 250, 318, 50, C.paper); K.text('three rules + one first step', 250, 372, 26, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PE[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x, x + 0.8), 7, 90, 5 + i * 7));
  };
  const unlockCue = (x) => { cue(x, 'pop', { gain: 0.8 }); cue(x + 0.02, 'sparkle', { dur: 0.7, gain: 0.65 }); };

  // ── 1 · HOOK: headline, three gig cards fly in from different sides, "the rules" tag drops ──
  const GIGS = [['Fix my grammar', 790, -1, 0], ['Write a short bio', 940, 1, 0.18], ['Name my shop', 1090, -1, 0.36]];
  add({ id: 'S01', at: 0, note: 'headline; three gig cards fly in from the sides at "gigs"; tag drops at "rules"; drifting roll',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(505, 575, p), y: 950, z: lerp(1.0, 1.06, eio(p)), r: lerp(-0.014, 0.012, p) }; },
    draw(lt, d, t) {
      K.bg(t);
      const l1 = eob(seg(lt, 0.0, 0.4)), l2 = eob(seg(lt, 0.2, 0.62));
      ctx.save(); ctx.translate(540, 350); ctx.scale(l1, l1); K.text('Can you use AI', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
      gradTitle('on Fiverr?', 470, 124, l2);
      GIGS.forEach(([n, y, dir, dl], i) => { const p = eo(seg(t, W0.gigs - 1.0 + dl, W0.gigs - 0.45 + dl)); if (p > 0) K.tile(n, 540 + dir * 900 * (1 - p), y + Math.sin(t * 2 + i) * 6, 1, { w: 780, by: 'gig', a: clamp(p * 3) }); });
      const q = seg(t, W0.rules - 0.1, W0.rules + 0.35);
      if (q > 0) tag('and follow the rules?', 540, lerp(1050, 1290, eob(q)), 50, eob(q), clamp(q * 3), Math.sin(t * 3) * 0.04 - 0.03);
      K.burst(540, 1290, seg(t, W0.rules + 0.1, W0.rules + 0.8), 10, 330, 3);
      K.pip(860, lerp(1700, 1480, eo(seg(lt, 0.5, 1.1))), 0.66, { t, look: -1, lookY: -0.5 });
    } });
  cue(0.05, 'pop', { gain: 0.5 }); [0, 1, 2].forEach((i) => cue(W0.gigs - 0.95 + i * 0.18, 'whoosh', { gain: 0.4 })); cue(W0.rules, 'thud', { gain: 0.55 });

  // ── 2 · "three rules": the step row flies in one pill at a time, big ghost 3 ──
  add({ id: 'S02', at: cut(1), note: 'pills fly in (flip, drop, scale, rise); giant 3 stamps behind; camera tilts down',
    cam: (lt, d) => { const e = eo(clamp(lt / 1.2)); return { x: 540, y: lerp(1120, 960, e), z: lerp(1.18, 1.0, e), r: lerp(0.03, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const p = seg(t, W1.three - 0.1, W1.three + 0.4);
      K.stamp('3', 540, 1010, 820, { rot: lerp(-0.4, -0.06, eo(p)), sc: lerp(0.4, 1, eob(p)), a: clamp(p * 3) });
      chip('3 rules', 540, 1010, t, W1.three + 0.1, -0.04, 'unlock');
      K.pip(840, lerp(1720, 1380, eo(seg(lt, 0.2, 0.8))), 0.7, { t, look: -1, lookY: -0.2, happy: p > 0 ? 1 : 0, wave: seg(lt, 1.0, 1.2) });
    } });
  cue(cut(1), 'whoosh', { gain: 0.4 }); PE.forEach((x, i) => cue(x + 0.05, ['slide', 'thud', 'zip', 'whoosh'][i], { gain: 0.45, dur: 0.35 })); cue(W1.three + 0.1, 'pop', { gain: 0.6 });

  // ── 3 · rule one: AI writes a draft; the send button gets crossed ──
  add({ id: 'S03', at: cut(2), note: 'doc writes itself in; send button; finger ripple on "hand"; cross on "draft"; panning camera',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(640, 440, eio(p)), y: 980, z: lerp(1.0, 1.08, eio(p)), r: Math.sin(lt * 1.2) * 0.02 }; },
    draw(lt, d, t) {
      header(t);
      const slide = eo(seg(lt, 0.0, 0.5));
      doc(540, lerp(1500, 970, slide), 700, 500, { label: 'draft 1', lines: (t - (W2.help - 0.2)) * 3.4, rot: lerp(0.15, -0.025, slide) });
      const sa = eob(seg(t, W2.hand - 0.4, W2.hand)), sy = 1355;
      if (sa > 0) { ctx.save(); ctx.translate(540, sy); ctx.scale(sa, sa); K.glass(-170, -52, 340, 104, 52, { blur: 26, dy: 10 }); K.text('Send', 0, 3, 48, C.paper, { align: 'center' }); ctx.restore(); }
      if (t > W2.hand) K.ripple(560, sy + 20, t - W2.hand, seg(t, W2.hand, W2.hand + 0.2) * (1 - seg(t, W2.draft, W2.draft + 0.2)));
      cross(540, sy, 70, seg(t, W2.first, W2.first + 0.3));
      chip('AI helps', 330, 1550 - 0, t, W2.help, -0.05, 'unlock');
      K.pip(880, 640 + 0, 0.5, { t, look: -0.6, lookY: 0.5, happy: 1 });
    } });
  cue(cut(2), 'whoosh', { gain: 0.4 }); cue(W2.help, 'pop', { gain: 0.5 }); for (let k = 0; k < 6; k++) cue(W2.help + k * 0.28, 'tock', { gain: 0.3 }); cue(W2.hand, 'pop', { gain: 0.45 }); cue(W2.first, 'thud', { gain: 0.6 });

  // ── 4 · generic output: a stamp slams, then the doc is rewritten in color ──
  add({ id: 'S04', at: cut(3), note: 'GENERIC stamp slams with camera shake; second stamp; marker rewrites the lines; pill 1 unlocks',
    cam: (lt, d, t) => { const a = t - W3.generic; return { x: lerp(560, 520, eio(lt / d)), y: lerp(1040, 930, eio(lt / d)), z: lerp(1.2, 1.0, eo(clamp(lt / 1.2))), r: 0, dx: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 55) * 12 : 0, dy: a > 0 ? Math.exp(-8 * a) * Math.cos(a * 47) * 12 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const ed = seg(t, W3.meet + 0.1, W3.standards + 0.35);
      doc(540, 970, 700, 500, { label: 'draft 1', lines: 6, edit: ed, rot: -0.025 * (1 - ed) });
      slam('GENERIC', 540, 850, 74, seg(t, W3.generic, W3.generic + 0.35) * (1 - eo(seg(t, W3.meet + 0.1, W3.meet + 0.5))), -0.1);
      slam('UNEDITED', 540, 1060, 62, seg(t, W3.unedited, W3.unedited + 0.35) * (1 - eo(seg(t, W3.meet + 0.1, W3.meet + 0.5))), 0.07);
      chip('not good enough', 540, 1390, t, W3.meet - 0.1, -0.04, 'down');
      chip('refined + original', 540, 1500, t, W3.standards + 0.2, 0.04, 'pen');
      K.burst(540, 970, seg(t, W3.standards + 0.1, W3.standards + 0.9), 12, 330, 9);
    } });
  cue(W3.generic, 'thud', { gain: 0.7 }); cue(W3.unedited, 'thud', { gain: 0.55 }); cue(W3.meet + 0.1, 'whoosh', { gain: 0.4 }); for (let k = 0; k < 5; k++) cue(W3.meet + 0.2 + k * 0.12, 'tock', { gain: 0.3 }); unlockCue(UT[0]); cue(W3.standards + 0.2, 'pop', { gain: 0.5 });

  // ── 5 · rule two: client asks for no AI, the AI switch turns off, freelancer says okay ──
  add({ id: 'S05', at: cut(4), note: 'client bubble pops left; AI switch flips off on "without"; reply bubble from the right on "honor"; dolly down-right',
    cam: (lt, d) => { const p = eio(lt / d); return { x: lerp(470, 600, p), y: lerp(800, 1060, p), z: lerp(1.1, 1.0, p), r: lerp(-0.02, 0.02, p) }; },
    draw(lt, d, t) {
      header(t);
      const a = eob(seg(t, W4.client - 0.1, W4.client + 0.3));
      K.msg('No AI, please', 80, 780, { side: 'a', s: a, a: clamp(a * 3) });
      const tg = seg(t, W4.without, W4.without + 0.35);
      const ta = eob(seg(t, W4.asks, W4.asks + 0.4));
      if (ta > 0) K.toggle(540, 1020, 1 - eio(tg), 'AI help', ta, clamp(ta * 3));
      if (tg > 0 && tg < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - tg); ctx.lineWidth = 7 * (1 - tg); ctx.beginPath(); ctx.arc(540, 1020, lerp(80, 300, eo(tg)), 0, TAU); ctx.stroke(); ctx.restore(); }
      const r = eob(seg(t, W4.honor - 0.1, W4.honor + 0.3));
      K.msg('Got it!', 950, 1260, { side: 'u', s: r, a: clamp(r * 3) });
      chip('client decides', 540, 1480, t, W4.asks + 0.1, -0.04, 'eye');
      K.pip(860, 700, 0.5, { t, look: -0.8, lookY: 0.6, happy: t > W4.honor ? 1 : 0 });
    } });
  cue(cut(4), 'whoosh', { gain: 0.35 }); cue(W4.client, 'pop', { gain: 0.5 }); cue(W4.asks + 0.1, 'pop', { gain: 0.4 }); cue(W4.without, 'tock', { gain: 0.6 }); cue(W4.honor, 'slide', { dur: 0.35 }); unlockCue(UT[1]);

  // ── 6 · rule three: a fib quote card gets a big cross ──
  add({ id: 'S06', at: cut(5), note: 'quote card swings in; cross slams on "lie" with shockwave; fast push-in with a roll snap',
    cam: (lt, d, t) => { const a = t - W5.lie; return { x: 540, y: 1000, z: lerp(1.0, 1.2, eio(lt / d)), r: a > 0 ? 0.035 * Math.exp(-6 * a) * Math.cos(a * 18) : -0.02, dx: a > 0 ? Math.exp(-9 * a) * Math.sin(a * 60) * 10 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.05, 0.5));
      ctx.save(); ctx.translate(540, 980); ctx.rotate(lerp(0.3, -0.04, eo(seg(lt, 0.05, 0.6)))); ctx.scale(q, q);
      K.glass(-400, -150, 800, 300, 50, { blur: 50 });
      K.text('“All by hand!”', 0, -20, 74, C.paper, { align: 'center' }); K.text('(it was not)', 0, 78, 38, C.dim, { ui: true, align: 'center' });
      ctx.restore();
      cross(540, 980, 120, seg(t, W5.lie, W5.lie + 0.3));
      const sw = seg(t, W5.lie, W5.lie + 0.7); if (sw > 0 && sw < 1) { ctx.save(); ctx.strokeStyle = C.coral; ctx.lineWidth = 12 * (1 - sw); ctx.globalAlpha = 0.8 * (1 - sw); ctx.beginPath(); ctx.arc(540, 980, lerp(120, 560, eo(sw)), 0, TAU); ctx.stroke(); ctx.restore(); }
      tag('never lie about it', 540, 1330, 52, eob(seg(t, W5.never, W5.never + 0.35)), clamp(seg(t, W5.never, W5.never + 0.15) * 3), -0.03);
    } });
  cue(cut(5), 'whoosh', { gain: 0.35 }); cue(W5.never, 'pop', { gain: 0.5 }); cue(W5.lie, 'thud', { gain: 0.8 });

  // ── 7 · the consequences: three cards drop in with different entrances ──
  const CARDS = [['order cancelled', 800, W6.cancelled, 0], ['client refunded', 990, W6.refunded, 1], ['account suspended', 1180, W6.suspended, 2]];
  add({ id: 'S07', at: cut(6), note: 'trust breach chip; cards enter by slide+skew, flip, and bounce-drop; camera pans up; pill 2 unlocks',
    cam: (lt, d) => { const p = eio(lt / d); return { x: 540, y: lerp(1090, 930, p), z: lerp(1.06, 1.0, p), r: lerp(0.025, -0.01, p) }; },
    draw(lt, d, t) {
      header(t);
      chip('trust breach', 540, 645, t, W6.mis + 0.05, -0.03, 'eye');
      const fa = eo(seg(t, cut(6), cut(6) + 0.4)) * (1 - eo(seg(t, W6.cancelled - 0.5, W6.cancelled - 0.15)));
      if (fa > 0) {
        ctx.save(); ctx.translate(540, 1010 - (1 - fa) * 120); ctx.scale(0.9 + 0.1 * fa, 0.9 + 0.1 * fa); ctx.globalAlpha *= fa;
        K.glass(-390, -170, 780, 340, 50, { blur: 40 });
        K.text('how it was made', 0, -105, 36, C.dim, { ui: true, align: 'center' });
        K.text('made with AI', 0, -10, 84, C.paper, { align: 'center' });
        const sk = seg(t, W6.made, W6.made + 0.3); if (sk > 0) tag('by hand', 70, 90, 60, eob(sk) * 1.0, clamp(sk * 4), -0.08);
        ctx.restore();
      }
      CARDS.forEach(([str, y, at, i]) => {
        const p = seg(t, at - 0.3, at + 0.15); if (p <= 0) return;
        ctx.save(); ctx.translate(540, y);
        if (i === 0) { ctx.translate(lerp(-900, 0, eo(p)), 0); ctx.transform(1, 0, lerp(-0.4, 0, eo(p)), 1, 0, 0); }
        if (i === 1) { ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(p))))), 1); }
        if (i === 2) { const b = t - at; ctx.translate(0, p < 1 ? lerp(-700, 0, p * p) : -50 * Math.exp(-7 * b) * Math.abs(Math.sin(b * 12))); }
        K.glass(-420, -70, 840, 140, 44, { blur: 34, dy: 12 });
        circle(-340, 0, 40, C.coral); ctx.strokeStyle = C.white; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-354, -14); ctx.lineTo(-326, 14); ctx.moveTo(-326, -14); ctx.lineTo(-354, 14); ctx.stroke();
        K.text(str, -270, 4, 56, C.paper); ctx.restore();
      });
      K.burst(540, 1180, seg(t, W6.suspended + 0.05, W6.suspended + 0.8), 8, 250, 4);
      K.text('it can happen', 540, 1400, 36, C.dim, { ui: true, align: 'center', a: seg(t, W6.account, W6.account + 0.4) });
    } });
  cue(W6.mis, 'pop', { gain: 0.5 }); cue(W6.made, 'thud', { gain: 0.5 }); cue(W6.cancelled - 0.2, 'slide', { dur: 0.4 }); cue(W6.cancelled + 0.1, 'thud', { gain: 0.5 }); cue(W6.refunded - 0.1, 'zip', { dur: 0.35 }); cue(W6.refunded + 0.1, 'thud', { gain: 0.5 }); cue(W6.suspended - 0.2, 'whoosh', { gain: 0.4 }); cue(W6.suspended + 0.1, 'thud', { gain: 0.8 }); unlockCue(UT[2]);

  // ── 8a · first step: pick one small skill, see a messy sentence ──
  const typo = (x, y, str, bad, p) => { // sentence with the typo words underlined by a squiggle
    K.text(str, x, y, 52, C.ink, { align: 'center', ui: true, w: 700 });
  };
  const sample = (t, tFix, tOwn) => {
    K.glass(100, 930, 880, 360, 50, { blur: 40 });
    const own = seg(t, tOwn, tOwn + 0.5);
    const lines = [['teh best shop in twon', 'the best shop in town', 'Fresh bread, baked by Ana']];
    const bad = 1 - seg(t, tFix, tFix + 0.3), fixed = seg(t, tFix, tFix + 0.3) * (1 - own);
    ctx.save(); ctx.font = '700 58px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    ctx.globalAlpha = bad; ctx.fillStyle = C.paper; ctx.fillText(lines[0][0], 540, 1050);
    ctx.globalAlpha = fixed; ctx.fillStyle = C.violetLight; ctx.fillText(lines[0][1], 540, 1050);
    ctx.globalAlpha = own; ctx.fillStyle = C.paper; ctx.fillText(lines[0][2].slice(0, Math.ceil(lines[0][2].length * own)), 540, 1050); ctx.restore();
    // squiggles under the typos while they are still there
    if (bad > 0) { ctx.save(); ctx.strokeStyle = C.coral; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.globalAlpha = bad * seg(t, W7.grammar - 0.3, W7.grammar + 0.1);
      [[330, 470], [700, 800]].forEach(([a, b]) => { ctx.beginPath(); for (let x = a; x <= b; x += 8) { const y = 1096 + Math.sin(x * 0.35) * 6; x === a ? ctx.moveTo(x, y) : ctx.lineTo(x, y); } ctx.stroke(); }); ctx.restore(); }
    K.text(own > 0.5 ? 'rewritten in my own words' : fixed > 0.5 ? 'fixed by AI' : 'first draft', 540, 1210, 30, C.dim, { ui: true, align: 'center' });
    if (own > 0 && own < 1) K.spark(540 + (own - 0.5) * 700, 1050, 26, 1 - own, t * 3, C.coral);
  };
  add({ id: 'S08', at: cut(7), note: 'skill tile spotlight-drops on "skill"; sample sentence with coral squiggles; slide camera',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(610, 490, eio(p)), y: lerp(920, 1000, p), z: lerp(1.14, 1.03, eo(clamp(lt / 1.8))), r: lerp(0.02, -0.01, p) }; },
    draw(lt, d, t) {
      header(t);
      const a = seg(lt, 0.0, 0.5); chip('first step', 540, 665, t, cut(7) + 0.2, -0.04, 'up');
      const p = seg(t, W7.pick, W7.skill + 0.3), e = eo(p);
      if (p > 0) { ctx.save(); const cone = 0.5 * Math.sin(Math.PI * clamp(p)); K.spot(540, cone * 0.6); ctx.restore(); K.tile('Fix grammar', 540, lerp(500, 800, eob(p)), 1, { w: 760, by: 'one small skill', a: clamp(p * 3) }); }
      [['Shorten text', 960], ['Name ideas', 1110]].forEach(([n, y], i) => { const q = eob(seg(t, W7.pick + 0.1 + i * 0.2, W7.pick + 0.5 + i * 0.2)); if (q > 0) K.tile(n, 540 + (1 - q) * (i ? 700 : -700), y, 1, { w: 760, by: 'other skill', a: 0.55 * clamp(q * 2) * (1 - eo(seg(t, W7.grammar - 0.45, W7.grammar - 0.1))) }); });
      if (t > W7.grammar - 0.4) { ctx.save(); ctx.translate(0, (1 - eo(seg(t, W7.grammar - 0.4, W7.grammar + 0.1))) * 500); sample(t, 99, 99); ctx.restore(); }
    } });
  cue(cut(7), 'whoosh', { gain: 0.35 }); cue(W7.pick, 'zip', { dur: 0.4 }); cue(W7.skill + 0.2, 'thud', { gain: 0.55 }); cue(W7.grammar - 0.3, 'slide', { dur: 0.35 }); cue(W7.grammar, 'pop', { gain: 0.5 });

  // ── 8b · AI fixes it, then you rewrite it ──
  add({ id: 'S09', at: W7.use - 0.1, note: 'sparkle sweep fixes the typos on "use AI"; then typed rewrite on "rewrite"; orbiting camera; pill 3 unlocks',
    cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(lt * 1.1) * 70, y: lerp(1050, 960, eio(p)), z: lerp(1.0, 1.13, eio(p)), r: Math.sin(lt * 0.9) * 0.025 }; },
    draw(lt, d, t) {
      header(t);
      K.tile('Fix grammar', 540, 800, 1, { w: 760, by: 'one small skill' });
      sample(t, W7.helper - 0.5, W7.rewrite + 0.4);
      const sw = seg(t, W7.helper - 0.9, W7.helper - 0.4);
      if (sw > 0 && sw < 1) { const x = lerp(140, 940, eio(sw)); ctx.save(); const g = ctx.createLinearGradient(x - 90, 0, x + 90, 0); g.addColorStop(0, K.rgba(C.violetLight, 0)); g.addColorStop(0.5, K.rgba(C.paper, 0.55)); g.addColorStop(1, K.rgba(C.violetLight, 0)); ctx.fillStyle = g; ctx.fillRect(x - 90, 940, 180, 340); ctx.restore(); K.spark(x, 1040, 32, 1, t * 4, C.paper); }
      chip('AI helps', 330, 1450, t, W7.use + 0.1, -0.05, 'unlock');
      chip('make it yours', 700, 1560, t, W7.rewrite + 0.1, 0.05, 'pen');
      K.pip(880, 650, 0.46, { t, look: -0.7, lookY: 0.5, happy: t > W7.truly ? 1 : 0, wave: seg(t, W7.yours, W7.yours + 0.2) });
    } });
  cue(W7.helper - 0.9, 'whoosh', { gain: 0.4 }); cue(W7.helper - 0.45, 'sparkle', { dur: 0.6, gain: 0.55 }); cue(W7.use + 0.1, 'pop', { gain: 0.45 }); for (let k = 0; k < 6; k++) cue(W7.rewrite + 0.4 + k * 0.17, 'tock', { gain: 0.3 }); cue(W7.rewrite + 0.1, 'pop', { gain: 0.45 }); unlockCue(UT[3]);

  // ── 9 · answer: the hook question returns, then "Yes, if the work is yours", confetti, all steps done ──
  add({ id: 'S10', at: cut(8), note: 'question pops (loops to the hook), flips to the answer; confetti; Pip waves; pull-out camera',
    cam: (lt, d) => { const e = eo(clamp(lt / 2.5)); return { x: 540, y: lerp(1040, 960, e), z: lerp(1.26, 1.0, e), r: lerp(-0.02, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.0, 0.4)), yes = seg(t, W8.yes - 0.05, W8.yes + 0.4), qa = 1 - eo(seg(t, W8.yes - 0.2, W8.yes + 0.1));
      if (qa > 0) { ctx.save(); ctx.translate(540, 840); ctx.scale(q, q); ctx.translate(-540, -840); K.text('Can you use AI', 540, 770, 92, C.paper, { align: 'center', a: qa }); gradTitle('on Fiverr?', 890, 124, 1, qa); ctx.restore(); }
      if (yes > 0) {
        const s = eob(yes); ctx.save(); ctx.translate(540, 850); ctx.scale(s, s); ctx.globalAlpha *= clamp(yes * 2);
        K.text('Yes,', 0, -150, 150, C.paper, { align: 'center' }); K.text('if the work', 0, 20, 92, C.paper, { align: 'center' });
        ctx.restore(); gradTitle('is yours.', 1010, 132, s, clamp(yes * 2));
      }
      K.confetti(t - W8.work, 50);
      K.pip(540, lerp(1700, 1400, eo(seg(lt, 0.4, 1.0))), 0.8, { t, look: 0, lookY: -0.3, happy: yes > 0 ? 1 : 0, wave: seg(t, W8.work, W8.work + 0.25) });
    } });
  cue(cut(8), 'pop', { gain: 0.5 }); cue(W8.yes, 'thud', { gain: 0.6 }); cue(W8.yes + 0.08, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(W8.work, 'pop', { gain: 0.5 });

  return { shots: S, cues: CUES };
}
