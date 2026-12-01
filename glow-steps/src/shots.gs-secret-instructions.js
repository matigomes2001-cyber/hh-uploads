// DOES AI GET SECRET INSTRUCTIONS BEFORE YOU SAY HI? Glow Steps episode: a hidden "system" card above the chat, four steps that unlock one by one.
// A shot: { id, at, cam, note, draw(lt, d, t) }. cam(lt, d, t) => { x, y, z, r, dx, dy } (own move per shot).
import { ctx, C, W, H, clamp, lerp, seg, eo, eio, eob, rnd, rr, circle } from './core/lib.js';
import { L, Wd } from './core/timing.js';
import * as K from './core/kit.js';

K.PILLS[0] = 'rules'; K.PILLS[1] = 'your ask'; K.PILLS[2] = 'reads'; K.PILLS[3] = 'your own';

const PX = 170, PY = 600, PW = 780, PH = 700;            // the chat panel
const UEDGE = PX + PW - 36, AEDGE = PX + 36;
const CX = PX + 30, CY = PY + 40, CW = PW - 60;           // the system card
const RULES = [['tone', 'friendly'], ['role', 'travel helper'], ['avoid', 'rude replies']];
const AI_Y = 1150;

export function buildShots() {
  const S = [], CUES = [];
  const add = (o) => (S.push(o), o);
  const cue = (t, type, o = {}) => CUES.push({ t: +Math.max(0.02, t).toFixed(3), type, ...o });
  const cut = (i) => (i === 0 ? 0 : L(i) - 0.08);
  const chip = (txt, x, y, t, at, rot, icon, i = 0) => { const q = seg(t, at, at + 0.35); if (q > 0) K.chip(txt, x, y, eob(q), rot + Math.sin(t * 2 + i) * 0.012, seg(t, at, at + 0.12), icon); };

  // ── absolute film times of the key words ──
  const T0 = { secret: Wd('secret', 0), instr: Wd('instructions', 0), hello: Wd('hello', 0) };
  const T1 = { sys: Wd('system', 1), prompt: Wd('prompt', 1) };
  const T2 = { makers: Wd('makers', 2), write: Wd('write', 2), hidden: Wd('hidden', 2), rules: Wd('rules', 2), tone: Wd('tone', 2), role: Wd('role', 2), avoid: Wd('avoid', 2) };
  const T3 = { msg: Wd('message', 3), added: Wd('added', 3), after: Wd('after', 3), rules: Wd('rules', 3) };
  const T4 = { reads: Wd('reads', 4), all: Wd('all', 4), one: Wd('one', 4), piece: Wd('piece', 4), then: Wd('then', 4), writes: Wd('writes', 4), answer: Wd('answer', 4) };
  const T5 = { same: Wd('same', 5), sound: Wd('sound', 5), diff: Wd('different', 5), app: Wd('app', 5), next: Wd('next', 5) };
  const T6 = { pub: Wd('publish', 6), sys: Wd('system', 6), anyone: Wd('anyone', 6), read: Wd('read', 6) };
  const T7 = { many: Wd('many', 7), add: Wd('add', 7), own: Wd('own', 7), usually: Wd('usually', 7), custom: Wd('custom', 7), instr: Wd('instructions', 7), instrE: Wd('instructions', 7, 'e') };
  const T8 = { hello: Wd('hello', 8), who: Wd('who', 8), spoken: Wd('spoken', 8) };
  const UT = [T2.avoid + 0.35, T3.rules + 0.3, T4.answer + 0.3, T7.instrE - 0.1];     // when each step's mint check lands
  const PS = [cut(2), cut(3), cut(4), cut(7)];                                          // when each pill becomes the current step
  const uAt = (t) => UT.map((x) => seg(t, x, x + 0.5));
  const curAt = (t) => (t < PS[0] ? -1 : t < PS[1] ? 0 : t < PS[2] ? 1 : t < cut(5) ? 2 : t < PS[3] ? -1 : t < cut(8) ? 3 : -1);
  const started = (t) => PS.filter((p) => t >= p).length;
  const pillPose = (i, t) => {
    const p = seg(t, PS[i], PS[i] + 0.6), pp = {};
    if (t < PS[i]) return { a: i === 0 ? 0 : 0.6 * seg(t, PS[0], PS[0] + 0.5) };
    if (i === 0) { pp.sx = Math.max(0.03, Math.abs(Math.cos(lerp(Math.PI * 1.5, Math.PI * 2, eo(p))))); pp.rot = (1 - eo(p)) * -0.2; }
    if (i === 1) { const a = t - PS[1]; pp.dy = a < 0.3 ? lerp(-220, 0, eo(a / 0.3)) : -30 * Math.exp(-9 * (a - 0.3)) * Math.abs(Math.sin((a - 0.3) * 14)); }
    if (i === 2) { const sx = eo(p); pp.sx = Math.max(0.05, sx); pp.dx = -(1 - sx) * 100; pp.a = 0.3 + 0.7 * sx; }
    if (i === 3) { pp.dy = lerp(260, 0, eo(p)) + Math.sin(p * 9) * 8 * (1 - p); pp.a = clamp(p * 3); pp.rot = Math.sin(p * 10) * 0.05 * (1 - p); }
    return pp;
  };
  const header = (t, o = {}) => {
    K.bg(t);
    const u = uAt(t), done = u.reduce((a, b) => a + b, 0), cur = curAt(t), pulse = Math.max(...u.map((v) => (v > 0 && v < 1 ? Math.sin(Math.PI * v) : 0)));
    K.ring(150, 330, 58, 4, o.final ? 4 : done, o.final ? '4' : String(Math.max(1, started(t))), pulse * 0.9);
    K.text('Secret rules', 250, 318, 50, C.paper); K.text('the system prompt', 250, 372, 28, C.dim, { ui: true });
    if (!o.noPills) for (let i = 0; i < 4; i++) K.pill(i, u[i], cur === i, t, pillPose(i, t));
    const a = t - PS[1];
    if (a > 0.3 && a < 1.0) { const q = (a - 0.3) / 0.7; ctx.save(); ctx.strokeStyle = C.paper; ctx.globalAlpha = 0.7 * (1 - q); ctx.lineWidth = 8 * (1 - q); ctx.beginPath(); ctx.ellipse(K.pillX(1), K.PILL_Y + 60, lerp(60, 330, eo(q)), lerp(14, 60, eo(q)), 0, 0, Math.PI * 2); ctx.stroke(); ctx.restore(); }
    const b = seg(t, PS[2], PS[2] + 0.6);
    if (b > 0 && b < 1) { ctx.save(); ctx.fillStyle = C.coral; ctx.shadowColor = K.rgba(C.coral, 0.9); ctx.shadowBlur = 18; ctx.fillRect(K.pillX(2) - 100 + 200 * eo(b), K.PILL_Y - 40, 6, 80); ctx.restore(); }
    const c = seg(t, PS[3], PS[3] + 0.8);
    if (c > 0 && c < 1) K.chevrons(K.pillX(3), K.PILL_Y - 70, t, (1 - c) * 0.9);
    // sparkle when a step unlocks
    UT.forEach((x, i) => K.burst(K.pillX(i) + 90, K.PILL_Y - 50, seg(t, x - 0.1, x + 0.8), 7, 90, 5 + i * 7));
  };

  // ── the chat scene ──
  const exp = (t) => eo(seg(t, T2.write, T2.write + 0.5));
  const cardH = (t) => lerp(130, 330, exp(t));
  const userY = (t) => lerp(870, 1040, exp(t));
  const inputBar = (a = 1) => { ctx.save(); ctx.globalAlpha *= a; rr(PX + 30, PY + PH - 86, PW - 60, 58, 29); ctx.fillStyle = K.rgba(C.deep, 0.7); ctx.fill(); ctx.strokeStyle = 'rgba(245,243,255,0.16)'; ctx.lineWidth = 2; ctx.stroke(); K.text('Message', PX + 64, PY + PH - 56, 28, C.dimmer, { ui: true }); circle(PX + PW - 66, PY + PH - 57, 20, K.rgba(C.violet, 0.8)); ctx.restore(); };
  const rowRect = (k) => [CX + 30, CY + 110 + k * 78, CW - 60, 62];
  /** the dark hidden card. o: { a, s, label, lp, rowsAt: [t,t,t] | null, rim, hide (0..1 shows the eye-off), dy } */
  const sysCard = (t, o = {}) => {
    const h = cardH(t), e = exp(t);
    ctx.save(); ctx.translate(CX + CW / 2, CY + h / 2 + (o.dy || 0)); ctx.scale(o.s ?? 1, o.s ?? 1); ctx.translate(-(CX + CW / 2), -(CY + h / 2)); ctx.globalAlpha *= o.a ?? 1;
    K.glass(CX, CY, CW, h, 36, { blur: 30, dy: 10, top: '#2A1B55', bot: '#150F32', edge: K.rgba(C.coral, 0.5 + 0.5 * (o.rim ?? 0)) });
    if ((o.rim ?? 0) > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.coral, 0.9 * o.rim); ctx.shadowBlur = 36; rr(CX, CY, CW, h, 36); ctx.strokeStyle = K.rgba(C.coral, o.rim); ctx.lineWidth = 5; ctx.stroke(); ctx.restore(); }
    const lab = o.label ?? 'SYSTEM PROMPT', lp = clamp(o.lp ?? 1);
    K.text(lab.slice(0, Math.round(lab.length * lp)), CX + 36, CY + 46, 26, C.coralLight, { ui: true, w: 800 });
    if ((o.hide ?? 0) > 0) K.eyeOff(CX + CW - 60, CY + 46, 0.62 * eob(o.hide), o.hide);
    // ghost bars (hidden content)
    const gh = o.ghost ?? 1;
    if (gh > 0) { ctx.save(); ctx.globalAlpha *= gh * (1 - e) * 0.7; [[480, 84], [330, 106]].forEach(([w, y]) => { rr(CX + 36, CY + y, w, 14, 7); ctx.fillStyle = K.rgba(C.violetLight, 0.3); ctx.fill(); }); ctx.restore(); }
    if (e > 0.02) {
      RULES.forEach(([k, v], i) => {
        const [rx, ry, rw, rh] = rowRect(i), r = o.rowsAt ? seg(t, o.rowsAt[i], o.rowsAt[i] + 0.4) : 0;
        ctx.save(); ctx.globalAlpha *= e;
        if (r < 1) { ctx.save(); ctx.globalAlpha *= 1 - eo(r); rr(rx, ry, rw, rh, 24); ctx.fillStyle = 'rgba(245,243,255,0.05)'; ctx.fill(); rr(rx + 24, ry + 24, 260 - i * 40, 14, 7); ctx.fillStyle = K.rgba(C.violetLight, 0.25); ctx.fill(); ctx.restore(); }
        if (r > 0) {
          const q = eo(r); ctx.save(); const cx = rx + rw / 2, cy = ry + rh / 2;
          if (i === 0) ctx.translate(-(1 - q) * 700, 0); if (i === 1) { ctx.translate(cx, cy); ctx.scale(eob(r), eob(r)); ctx.translate(-cx, -cy); } if (i === 2) ctx.translate(0, -(1 - q) * 240 + Math.sin(r * 9) * 6 * (1 - r));
          ctx.globalAlpha *= clamp(r * 3);
          rr(rx, ry, rw, rh, 24); ctx.fillStyle = 'rgba(245,243,255,0.1)'; ctx.fill(); ctx.strokeStyle = K.rgba(C.violetLight, 0.45); ctx.lineWidth = 2; ctx.stroke();
          K.text(k, rx + 26, ry + 33, 30, C.coralLight, { ui: true, w: 800 }); K.text(v, rx + 150, ry + 33, 34, C.paper, { ui: true, w: 700 }); ctx.restore();
        }
        ctx.restore();
      });
    }
    ctx.restore();
  };
  const dots = (x, y, t, a = 1) => { ctx.save(); ctx.globalAlpha *= a; K.glass(x - 70, y - 40, 140, 80, 36, { blur: 16, dy: 6 }); for (let i = 0; i < 3; i++) circle(x - 30 + i * 30, y + Math.sin(t * 9 + i * 1.1) * 7, 9, C.violetLight); ctx.restore(); };
  const badge = (n, x, y, p) => { if (p <= 0) return; ctx.save(); ctx.translate(x, y); ctx.rotate((1 - eo(p)) * 0.8); ctx.scale(eob(p), eob(p)); circle(0, 0, 36, C.coral); ctx.lineWidth = 4; ctx.strokeStyle = C.paper; ctx.beginPath(); ctx.arc(0, 0, 36, 0, Math.PI * 2); ctx.stroke(); K.text(String(n), 0, 3, 40, C.white, { align: 'center' }); ctx.restore(); };

  // ── 1 · HOOK ──
  {
    add({ id: 'S01', at: 0, note: 'headline, chat panel, a hidden dark card drops in at "secret", hello bubble; slow drifting roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 585, p), y: 960, z: lerp(1.0, 1.08, eio(p)), r: lerp(-0.014, 0.01, p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const l1 = eob(seg(lt, 0.2, 0.6)), l2 = eob(seg(lt, 0.42, 0.82));
        ctx.save(); ctx.translate(540, 330); ctx.scale(l1, l1); K.text('Does AI get', 0, 0, 84, C.paper, { align: 'center' }); ctx.restore();
        ctx.save(); ctx.translate(540, 450); ctx.scale(l2, l2); ctx.font = '800 104px Sora'; const w = ctx.measureText('secret rules?').width;
        const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violetLight); g.addColorStop(1, C.coral); K.text('secret rules?', 0, 0, 104, g, { align: 'center' }); ctx.restore();
        K.panel(PX, PY, PW, PH, {}); inputBar();
        const pc = seg(t, T0.secret - 0.15, T0.secret + 0.45), ph = seg(t, T0.hello - 0.05, T0.hello + 0.4);
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        if (pc > 0) sysCard(t, { dy: -(1 - eo(pc)) * 260, a: clamp(pc * 2.5), hide: seg(t, T0.instr, T0.instr + 0.3), rim: 0.5 * Math.sin(Math.PI * seg(t, T0.instr, T0.instr + 0.9)), label: '? ? ?' });
        if (ph > 0) K.msg('Hello!', UEDGE, userY(t), { side: 'u', s: eob(ph), a: ph });
        ctx.restore();
        chip('already written', 460, 1440, t, T0.instr + 0.15, -0.04, 'pen');
        K.pip(860, 1362, 0.66, { t, look: -1, lookY: -0.6, happy: 0, wave: 0 });
      } });
    cue(0.1, 'pop', { gain: 0.5 }); cue(0.25, 'whoosh', { gain: 0.5 }); cue(0.55, 'pop', { gain: 0.45 }); cue(T0.secret - 0.1, 'slide', { dur: 0.35 }); cue(T0.secret + 0.3, 'thud', { gain: 0.55 }); cue(T0.instr + 0.15, 'pop', { gain: 0.5 }); cue(T0.hello, 'pop', { gain: 0.55 });
  }

  // ── 2 · "system prompt" ──
  {
    const st = cut(1);
    add({ id: 'S02', at: st, note: 'a big "system prompt" tile pops with sparks, the hidden card lights up and its label writes on; swinging pan with a roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(610, 470, eio(p)), y: lerp(1010, 910, eo(p)), z: lerp(1.07, 1.02, p), r: Math.sin(lt * 1.9) * 0.025 * (1 - p) }; },
      draw(lt, d, t) {
        K.bg(t);
        const a2 = eob(seg(t, T1.sys - 0.15, T1.sys + 0.35));
        ctx.save(); ctx.translate(540, 420); ctx.scale(a2, a2); const gg = ctx.createLinearGradient(-300, 0, 300, 0); gg.addColorStop(0, C.violet); gg.addColorStop(1, C.coral);
        ctx.shadowColor = K.rgba(C.violet, 0.8); ctx.shadowBlur = 40; rr(-330, -76, 660, 152, 60); ctx.fillStyle = gg; ctx.fill(); ctx.shadowColor = 'transparent'; K.text('system prompt', 0, 5, 72, C.white, { align: 'center' }); ctx.restore();
        K.burst(540, 420, seg(t, T1.prompt, T1.prompt + 0.9), 10, 260, 3);
        K.panel(PX, PY, PW, PH, {}); inputBar();
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        sysCard(t, { hide: 1, rim: 0.4 + 0.6 * Math.sin(Math.PI * seg(t, T1.sys, T1.prompt + 0.5)), label: 'SYSTEM PROMPT', lp: seg(t, T1.sys - 0.05, T1.prompt + 0.3), ghost: 1 });
        K.msg('Hello!', UEDGE, userY(t), { side: 'u' });
        ctx.restore();
        chip('often, yes', 540, 1440, t, L(1) + 0.3, 0.04, 'eye', 1);
      } });
    cue(st, 'whoosh'); cue(st + 0.2, 'pop', { gain: 0.4 }); cue(T1.sys - 0.05, 'pop', { gain: 0.7 }); cue(T1.sys + 0.05, 'sparkle', { dur: 0.5, gain: 0.5 }); cue(T1.prompt, 'zip', { dur: 0.3, gain: 0.5 }); cue(L(1) + 0.3, 'pop', { gain: 0.4 });
  }

  // ── 3a · step one: the app's makers write hidden rules (card opens up) ──
  {
    const st = cut(2);
    add({ id: 'S03', at: st, note: 'step 1 pill flips in; chip "set by the app"; the dark card opens with a thud, bars waiting for rules; slow pan left to right',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 600, eio(p)), y: 930, z: 1.05, r: lerp(0.012, -0.012, p) }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.2 }); inputBar();
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        sysCard(t, { hide: 1 - exp(t), rim: 0.5 * Math.sin(Math.PI * seg(t, T2.write, T2.write + 0.7)), label: 'SYSTEM PROMPT' });
        K.msg('Hello!', UEDGE, userY(t), { side: 'u' });
        ctx.restore();
        chip('set by the app', 540, 1440, t, T2.makers - 0.1, -0.04, 'pen');
      } });
    cue(st, 'whoosh'); cue(st + 0.25, 'pop', { gain: 0.5 }); cue(T2.makers, 'pop', { gain: 0.4 }); cue(T2.write, 'zip', { dur: 0.35, gain: 0.6 }); cue(T2.write + 0.35, 'thud', { gain: 0.6 });
  }
  // ── 3b · tone, role, limits: three rows fill in, each its own way ──
  {
    const st = T2.tone - 0.08, rowsAt = [T2.tone, T2.role, T2.avoid];
    add({ id: 'S04', at: st, note: 'three rule rows enter differently (slide, pop, drop); step 1 unlocks; push-in with a roll',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(560, 520, eo(p)), y: lerp(860, 800, eo(p)), z: lerp(1.0, 1.13, eio(p)), r: lerp(-0.02, 0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        K.panel(PX, PY, PW, PH, { rim: 0.2 }); inputBar();
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        sysCard(t, { rowsAt, label: 'SYSTEM PROMPT' });
        K.msg('Hello!', UEDGE, userY(t), { side: 'u' });
        ctx.restore();
        chip('tone, role, limits', 540, 1440, t, T2.tone, 0.04, 'unlock', 1);
      } });
    rowsAt.forEach((x, i) => { cue(x - 0.05, i === 1 ? 'pop' : 'slide', { dur: 0.3, gain: 0.55 }); cue(x + 0.25, 'thud', { gain: 0.4 }); });
    cue(UT[0], 'pop', { gain: 0.8 }); cue(UT[0] + 0.02, 'sparkle', { dur: 0.8, gain: 0.7 });
  }

  const full = (t, o = {}) => {   // the whole conversation, for steps 2-4
    K.panel(PX, PY, PW, PH, { rim: o.rim ?? 0.25 }); inputBar();
    ctx.save(); K.clipRR(PX, PY, PW, PH);
    sysCard(t, { rowsAt: [0, 0, 0], label: 'SYSTEM PROMPT', rim: o.cardRim ?? 0 });
    ctx.restore();
  };
  // ── 4a · step two: your message arrives ──
  {
    const st = cut(3);
    add({ id: 'S05', at: st, note: 'step 2 pill drops with a shockwave; your bubble flies in from the right and lands; tilt up from low with a shake',
      cam: (lt, d, t) => { const a = t - (T3.msg + 0.4); return { x: lerp(620, 540, eio(clamp(lt / 2.2))), y: lerp(1080, 900, eio(clamp(lt / 2.4))), z: lerp(1.04, 1.0, lt / d), r: lerp(0.02, 0, eo(clamp(lt / 1.6))), dy: a > 0 ? Math.exp(-8 * a) * Math.sin(a * 46) * 12 : 0 }; },
      draw(lt, d, t) {
        header(t);
        full(t);
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        const p = seg(t, T3.msg - 0.2, T3.msg + 0.4);
        if (p > 0) K.msg('Plan my trip', UEDGE, lerp(userY(t) - 40, userY(t), eo(p)), { side: 'u', dx: (1 - eo(p)) * 760, a: clamp(p * 3) });
        ctx.restore();
        chip('your message', 540, 1440, t, T3.msg, -0.04, 'pen');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.35, 'thud'); cue(T3.msg - 0.15, 'whoosh', { gain: 0.5 }); cue(T3.msg + 0.35, 'thud', { gain: 0.6 }); cue(T3.msg + 0.4, 'pop', { gain: 0.4 });
  }
  // ── 4b · it goes second: numbered badges, step 2 unlocks ──
  {
    const st = T3.added - 0.08;
    add({ id: 'S06', at: st, note: 'badge 1 on the rules card, badge 2 on your bubble, a coral arrow draws between; step 2 unlocks; orbit-style drift',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(470, 600, eio(p)), y: lerp(840, 900, p), z: lerp(1.1, 1.04, eo(p)), r: lerp(-0.03, 0.02, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        full(t);
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        K.msg('Plan my trip', UEDGE, userY(t), { side: 'u', hi: 0.4 + 0.6 * Math.sin(Math.PI * seg(t, T3.after, T3.rules + 0.2)) });
        ctx.restore();
        const q = seg(t, T3.added, T3.added + 0.4), r2 = seg(t, T3.after, T3.after + 0.4), ar = seg(t, T3.after + 0.1, T3.after + 0.6);
        badge(1, CX - 12, CY - 6, q); badge(2, UEDGE - 270, userY(t) - 40, r2);
        if (ar > 0) { ctx.save(); ctx.strokeStyle = C.coral; ctx.lineWidth = 9; ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.setLineDash([30, 18]); ctx.beginPath(); ctx.moveTo(PX + 70, CY + 340); ctx.lineTo(PX + 70, lerp(CY + 340, userY(t) - 10, eo(ar))); ctx.stroke(); ctx.setLineDash([]); const ay = lerp(CY + 340, userY(t) - 10, eo(ar)); ctx.beginPath(); ctx.moveTo(PX + 46, ay - 22); ctx.lineTo(PX + 70, ay + 4); ctx.lineTo(PX + 94, ay - 22); ctx.stroke(); ctx.restore(); }
        chip('comes after', 540, 1440, t, T3.after, 0.04, 'down', 2);
      } });
    cue(T3.added, 'pop', { gain: 0.6 }); cue(T3.after, 'pop', { gain: 0.6 }); cue(T3.after + 0.1, 'zip', { dur: 0.4, gain: 0.5 }); cue(UT[1], 'pop', { gain: 0.8 }); cue(UT[1] + 0.02, 'sparkle', { dur: 0.8, gain: 0.7 });
  }

  // ── 5a · step three: the AI reads it all as one piece ──
  {
    const st = cut(4);
    add({ id: 'S07', at: st, note: 'step 3 pill writes on; an eye appears at "reads"; a glowing outline draws around card + message = one piece; zoom-out arc',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(600, 540, eo(p)), y: lerp(900, 880, p), z: lerp(1.1, 1.0, eo(clamp(lt / 2.0))), r: lerp(-0.045, 0, eo(clamp(lt / 1.8))) }; },
      draw(lt, d, t) {
        header(t);
        full(t);
        ctx.save(); K.clipRR(PX, PY, PW, PH); K.msg('Plan my trip', UEDGE, userY(t), { side: 'u' }); ctx.restore();
        const ey = seg(t, T4.reads - 0.05, T4.reads + 0.4);
        if (ey > 0) { ctx.save(); ctx.translate(PX + PW - 20, PY - 20); ctx.scale(eob(ey), eob(ey)); circle(0, 0, 62, K.rgba(C.deep, 0.9)); ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.beginPath(); ctx.moveTo(-36, 0); ctx.quadraticCurveTo(0, -32, 36, 0); ctx.quadraticCurveTo(0, 32, -36, 0); ctx.stroke(); circle(Math.sin(t * 2.5) * 8, 0, 10, C.coral); ctx.restore(); }
        const br = seg(t, T4.all, T4.piece + 0.3), x0 = PX + 12, y0 = CY - 14, w0 = PW - 24, h0 = userY(t) + 70 - y0, per = 2 * (w0 + h0);
        if (br > 0) { ctx.save(); ctx.shadowColor = K.rgba(C.violetLight, 0.95); ctx.shadowBlur = 34; ctx.strokeStyle = C.paper; ctx.lineWidth = 8; ctx.lineCap = 'round'; ctx.setLineDash([per * eo(br), per]); rr(x0, y0, w0, h0, 44); ctx.stroke(); ctx.restore(); }
        K.burst(PX + PW / 2, y0, seg(t, T4.piece, T4.piece + 0.8), 9, 200, 4);
        chip('one piece', 540, 1440, t, T4.one - 0.05, -0.05, 'eye');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.5, 'tock', { gain: 0.4 }); cue(T4.reads, 'pop', { gain: 0.6 }); cue(T4.all, 'slide', { dur: 0.7, gain: 0.5 }); cue(T4.piece, 'pop', { gain: 0.6 }); cue(T4.piece + 0.05, 'sparkle', { dur: 0.6, gain: 0.5 });
  }
  // ── 5b · then it writes its answer ──
  {
    const st = T4.then - 0.08;
    add({ id: 'S08', at: st, note: 'typing dots, then the AI answer pops in; step 3 unlocks; handheld sway',
      cam: (lt, d, t) => ({ x: 540 + Math.sin(t * 1.3) * 26, y: 940 + Math.cos(t * 1.1) * 18, z: lerp(1.0, 1.1, eio(lt / d)), r: Math.sin(t * 0.9) * 0.014 }),
      draw(lt, d, t) {
        header(t);
        full(t, { rim: 0.35 });
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        K.msg('Plan my trip', UEDGE, userY(t), { side: 'u' });
        const dp = seg(t, T4.then, T4.then + 0.25) * (1 - seg(t, T4.writes, T4.writes + 0.15)); if (dp > 0) dots(AEDGE + 70, AI_Y, t, dp);
        const ap = seg(t, T4.writes, T4.writes + 0.45); if (ap > 0) K.msg("Here's your plan!", AEDGE, AI_Y, { side: 'a', s: eob(ap), a: clamp(ap * 3) });
        ctx.restore();
        chip('then it answers', 540, 1440, t, T4.writes, 0.04, 'up', 3);
      } });
    cue(T4.then, 'pop', { gain: 0.4 }); cue(T4.then + 0.1, 'tock', { gain: 0.3 }); cue(T4.writes, 'pop', { gain: 0.7 }); cue(T4.writes + 0.05, 'slide', { dur: 0.3, gain: 0.5 }); cue(UT[2], 'pop', { gain: 0.8 }); cue(UT[2] + 0.02, 'sparkle', { dur: 0.8, gain: 0.7 });
  }

  // ── 6a · twist: same AI, two apps ──
  const AX = PX, AW = PW, AY0 = 650, AY1 = 985, AH = 290;
  const appCard = (y, name, tag, tagP, hue, userP, ansTxt, ansP, ansFrom, t) => {
    K.glass(AX, y, AW, AH, 40, { blur: 36, dy: 14, top: '#33276A', bot: '#1F1745', edge: K.rgba(hue, 0.55) });
    K.text(name, AX + 40, y + 46, 34, C.paper);
    const tg = tag.slice(0, Math.round(tag.length * clamp(tagP)));
    if (tagP > 0) { ctx.save(); ctx.font = '800 26px Inter'; const tw = ctx.measureText(tag).width + 44; rr(AX + AW - 40 - tw, y + 22, tw, 48, 24); ctx.fillStyle = K.rgba(hue, 0.9); ctx.fill(); ctx.restore(); K.text(tg, AX + AW - 62, y + 47, 26, C.white, { ui: true, w: 800, align: 'right' }); }
    if (userP > 0) K.msg('Plan my trip', AX + AW - 36, y + 130, { side: 'u', s: eob(userP), a: clamp(userP * 3), dx: ansFrom * (1 - eo(userP)) * 0 });
    if (ansP > 0) K.msg(ansTxt, AX + 36, y + 232, { side: 'a', dx: ansFrom * (1 - eo(ansP)) * 700, a: clamp(ansP * 3) });
  };
  {
    const st = cut(5);
    add({ id: 'S09', at: st, note: 'two app cards slide in from opposite sides; the same question appears in both; step 3 stays done; diagonal pan',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(500, 570, eio(p)), y: lerp(1000, 940, eo(p)), z: lerp(1.04, 1.0, p), r: lerp(0.02, -0.01, eio(p)) }; },
      draw(lt, d, t) {
        header(t);
        const e1 = eo(seg(lt, 0.05, 0.55)), e2 = eo(seg(lt, 0.2, 0.7));
        ctx.save(); ctx.translate(-(1 - e1) * 1000, 0); appCard(AY0, 'Study app', '', 0, C.violet, seg(t, T5.same, T5.same + 0.35), '', 0, -1, t); ctx.restore();
        ctx.save(); ctx.translate((1 - e2) * 1000, 0); appCard(AY1, 'Work app', '', 0, C.coral, seg(t, T5.same + 0.12, T5.same + 0.47), '', 0, 1, t); ctx.restore();
        chip('same AI, same ask', 540, 1440, t, T5.same - 0.05, -0.04, 'eye');
      } });
    cue(st, 'whoosh'); cue(st + 0.15, 'whoosh', { gain: 0.5 }); cue(st + 0.55, 'thud', { gain: 0.5 }); cue(T5.same, 'pop', { gain: 0.5 }); cue(T5.same + 0.12, 'pop', { gain: 0.5 });
  }
  // ── 6b · different answers: each app has its own rules ──
  {
    const st = T5.sound - 0.08;
    add({ id: 'S10', at: st, note: 'two different answers slide in from opposite sides; each card gets its own rules tag that writes on; rolling push',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(600, 480, eio(p)), y: lerp(930, 1020, p), z: lerp(1.02, 1.1, eio(p)), r: Math.sin(p * 3.1) * 0.022 }; },
      draw(lt, d, t) {
        header(t);
        appCard(AY0, 'Study app', 'rules: friendly', seg(t, T5.app, T5.app + 0.5), C.violet, 1, "Yay, let's plan it!", seg(t, T5.sound, T5.sound + 0.4), -1, t);
        appCard(AY1, 'Work app', 'rules: formal', seg(t, T5.app + 0.15, T5.app + 0.65), C.coral, 1, 'Understood. Draft below.', seg(t, T5.diff, T5.diff + 0.4), 1, t);
        chip('same AI, other rules', 540, 1440, t, T5.diff + 0.1, 0.04, 'unlock', 1);
      } });
    cue(T5.sound - 0.05, 'slide', { dur: 0.3, gain: 0.6 }); cue(T5.sound + 0.3, 'pop', { gain: 0.5 }); cue(T5.diff - 0.05, 'slide', { dur: 0.3, gain: 0.6 }); cue(T5.diff + 0.3, 'pop', { gain: 0.5 }); cue(T5.diff + 0.1, 'pop', { gain: 0.4 }); cue(T5.app, 'zip', { dur: 0.3, gain: 0.4 }); cue(T5.app + 0.15, 'zip', { dur: 0.3, gain: 0.4 });
  }

  // ── 7a · some companies publish their system prompts: card flips into a readable page ──
  const DOCW = 640, DOCH = 600, DX = 540, DY = 980;
  const docLines = [[0.9, 0], [0.7, 0], [0.82, 0], [0.55, 0], [0.88, 0], [0.64, 0], [0.76, 0]];
  const drawDoc = (t, o = {}) => {
    ctx.save(); ctx.translate(DX, DY + (o.dy || 0)); ctx.rotate(o.rot || 0); ctx.scale(o.sx ?? 1, 1);
    ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 50; ctx.shadowOffsetY = 24;
    rr(-DOCW / 2, -DOCH / 2, DOCW, DOCH, 36); ctx.fillStyle = C.paper; ctx.fill(); ctx.shadowColor = 'transparent';
    K.text('SYSTEM PROMPT', -DOCW / 2 + 44, -DOCH / 2 + 60, 30, C.coral, { ui: true, w: 800 });
    rr(-DOCW / 2 + 44, -DOCH / 2 + 96, DOCW - 88, 6, 3); ctx.fillStyle = K.rgba(C.ink, 0.15); ctx.fill();
    docLines.forEach(([f], i) => { rr(-DOCW / 2 + 44, -DOCH / 2 + 134 + i * 62, (DOCW - 88) * f, 22, 11); ctx.fillStyle = (o.hiLine === i) ? K.rgba(C.coral, 0.75) : K.rgba(C.ink, 0.28); ctx.fill(); });
    ctx.restore();
  };
  {
    const st = cut(6);
    add({ id: 'S11', at: st, note: 'a locked dark card pops in centre, then flips over at "publish" into an open paper page under a spotlight, chevrons rise; pull-back camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 540, eo(p)), y: lerp(860, 960, eo(p)), z: lerp(1.2, 1.0, eo(clamp(lt / 2.2))), r: lerp(0.03, 0, eo(clamp(lt / 2.0))) }; },
      draw(lt, d, t) {
        header(t);
        const pin = eob(seg(t, st + 0.1, st + 0.6)), fl = seg(t, T6.pub - 0.1, T6.pub + 0.5);
        const half = fl < 0.5 ? 1 - eo(fl * 2) : eo((fl - 0.5) * 2);
        if (fl > 0.2) K.spot(540, 0.8 * eo(seg(t, T6.pub, T6.pub + 0.5)));
        if (fl < 0.5) { ctx.save(); ctx.translate(540, DY); ctx.scale(Math.max(0.02, half) * pin, pin); K.glass(-DOCW / 2, -DOCH / 2, DOCW, DOCH, 36, { blur: 40, dy: 16, top: '#2A1B55', bot: '#150F32', edge: K.rgba(C.coral, 0.7) }); K.text('SYSTEM PROMPT', 0, -DOCH / 2 + 60, 30, C.coralLight, { ui: true, w: 800, align: 'center' }); K.eyeOff(0, 20, 1.5); ctx.restore(); }
        else drawDoc(t, { sx: Math.max(0.02, half), dy: -20 * Math.sin(Math.PI * seg(t, T6.pub + 0.25, T6.pub + 0.8)) });
        const c = seg(t, T6.pub + 0.3, T6.pub + 1.3); if (c > 0 && c < 1) K.chevrons(540, DY + DOCH / 2 - 120, t, (1 - c) * 0.9);
        chip('some are public', 540, 1440, t, T6.pub + 0.15, -0.04, 'eye');
      } });
    cue(st + 0.1, 'pop', { gain: 0.5 }); cue(T6.pub - 0.1, 'zip', { dur: 0.5, gain: 0.6 }); cue(T6.pub + 0.45, 'pop', { gain: 0.7 }); cue(T6.pub + 0.5, 'sparkle', { dur: 0.7, gain: 0.6 }); cue(T6.pub + 0.15, 'pop', { gain: 0.4 });
  }
  // ── 7b · anyone can read them ──
  {
    const st = T6.anyone - 0.1;
    add({ id: 'S12', at: st, note: 'a magnifier scans down the open page, line by line highlighted; sparkles on "read"; drifting push-in',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(600, 500, eio(p)), y: lerp(1020, 940, p), z: lerp(1.0, 1.12, eio(p)), r: lerp(0.015, -0.02, p) }; },
      draw(lt, d, t) {
        header(t);
        K.spot(540, 0.8);
        const sp = eio(seg(t, T6.anyone, T6.read + 0.3)), line = Math.min(6, Math.floor(sp * 7));
        drawDoc(t, { hiLine: sp > 0 ? line : -1 });
        const my = lerp(DY - DOCH / 2 + 150, DY - DOCH / 2 + 134 + 6 * 62, sp);
        K.magnifier(540 - 40 + Math.sin(sp * 9) * 60, my, eob(seg(t, T6.anyone - 0.2, T6.anyone + 0.15)), 1);
        K.burst(540, DY - 40, seg(t, T6.read, T6.read + 0.9), 10, 230, 17);
        chip('anyone can read', 540, 1440, t, T6.anyone, 0.04, 'eye', 1);
      } });
    cue(T6.anyone - 0.1, 'whoosh', { gain: 0.5 }); cue(T6.anyone, 'slide', { dur: 0.6, gain: 0.5 }); cue(T6.read, 'pop', { gain: 0.6 }); cue(T6.read + 0.05, 'sparkle', { dur: 0.8, gain: 0.7 });
  }

  // ── 8a · step four: you can add your own (a settings card) ──
  const SX0 = PX, SY0 = 640, SW = PW, SH = 560;
  const settings = (t, o = {}) => {
    K.glass(SX0, SY0, SW, SH, 44, { blur: 50, dy: 20, top: '#2D2358', bot: '#1F1745' });
    K.text('Settings', SX0 + 44, SY0 + 56, 40, C.paper);
    // ghost rows
    [0, 1].forEach((i) => { const y = SY0 + 120 + i * 84; rr(SX0 + 36, y, SW - 72, 64, 22); ctx.fillStyle = 'rgba(245,243,255,0.05)'; ctx.fill(); rr(SX0 + 64, y + 25, 200 + i * 60, 14, 7); ctx.fillStyle = K.rgba(C.violetLight, 0.22); ctx.fill(); });
  };
  {
    const st = cut(7);
    add({ id: 'S13', at: st, note: 'step 4 pill rises with chevrons; a settings card slides up, a plus button pops at "add"; low push camera',
      cam: (lt, d) => { const p = lt / d; return { x: 540, y: lerp(1120, 900, eo(clamp(lt / 1.8))), z: lerp(1.0, 1.1, eio(p)), r: lerp(0.0, 0.012, p) }; },
      draw(lt, d, t) {
        header(t);
        const sl = eo(seg(t, st + 0.25, st + 0.85));
        ctx.save(); ctx.translate(0, (1 - sl) * 700); ctx.globalAlpha *= clamp(sl * 2);
        settings(t);
        const pp = seg(t, T7.add - 0.05, T7.add + 0.35);
        if (pp > 0) { ctx.save(); ctx.translate(SX0 + SW / 2, SY0 + 390); ctx.scale(eob(pp), eob(pp)); rr(-300, -52, 600, 104, 40); const g = ctx.createLinearGradient(-300, 0, 300, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.fillStyle = g; ctx.fill(); K.text('+  Add your own', 0, 3, 42, C.white, { align: 'center' }); ctx.restore(); }
        ctx.restore();
        chip('many apps', 540, 1440, t, T7.many, -0.04, 'unlock');
      } });
    cue(st, 'zip', { dur: 0.4 }); cue(st + 0.5, 'thud', { gain: 0.5 }); cue(st + 0.25, 'whoosh', { gain: 0.5 }); cue(T7.many + 0.2, 'thud', { gain: 0.4 }); cue(T7.add, 'pop', { gain: 0.7 });
  }
  // ── 8b · typing your own custom instructions ──
  {
    const st = T7.usually - 0.08, msgTxt = 'Keep answers short and friendly';
    add({ id: 'S14', at: st, note: 'the button opens into a text field; a custom-instructions label writes on and the text types itself; step 4 unlocks, ring completes; side-slide camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(680, 540, eo(p)), y: lerp(1000, 900, eo(p)), z: 1.08, r: lerp(0.025, -0.01, p) }; },
      draw(lt, d, t) {
        header(t);
        settings(t);
        const op = eo(seg(t, T7.usually - 0.05, T7.usually + 0.4));
        const fy = lerp(SY0 + 340, SY0 + 300, op);
        ctx.save(); ctx.translate(SX0 + SW / 2, fy + 100); ctx.scale(1, op); ctx.translate(-(SX0 + SW / 2), -(fy + 100)); ctx.globalAlpha *= op;
        rr(SX0 + 36, fy, SW - 72, 200, 28); ctx.fillStyle = K.rgba(C.deep, 0.9); ctx.fill(); ctx.strokeStyle = K.rgba(C.violetLight, 0.6 + 0.4 * Math.sin(t * 5)); ctx.lineWidth = 4; ctx.stroke();
        ctx.restore();
        const lp = seg(t, T7.custom - 0.1, T7.instr + 0.3);
        if (op > 0.9) {
          const lab = 'Custom instructions'; K.text(lab.slice(0, Math.round(lab.length * lp)), SX0 + 64, fy + 44, 28, C.violetLight, { ui: true, w: 800 });
          const tp = seg(t, T7.usually + 0.35, T7.instr + 0.2), n = Math.round(msgTxt.length * eio(tp)), shown = msgTxt.slice(0, n);
          K.text(shown, SX0 + 64, fy + 118, 38, C.paper, { ui: true, w: 700 });
          ctx.save(); ctx.font = '700 38px Inter'; const cw = ctx.measureText(shown).width; ctx.restore();
          if (Math.floor(t * 3) % 2 === 0) { ctx.fillStyle = C.coral; ctx.fillRect(SX0 + 68 + cw, fy + 92, 4, 52); }
        }
        chip('your own rules', 540, 1440, t, T7.custom, 0.04, 'pen', 2);
      } });
    cue(T7.usually - 0.05, 'pop', { gain: 0.5 }); cue(T7.usually + 0.35, 'tock', { gain: 0.3 }); for (let k = 0; k < 7; k++) cue(T7.usually + 0.55 + k * 0.28, 'tock', { gain: 0.22 });
    cue(T7.custom, 'pop', { gain: 0.5 }); cue(UT[3], 'pop', { gain: 0.9 }); cue(UT[3] + 0.02, 'sparkle', { dur: 0.9, gain: 0.8 });
  }

  // ── 9 · loop back to the hook ──
  {
    const st = cut(8);
    add({ id: 'S15', at: st, note: 'ring complete; Pip; the hidden card above an empty hello again; magnifier points at the card; "who spoke first?" chip; pull-out camera',
      cam: (lt, d) => { const p = lt / d; return { x: lerp(480, 540, eo(p)), y: lerp(840, 920, p), z: lerp(1.22, 1.0, eo(clamp(lt / 2.2))), r: lerp(0.025, 0, eo(clamp(lt / 2.0))) }; },
      draw(lt, d, t) {
        header(t, { final: true, noPills: true });
        const pop = eob(seg(lt, 0.0, 0.5));
        K.pip(860, lerp(520, 372, eo(seg(lt, 0.0, 0.5))), 0.62 * pop, { t, look: -0.5, lookY: 0.8, happy: lt > 1.0 ? 1 : 0, wave: seg(lt, 0.3, 0.6) * (lt < 1.4 ? 1 : 0) });
        K.panel(PX, PY, PW, PH, {}); inputBar();
        ctx.save(); K.clipRR(PX, PY, PW, PH);
        sysCard(t, { hide: 1, label: 'SYSTEM PROMPT', rim: 0.3 + 0.3 * Math.sin(t * 4) });
        const hp = seg(t, T8.hello - 0.2, T8.hello + 0.3); K.msg('Hello!', UEDGE, 870, { side: 'u', s: eob(hp), a: clamp(hp * 2) });
        ctx.restore();
        const mp = seg(t, T8.who - 0.2, T8.who + 0.15), mv = eio(seg(t, T8.who, T8.spoken));
        K.magnifier(lerp(PX + PW - 120, PX + 470, mv), lerp(870, CY + 100, mv), eob(mp), 1);
        const q = seg(t, T8.who, T8.who + 0.4);
        if (q > 0) { ctx.save(); ctx.translate(540, 1440); ctx.scale(eob(q), eob(q)); ctx.font = '800 46px Sora'; const w = ctx.measureText('who spoke first?').width + 100; const g = ctx.createLinearGradient(-w / 2, 0, w / 2, 0); g.addColorStop(0, C.violet); g.addColorStop(1, C.coral); ctx.shadowColor = 'rgba(8,5,30,0.6)'; ctx.shadowBlur = 30; ctx.shadowOffsetY = 12; rr(-w / 2, -50, w, 100, 34); ctx.fillStyle = g; ctx.fill(); ctx.shadowColor = 'transparent'; K.text('who spoke first?', 0, 3, 46, C.white, { align: 'center' }); ctx.restore(); }
        K.burst(PX + PW / 2, PY + 120, seg(t, T8.spoken, T8.spoken + 0.9), 10, 220, 41);
        K.burst(150, 330, seg(t, 0.2, 1.0), 8, 120, 31);
      } });
    cue(st, 'pop', { gain: 0.6 }); cue(st + 0.1, 'sparkle', { dur: 0.7, gain: 0.5 }); cue(T8.hello, 'pop', { gain: 0.5 }); cue(T8.who, 'pop', { gain: 0.7 }); cue(T8.who, 'slide', { dur: 0.5, gain: 0.4 }); cue(T8.spoken, 'sparkle', { dur: 0.9, gain: 0.7 }); cue(T8.spoken + 0.05, 'pop', { gain: 0.5 });
  }

  return { shots: S, cues: CUES };
}
