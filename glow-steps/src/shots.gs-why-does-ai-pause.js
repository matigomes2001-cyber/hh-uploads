// WHY DOES AI PAUSE BEFORE IT ANSWERS? Glow Steps episode: four steps (read, draft, check, answer) unlock one by one with a mint check.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'read', 'draft', 'check', 'answer');
const PX = 170, PY = 640, PW = 780, PH = 640;           // the "thinking" panel
const NOTES = ['trip: 3 days', 'pick top spots', 'add rainy-day plan'];
const rowY = (k) => PY + 100 + k * 158;                  // note rows inside the panel
const rowX = PX + 40, rowW = PW - 80, rowH = 118;

/** three bobbing dots in a glass pill: "typing / thinking" */
function dots(x, y, t, s = 1, a = 1, hot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  K.glass(-110, -50, 220, 100, 50, { blur: 24, dy: 8, edge: K.rgba(C.coral, 0.25 + 0.6 * hot) });
  for (let i = 0; i < 3; i++) circle(-56 + i * 56, Math.sin(t * 7 - i * 0.9) * 10, 14, i === 1 ? C.coralLight : C.violetLight);
  ctx.restore();
}
/** one note row. p: write-on 0..1. o: { text, flag 0..1 (coral), ok 0..1 (mint check), shake } */
function noteRow(k, p, o = {}) {
  if (p <= 0) return;
  const y = rowY(k), x = rowX + (o.shake ? Math.sin(o.shake * 40) * 8 * (1 - clamp(o.shake)) : 0);
  ctx.save();
  K.glass(x, y, rowW, rowH, 34, { blur: 18, dy: 6, top: '#43337A', bot: '#2E2358', edge: o.flag ? K.rgba(C.coral, 0.4 + 0.6 * o.flag) : undefined });
  circle(x + 58, y + rowH / 2, 28, C.violet); K.text(String(k + 1), x + 58, y + rowH / 2 + 2, 32, C.white, { align: 'center' });
  ctx.beginPath(); ctx.rect(x + 100, y, (rowW - 100) * clamp(p), rowH); ctx.clip();
  K.text(o.text ?? NOTES[k], x + 106, y + rowH / 2 + 2, 40, C.paper, { ui: true, w: 700 });
  ctx.restore();
  if (p > 0 && p < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 16; ctx.fillRect(x + 100 + (rowW - 100) * eo(p), y + 24, 6, rowH - 48); ctx.restore(); }
  if (o.ok > 0) { ctx.save(); ctx.translate(x + rowW - 50, y + rowH / 2); const q = 0.8 * eob(clamp(o.ok)); ctx.scale(q, q); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); }
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const UT = [Wd('question', 2) + 0.05, Wd('own', 3) + 0.1, Wd('off', 4) + 0.1, Wd('answer', 5) + 0.1];   // mint checks land
  const PS = [cut(2), cut(3), cut(4), cut(5)];                                                              // pill becomes current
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
  const header = (t, o = {}) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.max(1, Math.min(4, cur + 1))), pulse * 0.9);
    K.text('Why AI pauses', 250, 318, 50, C.paper); K.text('thinking, step by step', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };

  // ── 1 · HOOK: headline, a question goes in, the AI answers with three bobbing dots ──
  {
    const st = 0, pz = Wd('pause', 0), th = Wd('think', 0);
    add({ id: 'S01', at: st, note: 'headline pops, user bubble flies in from the right, dots bubble thinks, Pip looks up; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 590, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.45, 0.85));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('Why does AI', 0, 0, 90, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 470); ctx.scale(l2, l2); ctx.font = '800 150px Sora'; const w = ctx.measureText('pause?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('pause?', 0, 0, 150, g, { align: 'center' }); ctx.restore();
        const q = eo(seg(lt, 0.7, 1.2)); K.msg('Plan my 3-day trip', 940, 780, { side: 'u', dx: (1 - q) * 700, a: q });
        const dq = eob(seg(lt, pz - st - 0.1, pz - st + 0.3)); dots(250, 930, t, dq, clamp(dq), seg(lt, th - st, th - st + 0.4));
        K.pip(820, lerp(1700, 1290, eo(seg(lt, 0.6, 1.3))), 0.8, { t, look: -1, lookY: -0.5, happy: 0 });
        chip('wait...', 380, 1230, lt, pz - st + 0.3, -0.05, 'clock');
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(0.7, 'slide', { dur: 0.35 }); cue(pz - 0.1, 'pop', { gain: 0.5 });
    for (let k = 0; k < 3; k++) cue(pz + 0.4 + k * 0.3, 'tock', { gain: 0.3 }); cue(pz + 0.3, 'pop', { gain: 0.45 });
  }

  // ── 2 · "real work": a panel swings in, scribbled reasoning writes itself ──
  {
    const st = cut(1), rw = Wd('work', 1) - st, rs = Wd('reasoning', 1) - st;
    add({ id: 'S02', at: st, note: 'thinking panel swings in from the left with a tilt; scribble lines write on one by one with a cursor; pan right-to-left',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(640, 470, eio(p)), y: lerp(1000, 900, p), z: lerp(1.14, 1.0, eo(clamp(lt / 1.6))), r: lerp(0.02, -0.008, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = eo(seg(lt, 0.1, 0.7));
        ctx.save(); ctx.translate((1 - e) * -900, 0); ctx.translate(PX + PW / 2, PY + 300); ctx.rotate((1 - e) * -0.25); ctx.translate(-(PX + PW / 2), -(PY + 300));
        K.panel(PX, PY - 20, PW, PH + 40, { rim: 0.25 + 0.5 * seg(lt, rw, rw + 0.5), label: 'thinking', labelP: eo(seg(lt, 0.6, 1.1)) });
        for (let k = 0; k < 4; k++) {
          const p = seg(lt, 0.9 + k * 0.55, 1.5 + k * 0.55), y = PY + 80 + k * 125, w = [560, 640, 480, 600][k] * eo(p);
          if (p > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 22; ctx.beginPath(); ctx.moveTo(PX + 70, y); ctx.lineTo(PX + 70 + w, y + Math.sin(k) * 6); ctx.stroke();
            if (p < 1) { ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 16; ctx.fillRect(PX + 70 + w, y - 28, 6, 56); } ctx.restore(); }
        }
        ctx.restore();
        K.pip(860, 1400, 0.75, { t, look: -1, lookY: -0.4, happy: lt > rs ? 1 : 0 });
        chip('reasoning first', 420, 1430, lt, rs, -0.05, 'pen');
        K.burst(PX + PW - 80, PY + 10, seg(lt, rw, rw + 0.8), 8, 110, 2);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.4 });
    for (let k = 0; k < 4; k++) cue(st + 1.0 + k * 0.55, 'tock', { gain: 0.35 });
    cue(st + rs, 'pop', { gain: 0.5 });
  }

  // ── 3 · STEP 1: read. the pill flips in, the question lands and a magnifier reads it ──
  {
    const st = cut(2), rd = Wd('reads', 2) - st, qn = Wd('question', 2) - st;
    add({ id: 'S03', at: st, note: 'pill 1 flips in; question bubble drops into the panel; magnifier scans it; tilt-down camera',
      cam: (lt, d) => ({ x: 540, y: lerp(1030, 900, eio(clamp(lt / 1.4))), z: lerp(1.08, 1.0, eo(clamp(lt / 1.3))), r: lerp(0.03, 0, eo(clamp(lt / 1.2))) }),
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH - 80, { rim: 0.35, label: 'your question', labelP: eo(seg(lt, 0.3, 0.9)) });
        const q = eo(seg(lt, 0.3, 0.85)), by = lerp(560, PY + 260, q);
        K.msg('Plan my 3-day trip', PX + PW - 60, by, { side: 'u', a: clamp(q * 2), s: lerp(1.5, 1.15, q) });
        const sp = eio(seg(lt, rd, qn + 0.1)), mx = lerp(PX + 120, PX + PW - 120, sp), mo = eob(seg(lt, rd - 0.2, rd + 0.2)) * (1 - seg(lt, qn + 0.15, qn + 0.4));
        if (mo > 0) K.magnifier(mx, PY + 270, 0.85 * mo, mo);
        K.pip(300, 1330, 0.8, { t, look: 1, lookY: -0.2, happy: lt > qn ? 1 : 0, wave: 0 });
        chip('step one', 700, 1400, lt, 0.2, 0.04, 'eye');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.3, 'whoosh', { gain: 0.5 }); cue(st + 0.85, 'thud', { gain: 0.5 }); cue(st + rd, 'tock', { gain: 0.4 }); cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 4 · STEP 2: notes of its own, three rows write themselves ──
  {
    const st = cut(3), nt = Wd('notes', 3) - st, ow = Wd('own', 3) - st, pr = Wd('problem', 3) - st;
    add({ id: 'S04', at: st, note: 'pill 2 drops with shockwave; panel rises; three note rows write on with cursors; slow zoom in with roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 560, p), y: lerp(1000, 900, eio(p)), z: lerp(1.0, 1.15, eio(p)), r: lerp(0.02, -0.012, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.6));
        ctx.save(); ctx.translate(0, (1 - e) * 500);
        K.panel(PX, PY, PW, PH, { rim: 0.4, label: 'notes', labelP: eo(seg(lt, 0.4, 0.9)) });
        for (let k = 0; k < 3; k++) noteRow(k, seg(lt, pr - 0.4 + k * 0.55, pr + 0.3 + k * 0.55));
        ctx.restore();
        chip('its own notes', 540, 1450, lt, nt, -0.04, 'pen');
      } });
    cue(st, 'thud', { gain: 0.6 }); cue(st + 0.1, 'whoosh', { gain: 0.4 });
    for (let k = 0; k < 3; k++) cue(st + pr - 0.3 + k * 0.55, 'tock', { gain: 0.4 });
    cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 5 · STEP 3: check. a magnifier sweeps the notes, one row is flagged, rewritten, and gets a mint check ──
  {
    const st = cut(4), ck = Wd('checks', 4) - st, fx = Wd('fixes', 4) - st, of = Wd('off', 4) - st;
    add({ id: 'S05', at: st, note: 'pill 3 writes on; magnifier sweeps down the rows; row 2 flagged coral and shakes, rewritten, mint check; orbit camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI * 1.2) * 70, y: lerp(900, 960, p), z: lerp(1.12, 1.03, eio(p)), r: Math.sin(p * Math.PI * 2) * 0.02 }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.4, label: 'notes', labelP: 1 });
        const fl = seg(lt, fx - 0.5, fx - 0.2) * (1 - seg(lt, of + 0.2, of + 0.5)), fixed = seg(lt, fx + 0.3, fx + 1.0);
        noteRow(0, 1, { ok: seg(lt, ck + 0.7, ck + 1.0) });
        noteRow(1, fixed > 0 ? 1 : 1, { text: fixed > 0.5 ? 'pick spots by area' : NOTES[1], flag: fl, shake: fl > 0 ? lt - (fx - 0.5) : 0, ok: seg(lt, of + 0.3, of + 0.6) });
        noteRow(2, 1, { ok: seg(lt, of + 0.55, of + 0.85) });
        const sp = eio(seg(lt, ck, fx - 0.1)), my = lerp(rowY(0) + 60, rowY(2) + 60, sp), mo = eob(seg(lt, ck - 0.2, ck + 0.2)) * (1 - seg(lt, fx + 0.5, fx + 0.8));
        if (mo > 0) K.magnifier(PX + PW - 140 + Math.sin(lt * 3) * 40, my, 0.8 * mo, mo);
        if (fl > 0) K.bubble('?', PX + PW + 4 - 40, rowY(1) - 10, eob(seg(lt, fx - 0.5, fx - 0.2)), fl);
        chip('fixes what looks off', 540, 1450, lt, fx, 0.04, 'eye');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'slide', { dur: 0.3 });
    for (let k = 0; k < 3; k++) cue(st + ck + 0.1 + k * 0.5, 'tock', { gain: 0.3 });
    cue(st + fx - 0.45, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + fx + 0.3, 'pop', { gain: 0.5 }); cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 6 · STEP 4: the final answer. notes slide away, spotlight + confetti, the answer bubble pops ──
  {
    const st = cut(5), on = Wd('only', 5) - st, fa = Wd('final', 5) - st, an = Wd('answer', 5) - st;
    add({ id: 'S06', at: st, note: 'pill 4 rises with chevrons; notes panel slides out left; spotlight, confetti, big answer card; low punch with shake',
      cam: (lt, d) => { const a = lt - fa; return { x: 540, y: lerp(1000, 900, eo(clamp(lt / 1.6))), z: lerp(0.98, 1.1, eio(clamp(lt / 2))), r: 0, dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 10 : 0, dy: a > 0 ? Math.exp(-6 * a) * Math.cos(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        header(t);
        const gone = eo(seg(lt, on, on + 0.6));
        ctx.save(); ctx.translate(-1000 * gone, 0); ctx.globalAlpha *= 1 - gone; K.panel(PX, PY, PW, PH, { rim: 0.3, label: 'notes', labelP: 1 }); for (let k = 0; k < 3; k++) noteRow(k, 1, { text: k === 1 ? 'pick spots by area' : NOTES[k], ok: 1 }); ctx.restore();
        K.spot(540, eo(seg(lt, fa - 0.3, an)) * 0.9);
        const p = eob(seg(lt, fa - 0.1, an + 0.3));
        if (p > 0) {
          ctx.save(); ctx.translate(540, 900); ctx.scale(p, p);
          K.glass(-340, -210, 680, 420, 56, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
          K.text('Here is your', 0, -90, 54, C.dim, { align: 'center', ui: true });
          K.text('3-day plan', 0, 10, 100, C.paper, { align: 'center' });
          for (let k = 0; k < 3; k++) rr(-250 + k * 180, 100, 140, 22, 11), ctx.fillStyle = K.rgba(C.violetLight, 0.5), ctx.fill();
          ctx.restore();
        }
        K.confetti(lt - an, 56);
        K.pip(820, 1400, 0.7, { t, look: -1, happy: 1, wave: seg(lt, an + 0.2, an + 0.5) });
        chip('final answer', 330, 1440, lt, fa, -0.05, 'up');
      } });
    cue(st, 'slide', { dur: 0.5 }); cue(st + on, 'whoosh', { gain: 0.6 }); cue(st + fa, 'thud'); cue(st + fa + 0.1, 'sparkle', { dur: 0.9 }); cue(UT[3], 'pop', { gain: 0.7 });
  }

  // ── 7 · cost: a stopwatch spins, the meter fills, a quick question gets a quick reply ──
  {
    const st = cut(6), tm = Wd('time', 6) - st, pw = Wd('computing', 6) - st, qk = Wd('quick', 6) - st, nd = Wd('need', 6) - st;
    add({ id: 'S07', at: st, note: 'stopwatch drops in and spins, energy meter fills, chips; right half: quick question and instant reply; sideways dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(440, 650, eio(p)), y: lerp(940, 900, p), z: lerp(1.06, 1.0, p), r: lerp(-0.01, 0.015, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        // stopwatch
        const e = eob(seg(lt, 0.1, 0.7)), cx = 400, cy = 640;
        ctx.save(); ctx.translate(cx, cy - (1 - e) * 600); ctx.scale(e * 1.15, e * 1.15);
        circle(0, 0, 190, K.rgba(C.deep, 0.7)); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 16; ctx.beginPath(); ctx.arc(0, 0, 176, 0, TAU); ctx.stroke();
        rr(-24, -250, 48, 40, 12); ctx.fillStyle = C.violetLight; ctx.fill();
        for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; ctx.strokeStyle = K.rgba(C.paper, 0.5); ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(Math.sin(a) * 146, -Math.cos(a) * 146); ctx.lineTo(Math.sin(a) * 162, -Math.cos(a) * 162); ctx.stroke(); }
        const ha = lt * 2.4; ctx.strokeStyle = C.coral; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(Math.sin(ha) * 120, -Math.cos(ha) * 120); ctx.stroke(); circle(0, 0, 14, C.paper);
        ctx.restore();
        // meter
        const mp = eo(seg(lt, tm + 0.1, nd - 0.2)); K.meter(820, 420, 440, mp * 0.9, 0);
        K.text('power', 820, 900, 34, C.dim, { align: 'center', ui: true, a: eo(seg(lt, pw - 0.2, pw + 0.2)) });
        chip('more time', 360, 1010, lt, tm, -0.05, 'clock'); chip('more power', 640, 1120, lt, pw, 0.05, 'up', 1);
        // quick question, quick reply
        const q = eo(seg(lt, qk, qk + 0.3)), r = eo(seg(lt, qk + 0.4, qk + 0.65));
        K.msg('Say hi', 940, 1290, { side: 'u', dx: (1 - q) * 500, a: q }); K.msg('Hi!', 140, 1400, { side: 'a', dx: -(1 - r) * 500, a: r });
      } });
    cue(st, 'thud', { gain: 0.5 }); for (let k = 0; k < 5; k++) cue(st + 0.9 + k * 0.7, 'tock', { gain: 0.25 });
    cue(st + tm, 'pop', { gain: 0.5 }); cue(st + pw, 'pop', { gain: 0.5 }); cue(st + qk, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + qk + 0.45, 'pop', { gain: 0.5 });
  }

  // ── 8 · hard stuff only: a switch flips on, two tiles fly in ──
  {
    const st = cut(7), sv = Wd('save', 7) - st, tk = Wd('tricky', 7) - st, pl = Wd('planning', 7) - st;
    add({ id: 'S08', at: st, note: 'switch drops in and flips on at "save"; "tricky math" tile from the left, "plan a trip" tile from the right; crane-up camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1180, 860, eio(p)), z: lerp(0.98, 1.1, eio(p)), r: lerp(0.012, -0.015, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = eob(seg(lt, 0.05, 0.55)); K.toggle(540, lerp(300, 540, e), eio(seg(lt, sv, sv + 0.4)), 'Think hard', 1.15, clamp(e));
        const a = eo(seg(lt, tk - 0.3, tk + 0.25)), b = eo(seg(lt, pl - 0.3, pl + 0.25));
        K.tile('Tricky math', 540 - (1 - a) * 900, 830, 1.2, { a: clamp(a * 2) }); K.tile('Plan a trip', 540 + (1 - b) * 900, 1020, 1.2, { a: clamp(b * 2) });
        K.burst(540, 830, seg(lt, tk + 0.2, tk + 1.0), 8, 150, 4); K.burst(540, 1020, seg(lt, pl + 0.2, pl + 1.0), 8, 150, 9);
        chip('for hard stuff', 400, 1250, lt, sv + 0.5, -0.04, 'unlock');
        K.pip(880, 1380, 0.7, { t, look: -1, happy: 1 });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + sv + 0.1, 'tock', { gain: 0.6 }); cue(st + sv + 0.2, 'pop'); cue(st + tk, 'slide', { dur: 0.35 }); cue(st + pl, 'slide', { dur: 0.35 }); cue(st + sv + 0.5, 'pop', { gain: 0.5 });
  }

  // ── 9 · loop: "not stuck", "thinking": dots turn into a smiling Pip, ring complete ──
  {
    const st = cut(8), sk = Wd('stuck', 8) - st, tg = Wd('thinking', 8) - st;
    add({ id: 'S09', at: st, note: 'Pip big with dots bubble; "stuck" struck out in coral; "thinking" lights up; ring all mint; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 540, p), y: lerp(880, 960, eo(p)), z: lerp(1.3, 1.0, eo(clamp(lt / 2))), r: lerp(0.02, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(540, 420, 90, 4, 4, '4', 0);
        K.pip(540, 880, 1.7, { t, look: 0, lookY: -0.2, happy: lt > tg ? 1 : 0.2, wave: seg(lt, tg + 0.2, tg + 0.5) });
        dots(800, 650, t, eob(seg(lt, 0.1, 0.5)), 1 - seg(lt, tg, tg + 0.3), 0.5);
        const s1 = eob(seg(lt, 0.2, 0.6)); ctx.save(); ctx.translate(540, 1300); ctx.scale(s1, s1); K.text('Stuck?', 0, 0, 100, C.paper, { align: 'center', a: 1 - 0.5 * seg(lt, sk, sk + 0.3) });
        ctx.font = '800 100px Sora'; const w = ctx.measureText('Stuck?').width, k = eo(seg(lt, sk, sk + 0.3));
        if (k > 0) { ctx.strokeStyle = C.coral; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-w / 2, 4); ctx.lineTo(-w / 2 + w * k, 4); ctx.stroke(); }
        ctx.restore();
        const s2 = eob(seg(lt, tg, tg + 0.4)); ctx.save(); ctx.translate(540, 1430); ctx.scale(s2, s2); ctx.font = '800 110px Sora'; const w2 = ctx.measureText('Thinking').width;
        const g = ctx.createLinearGradient(-w2 / 2, 0, w2 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('Thinking', 0, 0, 110, g, { align: 'center', a: clamp(s2) }); ctx.restore();
        K.burst(540, 1430, seg(lt, tg + 0.1, tg + 1.0), 10, 220, 6);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + sk, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + tg, 'pop'); cue(st + tg + 0.1, 'sparkle', { dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
