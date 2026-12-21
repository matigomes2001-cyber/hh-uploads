// CAN AI NARRATE YOUR BOOK ON AUDIBLE? Glow Steps side-hustle-style episode: four steps that unlock one by one (own it, invite, voice, edit).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Le, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'own it'; K.PILLS[1] = 'invite'; K.PILLS[2] = 'voice'; K.PILLS[3] = 'edit it';

function gradTitle(str, y, size, s, a = 1) {
  ctx.save(); ctx.translate(540, y); ctx.scale(s, s); ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width;
  const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text(str, 0, 0, size, g, { align: 'center', a }); ctx.restore();
}
function tag(str, x, y, size, s = 1, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a; ctx.font = `800 ${size}px Sora`;
  const w = ctx.measureText(str).width + size * 1.5, h = size * 2; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral);
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(-w / 2, -h / 2, w, h, h * 0.35); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  K.text(str, 0, 4, size, C.white, { align: 'center' }); ctx.restore();
}
function slam(str, x, y, size, p, rot = -0.12, col = C.coral) {
  if (p <= 0) return; const k = lerp(2.6, 1, eo(clamp(p * 1.6)));
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 4);
  ctx.font = `800 ${size}px Sora`; const w = ctx.measureText(str).width + 70, h = size * 1.7;
  ctx.shadowColor = K.rgba(col, 0.7); ctx.shadowBlur = 30; rr(-w / 2, -h / 2, w, h, 20); ctx.fillStyle = 'rgba(21,18,46,0.85)'; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-w / 2, -h / 2, w, h, 20); ctx.strokeStyle = col; ctx.lineWidth = 10; ctx.stroke(); K.text(str, 0, 4, size, col, { align: 'center' }); ctx.restore();
}
/** a book cover. centre x,y; s scale; label text on the cover */
function book(x, y, s = 1, rot = 0, a = 1, title = 'My Book') {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  ctx.shadowColor = 'rgba(8,5,30,0.65)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 20;
  const g = ctx.createLinearGradient(-130, -190, 130, 190); g.addColorStop(0, C.violet); g.addColorStop(1, C.violetDark);
  rr(-130, -190, 260, 380, 22); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent';
  rr(-130, -190, 36, 380, 18); ctx.fillStyle = 'rgba(14,11,34,0.35)'; ctx.fill();
  rr(-110, -150, 200, 14, 7); ctx.fillStyle = 'rgba(245,243,255,0.5)'; ctx.fill();
  K.text(title, -84, -70, 36, C.white);
  rr(-66, -20, 120, 10, 5); ctx.fillStyle = 'rgba(245,243,255,0.35)'; ctx.fill();
  circle(10, 90, 52, C.coral); circle(10, 90, 30, 'rgba(255,255,255,0.25)');
  rr(60, 168, 54, 22, 6); ctx.fillStyle = C.coral; ctx.fill();
  ctx.restore();
}
/** equalizer bars; p 0..1 how many are in, act = activity */
function bars(x, y, w, h, t, n = 11, a = 1, col = C.violetLight, act = 1) {
  ctx.save(); ctx.globalAlpha *= a; const gap = w / n;
  for (let i = 0; i < n; i++) { const hh = (0.25 + 0.75 * Math.abs(Math.sin(t * 5 + i * 1.3) * Math.cos(t * 2.1 + i * 0.7))) * h * act + 8; rr(x + i * gap, y - hh / 2, gap * 0.56, hh, gap * 0.28); ctx.fillStyle = col; ctx.fill(); }
  ctx.restore();
}
/** sound arcs radiating from a point */
function arcs(x, y, t, a = 1, dir = 1) {
  for (let k = 0; k < 3; k++) { const p = ((t * 0.9 + k / 3) % 1); ctx.save(); ctx.globalAlpha = a * (1 - p) * 0.8; ctx.strokeStyle = k % 2 ? C.coral : C.violetLight; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); const r = lerp(60, 230, p); ctx.arc(x, y, r, dir > 0 ? -0.8 : Math.PI - 0.8, dir > 0 ? 0.8 : Math.PI + 0.8); ctx.stroke(); ctx.restore(); }
}
function mic(x, y, s, a = 1) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.globalAlpha *= a;
  circle(0, 0, 110, K.rgba(C.deep, 0.7)); rr(-30, -70, 60, 100, 30); ctx.fillStyle = C.paper; ctx.fill();
  ctx.strokeStyle = C.paper; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.beginPath(); ctx.arc(0, -4, 52, 0.15 * Math.PI, 0.85 * Math.PI); ctx.stroke();
  ctx.beginPath(); ctx.moveTo(0, 48); ctx.lineTo(0, 84); ctx.moveTo(-30, 84); ctx.lineTo(30, 84); ctx.stroke(); ctx.restore();
}
function cross(x, y, r, p) {
  if (p <= 0) return; ctx.save(); ctx.translate(x, y); const k = lerp(2.2, 1, eo(p)); ctx.scale(k, k); ctx.globalAlpha *= clamp(p * 3); circle(0, 0, r, C.coral);
  ctx.strokeStyle = C.white; ctx.lineWidth = r * 0.26; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-r * 0.4, -r * 0.4); ctx.lineTo(r * 0.4, r * 0.4); ctx.moveTo(r * 0.4, -r * 0.4); ctx.lineTo(-r * 0.4, r * 0.4); ctx.stroke(); ctx.restore();
}
function envelope(x, y, s, open, a = 1, rot = 0) {
  ctx.save(); ctx.translate(x, y); ctx.rotate(rot); ctx.scale(s, s); ctx.globalAlpha *= a;
  const w = 560, h = 360;
  ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 40; ctx.shadowOffsetY = 18; rr(-w / 2, -h / 2, w, h, 30); ctx.fillStyle = C.plum2; ctx.fill(); ctx.shadowColor = 'transparent';
  const flap = () => { ctx.save(); ctx.translate(0, -h / 2 + 4); ctx.scale(1, Math.cos(open * Math.PI)); ctx.beginPath(); ctx.moveTo(-w / 2 + 10, 0); ctx.lineTo(0, 190); ctx.lineTo(w / 2 - 10, 0); ctx.closePath(); ctx.fillStyle = open > 0.5 ? '#3A2D6A' : '#5A48A0'; ctx.fill(); ctx.restore(); };
  const ly = lerp(0, -230, eo(clamp(open * 1.4 - 0.4)));
  if (open > 0.5) flap();
  if (open > 0.3) { ctx.save(); ctx.translate(0, ly); rr(-230, -140, 460, 300, 20); ctx.fillStyle = C.paper; ctx.fill();
    K.text('You are invited', 0, -60, 40, C.ink, { align: 'center' });
    rr(-170, -10, 340, 14, 7); ctx.fillStyle = '#C7BEEA'; ctx.fill(); rr(-170, 30, 260, 14, 7); ctx.fill(); ctx.restore(); }
  ctx.beginPath(); ctx.moveTo(-w / 2, -h / 2 + 70); ctx.lineTo(0, 40); ctx.lineTo(w / 2, -h / 2 + 70); ctx.lineTo(w / 2, h / 2 - 28); ctx.quadraticCurveTo(w / 2, h / 2, w / 2 - 28, h / 2); ctx.lineTo(-w / 2 + 28, h / 2); ctx.quadraticCurveTo(-w / 2, h / 2, -w / 2, h / 2 - 28); ctx.closePath();
  const g = ctx.createLinearGradient(0, -40, 0, h / 2); g.addColorStop(0, '#4A3A86'); g.addColorStop(1, '#2E2358'); ctx.fillStyle = g; ctx.fill();
  if (open <= 0.5) flap();
  ctx.restore();
}

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  const W0 = { audible: Wd('audible', 0), without: Wd('without', 0), mic: Wd('microphone', 0) };
  const W1 = { beta: Wd('beta', 1), virtual: Wd('virtual', 1), four: Wd('four', 1), steps: Wd('steps', 1) };
  const W2 = { step: Wd('step', 2), ebook: Wd('ebook', 2), k: Wd('k', 2), audio: Wd('audio', 2), rights: Wd('rights', 2) };
  const W3 = { invite: Wd('invite', 3), only: Wd('only', 3), u: Wd('u', 3), store: Wd('store', 3) };
  const W4 = { pick: Wd('pick', 4), voice: Wd('voice', 4), eighty: Wd('eighty', 4), even: Wd('even', 4), chapter: Wd('chapter', 4), chapter2: Wd('chapter.', 4) };
  const W5 = { listen: Wd('listen', 5), edit: Wd('edit', 5), before: Wd('before', 5), live: Wd('live', 5) };
  const W6 = { tell: Wd('tell', 6), clearly: Wd('clearly', 6), labeled: Wd('labeled', 6) };
  const W7 = { yet: Wd('yet', 7), join: Wd('join', 7), interest: Wd('interest', 7), list: Wd('list', 7), watch: Wd('watch', 7), email: Wd('email', 7) };
  const W8 = { could: Wd('could', 8), book: Wd('book', 8), speak: Wd('speak', 8), mic: Wd('microphone', 8) };

  const UT = [W2.rights + 0.25, W3.store + 0.25, Le(4) - 0.45, W5.live + 0.05];
  const PS = [cut(2), cut(3), cut(4), cut(5)];
  const PE = [W1.four - 1.5, W1.four - 1.0, W1.four - 0.5, W1.four];
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.4));
  const curAt = (t) => (t < PS[0] || t >= cut(6) ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < PS[3] ? 2 : 3);
  const pillPose = (i, t) => {
    const p = seg(t, PE[i], PE[i] + 0.55); if (t < PE[i]) return { a: 0 };
    if (i === 0) return { sx: Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(p))))), rot: (1 - eo(p)) * -0.2 };
    if (i === 1) { const a = t - PE[1]; return { dy: a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -26 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)) }; }
    if (i === 2) { const k = lerp(2.0, 1, eo(p)); return { sx: k, sy: k, a: clamp(0.4 + p * 2) }; }
    return { dy: lerp(240, 0, eo(p)), rot: Math.sin(p * 10) * 0.07 * (1 - p), a: clamp(0.3 + p * 3) };
  };
  const header = (t) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, done, String(Math.round(done) || 0), pulse * 0.9);
    K.text('AI audiobooks', 250, 318, 50, C.paper); K.text('four steps, one beta', 250, 372, 26, C.dim, { ui: true });
    for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PE[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, TAU); ctx.stroke(); ctx.restore(); }
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x, x + 0.8), 7, 90, 5 + i * 7));
  };
  const unlockCue = (x) => { cue(x, 'pop', { gain: 0.8 }); cue(x + 0.02, 'sparkle', { dur: 0.7, gain: 0.65 }); };

  // ── 1 · HOOK: headline, a book drops in, sound arcs, the mic gets crossed out ──
  add({ id: 'S01', at: 0, note: 'headline; book drops in; sound arcs from it on "audible"; mic appears and is crossed on "microphone"; drifting roll',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(505, 575, p), y: 950, z: lerp(1.0, 1.07, eio(p)), r: lerp(-0.014, 0.012, p) }; },
    draw(lt, d, t) {
      K.bg(t);
      const l1 = eob(seg(lt, 0.0, 0.4)), l2 = eob(seg(lt, 0.2, 0.62));
      ctx.save(); ctx.translate(540, 350); ctx.scale(l1, l1); K.text('Can AI narrate', 0, 0, 92, C.paper, { align: 'center' }); ctx.restore();
      gradTitle('your book?', 470, 128, l2);
      const bp = seg(t, 0.9, 1.5), by = lerp(500, 920, eob(bp)) + Math.sin(t * 2) * 6;
      book(430, by, 1.0, lerp(-0.4, -0.05, eo(bp)), clamp(bp * 3), 'My Book');
      const ap = seg(t, W0.audible - 0.2, W0.audible + 0.3);
      arcs(560, 880, t, ap); bars(640, 880, 230, 150, t, 8, ap, C.violetLight, ap);
      const mp = eob(seg(t, W0.without - 0.2, W0.without + 0.3));
      if (mp > 0) mic(540, 1330, mp * 1.2, clamp(mp * 2));
      cross(640, 1260, 70, seg(t, W0.mic - 0.35, W0.mic - 0.05));
      K.pip(880, lerp(1700, 1480, eo(seg(lt, 0.5, 1.1))), 0.62, { t, look: -1, lookY: -0.5 });
    } });
  cue(0.05, 'pop', { gain: 0.5 }); cue(0.95, 'thud', { gain: 0.45 }); cue(W0.audible, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(W0.without - 0.1, 'pop', { gain: 0.45 }); cue(W0.mic - 0.3, 'thud', { gain: 0.7 });

  // ── 2 · the beta + four steps fly in ──
  add({ id: 'S02', at: cut(1), note: 'beta card with equalizer; pills fly in (flip, drop, scale, rise); giant 4 stamps; camera tilts down',
    cam: (lt, d) => { const e = eo(clamp(lt / 1.2)); return { x: 540, y: lerp(1120, 960, e), z: lerp(1.18, 1.0, e), r: lerp(0.03, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const p = seg(t, W1.four - 0.1, W1.four + 0.4);
      K.stamp('4', 540, 1060, 820, { rot: lerp(-0.4, -0.06, eo(p)), sc: lerp(0.4, 1, eob(p)), a: clamp(p * 3) });
      const tp = eob(seg(lt, 0.15, 0.6));
      if (tp > 0) K.tile('Virtual voice', 540, 960, tp, { w: 800, by: 'Amazon KDP audiobook beta', a: clamp(tp * 3) });
      const bk = eob(seg(lt, 0.1, 0.6)); if (bk > 0) { book(430, 740 + Math.sin(t * 2) * 6, 0.62 * bk, lerp(-0.3, -0.04, eo(seg(lt, 0.1, 0.6))), clamp(bk * 3), 'My Book'); arcs(520, 720, t, bk); }
      const ep = seg(t, W1.virtual - 0.1, W1.virtual + 0.4);
      bars(300, 1150, 480, 150, t, 14, ep, C.violetLight, ep);
      chip('a beta', 540, 1400, t, W1.beta + 0.05, -0.04, 'unlock');
      K.pip(840, lerp(1720, 1350, eo(seg(lt, 0.2, 0.8))), 0.6, { t, look: -1, lookY: -0.2, happy: p > 0 ? 1 : 0, wave: seg(lt, 1.0, 1.2) });
    } });
  cue(cut(1), 'whoosh', { gain: 0.4 }); cue(cut(1) + 0.2, 'pop', { gain: 0.45 }); cue(W1.beta + 0.05, 'pop', { gain: 0.5 }); PE.forEach((x, i) => cue(x + 0.05, ['slide', 'thud', 'zip', 'whoosh'][i], { gain: 0.45, dur: 0.35 }));

  // ── 3 · step one: your ebook + audio rights ──
  add({ id: 'S03', at: cut(2), note: 'book drops in; ebook tile slides in from the left; rights tile flips in; chip; panning camera; pill 0 unlocks',
    cam: (lt, d) => { const p = lt / d; return { x: lerp(640, 440, eio(p)), y: 990, z: lerp(1.0, 1.08, eio(p)), r: Math.sin(lt * 1.2) * 0.02 }; },
    draw(lt, d, t) {
      header(t);
      const bp = seg(t, cut(2) + 0.15, cut(2) + 0.65);
      if (bp > 0) { book(540, lerp(560, 850, eob(bp)), 0.82, lerp(0.35, -0.04, eo(bp)), clamp(bp * 3), 'My Book'); }
      const ep = eo(seg(t, W2.ebook, W2.ebook + 0.35)); if (ep > 0) K.tile('Your ebook', 540 - (1 - ep) * 900, 1130, 1, { w: 780, by: 'already on KDP', a: clamp(ep * 3) });
      const rp = seg(t, W2.audio - 0.15, W2.audio + 0.3); if (rp > 0) { ctx.save(); ctx.translate(540, 1290); ctx.scale(Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, TAU, eo(rp))))), 1); ctx.translate(-540, -1290); K.tile('Audio rights', 540, 1290, 1, { w: 780, by: 'you must hold them', a: 1 }); ctx.restore(); }
      chip('rights required', 540, 1460, t, W2.rights - 0.1, -0.04, 'unlock');
      K.pip(890, 660, 0.46, { t, look: -0.6, lookY: 0.5, happy: t > W2.rights ? 1 : 0 });
    } });
  cue(cut(2), 'whoosh', { gain: 0.4 }); cue(W2.ebook, 'thud', { gain: 0.5 }); cue(W2.ebook + 0.05, 'slide', { dur: 0.3 }); cue(W2.audio, 'zip', { dur: 0.3, gain: 0.5 }); cue(W2.rights - 0.1, 'pop', { gain: 0.5 }); unlockCue(UT[0]);

  // ── 4 · step two: the invitation ──
  add({ id: 'S04', at: cut(3), note: 'envelope rises, flap opens on "invite", letter slides out; INVITE ONLY slams on "only"; US chip; push-in with roll',
    cam: (lt, d, t) => { const a = t - W3.only; return { x: 540, y: lerp(1100, 960, eio(lt / d)), z: lerp(1.12, 1.0, eo(clamp(lt / 1.4))), r: lerp(0.03, -0.015, eio(lt / d)), dx: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 55) * 10 : 0, dy: a > 0 ? Math.exp(-8 * a) * Math.cos(a * 47) * 10 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const ep = eo(seg(lt, 0.0, 0.5)), open = eio(seg(t, W3.invite - 0.1, W3.invite + 0.5));
      envelope(540, lerp(1500, 1020, ep) + Math.sin(t * 2.2) * 6, 0.95, open, clamp(ep * 3), lerp(0.2, -0.03, ep));
      slam('INVITE ONLY', 540, 1020, 78, seg(t, W3.only - 0.05, W3.only + 0.3), -0.1);
      K.burst(540, 1020, seg(t, W3.only, W3.only + 0.8), 10, 330, 2);
      chip('US store only', 540, 1400, t, W3.u - 0.1, 0.04, 'up');
      K.pip(880, 640, 0.46, { t, look: -0.7, lookY: 0.5, happy: t > W3.only ? 1 : 0 });
    } });
  cue(cut(3), 'whoosh', { gain: 0.35 }); cue(W3.invite, 'pop', { gain: 0.5 }); cue(W3.invite + 0.15, 'slide', { dur: 0.35 }); cue(W3.only, 'thud', { gain: 0.8 }); cue(W3.u - 0.1, 'pop', { gain: 0.5 }); unlockCue(UT[1]);

  // ── 5 · step three: pick a voice, change per chapter ──
  const VOICES = [['Warm', 330, 790, 0.9], ['Calm', 750, 790, 1.7], ['Bright', 330, 1000, 2.6], ['Deep', 750, 1000, 3.3]];
  const CH = [['Chapter 1', 1215, C.violet], ['Chapter 2', 1315, C.coral], ['Chapter 3', 1415, C.violetLight]];
  add({ id: 'S05', at: cut(4), note: 'voice cards drop in a 2x2 grid; one selected with ring on "voice"; 80+ stamp; chapter bars fill in different colours on "chapter"; dolly',
    cam: (lt, d) => { const p = eio(lt / d); return { x: lerp(470, 600, p), y: lerp(820, 1080, p), z: lerp(1.1, 1.0, p), r: lerp(-0.02, 0.02, p) }; },
    draw(lt, d, t) {
      header(t);
      K.stamp('80+', 540, 1040, 560, { rot: -0.05, a: seg(t, W4.eighty - 0.3, W4.eighty) * 0.9 });
      VOICES.forEach(([n, x, y, dl], i) => {
        const p = seg(t, W4.pick + i * 0.14 - 0.1, W4.pick + i * 0.14 + 0.35); if (p <= 0) return;
        const sel = i === 1 ? seg(t, W4.voice, W4.voice + 0.3) : 0;
        ctx.save(); ctx.translate(x, y + (1 - eob(p)) * -300 + Math.sin(t * 2 + i) * 4); ctx.scale(0.55 + 0.45 * eob(p) + sel * 0.05, 0.55 + 0.45 * eob(p) + sel * 0.05); ctx.globalAlpha *= clamp(p * 3);
        K.glass(-190, -85, 380, 170, 40, { blur: 30, dy: 10, edge: sel ? K.rgba(C.coral, 0.9) : undefined });
        K.text(n, -150, -35, 38, C.paper); bars(-150, 30, 300, 50, t + i, 12, 1, i === 1 ? C.coral : C.violetLight, 0.6 + 0.4 * (i === 1 ? sel : 0));
        ctx.restore();
      });
      chip('80+ voices', 540, 1130 - 0, t, W4.eighty - 0.05, -0.05, 'up');
      CH.forEach(([n, y, col], i) => {
        const at = W4.chapter + i * 0.38 - 0.3, p = seg(t, at, at + 0.4); if (p <= 0) return;
        ctx.save(); ctx.translate(540, y); ctx.globalAlpha *= clamp(p * 3);
        K.glass(-390, -42, 780, 84, 42, { blur: 20, dy: 6 });
        K.text(n, -350, 2, 30, C.paper);
        rr(-110, -16, 460 * eo(p), 32, 16); ctx.fillStyle = col; ctx.fill(); ctx.restore();
      });
      K.text('a different voice for each', 540, 1500, 32, C.dim, { ui: true, align: 'center', a: seg(t, W4.chapter - 0.2, W4.chapter + 0.2) });
    } });
  cue(cut(4), 'whoosh', { gain: 0.35 }); VOICES.forEach((v, i) => cue(W4.pick + i * 0.14, 'pop', { gain: 0.35 })); cue(W4.voice, 'tock', { gain: 0.6 }); cue(W4.eighty, 'pop', { gain: 0.5 }); [0, 1, 2].forEach((i) => cue(W4.chapter - 0.3 + i * 0.38, 'tock', { gain: 0.4 })); unlockCue(UT[2]);

  // ── 6 · step four: listen, edit, go live ──
  add({ id: 'S06', at: cut(5), note: 'waveform editor; playhead sweeps on "listen"; coral flagged word turns violet on "edit"; LIVE tag drops on "live"; slow orbit; pill 3 unlocks',
    cam: (lt, d) => { const p = lt / d; return { x: 540 + Math.sin(lt * 1.1) * 70, y: lerp(1060, 970, eio(p)), z: lerp(1.0, 1.13, eio(p)), r: Math.sin(lt * 0.9) * 0.025 }; },
    draw(lt, d, t) {
      header(t);
      const ip = eob(seg(lt, 0.0, 0.5));
      ctx.save(); ctx.translate(540, 1000); ctx.scale(ip, ip);
      K.glass(-420, -230, 840, 460, 50, { blur: 50 });
      K.text('Narration preview', -380, -185, 34, C.paper);
      const fixed = seg(t, W5.edit, W5.edit + 0.4);
      const sweepP = seg(t, W5.listen - 0.1, W5.edit - 0.1);
      for (let i = 0; i < 40; i++) {
        const x = -380 + i * 19, hh = 20 + 90 * Math.abs(Math.sin(i * 0.7) * Math.cos(i * 0.31 + 1));
        const flag = i >= 22 && i < 28; const played = (i / 40) < sweepP || t > W5.edit;
        rr(x, -hh / 2 + 40, 11, hh, 5); ctx.fillStyle = flag ? (fixed > 0.5 ? C.violet : C.coral) : played ? C.violetLight : 'rgba(245,243,255,0.25)'; ctx.fill();
      }
      if (sweepP > 0 && sweepP < 1) { const x = -380 + sweepP * 40 * 19; rr(x - 3, -130, 6, 340, 3); ctx.fillStyle = C.paper; ctx.fill(); circle(x, -130, 12, C.paper); }
      ctx.restore();
      if (t < W5.edit - 0.05) chip('a word is off?', 540, 1330, t, W5.listen + 0.3, 0.04, 'eye');
      chip('edit it', 540, 1330, t, W5.edit + 0.05, -0.04, 'pen');
      tag('LIVE', 540, lerp(1480, 1500, eob(seg(t, W5.live - 0.05, W5.live + 0.3))), 60, eob(seg(t, W5.live - 0.05, W5.live + 0.35)), clamp(seg(t, W5.live - 0.05, W5.live + 0.15) * 3), -0.03);
      K.burst(540, 1500, seg(t, W5.live, W5.live + 0.8), 10, 260, 3);
      K.pip(880, 650, 0.46, { t, look: -0.7, lookY: 0.5, happy: t > W5.live ? 1 : 0 });
    } });
  cue(cut(5), 'whoosh', { gain: 0.35 }); cue(W5.listen, 'slide', { dur: 0.6, gain: 0.5 }); cue(W5.edit, 'tock', { gain: 0.6 }); cue(W5.edit + 0.05, 'pop', { gain: 0.45 }); cue(W5.live, 'thud', { gain: 0.6 }); unlockCue(UT[3]);

  // ── 7 · labeled ──
  add({ id: 'S07', at: cut(6), note: 'cover card swings in; label tag slams; magnifier sweeps on "clearly"; fast push-in with a roll snap',
    cam: (lt, d, t) => { const a = t - W6.labeled; return { x: 540, y: 1000, z: lerp(1.0, 1.16, eio(lt / d)), r: a > 0 ? 0.03 * Math.exp(-6 * a) * Math.cos(a * 18) : -0.02, dx: a > 0 ? Math.exp(-9 * a) * Math.sin(a * 60) * 8 : 0 }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.05, 0.5));
      ctx.save(); ctx.translate(540, 980); ctx.rotate(lerp(0.3, -0.03, eo(seg(lt, 0.05, 0.6)))); ctx.scale(q, q);
      K.glass(-400, -250, 800, 500, 50, { blur: 50 });
      book(-190, 0, 0.78, 0, 1, 'My Book');
      K.text('Audiobook', 10, -110, 48, C.paper); K.text('read by a computer', 10, -50, 32, C.dim, { ui: true });
      bars(10, 40, 280, 90, t, 9, 1, C.violetLight, 1);
      ctx.restore();
      const tp = seg(t, W6.clearly + 0.1, W6.clearly + 0.45);
      tag('computer voice', 540, 1330, 56, eob(tp), clamp(tp * 3), -0.04);
      const mp = eob(seg(t, W6.tell - 0.2, W6.tell + 0.2)) * (1 - eo(seg(t, W6.clearly + 0.5, W6.clearly + 0.8)));
      const sx = lerp(300, 760, eio(seg(t, W6.tell, W6.clearly + 0.5)));
      if (mp > 0) K.magnifier(sx, lerp(900, 800, eio(seg(t, W6.tell, W6.clearly + 0.5))), mp);
      chip('clearly labeled', 540, 1470, t, W6.labeled - 0.15, 0.04, 'eye');
    } });
  cue(cut(6), 'whoosh', { gain: 0.35 }); cue(W6.tell, 'slide', { dur: 0.35 }); cue(W6.clearly + 0.1, 'thud', { gain: 0.6 }); cue(W6.labeled - 0.1, 'pop', { gain: 0.5 });

  // ── 8 · the interest list ──
  add({ id: 'S08', at: cut(7), note: 'form card rises; email typed on "interest"; button taps on "list"; envelope flies in on "email"; dolly down-right',
    cam: (lt, d) => { const p = eio(lt / d); return { x: lerp(470, 610, p), y: lerp(820, 1050, p), z: lerp(1.12, 1.0, p), r: lerp(-0.02, 0.02, p) }; },
    draw(lt, d, t) {
      header(t);
      const fp = eo(seg(lt, 0.0, 0.5));
      ctx.save(); ctx.translate(540, lerp(1500, 960, fp)); ctx.rotate(lerp(0.15, -0.02, fp));
      K.glass(-400, -250, 800, 500, 50, { blur: 50 });
      K.text('Beta interest list', 0, -170, 44, C.paper, { align: 'center' });
      rr(-330, -90, 660, 100, 30); ctx.fillStyle = K.rgba(C.deep, 0.85); ctx.fill();
      const typed = 'you@email.com', n = Math.ceil(typed.length * seg(t, W7.interest, W7.list - 0.1));
      K.text(typed.slice(0, n) || 'your email', -290, -40, 38, n ? C.paper : C.dimmer, { ui: true });
      const press = 1 - 0.06 * Math.sin(Math.PI * seg(t, W7.list, W7.list + 0.25));
      ctx.save(); ctx.translate(0, 120); ctx.scale(press, press); const g = ctx.createLinearGradient(-200, 0, 200, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); rr(-200, -50, 400, 100, 36); ctx.fillStyle = g; ctx.fill(); K.text('Join', 0, 4, 48, C.white, { align: 'center' }); ctx.restore();
      ctx.restore();
      if (t > W7.list) K.ripple(560, 960 + 120 + 10, t - W7.list, seg(t, W7.list, W7.list + 0.2));
      const ep = seg(t, W7.watch, W7.email + 0.1);
      if (ep > 0 && ep < 1.0) { const x = lerp(1200, 540, eo(ep)), y = lerp(560, 1330, eo(ep)); envelope(x, y, 0.32, 0, 1, (1 - ep) * 0.6); }
      chip('watch your email', 540, 1440, t, W7.watch - 0.05, -0.04, 'eye');
      K.pip(880, 660, 0.46, { t, look: -0.6, lookY: 0.5, happy: t > W7.list ? 1 : 0 });
    } });
  cue(cut(7), 'whoosh', { gain: 0.35 }); cue(W7.yet, 'pop', { gain: 0.4 }); for (let k = 0; k < 6; k++) cue(W7.interest + k * 0.1, 'tock', { gain: 0.25 }); cue(W7.list, 'pop', { gain: 0.55 }); cue(W7.watch, 'zip', { dur: 0.35, gain: 0.45 }); cue(W7.email, 'sparkle', { dur: 0.5, gain: 0.5 });

  // ── 9 · the loop: the question returns ──
  add({ id: 'S09', at: cut(8), note: 'question pops (loops to the hook), book with sound arcs; confetti; mic fades; Pip waves; pull-out camera',
    cam: (lt, d) => { const e = eo(clamp(lt / 2.5)); return { x: 540, y: lerp(1040, 960, e), z: lerp(1.26, 1.0, e), r: lerp(-0.02, 0, e) }; },
    draw(lt, d, t) {
      header(t);
      const q = eob(seg(lt, 0.0, 0.4));
      ctx.save(); ctx.translate(540, 760); ctx.scale(q, q); ctx.translate(-540, -760);
      K.text('Could your book', 540, 740, 88, C.paper, { align: 'center' }); ctx.restore();
      const s = eob(seg(t, W8.speak - 0.1, W8.speak + 0.35)); gradTitle('speak?', 880, 150, Math.max(0.01, s), clamp(s * 2));
      book(540, 1220, 0.9, Math.sin(t * 2) * 0.03, 1, 'My Book');
      const ap = seg(t, W8.speak, W8.speak + 0.4); arcs(670, 1160, t, ap); arcs(410, 1160, t, ap, -1);
      K.confetti(t - W8.speak, 46);
      K.pip(850, lerp(1700, 1470, eo(seg(lt, 0.4, 1.0))), 0.6, { t, look: 0, lookY: -0.3, happy: 1, wave: seg(t, W8.speak, W8.speak + 0.25) });
    } });
  cue(cut(8), 'pop', { gain: 0.5 }); cue(W8.speak, 'thud', { gain: 0.5 }); cue(W8.speak + 0.08, 'sparkle', { dur: 0.9, gain: 0.6 });

  return { shots: S, cues: CUES };
}
