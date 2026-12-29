// WHAT IS AI SLOP? Glow Steps episode: a dictionary word, a feed that floods, four steps that unlock one by one.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'author'; K.PILLS[1] = 'details'; K.PILLS[2] = 'source'; K.PILLS[3] = 'point';

const mod = (a, n) => ((a % n) + n) % n;

/** a feed card (top-left x, y). seed varies the colours; ai = 0..1 shows the AI tag; a = alpha */
function card(x, y, w, h, seed = 0, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  K.glass(x, y, w, h, 34, { blur: 24, dy: 10, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, o.hi ? 0.9 : 0.35) });
  const iw = h - 36, ix = x + 18, iy = y + 18;
  ctx.save(); rr(ix, iy, iw, iw, 22); ctx.clip();
  const g = ctx.createLinearGradient(ix, iy, ix + iw, iy + iw); g.addColorStop(0, rnd(seed) > 0.5 ? C.violetDark : C.violet); g.addColorStop(1, rnd(seed + 3) > 0.5 ? C.coral : C.violetLight);
  ctx.fillStyle = g; ctx.fillRect(ix, iy, iw, iw);
  circle(ix + iw * 0.7, iy + iw * 0.3, iw * 0.14, 'rgba(255,255,255,0.75)');
  ctx.beginPath(); ctx.moveTo(ix, iy + iw); ctx.lineTo(ix, iy + iw * 0.7); ctx.quadraticCurveTo(ix + iw * 0.3, iy + iw * 0.5, ix + iw * 0.55, iy + iw * 0.72); ctx.quadraticCurveTo(ix + iw * 0.8, iy + iw * 0.55, ix + iw, iy + iw * 0.7); ctx.lineTo(ix + iw, iy + iw); ctx.closePath(); ctx.fillStyle = K.rgba(C.deep, 0.5); ctx.fill();
  ctx.restore();
  const tx = ix + iw + 26;
  rr(tx, y + 40, w - iw - 80, 24, 12); ctx.fillStyle = 'rgba(245,243,255,0.22)'; ctx.fill();
  rr(tx, y + 84, (w - iw - 80) * 0.7, 18, 9); ctx.fillStyle = 'rgba(245,243,255,0.13)'; ctx.fill();
  rr(tx, y + 120, (w - iw - 80) * 0.85, 18, 9); ctx.fillStyle = 'rgba(245,243,255,0.13)'; ctx.fill();
  if (o.ai > 0) { ctx.save(); ctx.translate(x + w - 66, y + 36); const k = eob(clamp(o.ai)); ctx.scale(k, k); rr(-38, -22, 76, 44, 22); const g2 = ctx.createLinearGradient(-38, 0, 38, 0); g2.addColorStop(0, C.violet); g2.addColorStop(1, C.coral); ctx.fillStyle = g2; ctx.fill(); K.text('AI', 0, 2, 26, C.white, { align: 'center' }); ctx.restore(); }
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, lt, at, rot, icon, i = 0) => { const q = seg(lt, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(lt * 2 + i) * 0.012, seg(lt, at, at + 0.12), icon); };

  // ── step machinery (film-time based, like the other episodes) ──
  const T2 = { step: Wd('step', 2) };
  const PS = [T2.step - 0.1, cut(3), cut(4), cut(5)];
  const UT = [Le(2) - 0.3, Le(3) - 0.3, Le(4) - 0.3, Le(5) - 0.3];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => { for (let i = 3; i >= 0; i--) if (t >= PS[i]) return t >= UT[i] + 0.5 ? -1 : i; return -1; };
  const started = (t) => PS.filter((p) => t >= p).length;
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {}, pre = 0.6 * seg(t, cut(2), cut(2) + 0.6);
    if (t < PS[i]) return { a: pre };
    if (i === 0) { pp.sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(p))))); pp.rot = (1 - eo(p)) * -0.2; }
    if (i === 1) { const a = t - PS[1]; pp.dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)); }
    if (i === 2) { const sx = eo(p); pp.sx = Math.max(0.05, sx); pp.dx = -(1 - sx) * 100; }
    if (i === 3) { pp.dy = lerp(260, 0, eo(p)) + Math.sin(p * 9) * 8 * (1 - p); pp.rot = Math.sin(p * 10) * 0.05 * (1 - p); }
    return pp;
  };
  const header = (t, o = {}) => {
    K.bg(t);
    const u = uAt(t), done = o.final ? 4 : u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, o.final ? '4' : started(t) ? String(started(t)) : '?', pulse * 0.9);
    K.text('Spot the slop', 250, 318, 50, C.paper); K.text('four quick checks', 250, 372, 28, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, o.final ? 1 : u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x - 0.1, x + 0.8), 7, 90, 5 + i * 7));
  };
  const unlockCues = () => UT.forEach((x) => { cue(x, 'pop', { gain: 0.7 }); cue(x + 0.04, 'sparkle', { dur: 0.6, gain: 0.5 }); });

  // ── 1 · HOOK: a dictionary drops in, the word "slop" is stamped on it, coral drips ──
  {
    const st = 0, dic = Wd('dictionary', 0) - st, slop = Wd('slop', 0) - st, wy = Wd('word', 0) - st;
    add({ id: 'S01', at: st, note: 'dictionary drops with a bounce and a shockwave; "slop" stamps onto the page with coral drips; slow roll push-in',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(580, 520, p), y: 900, z: lerp(1.0, 1.1, eio(p)), r: lerp(0.02, -0.012, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.text('Why did a dictionary', 540, 360, 56, C.paper, { align: 'center', a: eo(seg(lt, 0.1, 0.5)) });
        K.text('pick this word?', 540, 436, 56, C.violetLight, { align: 'center', a: eo(seg(lt, 0.3, 0.7)) });
        const a = lt - dic; let by = lerp(-500, 900, eo(clamp(seg(lt, dic - 0.5, dic) ))); let sq = 0;
        if (a > 0) { const b = Math.exp(-5 * a) * Math.abs(Math.sin(a * 11)); by = 900 - 80 * b; sq = Math.exp(-9 * a) * 0.1; }
        ctx.save(); ctx.translate(540, by); ctx.scale(1 + sq * 0.6, 1 - sq);
        K.glass(-310, -400, 620, 800, 40, { blur: 60, dy: 26, top: '#3A2D6A', bot: '#241A47' });
        rr(-310, -400, 70, 800, 40); ctx.fillStyle = K.rgba(C.violetDark, 0.9); ctx.fill();
        for (let i = 0; i < 5; i++) { rr(-190, -330 + i * 36, i % 2 ? 300 : 380, 14, 7); ctx.fillStyle = 'rgba(245,243,255,0.12)'; ctx.fill(); }
        for (let i = 0; i < 4; i++) { rr(-190, 190 + i * 36, i % 2 ? 280 : 360, 14, 7); ctx.fillStyle = 'rgba(245,243,255,0.1)'; ctx.fill(); }
        // the word, stamped
        const q = seg(lt, slop, slop + 0.3);
        if (q > 0) { ctx.save(); const k = lerp(2.2, 1, eo(q)); ctx.translate(20, -30); ctx.scale(k, k); ctx.rotate(-0.06);
          ctx.font = '800 190px Sora'; const w = ctx.measureText('slop').width; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
          K.text('slop', 0, 0, 190, g, { align: 'center', a: eo(q * 1.6) }); ctx.restore(); }
        // drips
        const dp = seg(lt, slop + 0.15, slop + 1.4);
        for (let i = 0; i < 5; i++) { const x = -150 + i * 85 + rnd(i) * 20, len = 20 + eo(clamp(dp * 1.2 - i * 0.08)) * (60 + rnd(i + 4) * 90); if (dp > 0) { rr(x - 7, 40, 14, len, 7); ctx.fillStyle = C.coral; ctx.fill(); circle(x, 40 + len, 12, C.coral); } }
        ctx.restore();
        if (q > 0 && q < 0.5) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 10 * (1 - q * 2); ctx.globalAlpha = 0.8 * (1 - q * 2); ctx.beginPath(); ctx.ellipse(540, 870, lerp(120, 560, eo(q * 2)), lerp(40, 200, eo(q * 2)), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        K.pip(150, lerp(1700, 1340, eo(seg(lt, 0.6, 1.2))), 0.62, { t, look: 1, lookY: -0.2, happy: lt > slop ? 1 : 0, wave: seg(lt, slop, slop + 0.25) });
        chip('word of the year', 540, 1480, lt, wy, -0.04, '', 1);
      } });
    cue(0.1, 'pop', { gain: 0.45 }); cue(st + dic - 0.45, 'whoosh', { gain: 0.5 }); cue(st + dic, 'thud'); cue(st + dic + 0.35, 'thud', { gain: 0.4 });
    cue(st + slop, 'thud', { gain: 0.8 }); cue(st + slop + 0.1, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(st + wy, 'pop', { gain: 0.5 });
  }

  // ── 2 · a card, cloned again and again, floods the feed ──
  {
    const st = cut(1), low = Wd('low', 1) - st, bulk = Wd('bulk', 1) - st, ai = Wd('ai', 1) - st, feeds = Wd('feeds', 1) - st;
    const PX = 170, PY = 400, PW = 740, PH = 1040;
    add({ id: 'S02', at: st, note: 'one low-quality card rises in; on "bulk" it clones down the feed, AI tags pop on, the feed scrolls faster and the rim turns coral; tilting pan down',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(820, 990, eio(p)), z: lerp(1.12, 1.0, eo(clamp(lt / 1.4))), r: lerp(0.03, -0.02, eio(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const flood = eo(seg(lt, feeds - 0.2, feeds + 0.8));
        ctx.save(); K.glass(PX, PY, PW, PH, 54, { blur: 60, dy: 24, top: '#2D2358', bot: '#1F1745' });
        if (flood > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9 * flood); ctx.shadowBlur = 40; rr(PX, PY, PW, PH, 54); ctx.strokeStyle = K.rgba(C.coral, 0.9 * flood); ctx.lineWidth = 8; ctx.stroke(); ctx.restore(); }
        K.text('your feed', PX + 50, PY + 56, 36, C.violetLight);
        ctx.save(); rr(PX + 6, PY + 100, PW - 12, PH - 130, 30); ctx.clip();
        const scroll = 520 * Math.max(0, lt - feeds + 0.2) ** 1.5;
        for (let j = 1; j < 4; j++) { const ga = 0.5 * (1 - seg(lt, bulk + 0.07 * j, bulk + 0.07 * j + 0.3)) * eo(seg(lt, 0.3 + j * 0.15, 0.7 + j * 0.15)); if (ga > 0) { ctx.save(); ctx.globalAlpha = ga; ctx.setLineDash([20, 16]); ctx.strokeStyle = K.rgba(C.violetLight, 0.7); ctx.lineWidth = 4; rr(PX + 30, PY + 130 + j * 270, PW - 60, 230, 34); ctx.stroke(); ctx.restore(); } }
        for (let j = 0; j < 7; j++) {
          const a = j === 0 ? eo(seg(lt, 0.0, 0.4)) : eo(seg(lt, bulk + 0.07 * j, bulk + 0.07 * j + 0.3));
          if (a <= 0) continue;
          const base = PY + 130 + j * 270 - (j === 0 ? 0 : 0), y = mod(base - (PY + 130) - scroll, 7 * 270) + PY + 130 - (j === 0 && lt < 0.4 ? (1 - a) * -400 : 0);
          const yy = lt < bulk ? base + (j === 0 ? (1 - eo(seg(lt, 0, 0.5))) * 700 : 0) : y;
          const k = j === 0 ? 1 : 0.85 + 0.15 * eob(seg(lt, bulk + 0.07 * j, bulk + 0.07 * j + 0.3));
          ctx.save(); ctx.translate(PX + PW / 2, yy + 115); ctx.scale(k, k); ctx.translate(-(PX + PW / 2), -(yy + 115));
          card(PX + 30, yy, PW - 60, 230, j * 5 + 1, { ai: seg(lt, ai + j * 0.05, ai + j * 0.05 + 0.25), a });
          ctx.restore();
        }
        ctx.restore(); ctx.restore();
        chip('low quality', 310, 1440, lt, low, -0.05, 'down', 0);
        chip('made in bulk', 745, 1505, lt, bulk, 0.04, '', 1);
      } });
    cue(st + 0.1, 'whoosh', { gain: 0.5 }); cue(st + low, 'pop', { gain: 0.6 });
    for (let k = 1; k < 7; k++) cue(st + bulk + 0.07 * k, 'tock', { gain: 0.35 });
    cue(st + bulk, 'pop', { gain: 0.6 }); cue(st + ai, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + feeds, 'whoosh', { gain: 0.5 });
  }

  // ── 3 · "So how do you spot it?": steps appear locked, magnifier sweeps three cards ──
  {
    const st = cut(2), en = T2.step - 0.1 - st, spot = Wd('spot', 2) - st;
    add({ id: 'S03', at: st, note: 'ring + four locked step pills fade in; three cards slide in from the right one by one; magnifier sweeps down them; push-down camera',
      cam: (lt, d) => ({ x: lerp(500, 560, lt / d), y: lerp(780, 920, eo(clamp(lt / 1.2))), z: lerp(1.16, 1.02, eo(clamp(lt / 1.2))), r: lerp(0.025, 0, eo(clamp(lt / 1.0))) }),
      draw(lt, d, t) {
        header(st + lt);
        for (let j = 0; j < 3; j++) { const q = eo(seg(lt, 0.15 + j * 0.2, 0.7 + j * 0.2)); card(150 + (1 - q) * 900, 640 + j * 260, 780, 230, j * 4 + 2, { a: q }); }
        const sp = eio(seg(lt, 0.5, d)), my = lerp(700, 1180, sp);
        for (let j = 0; j < 3; j++) { const dy = Math.abs(755 + j * 260 - my), a = clamp(1 - dy / 130) * 0.28; if (a > 0) { ctx.save(); ctx.globalAlpha = a; ctx.fillStyle = C.violetLight; rr(150, 640 + j * 260, 780, 230, 34); ctx.fill(); ctx.restore(); } }
        K.magnifier(540 + Math.sin(lt * 3) * 170, my, eob(seg(lt, 0.4, 0.8)));
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.3, 'slide', { dur: 0.4, gain: 0.5 }); for (let j = 0; j < 3; j++) cue(st + 0.25 + j * 0.2, 'tock', { gain: 0.35 });
  }

  // ── 4 · STEP 1: who made it? A profile card flips in with a question mark for an author ──
  {
    const st = PS[0] + 0.1, mk = Wd('made', 2) - st, who = Wd('who', 2) - st, au = Wd('author', 2) - st, so = Wd('source', 2) - st;
    add({ id: 'S04', at: st, note: 'step one: profile card flips in; avatar is a dashed "?"; chips "no author" and "no source" stamp in; orbit-and-roll camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 470, eio(p)), y: lerp(960, 900, p), z: lerp(1.0, 1.1, eio(p)), r: Math.sin(p * Math.PI * 1.5) * 0.03 }; },
      draw(lt, d, t) {
        header(st + lt);
        const p = eo(seg(lt, 0.05, 0.6)), sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, p))));
        ctx.save(); ctx.translate(540, 960); ctx.scale(sx, 1); ctx.rotate((1 - p) * -0.15);
        K.glass(-360, -330, 720, 640, 44, { blur: 50, dy: 20, top: '#43337A', bot: '#2E2358' });
        // avatar placeholder
        ctx.save(); ctx.setLineDash([16, 12]); ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 6; ctx.beginPath(); ctx.arc(-220, -200, 66, 0, Math.PI * 2); ctx.stroke(); ctx.restore();
        const q = eob(seg(lt, who, who + 0.3)); ctx.save(); ctx.translate(-220, -200); ctx.scale(q, q); K.text('?', 0, 4, 80, C.coral, { align: 'center' }); ctx.restore();
        rr(-120, -232, 330, 26, 13); ctx.fillStyle = 'rgba(245,243,255,0.2)'; ctx.fill(); rr(-120, -184, 220, 18, 9); ctx.fillStyle = 'rgba(245,243,255,0.12)'; ctx.fill();
        ctx.save(); rr(-320, -90, 640, 360, 28); ctx.clip(); const g = ctx.createLinearGradient(-320, -90, 320, 270); g.addColorStop(0, C.violetDark); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fillRect(-320, -90, 640, 360); circle(170, 0, 48, 'rgba(255,255,255,0.7)'); ctx.beginPath(); ctx.moveTo(-320, 270); ctx.lineTo(-320, 140); ctx.quadraticCurveTo(-120, 20, 40, 150); ctx.quadraticCurveTo(200, 60, 320, 140); ctx.lineTo(320, 270); ctx.fillStyle = K.rgba(C.deep, 0.5); ctx.fill(); ctx.restore();
        ctx.restore();
        // "no source": a broken link between the card and a blank link row
        const lp = seg(lt, mk - 0.1, mk + 0.3);
        if (lp > 0) { ctx.save(); ctx.globalAlpha = lp; rr(180, 1300, 720, 70, 35); ctx.fillStyle = K.rgba(C.deep, 0.7); ctx.fill(); ctx.setLineDash([14, 12]); ctx.strokeStyle = K.rgba(C.violetLight, 0.6); ctx.lineWidth = 4; rr(180, 1300, 720, 70, 35); ctx.stroke(); ctx.setLineDash([]); K.text('source: ______', 240, 1337, 34, C.dimmer, { ui: true }); ctx.restore(); }
        chip('no author', 340, 1440, lt, au, -0.06, 'eye', 0);
        chip('no source', 700, 1500, lt, so, 0.05, '', 1);
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(st + 0.5, 'thud', { gain: 0.5 }); cue(st + who, 'pop', { gain: 0.5 }); cue(st + au, 'thud', { gain: 0.6 }); cue(st + so, 'thud', { gain: 0.6 });
  }

  // ── 5 · STEP 2: look closer: a picture is revealed by a scan line, odd spots get ringed ──
  {
    const st = cut(3), gen = Wd('generic', 3) - st, odd = Wd('odd', 3) - st, lit = Wd('little', 3) - st, det = Wd('details', 3) - st;
    const spots = [[390, 1000, odd], [650, 840, lit], [760, 1110, det]];
    add({ id: 'S05', at: st, note: 'step two: a generic picture is written on by a scan line; magnifier glides across; three coral "?" rings pop on the odd details; roll swing camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 470, p), y: lerp(1000, 940, eio(p)), z: lerp(1.0, 1.13, eio(clamp(lt / 3.4))), r: lerp(-0.03, 0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(st + lt);
        const wp = eo(seg(lt, 0.05, 0.9)), X = 180, Y = 650, Wd2 = 720, Hh = 620;
        ctx.save(); K.glass(X - 20, Y - 20, Wd2 + 40, Hh + 40, 44, { blur: 50, dy: 20, top: '#43337A', bot: '#2E2358' });
        ctx.beginPath(); ctx.rect(X - 30, Y - 30, (Wd2 + 60) * wp, Hh + 60); ctx.clip();
        rr(X, Y, Wd2, Hh, 30); ctx.clip();
        const g = ctx.createLinearGradient(0, Y, 0, Y + Hh); g.addColorStop(0, C.violetDark); g.addColorStop(0.65, C.violetLight); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fillRect(X, Y, Wd2, Hh);
        circle(X + 540, Y + 150, 80, 'rgba(255,255,255,0.8)');
        ctx.beginPath(); ctx.moveTo(X, Y + Hh); ctx.lineTo(X, Y + 400); ctx.quadraticCurveTo(X + 200, Y + 250, X + 400, Y + 420); ctx.quadraticCurveTo(X + 580, Y + 300, X + Wd2, Y + 430); ctx.lineTo(X + Wd2, Y + Hh); ctx.closePath(); ctx.fillStyle = K.rgba(C.deep, 0.55); ctx.fill();
        ctx.restore();
        if (wp < 1) { ctx.save(); ctx.fillStyle = C.paper; ctx.shadowColor = K.rgba(C.violetLight, 1); ctx.shadowBlur = 24; ctx.fillRect(X + Wd2 * wp - 3, Y - 20, 6, Hh + 40); ctx.restore(); }
        spots.forEach(([sx, sy, at], i) => { const q = seg(lt, at, at + 0.4); if (q <= 0) return; ctx.save(); ctx.translate(sx, sy); const k = eob(q); ctx.scale(k, k); ctx.strokeStyle = C.coral; ctx.lineWidth = 9; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 20; ctx.beginPath(); ctx.arc(0, 0, 44, 0, Math.PI * 2); ctx.stroke(); K.text('?', 0, 3, 44, C.paper, { align: 'center' }); ctx.restore(); K.burst(sx, sy, seg(lt, at, at + 0.8), 6, 80, i * 9); });
        const mp = seg(lt, 0.8, d - 0.4); K.magnifier(lerp(260, 740, eio(mp)) , 800 + Math.sin(mp * 7) * 170, eob(seg(lt, 0.7, 1.1)));
        chip('generic', 320, 1400, lt, gen, -0.06, '', 0);
        chip('odd details', 690, 1480, lt, odd, 0.05, 'eye', 1);
      } });
    cue(st + 0.05, 'whoosh', { gain: 0.5 }); cue(st + 0.1, 'slide', { dur: 0.7, gain: 0.4 }); cue(st + gen, 'pop', { gain: 0.5 });
    spots.forEach(([, , at]) => cue(st + at, 'pop', { gain: 0.6 })); cue(st + odd, 'pop', { gain: 0.5 });
  }

  // ── 6 · STEP 3: search for the original: typed query, copies point back to one source ──
  {
    const st = cut(4), srch = Wd('search', 4) - st, orig = Wd('original', 4) - st, tr = Wd('traced', 4) - st, bk = Wd('back', 4) - st;
    const q0 = 'who posted it first?';
    add({ id: 'S06', at: st, note: 'step three: search bar zooms in and types; three copies draw dashed arrows back up to one original card that lights up; lift-and-tilt camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1080, 880, eio(p)), z: lerp(1.2, 1.0, eo(clamp(lt / 1.6))), r: lerp(0.0, 0.025, eio(p)) - 0.0 }; },
      draw(lt, d, t) {
        header(st + lt);
        const zp = eob(seg(lt, 0.0, 0.5));
        ctx.save(); ctx.translate(540, 700); ctx.scale(zp, zp);
        K.glass(-420, -62, 840, 124, 62, { blur: 40, dy: 14, top: '#43337A', bot: '#2E2358' });
        ctx.strokeStyle = C.violetLight; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(-350, -4, 18, 0, Math.PI * 2); ctx.stroke(); ctx.beginPath(); ctx.moveTo(-337, 9); ctx.lineTo(-318, 28); ctx.stroke();
        const n = Math.round(q0.length * eio(seg(lt, 0.45, 1.8))); K.text(q0.slice(0, n) + (n < q0.length && Math.floor(t * 4) % 2 ? '|' : ''), -290, 2, 40, C.paper, { ui: true, w: 700 });
        ctx.restore();
        // copies and the original
        const cp = [[300, 1260], [780, 1260]], op = eo(seg(lt, orig - 0.3, orig + 0.3));
        cp.forEach(([x, y], i) => { const q = eo(seg(lt, 1.2 + i * 0.25, 1.7 + i * 0.25)); ctx.save(); ctx.translate(0, (1 - q) * 160); card(x - 190, y - 80, 380, 160, 11 + i * 4, { a: q * 0.75 }); K.text('copy', x, y + 110, 28, C.dim, { ui: true, align: 'center', a: q }); ctx.restore(); });
        const ap = seg(lt, tr - 0.1, bk + 0.5);
        ctx.save(); ctx.setLineDash([18, 14]); ctx.lineDashOffset = -t * 60; ctx.strokeStyle = K.rgba(C.coralLight, 0.9 * ap); ctx.lineWidth = 7; ctx.lineCap = 'round';
        cp.forEach(([x, y]) => { ctx.beginPath(); ctx.moveTo(x, y - 90); ctx.quadraticCurveTo(540, 1120 - 40 * ap, 540 + (x < 540 ? -60 : 60), 1010 + 80); ctx.stroke(); });
        ctx.restore();
        ctx.save(); ctx.globalAlpha = op; ctx.translate(540, 940 + (1 - op) * -80);
        card(-340, -100, 680, 210, 3, { hi: true });
        K.text('original source', 0, -126, 34, C.paper, { align: 'center' }); ctx.restore();
        K.burst(540, 940, seg(lt, orig + 0.1, orig + 0.9), 9, 190, 21);
        chip('trace it back', 540, 1470, lt, tr, -0.04, 'up', 0);
      } });
    cue(st, 'zip', { dur: 0.4, gain: 0.5 }); for (let k = 0; k < 8; k++) cue(st + 0.45 + k * 0.17, 'tock', { gain: 0.3 }); cue(st + orig, 'pop', { gain: 0.7 }); cue(st + orig + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + tr, 'pop', { gain: 0.5 });
  }

  // ── 7 · THE TWIST: two cards slam in from opposite sides ──
  {
    const st = cut(5), tw = Wd('twist', 5) - st, ai = Wd('ai', 5) - st, pr = Wd('problem', 5) - st, ca = Wd('careless', 5) - st, ms = Wd('mass', 5) - st, ct = Wd('content', 5) - st;
    add({ id: 'S07', at: st, note: 'twist: "AI" card slides in from the left, "careless" card slams from the right with a screen shake; chips mark each; shake-and-settle camera',
      cam: (lt, d) => { const a = lt - ca; return { x: 540, y: 960, z: lerp(1.08, 1.0, eo(clamp(lt / 2))), r: lerp(-0.02, 0.0, eo(clamp(lt / 3))), dx: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 48) * 16 : 0, dy: a > 0 ? Math.exp(-7 * a) * Math.cos(a * 44) * 12 : 0 }; },
      draw(lt, d, t) {
        header(st + lt);
        K.text('but here\u2019s the twist', 540, 610, 54, C.violetLight, { align: 'center', a: eo(seg(lt, tw - 0.1, tw + 0.3)) });
        const lp = eo(seg(lt, tw, tw + 0.5)), rp = seg(lt, ca - 0.3, ca), rx = lerp(1500, 770, eo(rp));
        ctx.save(); ctx.translate(lerp(-400, 300, lp), 1050);
        K.glass(-190, -210, 380, 420, 44, { blur: 40, dy: 16, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.55) });
        K.text('AI', 0, -40, 150, C.paper, { align: 'center' }); K.text('a tool', 0, 100, 40, C.dim, { ui: true, align: 'center' });
        ctx.restore();
        ctx.save(); ctx.translate(rx, 1050); ctx.rotate(lerp(0.25, 0, eo(rp)));
        K.glass(-190, -210, 380, 420, 44, { blur: 40, dy: 16, top: '#5A2F58', bot: '#3A2147', edge: K.rgba(C.coral, 0.8) });
        K.text('careless', 0, -70, 56, C.paper, { align: 'center' }); K.text('mass made', 0, 0, 56, C.coralLight, { align: 'center' }); K.text('content', 0, 70, 56, C.paper, { align: 'center' });
        ctx.restore();
        if (rp >= 1) { const s = seg(lt, ca, ca + 0.6); if (s < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 10 * (1 - s); ctx.globalAlpha = 0.8 * (1 - s); ctx.beginPath(); ctx.ellipse(770, 1250, lerp(100, 480, eo(s)), lerp(26, 130, eo(s)), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); } }
        const gd = Wd('good', 5) - st, pl = Wd('plenty', 5) - st, wk = Wd('work', 5) - st;
        K.burst(300, 1050, seg(lt, pl, pl + 0.8), 8, 170, 3); K.burst(300, 1050, seg(lt, wk, wk + 0.8), 8, 190, 17);
        { const q = seg(lt, gd, gd + 0.35) * (1 - seg(lt, ca - 0.3, ca - 0.1)); if (q > 0) K.chip('good work too', 560, 745, eob(clamp(q * 1.5)), 0.05, q, 'up'); }
        chip('not the problem', 330, 1390, lt, pr, -0.05, '', 0);
        chip('low effort', 730, 1480, lt, ct, 0.05, 'down', 1);
      } });
    cue(st + tw, 'whoosh', { gain: 0.5 }); cue(st + ai, 'slide', { dur: 0.35, gain: 0.5 }); cue(st + pr, 'pop', { gain: 0.5 });
    cue(st + Wd('plenty', 5) - st, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + Wd('good', 5) - st, 'pop', { gain: 0.5 }); cue(st + ca - 0.3, 'zip', { dur: 0.3 }); cue(st + ca, 'thud'); cue(st + ca + 0.3, 'thud', { gain: 0.4 }); cue(st + ct, 'pop', { gain: 0.5 }); cue(st + ms, 'tock', { gain: 0.35 });
  }

  // ── 8 · LOOP: all four steps done, "slop" shrinks to the word you can now spot ──
  {
    const st = cut(6), sl = Wd('slop', 6) - st, yr = Wd('year', 6) - st, sp = Wd('spot', 6) - st;
    add({ id: 'S08', at: st, note: 'ring completes, all pills mint, spotlight + confetti; "slop" word under a magnifier; Pip waves; slow pull-out camera',
      cam: (lt, d) => ({ x: 540, y: lerp(860, 940, eio(lt / d)), z: lerp(1.2, 1.0, eo(clamp(lt / 2.4))), r: lerp(0.02, 0, eo(clamp(lt / 2))) }),
      draw(lt, d, t) {
        header(st + lt, { final: true });
        K.spot(540, eo(seg(lt, 0, 0.5)) * (1 - 0.7 * eo(seg(lt, 1.6, 2.4))));
        const q = eob(seg(lt, sl - 0.2, sl + 0.3)); ctx.save(); ctx.translate(540, 780); ctx.scale(q, q);
        ctx.font = '800 170px Sora'; const w = ctx.measureText('slop').width; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('slop', 0, 0, 170, g, { align: 'center' }); ctx.restore();
        const mp = eo(seg(lt, sp - 0.3, sp + 0.4)); if (mp > 0) K.magnifier(lerp(900, 640, mp), lerp(1000, 800, mp) + Math.sin(t * 2) * 6, mp * 0.95, mp);
        K.pip(380, 1130, 1.0, { t, look: 1, lookY: -0.1, happy: 1, wave: seg(lt, 0.3, 0.6) });
        K.confetti(lt - 0.1, 50);
        chip('word of the year', 480, 1370, lt, yr - 0.1, -0.04, '', 0);
        chip('how to spot it', 620, 1480, lt, Wd('spot', 6) - st + 0.3, 0.04, 'eye', 1);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + 0.05, 'sparkle', { dur: 0.9, gain: 0.6 }); cue(st + sl, 'thud', { gain: 0.6 }); cue(st + sp, 'pop', { gain: 0.5 }); cue(st + yr - 0.1, 'pop', { gain: 0.5 });
  }

  unlockCues();
  return { shots: S, cues: CUES };
}
