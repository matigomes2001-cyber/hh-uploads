// HOW CAN AI UNDERSTAND A PHOTO? Glow Steps episode: four steps (numbers, match, answer, check) unlock one by one with a mint check.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'numbers', 'match', 'answer', 'check');
const PX = 170, PY = 640, PW = 780, PH = 640;           // the panel
const SIGN = [468, 262];                                  // the sign inside the photo (design coords 660x440)

/** the little photo: a dog on a hill at sunset, with a signpost. x,y = centre; w = width (design 660x440) */
function photo(x, y, w, a = 1, sc = 1) {
  const s = (w / 660) * sc;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.translate(-330, -220); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(8,5,30,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; rr(0, 0, 660, 440, 36); ctx.fillStyle = C.plum; ctx.fill(); ctx.shadowColor = 'transparent';
  ctx.save(); rr(0, 0, 660, 440, 36); ctx.clip();
  const g = ctx.createLinearGradient(0, 0, 0, 330); g.addColorStop(0, '#4A3A96'); g.addColorStop(0.6, '#B55C9C'); g.addColorStop(1, '#FF9AB0'); ctx.fillStyle = g; ctx.fillRect(0, 0, 660, 440);
  circle(150, 250, 62, '#FFD9A8'); circle(150, 250, 90, 'rgba(255,217,168,0.25)');
  ell(250, 470, 420, 190, '#2A1F4D'); ell(560, 480, 320, 170, '#382A66');
  // signpost
  ctx.fillStyle = '#1B1640'; ctx.fillRect(SIGN[0] - 6, SIGN[1] + 10, 12, 130); rr(SIGN[0] - 62, SIGN[1] - 34, 124, 54, 12); ctx.fillStyle = C.paper; ctx.fill();
  K.text('PARK', SIGN[0], SIGN[1] - 6, 30, C.ink, { align: 'center' });
  // dog
  ell(300, 330, 54, 30, '#F5C28B'); circle(354, 296, 30, '#F5C28B'); ell(334, 276, 11, 24, '#C98A55', 0.5); ell(372, 276, 11, 24, '#C98A55', -0.5);
  circle(362, 294, 4.5, C.ink); circle(386, 306, 6, C.ink); ctx.strokeStyle = '#F5C28B'; ctx.lineWidth = 14; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(250, 322); ctx.quadraticCurveTo(222, 290, 238, 262); ctx.stroke();
  [-26, 20].forEach((dx) => { rr(300 + dx - 8, 340, 16, 44, 8); ctx.fillStyle = '#E3AD74'; ctx.fill(); });
  ctx.restore(); rr(0.5, 0.5, 659, 439, 36); ctx.strokeStyle = 'rgba(245,243,255,0.2)'; ctx.lineWidth = 3; ctx.stroke();
  ctx.restore();
}
/** a rectangle of shimmering digits, revealed from the left up to p (0..1). cell 34x40 */
function digits(x, y, w, h, t, p, a = 1, flash = 0) {
  const cols = Math.round(w / 34), rows = Math.round(h / 40), fr = Math.floor(t * 5);
  ctx.save(); ctx.font = '700 28px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let c = 0; c < cols; c++) { const q = clamp(p * (cols + 2) - c); if (q <= 0) continue;
    for (let r = 0; r < rows; r++) { const k = c * 31 + r * 7, ch = Math.floor(rnd(k + (rnd(k + 3) > 0.7 ? fr : 0)) * 10);
      ctx.globalAlpha = a * q * (0.45 + 0.55 * rnd(k + 5)); ctx.fillStyle = rnd(k + 9) > 0.86 ? C.coralLight : C.violetLight; ctx.fillText(String(ch), x + (c + 0.5) * (w / cols), y + (r + 0.5) * (h / rows)); } }
  ctx.restore();
}
/** a "fluffy" blob made of digits (the numbers of the furry shape). cx,cy centre, R radius, p 0..1 reveal */
function blob(cx, cy, R, t, p, a = 1) {
  const fr = Math.floor(t * 5); ctx.save(); ctx.font = '700 30px Inter'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  for (let i = 0; i < 64; i++) { const ang = i * 2.399, rad = R * Math.sqrt((i + 0.5) / 64) * (1 + 0.1 * Math.sin(ang * 5 + t)), q = clamp(p * 70 - i);
    if (q <= 0) continue; ctx.globalAlpha = a * q; ctx.fillStyle = i % 5 === 0 ? C.coralLight : C.violetLight; ctx.fillText(String(Math.floor(rnd(i + (i % 4 === 0 ? fr : 0)) * 10)), cx + Math.cos(ang) * rad, cy + Math.sin(ang) * rad); }
  ctx.restore();
}
const clipText = (str, x, y, size, p, color = C.paper) => { ctx.save(); ctx.font = `700 ${size}px Inter`; const w = ctx.measureText(str).width; ctx.beginPath(); ctx.rect(x - 4, y - size, (w + 8) * clamp(p), size * 2); ctx.clip(); K.text(str, x, y, size, color, { ui: true, w: 700 }); ctx.restore();
  if (p > 0 && p < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 14; ctx.fillRect(x + w * eo(p), y - size * 0.6, 5, size * 1.2); ctx.restore(); } };
