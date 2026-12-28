// HOW DOES AI PLUG INTO YOUR APPS? Glow Steps episode: what M C P is, three steps (list, pick, answer) and one catch (trust) unlock one by one.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'list', 'pick', 'answer', 'trust');
K.PILL_TAGS.splice(0, 4, 'APP', 'AI', 'APP', 'YOU');
const PX = 170, PY = 760, PW = 740, PH = 540;     // the app panel
const ROW_Y = [960, 1110], ROW_X = 210, ROW_W = 660, ROW_H = 120;

const CHECK = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); };

/** a plug pointing left (prongs on the left), body centred at (x, y). o: { a, glow, rot } */
function plug(x, y, s = 1, o = {}) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(o.rot || 0); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1;
  if (o.glow > 0) { const g = ctx.createRadialGradient(0, 0, 0, 0, 0, 220); g.addColorStop(0, K.rgba(C.coral, 0.5 * o.glow)); g.addColorStop(1, K.rgba(C.coral, 0)); ctx.fillStyle = g; ctx.fillRect(-220, -220, 440, 440); }
  ctx.fillStyle = C.paper; rr(-150, -42, 90, 24, 8); ctx.fill(); rr(-150, 18, 90, 24, 8); ctx.fill();
  K.glass(-70, -80, 190, 160, 44, { blur: 30, dy: 12, top: C.violetLight, bot: C.violet, edge: 'rgba(255,255,255,0.4)' });
  rr(-40, -12, 80, 24, 12); ctx.fillStyle = K.rgba(C.deep, 0.35); ctx.fill();
  ctx.restore();
}
/** a socket (slots face right), centred at (x, y). lit 0..1 */
function socket(x, y, s = 1, lit = 0, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  K.glass(-80, -78, 160, 156, 40, { blur: 24, dy: 8, edge: lit > 0 ? K.rgba(C.coral, 0.4 + 0.6 * lit) : undefined });
  rr(-34, -40, 60, 18, 8); ctx.fillStyle = C.deep; ctx.fill(); rr(-34, 22, 60, 18, 8); ctx.fill();
  if (lit > 0) { ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 30 * lit; rr(-80, -78, 160, 156, 40); ctx.strokeStyle = K.rgba(C.coral, lit); ctx.lineWidth = 5; ctx.stroke(); }
  ctx.restore();
}
/** a thick cable between two points, sagging with a gentle sway */
function cable(x1, y1, x2, y2, t, sag = 160, a = 1) {
  ctx.save(); ctx.globalAlpha *= a; ctx.lineCap = 'round';
  const mx = (x1 + x2) / 2 + Math.sin(t * 2) * 14, my = Math.max(y1, y2) + sag + Math.cos(t * 1.7) * 10;
  ctx.strokeStyle = K.rgba(C.deep, 0.7); ctx.lineWidth = 26; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  ctx.strokeStyle = C.violetLight; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(x1, y1); ctx.quadraticCurveTo(mx, my, x2, y2); ctx.stroke();
  ctx.restore();
}
/** a tool row inside the app panel. p: write-on 0..1, hi: coral edge 0..1, ok: mint check 0..1 */
function toolRow(k, p, label, o = {}) {
  if (p <= 0) return;
  const y = ROW_Y[k], x = ROW_X + (o.dx || 0);
  ctx.save(); ctx.translate(0, o.dy || 0);
  K.glass(x, y, ROW_W, ROW_H, 34, { blur: 18, dy: 6, top: '#43337A', bot: '#2E2358', edge: o.hi ? K.rgba(C.coral, 0.4 + 0.6 * o.hi) : undefined });
  circle(x + 58, y + ROW_H / 2, 28, C.violet); K.text(k === 0 ? 'f' : '+', x + 58, y + ROW_H / 2 + 2, 34, C.white, { align: 'center' });
  ctx.save(); ctx.beginPath(); ctx.rect(x + 100, y, (ROW_W - 100) * clamp(p), ROW_H); ctx.clip();
  K.text(label, x + 106, y + ROW_H / 2 + 2, 42, C.paper, { ui: true, w: 700 }); ctx.restore();
  if (p > 0 && p < 1) { ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 16; ctx.fillRect(x + 100 + (ROW_W - 100) * eo(p), y + 24, 6, ROW_H - 48); ctx.shadowBlur = 0; }
  if (o.ok > 0) CHECK(x + ROW_W - 52, y + ROW_H / 2, 0.8 * eob(clamp(o.ok)));
  ctx.restore();
}
function appPanel(t, lt, o = {}) {
  ctx.save(); ctx.translate(o.dx || 0, o.dy || 0); ctx.translate(PX + PW / 2, PY + PH / 2); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.translate(-(PX + PW / 2), -(PY + PH / 2));
  ctx.globalAlpha *= o.a ?? 1;
  K.panel(PX, PY, PW, PH, { rim: o.rim ?? 0.3, label: 'calendar app', labelP: o.labelP ?? 1 });
  K.tile('Calendar', 540, PY + 100, 1, { w: 640, by: 'app' });
  toolRow(0, o.r0 ?? 0, 'read a file', { hi: o.hi0, ok: o.ok0 });
  toolRow(1, o.r1 ?? 0, 'add an event', { hi: o.hi1, ok: o.ok1 });
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, lt, at, rot, icon, i = 0) => { const q = seg(lt, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(lt * 2 + i) * 0.012, seg(lt, at, at + 0.12), icon); };

  // step state on the film clock
  const PS = [cut(3), cut(4), cut(5), cut(6)];
  const UT = [Wd('event', 3) + 0.15, Wd('it', 4) + 0.05, Wd('back', 5) + 0.05, Wd('allow', 6) + 0.1];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < PS[0] ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : t < cut(7) ? 3 : -1);
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {};
    if (t < PS[i]) return i === 0 ? { a: 0 } : { a: 0.6 * seg(t, PS[0], PS[0] + 0.5) };
    if (i === 0) { pp.sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(p))))); pp.rot = (1 - eo(p)) * -0.2; }
    if (i === 1) { const a = t - PS[1]; pp.dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)); }
    if (i === 2) { const sx = eo(p); pp.sx = Math.max(0.05, sx); pp.dx = -(1 - sx) * 100; pp.a = 0.3 + 0.7 * sx; }
    if (i === 3) { pp.dy = lerp(260, 0, eo(p)) + Math.sin(p * 9) * 8 * (1 - p); pp.a = clamp(p * 3); pp.rot = Math.sin(p * 10) * 0.05 * (1 - p); }
    return pp;
  };
  const header = (t, title = 'Plugging in', sub = 'step by step') => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, (cur < 0 && done > 3.5 ? '4' : String(Math.max(1, Math.min(4, cur + 1)))), pulse * 0.9);
    K.text(title, 250, 318, 50, C.paper); K.text(sub, 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };

  // ── 1 · HOOK: headline, an AI tile with a loose plug, three app tiles drop in on the words ──
  {
    const st = 0, cal = Wd('calendar', 0), fil = Wd('files', 0), app = Wd('apps', 0), plg = Wd('plug', 0);
    add({ id: 'S01', at: st, note: 'headline pops, AI tile with a dangling plug swings, three app tiles drop with bounce+shockwave on calendar/files/apps; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 590, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.45, 0.85));
        ctx.save(); ctx.translate(540, 310); ctx.scale(l1, l1); K.text('How does AI', 0, 0, 88, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 440); ctx.scale(l2, l2); ctx.font = '800 150px Sora'; const w = ctx.measureText('plug in?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('plug in?', 0, 0, 150, g, { align: 'center' }); ctx.restore();
        // AI tile + loose plug
        const ti = eob(seg(lt, 0.5, 1.0));
        K.tile('AI', 540, 700, ti, { w: 360 });
        const sw = Math.sin(t * 2.4) * 0.35, px = 540 + Math.sin(t * 2.4) * 120, py = 900 + Math.cos(t * 2.4) * 18;
        const pa = eo(seg(lt, plg - 0.4, plg));
        cable(540, 762, px, py - 70, t, 40, pa);
        plug(px, py, 0.62, { rot: -Math.PI * 0.5 + sw * 0.2, a: pa });
        K.bubble('?', 800, 880, eob(seg(lt, plg + 0.3, plg + 0.7)), 1);
        // app tiles
        [['Calendar', cal, 1080], ['Files', fil, 1240], ['Email', app, 1400]].forEach(([n, at, y], i) => {
          const q = seg(lt, at - st - 0.45, at - st), a = lt - (at - st);
          if (q <= 0) return;
          const yy = a < 0 ? lerp(y - 150, y, q * q) : y - 60 * Math.exp(-5 * a) * Math.abs(Math.sin(a * 11));
          K.tile(n, 540, yy, 0.92, { w: 520, a: clamp(q * 3) });
          const sp = seg(lt, at - st, at - st + 0.7);
          if (sp > 0 && sp < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 8 * (1 - sp); ctx.globalAlpha = 0.7 * (1 - sp); ctx.beginPath(); ctx.ellipse(540, y + 62, lerp(100, 300, eo(sp)), lerp(20, 60, eo(sp)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
        });
        K.pip(900, lerp(1800, 1260, eo(seg(lt, 0.7, 1.4))), 0.62, { t, look: -1, lookY: -0.4, happy: 0 });
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(0.6, 'slide', { dur: 0.35 }); cue(plg, 'pop', { gain: 0.5 });
    [cal, fil, app].forEach((a) => { cue(a, 'thud', { gain: 0.5 }); cue(a + 0.3, 'thud', { gain: 0.25 }); });
    cue(plg + 0.4, 'pop', { gain: 0.45 });
  }

  // ── 2a · "M C P, an open standard introduced by Anthropic in 2024": a card is written on, tile flips in ──
  const split = Wd('then', 1) - 0.1;
  {
    const st = cut(1), m = Wd('m', 1) - st, op = Wd('open', 1) - st, an = Wd('anthropic', 1) - st, tw = Wd('twenty', 1) - st, en = split - st;
    add({ id: 'S02', at: st, note: 'M C P card writes on with cursor, open-standard chip, Anthropic tile flips in, 2024 chip; push-in with tilt',
      cam: (lt, d) => ({ x: lerp(500, 560, lt / d), y: lerp(1120, 900, eo(clamp(lt / 1.4))), z: lerp(1.15, 1.0, eo(clamp(lt / 1.6))), r: lerp(0.03, 0, eo(clamp(lt / 1.4))) }),
      draw(lt, d, t) {
        K.bg(t);
        const cardP = eob(seg(lt, 0.15, 0.6)), wp = seg(lt, m - 0.1, m + 0.9);
        ctx.save(); ctx.translate(540, 760); ctx.scale(cardP, cardP);
        K.glass(-400, -170, 800, 340, 60, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.5) });
        ctx.save(); ctx.beginPath(); ctx.rect(-400, -170, 800 * wp, 340); ctx.clip();
        ctx.font = '800 190px Sora'; const w1 = ctx.measureText('M C P').width; const g = ctx.createLinearGradient(-w1 / 2, 0, w1 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('M C P', 0, -10, 190, g, { align: 'center' }); ctx.restore();
        if (wp > 0 && wp < 1) { ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 20; ctx.fillRect(-400 + 800 * wp - 4, -110, 8, 220); ctx.shadowBlur = 0; }
        K.text('a shared way to connect', 0, 110, 34, C.dim, { align: 'center', ui: true, a: eo(seg(lt, m + 0.9, m + 1.3)) });
        ctx.restore();
        chip('open standard', 540, 1010, lt, op, -0.04, 'unlock');
        // Anthropic tile flips in
        const ap = seg(lt, an - 0.5, an);
        if (ap > 0) { ctx.save(); ctx.translate(540, 1230); ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(ap))))), 1); ctx.rotate((1 - eo(ap)) * -0.2); K.tile('Anthropic', 0, 0, 1.02, { w: 520, by: 'made it first' }); ctx.restore(); }
        chip('2024', 540, 1420, lt, tw, 0.05, 'clock');
        K.burst(540, 1230, seg(lt, an, an + 0.8), 9, 200, 3);
        K.pip(920, lerp(1800, 1300, eo(seg(lt, 0.5, 1.2))), 0.6, { t, look: -1, lookY: -0.5, happy: lt > an ? 1 : 0 });
      } });
    cue(st + 0.2, 'whoosh', { gain: 0.5 });
    for (let k = 0; k < 6; k++) cue(st + m + k * 0.14, 'tock', { gain: 0.35 });
    cue(st + op, 'pop', { gain: 0.55 }); cue(st + an, 'zip', { dur: 0.4 }); cue(st + an + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + tw, 'pop', { gain: 0.5 });
  }

  // ── 2b · "then handed to the Linux Foundation": the card slides from one tile to the next ──
  {
    const st = split, li = Wd('linux', 1) - st, fo = Wd('foundation', 1) - st, d0 = Wd('handed', 1) - st;
    add({ id: 'S03', at: st, note: 'Anthropic tile on the left, Linux Foundation tile arrives from the right with speed lines, the M C P card is handed across; pan left-to-right',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(490, 590, eio(p)), y: 940, z: 1.05 + Math.sin(p * Math.PI) * 0.05, r: lerp(-0.02, 0.016, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.tile('Anthropic', 380, 860, 0.9, { w: 480 });
        const lp = seg(lt, li - 0.5, li), lx = lerp(1500, 690, eo(lp));
        if (lp > 0) {
          K.tile('Linux Foundation', lx, 1100, 0.9, { w: 560, by: 'keeps it open' });
          if (lp < 1) { ctx.save(); ctx.strokeStyle = C.violetLight; ctx.lineCap = 'round'; for (let i = 0; i < 6; i++) { const y = 1040 + i * 24 + rnd(i) * 10, len = 200 + rnd(i + 3) * 200; ctx.globalAlpha = 0.5 * (1 - lp); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(lx + 300, y); ctx.lineTo(lx + 300 + len, y); ctx.stroke(); } ctx.restore(); }
        }
        // the M C P card travels along an arc from the Anthropic tile to the Linux Foundation tile
        const hp = eio(seg(lt, d0, fo + 0.15)), cx = lerp(380, 690, hp), cy = lerp(860, 1100, hp) - Math.sin(hp * Math.PI) * 220;
        ctx.save(); ctx.translate(cx, cy - 140 + 140 * (hp > 0 ? 0 : 0)); ctx.rotate((hp - 0.5) * 0.35 * Math.sin(hp * Math.PI)); ctx.scale(0.5 + 0.0 * hp, 0.5);
        K.glass(-250, -110, 500, 220, 50, { blur: 40, dy: 16, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
        ctx.font = '800 120px Sora'; const w1 = ctx.measureText('M C P').width; const g = ctx.createLinearGradient(-w1 / 2, 0, w1 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('M C P', 0, 0, 120, g, { align: 'center' }); ctx.restore();
        K.burst(690, 1000, seg(lt, fo + 0.1, fo + 0.9), 10, 190, 5);
        chip('open to everyone', 540, 1400, lt, fo - 0.1, -0.04, 'unlock', 1);
        K.pip(210, lerp(1800, 1330, eo(seg(lt, 0.3, 1.0))), 0.55, { t, look: 1, lookY: -0.2, happy: lt > fo ? 1 : 0 });
      } });
    cue(st + li - 0.4, 'whoosh', { gain: 0.5 }); cue(st + d0, 'slide', { dur: 0.5 }); cue(st + fo + 0.1, 'thud', { gain: 0.5 }); cue(st + fo + 0.15, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + fo, 'pop', { gain: 0.5 });
  }

  // ── 3 · "one shared plug that fits every app": a spotlight plug visits three sockets ──
  {
    const st = cut(2), one = Wd('one', 2) - st, ev = Wd('every', 2) - st, d = Le(2) - st;
    const SY = [800, 1020, 1240], names = ['Calendar', 'Files', 'Email'];
    add({ id: 'S04', at: st, note: 'spotlight on one plug that hops across three sockets, each lights up with a spark; orbiting camera',
      cam: (lt, dd) => { const p = lt / dd; return { x: 540 + Math.sin(p * 3) * 60, y: 960 + Math.cos(p * 2.4) * 40, z: lerp(1.0, 1.12, eio(p)), r: Math.sin(p * 4) * 0.025 }; },
      draw(lt, dd, t) {
        K.bg(t);
        K.spot(540, eo(seg(lt, 0, 0.4)) * (1 - 0.6 * eo(seg(lt, 1.6, 2.2))));
        // plug position: jumps between socket rows
        const k = lt < 0.9 ? 0 : lt < 1.5 ? 1 : 2, pos = [SY[0], lerp(SY[0], SY[1], eio(seg(lt, 0.9, 1.25))), lerp(SY[1], SY[2], eio(seg(lt, 1.5, 1.85)))][k];
        names.forEach((n, i) => {
          const q = eob(seg(lt, 0.1 + i * 0.12, 0.5 + i * 0.12));
          K.tile(n, 330, SY[i], q, { w: 440 });
          const lit = i <= k && lt > [0.5, 1.2, 1.7][i] ? 1 : 0;
          socket(690, SY[i], q, lit * (0.7 + 0.3 * Math.sin(t * 6)));
        });
        const insert = [seg(lt, 0.3, 0.55), seg(lt, 1.15, 1.35), seg(lt, 1.7, 1.95)][k];
        const hover = k === 2 ? 0 : 0;
        const px = lerp(950, 820, eo(clamp(insert))) + Math.sin(t * 8) * 4 * (1 - insert);
        cable(1100, 560, px + 100, pos, t, 180);
        plug(px, pos, 0.9, { glow: 0.6 });
        [0, 1, 2].forEach((i) => K.burst(690, SY[i], seg(lt, [0.55, 1.35, 1.95][i], [0.55, 1.35, 1.95][i] + 0.7), 8, 130, i * 5 + 1));
        chip('one plug', 540, 1480, lt, one, -0.05, 'unlock');
        K.pip(190, 1400, 0.5, { t, look: 1, happy: 1, wave: seg(lt, ev, ev + 0.2) });
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); [0.55, 1.35, 1.95].forEach((a) => { cue(st + a, 'thud', { gain: 0.45 }); cue(st + a + 0.05, 'sparkle', { dur: 0.4, gain: 0.35 }); });
    cue(st + 0.95, 'zip', { dur: 0.3, gain: 0.4 }); cue(st + 1.55, 'zip', { dur: 0.3, gain: 0.4 }); cue(st + one, 'pop', { gain: 0.5 });
  }

  // ── 4 · STEP ONE: the app lists its tools ──
  {
    const st = cut(3), rd = Wd('read', 3) - st, ad = Wd('add', 3) - st, ev = Wd('event', 3) - st;
    add({ id: 'S05', at: st, note: 'steps header appears; app panel rises with chevrons; two tool rows write on; rising camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 520, p), y: lerp(1250, 930, eo(clamp(lt / 1.6))), z: lerp(1.0, 1.06, eio(p)), r: lerp(-0.012, 0.01, p) }; },
      draw(lt, d, t) {
        header(t);
        const e = eo(seg(lt, 0.1, 0.8));
        K.text('step 1 · the app lists its tools', 540, 650, 36, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.5, 0.9)) });
        appPanel(t, lt, { dy: (1 - e) * 700, a: clamp(e * 3), labelP: eo(seg(lt, 0.7, 1.2)), r0: seg(lt, rd - 0.1, rd + 0.7), r1: seg(lt, ad - 0.1, ad + 0.8), ok0: 0, ok1: 0 });
        if (e < 1) K.chevrons(540, lerp(1500, PY + 100, e), t, (1 - e) * 0.9);
        chip('two tools', 540, 1420, lt, ev - 0.2, -0.05, 'pen');
      } });
    cue(st + 0.1, 'slide', { dur: 0.45 }); cue(st + 0.15, 'whoosh', { gain: 0.45 });
    for (let k = 0; k < 4; k++) cue(st + rd + k * 0.17, 'tock', { gain: 0.35 }); for (let k = 0; k < 4; k++) cue(st + ad + k * 0.17, 'tock', { gain: 0.35 });
    cue(st + ev - 0.2, 'pop', { gain: 0.5 }); cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 5 · STEP TWO: the AI picks a tool and asks for it ──
  {
    const st = cut(4), pk = Wd('picks', 4) - st, tl = Wd('tool', 4) - st, ak = Wd('asks', 4) - st;
    add({ id: 'S06', at: st, note: 'AI tile zips in from the left, magnifier scans the rows, the second row lights coral and a request bubble flies into it; lateral dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(650, 440, eio(p)), y: 920, z: lerp(1.08, 1.0, eo(p)), r: lerp(-0.02, 0.015, p) }; },
      draw(lt, d, t) {
        header(t);
        const a = eo(seg(lt, 0.0, 0.5)), tx = lerp(-400, 540, eo(seg(lt, 0.0, 0.5)));
        K.tile('AI', tx, 650, 1, { w: 380 });
        const sp = eio(seg(lt, pk - 0.5, tl + 0.2)), my = lerp(ROW_Y[0] + 60, ROW_Y[1] + 60, sp), mx = 540 + Math.sin(lt * 3) * 120;
        const hi = eo(seg(lt, tl, tl + 0.3));
        appPanel(t, lt, { r0: 1, r1: 1, hi1: hi });
        if (lt > pk - 0.6 && lt < ak + 0.2) K.magnifier(mx, my, eob(seg(lt, pk - 0.6, pk - 0.3)) * (1 - seg(lt, ak, ak + 0.2)), 1);
        // the request flies from the AI tile down into row two
        const q = seg(lt, ak - 0.1, ak + 0.7);
        if (q > 0 && q < 1) K.msg('add an event', 540, lerp(720, ROW_Y[1] + 60, eo(q)), { side: 'a', s: lerp(1, 0.7, eo(q)), a: 1 - 0.6 * eo(q), dx: -(660 + 24) * 0 });
        chip('picks the tool', 540, 1420, lt, pk, -0.04, 'up');
        K.pip(920, 1330, 0.5, { t, look: -1, happy: lt > tl ? 1 : 0 });
      } });
    cue(st + 0.02, 'zip', { dur: 0.4 }); cue(st + pk, 'pop', { gain: 0.5 });
    for (let k = 0; k < 3; k++) cue(st + pk + k * 0.3, 'tock', { gain: 0.3 });
    cue(st + tl, 'pop', { gain: 0.55 }); cue(st + ak, 'whoosh', { gain: 0.45 }); cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 6 · STEP THREE: the app does the job and sends the answer back ──
  {
    const st = cut(5), jb = Wd('job', 5) - st, snd = Wd('sends', 5) - st, bk = Wd('back', 5) - st;
    add({ id: 'S07', at: st, note: 'row two flips into an event card; a done bubble climbs back to the AI tile with sparkles; pull-out with a small shake on arrival',
      cam: (lt, d) => { const a = lt - bk; return { x: 540, y: lerp(1040, 940, eo(clamp(lt / 1.4))), z: lerp(1.16, 1.0, eo(clamp(lt / 1.8))), r: 0, dy: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 46) * 12 : 0 }; },
      draw(lt, d, t) {
        header(t);
        const fp = seg(lt, jb - 0.1, jb + 0.5);
        K.tile('AI', 540, 650, 1, { w: 380 });
        appPanel(t, lt, { r0: 1, r1: 1 - eo(seg(lt, jb - 0.1, jb + 0.1)) * 0, hi1: 1 - fp });
        // the second row flips into an event card
        if (fp > 0) {
          ctx.save(); ctx.translate(540, ROW_Y[1] + 60); ctx.scale(1, Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(fp))))));
          K.glass(-330, -60, 660, 120, 34, { blur: 18, dy: 6, top: C.violetLight, bot: C.violet, edge: 'rgba(255,255,255,0.45)' });
          K.text('Lunch · Friday', -280, 2, 44, C.white); K.text('added', 190, 2, 30, C.white, { ui: true, w: 700 }); ctx.restore();
        }
        // answer bubble climbs back to the AI tile
        const q = seg(lt, snd, bk + 0.4);
        if (q > 0) K.msg('Done!', 470, lerp(ROW_Y[1] + 60, 650, eio(q)), { side: 'a', s: lerp(0.9, 0.5, eo(q)), a: 1 - eo(seg(lt, bk + 0.3, bk + 0.5)) });
        const at = seg(lt, bk + 0.3, bk + 0.9);
        K.burst(540, 650, at, 10, 190, 9);
        chip('answer comes back', 540, 1420, lt, bk - 0.1, 0.04, 'up');
        K.pip(920, 1330, 0.5, { t, look: -1, happy: lt > bk ? 1 : 0, wave: seg(lt, bk + 0.3, bk + 0.5) });
        K.text('step 3 · the app answers', 540, 1230 + 140, 32, C.dim, { align: 'center', ui: true, w: 700, a: 0 });
      } });
    cue(st + jb, 'pop', { gain: 0.5 }); cue(st + jb + 0.05, 'zip', { dur: 0.3, gain: 0.4 }); cue(st + snd, 'whoosh', { gain: 0.45 }); cue(st + bk + 0.3, 'thud', { gain: 0.5 }); cue(st + bk + 0.35, 'sparkle', { dur: 0.6, gain: 0.5 });
    cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 7a · THE CATCH: three access toggles pop in and switch on ──
  const split7 = Wd('only', 6) - 0.1;
  {
    const st = cut(6), ac = Wd('access', 6) - st, en = split7 - st;
    add({ id: 'S08', at: st, note: 'trust pill appears; three access toggles pop in and flip on one by one, a caution chip; slow tilt-up',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(800, 1000, eio(p)), z: lerp(1.1, 1.04, p), r: lerp(0.02, -0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        K.text('the catch · connecting = access', 540, 650, 36, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.3, 0.7)) });
        [['Calendar', 800], ['Files', 980], ['Email', 1160]].forEach(([n, y], i) => {
          const q = eob(seg(lt, 0.3 + i * 0.25, 0.7 + i * 0.25)), on = eo(seg(lt, ac + i * 0.28, ac + 0.3 + i * 0.28));
          K.toggle(540, y, on, n, 1.0 * q, clamp(q * 2));
        });
        chip('access = power', 540, 1420, lt, ac, -0.04, 'eye');
      } });
    [0, 1, 2].forEach((i) => { cue(st + 0.3 + i * 0.25, 'pop', { gain: 0.4 }); cue(st + ac + i * 0.28, 'tock', { gain: 0.5 }); });
    cue(st + ac, 'pop', { gain: 0.5 });
  }

  // ── 7b · "only add tools you trust, and check what you allow": magnifier checks, one toggle goes off ──
  {
    const st = split7, tr = Wd('trust', 6) - st, ck = Wd('check', 6) - st, al = Wd('allow', 6) - st;
    add({ id: 'S09', at: st, note: 'trust note pins on, magnifier scans the toggles and switches the Files one off; push-in on the toggles; trust pill unlocks',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(540, 600, p), y: 960, z: lerp(1.0, 1.16, eio(p)), r: lerp(-0.008, 0.012, p) }; },
      draw(lt, d, t) {
        header(t);
        K.text('the catch · connecting = access', 540, 650, 36, C.paper, { align: 'center', ui: true, w: 700 });
        const off = eo(seg(lt, ck + 0.9, ck + 1.3));
        [['Calendar', 800, 1], ['Files', 980, 1 - off], ['Email', 1160, 1]].forEach(([n, y, on]) => K.toggle(540, y, on, n, 1, 1));
        const sp = eio(seg(lt, ck - 0.1, ck + 1.4)), my = lerp(800, 1160, sp), mx = 540 + Math.sin(lt * 2.6) * 140;
        if (lt > ck - 0.3) K.magnifier(mx, my, eob(seg(lt, ck - 0.3, ck + 0.1)) * (1 - seg(lt, ck + 1.5, ck + 1.8)), 1);
        const np = eob(seg(lt, tr - 0.1, tr + 0.4)); if (np > 0) K.note('trust first', 800, 1290, np, 0.08);
        chip('check what you allow', 540, 1420, lt, ck, 0.04, 'eye');
        K.burst(540, 980, seg(lt, ck + 1.0, ck + 1.7), 7, 120, 11);
      } });
    cue(st + tr, 'pop', { gain: 0.55 }); cue(st + ck, 'whoosh', { gain: 0.35 }); for (let k = 0; k < 4; k++) cue(st + ck + 0.2 + k * 0.3, 'tock', { gain: 0.3 });
    cue(st + ck + 1.0, 'tock', { gain: 0.6 }); cue(UT[3], 'pop', { gain: 0.7 }); cue(UT[3] + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 });
  }

  // ── 8 · the loop: all four mint checks, the plug clicks in, confetti ──
  {
    const st = cut(7), sh = Wd('shared', 7) - st, how = Wd('how', 7) - st, wi = Wd('with', 7) - st;
    add({ id: 'S10', at: st, note: 'all steps done; one plug clicks into an AI/app pair with confetti and a spotlight; Pip celebrates; settling pull-out',
      cam: (lt, d) => { const a = lt - wi; return { x: 540, y: lerp(900, 940, eio(clamp(lt / 3))), z: lerp(1.2, 1.0, eo(clamp(lt / (wi + 0.9)))), r: 0, dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 10 : 0, dy: a > 0 ? Math.exp(-6 * a) * Math.cos(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        header(t, 'Plugged in', 'all four steps done');
        const sp = eo(seg(lt, wi - 0.1, wi + 0.5)) * (1 - 0.7 * eo(seg(lt, wi + 1.4, wi + 2.2)));
        K.spot(540, sp);
        const ti = eob(seg(lt, 0.2, 0.7));
        K.tile('AI', 540, 660, ti, { w: 360 });
        K.tile('Your apps', 540, 1340, ti, { w: 440 });
        const ins = eio(seg(lt, wi - 0.05, wi + 0.35));
        const py = lerp(860, 960, ins);
        cable(540, 722, 540, py - 110, t, 30 * (1 - ins));
        ctx.save(); ctx.translate(540, py); ctx.rotate(-Math.PI / 2); ctx.translate(-540, -py); plug(540, py, 1.0, { glow: 0.4 + 0.6 * ins }); ctx.restore();
        ctx.save(); ctx.translate(540, 1150); ctx.rotate(-Math.PI / 2); socket(0, 0, 1, ins); ctx.restore();
        K.text('one shared plug', 540, 1480, 62, C.paper, { align: 'center', a: eo(seg(lt, sh - 0.1, sh + 0.4)) });
        K.confetti(lt - wi, 56);
        K.pip(880, 1220, 0.6, { t, look: -1, happy: 1, wave: seg(lt, wi + 0.3, wi + 0.6) });
      } });
    cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + sh, 'sparkle', { dur: 0.5, gain: 0.4 }); cue(st + wi, 'thud'); cue(st + wi + 0.1, 'sparkle', { dur: 0.9 });
  }

  return { shots: S, cues: CUES };
}
