// DOES AI REMEMBER YOU AFTER YOU CLOSE THE CHAT? Glow Steps episode: three steps (find it, clean it, go private).
// A shot: { id, at, cam, note, draw(lt, d, t) } · cam is a FUNCTION per shot · sound cues via cue(t, type, opts).
import { ctx, C, W, H, TAU, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd, T } from './core/timing.js';
import * as K from './core/kit.js';

const STEPS = ['find it', 'clean it', 'go private'];

// ── local components (same look as the kit) ──────────────────────────────────
function lockMini(x, y, a = 0.5) {
  ctx.save(); ctx.translate(x, y); ctx.globalAlpha *= a; ctx.strokeStyle = C.dim; ctx.lineWidth = 5; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.arc(0, -6, 10, Math.PI, 0); ctx.stroke(); rr(-15, -4, 30, 24, 7); ctx.fillStyle = C.dim; ctx.fill(); ctx.restore();
}
function checkBadge(x, y, s) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); circle(0, 0, 30, C.mint);
  ctx.strokeStyle = C.deep; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-12, 1); ctx.lineTo(-3, 11); ctx.lineTo(14, -9); ctx.stroke(); ctx.restore();
}
/** the three step pills across the top. u: [0..1 each] (done), cur: index of current step (or -1) */
function pills(t, u, cur, y = 440) {
  for (let i = 0; i < 3; i++) {
    const w = 224, h = 112, x = 540 + (i - 1) * 244, d = u[i];
    ctx.save(); ctx.translate(x, y); const pop = d > 0 && d < 1 ? 1 + 0.08 * Math.sin(Math.PI * eo(d)) : 1; ctx.scale(pop, pop);
    if (d > 0.5) K.glass(-w / 2, -h / 2, w, h, 32, { blur: 24, dy: 8, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.4) });
    else { rr(-w / 2, -h / 2, w, h, 32); ctx.fillStyle = 'rgba(245,243,255,0.06)'; ctx.fill(); ctx.strokeStyle = i === cur ? K.rgba(C.violetLight, 0.7 + 0.3 * Math.sin(t * 6)) : 'rgba(245,243,255,0.12)'; ctx.lineWidth = i === cur ? 4 : 2; ctx.stroke(); }
    const on = d > 0.5 || i === cur;
    K.text('STEP ' + (i + 1), -w / 2 + 24, -22, 20, on ? C.violetLight : C.dimmer, { ui: true, w: 700 });
    K.text(STEPS[i], -w / 2 + 24, 18, 32, on ? C.paper : C.dimmer);
    if (d > 0.5) checkBadge(w / 2 - 6, -h / 2 + 6, 0.55 * eob(clamp((d - 0.5) * 2)));
    else if (i !== cur) lockMini(w / 2 - 30, -30, 0.42);
    ctx.restore();
  }
}
/** header block shared by the step shots: the ring + title */
function header(t, lt, done, label, pulse = 0, inAt = 0.15) {
  const k = eob(clamp((lt - inAt) / 0.4));
  ctx.save(); ctx.translate(160, 170); ctx.scale(k, k); ctx.translate(-160, -170); K.ring(160, 170, 70, 3, done, label, pulse); ctx.restore();
  K.text('memory check', 270, 148, 54, C.paper, { a: k }); K.text('see it · clean it · go private', 270, 202, 28, C.dim, { ui: true, a: k });
}
/** a chat window: title bar + messages. msgs: [{ s, side, a }] */
function chatWin(x, y, w, h, msgs, o = {}) {
  ctx.save(); ctx.globalAlpha *= o.a ?? 1;
  K.glass(x, y, w, h, 44, { blur: 60, dy: 24, top: '#2D2358', bot: '#1F1745' });
  circle(x + 44, y + 40, 10, C.coral); circle(x + 76, y + 40, 10, C.violetLight); circle(x + 108, y + 40, 10, C.dimmer);
  if (o.title) K.text(o.title, x + w - 44, y + 41, 26, C.dim, { ui: true, align: 'right' });
  msgs.forEach((m, i) => { const q = eob(clamp(m.p ?? 1)); if (q > 0) K.msg(m.s, m.side === 'u' ? x + w - 44 : x + 44, y + 130 + i * 112, { side: m.side, s: q, a: clamp((m.p ?? 1) * 3) }); });
  ctx.restore();
}
function trash(x, y, s = 1, col = C.paper, lid = 0) {
  ctx.save(); ctx.translate(x, y); ctx.scale(s, s); ctx.strokeStyle = col; ctx.fillStyle = col; ctx.lineWidth = 7; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.beginPath(); ctx.moveTo(-22, -12); ctx.lineTo(-17, 26); ctx.lineTo(17, 26); ctx.lineTo(22, -12); ctx.closePath(); ctx.stroke();
  ctx.save(); ctx.translate(-26, -18); ctx.rotate(-lid * 0.9); ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(52, 0); ctx.stroke(); ctx.beginPath(); ctx.moveTo(15, 0); ctx.lineTo(15, -8); ctx.lineTo(37, -8); ctx.lineTo(37, 0); ctx.stroke(); ctx.restore();
  ctx.beginPath(); ctx.moveTo(-6, -2); ctx.lineTo(-5, 16); ctx.moveTo(6, -2); ctx.lineTo(5, 16); ctx.stroke(); ctx.restore();
}
/** a slim memory row card (the saved note as a list item) */
function memRow(str, x, y, w, o = {}) {
  ctx.save(); ctx.translate(x + w / 2, y); ctx.translate(o.dx || 0, 0); ctx.rotate(o.rot || 0); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.globalAlpha *= o.a ?? 1;
  const h = 120, hot = o.hot || 0;
  K.glass(-w / 2, -h / 2, w, h, 36, { blur: 26, dy: 10, top: '#43337A', bot: '#2E2358', edge: hot > 0 ? K.rgba(C.coral, 0.4 + 0.6 * hot) : K.rgba(C.violetLight, 0.35) });
  if (hot > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9 * hot); ctx.shadowBlur = 30; rr(-w / 2, -h / 2, w, h, 36); ctx.strokeStyle = K.rgba(C.coral, hot); ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
  circle(-w / 2 + 52, 0, 16, K.rgba(C.violetLight, 0.5));
  K.text(str, -w / 2 + 96, 3, 40, C.paper);
  trash(w / 2 - 66, 2, 0.8, hot > 0 ? C.coral : C.dimmer);
  ctx.restore();
}
const sceneBg = (t) => K.bg(t);

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);

  // ── 1 · HOOK: a chat window, "closed", Pip wonders ──
  {
    const st = cut(0), closed = Wd('closed', 0) - st, rem = Wd('remember', 0) - st;
    add({ id: 'S01', at: st, note: 'hook: chat window slams shut on "closed" with a shockwave, Pip rises and wonders; swaying roll camera with push',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(550, 520, eio(p)), y: lerp(1000, 940, p), z: lerp(1.08, 1.0, eo(p)), r: Math.sin(lt * 1.6) * 0.02 - 0.01 }; },
      draw(lt, d, t) {
        sceneBg(t);
        const hl = eob(seg(lt, 0.1, 0.5)), hl2 = eob(seg(lt, 0.3, 0.7));
        ctx.save(); ctx.translate(540, 300); ctx.scale(hl, hl); K.text('Does AI still', 0, 0, 90, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 420); ctx.scale(hl2, hl2); ctx.font = '800 106px Sora'; const w = ctx.measureText('remember you?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral);
        K.text('remember you?', 0, 0, 106, g, { align: 'center' }); ctx.restore();
        // the chat window shrinks away when it closes
        const q = seg(lt, closed, closed + 0.35), alive = 1 - eio(q);
        if (alive > 0.01) {
          ctx.save(); ctx.translate(540, 900); const sc = lerp(1, 0.04, eio(q)); ctx.scale(sc, sc); ctx.rotate(q * 0.5); ctx.translate(-540, -900);
          chatWin(150, 620, 780, 560, [{ s: 'Plan my trip', side: 'u', p: seg(lt, 0.5, 0.8) }, { s: 'Sure! Where to?', side: 'a', p: seg(lt, 0.9, 1.2) }], { title: 'chat' });
          ctx.restore();
        }
        if (q > 0 && q < 1) { ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.8 * (1 - q); ctx.lineWidth = 10 * (1 - q); ctx.beginPath(); ctx.arc(540, 900, lerp(80, 520, eo(q)), 0, TAU); ctx.stroke(); ctx.restore(); }
        K.burst(540, 900, seg(lt, closed + 0.3, closed + 1.1), 10, 200, 3);
        K.pip(540, lerp(1800, 1080, eo(seg(lt, closed + 0.1, closed + 0.8))), 1.35, { t, look: Math.sin(t) * 0.8, lookY: -0.4, happy: 0 });
        [[Wd('does', 0) - st, 250, 800, 1.0], [Wd('still', 0) - st, 830, 700, 0.9], [rem, 800, 1000, 1.5]].forEach(([at, bx, by, bs], i) => { const bq = eob(seg(lt, at - 0.05, at + 0.3)); if (bq > 0) K.bubble('?', bx, by + Math.sin(t * 2 + i) * 8, bq * bs, clamp(bq * 2)); });
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(st + 0.5, 'pop', { gain: 0.35 }); cue(st + 0.9, 'pop', { gain: 0.35 });
    cue(st + closed, 'whoosh', { gain: 0.5 }); cue(st + closed + 0.3, 'thud'); cue(st + closed + 0.5, 'zip', { dur: 0.4, gain: 0.5 }); cue(st + rem, 'pop');
  }

  // ── 2 · the chatbot keeps notes, and brings them into a brand new chat ──
  {
    const st = cut(1), nt = [Wd('notes', 1) - st, Wd('about', 1) - st + 0.05, Wd('you', 1) - st + 0.9], brand = Wd('brand', 1) - st, use = Wd('use', 1) - st;
    const NOTES = [['prefers short answers', 520, -0.05], ['learning Spanish', 650, 0.04], ['has a dog', 780, -0.03]];
    const cb = Wd('chatbots', 1) - st, panelAt = Wd('now', 1) - st - 0.35;
    add({ id: 'S02', at: st, note: 'notes pop onto a "memory" panel one by one (each a different fall-in), then the camera tilts down to a brand new chat window that uses them',
      cam: (lt, d) => { const p = eio(seg(lt, brand - 1.1, brand + 0.2)); return { x: lerp(500, 560, p), y: lerp(660, 1110, p), z: lerp(1.14, 1.0, p), r: lerp(-0.03, 0.012, p) }; },
      draw(lt, d, t) {
        sceneBg(t);
        const pa = eob(seg(lt, panelAt, panelAt + 0.45));
        ctx.save(); ctx.translate(540, 700); ctx.scale(pa, pa); ctx.translate(-540, -700);
        K.panel(110, 400, 860, 500, { rim: 0.5 + 0.2 * Math.sin(t * 3), label: 'saved notes', labelP: seg(lt, panelAt + 0.1, panelAt + 0.6) });
        ctx.restore();
        // the chatbots appear as name tiles first, then fold away
        [['ChatGPT', 640, 1], ['Gemini', 800, 0], ['Claude', 960, 0]].forEach(([nm, ty], i) => { const q = eob(seg(lt, cb + i * 0.15 - 0.1, cb + i * 0.15 + 0.4)) * (1 - eo(seg(lt, panelAt - 0.1, panelAt + 0.25))); if (q > 0.01) K.tile(nm, lerp(i % 2 ? -400 : 1500, 540, eo(clamp(q))), ty, 1.15 * Math.min(1, q), { a: clamp(q * 2) }); });
        NOTES.forEach(([s, y, rot], i) => {
          const q = seg(lt, nt[i], nt[i] + 0.55); if (q <= 0) return;
          const fx = [lerp(-300, 540, eo(q)), 540, lerp(1400, 540, eo(q))][i];
          const fy = [y, lerp(-200, y, q * q) - (q > 0.95 ? 0 : 0), y + (1 - eob(q)) * 220][i];
          const sc = i === 2 ? lerp(2.2, 1, eo(q)) : 1;
          K.note(s, fx + (i === 1 ? Math.sin(q * 9) * 40 * (1 - q) : 0), fy, sc, rot + (1 - eo(q)) * (i === 0 ? -0.6 : 0.5), clamp(q * 3));
          K.burst(540, y, seg(lt, nt[i] + 0.45, nt[i] + 1.1), 6, 120, i * 5 + 1);
        });
        // chevrons carry the notes down, then the new chat appears
        const ca = eo(seg(lt, brand - 0.5, brand)) * (1 - eo(seg(lt, brand + 1.6, brand + 2.2)));
        K.chevrons(540, 1030, t, ca * 0.9);
        const nc = eob(seg(lt, brand, brand + 0.55));
        if (nc > 0) {
          ctx.save(); ctx.translate(540, 1370); ctx.scale(nc, nc); ctx.translate(-540, -1370);
          chatWin(130, 1130, 820, 480, [{ s: 'Hi again!', side: 'a', p: seg(lt, use - 0.2, use + 0.2) }, { s: 'Still on the Spanish plan?', side: 'a', p: seg(lt, use + 0.5, use + 0.9) }], { title: 'new chat', a: 1 });
          ctx.restore();
        }
        const ch = [{ txt: 'it keeps notes', icon: 'pen', at: nt[0] + 0.3, x: 540, y: 975, rot: -0.05 }];
        ch.forEach((c, i) => { const q = seg(lt, c.at, c.at + 0.35); if (q > 0) K.chip(c.txt, c.x, c.y, eob(q), c.rot, seg(lt, c.at, c.at + 0.12), c.icon); });
        K.pip(130, 1010, 0.4, { t, look: 1, happy: lt > brand ? 1 : 0, wave: seg(lt, use, use + 0.3) });
      } });
    nt.forEach((x) => { cue(st + x, 'whoosh', { gain: 0.35 }); cue(st + x + 0.4, 'thud', { gain: 0.5 }); });
    cue(st + cb, 'whoosh', { gain: 0.4 }); cue(st + panelAt, 'slide', { dur: 0.35 }); cue(st + nt[0] + 0.3, 'pop', { gain: 0.5 }); cue(st + brand, 'zip', { dur: 0.4 }); cue(st + brand + 0.5, 'pop', { gain: 0.5 }); cue(st + use + 0.5, 'tock', { gain: 0.35 });
  }

  // ── 3 · STEP ONE: the settings screen, a magnifier finds Personalization, Memory switch ──
  {
    const st = cut(2), fnd = Wd('memory', 2) - st, set = Wd('settings', 2) - st, per = Wd('personalization', 2) - st;
    const ROWS = [['General', 760], ['Personalization', 900], ['Notifications', 1040]];
    add({ id: 'S03', at: st, note: 'step 1: settings screen rises with chevrons, magnifier scans the rows, Personalization lights up with a tap ripple, Memory switch flips on; rising tilt camera',
      cam: (lt, d) => { const p = eio(clamp(lt / 3.2)); return { x: lerp(620, 520, p), y: lerp(1180, 930, p), z: lerp(1.08, 1.0, p), r: lerp(0.035, -0.006, eo(clamp(lt / 1.8))) }; },
      draw(lt, d, t) {
        sceneBg(t);
        header(t, lt, 0, '1', Math.sin(Math.PI * seg(lt, 0.15, 0.6)) * 0.8);
        pills(t, [0, 0, 0], 0);
        const up = eo(seg(lt, 0.1, 0.7));
        ctx.save(); ctx.translate(0, (1 - up) * 900);
        K.glass(100, 600, 880, 700, 48, { blur: 70, dy: 28, top: C.plum, bot: '#1F1740' });
        K.text('Settings', 160, 670, 52, C.paper);
        ROWS.forEach(([s, y], i) => {
          const hot = i === 1 ? eo(seg(lt, per, per + 0.25)) : 0;
          rr(140, y - 54, 800, 108, 34); ctx.fillStyle = hot > 0 ? K.rgba(C.violet, 0.25 + 0.35 * hot) : 'rgba(245,243,255,0.06)'; ctx.fill();
          ctx.strokeStyle = hot > 0 ? K.rgba(C.coral, 0.9 * hot) : 'rgba(245,243,255,0.12)'; ctx.lineWidth = hot > 0 ? 5 : 2; ctx.stroke();
          K.text(s, 190, y + 2, 42, hot > 0 ? C.white : C.paper);
          K.text('>', 880, y + 2, 40, C.dim, { align: 'center' });
        });
        ctx.restore();
        // magnifier scans the rows while the narrator looks for the memory setting
        const sp = eio(seg(lt, 0.9, set - 0.1)), my = lerp(760, 1040, sp), mxx = 560 + Math.sin(lt * 3) * 120, ma = eob(seg(lt, 0.8, 1.2)) * (1 - eo(seg(lt, per - 0.2, per + 0.1)));
        if (ma > 0.01) K.magnifier(mxx, my, ma);
        if (lt > per) K.ripple(540, ROWS[1][1], lt - per, seg(lt, per, per + 0.15) * (1 - seg(lt, per + 1.2, per + 1.8)));
        // the Memory switch appears under the highlighted row and flips on
        const mq = eob(seg(lt, per + 0.35, per + 0.85));
        if (mq > 0) K.toggle(540, 1185, seg(lt, per + 0.9, per + 1.25), 'Memory', mq, clamp(mq * 2));
        // chips
        const c1 = seg(lt, set, set + 0.35), c2 = seg(lt, per, per + 0.35);
        if (c1 > 0) K.chip('Settings', 400, 1425, eob(c1), -0.05 + Math.sin(t * 2) * 0.012, seg(lt, set, set + 0.12), 'eye');
        if (c2 > 0) K.chip('Personalization', 590, 1520, eob(c2), 0.04 + Math.sin(t * 2.4) * 0.012, seg(lt, per, per + 0.12), 'unlock');
        K.pip(930, 1350, 0.4, { t, look: -1, happy: lt > per ? 1 : 0 });
      } });
    cue(st + 0.1, 'slide', { dur: 0.5 }); cue(st + 0.15, 'pop', { gain: 0.6 }); for (let k = 0; k < 3; k++) cue(st + 1.0 + k * 0.5, 'tock', { gain: 0.3 });
    cue(st + set, 'pop', { gain: 0.5 }); cue(st + per, 'pop', { gain: 0.6 }); cue(st + per + 0.35, 'whoosh', { gain: 0.35 }); cue(st + per + 0.95, 'sparkle', { dur: 0.5, gain: 0.5 });
  }

  // ── 4 · STEP TWO: the memory list, read it, delete one ──
  {
    const st = cut(3), rd = Wd('read', 3) - st, lst = Wd('list', 3) - st, del = Wd('delete', 3) - st, kept = Wd('kept', 3) - st;
    const R = [['prefers short answers', 780], ['learning Spanish', 930], ['my phone number', 1080]];
    add({ id: 'S04', at: st, note: 'step 2: memory list; magnifier reads each row, "my phone number" glows coral, then slides away with a burst and the list closes up; zoom-out camera, step 1 ticks mint at the start',
      cam: (lt, d) => ({ x: lerp(470, 540, eio(clamp(lt / d))), y: lerp(840, 930, eio(clamp(lt / d))), z: lerp(1.28, 1.0, eo(clamp(lt / 2.2))), r: lerp(0.02, 0, eo(clamp(lt / 1.4))) }),
      draw(lt, d, t) {
        sceneBg(t);
        const u1 = eo(seg(lt, 0.05, 0.55)), u2 = eo(seg(lt, kept - 0.2, kept + 0.3));
        header(t, lt, u1 + u2 * 0, '2', Math.sin(Math.PI * seg(lt, 0.05, 0.5)) * 0.8, -1);
        pills(t, [u1, u2, 0], u2 > 0.5 ? -1 : 1);
        const cq = eob(seg(lt, 0.1, 0.55));
        ctx.save(); ctx.translate(540, 940); ctx.scale(cq, cq); ctx.translate(-540, -940);
        K.glass(100, 600, 880, 640, 48, { blur: 70, dy: 28, top: C.plum, bot: '#1F1740' });
        K.text('Memory', 160, 665, 50, C.paper);
        K.text('what AI saved about you', 160, 712, 26, C.dim, { ui: true });
        ctx.restore();
        // rows: the third one is the one that goes
        const gone = eio(seg(lt, del + 0.5, del + 1.1)), hot = eo(seg(lt, del, del + 0.3));
        R.forEach(([s, y], i) => {
          const rowQ = eob(seg(lt, 0.45 + i * 0.12, 0.85 + i * 0.12)); if (rowQ <= 0) return;
          const last = i === 2;
          memRow(s, 150, y, 780, { s: rowQ * (last ? 1 - 0.12 * gone : 1), a: last ? 1 - gone : clamp(rowQ * 2), hot: last ? hot : 0, dx: last ? gone * 520 : 0, rot: last ? gone * 0.25 : 0 });
        });
        K.burst(900, 1080, seg(lt, del + 0.7, del + 1.4), 9, 140, 11);
        // the magnifier reads down the rows
        const sp = eio(seg(lt, rd - 0.1, lst + 0.35)), my = lerp(780, 1080, sp), ma = eob(seg(lt, rd - 0.3, rd + 0.1)) * (1 - eo(seg(lt, del - 0.1, del + 0.2)));
        if (ma > 0.01) K.magnifier(540 + Math.sin(lt * 2.4) * 110, my, ma);
        const cq2 = seg(lt, del + 0.2, del + 0.55); if (cq2 > 0) K.chip('delete the extras', 540, 1425, eob(cq2), -0.04 + Math.sin(t * 2) * 0.012, seg(lt, del + 0.2, del + 0.32), 'x');
        K.pip(920, 1340, 0.42, { t, look: -1, happy: lt > del + 0.8 ? 1 : 0 });
      } });
    cue(st + 0.05, 'sparkle', { dur: 0.6, gain: 0.6 }); cue(st + 0.1, 'whoosh', { gain: 0.4 }); [0.5, 0.62, 0.74].forEach((x) => cue(st + x, 'pop', { gain: 0.3 }));
    [rd, rd + 0.5, rd + 1.0].forEach((x) => cue(st + x, 'tock', { gain: 0.3 })); cue(st + del, 'pop', { gain: 0.5 }); cue(st + del + 0.55, 'zip', { dur: 0.4 }); cue(st + del + 0.75, 'sparkle', { dur: 0.5, gain: 0.5 });
    cue(st + kept, 'pop', { gain: 0.55 });
  }

  // ── 5 · THE TWIST: deleting the chat leaves the memory behind ──
  {
    const st = cut(4), tw = Wd('twist', 4) - st, dl = Wd('deleting', 4) - st, mem = Wd('memories', 4) - st, del = Wd('delete', 4) - st, itself = Wd('itself', 4) - st;
    add({ id: 'S05', at: st, note: 'twist: a chat card falls into a trash bin (lid pops), but the memory note stays glowing coral with a "still here" chip; then the memory is deleted itself; shake on the twist, vertical follow camera',
      cam: (lt, d) => { const a = lt - tw; return { x: 540 + (a > 0 ? Math.exp(-6 * a) * Math.sin(a * 48) * 12 : 0), y: lerp(780, 1010, eio(seg(lt, dl - 0.3, dl + 1.2))), z: lerp(1.1, 1.0, eo(clamp(lt / 3))), r: a > 0 ? Math.exp(-5 * a) * Math.sin(a * 40) * 0.014 : 0, dy: a > 0 ? Math.exp(-7 * a) * Math.cos(a * 52) * 10 : 0 }; },
      draw(lt, d, t) {
        sceneBg(t);
        // twist banner stamps in
        const tq = eob(seg(lt, tw - 0.05, tw + 0.35));
        if (tq > 0) { ctx.save(); ctx.translate(540, 360); ctx.rotate(-0.04); ctx.scale(tq, tq); K.text('THE TWIST', 0, 0, 92, C.coralLight, { align: 'center' }); ctx.restore(); }
        // the memory note (stays), glows coral after the chat is deleted
        const glowA = eo(seg(lt, mem - 0.3, mem + 0.2)) * (1 - eo(seg(lt, itself, itself + 0.2)));
        const noteVis = 1 - eo(seg(lt, itself, itself + 0.25)), nq = eob(seg(lt, 0.1, 0.55));
        if (glowA > 0) { ctx.save(); const g = ctx.createRadialGradient(540, 640, 0, 540, 640, 440); g.addColorStop(0, K.rgba(C.coral, 0.35 * glowA)); g.addColorStop(1, K.rgba(C.coral, 0)); ctx.fillStyle = g; ctx.fillRect(100, 300, 880, 640); ctx.restore(); }
        if (noteVis > 0.01) K.note('learning Spanish', 540 + Math.sin(t * 9) * 3 * glowA, 640, nq * 1.35 * (1 + 0.06 * glowA * Math.sin(t * 8)), -0.03, noteVis);
        K.burst(540, 640, seg(lt, itself, itself + 0.8), 12, 260, 21);
        const sq = eob(seg(lt, mem, mem + 0.35)) * noteVis; if (sq > 0.01) K.chip('still here', 540, 830, sq, 0.04 + Math.sin(t * 3) * 0.012, clamp(sq * 2), 'eye');
        // trash button next to the note, then a pointer taps it
        const bq = eob(seg(lt, del - 0.1, del + 0.3)) * noteVis;
        if (bq > 0.01) { ctx.save(); ctx.translate(915, 640); ctx.scale(bq * 0.85, bq * 0.85); circle(0, 0, 54, C.coral); trash(0, 2, 1.0, C.white, 0.2 * Math.sin(t * 6)); ctx.restore(); }
        // chat card falls into the bin
        const fq = seg(lt, dl, dl + 0.8), fy = lerp(1010, 1285, fq * fq), fs = lerp(1, 0.36, eio(fq));
        const bin = eob(seg(lt, 0.2, 0.6));
        // bin
        ctx.save(); ctx.translate(540, 1330); ctx.scale(bin, bin);
        ctx.beginPath(); ctx.moveTo(-130, -80); ctx.lineTo(-100, 120); ctx.lineTo(100, 120); ctx.lineTo(130, -80); ctx.closePath(); const bg2 = ctx.createLinearGradient(0, -80, 0, 120); bg2.addColorStop(0, '#43337A'); bg2.addColorStop(1, '#2A1F4D'); ctx.fillStyle = bg2; ctx.fill(); ctx.strokeStyle = C.violetLight; ctx.lineWidth = 6; ctx.stroke();
        for (const x of [-50, 0, 50]) { ctx.beginPath(); ctx.moveTo(x * 0.9, -40); ctx.lineTo(x * 0.8, 85); ctx.strokeStyle = K.rgba(C.violetLight, 0.5); ctx.lineWidth = 6; ctx.lineCap = 'round'; ctx.stroke(); }
        const lid = Math.sin(Math.PI * seg(lt, dl + 0.5, dl + 1.0)) * 0.6; ctx.save(); ctx.translate(-150, -90); ctx.rotate(-lid); rr(0, -26, 300, 34, 17); ctx.fillStyle = C.coral; ctx.fill(); ctx.restore();
        ctx.restore();
        if (fq < 1) { ctx.save(); ctx.translate(540, fy) ; ctx.rotate(fq * 0.5); ctx.scale(fs, fs); chatWin(-350, -190, 700, 380, [{ s: 'Plan my trip', side: 'u' }, { s: 'Sure! Where to?', side: 'a' }], { title: 'chat' }); ctx.restore(); }
        ctx.save(); ctx.globalAlpha = 1; ctx.translate(540, 1180); ctx.restore();
        // the empty slot after the memory is gone
        K.pip(170, 1180, 0.5, { t, look: 1, lookY: 0.3, happy: lt > itself ? 1 : 0, wave: seg(lt, itself + 0.2, itself + 0.5) });
        const cq = seg(lt, itself + 0.1, itself + 0.45); if (cq > 0) K.chip('delete the memory itself', 540, 830, eob(cq), -0.03 + Math.sin(t * 2) * 0.012, seg(lt, itself + 0.1, itself + 0.22), 'x');
      } });
    cue(st + tw, 'thud', { gain: 0.9 }); cue(st + tw + 0.05, 'whoosh', { gain: 0.5 }); cue(st + 0.2, 'pop', { gain: 0.5 }); cue(st + dl, 'zip', { dur: 0.45 }); cue(st + dl + 0.75, 'thud', { gain: 0.8 });
    cue(st + mem, 'pop', { gain: 0.6 }); cue(st + del, 'pop', { gain: 0.5 }); cue(st + itself, 'zip', { dur: 0.4, gain: 0.5 }); cue(st + itself + 0.1, 'sparkle', { dur: 0.8 });
  }

  // ── 6 · STEP THREE: a temporary chat; new notes bounce off a shield ──
  {
    const st = cut(5), prv = Wd('private', 5) - st, op = Wd('open', 5) - st, tmp = Wd('temporary', 5) - st, sv = Wd('save', 5) - st, mm = Wd('memories', 5) - st;
    add({ id: 'S06', at: st, note: 'step 3: an iris opens a dashed temporary chat window with Pip inside; two memory notes fly in from the right and bounce off a violet shield; orbit camera, step 2 ticks mint at the start',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(620, 470, eio(p)), y: lerp(940, 980, p), z: lerp(1.0, 1.13, eio(p)), r: Math.sin(lt * 0.9) * 0.028 }; },
      draw(lt, d, t) {
        sceneBg(t);
        const u2 = 1, u3 = eo(seg(lt, d - 1.0, d - 0.4));
        header(t, lt, 1 + u3, '3', Math.sin(Math.PI * seg(lt, 0.0, 0.5)) * 0.8, -1);
        pills(t, [u2, u2, u3], u3 > 0.5 ? -1 : 2);
        // the dashed window opens like an iris from its centre
        const ir = eo(seg(lt, 0.05, 0.9)), cx = 520, cy = 960;
        ctx.save();
        if (ir < 1) { ctx.beginPath(); ctx.arc(cx, cy, lerp(20, 760, ir), 0, TAU); ctx.clip(); }
        rr(110, 640, 800, 640, 48); ctx.fillStyle = K.rgba(C.deep, 0.75); ctx.fill();
        ctx.setLineDash([26, 20]); ctx.lineDashOffset = -t * 30; rr(110, 640, 800, 640, 48); ctx.strokeStyle = K.rgba(C.violetLight, 0.8); ctx.lineWidth = 6; ctx.stroke(); ctx.setLineDash([]);
        K.text('temporary chat', 150, 700, 34, C.violetLight, { ui: true, w: 700 });
        const m1 = seg(lt, prv, prv + 0.35), m2 = seg(lt, op + 0.3, op + 0.7);
        if (m1 > 0) K.msg('A private question', 870, 800, { side: 'u', s: eob(m1), a: clamp(m1 * 3) });
        if (m2 > 0) K.msg('Here you go', 150, 920, { side: 'a', s: eob(m2), a: clamp(m2 * 3) });
        ctx.restore();
        // eye-off and Pip inside
        const ey = eob(seg(lt, tmp + 0.5, tmp + 0.9)); if (ey > 0) K.eyeOff(800, 1150, ey * 0.9, clamp(ey * 2));
        K.pip(300, 1100, 0.62, { t, look: 0.4, happy: lt > op ? 1 : 0 });
        // notes try to get in, shield bounces them
        const fly = (t0, y0, sd) => {
          const q = seg(lt, t0, t0 + 1.1); if (q <= 0 || q >= 1) return;
          const hit = 0.45, x = q < hit ? lerp(1240, 960, q / hit) : lerp(960, 1240, eo((q - hit) / (1 - hit))), y = y0 + (q < hit ? 0 : -Math.sin((q - hit) / (1 - hit) * Math.PI) * 120), a = q < hit ? 1 : 1 - eo((q - hit) / (1 - hit));
          K.note('new note', x, y, 0.66, lerp(-0.2, 0.2, q) + (q > hit ? (q - hit) * 3 * sd : 0), a);
          const sh = seg(q, hit - 0.05, hit + 0.1) * (1 - seg(q, hit + 0.1, hit + 0.35));
          if (sh > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.violetLight, 0.9); ctx.shadowBlur = 40; ctx.strokeStyle = K.rgba(C.violetLight, sh); ctx.lineWidth = 12; ctx.beginPath(); ctx.arc(1000, y0, 130, Math.PI * 0.62, Math.PI * 1.38); ctx.stroke(); ctx.restore(); K.burst(950, y0, seg(q, hit, hit + 0.3), 7, 100, 4); }
        };
        fly(sv - 0.15, 880, 1); fly(mm - 0.3 + 0.55, 1060, -1);
        const cq = seg(lt, mm, mm + 0.4); if (cq > 0) K.chip('no new memories', 540, 1440, eob(cq), -0.04 + Math.sin(t * 2) * 0.012, seg(lt, mm, mm + 0.12), 'x');
      } });
    cue(st + 0.1, 'sparkle', { dur: 0.6, gain: 0.55 }); cue(st + tmp - 0.1, 'whoosh', { gain: 0.5 }); cue(st + prv, 'pop', { gain: 0.5 }); cue(st + op + 0.3, 'pop', { gain: 0.4 });
    cue(st + sv - 0.15 + 0.5, 'thud', { gain: 0.6 }); cue(st + mm - 0.3 + 0.55 + 0.5, 'thud', { gain: 0.6 }); cue(st + mm, 'pop', { gain: 0.5 }); cue(st + d_(5) - 0.9, 'sparkle', { dur: 0.7, gain: 0.5 });
  }
  function d_(i) { return (i + 1 < T.lines.length ? L(i + 1) - 0.08 : T.dur) - cut(i); }

  // ── 7 · the loop: all three steps done, Pip waves, the question returns ──
  {
    const st = cut(6), dk = Wd('does', 6) - st, rem = Wd('remember', 6) - st, now = Wd('now', 6) - st, chk = Wd('check', 6) - st;
    const Rw = [['1', 'find it', 760], ['2', 'clean it', 920], ['3', 'go private', 1080]];
    add({ id: 'S07', at: st, note: 'wrap: three step cards unlock one after another with mint checks and sparks, ring completes, Pip waves, "?" bubble returns for the loop; pull-out camera',
      cam: (lt, d) => ({ x: 540, y: lerp(820, 960, eo(clamp(lt / 3.5))), z: lerp(1.3, 1.0, eo(clamp(lt / 3.2))), r: lerp(-0.02, 0, eo(clamp(lt / 3))) }),
      draw(lt, d, t) {
        sceneBg(t);
        const un = [0, 1, 2].map((i) => seg(lt, 0.4 + i * 0.55, 0.85 + i * 0.55));
        header(t, lt, un[0] + un[1] + un[2], '3', Math.sin(Math.PI * seg(lt, 1.3, 1.9)) * 0.9, -1);
        ctx.save();
        Rw.forEach(([n, s, y], i) => {
          const q = un[i], cx = 540, enter = eob(seg(lt, 0.1 + i * 0.1, 0.5 + i * 0.1)); if (enter <= 0) return;
          ctx.save(); ctx.translate(cx, y); ctx.scale(enter * (q > 0 && q < 1 ? 1 + 0.06 * Math.sin(Math.PI * q) : 1), enter); ctx.globalAlpha *= clamp(enter * 2);
          const w = 820, h = 138;
          if (q < 1) { ctx.save(); ctx.globalAlpha *= 1 - eo(q); rr(-w / 2, -h / 2, w, h, 38); ctx.fillStyle = 'rgba(245,243,255,0.05)'; ctx.fill(); ctx.strokeStyle = 'rgba(245,243,255,0.1)'; ctx.lineWidth = 2; ctx.stroke(); K.text(n, -w / 2 + 70, 2, 58, C.dimmer, { align: 'center' }); K.text(s, -w / 2 + 150, 2, 50, C.dimmer); lockMini(w / 2 - 70, 0, 0.7); ctx.restore(); }
          if (q > 0) { ctx.save(); ctx.globalAlpha *= eo(q); K.glass(-w / 2, -h / 2, w, h, 38, { blur: 30, dy: 10, top: '#43337A', bot: '#2E2358', edge: K.rgba(C.violetLight, 0.45) }); K.text(n, -w / 2 + 70, 2, 58, C.paper, { align: 'center' }); K.text(s, -w / 2 + 150, 2, 50, C.paper); checkBadge(w / 2 - 70, 0, 0.4 + 0.6 * eob(clamp(q * 1.4))); ctx.restore(); }
          ctx.restore();
          K.burst(540, y, seg(lt, 0.8 + i * 0.55, 1.6 + i * 0.55), 9, 170, i * 7 + 2);
        });
        ctx.restore();
        K.pip(860, 1330, 0.62, { t, look: -0.6, happy: 1, wave: seg(lt, now, now + 0.3) });
        const bq = eob(seg(lt, rem - 0.1, rem + 0.3)); if (bq > 0) K.bubble('?', 560, 1330, bq * 1.2, clamp(bq * 2));
        const cq = seg(lt, chk, chk + 0.4); if (cq > 0) K.chip('check your settings', 540, 1500, eob(cq), -0.03 + Math.sin(t * 2) * 0.012, seg(lt, chk, chk + 0.12), 'eye');
      } });
    [0, 1, 2].forEach((i) => { cue(st + 0.4 + i * 0.55, 'pop', { gain: 0.55 }); cue(st + 0.55 + i * 0.55, 'sparkle', { dur: 0.5, gain: 0.5 }); });
    cue(st, 'whoosh', { gain: 0.5 }); cue(st + rem, 'pop', { gain: 0.4 }); cue(st + chk, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
