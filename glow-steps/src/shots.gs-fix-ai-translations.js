// CAN YOU GET PAID TO FIX AI TRANSLATIONS? Glow Steps episode: what post editing is, three steps (pick, compare, fix) and one catch (test).
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'pick', 'compare', 'fix', 'test');
K.PILL_TAGS.splice(0, 4, 'YOU', 'AI', 'YOU', 'AGENCY');

const CHECK = (x, y, k) => { ctx.save(); ctx.translate(x, y); ctx.scale(k, k); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); };

// ── a "sentence card": rows of word chips. Chip ids run row by row. ──
const ROWS_SRC = [[140, 100, 180, 130, 110], [170, 130, 210, 100]];
const ROWS_OUT = [[120, 150, 100, 180, 130], [120, 190, 140, 180]];
const CH = 46, GAP = 16, CARD_W = 820, CARD_H = 250;
function chipRects(rows) {
  const out = []; let id = 0;
  rows.forEach((r, ri) => { let x = 40; r.forEach((w) => { out.push({ id: id++, x, y: 78 + ri * 72, w }); x += w + GAP; }); });
  return out;
}
/** draws a card with its label at (x, y) = top-left. st: { a, flag:{id:0..1}, ok:{id:0..1}, swap, gap, label, rows, shine, dim } */
function card(x, y, st = {}) {
  const rows = st.rows || ROWS_OUT, rects = chipRects(rows);
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= st.a ?? 1;
  K.glass(0, 0, CARD_W, CARD_H, 40, { blur: 40, dy: 14, edge: st.edge });
  K.text(st.label || '', 40, 44, 28, C.dim, { ui: true, w: 700 });
  rects.forEach((q) => {
    let cx = q.x, flag = st.flag?.[q.id] || 0, ok = st.ok?.[q.id] || 0, sx = 1, gapE = 0;
    if (st.swap != null && (q.id === 3 || q.id === 4)) { const o = rects[q.id === 3 ? 4 : 3]; const p = eio(clamp(st.swap)); const tx = q.id === 3 ? o.x + o.w - q.w : o.x; cx = lerp(q.x, tx, p); }
    if (st.gapId === q.id) gapE = 1 - clamp(st.gap ?? 0);
    const base = st.shine ? 0.85 : 0.55;
    ctx.save(); ctx.translate(cx + q.w / 2, q.y + CH / 2);
    if (st.flipId === q.id) sx = Math.max(0.05, Math.abs(Math.cos(clamp(st.flip ?? 0) * Math.PI)));
    ctx.scale(sx, 1);
    if (st.gapId === q.id && gapE > 0.02) {
      ctx.setLineDash([14, 10]); rr(-q.w / 2, -CH / 2, q.w, CH, 23); ctx.strokeStyle = K.rgba(C.coral, 0.9); ctx.lineWidth = 4; ctx.stroke(); ctx.setLineDash([]);
    } else {
      const wv = st.gapId === q.id ? q.w * eo(clamp(st.gap ?? 0)) : q.w;
      const col = flag > 0.5 ? C.coral : K.rgba(C.violetLight, base);
      rr(-q.w / 2, -CH / 2, wv, CH, 23); ctx.fillStyle = col; ctx.fill();
      if (flag > 0 && flag <= 0.5) { ctx.globalAlpha *= 0.9; rr(-q.w / 2, -CH / 2, wv, CH, 23); ctx.fillStyle = K.rgba(C.coral, flag * 2); ctx.fill(); }
    }
    ctx.restore();
    if (ok > 0) CHECK(cx + q.w - 6, q.y - 4, 0.5 * eob(clamp(ok)));
    if (flag > 0.5 && st.flagMark) { K.text('!', cx + q.w / 2, q.y + CH / 2 + 2, 30, C.white, { align: 'center' }); }
  });
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, lt, at, rot, icon, i = 0) => { const q = seg(lt, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(lt * 2 + i) * 0.012, seg(lt, at, at + 0.12), icon); };

  // step state on the film clock
  const PS = [cut(2), cut(3), cut(4), cut(5)];
  const UT = [Wd('judge', 2) + 0.05, Wd('side', 3, 'e') - 0.2, Wd('lost', 4, 'e') - 0.15, Wd('apply', 5, 'e') - 0.2];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < PS[0] ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : t < cut(6) ? 3 : -1);
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {};
    if (t < PS[i]) return i === 0 ? { a: 0 } : { a: 0.6 * seg(t, PS[0], PS[0] + 0.5) };
    if (i === 0) { pp.dx = -(1 - eo(p)) * 160; pp.a = clamp(p * 3); pp.rot = (1 - eo(p)) * 0.12; }
    if (i === 1) { pp.sy = Math.max(0.05, eo(p)); pp.dy = (1 - eo(p)) * 40; pp.a = 0.3 + 0.7 * eo(p); }
    if (i === 2) { const a = t - PS[2]; pp.dy = a < 0.25 ? lerp(-200, 0, eo(a / 0.25)) : -26 * Math.exp(-9 * (a - 0.25)) * Math.abs(Math.sin((a - 0.25) * 14)); }
    if (i === 3) { pp.dy = lerp(240, 0, eo(p)) + Math.sin(p * 9) * 8 * (1 - p); pp.a = clamp(p * 3); pp.rot = Math.sin(p * 10) * 0.05 * (1 - p); }
    return pp;
  };
  const header = (t, title = 'Fixing AI text', sub = 'step by step') => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, (cur < 0 && done > 3.5 ? '4' : String(Math.max(1, Math.min(4, cur + 1)))), pulse * 0.9);
    K.text(title, 250, 318, 50, C.paper); K.text(sub, 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };
  const grad = (w, a = C.violetLight, b = C.coral) => { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
  const arrow = (x1, y1, x2, y2, p, col = C.violetLight) => { if (p <= 0) return; ctx.save(); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; const ex = lerp(x1, x2, p), ey = lerp(y1, y2, p); ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(ex, ey); ctx.stroke(); if (p > 0.85) { const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(ex - 30 * Math.cos(a - 0.5), ey - 30 * Math.sin(a - 0.5)); ctx.lineTo(ex, ey); ctx.lineTo(ex - 30 * Math.cos(a + 0.5), ey - 30 * Math.sin(a + 0.5)); ctx.stroke(); } ctx.restore(); };

  // ── S01 · HOOK: headline, a source card flips in, an arrow writes on, the AI card drops with a shockwave ──
  {
    const fx = Wd('fix', 0), ai = Wd('AI', 0), tr = Wd('translates', 0);
    add({ id: 'S01', at: 0, note: 'headline pops in three lines, source card flips, arrow writes on, AI card drops with a ripple; slow drifting roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 590, p), y: 960, z: lerp(1.0, 1.08, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.15, 0.5)), l2 = eob(seg(lt, 0.4, 0.8)), l3 = eob(seg(lt, 0.65, 1.05));
        ctx.save(); ctx.translate(540, 310); ctx.scale(l1, l1); K.text('Can you get paid to', 0, 0, 70, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 450); ctx.scale(l2, l2); ctx.font = '800 170px Sora'; const w2 = ctx.measureText('fix AI').width; K.text('fix AI', 0, 0, 170, grad(w2), { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 600); ctx.scale(l3, l3); ctx.font = '800 100px Sora'; const w3 = ctx.measureText('translations?').width; K.text('translations?', 0, 0, 100, grad(w3, C.coralLight, C.violetLight), { align: 'center' }); ctx.restore();
        // source card flips in
        const fp = seg(lt, fx - 0.5, fx);
        if (fp > 0) { ctx.save(); ctx.translate(540, 840 + 125); ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(fp))))), 1); ctx.rotate((1 - eo(fp)) * -0.15); ctx.translate(-540, -965); card(130, 840, { label: 'original', rows: ROWS_SRC }); ctx.restore(); }
        arrow(540, 1110, 540, 1210, eo(seg(lt, ai - 0.35, ai)), C.violetLight);
        // AI card drops with a shockwave
        const dp = seg(lt, tr - 0.5, tr), a = lt - tr;
        if (dp > 0) {
          const yy = a < 0 ? lerp(1160, 1250, dp * dp) : 1250 - 40 * Math.exp(-6 * a) * Math.abs(Math.sin(a * 11));
          card(130, yy, { label: 'AI translation', a: clamp(dp * 3), rows: ROWS_OUT });
          const sp = seg(lt, tr, tr + 0.7);
          if (sp > 0 && sp < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 8 * (1 - sp); ctx.globalAlpha = 0.6 * (1 - sp); ctx.beginPath(); ctx.ellipse(540, 1510, lerp(120, 420, eo(sp)), lerp(16, 50, eo(sp)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
        }
        K.pip(930, lerp(1800, 1640, eo(seg(lt, 0.7, 1.4))), 0.5, { t, look: -1, lookY: -0.4 });
      } });
    cue(0.15, 'pop', { gain: 0.5 }); cue(0.4, 'whoosh', { gain: 0.5 }); cue(0.65, 'pop', { gain: 0.5 }); cue(fx, 'zip', { dur: 0.35, gain: 0.5 }); cue(ai - 0.3, 'slide', { dur: 0.3 }); cue(tr, 'thud', { gain: 0.5 }); cue(tr + 0.05, 'sparkle', { dur: 0.5, gain: 0.4 });
  }

  // ── S02a · "machine translation is fast but it still slips": a fast progress bar, then one chip slips ──
  const split = Wd('so', 1) - 0.1;
  {
    const st = cut(1), ma = Wd('machine', 1) - st, fa = Wd('fast', 1) - st, sl = Wd('slips', 1) - st, en = split - st;
    add({ id: 'S02', at: st, note: 'AI card fills chip by chip super fast with a speed bar, then one chip turns coral and wobbles (slip); push-in with tilt',
      cam: (lt, d) => ({ x: lerp(500, 560, lt / d), y: lerp(1100, 900, eo(clamp(lt / 1.4))), z: lerp(1.16, 1.0, eo(clamp(lt / 1.6))), r: lerp(0.03, 0, eo(clamp(lt / 1.4))) }),
      draw(lt, d, t) {
        K.bg(t);
        ctx.save(); ctx.translate(540, 420); const cp = eob(seg(lt, 0.1, 0.5)); ctx.scale(cp, cp); K.text('machine translation', 0, 0, 62, C.paper, { align: 'center' }); ctx.restore();
        const rp = seg(lt, ma, fa + 0.5);
        // fast bar
        K.glass(130, 620, 820, 90, 45, { blur: 24, dy: 8 });
        ctx.save(); rr(150, 640, 780, 50, 25); ctx.clip(); const g = ctx.createLinearGradient(150, 0, 930, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fillRect(150, 640, 780 * eo(rp), 50); ctx.restore();
        K.text('fast', 540, 665, 36, C.white, { align: 'center', a: eo(seg(lt, fa, fa + 0.3)) });
        // the card: chips fill in
        const shake = Math.sin(lt * 50) * 6 * (lt > sl && lt < sl + 0.5 ? 1 - seg(lt, sl, sl + 0.5) : 0);
        const flag = seg(lt, sl, sl + 0.25);
        ctx.save(); ctx.translate(shake, 0);
        card(130, 800, { label: 'AI translation', rows: ROWS_OUT, a: eo(seg(lt, ma - 0.1, ma + 0.4)), flag: { 2: flag > 0.5 ? 1 : flag }, flagMark: true });
        ctx.restore();
        chip('it still slips', 540, 1250, lt, sl + 0.1, -0.05, 'down');
        if (flag > 0) { ctx.save(); ctx.translate(130 + 40 + 150 + 110 + 32 + 55, 785); ctx.scale(eob(flag), eob(flag)); ctx.rotate(0.1); K.text('?', 0, 0, 64, C.coral, { align: 'center' }); ctx.restore(); }
        K.pip(910, lerp(1800, 1500, eo(seg(lt, 0.5, 1.2))), 0.55, { t, look: -1, lookY: -0.5, happy: 0 });
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.5 }); for (let k = 0; k < 5; k++) cue(st + ma + 0.05 + k * 0.1, 'tock', { gain: 0.3 }); cue(st + fa, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + sl, 'thud', { gain: 0.5 }); cue(st + sl + 0.1, 'pop', { gain: 0.5 });
  }

  // ── S02b · "so people review it, and that job is called post editing": magnifier scans, stamp card writes on ──
  {
    const st = split, pe = Wd('people', 1) - st, rv = Wd('review', 1) - st, jb = Wd('job', 1) - st, po = Wd('post', 1) - st;
    add({ id: 'S03', at: st, note: 'magnifier scans the card, the flagged chip gets a coral circle, then a post editing card writes on with cursor; lateral dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 470, eio(p)), y: lerp(930, 1010, eio(p)), z: lerp(1.08, 1.0, eo(p)), r: lerp(-0.02, 0.014, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        card(130, 480, { label: 'AI translation', rows: ROWS_OUT, flag: { 2: 1 }, flagMark: true });
        const sp = eio(seg(lt, rv - 0.3, rv + 1.1)), mx = lerp(200, 440, sp) + Math.sin(lt * 3) * 16, my = 590 + Math.sin(sp * 6) * 30;
        if (lt > rv - 0.5) K.magnifier(mx, my, eob(seg(lt, rv - 0.5, rv - 0.2)) * (1 - seg(lt, rv + 1.2, rv + 1.5)), 1);
        // the post editing card writes on
        const wp = seg(lt, po - 0.1, po + 1.1), cp = eob(seg(lt, jb - 0.2, jb + 0.3));
        ctx.save(); ctx.translate(540, 1000); ctx.scale(cp, cp);
        K.glass(-400, -170, 800, 340, 60, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.5) });
        ctx.save(); ctx.beginPath(); ctx.rect(-400, -170, 800 * wp, 340); ctx.clip();
        ctx.font = '800 108px Sora'; const w1 = ctx.measureText('post editing').width; K.text('post editing', 0, -20, 108, grad(w1), { align: 'center' }); ctx.restore();
        if (wp > 0 && wp < 1) { ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 20; ctx.fillRect(-400 + 800 * wp - 4, -110, 8, 180); ctx.shadowBlur = 0; }
        K.text('a human checks the machine', 0, 100, 34, C.dim, { align: 'center', ui: true, a: eo(seg(lt, po + 1.0, po + 1.4)) });
        ctx.restore();
        chip('people review it', 540, 1330, lt, pe, 0.04, 'eye');
        K.pip(190, lerp(1800, 1520, eo(seg(lt, 0.4, 1.1))), 0.55, { t, look: 1, lookY: -0.2, happy: lt > po ? 1 : 0 });
      } });
    cue(st + pe, 'pop', { gain: 0.5 }); cue(st + rv, 'whoosh', { gain: 0.35 }); for (let k = 0; k < 4; k++) cue(st + rv + 0.2 + k * 0.25, 'tock', { gain: 0.3 });
    cue(st + jb, 'slide', { dur: 0.4 }); for (let k = 0; k < 6; k++) cue(st + po + k * 0.17, 'tock', { gain: 0.3 }); cue(st + po + 1.1, 'sparkle', { dur: 0.5, gain: 0.45 });
  }

  // ── S04 · STEP ONE: two language tiles, a link with a check ──
  {
    const st = cut(2), pk = Wd('pick', 2) - st, tw = Wd('two', 2) - st, kn = Wd('know', 2) - st, cn = Wd('judge', 2) - st;
    add({ id: 'S04', at: st, note: 'steps header; two language tiles drop in from the sides, a link draws between them, a magnifier-free judge chip; rising camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 520, p), y: lerp(1250, 940, eo(clamp(lt / 1.6))), z: lerp(1.0, 1.07, eio(p)), r: lerp(-0.012, 0.01, p) }; },
      draw(lt, d, t) {
        header(t);
        const e = eo(seg(lt, 0.1, 0.8));
        K.text('step 1 · pick your languages', 540, 650, 38, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.4, 0.8)) });
        const a1 = eo(seg(lt, tw - 0.4, tw)), a2 = eo(seg(lt, kn - 0.4, kn));
        K.tile('English', lerp(-300, 540, a1), 860, 1, { w: 500, a: clamp(a1 * 2) });
        K.tile('Portuguese', lerp(1380, 540, a2), 1110, 1, { w: 560, a: clamp(a2 * 2) });
        const lp = seg(lt, kn + 0.1, kn + 0.7);
        if (lp > 0) { ctx.save(); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 10; ctx.lineCap = 'round'; ctx.setLineDash([2, 22]); ctx.beginPath(); ctx.moveTo(540, 930); ctx.lineTo(540, 930 + 110 * eo(lp)); ctx.stroke(); ctx.restore(); }
        K.burst(540, 985, seg(lt, kn + 0.5, kn + 1.2), 8, 120, 2);
        chip('you can judge it', 540, 1380, lt, cn - 0.6, -0.05, 'eye');
        if (e < 1) K.chevrons(540, lerp(1500, 860, e), t, (1 - e) * 0.7);
        K.pip(910, 1500, 0.5, { t, look: -1, happy: lt > kn ? 1 : 0 });
      } });
    cue(st + 0.1, 'slide', { dur: 0.4 }); cue(st + tw, 'zip', { dur: 0.35, gain: 0.5 }); cue(st + kn, 'zip', { dur: 0.35, gain: 0.5 }); cue(st + kn + 0.3, 'thud', { gain: 0.4 });
    cue(st + cn - 0.6, 'pop', { gain: 0.5 }); cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── S05 · STEP TWO: translate a short text, read both versions side by side ──
  {
    const st = cut(3), tl = Wd('translate', 3) - st, fr = Wd('free', 3) - st, bo = Wd('both', 3) - st, sd = Wd('side', 3) - st;
    add({ id: 'S05', at: st, note: 'source card, a translate button is pressed (ripple), AI card slides in below; both cards then glow as a pair with a split line; lateral dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(640, 440, eio(p)), y: 940, z: lerp(1.1, 1.0, eo(p)), r: lerp(-0.02, 0.014, p) }; },
      draw(lt, d, t) {
        header(t);
        K.text('step 2 · translate and compare', 540, 650, 38, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.2, 0.6)) });
        const a = eo(seg(lt, 0.1, 0.6));
        card(130, 720 - (1 - a) * 60, { label: 'original', rows: ROWS_SRC, a });
        // translate button
        const bp = eob(seg(lt, tl - 0.4, tl)), press = seg(lt, tl, tl + 0.2);
        ctx.save(); ctx.translate(330, 1045); ctx.scale(bp * (1 - 0.08 * Math.sin(press * Math.PI)), bp * (1 - 0.08 * Math.sin(press * Math.PI)));
        const gg = ctx.createLinearGradient(-200, 0, 200, 0); gg.addColorStop(0, C.violet); gg.addColorStop(1, C.coral);
        rr(-200, -42, 400, 84, 42); ctx.fillStyle = gg; ctx.fill(); K.text('Translate', 0, 3, 40, C.white, { align: 'center' }); ctx.restore();
        if (lt > tl) K.ripple(330, 1045, lt - tl, 0.8);
        chip('free tool', 780, 1045, lt, fr, 0.06, '');
        // AI card slides in from the right
        const sp = eo(seg(lt, tl + 0.2, tl + 0.8));
        if (sp > 0) card(lerp(1100, 130, sp), 1140, { label: 'AI translation', rows: ROWS_OUT, a: clamp(sp * 2), shine: lt > bo && lt < sd + 0.4 });
        const lp = eo(seg(lt, bo, bo + 0.5)) * (1 - seg(lt, sd + 0.8, sd + 1.1) * 0);
        if (lp > 0) { ctx.save(); ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 6; ctx.setLineDash([16, 14]); ctx.beginPath(); ctx.moveTo(540, 985 - 0); ctx.lineTo(540, 985); ctx.stroke(); ctx.restore(); }
        chip('side by side', 540, 1470, lt, sd - 0.1, -0.04, 'up');
        K.pip(930, 1560, 0.5, { t, look: -1, happy: 0, wave: seg(lt, sd, sd + 0.2) });
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + tl - 0.3, 'pop', { gain: 0.5 }); cue(st + tl, 'tock', { gain: 0.7 }); cue(st + tl + 0.2, 'slide', { dur: 0.5 }); cue(st + fr, 'pop', { gain: 0.5 }); cue(st + bo, 'sparkle', { dur: 0.4, gain: 0.4 }); cue(st + sd, 'pop', { gain: 0.5 });
    cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── S06 · STEP THREE: three slips are fixed one by one ──
  {
    const st = cut(4), w1 = Wd('term', 4) - st, w2 = Wd('order', 4) - st, w3 = Wd('meaning', 4) - st, sl = Wd('slipped', 4) - st;
    add({ id: 'S06', at: st, note: 'card with three coral slips; term chip flips, two chips swap, a dashed gap fills in, each gets a mint check; pull-out with a small shake at the end',
      cam: (lt, d) => { const a = lt - w3; return { x: 540, y: lerp(1060, 950, eo(clamp(lt / 1.4))), z: lerp(1.16, 1.0, eo(clamp(lt / 1.8))), r: 0, dy: a > 0 && a < 1 ? Math.exp(-7 * a) * Math.sin(a * 46) * 10 : 0 }; },
      draw(lt, d, t) {
        header(t);
        K.text('step 3 · fix what slipped', 540, 650, 38, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.2, 0.6)) });
        const a = eo(seg(lt, 0.1, 0.6));
        const f1 = seg(lt, w1 + 0.2, w1 + 0.55), f2 = seg(lt, w2 + 0.15, w2 + 0.8), f3 = seg(lt, w3 + 0.1, w3 + 0.7);
        const fl = seg(lt, sl - 0.2, sl + 0.2);
        card(130, 760, { label: 'AI translation', rows: ROWS_OUT, a, flipId: 1, flip: f1, swap: f2, gapId: 6, gap: f3,
          flag: { 1: fl * (f1 < 0.5 ? 1 : 0), 3: fl * (f2 < 0.3 ? 1 : 0), 4: fl * (f2 < 0.3 ? 1 : 0), 6: 0 },
          ok: { 1: seg(lt, w1 + 0.5, w1 + 0.8), 3: seg(lt, w2 + 0.8, w2 + 1.1), 4: seg(lt, w2 + 0.8, w2 + 1.1), 6: seg(lt, w3 + 0.7, w3 + 1.0) } });
        chip('wrong term', 540, 1130, lt, w1 - 0.1, -0.05, 'x');
        chip('word order', 540, 1260, lt, w2 - 0.1, 0.05, 'up');
        chip('lost meaning', 540, 1390, lt, w3 - 0.1, -0.04, 'eye');
        K.burst(300, 840, seg(lt, w1 + 0.45, w1 + 1.1), 7, 110, 4); K.burst(700, 840, seg(lt, w2 + 0.7, w2 + 1.3), 7, 110, 5);
        K.pip(930, 1560, 0.5, { t, look: -1, happy: lt > w3 + 0.5 ? 1 : 0 });
      } });
    cue(st + 0.1, 'pop', { gain: 0.4 }); cue(st + sl, 'thud', { gain: 0.4 }); [w1, w2, w3].forEach((w, i) => { cue(st + w - 0.1, 'pop', { gain: 0.5 }); cue(st + w + 0.15, i === 1 ? 'slide' : 'zip', { dur: 0.35, gain: 0.5 }); cue(st + w + 0.7, 'sparkle', { dur: 0.4, gain: 0.35 }); });
    cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── S07 · THE CATCH: the agency's test sheet drops in, a TEST stamp slams, practice note pins on ──
  const split7 = Wd('so', 5) - 0.1;
  {
    const st = cut(5), ag = Wd('agencies', 5) - st, ts = Wd('test', 5) - st, fi = Wd('first', 5) - st, en = split7 - st;
    add({ id: 'S07', at: st, note: 'agency tile zips in, a test sheet rises with three question lines, a TEST stamp slams down; tilt-up camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(800, 1000, eio(p)), z: lerp(1.1, 1.04, p), r: lerp(0.02, -0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        K.text('the catch · agencies test you', 540, 650, 36, C.paper, { align: 'center', ui: true, w: 700, a: eo(seg(lt, 0.3, 0.7)) });
        const ap = eo(seg(lt, ag - 0.4, ag));
        K.tile('Agency', lerp(-400, 540, ap), 800, 1, { w: 420, a: clamp(ap * 2), by: 'hires editors' });
        // test sheet rises
        const sp = eo(seg(lt, ts - 0.5, ts));
        ctx.save(); ctx.translate(540, lerp(1700, 1120, sp)); ctx.rotate(lerp(0.12, -0.03, sp));
        K.glass(-270, -250, 540, 500, 40, { blur: 50, dy: 20, top: C.paper, bot: '#DCD6F5' });
        K.text('TEST', -226, -196, 40, C.ink);
        [0, 1, 2].forEach((i) => { const q = seg(lt, ts + 0.1 + i * 0.2, ts + 0.5 + i * 0.2); ctx.fillStyle = K.rgba(C.violetDark, 0.6); rr(-226, -120 + i * 100, 452 * eo(q), 40, 20); ctx.fill(); });
        ctx.restore();
        // stamp slams
        const sq = seg(lt, ts + 0.3, ts + 0.5);
        if (sq > 0) K.stamp('TEST', 620, 1000, 220, { rot: -0.22, sc: lerp(2.2, 1, eo(sq)), a: 0.4 + 0.6 * sq });
        K.burst(620, 1000, seg(lt, ts + 0.5, ts + 1.1), 8, 160, 8);
        chip('test first', 540, 1470, lt, fi, 0.04, 'pen');
        K.pip(920, 1320, 0.5, { t, look: -1, happy: 0 });
      } });
    cue(st + ag - 0.3, 'zip', { dur: 0.35, gain: 0.5 }); cue(st + ts - 0.45, 'whoosh', { gain: 0.45 }); for (let k = 0; k < 3; k++) cue(st + ts + 0.1 + k * 0.2, 'tock', { gain: 0.3 }); cue(st + ts + 0.45, 'thud', { gain: 0.7 }); cue(st + fi, 'pop', { gain: 0.5 });
  }

  // ── S08 · "so practice before you apply": a notepad of practice rounds ──
  {
    const st = split7, pr = Wd('practice', 5) - st, ap = Wd('apply', 5) - st;
    add({ id: 'S08', at: st, note: 'practice note pins on, three practice cards stack and get mint checks one by one, an apply button lights; push-in on the stack; pill unlocks',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(540, 600, p), y: 980, z: lerp(1.0, 1.15, eio(p)), r: lerp(-0.008, 0.012, p) }; },
      draw(lt, d, t) {
        header(t);
        K.text('the catch · agencies test you', 540, 650, 36, C.paper, { align: 'center', ui: true, w: 700 });
        const np = eob(seg(lt, pr - 0.2, pr + 0.3)); if (np > 0) K.note('practice first', 540, 800, np, -0.05);
        [0, 1, 2].forEach((i) => {
          const at = pr + 0.3 + i * 0.5, q = eob(seg(lt, at - 0.3, at)), y = 960 + i * 150;
          if (q <= 0) return;
          ctx.save(); ctx.translate(lerp(i % 2 ? 1300 : -300, 540, clamp(q)), y);
          K.glass(-300, -60, 600, 120, 36, { blur: 22, dy: 8 });
          K.text('practice text ' + (i + 1), -250, 2, 36, C.paper);
          ctx.restore();
          if (q > 0.95) CHECK(840, y, 0.8 * eob(seg(lt, at + 0.2, at + 0.5)));
        });
        const ab = eob(seg(lt, ap - 0.2, ap + 0.2));
        if (ab > 0) { ctx.save(); ctx.translate(540, 1470); ctx.scale(ab, ab); const gg = ctx.createLinearGradient(-180, 0, 180, 0); gg.addColorStop(0, C.violet); gg.addColorStop(1, C.coral); rr(-180, -44, 360, 88, 44); ctx.fillStyle = gg; ctx.fill(); K.text('Apply', 0, 3, 42, C.white, { align: 'center' }); ctx.restore(); }
        K.burst(540, 1470, seg(lt, ap + 0.1, ap + 0.8), 8, 150, 9);
      } });
    cue(st + pr, 'pop', { gain: 0.55 }); for (let i = 0; i < 3; i++) { cue(st + pr + 0.05 + i * 0.5, 'slide', { dur: 0.3, gain: 0.5 }); cue(st + pr + 0.5 + i * 0.5, 'tock', { gain: 0.5 }); }
    cue(st + ap, 'pop', { gain: 0.5 }); cue(UT[3], 'pop', { gain: 0.7 }); cue(UT[3] + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 });
  }

  // ── S09 · "start small, like subtitles for a friend's video": a video frame with subtitle lines writing on ──
  const split9 = Wd('and', 6) - 0.1;
  {
    const st = cut(6), sm = Wd('small', 6) - st, su = Wd('subtitles', 6) - st, fr = Wd('friend', 6) - st;
    add({ id: 'S09', at: st, note: 'a friend video frame slides up, subtitle bars write on under it with a cursor, play icon pulses; orbiting camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * 3) * 60, y: 940 + Math.cos(p * 2.4) * 40, z: lerp(1.0, 1.12, eio(p)), r: Math.sin(p * 4) * 0.025 }; },
      draw(lt, d, t) {
        K.bg(t);
        const hp = eob(seg(lt, 0.1, 0.5)); ctx.save(); ctx.translate(540, 360); ctx.scale(hp, hp); K.text('start small', 0, 0, 100, grad(520), { align: 'center' }); ctx.restore();
        const vp = eo(seg(lt, fr - 0.6, fr));
        ctx.save(); ctx.translate(540, lerp(1500, 860, vp)); ctx.rotate(lerp(0.1, 0, vp)); ctx.globalAlpha *= clamp(vp * 2);
        K.glass(-330, -250, 660, 500, 44, { blur: 50, dy: 20, top: '#3A2D70', bot: '#241B4E' });
        ctx.beginPath(); ctx.moveTo(-36, -60); ctx.lineTo(48, 0); ctx.lineTo(-36, 60); ctx.closePath(); ctx.fillStyle = K.rgba(C.paper, 0.75 + 0.2 * Math.sin(t * 5)); ctx.fill();
        // subtitle bars
        const wp = seg(lt, su - 0.1, su + 1.0);
        ctx.fillStyle = K.rgba(C.deep, 0.75); rr(-250, 110, 500, 100, 26); ctx.fill();
        ctx.save(); ctx.beginPath(); ctx.rect(-230, 110, 460 * eo(wp), 100); ctx.clip(); ctx.fillStyle = C.paper; rr(-220, 128, 440, 20, 10); ctx.fill(); ctx.fillStyle = C.violetLight; rr(-160, 166, 320, 20, 10); ctx.fill(); ctx.restore();
        if (wp > 0 && wp < 1) { ctx.fillStyle = C.coral; ctx.fillRect(-230 + 460 * eo(wp) - 3, 120, 6, 80); }
        ctx.restore();
        chip('a friend\u2019s video', 540, 1300, lt, fr, -0.05, 'up');
        K.pip(190, 1500, 0.55, { t, look: 1, happy: lt > su ? 1 : 0 });
      } });
    cue(st + 0.1, 'pop', { gain: 0.5 }); cue(st + fr - 0.5, 'whoosh', { gain: 0.4 }); for (let k = 0; k < 6; k++) cue(st + su + k * 0.17, 'tock', { gain: 0.3 }); cue(st + fr, 'pop', { gain: 0.5 });
  }

  // ── S10 · "stick to one topic you know": one topic tile is picked out by a spotlight ──
  {
    const st = split9, ti = Wd('stick', 6) - st, on = Wd('one', 6) - st, tp = Wd('topic', 6) - st;
    const names = ['Cooking', 'Travel', 'Fitness'];
    add({ id: 'S10', at: st, note: 'three topic tiles, two fade dim, one is spotlighted and lifts with confetti; slow push-in tilt',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(540, 590, p), y: lerp(900, 1000, eio(p)), z: lerp(1.0, 1.14, eio(p)), r: lerp(0.014, -0.01, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const sp = eo(seg(lt, on - 0.1, on + 0.4));
        K.spot(540, sp * 0.9);
        names.forEach((n, i) => {
          const q = eob(seg(lt, 0.1 + i * 0.15, 0.5 + i * 0.15)), y = 760 + i * 200, pick = i === 1;
          const dim = pick ? 1 : 1 - 0.65 * sp, lift = pick ? sp * -20 : 0;
          K.tile(n, 540, y + lift, q * (pick ? 1 + 0.1 * sp : 1), { w: 520, a: dim });
        });
        chip('one topic you know', 540, 1400, lt, tp - 0.2, 0.05, 'unlock');
        K.confetti(lt - tp, 40);
        K.pip(930, 1540, 0.5, { t, look: -1, happy: lt > tp ? 1 : 0 });
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.4 }); [0, 1, 2].forEach((i) => cue(st + 0.2 + i * 0.15, 'pop', { gain: 0.4 })); cue(st + on, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + tp - 0.2, 'pop', { gain: 0.5 }); cue(st + tp, 'sparkle', { dur: 0.7, gain: 0.5 });
  }

  // ── S11 · the loop: the same AI card, the coral slip is spotted by a magnifier and fixed; all four checks ──
  {
    const st = cut(7), ai = Wd('AI', 7) - st, ye = Wd('yes', 7) - st, sp = Wd('spot', 7) - st, mi = Wd('missed', 7) - st;
    add({ id: 'S11', at: st, note: 'all four steps done; the AI card with one coral slip, a magnifier lands on it and it becomes a mint-checked fix; confetti, Pip celebrates; settling pull-out',
      cam: (lt, d) => { const a = lt - mi; return { x: 540, y: lerp(900, 950, eio(clamp(lt / 3))), z: lerp(1.2, 1.0, eo(clamp(lt / (sp + 0.9)))), r: 0, dx: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.sin(a * 50) * 10 : 0, dy: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.cos(a * 44) * 10 : 0 }; },
      draw(lt, d, t) {
        header(t, 'Fixed it', 'all four steps done');
        const f = seg(lt, mi - 0.1, mi + 0.5);
        const a = eo(seg(lt, 0.1, 0.6));
        K.spot(540, eo(seg(lt, sp, sp + 0.5)) * (1 - 0.6 * eo(seg(lt, mi + 1, mi + 1.8))));
        card(130, 800, { label: 'AI translation', rows: ROWS_OUT, a, flagMark: true, flag: { 2: a > 0.5 ? (f < 0.5 ? 1 : 0) : 0 }, flipId: 2, flip: f, ok: { 2: seg(lt, mi + 0.3, mi + 0.6) } });
        const ms = eio(seg(lt, sp - 0.4, sp + 0.5)), mx = lerp(900, 330, ms), my = lerp(1150, 830, ms);
        if (lt > sp - 0.5) K.magnifier(mx, my, eob(seg(lt, sp - 0.5, sp - 0.2)) * (1 - seg(lt, mi + 0.6, mi + 0.9)), 1);
        K.text('spot what it missed', 540, 1240, 66, C.paper, { align: 'center', a: eo(seg(lt, ye, ye + 0.4)) });
        K.confetti(lt - mi, 56);
        K.pip(880, 1420, 0.6, { t, look: -1, happy: 1, wave: seg(lt, mi + 0.3, mi + 0.6) });
      } });
    cue(st + 0.15, 'pop', { gain: 0.5 }); cue(st + ye, 'sparkle', { dur: 0.5, gain: 0.4 }); cue(st + sp - 0.3, 'whoosh', { gain: 0.4 }); cue(st + sp + 0.5, 'tock', { gain: 0.5 }); cue(st + mi, 'thud'); cue(st + mi + 0.1, 'sparkle', { dur: 0.9 });
  }

  return { shots: S, cues: CUES };
}
