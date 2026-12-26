// WHAT DOES 70 BILLION PARAMETERS MEAN? Glow Steps episode: four steps (start, guess, nudge, repeat) unlock one by one with a mint check.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'start', 'guess', 'nudge', 'repeat');
const PX = 130, PY = 650, PW = 820, PH = 650;          // the model panel
const COLS = 4, ROWS = 5, CW = 168, CH = 96, GX = PX + 46, GY = PY + 60;   // number grid inside the panel

const val = (i, seed) => (rnd(i * 13 + seed * 7.7) * 2 - 1).toFixed(2);
/** the grid of parameter cells. o: { rate (reshuffles per second), hold: settled values, mint: 0..1 learned tint, nudge: 0..1, hi: index of highlighted cell, a } */
function grid(t, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) {
    const i = r * COLS + c, x = GX + c * (CW + 12), y = GY + r * (CH + 14);
    const seed = Math.floor(t * (o.rate ?? 5) + i * 0.37);
    const hi = o.hi === i ? 1 : 0, nd = (o.nudge ?? 0) * (rnd(i + 5) > 0.35 ? 1 : 0);
    rr(x, y, CW, CH, 26);
    ctx.fillStyle = hi ? K.rgba(C.violet, 0.55) : K.rgba(C.deep, 0.55); ctx.fill();
    ctx.strokeStyle = (o.mint ?? 0) > 0 ? K.rgba(C.mint, 0.85 * o.mint) : nd > 0 ? K.rgba(C.coral, 0.4 + 0.5 * nd) : K.rgba(C.violetLight, hi ? 0.9 : 0.25); ctx.lineWidth = hi ? 5 : 3; ctx.stroke();
    const cur = o.hold ? val(i, 3) : val(i, seed);
    K.text(cur, x + CW / 2, y + CH / 2 + 3, 40, (o.mint ?? 0) > 0.5 ? C.mint : C.paper, { align: 'center' });
    if (nd > 0) { const up = rnd(i + 9) > 0.5; ctx.save(); ctx.translate(x + CW - 26, y + 24 + (up ? -1 : 1) * Math.sin(nd * Math.PI) * 6); ctx.strokeStyle = C.coral; ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; if (!up) ctx.scale(1, -1); ctx.beginPath(); ctx.moveTo(0, 10); ctx.lineTo(0, -8); ctx.moveTo(-8, -1); ctx.lineTo(0, -9); ctx.lineTo(8, -1); ctx.stroke(); ctx.restore(); }
  }
  ctx.restore();
}
const cellXY = (i) => [GX + (i % COLS) * (CW + 12) + CW / 2, GY + Math.floor(i / COLS) * (CH + 14) + CH / 2];

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const UT = [Wd('random', 1) + 0.15, Wd('guesses', 2) + 0.35, Wd('nudged', 3) + 0.3, Wd('learned', 4) + 0.2];   // mint checks land
  const PS = [cut(1), cut(2), cut(3), cut(4)];                                                                  // pill becomes current
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < PS[0] ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : t < cut(5) ? 3 : -1);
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
    K.text('What a parameter is', 250, 318, 50, C.paper); K.text('how it gets its number', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };

  // ── 1 · HOOK: headline, number tiles drift in depth lanes, a "70B" chip lands ──
  {
    const st = 0, sv = Wd('seventy', 0), pm = Wd('parameters', 0) - st;
    const NUMS = [['0.37', '-0.82', '0.05', '0.61', '-0.14', '0.93', '-0.47', '0.29'], ['-0.66', '0.12', '0.88', '-0.31', '0.54', '-0.9', '0.07', '0.43'], ['0.21', '-0.58', '0.77', '-0.03', '0.36', '-0.71', '0.95', '-0.25']];
    add({ id: 'S01', at: st, note: 'headline pops with gradient word; three depth lanes of number tiles drift; Pip peeks; 70B chip lands on "seventy"; drifting roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 600, p), y: 960, z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        NUMS.forEach((n, i) => K.lane(t, [780, 960, 1140][i], i % 2 ? 1 : -1, 36 + i * 14, n, [0.8, 1.0, 0.8][i], eo(clamp((lt - i * 0.12) / 0.35))));
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.45, 0.85));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('What is a', 0, 0, 90, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 460); ctx.scale(l2, l2); ctx.font = '800 128px Sora'; const w = ctx.measureText('parameter?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('parameter?', 0, 0, 128, g, { align: 'center' }); ctx.restore();
        K.pip(840, lerp(1700, 1380, eo(seg(lt, 0.6, 1.3))), 0.8, { t, look: -1, lookY: -0.5, happy: lt > pm ? 1 : 0, wave: seg(lt, pm, pm + 0.2) });
        chip('70B', 340, 1350, lt, sv - st, -0.06, '');
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(sv + 0.05, 'pop', { gain: 0.55 }); cue(pm, 'pop', { gain: 0.5 });
  }

  // ── 2 · STEP 1: start. grid of random flickering numbers; magnifier picks one number and pulls it out ──
  {
    const st = cut(1), on = Wd('one', 1) - st, nb = Wd('number', 1) - st, rd = Wd('random', 1) - st, hiCell = 6;
    add({ id: 'S02', at: st, note: 'pill 1 flips; panel swings up; grid of numbers flickers; magnifier lands on one cell, which pops out as a big card; tilt-down camera',
      cam: (lt, d) => ({ x: lerp(500, 540, eio(clamp(lt / 2))), y: lerp(1060, 920, eio(clamp(lt / 1.5))), z: lerp(1.1, 1.0, eo(clamp(lt / 1.4))), r: lerp(0.03, 0, eo(clamp(lt / 1.2))) }),
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.65));
        ctx.save(); ctx.translate(0, (1 - e) * 600);
        K.panel(PX, PY, PW, PH, { rim: 0.3, label: 'inside the AI', labelP: eo(seg(lt, 0.5, 1.0)) });
        const pick = seg(lt, nb, nb + 0.2);
        grid(t, { a: 1 - 0.55 * pick, hi: lt > on ? hiCell : -1 });
        const [cx, cy] = cellXY(hiCell), sp = eio(seg(lt, on - 0.6, on + 0.1)), mo = eob(seg(lt, on - 0.7, on - 0.4)) * (1 - seg(lt, nb + 0.1, nb + 0.35));
        if (mo > 0) K.magnifier(lerp(PX + 110, cx, sp), lerp(PY + 540, cy, sp), 0.8 * mo, mo);
        ctx.restore();
        if (pick > 0) {
          const q = eob(pick); ctx.save(); ctx.translate(540, 960); ctx.scale(q, q);
          K.glass(-260, -150, 520, 300, 48, { blur: 50, dy: 18, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.7) });
          K.text('0.37', 0, -10, 120, C.paper, { align: 'center' });
          K.text('one parameter', 0, 92, 34, C.dim, { align: 'center', ui: true }); ctx.restore();
        }
        chip('starts random', 540, 1450, lt, rd, -0.05, 'clock');
        K.pip(900, 1380, 0.6, { t, look: -1, lookY: -0.3, happy: lt > nb ? 1 : 0 });
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.2, 'whoosh', { gain: 0.5 }); cue(st + 0.7, 'thud', { gain: 0.45 });
    for (let k = 0; k < 4; k++) cue(st + 1.0 + k * 0.5, 'tock', { gain: 0.25 });
    cue(st + nb, 'pop', { gain: 0.6 }); cue(st + rd, 'pop', { gain: 0.45 }); cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 3 · STEP 2: guess. a sentence writes itself, the blank pulses, a wrong guess drops in ──
  {
    const st = cut(2), rd = Wd('reads', 2) - st, tx = Wd('text', 2) - st, gs = Wd('guesses', 2) - st, nx = Wd('next', 2) - st;
    add({ id: 'S03', at: st, note: 'pill 2 drops with shockwave; text card rises; sentence writes on with a cursor; blank pulses; guess "moon" drops into the blank; push-in camera with roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(580, 520, p), y: lerp(980, 900, eio(p)), z: lerp(1.0, 1.14, eio(p)), r: lerp(-0.02, 0.012, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.6));
        ctx.save(); ctx.translate(0, (1 - e) * 500);
        K.panel(PX, PY + 60, PW, 440, { rim: 0.35, label: 'text it reads', labelP: eo(seg(lt, 0.4, 0.9)) });
        const wp = eio(seg(lt, rd - 0.1, tx + 0.3));
        ctx.save(); ctx.beginPath(); ctx.rect(PX + 40, PY + 100, (PW - 80) * wp, 360); ctx.clip();
        K.text('The cat sat on', PX + 60, PY + 250, 66, C.paper); ctx.restore();
        if (wp > 0 && wp < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 16; ctx.fillRect(PX + 40 + (PW - 80) * wp, PY + 190, 6, 90); ctx.restore(); }
        const bp = eo(seg(lt, tx + 0.2, tx + 0.5)), pulse = 0.5 + 0.5 * Math.sin(t * 8);
        if (bp > 0) { ctx.save(); ctx.globalAlpha = bp; ctx.setLineDash([16, 12]); rr(PX + 60, PY + 320, 300, 100, 26); ctx.strokeStyle = K.rgba(C.violetLight, 0.5 + 0.4 * pulse * (lt < gs ? 1 : 0)); ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); ctx.restore(); }
        K.text('the ___', PX + 80, PY + 372, 46, C.dim, { a: bp * (1 - seg(lt, gs, gs + 0.15)) });
        const gq = lt - gs;
        if (gq > -0.05) { const y = gq < 0.3 ? lerp(PY + 150, PY + 370, eo(Math.max(0, gq) / 0.3)) : PY + 370 - 26 * Math.exp(-9 * (gq - 0.3)) * Math.abs(Math.sin((gq - 0.3) * 13));
          ctx.save(); ctx.translate(PX + 210, y); K.glass(-150, -48, 300, 96, 34, { blur: 22, dy: 8, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.8) }); K.text('moon', 0, 3, 56, C.paper, { align: 'center' }); ctx.restore(); }
        ctx.restore();
        K.burst(PX + 210, PY + 430, seg(lt, gs + 0.25, gs + 1.0), 8, 110, 5);
        K.pip(880, 1290, 0.7, { t, look: -1, lookY: -0.4, happy: lt > gs ? 1 : 0 });
        chip('guesses the next word', 470, 1500, lt, nx, 0.04, 'eye');
      } });
    cue(st, 'thud', { gain: 0.55 }); cue(st + 0.1, 'whoosh', { gain: 0.4 });
    for (let k = 0; k < 5; k++) cue(st + rd + k * 0.22, 'tock', { gain: 0.3 });
    cue(st + gs, 'pop', { gain: 0.65 }); cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 4 · STEP 3: nudge. the guess is wrong (coral), every number shifts a tiny bit with little arrows ──
  {
    const st = cut(3), wr = Wd('wrong', 3) - st, nd = Wd('nudged', 3) - st, ti = Wd('tiny', 3) - st;
    add({ id: 'S04', at: st, note: 'pill 3 writes on; wrong card flags coral with shake; grid cells ripple with small arrows; orbiting camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI * 1.2) * 70, y: lerp(900, 960, p), z: lerp(1.12, 1.03, eio(p)), r: Math.sin(p * Math.PI * 2) * 0.02 }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.35, label: 'inside the AI', labelP: 1 });
        const q = seg(lt, nd - 0.1, nd + 0.7), wave = Math.sin(Math.PI * q);
        grid(t, { hold: 1, rate: 0, nudge: wave > 0 ? wave : 0 });
        const wp = eob(seg(lt, wr - 0.3, wr + 0.1)), sh = Math.sin(lt * 50) * 8 * Math.exp(-6 * Math.max(0, lt - wr)) * (lt > wr - 0.3 ? 1 : 0);
        if (wp > 0) { ctx.save(); ctx.translate(540 + sh, 1390 - 30 * (1 - wp)); ctx.scale(wp, wp);
          K.glass(-300, -52, 600, 104, 36, { blur: 26, dy: 10, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.coral, 0.9) });
          K.text('moon', -170, 3, 52, C.coral, { align: 'center' }); K.text('not', 0, 6, 34, C.dim, { align: 'center', ui: true }); K.text('mat', 170, 3, 52, C.paper, { align: 'center' }); ctx.restore(); }
        chip('a tiny nudge', 540, 1510, lt, ti, -0.04, 'up');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'slide', { dur: 0.3 }); cue(st + wr - 0.2, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + wr, 'thud', { gain: 0.45 });
    for (let k = 0; k < 6; k++) cue(st + nd + k * 0.1, 'tock', { gain: 0.25 });
    cue(st + ti, 'pop', { gain: 0.5 }); cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 5 · STEP 4: repeat. a loop ring spins around the grid, a round counter races, the numbers settle and turn mint ──
  {
    const st = cut(4), rp = Wd('repeat', 4) - st, ov = Wd('over', 4) - st, ln = Wd('learned', 4) - st, tn = Wd('turn', 4) - st;
    add({ id: 'S05', at: st, note: 'pill 4 rises with chevrons; loop arrows orbit the grid; rounds counter races; cells settle and glow mint on "learned"; crane-down camera with a bump',
      cam: (lt, d) => { const a = lt - ln; return { x: lerp(560, 520, eio(lt / d)), y: lerp(780, 960, eio(lt / d)), z: lerp(1.16, 1.0, eo(clamp(lt / 2))), r: lerp(0.015, 0, lt / d), dy: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        header(t);
        const mint = seg(lt, ln, ln + 0.6);
        const lp = eo(seg(lt, rp - 0.2, rp + 0.3)) * (1 - seg(lt, ln + 0.3, ln + 0.7));
        if (lp > 0) { ctx.save(); ctx.translate(PX + PW / 2, PY + PH / 2); ctx.rotate(lt * 3.2); ctx.globalAlpha = lp; ctx.strokeStyle = C.coral; ctx.lineWidth = 12; ctx.lineCap = 'round'; ctx.shadowColor = K.rgba(C.coral, 0.8); ctx.shadowBlur = 24;
          for (let k = 0; k < 2; k++) { ctx.beginPath(); ctx.ellipse(0, 0, 500, 400, 0, k * Math.PI + 0.2, k * Math.PI + 2.4); ctx.stroke(); const a = k * Math.PI + 2.4, ax = Math.cos(a) * 500, ay = Math.sin(a) * 400; ctx.beginPath(); ctx.moveTo(ax - 26, ay + 8); ctx.lineTo(ax + 2, ay + 4); ctx.lineTo(ax - 8, ay - 24); ctx.stroke(); }
          ctx.restore(); }
        K.panel(PX, PY, PW, PH, { rim: 0.4, label: 'inside the AI', labelP: 1 });
        grid(t, { hold: lt > tn + 0.4, rate: lerp(6, 14, seg(lt, rp, ov)), mint });
        const cnt = Math.floor(lerp(1, 999, eio(seg(lt, rp, ln)))), ca = eob(seg(lt, rp, rp + 0.3));
        if (ca > 0) { ctx.save(); ctx.translate(540, 1425); ctx.scale(ca, ca); K.glass(-230, -56, 460, 112, 40, { blur: 24, dy: 8 }); K.text('round', -190, 3, 34, C.dim, { ui: true }); K.text(String(cnt), 190, 3, 64, C.paper, { align: 'right' }); ctx.restore(); }
        chip('again and again', 540, 1530, lt, ov, 0.04, 'clock');
        K.burst(540, PY + PH / 2, seg(lt, ln + 0.05, ln + 0.9), 10, 300, 8);
      } });
    cue(st, 'slide', { dur: 0.5 }); cue(st + rp, 'whoosh', { gain: 0.5 });
    for (let k = 0; k < 9; k++) cue(st + rp + 0.3 + k * 0.38, 'tock', { gain: 0.22 });
    cue(st + ln, 'thud', { gain: 0.5 }); cue(UT[3], 'pop', { gain: 0.7 }); cue(UT[3] + 0.05, 'sparkle', { dur: 0.8, gain: 0.6 });
  }

  // ── 6 · the big number counts up to seventy billion over a field of dots, spotlight + confetti ──
  {
    const st = cut(5), sv = Wd('seventy', 5) - st, nm = Wd('numbers', 5) - st, bn = Wd('billion', 5) - st;
    add({ id: 'S06', at: st, note: 'field of dots fades in; odometer counts up to 70,000,000,000; spotlight and confetti on "numbers"; slow pull-back with a thump',
      cam: (lt, d) => { const a = lt - nm; return { x: 540, y: lerp(900, 940, eio(lt / d)), z: lerp(1.3, 0.98, eo(clamp(lt / 2.2))), r: lerp(-0.02, 0, eo(clamp(lt / 1.5))), dx: a > 0 ? Math.exp(-6 * a) * Math.sin(a * 50) * 9 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        for (let i = 0; i < 160; i++) { const gx = 90 + (i % 16) * 60, gy = 520 + Math.floor(i / 16) * 70, a = clamp((lt - 0.1 - i * 0.004) / 0.3); ctx.globalAlpha = 0.5 * a * (0.6 + 0.4 * Math.sin(t * 3 + i)); circle(gx + (rnd(i) - 0.5) * 18, gy + (rnd(i + 3) - 0.5) * 18, 9 + 4 * rnd(i + 8), i % 5 === 0 ? C.coralLight : C.violetLight); ctx.globalAlpha = 1; }
        K.spot(540, eo(seg(lt, nm - 0.3, nm)) * 0.8);
        const p = eio(seg(lt, sv - 0.1, nm - 0.1)), done = lt > nm - 0.1;
        const str = done ? '70,000,000,000' : Math.floor(70e9 * p * (0.97 + 0.03 * rnd(Math.floor(t * 25)))).toLocaleString('en-US');
        const e = eob(seg(lt, 0.15, 0.6)); ctx.save(); ctx.translate(540, 700); ctx.scale(e, e);
        K.glass(-460, -110, 920, 220, 60, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
        ctx.font = '800 92px Sora'; const w = ctx.measureText(str).width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text(str, 0, 6, 92, g, { align: 'center' }); ctx.restore();
        const lb = eob(seg(lt, nm - 0.2, nm + 0.2)); ctx.save(); ctx.translate(575, 1000); ctx.scale(lb, lb); K.text('learned numbers', 0, 0, 78, C.paper, { align: 'center' }); ctx.restore();
        K.confetti(lt - nm, 56);
        chip('70B = 70 billion', 540, 1330, lt, bn + 0.1, -0.04, 'up');
        K.pip(860, 1500, 0.6, { t, look: -1, happy: lt > nm ? 1 : 0, wave: seg(lt, nm + 0.2, nm + 0.5) });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.5 });
    for (let k = 0; k < 8; k++) cue(st + sv + k * 0.2, 'tock', { gain: 0.25 });
    cue(st + nm, 'thud'); cue(st + nm + 0.1, 'sparkle', { dur: 0.9 });
  }

  // ── 7 · twist: a seesaw. big model tips down, more data lands on the small side and it wins ──
  {
    const st = cut(6), bg = Wd('bigger', 6) - st, sm = Wd('smaller', 6) - st, dt = Wd('data', 6) - st, bt = Wd('beat', 6) - st;
    add({ id: 'S07', at: st, note: 'seesaw beam swings in; big card heavy on the left; "data" blocks stack on the small side; beam tips; crown lands; sideways dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(600, 500, eio(p)), y: lerp(900, 860, p), z: lerp(1.0, 1.05, eio(p)), r: lerp(0.012, -0.015, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = eob(seg(lt, 0.1, 0.6)), tipTo = eo(seg(lt, dt + 0.2, bt + 0.2));
        const A = lerp(-0.18, 0.18, tipTo) + Math.sin(lt * 2.2) * 0.02 * (1 - tipTo);              // starts left side down (big), ends right side down (small wins)
        ctx.save(); ctx.translate(575, 1000); ctx.beginPath(); ctx.moveTo(-90, 160); ctx.lineTo(90, 160); ctx.lineTo(0, 0); ctx.closePath(); ctx.fillStyle = K.rgba(C.violetLight, 0.5); ctx.fill(); ctx.restore();
        ctx.save(); ctx.translate(575, 1000); ctx.rotate(A * e); ctx.scale(e, e);
        rr(-340, -18, 680, 36, 18); ctx.fillStyle = C.violetLight; ctx.fill();
        const bpp = eob(seg(lt, bg - 0.1, bg + 0.3));
        ctx.save(); ctx.translate(-215, -150); ctx.rotate(-A); ctx.scale(bpp, bpp); K.glass(-170, -110, 340, 220, 40, { blur: 30, dy: 12, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.7) }); K.text('BIG', 0, -22, 78, C.paper, { align: 'center' }); K.text('less data', 0, 52, 34, C.dim, { align: 'center', ui: true }); ctx.restore();
        const spp = eob(seg(lt, sm - 0.1, sm + 0.3));
        ctx.save(); ctx.translate(240, -100); ctx.rotate(-A); ctx.scale(spp, spp); K.glass(-150, -60, 300, 120, 36, { blur: 30, dy: 12, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.coral, 0.8) }); K.text('small', 0, 0, 62, C.paper, { align: 'center' }); ctx.restore();
        for (let k = 0; k < 4; k++) { const q = seg(lt, dt + k * 0.13, dt + 0.35 + k * 0.13), y = lerp(-900, -230 - k * 66, eo(q)); if (q > 0) { ctx.save(); ctx.translate(150 + (k % 2 ? 24 : -24), y); ctx.rotate(-A + (k - 1.5) * 0.04); rr(-100, -30, 200, 60, 16); ctx.fillStyle = k % 2 ? C.coral : C.violet; ctx.fill(); K.text('data', 0, 3, 32, C.white, { align: 'center' }); ctx.restore(); } }
        ctx.restore();
        const cq = seg(lt, bt + 0.15, bt + 0.6); if (cq > 0) K.crown(830, 440 - 60 * (1 - eo(cq)), 1.1 * eob(cq), clamp(cq * 2), 0.1);
        chip('bigger = better?', 410, 400, lt, bg + 0.1, -0.04, 'up');
        chip('data matters too', 540, 1500, lt, dt + 0.2, -0.04, 'up');
        K.burst(830, 520, seg(lt, bt + 0.2, bt + 1.0), 9, 170, 3);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + bg, 'thud', { gain: 0.5 }); cue(st + sm, 'pop', { gain: 0.5 });
    for (let k = 0; k < 4; k++) cue(st + dt + k * 0.13, 'tock', { gain: 0.4 });
    cue(st + bt + 0.15, 'thud'); cue(st + bt + 0.25, 'sparkle', { dur: 0.7 });
  }

  // ── 8 · loop: Pip with one glowing number; ring complete ──
  {
    const st = cut(7), pm = Wd('parameter', 7) - st, nb = Wd('number', 7) - st, ln = Wd('learned', 7) - st;
    add({ id: 'S08', at: st, note: 'Pip big; one glowing number tile drops in; "one learned number" writes on; ring all mint; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 540, p), y: lerp(880, 960, eo(p)), z: lerp(1.3, 1.0, eo(clamp(lt / 2))), r: lerp(0.02, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(540, 420, 90, 4, 4, '4', 0);
        K.pip(540, 930, 1.5, { t, look: 0, lookY: -0.2, happy: lt > nb ? 1 : 0.2, wave: seg(lt, ln, ln + 0.3) });
        const q = eob(seg(lt, nb - 0.2, nb + 0.3));
        ctx.save(); ctx.translate(540, lerp(700, 1340, eo(seg(lt, nb - 0.4, nb + 0.1)))); ctx.scale(q, q);
        ctx.shadowColor = K.rgba(C.violet, 0.9); ctx.shadowBlur = 40; K.glass(-200, -95, 400, 190, 52, { blur: 40, dy: 16, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.9) }); ctx.shadowBlur = 0;
        K.text('0.37', 0, 6, 110, C.paper, { align: 'center' }); ctx.restore();
        const s1 = eob(seg(lt, pm, pm + 0.4)); ctx.save(); ctx.translate(540, 1500); ctx.scale(s1, s1); ctx.font = '800 80px Sora'; const w = ctx.measureText('one learned number').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('one learned number', 0, 0, 80, g, { align: 'center', a: clamp(s1) }); ctx.restore();
        K.burst(540, 1340, seg(lt, nb, nb + 0.9), 10, 240, 6);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + pm, 'pop', { gain: 0.5 }); cue(st + nb, 'pop', { gain: 0.6 }); cue(st + nb + 0.05, 'sparkle', { dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
