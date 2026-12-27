// DOES SAYING PLEASE TO AI ACTUALLY HELP? Glow Steps episode: four steps (tone test, languages, a nudge, be clear) unlock one by one with a mint check.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'tone test', 'study 2', 'a nudge', 'be clear');
const PX = 110, PY = 640, PW = 860;                         // shared panel x / y / width

/** three bobbing dots in a glass pill: "typing / thinking" */
function dots(x, y, t, s = 1, a = 1, hot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  K.glass(-110, -50, 220, 100, 50, { blur: 24, dy: 8, edge: K.rgba(C.coral, 0.25 + 0.6 * hot) });
  for (let i = 0; i < 3; i++) circle(-56 + i * 56, Math.sin(t * 7 - i * 0.9) * 10, 14, i === 1 ? C.coralLight : C.violetLight);
  ctx.restore();
}
function check(x, y, k) {
  ctx.save(); ctx.translate(x, y); const q = 0.8 * eob(clamp(k)); ctx.scale(q, q); circle(0, 0, 30, C.mint);
  ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore();
}
/** one checklist row (step 4). p: write-on 0..1. ok: mint check 0..1 */
const RX = 170, RW = 780, RH = 118, RY = (k) => 740 + k * 158;
function listRow(k, p, str, ok = 0) {
  if (p <= 0) return;
  const y = RY(k);
  ctx.save();
  K.glass(RX + 40, y, RW - 80, RH, 34, { blur: 18, dy: 6, top: '#43337A', bot: '#2E2358' });
  circle(RX + 98, y + RH / 2, 28, C.violet); K.text(String(k + 1), RX + 98, y + RH / 2 + 2, 32, C.white, { align: 'center' });
  ctx.beginPath(); ctx.rect(RX + 140, y, (RW - 160) * clamp(p), RH); ctx.clip();
  K.text(str, RX + 146, y + RH / 2 + 2, 40, C.paper, { ui: true, w: 700 });
  ctx.restore();
  if (p > 0 && p < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 16; ctx.fillRect(RX + 140 + (RW - 160) * eo(p), y + 24, 6, RH - 48); ctx.restore(); }
  if (ok > 0) check(RX + RW - 90, y + RH / 2, ok);
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0, out = 99) => { const q = seg(t, at, at + 0.35) * (1 - seg(t, out, out + 0.25)); if (q > 0) K.chip(txt, x, y, eob(seg(t, at, at + 0.35)) * (1 - 0.3 * seg(t, out, out + 0.25)), rot + Math.sin(t * 2 + i) * 0.012, clamp(seg(t, at, at + 0.12) * (1 - seg(t, out, out + 0.25))), icon); };

  const UT = [Wd('higher', 2) + 0.2, Wd('better', 3) + 0.2, Wd('test', 4) + 0.1, Wd('want', 5) + 0.15];   // mint checks land
  const PS = [cut(2), cut(3), cut(4), cut(5)];                                                           // pill becomes current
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
    K.text('Please & AI', 250, 318, 50, C.paper); K.text('does tone matter?', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };

  // ── 1 · HOOK: headline, two requests (with and without "please") go in, dots think, Pip looks up ──
  {
    const st = 0, pl = Wd('please', 0), ac = Wd('actually', 0), ch = Wd('change', 0);
    add({ id: 'S01', at: st, note: 'headline pops; "please" request flies in from the right, dots; plain request flies in, dots; Pip rises; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 590, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, pl - 0.3, pl + 0.15));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('Does saying', 0, 0, 90, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 470); ctx.scale(l2, l2); ctx.font = '800 150px Sora'; const w = ctx.measureText('please').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('please', 0, 0, 150, g, { align: 'center', a: clamp(l2) }); ctx.restore();
        const q1 = eo(seg(lt, 0.8, 1.3)); K.msg('Please write my email', 940, 780, { side: 'u', dx: (1 - q1) * 700, a: q1 });
        const d1 = eob(seg(lt, 1.3, 1.65)); dots(250, 930, t, d1, clamp(d1), 0.2);
        const q2 = eo(seg(lt, ac - 0.1, ac + 0.35)); K.msg('Write my email', 940, 1080, { side: 'u', dx: (1 - q2) * 700, a: q2 });
        const d2 = eob(seg(lt, ch - 0.1, ch + 0.25)); dots(250, 1230, t, d2, clamp(d2), 0.5);
        K.pip(850, lerp(1750, 1400, eo(seg(lt, 0.6, 1.3))), 0.72, { t, look: -1, lookY: -0.5, happy: 0 });
        chip('does it matter?', 380, 1450, lt, ch + 0.1, -0.05, 'eye');
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(pl, 'pop', { gain: 0.5 }); cue(0.8, 'slide', { dur: 0.35 }); cue(1.35, 'pop', { gain: 0.4 });
    cue(ac, 'slide', { dur: 0.35 }); cue(ch, 'pop', { gain: 0.4 }); cue(ch + 0.15, 'pop', { gain: 0.45 });
  }

  // ── 2 · "results are messy": a balance beam with "Polite" and "Blunt" tiles never settles ──
  {
    const st = cut(1), ts = Wd('tested', 1) - st, rs = Wd('results', 1) - st, ms = Wd('messy', 1) - st;
    add({ id: 'S02', at: st, note: 'balance beam drops in with a bounce; Polite and Blunt tiles ride the ends; beam never settles; magnifier checks it; "?" pops; dolly right with tilt',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(440, 640, eio(p)), y: lerp(940, 900, p), z: lerp(1.1, 1.0, eo(clamp(lt / 1.5))), r: lerp(0.03, -0.012, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = lt < 0.35 ? lerp(-700, 0, eo(lt / 0.35)) : -26 * Math.exp(-8 * (lt - 0.35)) * Math.abs(Math.sin((lt - 0.35) * 13));
        const wob = lt > 0.6 ? Math.sin(lt * 2.7) * 0.2 * Math.exp(-0.15 * (lt - 0.6)) + Math.sin(lt * 6.1) * 0.05 * seg(lt, ts, ts + 0.3) : 0;
        ctx.save(); ctx.translate(0, e);
        // pivot
        ctx.beginPath(); ctx.moveTo(540, 900); ctx.lineTo(450, 1230); ctx.lineTo(630, 1230); ctx.closePath(); ctx.fillStyle = K.rgba(C.violetLight, 0.35); ctx.fill();
        rr(380, 1226, 320, 36, 18); ctx.fillStyle = K.rgba(C.violetLight, 0.5); ctx.fill();
        ctx.translate(540, 900); ctx.rotate(wob);
        rr(-380, -14, 760, 28, 14); ctx.fillStyle = C.violetLight; ctx.fill();
        K.tile('Polite', -260, -110, 0.78, { w: 340 }); K.tile('Blunt', 260, -110, 0.78, { w: 340 });
        circle(0, 0, 26, C.coral);
        ctx.restore();
        const mo = eob(seg(lt, ts - 0.15, ts + 0.2)) * (1 - seg(lt, rs - 0.1, rs + 0.2));
        if (mo > 0) K.magnifier(lerp(300, 780, eio(seg(lt, ts - 0.1, rs))), 780 + e, 0.85 * mo, mo);
        const q = eob(seg(lt, ms - 0.1, ms + 0.3)); K.bubble('?', 800, 640, q, clamp(q)); K.bubble('?', 300, 700, eob(seg(lt, ms + 0.1, ms + 0.4)), clamp(seg(lt, ms + 0.1, ms + 0.3)));
        K.pip(860, 1400, 0.7, { t, look: -1, lookY: -0.3, happy: 0 });
        chip('messy results', 400, 1450, lt, rs, -0.05, 'eye');
      } });
    cue(st, 'thud', { gain: 0.5 }); cue(st + 0.3, 'whoosh', { gain: 0.4 }); cue(st + ts, 'tock', { gain: 0.4 }); cue(st + rs, 'pop', { gain: 0.5 }); cue(st + ms, 'pop', { gain: 0.5 }); cue(st + ms + 0.2, 'pop', { gain: 0.4 });
  }

  // ── 3 · STEP 1: tone test. fifty quiz cells light up, then two score bars: the rude one is a hair longer ──
  {
    const st = cut(2), pn = Wd('Penn', 2) - st, fy = Wd('fifty', 2) - st, qz = Wd('questions', 2) - st, rd = Wd('rudest', 2) - st, sc = Wd('scored', 2) - st, fp = Wd('points', 2) - st - 0.45, hi = Wd('higher', 2) - st;
    const fp2 = Wd('points', 2) - st, pol = Wd('politest', 2) - st;
    add({ id: 'S03', at: st, note: 'pill 1 flips in; panel rises; 50 quiz cells light one by one; two score bars grow; coral bracket marks the small gap; slow crane-up with roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 520, p), y: lerp(1120, 900, eio(p)), z: lerp(1.0, 1.12, eio(p)), r: lerp(-0.02, 0.016, p) }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.65));
        ctx.save(); ctx.translate(0, (1 - e) * 600);
        K.panel(PX, PY, PW, 780, { rim: 0.4, label: 'quiz', labelP: eo(seg(lt, 0.4, 0.9)) });
        // 10 x 5 cells
        for (let i = 0; i < 50; i++) {
          const c = i % 10, r = Math.floor(i / 10), x = PX + 57 + c * 76, y = PY + 76 + r * 76;
          const on = eob(seg(lt, fy + i * 0.028, fy + 0.2 + i * 0.028));
          rr(x, y, 62, 62, 16); ctx.fillStyle = K.rgba(C.plum2, 0.9); ctx.fill();
          if (on > 0) { ctx.save(); ctx.translate(x + 31, y + 31); ctx.scale(on, on); rr(-31, -31, 62, 62, 16); ctx.fillStyle = C.violet; ctx.fill(); ctx.restore(); }
        }
        // score bars
        const bx = PX + 90, bw = 680, b1 = eo(seg(lt, pol - 0.3, pol + 0.5)), b2 = eo(seg(lt, rd + 0.2, sc + 0.6));
        K.text('politest', bx, PY + 540, 30, C.dim, { ui: true, a: clamp(b1 * 2) }); K.text('rudest', bx, PY + 640, 30, C.dim, { ui: true, a: clamp(b2 * 2) });
        rr(bx, PY + 565, bw, 40, 20); ctx.fillStyle = K.rgba(C.deep, 0.7); ctx.fill(); rr(bx, PY + 665, bw, 40, 20); ctx.fill();
        if (b1 > 0.02) { rr(bx, PY + 565, Math.max(40, bw * 0.808 * b1), 40, 20); ctx.fillStyle = C.violetLight; ctx.fill(); }
        if (b2 > 0.02) { rr(bx, PY + 665, Math.max(40, bw * 0.848 * b2), 40, 20); const g = ctx.createLinearGradient(bx, 0, bx + bw, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fill(); }
        // the gap
        const gp = eo(seg(lt, fp, fp + 0.35));
        if (gp > 0) { ctx.save(); ctx.globalAlpha = gp; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 24; ctx.strokeStyle = C.coral; ctx.lineWidth = 6; rr(bx + bw * 0.808 - 6, PY + 553, bw * 0.04 + 12, 164, 14); ctx.stroke(); ctx.restore(); }
        ctx.restore();
        chip('Penn State test', 380, 1480, lt, pn, -0.05, 'pen', 0, fp2 - 0.3);
        chip('about 4 points', 540, 1480, lt, fp2, 0.04, 'up', 1);
        K.burst(PX + PW - 60, PY - 20, seg(lt, fy + 1.3, fy + 2.1), 8, 110, 2);
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.3, 'whoosh', { gain: 0.5 }); cue(st + pn, 'pop', { gain: 0.45 });
    for (let k = 0; k < 8; k++) cue(st + fy + k * 0.18, 'tock', { gain: 0.3 });
    cue(st + pol, 'slide', { dur: 0.4, gain: 0.6 }); cue(st + rd + 0.2, 'slide', { dur: 0.4, gain: 0.6 }); cue(st + fp, 'thud', { gain: 0.45 }); cue(st + fp2, 'pop', { gain: 0.5 });
    cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 4 · STEP 2: three language cards flip in; a rude message drops, an extra-polite one gets a "?" ──
  {
    const st = cut(3), er = Wd('earlier', 3) - st, th = Wd('three', 3) - st, rude = Wd('rude', 3) - st, wo = Wd('worse', 3) - st, ex = Wd('extra', 3) - st, gu = Wd('guaranteed', 3) - st, bt = Wd('better', 3) - st;
    add({ id: 'S04', at: st, note: 'pill 2 drops with shockwave; panel swings in from the right; EN/ZH/JA cards flip in; rude message shakes coral; extra-polite message gets "?"; pan left to right and out',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(700, 500, eio(p)), y: lerp(980, 940, p), z: lerp(1.15, 1.0, eo(clamp(lt / 2.2))), r: lerp(-0.02, 0.01, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        const e = eo(seg(lt, 0.1, 0.7));
        ctx.save(); ctx.translate((1 - e) * 900, 0); ctx.translate(PX + PW / 2, PY + 400); ctx.rotate((1 - e) * 0.22); ctx.translate(-(PX + PW / 2), -(PY + 400));
        K.panel(PX, PY, PW, 860, { rim: 0.4, label: 'earlier study', labelP: eo(seg(lt, 0.5, 1.0)) });
        ctx.restore();
        const langs = [['EN', 'English'], ['ZH', 'Chinese'], ['JA', 'Japanese']];
        langs.forEach(([c, n], i) => {
          const p = seg(lt, th + i * 0.28 - 0.1, th + i * 0.28 + 0.4); if (p <= 0) return;
          ctx.save(); ctx.translate(PX + 140 + i * 290, 800); ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(p))))), 1);
          K.glass(-120, -95, 240, 190, 36, { blur: 20, dy: 8, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.4) });
          K.text(c, 0, -22, 78, C.paper, { align: 'center' }); K.text(n, 0, 56, 30, C.dim, { ui: true, align: 'center' }); ctx.restore();
        });
        const q1 = eob(seg(lt, rude - 0.1, rude + 0.3)), sh = seg(lt, wo - 0.1, wo + 0.6);
        K.msg('Hurry up!', 930, 1020, { side: 'u', s: q1, a: clamp(q1), hi: Math.sin(Math.PI * sh) , dx: Math.sin(sh * 40) * 8 * (1 - sh) });
        const q2 = eo(seg(lt, ex - 0.1, ex + 0.35)); K.msg('Pretty please, thank you so much!', 930, 1150, { side: 'u', dx: (1 - q2) * 700, a: q2 });
        K.bubble('?', 190, 1150, eob(seg(lt, bt - 0.2, bt + 0.2)), clamp(seg(lt, bt - 0.2, bt)));
        chip('rude: often worse', 540, 1300, lt, wo, -0.04, 'down', 0);
        chip('extra polite: no guarantee', 540, 1420, lt, gu, 0.04, 'unlock', 1);
        K.burst(PX + PW - 60, PY - 20, seg(lt, th + 0.9, th + 1.6), 8, 110, 5);
      } });
    cue(st, 'thud', { gain: 0.6 }); cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + 0.4, 'slide', { dur: 0.4, gain: 0.5 });
    for (let k = 0; k < 3; k++) cue(st + th + k * 0.28, 'tock', { gain: 0.4 });
    cue(st + rude, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + wo, 'pop', { gain: 0.5 }); cue(st + ex, 'slide', { dur: 0.35 }); cue(st + gu, 'pop', { gain: 0.5 }); cue(st + bt, 'pop', { gain: 0.4 });
    cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 5 · STEP 3: a gauge needle that only nudges a little, then flips with a new model and a new test ──
  {
    const st = cut(4), tn = Wd('tone', 4) - st, ng = Wd('nudge', 4) - st, fl = Wd('flip', 4) - st, md = Wd('model', 4) - st, ts = Wd('test', 4) - st;
    const GX = 540, GY = 1090, GR = 300;
    add({ id: 'S05', at: st, note: 'pill 3 writes on; gauge spins in; needle makes a tiny nudge; flips with a "new model" tile and flips back with a "new test" tile; orbit camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI * 1.2) * 70, y: lerp(920, 980, p), z: lerp(1.12, 1.03, eio(p)), r: Math.sin(p * Math.PI * 2) * 0.02 }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.7));
        ctx.save(); ctx.translate(GX, GY); ctx.scale(e * 1.12, e * 1.12); ctx.rotate((1 - e) * -0.8);
        K.glass(-360, -380, 720, 470, 56, { blur: 50, dy: 20, top: '#2D2358', bot: '#1F1745' });
        ctx.lineCap = 'round'; ctx.lineWidth = 34; ctx.strokeStyle = K.rgba(C.violetLight, 0.2); ctx.beginPath(); ctx.arc(0, 0, GR - 40, Math.PI * 1.1, Math.PI * 1.9); ctx.stroke();
        for (let i = 0; i <= 10; i++) { const a = lerp(Math.PI * 1.1, Math.PI * 1.9, i / 10); ctx.strokeStyle = K.rgba(C.paper, 0.45); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.cos(a) * (GR - 5), Math.sin(a) * (GR - 5)); ctx.lineTo(Math.cos(a) * (GR + 25), Math.sin(a) * (GR + 25)); ctx.stroke(); }
        // needle angle: up = -PI/2. nudge right, flip left, flip right again
        const nd = eob(seg(lt, ng - 0.2, ng + 0.35)) * 0.12, f1 = eob(seg(lt, md - 0.1, md + 0.35)), f2 = eob(seg(lt, ts - 0.1, ts + 0.35));
        const ang = -Math.PI / 2 + nd - f1 * 0.24 + f2 * 0.24 + (lt > 0.8 ? Math.sin(t * 9) * 0.004 : 0);
        ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 22; ctx.strokeStyle = C.coral; ctx.lineWidth = 14; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.cos(ang) * (GR - 60), Math.sin(ang) * (GR - 60)); ctx.stroke(); ctx.restore();
        circle(0, 0, 26, C.paper);
        K.text('tone', 0, 52, 34, C.dim, { ui: true, align: 'center' });
        ctx.restore();
        const a = eo(seg(lt, md - 0.3, md + 0.2)), b = eo(seg(lt, ts - 0.3, ts + 0.2));
        K.tile('New model', 300 - (1 - a) * 700, 1285, 0.85, { w: 480, a: clamp(a * 2) }); K.tile('New test', 770 + (1 - b) * 700, 1285, 0.85, { w: 480, a: clamp(b * 2) });
        K.burst(300, 1285, seg(lt, md + 0.2, md + 0.9), 7, 110, 4); K.burst(770, 1285, seg(lt, ts + 0.2, ts + 0.9), 7, 110, 8);
        K.pip(540, 1340, 0.75, { t, look: 0, lookY: -0.3, happy: lt > ng ? 1 : 0, a: 1 - seg(lt, md - 0.4, md - 0.1) });
        chip('just a nudge', 540, 1470, lt, ng, -0.04, 'up', 0, fl + 0.5);
        chip('can flip', 540, 1470, lt, fl + 0.55, 0.04, 'eye', 1);
              } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'slide', { dur: 0.3 }); cue(st + 0.5, 'thud', { gain: 0.4 });
    cue(st + tn, 'tock', { gain: 0.4 }); cue(st + ng, 'pop', { gain: 0.5 }); cue(st + md - 0.25, 'slide', { dur: 0.3, gain: 0.5 }); cue(st + md + 0.1, 'thud', { gain: 0.5 });
    cue(st + ts - 0.25, 'slide', { dur: 0.3, gain: 0.5 }); cue(st + ts + 0.1, 'thud', { gain: 0.5 }); cue(st + fl + 0.55, 'pop', { gain: 0.45 });
    cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 6 · STEP 4: what really helps: three rows write on and each gets a mint check ──
  {
    const st = cut(5), hp = Wd('helps', 5) - st, gl = Wd('goal', 5) - st, dt = Wd('details', 5) - st, fm = Wd('format', 5) - st, wn = Wd('want', 5) - st;
    add({ id: 'S06', at: st, note: 'pill 4 rises with chevrons; panel slides up from below; goal, details and format rows write on with cursors, each gets a mint check; spotlight at the end; punch camera with shake',
      cam: (lt, d) => { const a = lt - wn; return { x: 540, y: lerp(1040, 900, eo(clamp(lt / 1.6))), z: lerp(0.98, 1.1, eio(clamp(lt / (d)))), r: 0, dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 8 : 0, dy: a > 0 ? Math.exp(-6 * a) * Math.cos(a * 44) * 8 : 0 }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, hp - 0.5, hp + 0.1));
        ctx.save(); ctx.translate(0, (1 - e) * 700);
        K.panel(RX, 650, RW, 640, { rim: 0.35 + 0.5 * seg(lt, wn, wn + 0.4), label: 'a clear prompt', labelP: eo(seg(lt, hp - 0.2, hp + 0.4)) });
        listRow(0, seg(lt, gl - 0.5, gl + 0.3), 'say your goal', seg(lt, gl + 0.55, gl + 0.85));
        listRow(1, seg(lt, dt - 0.5, dt + 0.35), 'add the details', seg(lt, dt + 0.6, dt + 0.9));
        listRow(2, seg(lt, fm - 0.5, fm + 0.3), 'name the format', seg(lt, fm + 0.6, fm + 0.9));
        ctx.restore();
        K.spot(540, eo(seg(lt, wn - 0.2, wn + 0.3)) * 0.5 * (1 - seg(lt, wn + 1.2, wn + 1.8)));
        K.confetti(lt - wn - 0.1, 40);
        K.pip(860, 1420, 0.7, { t, look: -1, happy: lt > wn ? 1 : 0, wave: seg(lt, wn + 0.2, wn + 0.5) });
        chip('be specific', 380, 1450, lt, hp + 0.3, -0.05, 'pen');
      } });
    cue(st, 'slide', { dur: 0.5 }); cue(st + hp - 0.4, 'whoosh', { gain: 0.5 });
    [gl, dt, fm].forEach((x) => { for (let k = 0; k < 3; k++) cue(st + x - 0.45 + k * 0.2, 'tock', { gain: 0.3 }); cue(st + x + 0.6, 'pop', { gain: 0.4 }); });
    cue(st + wn, 'thud', { gain: 0.6 }); cue(st + wn + 0.1, 'sparkle', { dur: 0.9 }); cue(UT[3], 'pop', { gain: 0.7 });
  }

  // ── 7 · loop: "please" barely moves the needle; "exactly what you want" lights up; ring all mint ──
  {
    const st = cut(6), pl = Wd('please', 6) - st, by = Wd('Barely', 6) - st, sy = Wd('Saying', 6) - st, ex = Wd('exactly', 6) - st, wt = Wd('what', 6) - st;
    add({ id: 'S07', at: st, note: 'ring all mint; "please" tile drops in next to a nearly empty meter ("barely"); both slide off, big "exactly what you want" writes in with a burst; Pip waves; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(580, 540, p), y: lerp(900, 960, eo(p)), z: lerp(1.28, 1.0, eo(clamp(lt / 2.4))), r: lerp(0.02, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(540, 420, 90, 4, 4, '4', 0);
        const gone = eo(seg(lt, sy - 0.1, sy + 0.5));
        const a = eob(seg(lt, pl - 0.3, pl + 0.15)) * (1 - gone);
        ctx.save(); ctx.translate(-gone * 700, 0);
        K.tile('please', 300, 640 - (1 - clamp(a)) * 500, 0.9, { w: 420, a: clamp(a) });
        const mp = eo(seg(lt, by - 0.1, by + 0.5)) * 0.12 + 0.02;
        K.meter(800, 540, 260, mp, 0); K.text('effect', 800, 850, 30, C.dim, { ui: true, align: 'center', a: clamp(a) });
        ctx.restore();
        chip('barely', 340, 1420, lt, by, -0.05, 'down', 0, sy - 0.1);
        K.pip(540, 900, 1.3, { t, look: 0, lookY: -0.1, happy: lt > ex ? 1 : 0.2, wave: seg(lt, wt + 0.2, wt + 0.5) });
        const s1 = eob(seg(lt, ex - 0.05, ex + 0.35)), s2 = eob(seg(lt, wt + 0.05, wt + 0.45));
        ctx.save(); ctx.translate(540, 1290); ctx.scale(s1, s1); K.text('exactly', 0, 0, 100, C.paper, { align: 'center', a: clamp(s1) }); ctx.restore();
        ctx.save(); ctx.translate(540, 1420); ctx.scale(s2, s2); ctx.font = '800 108px Sora'; const w2 = ctx.measureText('what you want').width;
        const g = ctx.createLinearGradient(-w2 / 2, 0, w2 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('what you want', 0, 0, 108, g, { align: 'center', a: clamp(s2) }); ctx.restore();
        K.burst(540, 1370, seg(lt, wt + 0.1, wt + 1.0), 10, 260, 6);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + pl, 'thud', { gain: 0.5 }); cue(st + by, 'pop', { gain: 0.4 }); cue(st + sy, 'whoosh', { gain: 0.5 });
    cue(st + ex, 'pop'); cue(st + wt + 0.05, 'pop', { gain: 0.6 }); cue(st + wt + 0.1, 'sparkle', { dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
