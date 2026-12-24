// CAN AMAZON'S AI TRANSLATE YOUR BOOK FOR FREE? Glow Steps side-hustle-style episode: three steps that unlock one by one (open, pick, preview).
// Every shot has its own camera function and every reveal its own entrance. Sticker chips carry facts; no subtitles.
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';

const LANGS = [['Spanish', 'Mi Libro', 'ES'], ['German', 'Mein Buch', 'DE'], ['French', 'Mon Livre', 'FR'], ['Italian', 'Il Libro', 'IT'], ['Portuguese', 'Meu Livro', 'PT']];

function gradText(str, x, y, size, a = 1, s = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
  K.text(str, 0, 0, size, g, { align: 'center', a }); ctx.restore();
}
/** a book cover: centre x,y. title text on the cover, code in the corner badge */
function book(x, y, s = 1, rot = 0, a = 1, title = 'My Book', code = 'EN', sx = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * sx, s); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(8,5,30,0.65)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  const g = ctx.createLinearGradient(-130, -190, 130, 190); g.addColorStop(0, C.violet); g.addColorStop(1, C.violetDark);
  rr(-130, -190, 260, 380, 22); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-130, -190, 36, 380, 18); ctx.fillStyle = 'rgba(14,11,34,0.35)'; ctx.fill();
  rr(-90, -150, 190, 14, 7); ctx.fillStyle = 'rgba(245,243,255,0.5)'; ctx.fill();
  K.text(title, 16, -70, 34, C.white, { align: 'center' });
  rr(-62, -20, 130, 10, 5); ctx.fillStyle = 'rgba(245,243,255,0.35)'; ctx.fill();
  rr(-40, 4, 90, 10, 5); ctx.fillStyle = 'rgba(245,243,255,0.25)'; ctx.fill();
  circle(16, 96, 46, C.coral); K.text(code, 16, 99, 40, C.white, { align: 'center' });
  ctx.restore();
}
function btn(label, x, y, w, o = {}) {
  const h = o.h ?? 112, press = o.press ?? 0, s = (o.s ?? 1) * (1 - 0.06 * press);
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= o.a ?? 1;
  ctx.shadowColor = K.rgba(C.coral, 0.55); ctx.shadowBlur = 36 - 20 * press; ctx.shadowOffsetY = 12 - 8 * press;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  rr(-w / 2, -h / 2, w, h, h / 2); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-w / 2 + 1, -h / 2 + 1, w - 2, h - 2, h / 2); ctx.strokeStyle = 'rgba(255,255,255,0.4)'; ctx.lineWidth = 2; ctx.stroke();
  K.text(label, 0, 4, o.size ?? 44, C.white, { align: 'center' });
  ctx.restore();
}
function cursor(x, y, s = 1, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.beginPath();
  ctx.moveTo(0, 0); ctx.lineTo(0, 64); ctx.lineTo(17, 48); ctx.lineTo(30, 78); ctx.lineTo(44, 72); ctx.lineTo(31, 43); ctx.lineTo(54, 41); ctx.closePath();
  ctx.fillStyle = C.paper; ctx.fill(); ctx.lineWidth = 5; ctx.strokeStyle = C.ink; ctx.lineJoin = 'round'; ctx.stroke(); ctx.restore();
}
function gear(x, y, r, rot, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.globalAlpha *= a; ctx.beginPath(); const n = 9;
  for (let i = 0; i < n; i++) { const a0 = (i / n) * TAU, d = TAU / n; [[-0.34, 0.8], [-0.2, 1], [0.2, 1], [0.34, 0.8]].forEach(([o, k]) => ctx.lineTo(Math.cos(a0 + o * d * 1.5) * r * k, Math.sin(a0 + o * d * 1.5) * r * k)); }
  ctx.closePath(); const g = ctx.createLinearGradient(-r, -r, r, r); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.violet); ctx.fillStyle = g; ctx.fill();
  circle(0, 0, r * 0.34, C.ink); ctx.restore();
}
/** top-left progress ring + name, part of the world so the camera moves it too */
function hud(lt, o) {
  const a = eob(clamp((lt - (o.at ?? 0)) / 0.4));
  ctx.save(); ctx.translate(150, 310); ctx.scale(a, a); ctx.translate(-150, -310);
  K.ring(150, 310, 60, 3, o.done ?? 0, o.label ?? '', o.pulse ?? 0); ctx.restore();
  K.text('Kindle Translate', 250, 292, 48, C.paper, { a });
  K.text('three steps, one new language', 250, 342, 28, C.dim, { ui: true, a });
}
function ringPulse(lt, at) { return Math.sin(Math.PI * seg(lt, at, at + 0.6)) * 0.9; }

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chipDraw = (c, lt, t, i) => { const q = seg(lt, c.at, c.at + 0.35); if (q > 0) K.chip(c.txt, c.x, c.y, eob(q), c.rot + Math.sin(t * 2 + i) * 0.012, seg(lt, c.at, c.at + 0.12), c.icon); };

  // ── 1 · HOOK: a book, one big button; tap it and the cover flips into another language ──
  {
    const st = cut(0), tap = Wd('your', 0) - st, flip = Wd('another', 0) - st;
    add({ id: 'S01', at: st, note: 'headline, book rises with chevrons, button tap, cover flips on "another"; slow orbit camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 580, p), y: 960, z: lerp(1.0, 1.1, eio(p)), r: lerp(-0.02, 0.016, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.15, 0.55)), l2 = eob(seg(lt, 0.4, 0.8));
        ctx.save(); ctx.translate(540, 340); ctx.scale(l1, l1); K.text('One button,', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
        gradText('new language?', 540, 460, 104, 1, l2);
        const rise = eo(seg(lt, 0.3, 1.0)), by = lerp(1700, 880, rise);
        if (rise < 1) K.chevrons(540, by + 150, t, 1 - rise);
        const f = seg(lt, tap + 0.1, flip + 0.2), sx = Math.max(0.03, Math.abs(Math.cos(f * Math.PI))), second = f > 0.5;
        book(540, by + Math.sin(t * 2) * 6, 1.05, lerp(-0.2, 0, eob(rise)), 1, second ? 'Mi Libro' : 'My Book', second ? 'ES' : 'EN', sx);
        const pr = Math.sin(Math.PI * seg(lt, tap, tap + 0.3));
        btn('Translate', 540, 1340, 520, { press: pr, a: eo(seg(lt, 0.8, 1.2)) });
        if (lt > tap) K.ripple(540, 1340, lt - tap, seg(lt, tap, tap + 0.2));
        cursor(lerp(760, 590, eo(seg(lt, 0.9, tap))) , lerp(1560, 1360, eo(seg(lt, 0.9, tap))), 1, seg(lt, 0.8, 1.0));
        K.burst(540, 880, seg(lt, flip, flip + 0.9), 10, 260, 3);
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(st + 0.9, 'slide', { dur: 0.4 }); cue(st + tap, 'tock'); cue(st + tap + 0.05, 'pop', { gain: 0.6 }); cue(st + flip, 'sparkle', { dur: 0.7, gain: 0.6 });
  }

  // ── 2 · the tool: a name tile drops with a shockwave, chips spin in, an invite ticket slams ──
  {
    const st = cut(1), tool = Wd('kindle', 1) - st, fr = Wd('free', 1) - st, inv = Wd('invite-only', 1) - st, ind = Wd('independent', 1) - st, stl = Wd('still', 1) - st;
    add({ id: 'S02', at: st, note: 'tile drops with shockwave on Kindle Translate; "free" chip spins in; invite ticket slams; Pip peeks; camera pans down-right',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(430, 640, eio(p)), y: lerp(760, 1060, eio(p)), z: lerp(1.12, 1.0, eo(clamp(lt / 2.5))), r: lerp(0.025, -0.01, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const dp = seg(lt, tool - 0.45, tool), ty = lerp(-260, 640, dp * dp), after = lt - tool;
        let sq = 0, by = 0; if (after > 0) { by = Math.exp(-5 * after) * Math.abs(Math.sin(after * 11)) * 70; sq = Math.exp(-9 * after) * 0.16; }
        gradText('the tool', 540, 440, 76, eo(seg(lt, 0.1, 0.5)));
        if (lt > tool - 0.5) { ctx.save(); ctx.translate(540, ty - by); ctx.scale(1 + sq * 0.6, 1 - sq); K.tile('Kindle Translate', 0, 0, 1.2, { w: 640, by: 'by Amazon' }); ctx.restore(); }
        const sp = seg(lt, tool, tool + 0.7); if (sp > 0 && sp < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 10 * (1 - sp); ctx.globalAlpha = 0.8 * (1 - sp); ctx.beginPath(); ctx.ellipse(540, 720, lerp(120, 660, eo(sp)), lerp(30, 150, eo(sp)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
        // free chip: spins in
        const q = seg(lt, fr, fr + 0.5);
        if (q > 0) { ctx.save(); ctx.translate(380, 960); ctx.rotate(lerp(-2.4, -0.05, eob(q))); ctx.scale(eob(q), eob(q)); K.chip('free for authors', 0, 0, 1, 0, 1, 'unlock'); ctx.restore(); }
        // authors chip drops from above; BETA badge stamps on the tile
        const ap = seg(lt, ind, ind + 0.45);
        if (ap > 0) { ctx.save(); ctx.translate(620, lerp(700, 1160, eo(ap))); ctx.rotate(0.05 * (1 - ap)); ctx.globalAlpha *= clamp(ap * 4); K.chip('independent authors', 0, 0, 1, 0.04, 1, 'pen'); ctx.restore(); }
        const bq = seg(lt, stl, stl + 0.35);
        if (bq > 0) { ctx.save(); ctx.translate(880, 560); ctx.rotate(0.22); const k = lerp(2.4, 1, eo(bq)); ctx.scale(k, k); ctx.globalAlpha *= clamp(bq * 3); rr(-80, -38, 160, 76, 20); ctx.fillStyle = 'rgba(21,18,46,0.9)'; ctx.fill(); rr(-80, -38, 160, 76, 20); ctx.strokeStyle = C.coral; ctx.lineWidth = 7; ctx.stroke(); K.text('BETA', 0, 3, 44, C.coral, { align: 'center' }); ctx.restore(); }
        // invite ticket slams
        const p = seg(lt, inv - 0.1, inv + 0.4);
        if (p > 0) {
          const k = lerp(2.6, 1, eo(clamp(p * 1.6)));
          ctx.save(); ctx.translate(560, 1370); ctx.rotate(-0.09); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 4);
          K.glass(-300, -110, 600, 220, 36, { top: '#43337A', bot: '#2E2358', edge: K.rgba(C.coral, 0.8) });
          ctx.setLineDash([14, 12]); ctx.strokeStyle = K.rgba(C.coralLight, 0.6); ctx.lineWidth = 4; ctx.beginPath(); ctx.moveTo(-170, -90); ctx.lineTo(-170, 90); ctx.stroke(); ctx.setLineDash([]);
          K.text('INVITE', -50, -26, 56, C.coral, { align: 'center' }); K.text('only · beta', -50, 40, 40, C.paper, { align: 'center' });
          K.text('★', -235, 4, 70, C.coralLight, { align: 'center' });
          ctx.restore();
        }
        K.pip(920, lerp(1640, 1470, eo(seg(lt, 1.0, 1.7))), 0.62, { t, look: -1, lookY: -0.2, happy: lt > inv ? 1 : 0, wave: seg(lt, inv + 0.3, inv + 0.5) });
        K.burst(540, 720, seg(lt, fr, fr + 0.9), 8, 200, 5);
      } });
    cue(st, 'whoosh'); cue(st + tool, 'thud'); cue(st + tool + 0.35, 'thud', { gain: 0.4 }); cue(st + fr, 'pop'); cue(st + fr + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + ind, 'pop', { gain: 0.5 }); cue(st + stl, 'thud', { gain: 0.5 }); cue(st + inv, 'thud', { gain: 0.8 });
  }

  // ── 3 · step one: the KDP bookshelf, click Translate your eBook ──
  {
    const st = cut(2), shelf = Wd('bookshelf', 2) - st, clk = Wd('click', 2) - st, fin = Le(2) - st;
    add({ id: 'S03', at: st, note: 'window slides in from the left with a skew; URL types; eligible book glows; button writes on; cursor clicks; ring segment 1 fills; camera tilts down and pulls back',
      cam: (lt, d) => { const e = eo(clamp(lt / 1.2)); return { x: lerp(620, 540, e), y: lerp(1200, 830, eio(clamp(lt / d))), z: lerp(1.18, 1.0, e), r: lerp(0.035, 0, e) }; },
      draw(lt, d, t) {
        K.bg(t);
        hud(lt, { at: 0.2, label: '1', done: eo(seg(lt, fin - 0.9, fin - 0.3)), pulse: ringPulse(lt, fin - 0.9) });
        const slide = eo(seg(lt, 0, 0.6));
        ctx.save(); ctx.translate(lerp(-1100, 0, slide), 130); ctx.transform(1, 0, lerp(-0.25, 0, slide), 1, 0, 0);
        K.windowFrame('kdp.amazon.com · Bookshelf', seg(lt, 0.4, 1.4));
        K.text('Your Bookshelf', 130, 460, 40, C.paper);
        const hi = eo(seg(lt, shelf - 0.3, shelf + 0.2));
        [[300, 'EN'], [540, 'EN'], [780, 'EN']].forEach(([bx, c], i) => {
          const mid = i === 1, rise = eob(seg(lt, 0.5 + i * 0.12, 0.9 + i * 0.12));
          if (mid && hi > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.violetLight, 0.9); ctx.shadowBlur = 40 * hi; rr(bx - 100, 560, 200, 300, 26); ctx.strokeStyle = K.rgba(C.violetLight, hi); ctx.lineWidth = 6; ctx.stroke(); ctx.restore(); }
          book(bx, 710 + (1 - rise) * 80, 0.52, 0, rise * (mid ? 1 : lerp(1, 0.45, hi)), 'My Book', c);
        });
        K.text('eligible book', 540, 900, 28, C.violetLight, { ui: true, align: 'center', a: hi });
        // the translate button writes on, left to right
        const wp = eo(seg(lt, clk - 0.7, clk - 0.05));
        if (wp > 0) { ctx.save(); ctx.beginPath(); ctx.rect(0, 960, 140 + 800 * wp, 180); ctx.clip(); btn('Translate your eBook', 540, 1030, 700, { size: 38, press: Math.sin(Math.PI * seg(lt, clk, clk + 0.25)) }); ctx.restore(); }
        if (lt > clk) K.ripple(540, 1030, lt - clk, seg(lt, clk, clk + 0.2));
        cursor(lerp(900, 640, eo(seg(lt, shelf, clk))), lerp(1250, 1060, eo(seg(lt, shelf, clk))), 1, seg(lt, shelf - 0.2, shelf + 0.1));
        ctx.restore();
        K.burst(150, 310, seg(lt, fin - 0.8, fin + 0.2), 9, 120, 9);
        chipDraw({ txt: 'in your account', icon: 'eye', at: Wd('bookshelf', 2) - st + 0.1, x: 560, y: 1500, rot: -0.04 }, lt, t, 0);
      } });
    cue(st, 'whoosh'); cue(st + 0.3, 'slide', { dur: 0.4 }); cue(st + 0.6, 'tock', { gain: 0.35 }); cue(st + shelf, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + clk - 0.4, 'slide', { dur: 0.35, gain: 0.6 }); cue(st + clk, 'tock'); cue(st + clk + 0.05, 'pop'); cue(st + fin - 0.9, 'sparkle', { dur: 0.7, gain: 0.6 });
  }

  // ── 4 · step two: the book fires five language pills out in an arc, then Spanish is picked ──
  {
    const st = cut(3), fin = Le(3) - st;
    const POS = [[290, 640], [790, 640], [240, 920], [840, 920], [540, 1260]];
    const wAt = LANGS.map(([n]) => Wd(n, 3) - st), pick = fin - 1.0;
    add({ id: 'S04', at: st, note: 'book centre; five pills burst out on an arc as each language is named; Spanish picked, cover flips; ring segment 2; camera spiral zoom-out with roll',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * 4) * 50, y: lerp(1000, 900, eio(p)), z: lerp(1.25, 1.0, eo(clamp(lt / 2.2))), r: Math.sin(p * 3.2) * 0.03 }; },
      draw(lt, d, t) {
        K.bg(t);
        hud(lt, { at: 0, label: '2', done: 1 + eo(seg(lt, fin - 0.5, fin - 0.1)), pulse: ringPulse(lt, fin - 0.5) });
        K.text('pick a language', 540, 480, 62, C.paper, { align: 'center', a: eo(seg(lt, 0.15, 0.55)) });
        const selected = lt > pick, flipP = seg(lt, pick, pick + 0.5), sx = Math.max(0.03, Math.abs(Math.cos(flipP * Math.PI)));
        // beams + pills
        POS.forEach(([gx, gy], i) => { const ga = eo(seg(lt, 0.5 + i * 0.08, 0.9 + i * 0.08)) * (1 - eo(seg(lt, wAt[i] - 0.5, wAt[i] - 0.2))); if (ga > 0) { ctx.save(); ctx.globalAlpha = 0.6 * ga; ctx.setLineDash([16, 12]); ctx.strokeStyle = K.rgba(C.violetLight, 0.7); ctx.lineWidth = 4; rr(gx - 140, gy - 52, 280, 104, 52); ctx.stroke(); K.text('?', gx, gy + 3, 44, C.dim, { align: 'center' }); ctx.restore(); } });
        LANGS.forEach(([name, ttl, code], i) => {
          const [px, py] = POS[i], q = seg(lt, wAt[i] - 0.5, wAt[i] + 0.05), e = eob(q);
          if (q <= 0) return;
          const bx = lerp(540, px, eo(q)), byy = lerp(920, py, eo(q));
          ctx.save(); ctx.strokeStyle = K.rgba(C.violetLight, 0.35 * (1 - 0.4 * (selected && i !== 0 ? 1 : 0))); ctx.lineWidth = 5; ctx.setLineDash([16, 14]); ctx.lineDashOffset = -t * 40;
          ctx.beginPath(); ctx.moveTo(540, 920); ctx.lineTo(bx, byy); ctx.stroke(); ctx.restore();
          const dim = selected && i !== 0 ? 0.4 : 1, sel = selected && i === 0;
          ctx.save(); ctx.translate(bx, byy); ctx.rotate(lerp(1.6, 0, eo(q)) * (i % 2 ? -1 : 1)); ctx.scale(e, e); ctx.globalAlpha *= dim;
          K.glass(-140, -52, 280, 104, 52, { blur: 26, dy: 10, edge: sel ? K.rgba(C.coral, 0.95) : undefined, top: sel ? '#5A3F9B' : undefined });
          K.text(name, 10, 2, 38, C.paper, { align: 'center' }); K.text(code, -98, 2, 26, C.violetLight, { ui: true, align: 'center', w: 700 });
          ctx.restore();
          K.burst(px, py, seg(lt, wAt[i] + 0.1, wAt[i] + 0.9), 6, 100, i * 3);
        });
        book(540, 920, 0.85, Math.sin(t * 1.4) * 0.03, 1, selected && flipP > 0.5 ? 'Mi Libro' : 'My Book', selected && flipP > 0.5 ? 'ES' : 'EN', sx);
        if (selected) ripple2(540, 920, lt - pick);
      } });
    cue(st, 'whoosh', { gain: 0.5 }); wAt.forEach((w) => { cue(st + w - 0.1, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + w + 0.05, 'pop', { gain: 0.5 }); });
    cue(st + pick, 'sparkle', { dur: 0.6 }); cue(st + fin - 0.5, 'pop', { gain: 0.7 });
  }
  function ripple2(x, y, tt) { ctx.save(); ctx.strokeStyle = C.coralLight; ctx.lineWidth = 6; const p = clamp(tt / 0.9); ctx.globalAlpha = 0.7 * (1 - p); ctx.beginPath(); ctx.arc(x, y, 150 + p * 200, 0, TAU); ctx.stroke(); ctx.restore(); }

  // ── 5 · step three: price slider, preview with a magnifier, then the publish button ──
  {
    const st = cut(4), pr = Wd('price', 4) - st, pv = Wd('preview', 4) - st, pub = Wd('publish', 4) - st, fin = Le(4) - st;
    add({ id: 'S05', at: st, note: 'price card slides in, handle slides; preview page flips in, magnifier scans; submit button pressed on "publish"; ring segment 3; camera trucks sideways with a push',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 490, eio(p)), y: lerp(900, 1000, eio(p)), z: lerp(1.0, 1.1, eio(p)), r: lerp(0.012, -0.016, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        hud(lt, { at: 0, label: '3', done: 2 + eo(seg(lt, pub + 0.3, pub + 0.8)), pulse: ringPulse(lt, pub + 0.3) });
        // ghost outlines of the three things to come
        [[540, 580, 880, 240], [540, 1000, 740, 400], [540, 1440, 760, 112]].forEach(([gx, gy, gw, gh], i) => { const ga = eo(seg(lt, 0.1 + i * 0.12, 0.5 + i * 0.12)) * (1 - eo(seg(lt, [pr, pv, pub][i] - 0.4, [pr, pv, pub][i] - 0.1))); if (ga > 0) { ctx.save(); ctx.globalAlpha = 0.5 * ga; ctx.setLineDash([18, 14]); ctx.strokeStyle = K.rgba(C.violetLight, 0.7); ctx.lineWidth = 4; rr(gx - gw / 2, gy - gh / 2, gw, gh, 40); ctx.stroke(); ctx.restore(); } });
        // price card
        const pp = eo(seg(lt, pr - 0.5, pr + 0.1));
        ctx.save(); ctx.translate(lerp(-900, 540, pp), 580); ctx.rotate(lerp(-0.12, 0, pp));
        K.glass(-440, -120, 880, 240, 44, { blur: 50, dy: 20 });
        circle(-340, -24, 52, C.coral); K.text('$', -340, -20, 62, C.white, { align: 'center' });
        K.text('your list price', -250, -50, 44, C.paper);
        rr(-260, 30, 640, 20, 10); ctx.fillStyle = K.rgba(C.deep, 0.8); ctx.fill();
        const hp = eio(seg(lt, pr, pr + 0.9)), hx = lerp(-260, 60, hp);
        rr(-260, 30, hx + 260, 20, 10); const g = ctx.createLinearGradient(-260, 0, 380, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fill();
        circle(hx, 40, 28, C.white);
        ctx.restore();
        // preview page flips in
        const fp = seg(lt, pv - 0.3, pv + 0.45), fx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 0.5, 0, eo(fp)))));
        if (fp > 0) {
          ctx.save(); ctx.translate(540, 1000); ctx.scale(fx, 1);
          K.glass(-370, -200, 740, 400, 40, { blur: 50, dy: 20, top: '#3A2D6A', bot: '#241A47' });
          book(-210, 0, 0.5, 0, 1, 'Mi Libro', 'ES');
          [[-60, -90, 380], [-60, -46, 320], [-60, -2, 360], [-60, 42, 250], [-60, 86, 330]].forEach(([lx, ly, lw], i) => { rr(lx, ly, lw * eo(seg(lt, pv + 0.3 + i * 0.1, pv + 0.6 + i * 0.1)), 20, 10); ctx.fillStyle = K.rgba(C.violetLight, 0.45); ctx.fill(); });
          ctx.restore();
          K.magnifier(lerp(380, 700, eio(seg(lt, pv + 0.4, pub - 0.3))), lerp(900, 1090, Math.sin(seg(lt, pv + 0.4, pub - 0.3) * Math.PI)), 0.85, eob(seg(lt, pv + 0.3, pv + 0.6)) * (1 - eo(seg(lt, pub - 0.3, pub))));
        }
        chipDraw({ txt: 'preview first', icon: 'eye', at: pv + 0.15, x: 540, y: 1280, rot: -0.04 }, lt, t, 1);
        // submit button
        const bp = eo(seg(lt, pub - 0.6, pub - 0.2)), press = Math.sin(Math.PI * seg(lt, pub, pub + 0.25));
        if (bp > 0) { btn('Submit for publishing', 540, 1440, 760, { size: 38, press, s: eob(bp), a: bp }); if (lt > pub) K.ripple(540, 1440, lt - pub, seg(lt, pub, pub + 0.2)); cursor(lerp(850, 600, eo(seg(lt, pub - 0.5, pub))), lerp(1560, 1470, eo(seg(lt, pub - 0.5, pub))), 1, bp); }
        K.burst(150, 310, seg(lt, pub + 0.3, pub + 1.2), 9, 120, 12);
      } });
    cue(st, 'whoosh'); cue(st + pr - 0.4, 'slide', { dur: 0.4 }); cue(st + pr, 'tock', { gain: 0.4 }); cue(st + pv - 0.2, 'whoosh', { gain: 0.5 }); cue(st + pv + 0.3, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(st + pub, 'tock'); cue(st + pub + 0.05, 'pop'); cue(st + pub + 0.35, 'sparkle', { dur: 0.8 });
  }

  // ── 6 · timing: a gear works, the book travels a timeline, lands in a storefront ──
  {
    const st = cut(5), dayT = Wd('day', 5) - st, thrT = Wd('three', 5) - st, stoT = Wd('store', 5) - st;
    add({ id: 'S06', at: st, note: 'timeline draws on; gear spins while the book travels; two clock chips; book lands in the store; camera pans along the track',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 580, eio(p)), y: lerp(1000, 920, p), z: lerp(1.08, 1.0, eo(p)), r: lerp(-0.02, 0.016, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        hud(lt, { at: -1, label: '3', done: 3, pulse: Math.max(0, 1 - lt * 2) });
        const draw0 = eo(seg(lt, 0.1, 1.0)), TY = 930;
        rr(150, TY - 7, 780, 14, 7); ctx.fillStyle = K.rgba(C.violetLight, 0.2); ctx.fill();
        const prog = lt < dayT + 0.2 ? eio(seg(lt, 0.2, dayT + 0.1)) * 0.5 : lt < stoT ? 0.5 + eio(seg(lt, thrT - 0.6, stoT - 0.1)) * 0.5 : 1;
        const g = ctx.createLinearGradient(150, 0, 930, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
        rr(150, TY - 7, 780 * prog * draw0, 14, 7); ctx.fillStyle = g; ctx.fill();
        [[150, 'send'], [540, 'made'], [930, 'live']].forEach(([nx, nm], i) => { const on = prog >= i * 0.5 - 0.001 && draw0 > 0.5; circle(nx, TY, 22, on ? C.violetLight : K.rgba(C.violetLight, 0.3)); K.text(nm, nx, TY + 66, 30, on ? C.paper : C.dim, { ui: true, align: 'center', a: draw0 }); });
        gear(300, 640, 90, t * 1.6 * (lt < dayT + 0.6 ? 1 : 0.2), eo(seg(lt, 0.3, 0.8)));
        K.text('AI works', 300, 780, 34, C.dim, { ui: true, align: 'center', a: eo(seg(lt, 0.5, 0.9)) });
        // storefront
        const sp = eob(seg(lt, thrT - 0.7, thrT - 0.1));
        ctx.save(); ctx.translate(lerp(1300, 760, sp), 640); ctx.scale(0.96, 0.96);
        K.glass(-190, -110, 380, 250, 36, { blur: 40, dy: 16 });
        for (let i = 0; i < 6; i++) { ctx.fillStyle = i % 2 ? C.coral : C.paper; ctx.beginPath(); ctx.roundRect(-190 + i * 63.3, -128, 63.3, 62, [i === 0 ? 24 : 0, i === 5 ? 24 : 0, 0, 0]); ctx.fill(); }
        K.text('store', 0, 92, 36, C.paper, { align: 'center' }); ctx.restore();
        // the travelling book
        const bx = lerp(150, 540, eio(seg(lt, 0.2, dayT + 0.1))) + (lt > thrT - 0.6 ? lerp(0, 390, eio(seg(lt, thrT - 0.6, stoT - 0.1))) : 0);
        const enter = eio(seg(lt, stoT - 0.1, stoT + 0.5));
        book(lerp(bx, 760, enter), lerp(TY - 100, 610, enter), lerp(0.3, 0.2, enter), Math.sin(t * 6) * 0.05 * (1 - enter), 1 - eo(seg(lt, stoT + 0.35, stoT + 0.55)), 'Mi Libro', 'ES');
        K.burst(760, 650, seg(lt, stoT + 0.1, stoT + 1.0), 10, 200, 21);
        chipDraw({ txt: 'up to a day', icon: 'clock', at: dayT - 0.25, x: 380, y: 1200, rot: -0.05 }, lt, t, 0);
        chipDraw({ txt: 'up to three days', icon: 'clock', at: thrT - 0.2, x: 640, y: 1370, rot: 0.04 }, lt, t, 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'slide', { dur: 0.6, gain: 0.5 }); cue(st + dayT - 0.25, 'pop', { gain: 0.6 }); cue(st + thrT - 0.7, 'slide', { dur: 0.4 }); cue(st + thrT - 0.2, 'pop', { gain: 0.6 }); cue(st + stoT, 'thud', { gain: 0.6 }); cue(st + stoT + 0.1, 'sparkle', { dur: 0.7 });
  }

  // ── 7 · the label: a listing card, a tag swings in on a string ──
  {
    const st = cut(6), lab = Wd('kindle', 6) - st, cl = Wd('clearly', 6) - st, rdr = Wd('readers', 6) - st;
    add({ id: 'S07', at: st, note: 'store listing rises; tag swings in like a pendulum on "clearly labeled"; magnifier checks it; low dutch push-in camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 520, eio(p)), y: lerp(1080, 960, eio(p)), z: lerp(1.02, 1.16, eio(p)), r: lerp(0.04, -0.012, eo(p)) }; },
      draw(lt, d, t) {
        K.bg(t);
        const rise = eo(seg(lt, 0.05, 0.7));
        ctx.save(); ctx.translate(540, lerp(1500, 930, rise));
        K.glass(-390, -420, 780, 840, 52, { blur: 60, dy: 24, top: '#3A2D6A', bot: '#241A47' });
        K.text('Amazon store', -330, -360, 30, C.dim, { ui: true });
        book(-200, -130, 0.78, 0, 1, 'Mi Libro', 'ES');
        [[-20, -230, 320, 36, 0.9], [-20, -170, 250, 22, 0.4], [-20, -126, 290, 22, 0.35]].forEach(([lx, ly, lw, lh, al]) => { rr(lx, ly, lw, lh, lh / 2); ctx.fillStyle = K.rgba(C.paper, al * 0.7); ctx.fill(); });
        for (let i = 0; i < 5; i++) K.text('★', -20 + i * 46, -60, 40, C.coralLight);
        rr(-330, 140, 660, 20, 10); ctx.fillStyle = K.rgba(C.violetLight, 0.3); ctx.fill();
        rr(-330, 190, 520, 20, 10); ctx.fillStyle = K.rgba(C.violetLight, 0.22); ctx.fill();
        rr(-330, 300, 300, 80, 40); ctx.fillStyle = K.rgba(C.coral, 0.85); ctx.fill(); K.text('Read', -180, 342, 38, C.white, { align: 'center' });
        ctx.restore();
        // the swinging tag
        const sw = seg(lt, lab - 0.2, lab + 1.6), ang = Math.exp(-3 * sw) * Math.cos(sw * 11) * 0.7 * (sw > 0 ? 1 : 0), drop = eob(seg(lt, lab - 0.3, lab + 0.2));
        if (sw > 0 || drop > 0) {
          ctx.save(); ctx.translate(760, 430); ctx.rotate(ang);
          ctx.strokeStyle = C.paper; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, -240 * drop); ctx.lineTo(0, 0); ctx.stroke();
          ctx.translate(0, 0); ctx.scale(drop, drop);
          const g = ctx.createLinearGradient(-160, 0, 160, 300); g.addColorStop(0, C.coral); g.addColorStop(1, C.violet);
          ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 14;
          ctx.beginPath(); ctx.moveTo(-110, 40); ctx.lineTo(-60, 0); ctx.lineTo(60, 0); ctx.lineTo(110, 40); ctx.lineTo(110, 280); ctx.quadraticCurveTo(110, 310, 80, 310); ctx.lineTo(-80, 310); ctx.quadraticCurveTo(-110, 310, -110, 280); ctx.closePath(); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
          circle(0, 36, 14, C.ink);
          K.text('Kindle', 0, 120, 38, C.white, { align: 'center' }); K.text('Translate', 0, 170, 38, C.white, { align: 'center' });
          K.text('AI', 0, 244, 60, C.white, { align: 'center' });
          ctx.restore();
        }
        K.magnifier(lerp(300, 700, eio(seg(lt, cl - 0.4, cl + 0.6))), lerp(1300, 780, eio(seg(lt, cl - 0.4, cl + 0.6))), 0.8, eob(seg(lt, cl - 0.5, cl - 0.2)) * (1 - eo(seg(lt, rdr + 0.3, rdr + 0.6))));
        chipDraw({ txt: 'clearly labeled', icon: 'eye', at: cl - 0.1, x: 540, y: 1500, rot: 0.04 }, lt, t, 2);
        K.burst(760, 700, seg(lt, lab + 0.2, lab + 1.1), 8, 160, 31);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'slide', { dur: 0.4 }); cue(st + lab - 0.2, 'zip', { dur: 0.3, gain: 0.5 }); cue(st + lab + 0.2, 'thud', { gain: 0.7 }); cue(st + lab + 0.25, 'sparkle', { dur: 0.6, gain: 0.5 }); cue(st + cl - 0.1, 'pop', { gain: 0.6 }); cue(st + cl + 0.5, 'tock', { gain: 0.4 });
  }

  // ── 8 · the loop: the cover keeps flipping through languages, tiles orbit, Pip asks ──
  {
    const st = cut(7), lang = Wd('language', 7) - st, first = Wd('first', 7) - st;
    add({ id: 'S08', at: st, note: 'spotlight cone; book flips through languages; name pills orbit; Pip waves; question bubble; camera pulls out with a roll sweep',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(880, 940, eio(p)), z: lerp(1.18, 1.0, eo(clamp(lt / 3.0))), r: lerp(0.05, -0.015, eio(clamp(lt / 3.5))) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.spot(540, eo(seg(lt, 0.1, 0.7)));
        gradText('which language first?', 540, 400, 62, eo(seg(lt, 0.3, 0.8)), eob(seg(lt, 0.3, 0.8)));
        const names = ['English', ...LANGS.map((l) => l[0])];
        ctx.save();
        names.forEach((n, i) => {
          const an = t * 0.7 + (i / names.length) * TAU, rx = 370, ry = 290, px = 540 + Math.cos(an) * rx, py = 960 + Math.sin(an) * ry, depth = (Math.sin(an) + 1) / 2;
          const q = eob(seg(lt, 0.4 + i * 0.1, 0.8 + i * 0.1)); if (q <= 0) return;
          ctx.save(); ctx.translate(px, py); ctx.scale((0.7 + depth * 0.45) * q, (0.7 + depth * 0.45) * q); ctx.globalAlpha *= 0.55 + depth * 0.45;
          K.glass(-130, -44, 260, 88, 44, { blur: 20, dy: 8 }); K.text(n, 0, 3, 34, C.paper, { align: 'center' }); ctx.restore();
        });
        ctx.restore();
        const idx = Math.floor(Math.max(0, lt - 0.8) / 0.75) % LANGS.length, ph = ((lt - 0.8) / 0.75) % 1, sx = lt < 0.8 ? 1 : Math.max(0.03, Math.abs(Math.cos(clamp((ph - 0.7) / 0.3) * Math.PI)));
        const sec = lt > 0.8 && ph > 0.85 ? (idx + 1) % LANGS.length : idx;
        const cur = lt < 0.8 ? ['My Book', 'EN'] : [LANGS[sec][1], LANGS[sec][2]];
        const rise = eob(seg(lt, 0.1, 0.8));
        book(540, 960 + (1 - rise) * 500, 1.0, Math.sin(t * 1.5) * 0.03, 1, cur[0], cur[1], sx);
        const qb = seg(lt, lang, lang + 0.4);
        if (qb > 0) K.bubble('?', 880, 560, eob(qb) * 1.1 + Math.sin(t * 5) * 0.03, seg(lt, lang, lang + 0.15));
        K.pip(190, lerp(1700, 1380, eo(seg(lt, 0.8, 1.5))), 0.75, { t, look: 1, lookY: -0.2, happy: lt > first ? 1 : 0, wave: seg(lt, 1.6, 1.9) });
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'pop', { gain: 0.5 }); for (let k = 0; k < 4; k++) cue(st + 1.5 + k * 0.75, 'tock', { gain: 0.3 }); cue(st + lang, 'pop', { gain: 0.5 }); cue(st + first, 'sparkle', { dur: 0.8, gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
