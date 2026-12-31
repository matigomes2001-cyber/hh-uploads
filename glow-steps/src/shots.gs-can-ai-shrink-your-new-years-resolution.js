// CAN AI SHRINK YOUR NEW YEAR'S RESOLUTION? Glow Steps episode: a calendar, three steps that unlock one by one (goal, shrink, backup), a twist, a tiny start.
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle, ell } from './core/lib.js';
import { L, Le, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const NAMES = ['goal', 'shrink', 'backup'];
const chk = (x, y, s = 1) => { ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 30, C.mint); ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore(); };
/** padlock centred at x,y. shut 0..1 (shackle drops), col for body */
function padlock(x, y, s, shut, col = C.violetLight, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.strokeStyle = col; ctx.lineWidth = 16; ctx.lineCap = 'round';
  const up = (1 - shut) * 34; ctx.beginPath(); ctx.moveTo(-34, -20 - up); ctx.lineTo(-34, -52 - up); ctx.arc(0, -52 - up, 34, Math.PI, 0); ctx.lineTo(34, -20 - up * (1 - 0.0)); ctx.stroke();
  rr(-60, -24, 120, 100, 24); ctx.fillStyle = col; ctx.fill(); circle(0, 20, 12, C.deep); rr(-5, 20, 10, 30, 5); ctx.fillStyle = C.deep; ctx.fill(); ctx.restore();
}
/** a calendar page. flip 0..1 turns it over (the face changes at 0.5) */
function cal(x, y, s, top, big, flip = 0, a = 1, rot = 0) {
  const k = Math.abs(Math.cos(flip * Math.PI)); const face = flip > 0.5 ? 1 : 0;
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s * Math.max(0.03, k), s); ctx.globalAlpha *= a;
  K.glass(-230, -250, 460, 500, 48, { blur: 50, dy: 20, top: '#43337A', bot: '#2A1F4D' });
  ctx.save(); rr(-230, -250, 460, 120, 48); ctx.clip(); const g = ctx.createLinearGradient(-230, 0, 230, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fillRect(-230, -250, 460, 120); ctx.restore();
  circle(-110, -250, 14, C.deep); circle(110, -250, 14, C.deep);
  K.text(face ? top[1] : top[0], 0, -188, 60, C.white, { align: 'center' });
  K.text(face ? big[1] : big[0], 0, 10, face ? 230 : 250, C.paper, { align: 'center' });
  ctx.restore();
}
const miniX = [170, 500, 830];
function dots(x, y, t, a = 1) { ctx.save(); ctx.globalAlpha *= a; K.glass(x - 70, y - 40, 140, 80, 40, { blur: 16, dy: 6, top: C.violet, bot: C.violetDark }); for (let i = 0; i < 3; i++) circle(x - 32 + i * 32, y - Math.max(0, Math.sin(t * 8 - i * 0.9)) * 10, 9, C.white); ctx.restore(); }
export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, lt, at, rot, icon, i = 0) => { const q = seg(lt, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(lt * 2 + i) * 0.012, seg(lt, at, at + 0.12), icon); };

  // step machinery on film time
  const PS = [Wd('step', 2) - 0.1, cut(3), cut(4)];
  const UT = [Le(2) - 0.3, Le(3) - 0.3, Le(4) - 0.3];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => { for (let i = 2; i >= 0; i--) if (t >= PS[i]) return t >= UT[i] + 0.5 ? -1 : i; return -1; };
  const started = (t) => PS.filter((p) => t >= p).length;
  function header(t, o = {}) {
    K.bg(t);
    const u = uAt(t), done = o.final ? 3 : u.reduce((a, b) => a + b, 0), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 3, done, o.final ? '3' : started(t) ? String(started(t)) : '?', pulse * 0.9);
    K.text('Shrink the goal', 250, 318, 50, C.paper); K.text('three quick steps', 250, 372, 28, C.dim, { ui: true });
    const cur = curAt(t);
    for (let i = 0; i < 3; i++) {
      const uu = o.final ? 1 : u[i], x = miniX[i], y = 500, w = 270, h = 110, on = uu > 0.5 || cur === i, pop = uu > 0 && uu < 1 ? 1 + 0.08 * Math.sin(Math.PI * eo(uu)) : 1;
      ctx.save(); ctx.translate(x, y); ctx.scale(pop, pop);
      if (uu > 0.5) K.glass(-w / 2, -h / 2, w, h, 32, { blur: 24, dy: 8, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.4) });
      else { rr(-w / 2, -h / 2, w, h, 32); ctx.fillStyle = 'rgba(245,243,255,0.06)'; ctx.fill(); ctx.strokeStyle = cur === i ? K.rgba(C.violetLight, 0.7 + 0.3 * Math.sin(t * 6)) : 'rgba(245,243,255,0.12)'; ctx.lineWidth = cur === i ? 4 : 2; ctx.stroke(); }
      K.text('STEP ' + (i + 1), -w / 2 + 28, -22, 20, on ? C.violetLight : C.dimmer, { ui: true, w: 700 });
      K.text(NAMES[i], -w / 2 + 28, 18, 38, on ? C.paper : C.dimmer);
      if (uu > 0.5) chk(w / 2 - 10, -h / 2 + 8, 0.55 * eob(clamp((uu - 0.5) * 2)));
      else if (cur !== i) padlock(w / 2 - 42, 2, 0.28, 1, C.dimmer);
      ctx.restore();
    }
    UT.forEach((x, i) => K.burst(miniX[i] + 90, 470, seg(t, x - 0.1, x + 0.8), 7, 90, 5 + i * 7));
  }
  const unlockCues = () => UT.forEach((x) => { cue(x, 'pop', { gain: 0.7 }); cue(x + 0.04, 'sparkle', { dur: 0.6, gain: 0.5 }); });
  const PX = 90, PY = 650, PW = 900, PH = 780;   // chat panel

  // ── 1 · HOOK: calendar drops, bounces, fireworks pop on "year" ──
  {
    const st = 0, yr = Wd('year', 0) - st, res = Wd('resolution', 0) - st, d1 = 0.55;
    add({ id: 'S01', at: st, note: 'DEC 31 calendar drops and bounces with shockwave; sparks on "year"; pan-sway camera; headline types in',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 600, eio(p)), y: 940, z: lerp(1.04, 1.1, p), r: Math.sin(lt * 1.3) * 0.02 }; },
      draw(lt, d, t) {
        K.bg(t);
        K.text('Last night of the year', 540, 330, 54, C.paper, { align: 'center', a: eo(seg(lt, 0.6, 1.0)) });
        const a = lt - d1; let y = lerp(-400, 900, eo(seg(lt, 0.1, d1))), sq = 0;
        if (a > 0) { const b = Math.exp(-5 * a) * Math.abs(Math.sin(a * 11)); y = 900 - 90 * b; sq = Math.exp(-9 * a) * 0.1; }
        cal(540, y, 1 + sq * 0.5, ['DECEMBER', 'JANUARY'], ['31', '1'], 0, 1, lerp(-0.12, 0, eo(seg(lt, 0.1, 0.7))));
        if (a > 0 && a < 0.8) { const p = a / 0.8; ctx.save(); ctx.strokeStyle = C.paper; ctx.lineWidth = 10 * (1 - p); ctx.globalAlpha = 0.7 * (1 - p); ctx.beginPath(); ctx.ellipse(540, 1170, lerp(120, 560, eo(p)), lerp(26, 120, eo(p)), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
        K.burst(300, 640, seg(lt, yr, yr + 1.0), 12, 200, 2); K.burst(790, 600, seg(lt, yr + 0.2, yr + 1.2), 12, 200, 9);
        K.pip(860, lerp(1700, 1420, eo(seg(lt, 0.6, 1.2))), 0.8, { t, look: -1, lookY: -0.4, happy: lt > res ? 1 : 0 });
      } });
    cue(0.1, 'whoosh', { gain: 0.5 }); cue(d1, 'thud'); cue(d1 + 0.3, 'thud', { gain: 0.4 }); cue(yr, 'sparkle', { dur: 0.8, gain: 0.6 }); cue(yr + 0.25, 'pop', { gain: 0.5 });
  }

  // ── 2 · resolution note flips in; January grid of days that fade out ──
  {
    const st = Wd('resolution', 0) - 0.55, jan = Wd('january', 0) - st, d = 0;
    add({ id: 'S02', at: st, note: 'note card flips in with "walk more"; 31 day dots fill, then fade one by one on "last past January"; slow push-in with tilt up',
      cam: (lt, dd) => { const p = lt / dd; return { x: 540, y: lerp(1050, 900, eio(p)), z: lerp(0.98, 1.14, eio(p)), r: lerp(0.03, -0.01, p) }; },
      draw(lt, dd, t) {
        K.bg(t);
        K.text('Your resolution', 540, 330, 56, C.paper, { align: 'center' });
        const f = seg(lt, 0.25, 0.8); ctx.save(); ctx.translate(540, 520); ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(f))))), 1); ctx.rotate(lerp(-0.2, -0.03, eo(f)));
        K.note('walk more', 0, 0, 1.4, 0, 1); ctx.restore();
        // January day dots: 7 columns
        const gx = 150, gy = 760, cw = 130, ch = 112;
        for (let i = 0; i < 31; i++) {
          const x = gx + (i % 7) * cw, y = gy + Math.floor(i / 7) * ch, on = eob(seg(lt, 0.7 + i * 0.03, 0.95 + i * 0.03));
          const fade = seg(lt, jan - 0.3 + i * 0.07, jan + 0.35 + i * 0.07), keep = i < 3;
          const alpha = on * (keep ? 1 : 1 - 0.85 * eo(fade));
          if (alpha <= 0) continue;
          circle(x + 15, y, 40 * on, K.rgba(C.violet, 0.9 * alpha)); K.text(String(i + 1), x + 15, y + 2, 32, C.white, { align: 'center', a: alpha });
        }
        K.text('JANUARY', 540, 700, 40, C.violetLight, { align: 'center', ui: true });
        chip_('does it last?', 540, 1490, lt, jan + 0.9, -0.04);
      } });
    cue(st + 0.25, 'whoosh', { gain: 0.5 }); cue(st + 0.6, 'pop', { gain: 0.5 });
    for (let k = 0; k < 8; k++) cue(st + 0.7 + k * 0.1, 'tock', { gain: 0.25 });
    for (let k = 0; k < 4; k++) cue(st + jan + k * 0.3, 'tock', { gain: 0.3 });
  }
  function chip_(txt, x, y, lt, at, rot, icon = '') { const q = seg(lt, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot, seg(lt, at, at + 0.12), icon); }

  // ── 3 · "three steps": three locked cards rise one by one ──
  {
    const st = cut(1), th = Wd('three', 1) - st;
    add({ id: 'S03', at: st, note: 'three big locked step cards rise in turn with chevrons, ring shows 3 segments; tilt-down camera; Pip peeks',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1150, 880, eo(clamp(lt / 1.4))), z: lerp(1.12, 1.0, eo(clamp(lt / 1.4))), r: lerp(-0.025, 0.01, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        K.ring(150, 330, 58, 3, 0, '3', Math.max(0, 1 - Math.abs(lt - th) * 3));
        K.text('Shrink the goal', 250, 318, 50, C.paper); K.text('a trick, in three steps', 250, 372, 28, C.dim, { ui: true });
        for (let i = 0; i < 3; i++) {
          const q = eo(seg(lt, 0.15 + i * 0.28, 0.65 + i * 0.28)), y = 600 + i * 240 + (1 - q) * 700;
          ctx.save(); ctx.globalAlpha *= q; ctx.translate(540, y + 90); ctx.rotate((1 - q) * (i - 1) * 0.15); ctx.translate(-540, -(y + 90));
          K.glass(100, y, 880, 190, 44, { blur: 40, dy: 14 });
          circle(210, y + 95, 52, K.rgba(C.violet, 0.5)); K.text(String(i + 1), 210, y + 98, 60, C.paper, { align: 'center' });
          K.text(NAMES[i], 300, y + 95, 62, C.dimmer);
          padlock(880, y + 100, 0.55, 1, C.dimmer);
          ctx.restore();
          if (q < 1 && q > 0.05) K.chevrons(540, y + 220, t, (1 - q) * 0.7);
        }
        K.pip(880, lerp(1750, 1560, eo(seg(lt, 0.9, 1.4))), 0.72, { t, look: -0.6, happy: 1 });
      } });
    cue(st, 'whoosh', { gain: 0.45 }); for (let i = 0; i < 3; i++) cue(st + 0.2 + i * 0.28, 'slide', { dur: 0.35, gain: 0.5 }); cue(st + th, 'pop', { gain: 0.6 });
  }

  // ── 4 · STEP 1: tell it the goal and the time (chat bubbles type in) ──
  {
    const st = cut(2), g = Wd('goal', 2) - st, tm = Wd('time', 2) - st, dy = Wd('day', 2) - st;
    add({ id: 'S04', at: st, note: 'step 1: chat panel; two user bubbles pop in on "goal" and "time", a reply on "day"; sideways dolly with slow zoom-out',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(570, 500, eio(p)), y: lerp(930, 960, p), z: lerp(1.16, 1.0, eio(p)), r: 0 }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.6 + 0.4 * Math.sin(t * 4), label: 'your chat', labelP: seg(lt, 0, 0.5) });
        if (lt > 0.3 && lt < g - 0.05) dots(850, 800, t, seg(lt, 0.3, 0.5));
        K.msg('Goal: walk more', 940, 800, { side: 'u', s: eob(seg(lt, g - 0.1, g + 0.3)), a: seg(lt, g - 0.1, g) });
        K.msg('I have about ten minutes a day', 940, 930, { side: 'u', s: eob(seg(lt, tm - 0.2, tm + 0.2)), a: seg(lt, tm - 0.2, tm - 0.1) });
        K.msg('Got it. Let\u2019s make a plan.', 140, 1070, { side: 'a', s: eob(seg(lt, dy, dy + 0.35)), a: seg(lt, dy, dy + 0.1) });
        chip_('goal + real time', 540, 1330, lt, tm + 0.3, -0.04, 'clock');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + g, 'pop', { gain: 0.5 }); cue(st + tm - 0.1, 'pop', { gain: 0.5 }); cue(st + dy, 'tock'); cue(st + tm + 0.3, 'pop', { gain: 0.4 });
  }

  // ── 5 · STEP 2: a big goal bar shrinks into a tiny block ──
  {
    const st = cut(3), sh = Wd('shrink', 3) - st, tn = Wd('tiny', 3) - st, fv = Wd('five', 3) - st;
    add({ id: 'S05', at: st, note: 'step 2: wide bar "walk 30 min" squashes down to a tiny "5 min" block on "shrink", note "put on your shoes" on "tiny"; pull-out camera drifting up',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1080, 940, eo(clamp(lt / 2))), z: lerp(1.22, 1.0, eo(clamp(lt / 2.2))), r: lerp(0.02, 0, eo(clamp(lt / 2))) }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.6 + 0.4 * Math.sin(t * 4), label: 'your chat', labelP: seg(lt, 0, 0.4) });
        K.msg('Shrink my goal to five minutes', 940, 790, { side: 'u', s: eob(seg(lt, sh - 0.2, sh + 0.2)), a: seg(lt, sh - 0.2, sh - 0.1) });
        const p = eio(seg(lt, sh + 0.1, sh + 0.7)), w = lerp(760, 190, p), h = lerp(120, 100, p), cy = 1000, enter = eob(seg(lt, 0.2, 0.7));
        const sq = p > 0 && p < 1 ? Math.sin(Math.PI * p) * 0.15 : 0;
        ctx.save(); ctx.translate(540, cy); ctx.scale(enter * (1 - sq * 0.3), enter * (1 + sq));
        const g2 = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g2.addColorStop(0, C.violet); g2.addColorStop(1, p > 0.9 ? C.coral : C.violetDark);
        rr(-w / 2, -h / 2, w, h, 34); ctx.fillStyle = g2; ctx.fill();
        K.text(p < 0.6 ? 'walk 30 min a day' : '5 min', 0, 3, p < 0.6 ? 44 : 38, C.white, { align: 'center' }); ctx.restore();
        K.burst(540, cy, seg(lt, sh + 0.55, sh + 1.4), 10, 150, 21);
        K.note('put on your shoes', 540, 1190, eob(seg(lt, tn, tn + 0.4)), -0.05, seg(lt, tn, tn + 0.1));
        chip_('five minutes', 540, 1350, lt, fv - 0.05, 0.04, 'clock');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + sh - 0.1, 'pop', { gain: 0.5 }); cue(st + sh + 0.1, 'zip', { dur: 0.5 }); cue(st + sh + 0.7, 'thud', { gain: 0.6 }); cue(st + tn, 'pop', { gain: 0.5 }); cue(st + fv, 'pop', { gain: 0.5 });
  }

  // ── 6 · STEP 3: obstacles show up, a plan B note answers them ──
  {
    const st = cut(4), wq = Wd('what', 4) - st, wy = Wd('way', 4) - st, bk = Wd('backup', 4) - st, dys = Wd('days', 4) - st;
    const tags = [['rain', 220, 0], ['tired', 540, 1], ['busy day', 860, 2]];
    add({ id: 'S06', at: st, note: 'step 3: question bubble, three coral obstacle tags drop in, "Plan B" note swings in with lines to each; orbiting camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(p * Math.PI) * 60 - 30, y: lerp(900, 980, eio(p)), z: lerp(1.1, 1.0, eo(p)) + 0.02 * Math.sin(p * 6), r: lerp(-0.03, 0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.6 + 0.4 * Math.sin(t * 4), label: 'your chat', labelP: seg(lt, 0, 0.4) });
        if (lt > 0.3 && lt < wq - 0.05) dots(850, 790, t, seg(lt, 0.3, 0.5));
        K.msg('What could get in my way?', 940, 790, { side: 'u', s: eob(seg(lt, wq - 0.1, wq + 0.25)), a: seg(lt, wq - 0.1, wq) });
        tags.forEach(([s, x, i]) => {
          const q = seg(lt, wy + 0.1 + i * 0.22, wy + 0.5 + i * 0.22), yy = lerp(860, 960, eo(q)) + Math.sin(q * Math.PI * 2) * -10 * (1 - q);
          if (q <= 0) return;
          ctx.save(); ctx.globalAlpha *= clamp(q * 3); ctx.translate(x, yy); ctx.scale(0.95, 0.95);
          ctx.font = '800 40px Sora'; const w = ctx.measureText(s).width + 70; K.glass(-w / 2, -45, w, 90, 40, { blur: 20, dy: 8, edge: K.rgba(C.coral, 0.8) }); K.text(s, 0, 3, 40, C.coralLight, { align: 'center' }); ctx.restore();
          const l = seg(lt, bk + 0.2 + i * 0.12, bk + 0.5 + i * 0.12);
          if (l > 0) { ctx.save(); ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 5; ctx.setLineDash([14, 12]); ctx.beginPath(); ctx.moveTo(x, yy + 48); ctx.lineTo(lerp(x, 540, l), lerp(yy + 48, 1090, l)); ctx.stroke(); ctx.restore(); }
        });
        const sw = eob(seg(lt, bk, bk + 0.5)); ctx.save(); ctx.translate(540, 1170); ctx.rotate(lerp(0.5, -0.04, sw)); ctx.translate(-540, -1170);
        K.note('Plan B: two minutes indoors', 540, 1170, sw * 1.05, 0, seg(lt, bk, bk + 0.1)); ctx.restore();
        chip_('a backup plan', 540, 1350, lt, dys - 0.1, 0.04, 'unlock');
      } });
    cue(st, 'whoosh', { gain: 0.4 }); cue(st + wq, 'pop', { gain: 0.5 }); for (let i = 0; i < 3; i++) cue(st + wy + 0.3 + i * 0.22, 'tock', { gain: 0.5 }); cue(st + bk, 'whoosh', { gain: 0.5 }); cue(st + bk + 0.4, 'pop', { gain: 0.6 }); cue(st + dys, 'pop', { gain: 0.4 });
    unlockCues();
  }

  // ── 7 · TWIST: spotlight, AI can't see your life, you check the plan ──
  {
    const st = cut(5), tw = Wd('twist', 5) - st, kn = Wd('know', 5) - st, ck = Wd('check', 5) - st, kp = Wd('keep', 5) - st;
    add({ id: 'S07', at: st, note: 'spotlight sweeps in on "twist" with big TWIST stamp; eye-off badge on "know"; magnifier scans a plan card on "check"; roll-in camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(540, 560, p), y: lerp(980, 900, eio(p)), z: lerp(1.0, 1.12, eio(p)), r: lerp(0.06, 0, eo(clamp(lt / 1.2))) }; },
      draw(lt, d, t) {
        K.bg(t);
        const sp = eo(seg(lt, tw - 0.2, tw + 0.2)) * (1 - 0.6 * eo(seg(lt, tw + 1.2, tw + 2)));
        K.spot(lerp(200, 540, eio(seg(lt, tw - 0.3, tw + 0.5))), sp * 0.8);
        K.stamp('TWIST', 540, 480, 230, { rot: -0.05, sc: lerp(1.8, 1, eo(seg(lt, tw - 0.2, tw + 0.3))), a: seg(lt, tw - 0.2, tw + 0.1) });
        // the plan card
        const q = eob(seg(lt, 0.1, 0.6)); ctx.save(); ctx.translate(540, 940); ctx.scale(q, q); ctx.translate(-540, -940);
        K.glass(140, 660, 800, 560, 44, { blur: 50, dy: 20 });
        K.text('Your plan', 200, 730, 48, C.paper);
        for (let i = 0; i < 4; i++) { rr(200, 800 + i * 90, 560 - (i % 2) * 120, 28, 14); ctx.fillStyle = 'rgba(245,243,255,0.2)'; ctx.fill(); circle(870 - 0, 814 + i * 90, 0.01, C.mint); }
        ctx.restore();
        K.eyeOff(840, lerp(560, 640, eo(seg(lt, kn - 0.1, kn + 0.4))), eob(seg(lt, kn - 0.1, kn + 0.4)) * 1.5, seg(lt, kn - 0.1, kn));
        chip_('AI can\u2019t see your life', 540, 1330, lt, kn + 0.25, -0.04, 'eye');
        const mp = eio(seg(lt, ck - 0.2, ck + 1.4)); if (mp > 0 && mp < 1.0 || lt > ck) K.magnifier(lerp(260, 760, mp), 800 + Math.sin(mp * Math.PI * 3) * 120 + 140, eob(seg(lt, ck - 0.2, ck + 0.2)) * seg(lt, ck - 0.2, ck), 1);
      } });
    cue(st + tw - 0.2, 'whoosh'); cue(st + tw, 'thud', { gain: 0.6 }); cue(st + kn, 'pop', { gain: 0.5 }); cue(st + kn + 0.25, 'pop', { gain: 0.4 }); cue(st + ck, 'slide', { dur: 0.5 }); cue(st + ck + 0.9, 'tock', { gain: 0.4 });
  }

  // ── 8 · keep private details out: padlock slams on a blurred bank card ──
  {
    const st = Wd('keep', 5) - 0.25, bn = Wd('bank', 5) - st, ot = Wd('out', 5) - st;
    add({ id: 'S08', at: st, note: 'blurred bank-number card; padlock drops and slams shut on "bank" with a shake; coral X, chip "keep it private"; shake-and-settle camera',
      cam: (lt, d) => { const a = lt - (bn + 0.35); return { x: 540, y: lerp(1020, 940, eo(clamp(lt / 1.5))), z: lerp(1.2, 1.02, eo(clamp(lt / 1.6))), r: 0, dy: a > 0 ? Math.exp(-7 * a) * Math.sin(a * 48) * 16 : 0 }; },
      draw(lt, d, t) {
        K.bg(t);
        const q = eob(seg(lt, 0.05, 0.5)); ctx.save(); ctx.translate(540, 820); ctx.scale(q, q); ctx.rotate(-0.04);
        K.glass(-380, -200, 760, 400, 48, { blur: 50, dy: 20 });
        K.text('BANK CARD', -320, -130, 34, C.violetLight, { ui: true, w: 700 });
        for (let i = 0; i < 4; i++) { rr(-320 + i * 160, -30, 130, 56, 18); ctx.fillStyle = 'rgba(245,243,255,0.28)'; ctx.fill(); }
        rr(-320, 90, 300, 30, 15); ctx.fillStyle = 'rgba(245,243,255,0.16)'; ctx.fill(); ctx.restore();
        const fall = eo(seg(lt, bn - 0.35, bn + 0.35)), shut = eo(seg(lt, bn + 0.2, bn + 0.4));
        padlock(540, lerp(300, 820, fall), 1.5, shut, C.coral, seg(lt, bn - 0.4, bn - 0.2));
        K.text('Keep this out of the chat', 540, 420, 48, C.paper, { align: 'center', a: eo(seg(lt, 0.15, 0.55)) });
        K.burst(540, 820, seg(lt, bn + 0.35, bn + 1.2), 10, 220, 31);
        chip_('keep it private', 540, 1330, lt, bn + 0.7, 0.04, 'eye');
      } });
    cue(st + bn - 0.3, 'zip', { dur: 0.35 }); cue(st + bn + 0.35, 'thud'); cue(st + bn + 0.4, 'thud', { gain: 0.4 }); cue(st + bn + 0.7, 'pop', { gain: 0.5 });
  }

  // ── 9 · payoff: all three steps mint, confetti on "tiny", the calendar flips back ──
  {
    const st = cut(6), jn = Wd('january', 6) - st, sr = Wd('start', 6) - st, ty = Wd('tiny', 6) - st;
    add({ id: 'S09', at: st, note: 'all three steps unlocked, ring 3/3; January page flips to day one; chip "start tiny"; confetti and spotlight on "tiny"; slow push upward',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(920, 840, eio(p)), z: lerp(1.0, 1.12, eio(p)), r: 0 }; },
      draw(lt, d, t) {
        header(t, { final: true });
        const f = eio(seg(lt, jn - 0.1, jn + 0.6)), enter = eob(seg(lt, 0.15, 0.65));
        cal(540, 1000 + Math.sin(t * 2.4) * 10, 0.9 * enter, ['DECEMBER', 'JANUARY'], ['31', '1'], f, enter, Math.sin(t * 1.7) * 0.03);
        if (lt > ty - 0.3) K.spot(540, eo(seg(lt, ty - 0.3, ty)) * (1 - 0.7 * eo(seg(lt, ty + 1.4, ty + 2))));
        chip_('start tiny', 540, 1400, lt, sr, -0.03, 'up');
        K.confetti(lt - ty, 56);
        K.pip(190, 1500, 0.7, { t, look: 1, happy: 1, wave: seg(lt, ty, ty + 0.3) });
      } });
    cue(st + jn, 'whoosh', { gain: 0.4 }); cue(st + jn + 0.3, 'pop', { gain: 0.5 }); cue(st + sr, 'pop', { gain: 0.6 }); cue(st + ty, 'thud'); cue(st + ty + 0.1, 'sparkle', { dur: 0.9 });
  }
  return { shots: S, cues: CUES };
}
