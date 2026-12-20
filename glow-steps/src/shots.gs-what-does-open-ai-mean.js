// WHAT DOES "OPEN" REALLY MEAN IN AI? Glow Steps intro episode: four steps (closed, weights, all open, the catch) over three "ingredient" cards (weights, code, data).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'closed'; K.PILLS[1] = 'weights'; K.PILLS[2] = 'all open'; K.PILLS[3] = 'the catch';
const TAU = Math.PI * 2;

function gradTitle(str, y, size, s, a = 1) {
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text(str, 0, 0, size, g, { align: 'center', a }); ctx.restore();
}
function tag(str, x, y, size, s = 1, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.font = `800 ${size}px Sora`;
  const w = ctx.measureText(str).width + size * 1.5, h = size * 2; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(-w / 2, -h / 2, w, h, h * 0.35); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  K.text(str, 0, 4, size, C.white, { align: 'center' }); ctx.restore();
}
function cross(x, y, r, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const k = lerp(2.2, 1, eo(p)); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 3); circle(0, 0, r, C.coral);
  ctx.strokeStyle = C.white; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}
function lock(x, y, s, col, open = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 8; ctx.lineCap = 'round';
  rr(-18, -2, 36, 28, 8); ctx.fill();
  ctx.beginPath(); ctx.moveTo(-10, -2); ctx.lineTo(-10, -12 - open * 8); ctx.arc(0, -12 - open * 8, 10, Math.PI, 0); ctx.lineTo(10, -2 - open * 12); ctx.stroke(); ctx.restore();
}
const IX = [200, 540, 880], INAME = ['weights', 'code', 'data'];
/** an ingredient card. st: -1 neutral, 0 locked, 1 shared. o: { y, s, a, dx, dy, rot, glow, t } */
function ingr(i, st, o = {}) {
  const w = 210, h = 250, t = o.t || 0;
  ctx.save(); ctx.translate(IX[i] + (o.dx || 0), (o.y ?? 860) + (o.dy || 0)); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.sy ?? o.s ?? 1); ctx.globalAlpha *= o.a ?? 1;
  const sh = st === 1;
  glass_(w, h, sh, o.glow ?? 0, st === 0);
  ctx.save(); ctx.translate(0, -34);
  if (i === 0) { K.text('0.42', 0, -26, 40, sh ? C.paper : C.dim, { align: 'center', ui: true }); K.text('-1.3', 0, 20, 40, sh ? C.violetLight : C.dim, { align: 'center', ui: true }); K.text('0.07', 0, 64, 30, C.dimmer, { align: 'center', ui: true }); }
  if (i === 1) K.text('</>', 0, 10, 72, sh ? C.paper : C.dim, { align: 'center' });
  if (i === 2) for (let k = 0; k < 3; k++) { rr(-56, -34 + k * 40, 112, 26, 13); ctx.fillStyle = sh ? (k === 1 ? C.coral : C.violetLight) : 'rgba(167,159,208,0.45)'; ctx.fill(); }
  ctx.restore();
  K.text(INAME[i], 0, 92, 34, sh ? C.paper : C.dim, { align: 'center' });
  if (st === 0) lock(w / 2 - 34, -h / 2 + 38, 0.8, C.coral, 0);
  if (st === 1) lock(w / 2 - 34, -h / 2 + 38, 0.8, C.violetLight, 1);
  ctx.restore();
}
function glass_(w, h, shared, glow, dim) {
  K.glass(-w / 2, -h / 2, w, h, 36, { blur: 30, dy: 12, top: dim ? '#2B2150' : C.plum2, bot: dim ? '#201845' : C.plum });
  if (shared || glow > 0) { ctx.save(); const a = Math.max(glow, shared ? 0.55 : 0); ctx.shadowColor = K.rgba(C.violetLight, 0.9 * a); ctx.shadowBlur = 34; rr(-w / 2, -h / 2, w, h, 36); ctx.strokeStyle = K.rgba(C.violetLight, 0.95 * a); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
}
function laptop(x, y, s, on, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  K.glass(-230, -150, 460, 290, 34, { blur: 34, dy: 14, top: '#241B4A', bot: '#1A1438' });
  if (on > 0) { const g = ctx.createLinearGradient(-200, -120, 200, 100); g.addColorStop(0, K.rgba(C.violet, 0.75 * on)); g.addColorStop(1, K.rgba(C.coral, 0.55 * on)); rr(-206, -126, 412, 242, 20); ctx.fillStyle = g; ctx.fill(); }
  rr(-290, 150, 580, 32, 16); ctx.fillStyle = C.plum2; ctx.fill(); rr(-60, 152, 120, 10, 5); ctx.fillStyle = C.dimmer; ctx.fill();
  ctx.restore();
}
function box(x, y, s, open, t) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  if (open > 0) { const g = ctx.createRadialGradient(0, -80, 10, 0, -80, 330); g.addColorStop(0, K.rgba(C.violetLight, 0.8 * open)); g.addColorStop(1, K.rgba(C.violet, 0)); ctx.fillStyle = g; ctx.fillRect(-400, -420, 800, 700); }
  K.glass(-170, -60, 340, 260, 44, { blur: 40, dy: 16 });
  K.text('AI', 0, 80, 130, C.paper, { align: 'center' });
  ctx.save(); ctx.translate(-176 - open * 30, -62 - open * 62); ctx.rotate(-open * 0.32); const g = ctx.createLinearGradient(0, 0, 352, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  rr(0, -58, 352, 58, 24); ctx.fillStyle = g; ctx.fill(); ctx.restore();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const W0 = { open: Wd('open', 0), actually: Wd('actually', 0) };
  const W1 = { shares: Wd('shares', 1), maker: Wd('maker', 1) };
  const W2 = { closed: Wd('closed', 2), servers: Wd('servers', 2), chat: Wd('chat', 2), online: Wd('online', 2) };
  const W3 = { weights: Wd('weights', 3), numbers: Wd('numbers', 3), download: Wd('download', 3), run: Wd('run', 3), yourself: Wd('yourself', 3) };
  const W4 = { training: Wd('training', 4), code: Wd('code', 4), private: Wd('private', 4), not: Wd('not', 4), same: Wd('same', 4), os: Wd('open', 4) };
  const W5 = { os: Wd('open', 5), weights: Wd('weights', 5), code: Wd('code', 5), data: Wd('data', 5), few: Wd('few', 5), do: Wd('do', 5) };
  const W6 = { free: Wd('free', 6), download: Wd('download', 6), isnt: Wd("isn't", 6), run: Wd('run', 6), serious: Wd('serious', 6), hardware: Wd('hardware', 6), licenses: Wd('licenses', 6), rules: Wd('rules', 6) };
  const W7 = { ask: Wd('ask', 7), how: Wd('how', 7) };

  const UT = [W2.online + 0.2, W3.yourself + 0.05, W5.do + 0.1, W6.rules + 0.2];
  const PS = [cut(2), cut(3), cut(5), W6.licenses - 0.4];
  const PE = [cut(1) + 0.15, cut(1) + 0.4, cut(1) + 0.65, cut(1) + 0.9];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.4));
  const curAt = (t) => (t < PS[0] || t >= cut(7) ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : 3);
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
    K.text('What “open” means', 250, 318, 48, C.paper); K.text('four steps, three ingredients', 250, 372, 26, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PE[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x, x + 0.8), 7, 90, 5 + i * 7));
  };
  const unlockCue = (x) => { cue(x, 'pop', { gain: 0.8 }); cue(x + 0.02, 'sparkle', { dur: 0.7, gain: 0.65 }); };

  // ── 1 · HOOK: headline, a glass box marked AI; its lid pops open on "open", a question mark on "actually" ──
  add({ id: 'S01', at: 0, note: 'headline; AI box bobs; lid flips open on "open" with burst; ? on "actually"; drifting roll camera',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 590, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.01, p) }; },
    draw(lt, d, t) {
      K.bg(t);
      const l1 = eob(seg(lt, 0.0, 0.4)), l2 = eob(seg(lt, 0.2, 0.62));
      ctx.save(); ctx.translate(540, 350); ctx.scale(l1, l1); K.text('What makes AI', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
      gradTitle('open?', 520, 190, l2);
      const bp = eob(seg(lt, 0.5, 1.0)), op = eob(seg(t, W0.open, W0.open + 0.45));
      box(540, lerp(1560, 1090, bp) + Math.sin(t * 2.2) * 8, 1.3, op, t);
      K.burst(540, 940, seg(t, W0.open + 0.05, W0.open + 0.8), 12, 330, 3);
      const q = eob(seg(t, W0.actually, W0.actually + 0.35)); if (q > 0) { ctx.save(); ctx.translate(840, 820); ctx.rotate(0.15 + Math.sin(t * 3) * 0.05); ctx.scale(q, q); K.text('?', 0, 0, 200, C.coral, { align: 'center' }); ctx.restore(); }
      K.pip(160, lerp(1720, 1470, eo(seg(lt, 0.5, 1.1))), 0.66, { t, look: 1, lookY: -0.3, happy: t > W0.actually ? 1 : 0 });
    } });
  cue(0.1, 'pop', { gain: 0.5 }); cue(0.55, 'whoosh', { gain: 0.45 }); cue(W0.open, 'pop', { gain: 0.6 }); cue(W0.open + 0.05, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(W0.actually, 'pop', { gain: 0.45 });

  // ── 2 · the step row flies in; three ingredient cards arrive on "shares" ──
  add({ id: 'S02', at: cut(1), note: 'pills fly in (flip, drop, scale, rise); three ingredient cards flip/drop/rise on "shares"; tilting zoom-out camera',
    cam: (lt, d) => { const e = eo(clamp(lt / 1.4)); return { x: 540, y: lerp(1050, 960, e), z: lerp(1.1, 1.0, e), r: lerp(0.03, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const a0 = cut(1) + 0.75;
      for (let i = 0; i < 3; i++) {
        const p = seg(t, a0 + i * 0.16, a0 + i * 0.16 + 0.5); if (p <= 0) continue;
        const o = { t, y: 960 };
        if (i === 0) { o.sy = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(p))))); o.s = 1; }
        if (i === 1) { const b = t - (a0 + 0.32 + 0.3); o.dy = p < 1 ? lerp(-500, 0, p * p) : -34 * Math.exp(-8 * b) * Math.abs(Math.sin(b * 12)); }
        if (i === 2) { o.dy = lerp(420, 0, eo(p)); o.rot = Math.sin(p * 9) * 0.07 * (1 - p); o.a = clamp(0.3 + p * 2.5); }
        ingr(i, -1, o);
      }
      chip('what the maker shares', 540, 1330, t, W1.shares + 0.1, -0.04, 'unlock');
      K.pip(850, lerp(1720, 1560, eo(seg(lt, 0.2, 0.8))), 0.6, { t, look: -1, lookY: -0.3, happy: 1, wave: seg(lt, 1.0, 1.2) });
    } });
  cue(cut(1), 'whoosh', { gain: 0.4 }); PE.forEach((x, i) => cue(x + 0.05, ['slide', 'thud', 'zip', 'whoosh'][i], { gain: 0.4, dur: 0.35 })); [0, 1, 2].forEach((i) => cue(W1.shares - 0.2 + i * 0.16 + 0.3, ['slide', 'thud', 'pop'][i], { gain: 0.5, dur: 0.3 }));

  // ── 3 · closed: a vault frame, locks slam on the cards, chat bubbles pass in and out ──
  add({ id: 'S03', at: cut(2), note: 'vault frame draws; locks slam on all three with shake on "closed"; user bubble and reply on "chat"; push-in camera',
    cam: (lt, d, t) => { const a = t - W2.closed; return { x: lerp(560, 520, eio(lt / d)), y: lerp(1100, 960, eio(lt / d)), z: lerp(1.0, 1.14, eio(lt / d)), r: lerp(-0.012, 0.01, lt / d), dx: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 55) * 12 : 0, dy: a > 0 ? Math.exp(-8 * a) * Math.cos(a * 47) * 12 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const vp = seg(t, W2.closed - 0.3, W2.closed + 0.3);
      for (let i = 0; i < 3; i++) { const lk = seg(t, W2.closed + i * 0.08, W2.closed + i * 0.08 + 0.2); ingr(i, lk > 0 ? 0 : -1, { t, y: 960, s: lk > 0 && lk < 1 ? lerp(1.12, 1, lk) : 1 }); }
      if (vp > 0) { ctx.save(); ctx.globalAlpha = eo(vp); ctx.setLineDash([26, 16]); ctx.lineDashOffset = -t * 40; rr(80, 780, 920, 360, 50); ctx.strokeStyle = K.rgba(C.coral, 0.85); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); tag('company servers', 540, 780, 40, eob(seg(t, W2.servers - 0.1, W2.servers + 0.3)), clamp(seg(t, W2.servers - 0.1, W2.servers + 0.1) * 3), -0.02); }
      const ua = eob(seg(t, W2.chat - 0.1, W2.chat + 0.3)), ra = eob(seg(t, W2.chat + 0.45, W2.chat + 0.85));
      K.msg('Hi AI!', 960, 1260, { side: 'u', s: ua, a: clamp(ua * 3) }); K.msg('Hello! Ask me anything.', 80, 1360, { side: 'a', s: ra, a: clamp(ra * 3) });
      chip('chat only', 540, 1500, t, W2.online - 0.1, -0.04, 'eye');
    } });
  cue(cut(2), 'whoosh', { gain: 0.35 }); [0, 1, 2].forEach((i) => cue(W2.closed + i * 0.08, 'thud', { gain: 0.6 })); cue(W2.servers, 'pop', { gain: 0.5 }); cue(W2.chat, 'pop', { gain: 0.45 }); cue(W2.chat + 0.5, 'slide', { dur: 0.3 }); cue(W2.online - 0.1, 'pop', { gain: 0.5 }); unlockCue(UT[0]);

  // ── 4 · open-weight: the weights card unlocks, numbers float out, it travels into a laptop and the screen lights ──
  add({ id: 'S04', at: cut(3), note: 'weights card unlocks and glows; numbers float up on "numbers"; card flies down into the laptop on "download"; screen lights on "run"; pan camera',
    cam: (lt, d) => { const p = eio(lt / d); return { x: lerp(470, 600, p), y: lerp(1000, 1100, p), z: lerp(1.07, 1.0, p), r: lerp(0.015, -0.01, p) }; },
    draw(lt, d, t) {
      header(t);
      const un = seg(t, W3.weights, W3.weights + 0.3), fly = eio(seg(t, W3.download - 0.1, W3.download + 0.65));
      ingr(1, 0, { t, y: 860 }); ingr(2, 0, { t, y: 860 });
      const cx = lerp(IX[0], 540, fly), cy = lerp(860, 1260, fly);
      laptop(540, 1330, 1.0, eo(seg(t, W3.run, W3.run + 0.5)), eo(seg(t, W3.download - 0.5, W3.download - 0.1)));
      ingr(0, un > 0.4 ? 1 : 0, { t, y: 860, dx: cx - IX[0], dy: cy - 860, s: lerp(1.0, 0.7, fly) * (un > 0 && un < 1 ? 1 + 0.1 * Math.sin(Math.PI * un) : 1), glow: un, a: 1 - eo(seg(t, W3.download + 0.55, W3.download + 0.75)) });
      for (let k = 0; k < 6; k++) { const q = seg(t, W3.numbers + k * 0.09, W3.numbers + 1.1 + k * 0.09); if (q > 0 && q < 1) K.text(['0.42', '-1.3', '0.07', '2.9', '-0.6', '0.88'][k], 130 + k * 70 + Math.sin(q * 6 + k) * 18, lerp(760, 590, eo(q)), 38, C.violetLight, { align: 'center', ui: true, a: Math.sin(Math.PI * q) * 0.9 }); }
      { const ca = eob(seg(t, W3.weights + 0.1, W3.weights + 0.45)) * (1 - eo(seg(t, W3.download - 0.6, W3.download - 0.3))); if (ca > 0) { ctx.save(); ctx.globalAlpha *= clamp(ca * 2); K.chip('learned numbers', 540, 1250, ca, -0.03, 1, 'pen'); ctx.restore(); } }
      chip('anyone can download', 540, 1550 - 70, t, W3.download - 0.1, -0.04, 'down');
      if (t > W3.run) K.spark(540 + Math.sin(t * 5) * 120, 1250 + Math.cos(t * 4) * 50, 26, 0.8, t * 3, C.paper);
      K.pip(930, 630, 0.45, { t, look: -0.8, lookY: 0.6, happy: t > W3.run ? 1 : 0 });
    } });
  cue(cut(3), 'whoosh', { gain: 0.35 }); unlockCue(W3.weights); cue(W3.numbers, 'sparkle', { dur: 0.6, gain: 0.45 }); cue(W3.download, 'zip', { dur: 0.45 }); cue(W3.download + 0.6, 'thud', { gain: 0.55 }); cue(W3.run, 'pop', { gain: 0.6 }); cue(W3.run + 0.05, 'sparkle', { dur: 0.7, gain: 0.55 }); unlockCue(UT[1]);

  // ── 5 · yet: code and data stay locked behind crosses; "open-weight" is not "open-source" ──
  add({ id: 'S05', at: cut(4), note: 'crosses slam on data and code; "private" stamp; two tiles with a slamming not-equal sign on "same"; swinging camera',
    cam: (lt, d, t) => { const a = t - W4.same; return { x: 540, y: lerp(1060, 1010, eio(lt / d)), z: 1.08, r: Math.sin(lt * 1.3) * 0.03, dx: a > 0 ? Math.exp(-9 * a) * Math.sin(a * 60) * 12 : 0, dy: a > 0 ? Math.exp(-9 * a) * Math.cos(a * 50) * 12 : 0 }; },
    draw(lt, d, t) {
      header(t);
      ingr(0, 1, { t, y: 860, s: 0.8 }); ingr(1, 0, { t, y: 860, s: 0.8 }); ingr(2, 0, { t, y: 860, s: 0.8 });
      cross(IX[2], 742, 44, seg(t, W4.training + 0.3, W4.training + 0.55)); cross(IX[1], 742, 44, seg(t, W4.code, W4.code + 0.25));
      { const pa = eo(seg(t, W4.training - 0.2, W4.training + 0.25)) * (1 - eo(seg(t, W4.not - 0.35, W4.not - 0.05)));
        if (pa > 0) { ctx.save(); ctx.globalAlpha *= pa; ctx.translate(0, (1 - pa) * 60); K.glass(110, 1120, 860, 330, 44, { blur: 34 });
          [['training data', W4.training + 0.35, 1210], ['code', W4.code + 0.1, 1330]].forEach(([n, at, y]) => { K.text(n, 160, y, 44, C.paper); const rp = eio(seg(t, at + 0.3, at + 0.75)); rr(520, y - 30, 390 * rp, 60, 14); ctx.fillStyle = C.deep; ctx.fill(); rr(520, y - 30, 390, 60, 14); ctx.strokeStyle = 'rgba(167,159,208,0.35)'; ctx.lineWidth = 2; ctx.stroke(); if (rp > 0.95) K.text('hidden', 715, y + 2, 30, C.coral, { align: 'center', ui: true }); });
          ctx.restore(); } }
      tag('usually private', 540, 1040, 44, eob(seg(t, W4.private - 0.1, W4.private + 0.3)), clamp(seg(t, W4.private - 0.1, W4.private + 0.1) * 3), -0.03);
      const a1 = eob(seg(t, W4.not - 0.2, W4.not + 0.25)), a2 = eob(seg(t, W4.not + 0.05, W4.not + 0.5)), ne = seg(t, W4.same, W4.same + 0.3);
      K.tile('open-weight', 540 + (1 - a1) * -800, 1210, 1, { w: 640, by: 'shares the weights', a: clamp(a1 * 3) });
      K.tile('open-source', 540 + (1 - a2) * 800, 1400, 1, { w: 640, by: 'shares all three', a: clamp(a2 * 3) });
      if (ne > 0) { const k = lerp(2.6, 1, eo(clamp(ne * 1.6))); ctx.save(); ctx.translate(540, 1305); ctx.scale(k, k); ctx.globalAlpha *= clamp(ne * 4); K.text('≠', 0, 0, 110, C.coral, { align: 'center' }); ctx.restore(); }
    } });
  cue(cut(4), 'whoosh', { gain: 0.35 }); cue(W4.training + 0.3, 'thud', { gain: 0.6 }); cue(W4.code, 'thud', { gain: 0.6 }); cue(W4.private, 'pop', { gain: 0.5 }); cue(W4.not - 0.1, 'slide', { dur: 0.3 }); cue(W4.not + 0.15, 'slide', { dur: 0.3 }); cue(W4.same, 'thud', { gain: 0.8 });

  // ── 6 · open-source: all three cards shine, the tag lights up, a lone glowing dot among faded ones ──
  add({ id: 'S06', at: cut(5), note: 'cards unlock one after another on weights/code/data; "open-source" tag slams; "very few" lone dot; pull-out spiral camera; pill 2 unlocks',
    cam: (lt, d) => { const e = eo(clamp(lt / 2.5)); return { x: 540, y: lerp(1000, 960, e), z: lerp(1.26, 1.0, e), r: lerp(-0.05, 0.012, e) }; },
    draw(lt, d, t) {
      header(t);
      const un = [seg(t, W5.weights - 0.05, W5.weights + 0.2), seg(t, W5.code - 0.05, W5.code + 0.2), seg(t, W5.data - 0.05, W5.data + 0.2)];
      un.forEach((u, i) => ingr(i, u > 0.4 ? 1 : 0, { t, y: 860, s: u > 0 && u < 1 ? 1 + 0.12 * Math.sin(Math.PI * u) : 1, glow: u > 0 ? 0.6 + 0.4 * Math.sin(t * 5) : 0 }));
      const all = seg(t, W5.data + 0.1, W5.data + 0.6);
      if (all > 0) { ctx.save(); ctx.globalAlpha = (1 - eo(seg(t, W5.data + 0.6, W5.data + 1.2))) * 0.7; ctx.strokeStyle = C.violetLight; ctx.lineWidth = 10 * (1 - all); ctx.beginPath(); ctx.ellipse(540, 860, lerp(200, 760, eo(all)), lerp(150, 330, eo(all)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
      const tg = eob(seg(t, W5.os - 0.1, W5.os + 0.35)); tag('open-source', 540, 1130, 66, tg, clamp(tg * 3), -0.03);
      K.burst(540, 1130, seg(t, W5.data + 0.2, W5.data + 1.0), 12, 300, 11);
      const f = seg(t, W5.few - 0.3, W5.few + 0.3);
      if (f > 0) { for (let k = 0; k < 9; k++) { const x = 190 + k * 87, lit = k === 4; ctx.save(); ctx.translate(x, 1300); const s = eob(clamp(f * 1.3 - k * 0.05)); ctx.scale(s, s); circle(0, 0, lit ? 26 : 20, lit ? C.violetLight : 'rgba(167,159,208,0.3)'); if (lit) { ctx.shadowColor = K.rgba(C.violetLight, 0.9); ctx.shadowBlur = 30; circle(0, 0, 26, C.paper); } ctx.restore(); } }
      chip('very few do', 540, 1450, t, W5.few, -0.04, 'down');
      K.pip(930, 630, 0.45, { t, look: -0.8, lookY: 0.6, happy: t > W5.data ? 1 : 0 });
    } });
  cue(cut(5), 'whoosh', { gain: 0.35 }); cue(W5.os, 'thud', { gain: 0.55 }); [W5.weights, W5.code, W5.data].forEach((x) => { cue(x, 'pop', { gain: 0.55 }); }); cue(W5.data + 0.05, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(W5.few, 'pop', { gain: 0.5 }); unlockCue(UT[2]);

  // ── 7a · the catch: free download tile, then a run tile and a hardware meter that fills to full ──
  add({ id: 'S07', at: cut(6), note: 'download tile slides left-in; run tile slides right-in on "run"; hardware meter fills and flashes coral on "hardware"; dolly camera',
    cam: (lt, d) => { const p = eio(lt / d); return { x: lerp(580, 520, p), y: lerp(820, 1030, p), z: lerp(1.16, 1.0, p), r: lerp(0.02, -0.01, p) }; },
    draw(lt, d, t) {
      header(t);
      const a1 = eob(seg(t, W6.free - 0.2, W6.free + 0.25)), a2 = eob(seg(t, W6.run - 0.15, W6.run + 0.3));
      K.tile('Download', 540 + (1 - a1) * -900, 800, 1, { w: 760, by: 'free', a: clamp(a1 * 3) });
      K.tile('Run it', 540 + (1 - a2) * 900, 980, 1, { w: 760, by: 'needs hardware', a: clamp(a2 * 3) });
      { const fa = eob(seg(t, W6.free, W6.free + 0.3)) * (1 - eo(seg(t, W6.run - 0.5, W6.run - 0.2))); if (fa > 0) tag('FREE', 540, 1080, 110, fa, clamp(fa * 3), -0.05 + Math.sin(t * 3) * 0.02); }
      const m = eio(seg(t, W6.serious - 0.1, W6.hardware + 0.2));
      if (a2 > 0.1) { K.meter(540, 1130, 260, m, seg(t, W6.hardware, W6.hardware + 0.15) * (0.6 + 0.4 * Math.sin(t * 14))); K.text('hardware needed', 540, 1430, 36, C.dim, { ui: true, align: 'center', a: clamp(m * 3) }); }
      chip('free ≠ free to run', 540, 1540 - 40, t, W6.isnt, -0.04, 'up');
    } });
  cue(cut(6), 'whoosh', { gain: 0.35 }); cue(W6.free, 'slide', { dur: 0.35 }); cue(W6.run, 'slide', { dur: 0.35 }); cue(W6.run + 0.2, 'thud', { gain: 0.45 }); for (let k = 0; k < 5; k++) cue(W6.serious + k * 0.14, 'tock', { gain: 0.3 }); cue(W6.hardware, 'thud', { gain: 0.7 }); cue(W6.isnt, 'pop', { gain: 0.5 });

  // ── 7b · licenses: a document writes itself, then a RULES stamp slams ──
  add({ id: 'S08', at: W6.licenses - 0.1, note: 'license doc swings in and writes; stamp slams on "rules"; tight push-in with a roll settle; pill 3 unlocks',
    cam: (lt, d, t) => { const a = t - W6.rules; return { x: 540, y: 1000, z: lerp(1.0, 1.2, eio(lt / d)), r: a > 0 ? 0.03 * Math.exp(-6 * a) * Math.cos(a * 18) : lerp(-0.03, 0, eo(clamp(lt / 0.8))), dx: a > 0 ? Math.exp(-9 * a) * Math.sin(a * 60) * 10 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.05, 0.5)), wr = (t - (W6.licenses + 0.1)) * 3.2;
      ctx.save(); ctx.translate(540, 1000); ctx.rotate(lerp(0.3, -0.03, eo(seg(lt, 0.05, 0.6)))); ctx.scale(q, q);
      ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rr(-330, -260, 660, 520, 34); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent';
      ctx.save(); rr(-330, -260, 660, 520, 34); ctx.clip(); ctx.fillStyle = C.violet; ctx.fillRect(-330, -260, 660, 84); ctx.restore();
      K.text('license', -294, -216, 38, C.white);
      [0.86, 0.7, 0.8, 0.55, 0.76].forEach((w0, i) => { const p = clamp(wr - i); if (p > 0) { rr(-290, -120 + i * 70 - 11, 580 * w0 * eo(p), 22, 11); ctx.fillStyle = '#C7BEEA'; ctx.fill(); } });
      ctx.restore();
      const sp = seg(t, W6.rules, W6.rules + 0.35); if (sp > 0) { const k = lerp(2.6, 1, eo(clamp(sp * 1.6))); ctx.save(); ctx.translate(560, 1100); ctx.rotate(-0.12); ctx.scale(k, k); ctx.globalAlpha *= clamp(sp * 4); ctx.font = '800 84px Sora'; const w = ctx.measureText('RULES').width + 70, h = 140; ctx.shadowColor = K.rgba(C.coral, 0.7); ctx.shadowBlur = 30; rr(-w / 2, -h / 2, w, h, 20); ctx.fillStyle = 'rgba(21,18,46,0.85)'; ctx.fill(); ctx.shadowColor = 'transparent'; rr(-w / 2, -h / 2, w, h, 20); ctx.strokeStyle = C.coral; ctx.lineWidth = 10; ctx.stroke(); K.text('RULES', 0, 5, 84, C.coral, { align: 'center' }); ctx.restore(); }
      K.burst(560, 1100, seg(t, W6.rules + 0.1, W6.rules + 0.9), 10, 300, 7);
      chip('check the license', 540, 1480, t, W6.licenses + 0.1, 0.04, 'eye');
    } });
  cue(W6.licenses - 0.1, 'whoosh', { gain: 0.35 }); for (let k = 0; k < 6; k++) cue(W6.licenses + 0.15 + k * 0.19, 'tock', { gain: 0.3 }); cue(W6.licenses + 0.1, 'pop', { gain: 0.45 }); cue(W6.rules, 'thud', { gain: 0.8 }); unlockCue(UT[3]);

  // ── 8 · outro: "Open… how?" loops to the hook; the three cards shine, confetti ──
  add({ id: 'S09', at: cut(7), note: 'question pops (loops to the hook), "how?" gradient on "how"; three cards glow; confetti; Pip waves; orbiting pull-out camera',
    cam: (lt, d) => { const e = eo(clamp(lt / 2.2)); return { x: 540 + Math.sin(lt * 1.2) * 40, y: lerp(1040, 960, e), z: lerp(1.24, 1.0, e), r: lerp(-0.02, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.0, 0.4)), hw = eob(seg(t, W7.how - 0.05, W7.how + 0.4));
      ctx.save(); ctx.translate(540, 800); ctx.scale(q, q); K.text('Open…', 0, 0, 150, C.paper, { align: 'center' }); ctx.restore();
      if (hw > 0) gradTitle('how?', 980, 190, hw, clamp(hw * 2));
      [0, 1, 2].forEach((i) => ingr(i, 1, { t, y: 1300, s: 0.72 * eob(seg(lt, 0.3 + i * 0.1, 0.8 + i * 0.1)), glow: 0.6 + 0.4 * Math.sin(t * 4 + i) }));
      K.confetti(t - W7.how, 50);
      K.pip(850, lerp(1720, 1500, eo(seg(lt, 0.4, 1.0))), 0.6, { t, look: -0.5, lookY: -0.3, happy: 1, wave: seg(t, W7.how, W7.how + 0.25) });
    } });
  cue(cut(7), 'pop', { gain: 0.5 }); cue(W7.ask, 'pop', { gain: 0.4 }); cue(W7.how, 'thud', { gain: 0.6 }); cue(W7.how + 0.08, 'sparkle', { dur: 0.9, gain: 0.6 });

  return { shots: S, cues: CUES };
}
