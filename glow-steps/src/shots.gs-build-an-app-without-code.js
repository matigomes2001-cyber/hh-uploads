// CAN YOU BUILD AN APP WITHOUT WRITING CODE? Glow Steps episode: four steps (ask, run, tweak, test) unlock one by one with a mint check.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'ask', 'run', 'tweak', 'test');
const PX = 150, PY = 640, PW = 780, PH = 640;
const CHORES = ['Dishes', 'Laundry', 'Trash'];

const checkMark = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); };

/** the little chores app on a phone. o: { ts text scale, tick:[0..1 x3], bug 0..1, glow 0..1, rows 0..1 (rows appear) } */
function todo(x, y, s, o = {}) {
  const ts = o.ts ?? 1, rows = o.rows ?? 1;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s);
  K.glass(-215, -390, 430, 780, 64, { blur: 60, dy: 24, top: '#3A2D6A', bot: '#241A47', edge: o.glow ? K.rgba(C.violetLight, 0.3 + 0.7 * o.glow) : undefined });
  rr(-196, -371, 392, 742, 50); ctx.fillStyle = C.deep; ctx.fill();
  rr(-60, -356, 120, 28, 14); ctx.fillStyle = '#05040F'; ctx.fill();
  K.text('Chores', 0, -270, 54 * Math.min(ts, 1.25), C.paper, { align: 'center' });
  for (let k = 0; k < 3; k++) {
    const p = eob(seg(rows, k * 0.25, k * 0.25 + 0.4)); if (p <= 0) continue;
    const ry = -150 + k * 150;
    ctx.save(); ctx.translate(0, ry); ctx.scale(p, p); ctx.globalAlpha *= clamp(p * 2);
    rr(-166, -56, 332, 112, 32); ctx.fillStyle = 'rgba(245,243,255,0.07)'; ctx.fill(); ctx.strokeStyle = 'rgba(245,243,255,0.16)'; ctx.lineWidth = 2; ctx.stroke();
    circle(-110, 0, 30, 'rgba(245,243,255,0.1)');
    const tk = o.tick ? o.tick[k] || 0 : 0; if (tk > 0) checkMark(-110, 0, eob(clamp(tk)));
    if (k === 1 && o.bug > 0) { ctx.strokeStyle = K.rgba(C.coral, o.bug); ctx.lineWidth = 8; ctx.beginPath(); ctx.arc(-110, 0, 34, 0, TAU); ctx.stroke(); K.text('!', -110, 3, 40, C.coral, { align: 'center', a: o.bug }); }
    K.text(CHORES[k], -62, 3, 38 * ts, C.paper, { ui: true, w: 700 });
    ctx.restore();
  }
  const g = ctx.createLinearGradient(-130, 0, 130, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  rr(-130, 290, 260, 70, 35); ctx.fillStyle = g; ctx.fill(); K.text('+ add', 0, 326, 34, C.white, { align: 'center' });
  ctx.restore();
}
/** scrolling "code": violet scribble lines inside a panel. p 0..1 writes on, o.dim greys out */
function codeLines(x, y, w, n, p, t, o = {}) {
  ctx.save(); ctx.lineCap = 'round';
  for (let k = 0; k < n; k++) {
    const q = seg(p, k / n * 0.8, k / n * 0.8 + 0.25); if (q <= 0) continue;
    const ind = [0, 40, 40, 80, 40, 0, 40][k % 7], ww = (120 + rnd(k + (o.seed || 0)) * (w - 200 - ind)) * eo(q);
    ctx.strokeStyle = K.rgba(k % 3 === 0 ? C.coralLight : C.violetLight, 0.75 * (o.a ?? 1)); ctx.lineWidth = 18;
    ctx.beginPath(); ctx.moveTo(x + ind, y + k * 56); ctx.lineTo(x + ind + ww, y + k * 56); ctx.stroke();
  }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const UT = [Wd('chores', 2) + 0.12, Wd('made', 3) + 0.12, Wd('bigger', 4) + 0.12, Wd('fine', 5) + 0.05];
  const PS = [cut(2), cut(3), cut(4), cut(5)];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < cut(2) ? -1 : t < cut(3) ? 0 : t < cut(4) ? 1 : t < cut(5) ? 2 : t < cut(6) ? 3 : -1);
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {};
    if (t < PS[i]) return i === 0 ? { a: 0 } : { a: 0.6 * seg(t, PS[0], PS[0] + 0.5) };
    if (i === 0) { pp.sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(p))))); pp.rot = (1 - eo(p)) * -0.2; }
    if (i === 1) { const a = t - PS[1]; pp.dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)); }
    if (i === 2) { const sx = eo(p); pp.sx = Math.max(0.05, sx); pp.dx = -(1 - sx) * 100; pp.a = 0.3 + 0.7 * sx; }
    if (i === 3) { pp.dy = lerp(260, 0, eo(p)) + Math.sin(p * 9) * 8 * (1 - p); pp.a = clamp(p * 3); pp.rot = Math.sin(p * 10) * 0.05 * (1 - p); }
    return pp;
  };
  const header = (t) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.max(1, Math.min(4, cur + 1))), pulse * 0.9);
    K.text('No-code app', 250, 318, 50, C.paper); K.text('four steps to try', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };
  const unlockCues = () => UT.forEach((u) => { cue(u, 'pop', { gain: 0.7 }); cue(u + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 }); });

  // ── 1 · HOOK: headline pops, a code window gets crossed out ──
  {
    const wo = Wd('without', 0), co = Wd('code', 0);
    add({ id: 'S01', at: 0, note: 'headline pops, code window drops in, coral cross strikes it at "without"; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 600, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.45, 0.85));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('Build an app', 0, 0, 96, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 470); ctx.scale(l2, l2); ctx.font = '800 120px Sora'; const w = ctx.measureText('with no code?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('with no code?', 0, 0, 120, g, { align: 'center' }); ctx.restore();
        const e = eob(seg(lt, 0.7, 1.3));
        ctx.save(); ctx.translate(540, lerp(1500, 980, e)); ctx.rotate((1 - e) * 0.2);
        K.panel(-300, -260, 600, 520, { rim: 0.3, label: 'code', labelP: eo(seg(lt, 1.1, 1.5)) });
        codeLines(-240, -150, 520, 7, seg(lt, 1.2, 2.3), t);
        const x = eo(seg(lt, wo - 0.1, wo + 0.35));
        if (x > 0) { ctx.strokeStyle = C.coral; ctx.lineWidth = 22; ctx.lineCap = 'round'; ctx.shadowColor = K.rgba(C.coral, 0.8); ctx.shadowBlur = 24;
          ctx.beginPath(); ctx.moveTo(-250, -210); ctx.lineTo(-250 + 500 * Math.min(1, x * 2), -210 + 440 * Math.min(1, x * 2)); ctx.stroke();
          if (x > 0.5) { ctx.beginPath(); ctx.moveTo(250, -210); ctx.lineTo(250 - 500 * (x - 0.5) * 2, -210 + 440 * (x - 0.5) * 2); ctx.stroke(); } }
        ctx.restore();
        K.pip(850, lerp(1750, 1410, eo(seg(lt, 0.6, 1.3))), 0.75, { t, look: -1, lookY: -0.4, happy: lt > co - 0.1 ? 1 : 0 });
        chip('zero lines?', 330, 1470, lt, co - 0.2, -0.05, 'code');
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(0.7, 'slide', { dur: 0.35 }); cue(wo - 0.1, 'zip', { dur: 0.3, gain: 0.6 }); cue(wo + 0.15, 'thud', { gain: 0.5 }); cue(co - 0.2, 'pop', { gain: 0.5 });
  }

  // ── 2 · vibe coding: word stamp slams in, "word of the year" badge with crown + confetti ──
  {
    const st = cut(1), vb = Wd('vibe', 1) - st, wy = Wd('year', 1) - st, wd = Wd('word', 1) - st;
    add({ id: 'S02', at: st, note: 'ghost-stamp "vibe coding" spins in; crown drops onto a "2025" badge with spotlight + confetti on "year"; low punch camera',
      cam: (lt, d) => { const a = lt - wy; return { x: 540, y: lerp(1010, 900, eo(clamp(lt / 2))), z: lerp(1.15, 1.0, eo(clamp(lt / 1.6))), r: lerp(-0.03, 0, eo(clamp(lt / 1.2))), dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 10 : 0, dy: a > 0 ? Math.exp(-6 * a) * Math.cos(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        const sp = eob(seg(lt, 0.08, 0.7));
        ctx.save(); ctx.translate(540, 560); ctx.rotate((1 - sp) * 0.5); ctx.scale(sp, sp);
        K.text('vibe', 0, -80, 190, C.paper, { align: 'center', a: clamp(sp) });
        ctx.font = '800 190px Sora'; const w = ctx.measureText('coding').width; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('coding', 0, 90, 190, g, { align: 'center', a: clamp(sp) }); ctx.restore();
        K.spot(540, eo(seg(lt, wd, wy)) * 0.8);
        const p = eob(seg(lt, wy - 0.1, wy + 0.4));
        if (p > 0) {
          ctx.save(); ctx.translate(540, 1100); ctx.scale(p, p);
          K.glass(-300, -170, 600, 340, 56, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
          K.text('Word of the Year', 0, -40, 54, C.paper, { align: 'center' }); K.text('2025', 0, 80, 110, C.coralLight, { align: 'center' });
          ctx.restore();
          K.crown(540, lerp(700, 880, eob(seg(lt, wy + 0.05, wy + 0.5))), 0.9 * eob(seg(lt, wy + 0.05, wy + 0.4)), seg(lt, wy + 0.05, wy + 0.2), 0.1);
        }
        K.confetti(lt - wy, 56);
        K.pip(190, 1420, 0.7, { t, look: 1, happy: lt > wy ? 1 : 0, wave: seg(lt, wy + 0.3, wy + 0.6) });
        chip('Collins', 790, 1450, lt, Wd('collins', 1) - st, 0.05, 'pen');
      } });
    cue(st + vb - 0.1, 'whoosh'); cue(st + vb + 0.3, 'thud', { gain: 0.6 }); cue(st + wd, 'slide', { dur: 0.4, gain: 0.5 }); cue(st + wy, 'thud'); cue(st + wy + 0.1, 'sparkle', { dur: 0.9 });
  }

  // ── 3 · STEP 1 ask: pill flips, chat panel, your sentence types in ──
  {
    const st = cut(2), de = Wd('describe', 2) - st, pl = Wd('plain', 2) - st, ti = Wd('tiny', 2) - st;
    add({ id: 'S03', at: st, note: 'pill 1 flips in; chat panel rises; your message writes on with a cursor; tilt-down camera',
      cam: (lt, d) => ({ x: 540, y: lerp(1040, 900, eio(clamp(lt / 1.4))), z: lerp(1.1, 1.0, eo(clamp(lt / 1.3))), r: lerp(0.03, 0, eo(clamp(lt / 1.2))) }),
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.6));
        ctx.save(); ctx.translate(0, (1 - e) * 500);
        K.panel(PX, PY, PW, 520, { rim: 0.4, label: 'your words', labelP: eo(seg(lt, 0.4, 0.9)) });
        const p = seg(lt, pl, Wd('chores', 2) - st + 0.15), str = 'a to-do list for my chores', n = Math.round(str.length * p);
        K.glass(PX + 40, PY + 120, PW - 80, 150, 40, { blur: 18, dy: 6, top: '#43337A', bot: '#2E2358' });
        K.text(str.slice(0, n), PX + 70, PY + 196, 44, C.paper, { ui: true, w: 700 });
        if (p < 1 && lt > pl - 0.2) { ctx.fillStyle = C.coral; ctx.fillRect(PX + 74 + (ctx.font = '700 44px Inter', ctx.measureText(str.slice(0, n)).width), PY + 160, 6, 72); }
        const ax = eo(seg(lt, ti, ti + 0.4)); K.text('plain words, no code', PX + PW / 2, PY + 380, 36, C.violetLight, { align: 'center', ui: true, a: ax });
        ctx.restore();
        K.pip(300, 1380, 0.75, { t, look: 1, lookY: -0.3, happy: lt > de ? 1 : 0 });
        chip('plain words', 700, 1420, lt, de + 0.1, 0.04, 'pen');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.6, 'thud', { gain: 0.4 });
    for (let k = 0; k < 6; k++) cue(st + pl + k * 0.42, 'tock', { gain: 0.25 });
    cue(st + de + 0.1, "pop", { gain: 0.5 });
  }

  // ── 4 · STEP 2 run: code writes itself, phone slides up and the app appears ──
  {
    const st = cut(3), wr = Wd('writes', 3) - st, ru = Wd('run', 3) - st, ma = Wd('made', 3) - st;
    add({ id: 'S04', at: st, note: 'pill 2 drops with shockwave; code panel writes; phone bounces up from below with the app; rows pop; sideways dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(430, 640, eio(p)), y: lerp(980, 900, p), z: lerp(1.06, 1.0, p), r: lerp(-0.012, 0.014, p) }; },
      draw(lt, d, t) {
        header(t);
        const e = eo(seg(lt, 0.1, 0.5)); ctx.save(); ctx.translate((1 - e) * -700, 0);
        K.panel(90, PY + 20, 470, 560, { rim: 0.35, label: 'code', labelP: eo(seg(lt, 0.4, 0.9)) });
        codeLines(130, PY + 110, 400, 8, seg(lt, wr - 0.1, ru + 0.3), t, { seed: 3 });
        ctx.restore();
        const ph = eob(seg(lt, ru - 0.1, ru + 0.6)), tp = seg(lt, ru + 0.1, ru + 0.4);
        todo(780, lerp(1750, 1010, ph), 0.78, { rows: seg(lt, ru + 0.4, ma + 0.2), glow: Math.sin(Math.PI * seg(lt, ma, ma + 0.6)) });
        if (tp > 0 && tp < 1) K.ripple(540, 900, lt - ru - 0.1, 1 - tp);
        K.pip(190, 1440, 0.7, { t, look: 1, happy: lt > ma ? 1 : 0, wave: seg(lt, ma + 0.3, ma + 0.6) });
        chip('press run', 330, 1330, lt, ru, -0.05, 'unlock');
      } });
    cue(st, 'thud', { gain: 0.6 }); cue(st + 0.1, 'whoosh', { gain: 0.4 });
    for (let k = 0; k < 4; k++) cue(st + wr + k * 0.4, 'tock', { gain: 0.3 });
    cue(st + ru, 'zip', { dur: 0.3 }); cue(st + ru + 0.5, 'pop', { gain: 0.5 }); cue(st + ma, 'sparkle', { dur: 0.6, gain: 0.4 });
  }

  // ── 5 · STEP 3 tweak: you don't read the code (eye-off), you ask, the text grows ──
  {
    const st = cut(4), rd = Wd('read', 4) - st, sy = Wd('say', 4) - st, bg = Wd('bigger', 4) - st;
    add({ id: 'S05', at: st, note: 'pill 3 writes on; code card greys out with eye-off; request bubble flies in from the right; app text grows; orbit camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI * 1.2) * 80, y: lerp(900, 970, p), z: lerp(1.12, 1.03, eio(p)), r: Math.sin(p * Math.PI * 2) * 0.02 }; },
      draw(lt, d, t) {
        header(t);
        const dim = eo(seg(lt, rd, rd + 0.4));
        ctx.save(); ctx.globalAlpha *= 1 - 0.55 * dim; K.panel(90, PY + 20, 470, 560, { rim: 0.2, label: 'code', labelP: 1 }); codeLines(130, PY + 110, 400, 8, 1, t, { seed: 3, a: 1 - 0.5 * dim }); ctx.restore();
        K.eyeOff(325, PY + 300, eob(seg(lt, rd + 0.1, rd + 0.5)), clamp(dim * 2));
        const grow = eob(seg(lt, bg - 0.1, bg + 0.5));
        todo(780, 1010, 0.78, { ts: lerp(1, 1.5, grow), glow: Math.sin(Math.PI * seg(lt, bg, bg + 0.6)), tick: [0, 0, 0] });
        const q = eo(seg(lt, sy - 0.2, sy + 0.4)); K.msg('make text bigger', 960, 1420, { side: 'u', dx: (1 - q) * 700, a: q });
        K.pip(190, 1440, 0.7, { t, look: 1, lookY: -0.2, happy: lt > bg ? 1 : 0 });
        chip('just say it', 330, 1250, lt, sy + 0.1, -0.04, 'pen');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'slide', { dur: 0.3 }); cue(st + rd + 0.1, 'pop', { gain: 0.4 }); cue(st + sy, 'slide', { dur: 0.35, gain: 0.6 }); cue(st + bg, 'thud', { gain: 0.5 }); cue(st + bg + 0.05, 'sparkle', { dur: 0.5, gain: 0.4 });
  }

  // ── 6 · STEP 4 test: magnifier on the app, a tick that doesn't stay, coral bug flag ──
  {
    const st = cut(5), ts = Wd('test', 5) - st, bu = Wd('bugs', 5) - st, pf = Wd('perfectly', 5) - st;
    add({ id: 'S06', at: st, note: 'pill 4 rises with chevrons; magnifier sweeps the app; Laundry tick pops then slips away, coral "!" flags it; slow push camera with shake',
      cam: (lt, d) => { const a = lt - bu; return { x: 540, y: lerp(1000, 920, eo(clamp(lt / 1.6))), z: lerp(0.98, 1.12, eio(clamp(lt / d))), r: 0, dx: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.sin(a * 50) * 9 : 0, dy: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.cos(a * 44) * 9 : 0 }; },
      draw(lt, d, t) {
        header(t);
        const tk1 = eob(seg(lt, ts + 0.3, ts + 0.6)) * (1 - seg(lt, bu + 0.2, bu + 0.4)), bug = seg(lt, bu + 0.3, bu + 0.5);
        const tk0 = eob(seg(lt, ts + 0.1, ts + 0.4));
        todo(540, 1010, 0.82, { tick: [tk0, tk1, 0], bug: bug * (1 - 0.0) });
        const sp = eio(seg(lt, ts, bu)), mo = eob(seg(lt, ts - 0.2, ts + 0.2)) * (1 - seg(lt, bu + 0.5, bu + 0.8));
        if (mo > 0) K.magnifier(lerp(380, 640, sp) + Math.sin(lt * 3) * 20, lerp(760, 1090, sp), 0.8 * mo, mo);
        if (bug > 0) K.bubble('?', 800, 1010, eob(bug), bug);
        const fn = seg(lt, pf, pf + 0.4); chip('looks fine', 740, 1440, lt, pf, 0.04, 'eye');
        chip('hidden bug', 300, 1440, lt, bu + 0.2, -0.05, 'x');
        K.pip(150, 1190, 0.55, { t, look: 1, lookY: -0.3, happy: 0 });
        if (lt < ts + 0.2) chip("don't skip it", 540, 1440, lt, Wd('skip', 5) - st, -0.04, 'up');
      } });
    cue(st, 'slide', { dur: 0.5 }); cue(st + ts, 'whoosh', { gain: 0.5 }); cue(st + ts + 0.3, 'pop', { gain: 0.4 }); cue(st + bu + 0.2, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + bu + 0.35, 'thud', { gain: 0.5 }); cue(st + pf, 'tock', { gain: 0.4 });
  }

  // ── 7 · stay safe: small first project, two tiles struck out ──
  {
    const st = cut(6), sm = Wd('small', 6) - st, pw = Wd('passwords', 6) - st, py = Wd('payments', 6) - st;
    add({ id: 'S07', at: st, note: 'one small phone shrinks in at "small"; "Passwords" tile from the left and "Payments" tile from the right each get a coral X stamp; crane-up camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1180, 880, eio(p)), z: lerp(0.98, 1.1, eio(p)), r: lerp(0.012, -0.015, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = eob(seg(lt, 0.1, 0.7)); todo(540, 700, 0.5 * e, { rows: 1 });
        const a = eo(seg(lt, pw - 0.3, pw + 0.25)), b = eo(seg(lt, py - 0.3, py + 0.25));
        K.tile('Passwords', 540 - (1 - a) * 900, 1100, 1.1, { a: clamp(a * 2) }); K.tile('Payments', 540 + (1 - b) * 900, 1290, 1.1, { a: clamp(b * 2) });
        [[pw, 1100, a], [py, 1290, b]].forEach(([w0, yy], i) => { const x = eob(seg(lt, w0 + 0.3, w0 + 0.6)); if (x > 0) { ctx.save(); ctx.translate(850, yy); ctx.scale(x, x); circle(0, 0, 44, C.coral); ctx.strokeStyle = C.white; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-17, -17); ctx.lineTo(17, 17); ctx.moveTo(17, -17); ctx.lineTo(-17, 17); ctx.stroke(); ctx.restore(); } });
        chip('start small', 540, 330, lt, 0.3, -0.04, 'unlock');
        K.pip(180, 760, 0.55, { t, look: 1, happy: 1 });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + sm, 'pop'); cue(st + pw, 'slide', { dur: 0.35 }); cue(st + pw + 0.3, 'thud', { gain: 0.4 }); cue(st + py, 'slide', { dur: 0.35 }); cue(st + py + 0.3, 'thud', { gain: 0.4 });
  }

  // ── 8 · loop: "Yes, but check it", ring complete, Pip with the app ──
  {
    const st = cut(7), ye = Wd('yes', 7) - st, ch = Wd('check', 7) - st;
    add({ id: 'S08', at: st, note: 'ring all mint; headline question returns small; "Yes" scales in, "check it" lights up with burst; Pip with the app; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 540, p), y: lerp(880, 960, eo(p)), z: lerp(1.3, 1.0, eo(clamp(lt / 2))), r: lerp(0.02, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(540, 420, 90, 4, 4, '4', 0);
        todo(750, 960, 0.55, { tick: [1, 1, 1], glow: 0.4 });
        K.pip(300, 940, 1.2, { t, look: 0.5, lookY: -0.1, happy: lt > ye ? 1 : 0.2, wave: seg(lt, ye + 0.2, ye + 0.5) });
        const s1 = eob(seg(lt, ye - 0.1, ye + 0.3)); ctx.save(); ctx.translate(540, 1300); ctx.scale(s1, s1); K.text('Yes, but', 0, 0, 100, C.paper, { align: 'center' }); ctx.restore();
        const s2 = eob(seg(lt, ch, ch + 0.4)); ctx.save(); ctx.translate(540, 1430); ctx.scale(s2, s2); ctx.font = '800 120px Sora'; const w2 = ctx.measureText('check it').width;
        const g = ctx.createLinearGradient(-w2 / 2, 0, w2 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('check it', 0, 0, 120, g, { align: 'center', a: clamp(s2) }); ctx.restore();
        K.burst(540, 1430, seg(lt, ch + 0.1, ch + 1.0), 10, 220, 6);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + ye, 'pop'); cue(st + ch, 'thud', { gain: 0.5 }); cue(st + ch + 0.1, 'sparkle', { dur: 0.8 });
  }

  unlockCues();
  return { shots: S, cues: CUES };
}