/** an answer row (glass strip) with written text. o: { p write-on, flag 0..1, ok 0..1 } */
function answerRow(x, y, w, str, o = {}) {
  ctx.save(); K.glass(x, y, w, 100, 34, { blur: 18, dy: 6, top: '#43337A', bot: '#2E2358', edge: o.flag ? K.rgba(C.coral, 0.4 + 0.6 * o.flag) : undefined });
  clipText(str, x + 36, y + 52, 38, o.p ?? 1);
  if (o.ok > 0) { ctx.translate(x + w - 50, y + 50); const q = 0.8 * eob(clamp(o.ok)); ctx.scale(q, q); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const UT = [Wd('numbers', 2) + 0.1, Wd('dog', 3) + 0.1, Wd('sign', 4) + 0.1, Wd('sure', 5) + 0.1];   // mint checks land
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
    K.text('How AI sees', 250, 318, 50, C.paper); K.text('a photo, step by step', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };

  // ── 1 · HOOK: headline pops, the photo spins in, then it melts into a pile of numbers ──
  {
    const st = 0, nm = Wd('numbers', 0) - st;
    add({ id: 'S01', at: st, note: 'headline pops; photo spins up from below; digits sweep across it on "numbers"; drifting roll camera; Pip peeks',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 590, p), y: 960, z: lerp(1.0, 1.08, eio(p)), r: lerp(-0.014, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.45, 0.85));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('How can AI', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 460); ctx.scale(l2, l2); ctx.font = '800 118px Sora'; const w = ctx.measureText('see a photo?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('see a photo?', 0, 0, 118, g, { align: 'center' }); ctx.restore();
        const q = eob(seg(lt, 0.5, 1.2)), px = 540, py = lerp(1900, 960, eo(seg(lt, 0.5, 1.2)));
        ctx.save(); ctx.translate(px, py); ctx.rotate((1 - eo(seg(lt, 0.5, 1.2))) * 0.6 + Math.sin(t * 1.4) * 0.012); ctx.translate(-px, -py);
        photo(px, py, 700, clamp(q * 2)); const sw = seg(lt, nm, nm + 0.9); digits(px - 350 * 0.97, py - 220 * 0.97, 680, 427, t, sw, 0.95);
        if (sw > 0 && sw < 1) { ctx.fillStyle = K.rgba(C.coral, 0.9); ctx.fillRect(px - 340 + 680 * sw, py - 215, 6, 430); }
        ctx.restore();
        K.pip(880, lerp(1750, 1470, eo(seg(lt, 0.9, 1.5))), 0.7, { t, look: -1, lookY: -0.4, happy: lt > nm ? 1 : 0 });
        chip('just numbers', 330, 1440, lt, nm + 0.4, -0.05, 'code');
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(0.55, 'slide', { dur: 0.5 }); cue(1.2, 'thud', { gain: 0.4 });
    for (let k = 0; k < 5; k++) cue(st + nm + k * 0.17, 'tock', { gain: 0.28 }); cue(st + nm + 0.4, 'pop', { gain: 0.5 });
  }

  // ── 2 · multimodal: a words tile and a pictures tile slide together and merge ──
  {
    const st = cut(1), mm = Wd('multimodal', 1) - st, kd = Wd('kind', 1) - st, wd = Wd('words', 1) - st, pc = Wd('pictures', 1) - st;
    add({ id: 'S02', at: st, note: 'two tiles fly in from the sides and meet; a spark joins them into one; camera dollies down from above with a tilt',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 500, eio(p)), y: lerp(760, 960, eio(p)), z: lerp(1.15, 1.0, eo(clamp(lt / 1.8))), r: lerp(0.03, -0.01, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const a = eo(seg(lt, 0.25, 0.85)), b = eo(seg(lt, 0.7, 1.3)), m = eob(seg(lt, pc + 0.2, pc + 0.7));
        const y1 = 700 + Math.sin(t * 2) * 8, y2 = 900 + Math.sin(t * 2 + 1.5) * 8, join = eo(seg(lt, pc + 0.1, pc + 0.6));
        K.tile('Words', 340 - (1 - a) * 900, y1, 1.0, { w: 460, a: clamp(a * 2) * (1 - join * 0.7) });
        K.tile('Pictures', 740 + (1 - b) * 900, y2, 1.0, { w: 460, a: clamp(b * 2) * (1 - join * 0.7) });
        if (join > 0) {
          ctx.save(); ctx.translate(540, 1180); ctx.scale(m, m);
          const g = ctx.createLinearGradient(-340, 0, 340, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
          K.glass(-340, -80, 680, 160, 50, { blur: 40, dy: 14, edge: K.rgba(C.violetLight, 0.7) }); K.text('Multimodal AI', 0, 4, 66, g, { align: 'center' }); ctx.restore();
          K.burst(540, 1060, seg(lt, pc + 0.3, pc + 1.2), 10, 220, 11);
        }
        const mu = seg(lt, 0.05, 0.5); if (mu > 0) K.stamp('AI', 540, 1180, 420, { a: mu * 0.6 * (1 - join), rot: -0.1 });
        K.pip(930, 1330, 0.7, { t, look: -1, lookY: -0.3, happy: lt > pc ? 1 : 0, wave: seg(lt, pc + 0.3, pc + 0.6) });
        chip('more than one kind of data', 480, 1470, lt, kd, -0.04, 'unlock');
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + wd - 0.4, 'slide', { dur: 0.4 }); cue(st + pc - 0.4, 'slide', { dur: 0.4 }); cue(st + pc + 0.2, 'thud', { gain: 0.5 }); cue(st + pc + 0.3, 'sparkle', { dur: 0.7, gain: 0.6 }); cue(st + kd, 'pop', { gain: 0.5 });
  }

  // ── 3 · STEP 1: numbers. photo sits in the panel and a scan line turns it into digits ──
  {
    const st = cut(2), ph = Wd('photo', 2) - st, tu = Wd('turned', 2) - st, nb = Wd('numbers', 2) - st;
    add({ id: 'S03', at: st, note: 'pill 1 flips in; photo drops into the panel; scan line sweeps and turns it to digits; tilt-down camera',
      cam: (lt, d) => ({ x: 540, y: lerp(1030, 920, eio(clamp(lt / 1.4))), z: lerp(1.08, 1.0, eo(clamp(lt / 1.3))), r: lerp(0.03, 0, eo(clamp(lt / 1.2))) }),
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH - 40, { rim: 0.35, label: 'your photo', labelP: eo(seg(lt, 0.3, 0.9)) });
        const e = eob(seg(lt, 0.3, 0.9)), cx = PX + PW / 2, cy = PY + 310;
        const sw = eio(seg(lt, tu - 0.1, nb + 0.2));
        ctx.save(); ctx.translate(0, (1 - e) * -500);
        photo(cx, cy, 640, 1 - 0.8 * sw);
        const x0 = cx - 310, w = 620; digits(x0, cy - 200, w, 400, t, sw, 0.95);
        if (sw > 0 && sw < 1) { const sx = x0 + w * sw; ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 24; ctx.fillRect(sx - 3, cy - 220, 6, 440); ctx.restore(); }
        ctx.restore();
        K.pip(860, 1400, 0.72, { t, look: -1, lookY: -0.4, happy: lt > nb ? 1 : 0 });
        chip('photo to numbers', 400, 1420, lt, ph + 0.2, -0.05, 'code');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.3, 'whoosh', { gain: 0.5 }); cue(st + 0.85, 'thud', { gain: 0.5 });
    for (let k = 0; k < 6; k++) cue(st + tu + k * 0.2, 'tock', { gain: 0.28 }); cue(UT[0], 'pop', { gain: 0.7 }); cue(UT[0] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 4 · STEP 2: match. a cloud of numbers (a furry shape) gets linked to the word "dog" ──
  {
    const st = cut(3), mt = Wd('matches', 3) - st, lr = Wd('learned', 3) - st, fu = Wd('furry', 3) - st, dg = Wd('dog', 3) - st;
    add({ id: 'S04', at: st, note: 'pill 2 drops with shockwave; digit cloud grows on the left; word tile slides in on the right; spark travels along a dashed link; slow zoom with roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 580, p), y: lerp(1000, 900, eio(p)), z: lerp(1.0, 1.15, eio(p)), r: lerp(0.02, -0.012, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        const e = eob(seg(lt, 0.1, 0.6)); ctx.save(); ctx.translate(0, (1 - e) * 500);
        K.panel(PX, PY, PW, PH - 40, { rim: 0.4, label: 'match', labelP: eo(seg(lt, 0.4, 0.9)) });
        blob(PX + 220, PY + 300, 150, t, seg(lt, mt - 0.2, fu + 0.4));
        ctx.save(); ctx.translate(PX + 220, PY + 520); K.text('furry shape', 0, 0, 30, C.dim, { align: 'center', ui: true, a: eo(seg(lt, fu, fu + 0.3)) }); ctx.restore();
        const wp = eo(seg(lt, lr, lr + 0.5)); K.tile('dog', PX + 590 + (1 - wp) * 500, PY + 300, 1, { w: 300, a: clamp(wp * 2) });
        // dashed link with a travelling spark
        const lk = seg(lt, fu + 0.1, dg + 0.1), x1 = PX + 390, x2 = PX + 430 + 40 * 0; 
        if (lk > 0) { ctx.save(); ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 40; ctx.strokeStyle = K.rgba(C.coral, 0.9); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(x1, PY + 300); ctx.lineTo(lerp(x1, PX + 440, eo(lk)), PY + 300); ctx.stroke(); ctx.restore(); K.spark(lerp(x1, PX + 440, eo(lk)), PY + 300, 14, 1, t * 3, C.coralLight); }
        ctx.restore();
        K.burst(PX + 590, PY + 300 + 20, seg(lt, dg, dg + 0.9), 9, 130, 5);
        K.pip(860, 1400, 0.72, { t, look: -1, lookY: -0.3, happy: lt > dg ? 1 : 0, wave: seg(lt, dg + 0.2, dg + 0.5) });
        chip('numbers to words', 420, 1420, lt, mt + 0.1, 0.04, 'pen');
      } });
    cue(st, 'thud', { gain: 0.6 }); cue(st + 0.1, 'whoosh', { gain: 0.4 }); cue(st + lr, 'slide', { dur: 0.4 });
    for (let k = 0; k < 4; k++) cue(st + mt + k * 0.35, 'tock', { gain: 0.3 }); cue(st + dg, 'pop', { gain: 0.6 }); cue(UT[1], 'pop', { gain: 0.7 }); cue(UT[1] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 5 · STEP 3: answer. two answer rows write themselves under a small photo ──
  {
    const st = cut(4), an = Wd('answers', 4) - st, ds = Wd('describing', 4) - st, sg = Wd('sign', 4) - st;
    add({ id: 'S05', at: st, note: 'pill 3 writes on; small photo tilts in; two answer rows write on with cursors; magnifier hint on the sign; orbit camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI * 1.2) * 70, y: lerp(900, 980, p), z: lerp(1.12, 1.03, eio(p)), r: Math.sin(p * Math.PI * 2) * 0.02 }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH - 40, { rim: 0.4, label: 'answer', labelP: 1 });
        const e = eob(seg(lt, 0.1, 0.6)); ctx.save(); ctx.translate((1 - e) * -800, 0); photo(PX + PW / 2, PY + 215, 340); ctx.restore();
        answerRow(PX + 40, PY + 385, PW - 80, 'A dog on a hill at sunset', { p: seg(lt, an, ds + 0.9) });
        answerRow(PX + 40, PY + 490, PW - 80, 'The sign says PARTY', { p: seg(lt, sg - 0.4, sg + 0.8) });
        const mo = eob(seg(lt, sg - 0.2, sg + 0.2)) * (1 - seg(lt, sg + 0.9, sg + 1.2)); if (mo > 0) K.magnifier(PX + PW / 2 + 60 + (Math.sin(lt * 3) * 6), PY + 170, 0.5 * mo, mo);
        K.pip(860, 1400, 0.7, { t, look: -1, happy: lt > sg ? 1 : 0 });
        chip('answers in words', 400, 1420, lt, an + 0.2, -0.04, 'pen');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + 0.1, 'slide', { dur: 0.3 });
    for (let k = 0; k < 4; k++) cue(st + an + k * 0.4, 'tock', { gain: 0.3 });
    for (let k = 0; k < 4; k++) cue(st + sg - 0.3 + k * 0.28, 'tock', { gain: 0.3 }); cue(UT[2], 'pop', { gain: 0.7 }); cue(UT[2] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 6 · STEP 4: check. the sign is read again, the wrong word is flagged coral and fixed ──
  {
    const st = cut(5), ck = Wd('check', 5) - st, mi = Wd('misread', 5) - st, so = Wd('sound', 5) - st, su = Wd('sure', 5) - st, fx = Wd('still', 5) - st - 0.1;
    add({ id: 'S06', at: st, note: 'pill 4 rises with chevrons; magnifier on the photo sign; second answer row flagged coral and shakes; fixed to PARK and mint check; punch-in with shake',
      cam: (lt, d) => { const a = lt - mi; return { x: 540, y: lerp(1000, 900, eo(clamp(lt / 1.6))), z: lerp(0.98, 1.1, eio(clamp(lt / 3))), r: 0, dx: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.sin(a * 50) * 8 : 0, dy: a > 0 && a < 1 ? Math.exp(-6 * a) * Math.cos(a * 44) * 8 : 0 }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH - 40, { rim: 0.4, label: 'check', labelP: 1 });
        photo(PX + PW / 2, PY + 215, 340);
        const fl = seg(lt, mi - 0.1, mi + 0.2) * (1 - seg(lt, fx, fx + 0.3)), fixed = seg(lt, fx, fx + 0.4);
        const mx = PX + PW / 2 + (SIGN[0] - 330) * (340 / 660), my = PY + 215 + (SIGN[1] - 220) * (340 / 660);
        answerRow(PX + 40, PY + 385, PW - 80, 'A dog on a hill at sunset', { ok: seg(lt, ck + 0.5, ck + 0.8) });
        const shake = fl > 0 ? Math.sin((lt - mi) * 40) * 8 * (1 - clamp((lt - mi) / 0.8)) : 0;
        ctx.save(); ctx.translate(shake, 0); answerRow(PX + 40, PY + 490, PW - 80, fixed > 0.5 ? 'The sign says PARK' : 'The sign says PARTY', { flag: fl, ok: seg(lt, fx + 0.4, fx + 0.7) }); ctx.restore();
        const mo = eob(seg(lt, ck - 0.1, ck + 0.3)) * (1 - seg(lt, fx, fx + 0.3)); if (mo > 0) K.magnifier(lerp(PX + 200, mx, eio(seg(lt, ck, mi))) + 20, lerp(PY + 300, my, eio(seg(lt, ck, mi))) + 20, 0.55 * mo, mo);
        if (fl > 0) K.bubble('?', PX + PW - 30, PY + 470, eob(seg(lt, mi, mi + 0.3)), fl);
        K.pip(920, 1400, 0.6, { t, look: -1, happy: lt > fx ? 1 : 0, wave: seg(lt, su + 0.1, su + 0.4) });
        chip('can sound sure, be wrong', 440, 1440, lt, so - 0.1, 0.04, 'eye');
      } });
    cue(st, 'slide', { dur: 0.5 }); cue(st + ck, 'tock', { gain: 0.4 }); cue(st + mi, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + mi + 0.1, 'thud', { gain: 0.4 }); cue(st + fx + 0.4, 'pop', { gain: 0.5 }); cue(UT[3], 'pop', { gain: 0.7 }); cue(UT[3] + 0.05, 'sparkle', { dur: 0.7, gain: 0.6 });
  }

  // ── 7 · upload care: a photo card with a face and an address tag, chips, a coral warning ──
  {
    const st = cut(6), tk = Wd('think', 6) - st, fc = Wd('faces', 6) - st, ad = Wd('addresses', 6) - st;
    add({ id: 'S07', at: st, note: 'photo card swings in from the right with a face and a house-number tag; chips pop on "faces" and "addresses"; crane-up camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1150, 900, eio(p)), z: lerp(0.98, 1.1, eio(p)), r: lerp(0.012, -0.015, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const e = eob(seg(lt, 0.05, 0.6)), cx = 540, cy = 760;
        ctx.save(); ctx.translate((1 - e) * 900, 0); ctx.translate(cx, cy); ctx.rotate((1 - e) * 0.3 - 0.04); ctx.translate(-cx, -cy);
        ctx.shadowColor = 'rgba(8,5,30,0.55)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 16; rr(cx - 330, cy - 240, 660, 480, 36); ctx.fillStyle = C.plum; ctx.fill(); ctx.shadowColor = 'transparent';
        ctx.save(); rr(cx - 330, cy - 240, 660, 480, 36); ctx.clip(); const g = ctx.createLinearGradient(0, cy - 240, 0, cy + 240); g.addColorStop(0, '#4A3A96'); g.addColorStop(1, '#B55C9C'); ctx.fillStyle = g; ctx.fillRect(cx - 330, cy - 240, 660, 480);
        circle(cx - 110, cy - 20, 100, '#F5C28B'); circle(cx - 145, cy - 40, 9, C.ink); circle(cx - 75, cy - 40, 9, C.ink); ctx.strokeStyle = C.ink; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(cx - 110, cy - 5, 36, 0.2, Math.PI - 0.2); ctx.stroke();
        ell(cx - 110, cy + 200, 150, 90, '#382A66');
        ctx.fillStyle = C.plum2; ctx.fillRect(cx + 70, cy - 40, 220, 200); ctx.beginPath(); ctx.moveTo(cx + 50, cy - 40); ctx.lineTo(cx + 180, cy - 140); ctx.lineTo(cx + 310, cy - 40); ctx.closePath(); ctx.fillStyle = '#2A1F4D'; ctx.fill();
        rr(cx + 150, cy + 40, 60, 120, 8); ctx.fillStyle = C.ink; ctx.fill(); rr(cx + 100, cy - 10, 36, 50, 6); ctx.fillStyle = '#FFD9A8'; ctx.fill();
        rr(cx + 218, cy + 50, 64, 46, 8); ctx.fillStyle = C.paper; ctx.fill(); K.text('12', cx + 250, cy + 74, 32, C.ink, { align: 'center' });
        ctx.restore(); rr(cx - 329.5, cy - 239.5, 659, 479, 36); ctx.strokeStyle = 'rgba(245,243,255,0.2)'; ctx.lineWidth = 3; ctx.stroke();
        // highlight rings on the face and the house number
        const f = seg(lt, fc - 0.1, fc + 0.3), a2 = seg(lt, ad - 0.1, ad + 0.3);
        ctx.strokeStyle = C.coral; ctx.lineWidth = 8; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 20;
        if (f > 0) { ctx.globalAlpha = f; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 30; ctx.beginPath(); ctx.arc(cx - 110, cy - 20, 118 * eob(f), 0, TAU); ctx.stroke(); }
        if (a2 > 0) { ctx.globalAlpha = a2; ctx.setLineDash([18, 12]); ctx.lineDashOffset = -t * 30; rr(cx + 206, cy + 38, 88, 70, 14); ctx.stroke(); }
        ctx.restore();
        K.pip(190, 1360, 0.8, { t, look: 1, lookY: -0.2, happy: 0, wave: 0 });
        chip('faces', 400, 1130, lt, fc, -0.06, 'eye', 0); chip('addresses', 700, 1250, lt, ad, 0.05, 'unlock', 1);
        chip('think first', 540, 1470, lt, tk, -0.03, 'clock', 2);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.35, 'thud', { gain: 0.5 }); cue(st + tk, 'pop', { gain: 0.45 }); cue(st + fc, 'pop', { gain: 0.5 }); cue(st + ad, 'pop', { gain: 0.5 }); cue(st + fc, 'zip', { dur: 0.25, gain: 0.4 });
  }

  // ── 8 · loop: photo → numbers → word, ring complete ──
  {
    const st = cut(7), nb = Wd('numbers', 7) - st, wr = Wd('words', 7) - st;
    add({ id: 'S08', at: st, note: 'photo, digits tile and word tile line up in a row with arrows; ring all mint; headline returns; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 540, p), y: lerp(860, 960, eo(p)), z: lerp(1.3, 1.0, eo(clamp(lt / 2))), r: lerp(0.02, 0, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(540, 420, 90, 4, 4, '4', 0);
        const a = eob(seg(lt, 0.15, 0.6)); photo(300, 880, 400, clamp(a), a);
        const b = eob(seg(lt, nb - 0.2, nb + 0.3)); ctx.save(); ctx.translate(780, 880); ctx.scale(b, b); K.glass(-150, -110, 300, 220, 36, { blur: 30, dy: 12 }); ctx.restore();
        if (b > 0.2) { ctx.save(); ctx.beginPath(); rr(780 - 150 * b, 880 - 110 * b, 300 * b, 220 * b, 36); ctx.clip(); digits(630, 770, 300, 220, t, 1, clamp(b)); ctx.restore(); }
        const arrow = (x1, x2, y, p) => { if (p <= 0) return; ctx.save(); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.globalAlpha = clamp(p * 2); const x = lerp(x1, x2, eo(p)); ctx.beginPath(); ctx.moveTo(x1, y); ctx.lineTo(x, y); ctx.moveTo(x - 20, y - 18); ctx.lineTo(x, y); ctx.lineTo(x - 20, y + 18); ctx.stroke(); ctx.restore(); };
        arrow(520, 610, 880, seg(lt, nb - 0.3, nb));
        const c = eob(seg(lt, wr - 0.1, wr + 0.4)); K.tile('dog', 540, 1160 + (1 - c) * 300, 1, { w: 360, a: clamp(c * 2) });
        arrow(780, 780, 1030, 0);
        K.burst(540, 1160, seg(lt, wr + 0.1, wr + 1.0), 10, 200, 6);
        K.pip(900, 1150, 0.7, { t, look: -1, happy: 1, wave: seg(lt, wr + 0.2, wr + 0.5) });
        const h = eob(seg(lt, wr, wr + 0.4)); ctx.save(); ctx.translate(540, 1420); ctx.scale(h, h); ctx.font = '800 76px Sora'; const w2 = ctx.measureText('Numbers, then words').width;
        const g = ctx.createLinearGradient(-w2 / 2, 0, w2 / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('Numbers, then words', 0, 0, 76, g, { align: 'center', a: clamp(h) }); ctx.restore();
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + nb, 'pop', { gain: 0.5 }); cue(st + nb + 0.05, 'tock', { gain: 0.4 }); cue(st + wr, 'pop'); cue(st + wr + 0.1, 'sparkle', { dur: 0.8 });
  }

  return { shots: S, cues: CUES };
}
