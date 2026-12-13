// CAN AI ANSWER FROM JUST YOUR NOTES? Glow Steps episode: four steps (notebook, sources, ask, check) unlock with a mint check.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, line } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS.splice(0, 4, 'notebook', 'sources', 'ask', 'check');

const grad = (w) => { const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); return g; };
function big(str, x, y, size, s, o = {}) {
  if (s <= 0) return;
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  K.text(str, 0, 0, size, o.grad ? grad(w) : (o.color || C.paper), { align: 'center', a: o.a ?? clamp(s) }); ctx.restore();
}
/** a sheet of handwritten notes (paper white, ink scribbles). origin = centre */
function sheet(x, y, s = 1, rot = 0, a = 1, seed = 0, hi = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(8,5,30,0.5)'; ctx.shadowBlur = 26; ctx.shadowOffsetY = 12; rr(-130, -170, 260, 340, 26); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-100, -138, 120, 24, 12); ctx.fillStyle = C.violet; ctx.fill();
  for (let i = 0; i < 6; i++) { const w = 140 + rnd(i + seed) * 60; if (hi > 0 && i === 2) { rr(-108, -84 + i * 40 - 8, 216 * hi, 34, 10); ctx.fillStyle = K.rgba(C.coral, 0.55); ctx.fill(); } rr(-100, -84 + i * 40, w, 16, 8); ctx.fillStyle = K.rgba(C.ink, 0.35); ctx.fill(); }
  ctx.restore();
}
/** wire globe: "the whole internet" */
function globe(x, y, r, t, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; circle(0, 0, r, K.rgba(C.deep, 0.75)); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 8;
  ctx.beginPath(); ctx.arc(0, 0, r, 0, TAU); ctx.stroke(); ctx.lineWidth = 5;
  for (let i = 0; i < 4; i++) { const k = Math.abs(Math.cos(t * 0.9 + i * Math.PI / 4)); ctx.beginPath(); ctx.ellipse(0, 0, Math.max(2, r * k), r, 0, 0, TAU); ctx.stroke(); }
  for (const yy of [-0.5, 0, 0.5]) { const w = r * Math.sqrt(1 - yy * yy); line([[-w, yy * r], [w, yy * r]], C.violetLight, 5); }
  ctx.restore();
}
function cursor(x, y, s = 1, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(0, 84); ctx.lineTo(22, 64); ctx.lineTo(38, 98); ctx.lineTo(56, 89); ctx.lineTo(40, 57); ctx.lineTo(68, 55); ctx.closePath();
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 6; ctx.strokeStyle = C.deep; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
/** citation badge */
function cite(n, x, y, s = 1, hot = 0) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 34, hot ? C.coral : C.violet); K.text(String(n), 0, 3, 36, C.white, { align: 'center' }); ctx.restore();
}
function mintCheck(x, y, s) {
  if (s <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore();
}
/** source card with a drawn kind icon */
function source(kind, label, x, y, s = 1, sx = 1, a = 1) {
  if (a <= 0) return; ctx.save(); ctx.translate(x, y); ctx.scale(s * sx, s); ctx.globalAlpha *= a;
  K.glass(-330, -82, 660, 164, 44, { blur: 30, dy: 10, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.45) });
  ctx.translate(-240, 0); circle(0, 0, 56, kind === 'pdf' ? C.coral : C.violet);
  ctx.strokeStyle = C.white; ctx.lineWidth = 7; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  if (kind === 'pdf') { ctx.beginPath(); ctx.moveTo(-22, -30); ctx.lineTo(8, -30); ctx.lineTo(24, -14); ctx.lineTo(24, 30); ctx.lineTo(-22, 30); ctx.closePath(); ctx.stroke(); line([[-10, 0], [12, 0]], C.white, 6); line([[-10, 14], [12, 14]], C.white, 6); }
  if (kind === 'web') { ctx.beginPath(); ctx.arc(0, 0, 30, 0, TAU); ctx.stroke(); ctx.beginPath(); ctx.ellipse(0, 0, 13, 30, 0, 0, TAU); ctx.stroke(); line([[-30, 0], [30, 0]], C.white, 6); }
  if (kind === 'video') { rr(-32, -24, 64, 48, 10); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-9, -12); ctx.lineTo(13, 0); ctx.lineTo(-9, 12); ctx.closePath(); ctx.fillStyle = C.white; ctx.fill(); }
  K.text(label, 90, 3, 54, C.paper); ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const UT = [Wd('notebook', 4) + 0.3, Wd('video', 5) + 0.35, Wd('gave', 6) + 0.1, Wd('used', 8) + 0.1];
  const PS = [cut(4), cut(5), cut(6), cut(7)];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < PS[0] ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : 3);
  const header = (t, poses = {}) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.max(1, Math.min(4, cur + 1))), pulse * 0.9);
    K.text('Notes in, answers out', 250, 318, 48, C.paper); K.text('Gemini Notebook, step by step', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, poses[i] || {});
    for (let i = 0; i < 4; i++) K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, UT[i] + 0.05, UT[i] + 0.85), 7, 90, i * 7 + 3);
  };
  const doneSfx = (i) => { cue(UT[i], 'pop', { gain: 0.7 }); cue(UT[i] + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 }); };

  // 1 · HOOK: note sheets fan in around a big headline
  {
    const an = Wd('answered', 0), ow = Wd('own', 0), nt = Wd('notes', 0);
    add({ id: 'S01', at: 0, note: 'headline pops, note sheets fly in from below and fan, AI bubble, Pip; slow roll push-in',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(940, 910, p), z: lerp(1.0, 1.09, eio(p)), r: lerp(-0.016, 0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        big('What if AI answered', 540, 390, 78, eob(seg(lt, 0.02, 0.4)));
        big('from your notes?', 540, 510, 100, eob(seg(lt, 0.15, 0.6)), { grad: 1 });
        const f = [[-0.22, 330, 970], [0.2, 750, 990], [0.0, 540, 940]];
        f.forEach(([r, x, y], k) => { const q = eo(seg(lt, 0.15 + k * 0.28, 0.75 + k * 0.28)); sheet(lerp(540, x, q), lerp(2100, y, q), 1.15, r * q, 1, k * 9, k === 2 ? eo(seg(lt, nt - 0.1, nt + 0.4)) : 0); });
        K.pip(820, 1310, 0.85, { t, look: -1, lookY: -0.5, happy: lt > ow ? 1 : 0 });
        chip('your own notes', 390, 1340, lt, ow - 0.1, -0.05, 'pen');
        K.burst(540, 940, seg(lt, an, an + 0.8), 9, 260, 3);
      } });
    cue(0.05, 'pop', { gain: 0.5 }); for (let k = 0; k < 3; k++) cue(0.15 + k * 0.28, 'whoosh', { gain: 0.4 }); cue(ow - 0.1, 'pop', { gain: 0.5 });
  }

  // 2 · not the whole internet
  {
    const st = cut(1), wh = Wd('whole', 1) - st, nt = Wd('internet', 1) - st;
    add({ id: 'S02', at: st, note: 'spinning globe zooms in, coral cross writes over it, it shrinks away while a note sheet slides forward; sideways dolly',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 610, eio(p)), y: 920, z: lerp(1.08, 1.0, p), r: lerp(0.02, -0.01, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const out = eio(seg(lt, nt - 0.1, nt + 0.3)), e = eob(seg(lt, 0, 0.45));
        const gx = lerp(540, 260, out), gy = lerp(760, 620, out), gr = lerp(300, 130, out) * e;
        if (gr > 2) globe(gx, gy, gr, t, 1 - out * 0.45);
        const x1 = eo(seg(lt, wh, wh + 0.25)), x2 = eo(seg(lt, wh + 0.15, wh + 0.4)), k = gr * 0.8;
        ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 24;
        if (x1 > 0) line([[gx - k, gy - k], [gx - k + 2 * k * x1, gy - k + 2 * k * x1]], C.coral, 34 * (1 - out * 0.5));
        if (x2 > 0) line([[gx + k, gy - k], [gx + k - 2 * k * x2, gy - k + 2 * k * x2]], C.coral, 34 * (1 - out * 0.5));
        ctx.restore();
        sheet(lerp(1400, 640, out), 920, 1.6, 0.05 * (1 - out), 1, 2, out);
        big('the whole internet', 540, 1240, 66, eob(seg(lt, wh - 0.1, wh + 0.25)), { a: 1 - out });
        chip('just your files', 420, 1330, lt, nt + 0.1, -0.05, 'eye');
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + wh, 'zip', { dur: 0.3, gain: 0.6 }); cue(st + nt - 0.1, 'slide', { dur: 0.45 });
  }

  // 3 · the tool's name
  {
    const st = cut(2), gg = Wd('Google', 2) - st, gn = Wd('Gemini', 2) - st;
    add({ id: 'S03', at: st, note: 'spotlight, the name card drops from above with shockwave; old-name chip; low rising camera',
      cam: (lt, d) => { const p = lt / d; const a = lt - gn - 0.3; return { x: 540, y: lerp(1060, 900, eo(clamp(lt / 1.6))), z: lerp(1.0, 1.07, p), r: 0, dy: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 45) * 14 : 0 }; },
      draw(lt, d, t) {
        K.bg(t); K.spot(540, eo(seg(lt, 0, 0.6)));
        big('Google has a tool', 540, 430, 72, eob(seg(lt, gg, gg + 0.4)));
        big('for that', 540, 525, 72, eob(seg(lt, gg + 0.4, gg + 0.8)), { color: C.violetLight });
        const q = seg(lt, gn - 0.15, gn + 0.3), y = lerp(-200, 900, q * q);
        const m = eob(seg(lt, gg + 0.15, gg + 0.55)), gone = seg(lt, gn - 0.1, gn + 0.2);
        if (m > 0 && gone < 1) { ctx.save(); ctx.translate(540, 900); ctx.rotate(Math.sin(lt * 6) * 0.04); const sc = m * (1 - gone); ctx.scale(sc, sc); K.glass(-230, -230, 460, 460, 70, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.7) }); K.text('?', 0, 14, 260, C.violetLight, { align: 'center' }); ctx.restore(); K.ripple(540, 900, lt, 0.5 * (1 - gone) * m); }
        if (q > 0) {
          ctx.save(); ctx.translate(540, y);
          K.glass(-400, -170, 800, 340, 60, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.7) });
          K.text('Gemini', 0, -55, 120, C.paper, { align: 'center' }); ctx.font = '800 120px Sora'; K.text('Notebook', 0, 75, 120, grad(ctx.measureText('Notebook').width), { align: 'center' });
          ctx.restore();
        }
        const a = lt - gn - 0.3;
        if (a > 0 && a < 0.7) { const p = a / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - p); ctx.lineWidth = 9 * (1 - p); ctx.beginPath(); ctx.ellipse(540, 1085, lerp(200, 600, eo(p)), lerp(30, 90, eo(p)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
        chip('once NotebookLM', 540, 1200, lt, gn + 0.55, -0.04, 'pen');
        K.pip(830, 1390, 0.7, { t, look: -1, lookY: -0.6, happy: lt > gn ? 1 : 0 });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + gg, 'pop', { gain: 0.5 }); cue(st + gn + 0.3, 'thud'); cue(st + gn + 0.55, 'pop', { gain: 0.45 });
  }

  // 4 · free to start: a price tag flips
  {
    const st = cut(3), fr = Wd('free', 3) - st;
    add({ id: 'S04', at: st, note: 'hanging tag swings and flips to FREE, four locked step cards slide up underneath; gentle orbit',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI) * 55, y: 940, z: lerp(1.1, 1.0, eo(p)), r: Math.sin(p * Math.PI) * -0.015 }; },
      draw(lt, d, t) {
        K.bg(t);
        const fl = seg(lt, fr - 0.45, fr), sx = Math.max(0.03, Math.abs(Math.cos(fl * Math.PI))), back = fl > 0.5;
        ctx.save(); ctx.translate(540, 300); ctx.rotate(Math.sin(lt * 5) * 0.09 * Math.exp(-lt)); line([[0, 0], [0, 220]], C.violetLight, 8); circle(0, 0, 16, C.coral);
        ctx.translate(0, 460); ctx.scale(sx, 1);
        K.glass(-300, -240, 600, 480, 70, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.7) }); circle(0, -185, 22, C.deep);
        if (back) { ctx.font = '800 170px Sora'; K.text('FREE', 0, 0, 170, grad(ctx.measureText('FREE').width), { align: 'center' }); K.text('to start', 0, 130, 60, C.paper, { align: 'center' }); }
        else K.text('price?', 0, 10, 110, C.paper, { align: 'center' });
        ctx.restore();
        K.burst(540, 760, seg(lt, fr, fr + 0.8), 12, 420, 8);
        for (let k = 0; k < 4; k++) { const q = eo(seg(lt, 0.2 + k * 0.12, 0.6 + k * 0.12)); ctx.save(); ctx.translate(195 + k * 230, lerp(2100, 1220, q)); K.glass(-100, -90, 200, 180, 40, { blur: 24, dy: 8 }); K.text(String(k + 1), 0, 4, 80, C.dim, { align: 'center' }); ctx.restore(); }
        big('4 steps', 540, 1420, 72, eob(seg(lt, 0.6, 1.0)));
      } });
    cue(st, 'slide', { dur: 0.35 }); cue(st + fr - 0.4, 'whoosh', { gain: 0.5 }); cue(st + fr, 'pop'); cue(st + fr + 0.05, 'sparkle', { dur: 0.6 });
  }

  // 5 · step one: new notebook
  {
    const st = cut(4), op = Wd('open', 4) - st, nb = Wd('notebook', 4) - st;
    add({ id: 'S05', at: st, note: 'pill 1 flips in; cursor glides to a plus button, ripple; an empty notebook swings open like a cover; tilt-down camera',
      cam: (lt, d) => ({ x: 540, y: lerp(820, 910, eio(clamp(lt / 1.2))), z: lerp(1.14, 1.0, eo(clamp(lt / 1.2))), r: lerp(0.028, 0, eo(clamp(lt))) }),
      draw(lt, d, t) {
        const p = eo(seg(lt, 0, 0.45));
        header(t, { 0: { sx: Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, p)))) } });
        const tap = nb - 0.15, open = eio(seg(lt, tap + 0.05, tap + 0.5));
        if (open < 1) { ctx.save(); ctx.globalAlpha = 1 - open; K.glass(240, 760, 600, 190, 95, { blur: 40, dy: 14, top: '#6246D9', bot: '#4A35B0', edge: K.rgba(C.paper, 0.5) }); line([[330, 855], [390, 855]], C.paper, 12); line([[360, 825], [360, 885]], C.paper, 12); K.text('New notebook', 420, 858, 46, C.paper); ctx.restore(); }
        K.ripple(540, 855, clamp(lt - tap, 0, 1), lt > tap && lt < tap + 0.45 ? 1 : 0);
        if (open > 0) { ctx.save(); ctx.translate(540, 930); ctx.scale(Math.max(0.05, open), 1); K.glass(-330, -300, 660, 600, 50, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) }); for (let k = 0; k < 9; k++) { circle(-330, -240 + k * 60, 16, C.violetLight); } K.text('My notebook', 0, -200, 60, C.paper, { align: 'center' }); ctx.setLineDash([22, 18]); rr(-250, -110, 500, 340, 36); ctx.strokeStyle = K.rgba(C.violetLight, 0.6); ctx.lineWidth = 5; ctx.stroke(); ctx.setLineDash([]); K.text('empty, for now', 0, 62, 42, C.dim, { align: 'center', ui: true }); ctx.restore(); }
        const c = eio(seg(lt, op - 0.2, tap)); if (lt < tap + 0.25) cursor(lerp(960, 640, c), lerp(1350, 870, c), lt > tap ? 0.85 : 1);
        chip('step one', 320, 1340, lt, 0.2, -0.05, 'unlock');
        K.pip(800, 1350, 0.7, { t, look: -1, lookY: -0.4, happy: lt > nb + 0.3 ? 1 : 0 });
      } });
    cue(st, 'zip', { dur: 0.35 }); cue(st + nb - 0.15, 'tock', { gain: 0.6 }); cue(st + nb - 0.05, 'whoosh', { gain: 0.5 }); doneSfx(0);
  }

  // 6 · step two: sources
  {
    const st = cut(5), so = Wd('sources', 5) - st, pdf = Wd('P', 5) - st, web = Wd('web', 5) - st, vid = Wd('YouTube', 5) - st;
    add({ id: 'S06', at: st, note: 'pill 2 drops in; three source cards arrive on their words: flip, slide from right, rise; slow crane down',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 525, p), y: lerp(870, 965, eio(p)), z: lerp(1.0, 1.08, eio(p)), r: lerp(-0.012, 0.01, p) }; },
      draw(lt, d, t) {
        const a = lt; const dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14));
        header(t, { 1: { dy } });
        big('add your sources', 540, 660, 66, eob(seg(lt, so - 0.35, so + 0.05)));
        const q1 = seg(lt, pdf - 0.15, pdf + 0.3); source('pdf', 'PDF', 540, 820, 1, Math.max(0.03, eob(q1)), clamp(q1 * 3));
        const q2 = eo(seg(lt, web - 0.15, web + 0.3)); source('web', 'Web page', 540 + (1 - q2) * 900, 1010, 1, 1, clamp(q2 * 2));
        const q3 = eo(seg(lt, vid - 0.15, vid + 0.3)); source('video', 'YouTube video', 540, 1200 + (1 - q3) * 600, 1, 1, clamp(q3 * 2));
        K.burst(800, 1200, seg(lt, vid + 0.2, vid + 1.0), 8, 120, 5);
        for (let k = 0; k < 3; k++) if (lt < [pdf, web, vid][k] - 0.15) { ctx.save(); ctx.globalAlpha = 0.8 * seg(lt, 0.2, 0.6); ctx.setLineDash([22, 18]); rr(210, 738 + k * 190, 660, 164, 44); ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]); const pu = 1 + 0.18 * Math.sin(lt * 7 - k); line([[540 - 30 * pu, 820 + k * 190], [540 + 30 * pu, 820 + k * 190]], C.violetLight, 12); line([[540, 820 + k * 190 - 30 * pu], [540, 820 + k * 190 + 30 * pu]], C.violetLight, 12); ctx.restore(); }
        chip('your material', 360, 1400, lt, so, -0.04, 'pen');
        K.pip(860, 1380, 0.65, { t, look: -1, lookY: -0.5, happy: lt > vid ? 1 : 0 });
      } });
    cue(st, 'thud', { gain: 0.5 }); cue(st + pdf - 0.1, 'pop'); cue(st + web - 0.15, 'slide', { dur: 0.35 }); cue(st + vid - 0.15, 'whoosh', { gain: 0.5 }); doneSfx(1);
  }

  // 7 · step three: ask, the answer writes with numbered citations
  {
    const st = cut(6), ak = Wd('ask', 6) - st, an = Wd('answers', 6) - st, gv = Wd('gave', 6) - st;
    add({ id: 'S07', at: st, note: 'pill 3 writes on; question bubble flies from right; answer card writes line by line, citations pop; lines link to source chips; push in',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 580, eio(p)), y: lerp(940, 900, p), z: lerp(1.0, 1.1, eio(p)), r: lerp(0.012, -0.012, p) }; },
      draw(lt, d, t) {
        const p = eo(seg(lt, 0, 0.45));
        header(t, { 2: { sx: Math.max(0.05, p), dx: -(1 - p) * 100 } });
        const q = eo(seg(lt, ak - 0.2, ak + 0.25)); K.msg('What is on the test?', 910, 670, { side: 'u', s: 1.2, dx: (1 - q) * 700, a: q });
        const e = eob(seg(lt, an - 0.35, an + 0.1));
        const w = eob(seg(lt, ak + 0.35, ak + 0.7)) * (1 - seg(lt, an - 0.4, an - 0.2));
        if (w > 0) { ctx.save(); ctx.translate(300, 900); ctx.scale(w, w); K.glass(-170, -80, 340, 160, 80, { blur: 30, dy: 10 }); for (let i = 0; i < 3; i++) circle(-80 + i * 80, Math.sin(lt * 8 - i) * 18, 22, i === 1 ? C.coralLight : C.violetLight); ctx.restore(); K.magnifier(640 + Math.sin(lt * 4) * 60, 1150 + Math.cos(lt * 4) * 30, 0.9 * w, w); }
        if (e > 0) {
          ctx.save(); ctx.translate(540, 940); ctx.scale(e, e);
          K.glass(-390, -180, 780, 360, 52, { blur: 60, dy: 24, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
          for (let k = 0; k < 4; k++) { const w = [600, 520, 610, 420][k] * eo(seg(lt, an + k * 0.22, an + 0.4 + k * 0.22)); if (w > 4) { rr(-340, -122 + k * 74, w, 28, 14); ctx.fillStyle = K.rgba(C.paper, 0.7); ctx.fill(); } }
          cite(1, 312, -34, eob(seg(lt, an + 0.6, an + 0.9))); cite(2, 140, 114, eob(seg(lt, an + 1.05, an + 1.35)));
          ctx.restore();
        }
        const l = eo(seg(lt, gv - 0.35, gv + 0.1));
        [[1, 330], [2, 750]].forEach(([n, x]) => { if (l > 0) { ctx.save(); ctx.setLineDash([16, 14]); line([[x, 1125], [x, lerp(1125, 1210, l)]], K.rgba(C.coral, 0.9), 8); ctx.restore(); ctx.save(); ctx.globalAlpha = l; K.note('source ' + n, x, 1265, 1, n === 1 ? -0.04 : 0.04); ctx.restore(); } });
        chip('built from your files', 500, 1430, lt, gv - 0.1, -0.03, 'pen');
        if (lt < gv - 0.35) K.pip(860, 1330, 0.7, { t, look: -1, lookY: -0.5, happy: 0, a: 1 - seg(lt, gv - 0.55, gv - 0.35) });
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ak - 0.15, 'slide', { dur: 0.3 }); cue(st + an - 0.3, 'pop'); for (let k = 0; k < 4; k++) cue(st + an + 0.1 + k * 0.22, 'tock', { gain: 0.3 }); cue(st + gv - 0.3, 'zip', { dur: 0.35, gain: 0.5 }); doneSfx(2);
  }

  // 8 · step four: the one people skip
  {
    const st = cut(7), fo = Wd('four', 7) - st, sk = Wd('skip', 7) - st;
    add({ id: 'S08', at: st, note: 'pill 4 rises with chevrons; giant ghost 4 slams; skip arrow tries to jump over it and gets struck out; tight punch-in',
      cam: (lt, d) => { const a = lt - fo; return { x: 540, y: lerp(980, 900, eo(clamp(lt / 1.4))), z: lerp(1.18, 1.0, eo(clamp(lt / 1.1))), r: lerp(-0.03, 0, eo(clamp(lt / 1.2))), dx: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 48) * 14 : 0 }; },
      draw(lt, d, t) {
        const p = eo(seg(lt, 0, 0.6));
        header(t, { 3: { dy: lerp(260, 0, p), a: clamp(p * 3) } });
        if (p < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, 1 - p);
        const e = seg(lt, fo - 0.15, fo + 0.2); K.stamp('4', 540, 920, 620, { sc: lerp(2.2, 1, eo(e)), a: e });
        big('Do not skip', 540, 1230, 100, eob(seg(lt, sk - 0.25, sk + 0.15)), { grad: 1 });
        const k = eo(seg(lt, sk - 0.7, sk));
        if (k > 0) { ctx.save(); ctx.lineCap = 'round'; ctx.strokeStyle = C.paper; ctx.lineWidth = 16; ctx.setLineDash([30, 26]); ctx.beginPath(); for (let i = 0; i <= 30 * k; i++) { const u = i / 30, x = lerp(180, 900, u), y = 920 - Math.sin(u * Math.PI) * 300; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); } ctx.stroke(); ctx.restore(); }
        const x = eo(seg(lt, sk, sk + 0.25)); if (x > 0) { line([[480, 560], [480 + 120 * x, 560 + 120 * x]], C.coral, 26); line([[600, 560], [600 - 120 * x, 560 + 120 * x]], C.coral, 26); }
        K.pip(540, 960, 1.1, { t, look: 0, lookY: lt > sk ? 0 : -0.5, happy: lt > sk + 0.2 ? 0.6 : 0, wave: seg(lt, sk + 0.1, sk + 0.4), a: seg(lt, 0.2, 0.5) });
      } });
    cue(st, 'slide', { dur: 0.45 }); cue(st + fo - 0.05, 'thud'); cue(st + sk - 0.6, 'whoosh', { gain: 0.5 }); cue(st + sk, 'zip', { dur: 0.3, gain: 0.6 });
  }

  // 9 · select a citation: jump to the exact quote
  {
    const st = cut(8), se = Wd('Select', 8) - st, ct = Wd('citation', 8) - st, jp = Wd('jumps', 8) - st, qt = Wd('quote', 8) - st, us = Wd('used', 8) - st;
    add({ id: 'S09', at: st, note: 'cursor taps citation 1; the source page swings up and the quoted lines sweep coral; camera follows down',
      cam: (lt, d) => { const f = eio(seg(lt, jp - 0.1, jp + 0.6)); return { x: 540, y: lerp(840, 955, f), z: lerp(1.12, 1.02, f) + 0.04 * seg(lt, qt, d), r: lerp(-0.01, 0.01, lt / d) }; },
      draw(lt, d, t) {
        header(t);
        const tap = ct + 0.1;
        K.glass(150, 600, 780, 190, 46, { blur: 40, dy: 14, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.6) });
        K.text('The test covers chapter two', 195, 695, 40, C.paper, { ui: true, w: 700 });
        const hot = lt > tap; cite(1, 865, 695, (lt > se ? 1 + 0.12 * Math.sin(lt * 9) * (hot ? 0 : 1) : 1) * (hot ? 1.15 : 1), hot ? 1 : 0);
        K.ripple(865, 695, clamp(lt - tap, 0, 1), lt > tap && lt < tap + 0.5 ? 1 : 0);
        const up = eo(seg(lt, jp - 0.1, jp + 0.4));
        if (up < 0.05) { K.pip(540, 1120, 1.2, { t, look: 0.4, lookY: -0.8, happy: lt > tap ? 1 : 0, a: 1 - up }); chip('select it', 540, 885, lt, ct - 0.1, 0.04, 'up', 1); }
        if (up > 0) {
          ctx.save(); ctx.translate(540, lerp(2100, 1080, up)); ctx.rotate((1 - up) * 0.2);
          K.glass(-390, -240, 780, 480, 46, { blur: 50, dy: 20, top: C.paper, bot: '#E6E2FB' });
          K.text('class notes, page 3', -340, -185, 32, C.violetDark, { ui: true, w: 700 });
          const hl = eo(seg(lt, qt - 0.1, qt + 0.5));
          if (hl > 0) { ctx.fillStyle = K.rgba(C.coral, 0.45); rr(-355, -62, 710 * clamp(hl * 2), 68, 14); ctx.fill(); if (hl > 0.5) { rr(-355, 14, 600 * (hl - 0.5) * 2, 68, 14); ctx.fill(); } }
          K.text('"Friday\'s test is on', -335, -26, 52, C.ink); K.text('chapter two only."', -335, 50, 52, C.ink);
          for (const [y, w] of [[-118, 640], [130, 600], [180, 430]]) { rr(-340, y, w, 18, 9); ctx.fillStyle = K.rgba(C.ink, 0.25); ctx.fill(); }
          ctx.restore();
        }
        mintCheck(865, 875, eob(seg(lt, us + 0.1, us + 0.5)) * 1.3);
        const c = eio(seg(lt, se - 0.1, tap)); if (lt < tap + 0.35) cursor(lerp(990, 868, c), lerp(1200, 705, c), lt > tap ? 0.85 : 1);
        chip('the exact quote', 540, 1410, lt, qt, -0.04, 'eye');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + ct + 0.1, 'tock', { gain: 0.7 }); cue(st + jp - 0.1, 'slide', { dur: 0.45 }); cue(st + qt, 'zip', { dur: 0.5, gain: 0.4 }); doneSfx(3);
  }

  // 10 · it can still be wrong: compare answer with source
  {
    const st = cut(9), ck = Wd('Check', 9) - st, sl = Wd('still', 9) - st, wr = Wd('wrong', 9) - st;
    add({ id: 'S10', at: st, note: 'answer and source side by side, magnifier travels between them, mismatch flagged coral with shake; side-to-side camera',
      cam: (lt, d) => { const p = lt / d, a = lt - wr; return { x: 540 + Math.sin(p * Math.PI * 2) * 45, y: 930, z: lerp(1.0, 1.08, p), r: 0, dx: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 46) * 16 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        big('Check it', 540, 390, 120, eob(seg(lt, ck - 0.05, ck + 0.35)), { grad: 1 });
        const flag = seg(lt, wr - 0.15, wr + 0.1);
        const card = (y, label, txt, from, hot) => { const q = eo(seg(lt, from, from + 0.4)); ctx.save(); ctx.translate((1 - q) * (y < 900 ? -900 : 900), 0); K.glass(130, y, 820, 260, 48, { blur: 40, dy: 14, top: '#43337A', bot: '#2E2358', edge: hot ? K.rgba(C.coral, 0.4 + 0.6 * hot) : K.rgba(C.violetLight, 0.4) }); K.text(label, 180, y + 60, 34, C.dim, { ui: true, w: 700 }); K.text(txt, 180, y + 165, 62, hot ? C.coralLight : C.paper); ctx.restore(); };
        card(560, 'the AI says', 'chapter two and three', 0.05, flag);
        card(900, 'your source says', 'chapter two only', 0.2, 0);
        const m = eio(seg(lt, 0.5, wr - 0.2)); K.magnifier(lerp(260, 850, m), lerp(1090, 850, eio(seg(lt, sl - 0.3, wr - 0.2))), 0.75, eob(seg(lt, 0.4, 0.7)));
        if (flag > 0) K.bubble('!', 900, 580, eob(flag), flag);
        chip('AI can be wrong', 470, 1300, lt, sl, -0.04, 'eye');
        K.pip(840, 1360, 0.7, { t, look: -1, lookY: -0.6, happy: 0 });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.25, 'slide', { dur: 0.35 }); cue(st + sl, 'pop', { gain: 0.5 }); cue(st + wr - 0.1, 'thud', { gain: 0.7 });
  }

  // 11 · loop: forty pages, then back to "your notes"
  {
    const st = cut(10), rd = Wd('reread', 10) - st, fy = Wd('forty', 10) - st, ak = Wd('ask', 10) - st;
    add({ id: 'S11', at: st, note: 'tall page pile stacks with a counter, then collapses into the three fanned sheets of the hook; pull back',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(900, 940, eio(p)), z: lerp(1.14, 1.0, eio(clamp(p * 1.3))), r: lerp(0.018, -0.016, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const col = eio(seg(lt, ak - 0.3, ak + 0.25)), n = Math.round(40 * eo(seg(lt, 0.15, fy + 0.3)));
        if (col < 1) {
          ctx.save(); ctx.globalAlpha = 1 - col;
          const shown = Math.ceil(n / 2);
          for (let i = 0; i < shown; i++) { ctx.save(); ctx.translate(540 + (rnd(i) - 0.5) * 70, 1170 - i * 22); ctx.rotate((rnd(i + 3) - 0.5) * 0.12); rr(-230, -16, 460, 30, 8); ctx.fillStyle = i % 2 ? C.paper : C.violetLight; ctx.fill(); ctx.restore(); }
          big(n + ' pages', 540, 560, 130, 1, { grad: 1 });
          big('to reread?', 540, 450, 70, eob(seg(lt, rd - 0.2, rd + 0.2)));
          ctx.restore();
        }
        if (col > 0) {
          [[-0.22, 330, 970], [0.2, 750, 990], [0.0, 540, 940]].forEach(([r, x, y], k) => sheet(lerp(540, x, col), lerp(1000, y, col), 1.15 * col, r * col, col, k * 9, k === 2 ? col : 0));
          big('Ask yourself', 540, 455, 100, eob(seg(lt, ak, ak + 0.35)));
        }
        K.pip(820, 1320, 0.85, { t, look: -1, lookY: -0.5, happy: lt > ak ? 1 : 0, wave: seg(lt, ak, ak + 0.3) });
      } });
    cue(st, 'whoosh', { gain: 0.5 }); for (let k = 0; k < 6; k++) cue(st + 0.2 + k * 0.22, 'tock', { gain: 0.25 }); cue(st + ak - 0.3, 'zip', { dur: 0.4, gain: 0.5 }); cue(st + ak, 'pop', { gain: 0.6 });
  }

  return { shots: S, cues: CUES };
}
