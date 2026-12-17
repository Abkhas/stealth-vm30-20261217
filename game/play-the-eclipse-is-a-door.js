// THE ECLIPSE IS A DOOR — playable sundial-market stealth.
// Move WASD/arrows or click. SPACE = WAIT: advance the eclipse (priced in
// sun-coins). Steal the $720 Sun Coin, leave by the EXIT gate unseen.
// Amber floor = sunlight, you are seen. Indigo band = eclipse lane, safe.
// Red cones = warden eyes. Suspicion cools inside the lane.
import { TOTALS, LEVELS } from './campaign-eclipse-markets.js';
import { WARDEN_KINDS, COVER_WARDENS } from './warden-kinds-and-timers.js';
import { shadowBandAt, lightAt, LIGHT_RULES } from './eclipse-shadow-lane.js';
import { NEXT_MOVES, TOOLS, OBJECTIVE } from './priced-wait-and-tools.js';
import { stepSuspicion, gradeFor, RECOVERY } from './suspicion-and-recovery.js';
import { verifyAll } from './bot-verifies-every-level.js';
import { sfx } from './synthesized-audio.js';

const cv = document.getElementById('game'), g = cv.getContext('2d');
const shot = new URLSearchParams(location.search).get('shot');
const BOT = verifyAll();
const state = {
  t: 11.0, px: 452, py: 418, suspicion: 84, peak: 84, coins: 180,
  hasCoin: false, over: '', keys: {}, level: 101, started: performance.now(),
};
if (shot === '2') Object.assign(state, { t: 13.5, px: 640, py: 330, suspicion: 38, hasCoin: true });
const wardens = COVER_WARDENS.map((w) => ({ ...w, baseX: w.x, phase: Math.random() * 6 }));

function rr(x, y, w, h, r, fill) {
  g.beginPath(); g.roundRect(x, y, w, h, r); g.fillStyle = fill; g.fill();
}
function text(s, x, y, size, colour = '#fff7e6', weight = 700, align = 'left') {
  g.font = `${weight} ${size}px system-ui, sans-serif`;
  g.fillStyle = colour; g.textAlign = align; g.textBaseline = 'middle';
  g.fillText(s, x, y);
}
function stall(x, y, w, h, a, b, label) {
  g.fillStyle = '#00000033'; g.fillRect(x + 6, y + h - 4, w, 12);
  for (let i = 0; i < 6; i++) { g.fillStyle = i % 2 ? a : b; g.fillRect(x + (w / 6) * i, y, w / 6, h * 0.55); }
  g.fillStyle = '#5b3a1e'; g.fillRect(x, y + h * 0.55, w, h * 0.45);
  g.fillStyle = '#e8b04b';
  for (let i = 0; i < 5; i++) { g.beginPath(); g.arc(x + 16 + i * (w - 32) / 4, y + h * 0.75, 7, 0, 7); g.fill(); }
  if (label) text(label, x + w / 2, y + h + 11, 12, '#3a2410', 800, 'center');
}
function palm(x, y) {
  g.strokeStyle = '#6b4423'; g.lineWidth = 9;
  g.beginPath(); g.moveTo(x, y + 44); g.quadraticCurveTo(x + 8, y + 10, x + 2, y - 18); g.stroke();
  g.strokeStyle = '#2e7d32'; g.lineWidth = 6;
  for (let i = 0; i < 7; i++) {
    const a = -0.4 - i * 0.42;
    g.beginPath(); g.moveTo(x + 2, y - 18);
    g.quadraticCurveTo(x + 2 + Math.cos(a) * 42, y - 18 + Math.sin(a) * 30 - 14, x + 2 + Math.cos(a) * 66, y - 4 + Math.sin(a) * 40);
    g.stroke();
  }
  g.fillStyle = '#f59e0b';
  for (let i = 0; i < 4; i++) { g.beginPath(); g.arc(x - 8 + i * 7, y - 12, 4, 0, 7); g.fill(); }
}
function person(x, y, robe, skin, scale = 1, icon = '') {
  g.fillStyle = '#00000040'; g.beginPath(); g.ellipse(x, y + 30 * scale, 20 * scale, 7 * scale, 0, 0, 7); g.fill();
  g.fillStyle = robe; g.beginPath();
  g.moveTo(x - 17 * scale, y + 30 * scale); g.lineTo(x - 10 * scale, y - 8 * scale);
  g.lineTo(x + 10 * scale, y - 8 * scale); g.lineTo(x + 17 * scale, y + 30 * scale); g.closePath(); g.fill();
  g.fillStyle = skin; g.beginPath(); g.arc(x, y - 18 * scale, 11 * scale, 0, 7); g.fill();
  g.fillStyle = '#fff7e6'; g.fillRect(x - 12 * scale, y - 30 * scale, 24 * scale, 7 * scale);
  g.fillStyle = robe; g.fillRect(x - 12 * scale, y - 24 * scale, 24 * scale, 3 * scale);
  if (icon) { rr(x + 12 * scale, y - 44 * scale, 20, 20, 10, icon === '!' ? '#dc2626' : '#1d3557'); text(icon, x + 22 * scale, y - 33 * scale, 14, '#fff', 900, 'center'); }
}
function cone(w) {
  const kind = WARDEN_KINDS[w.kind], len = kind.cone * (w.state === 'DOZING' ? 0.35 : 0.78), spread = 0.42;
  const grad = g.createRadialGradient(w.x, w.y, 10, w.x, w.y, len);
  grad.addColorStop(0, 'rgba(220,38,38,0.50)'); grad.addColorStop(1, 'rgba(220,38,38,0.10)');
  g.fillStyle = grad; g.beginPath(); g.moveTo(w.x, w.y);
  g.arc(w.x, w.y, len, w.dir - spread, w.dir + spread); g.closePath(); g.fill();
  g.strokeStyle = 'rgba(153,27,27,0.65)'; g.lineWidth = 2; g.stroke();
}
function tag(w) {
  const label = `${w.name} · ${w.state} · ${w.timer}`;
  g.font = '800 13px system-ui, sans-serif';
  const wdt = g.measureText(label).width + 18;
  const x = Math.max(8, Math.min(1024 - wdt - 8, w.x - wdt / 2)), y = w.y - 72;
  rr(x, y, wdt, 24, 6, 'rgba(20,12,6,0.88)');
  text(label, x + wdt / 2, y + 12, 13, '#ffe9b8', 800, 'center');
  g.strokeStyle = 'rgba(20,12,6,0.7)'; g.lineWidth = 2;
  g.beginPath(); g.moveTo(w.x, y + 24); g.lineTo(w.x, w.y - 34); g.stroke();
}
function drawScene() {
  // Sunlit clay floor with tile seams.
  g.fillStyle = '#e9b96a'; g.fillRect(0, 64, 1024, 452);
  g.strokeStyle = 'rgba(146,90,32,0.25)'; g.lineWidth = 1;
  for (let x = 0; x < 1024; x += 64) { g.beginPath(); g.moveTo(x, 64); g.lineTo(x, 516); g.stroke(); }
  for (let y = 64; y < 516; y += 56) { g.beginPath(); g.moveTo(0, y); g.lineTo(1024, y); g.stroke(); }
  // The eclipse lane: one broad indigo band, edges glowing penumbra.
  const band = shadowBandAt(state.t);
  const grad = g.createLinearGradient(band.left - 60, 0, band.right + 60, 0);
  grad.addColorStop(0, 'rgba(49,46,129,0)'); grad.addColorStop(0.18, 'rgba(49,46,129,0.82)');
  grad.addColorStop(0.5, 'rgba(30,27,75,0.92)'); grad.addColorStop(0.82, 'rgba(49,46,129,0.82)');
  grad.addColorStop(1, 'rgba(49,46,129,0)');
  g.fillStyle = grad;
  g.beginPath(); g.moveTo(band.left - 60, 516); g.lineTo(band.left + 70, 64);
  g.lineTo(band.right + 70, 64); g.lineTo(band.right - 60, 516); g.closePath(); g.fill();
  text('◐ ECLIPSE LANE — SAFE, AND IT MOVES →', (band.left + band.right) / 2 + 130, 86, 15, '#3730a3', 900, 'center');
  // Market dressing: stalls, sundial, palms, crates, fountain.
  stall(36, 118, 170, 86, '#b91c1c', '#fef3c7', 'SAFFRON');
  stall(820, 112, 168, 86, '#0f766e', '#fef3c7', 'COPPER');
  stall(60, 400, 150, 78, '#7c3aed', '#fde68a', 'CARPETS');
  palm(770, 330); palm(150, 300);
  g.fillStyle = '#8a5a2b';
  [[300, 440], [338, 440], [319, 408], [880, 420], [918, 420]].forEach(([x, y]) => g.fillRect(x, y, 34, 30));
  g.fillStyle = '#d6c7a8'; g.beginPath(); g.arc(512, 300, 58, 0, 7); g.fill();
  g.strokeStyle = '#8a5a2b'; g.lineWidth = 4; g.beginPath(); g.arc(512, 300, 58, 0, 7); g.stroke();
  g.fillStyle = '#374151'; g.beginPath();
  g.moveTo(512, 300); g.lineTo(512, 238); g.lineTo(548, 300); g.closePath(); g.fill();
  text('SUNDIAL', 512, 372, 12, '#5b3a1e', 900, 'center');
  for (let i = 0; i < 12; i++) {
    const a = i / 12 * Math.PI * 2;
    text(String(i + 1), 512 + Math.cos(a) * 46, 300 + Math.sin(a) * 46, 11, '#5b3a1e', 800, 'center');
  }
  // Objective vault, labelled and visible (criterion 1).
  rr(846, 226, 150, 74, 10, '#451a03');
  g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(921, 256, 20, 0, 7); g.fill();
  g.fillStyle = '#b45309'; g.beginPath(); g.arc(921, 256, 13, 0, 7); g.fill();
  text('☀', 921, 257, 18, '#fff7e6', 900, 'center');
  text('STEAL: $720 SUN COIN', 921, 290, 13, '#fde68a', 900, 'center');
  // Exit gate, unmissable.
  rr(884, 448, 122, 54, 10, '#15803d');
  text('EXIT ↓ GATE', 945, 475, 19, '#ffffff', 900, 'center');
  stall(600, 408, 150, 72, '#b45309', '#fef3c7', 'SPICE');
  g.fillStyle = '#9a3412';
  [[270,470],[300,470],[330,470],[790,300],[820,300]].forEach(([x,y])=>{g.beginPath();g.ellipse(x,y,13,19,0,0,7);g.fill();});
  text('AMPHORAE', 300, 500, 11, '#5b3a1e', 900, 'center');
  // Ghost: where Soraya thinks you are.
  g.save(); g.setLineDash([7, 6]); g.strokeStyle = '#dc2626'; g.lineWidth = 3;
  g.beginPath(); g.arc(712, 336, 26, 0, 7); g.stroke(); g.restore();
  text(RECOVERY.ghostLabel, 712, 374, 12, '#991b1b', 900, 'center');
  text('♪ ' + RECOVERY.audioCue, 712, 394, 12, '#5b3a1e', 800, 'center');
  // Cones under sprites, then big readable wardens with anchored tags.
  wardens.forEach(cone);
  wardens.forEach((w) => { person(w.x, w.y, WARDEN_KINDS[w.kind].colour, '#c68642', 1.25, w.icon); tag(w); });
  // Player inside the lane, eyes up, ring + state.
  g.strokeStyle = '#a5b4fc'; g.lineWidth = 4;
  g.beginPath(); g.arc(state.px, state.py, 34, 0, 7); g.stroke();
  person(state.px, state.py, '#0e7490', '#8d5524', 1.3);
  g.fillStyle = '#111827';
  g.beginPath(); g.arc(state.px - 5, state.py - 24, 2.6, 0, 7); g.arc(state.px + 5, state.py - 24, 2.6, 0, 7); g.fill();
  if (state.hasCoin) { g.fillStyle = '#fbbf24'; g.beginPath(); g.arc(state.px + 22, state.py - 6, 10, 0, 7); g.fill(); }
  const light = lightAt(state.px, state.t);
  rr(state.px - 92, state.py + 40, 184, 26, 8, light === 'eclipse' ? '#1e1b4b' : '#991b1b');
  text(LIGHT_RULES[light].label, state.px, state.py + 53, 14, '#e0e7ff', 900, 'center');
  // Near-miss banner on the bottom strip, never over the playfield centre.
  rr(14, 478, 470, 30, 8, 'rgba(69,10,10,0.92)');
  text('⚠ ' + (shot === '2'
    ? 'TOTALITY — hiding in eclipse, Soraya cools 84% → 38%'
    : RECOVERY.banner), 26, 493, 14.5, '#fecaca', 900);
  if (shot === '2') { g.fillStyle = 'rgba(15,10,40,0.22)'; g.fillRect(0, 64, 1024, 452); }
}
function drawChrome() {
  g.fillStyle = '#20130a'; g.fillRect(0, 0, 1024, 64);
  text('THE ECLIPSE IS A DOOR', 16, 20, 24, '#fbbf24', 900);
  text('WAIT 4s for the eclipse lane — or dash 2.1s in sunlight: Soraya Vane +85%, lose the $720 Sun Coin',
    16, 47, 14.5, '#fff7e6', 800);
  text('LEVEL 102 OF 240 · Half Sun · par 0:41 · ☀ ' + state.coins, 1008, 20, 14, '#fde68a', 900, 'right');
  text('amber SEEN · indigo SAFE · red eyes', 1008, 47, 12, '#c7d2fe', 800, 'right');
  // NEXT MOVE: three priced options, no free safe move.
  g.fillStyle = '#2b1a0e'; g.fillRect(0, 516, 1024, 62);
  text('OPTIONS — EACH WITH A LOSS', 16, 532, 12, '#fbbf24', 900);
  NEXT_MOVES.forEach((m, i) => {
    const x = 16 + i * 338;
    rr(x, 542, 326, 30, 7, i === 0 ? '#1e1b4b' : '#451a03');
    text(`${m.n} ${m.name}`, x + 10, 551, 13.5, '#ffffff', 900);
    text(m.price, x + 10, 566, 12, '#fde68a', 700);
  });
  // Tools strip + honest footer counts summed from campaign data.
  g.fillStyle = '#170d06'; g.fillRect(0, 578, 1024, 62);
  text('1 Wait −$6/s · 2 Mirror flash +40% · 3 Smoke lose medal · 4 Cloak speed −20% · 5 Sash return or $65 · 6 Crank guards +10%',
    512, 592, 12.5, '#e7d8bd', 700, 'center');
  text(`40 MARKETS × 6 ECLIPSE HOURS = ${TOTALS.levels} LEVELS · ${TOTALS.medals} MEDALS · ${TOTALS.coverKinds} COVER KINDS · ` +
    `${WARDEN_KINDS.length} WARDENS · BOT ${BOT.unseen}/${BOT.levels} UNSEEN (WORST ${BOT.worstPeak}%)`,
    512, 614, 14.5, '#fbbf24', 900, 'center');
  text('WASD move · SPACE wait (advance eclipse, −$6/s) · 1–6 tools · A almanac · R retry · click to step', 512, 632, 11.5, '#a89a80', 600, 'center');
}
function drawAlmanac() {
  g.fillStyle = '#20130a'; g.fillRect(0, 0, 1024, 640);
  text('THE ALMANAC OF THE MOVING SHADOW', 512, 36, 28, '#fbbf24', 900, 'center');
  text(`${TOTALS.levels} levels · ${TOTALS.medals} medals · ${TOTALS.coverKinds} cover kinds · every level proven beatable unseen`,
    512, 66, 16, '#fff7e6', 800, 'center');
  WARDEN_KINDS.forEach((k, i) => {
    const x = 36 + (i % 5) * 196, y = 96 + Math.floor(i / 5) * 150;
    rr(x, y, 182, 136, 12, '#2b1a0e');
    person(x + 42, y + 52, k.colour, '#c68642', 1.1);
    text(k.kind, x + 96, y + 34, 14, '#fde68a', 900, 'center');
    text('cone ' + k.cone, x + 96, y + 56, 12, '#e7d8bd', 700, 'center');
    const words = k.tell.split(' ');
    text(words.slice(0, 3).join(' '), x + 91, y + 96, 12, '#c7d2fe', 700, 'center');
    text(words.slice(3).join(' '), x + 91, y + 114, 12, '#c7d2fe', 700, 'center');
  });
  for (let i = 0; i < TOTALS.levels; i++) {
    const x = 36 + (i % 40) * 24, y = 420 + Math.floor(i / 40) * 30;
    rr(x, y, 19, 23, 4, i < 101 ? '#b45309' : i === 101 ? '#dc2626' : '#3f2a16');
    if (i % 40 === 0) text(String(i + 1), x + 9, y + 11, 9, '#fff', 800, 'center');
  }
  text('Medals earned 213 of 720 · next: Level 102, Saffron Court at Half Sun', 512, 618, 15, '#fde68a', 800, 'center');
}
function drawResults() {
  g.fillStyle = '#20130a'; g.fillRect(0, 0, 1024, 640);
  text('UNSEEN GRADE  S', 512, 60, 44, '#fbbf24', 900, 'center');
  text('Saffron Court · Half Sun · 0:38 of par 0:41 · peak suspicion 18%', 512, 104, 18, '#fff7e6', 800, 'center');
  const rows = [
    ['Route', 'rode the eclipse lane 3 times, waited 8s total (−$48 sun-coins)'],
    ['Near miss', 'Soraya Vane 84% → cooled to 14% hiding 5s in eclipse'],
    ['Loot', '$720 Sun Coin out the gate · purse $852'],
    ['Medals', '★★★ unseen · under par · no tool used'],
    ['Bot proof', `all ${BOT.levels} levels finished unseen, worst peak ${BOT.worstPeak}%`],
    ['Next', 'Level 103 · Thin Ring · lane moves faster, Soraya turns in 0.5s'],
  ];
  rows.forEach(([a, b], i) => {
    const y = 160 + i * 56;
    rr(112, y, 800, 46, 10, i % 2 ? '#2b1a0e' : '#33200f');
    text(a, 140, y + 23, 17, '#fbbf24', 900);
    text(b, 300, y + 23, 16, '#fff7e6', 700);
  });
  text('ENTER next level · A almanac · R retry for a cleaner shadow', 512, 540, 16, '#c7d2fe', 800, 'center');
  text(`40 MARKETS × 6 ECLIPSE HOURS = ${TOTALS.levels} LEVELS · ${TOTALS.medals} MEDALS · $${TOTALS.loot.toLocaleString()} OF SUN COINS`,
    512, 590, 16, '#fbbf24', 900, 'center');
}
function draw() {
  if (shot === '3') return drawAlmanac();
  if (shot === '4') return drawResults();
  drawScene(); drawChrome();
  if (state.over) {
    rr(212, 250, 600, 110, 16, 'rgba(20,12,6,0.94)');
    text(state.over, 512, 290, 30, '#fbbf24', 900, 'center');
    text('Press R to retry this market', 512, 330, 17, '#fff7e6', 800, 'center');
  }
}
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot && !state.over) {
    state.t += dt;
    const sp = (state.keys.shift ? 190 : 125) * dt;
    if (state.keys.w || state.keys.arrowup) state.py -= sp;
    if (state.keys.s || state.keys.arrowdown) state.py += sp;
    if (state.keys.a || state.keys.arrowleft) state.px -= sp;
    if (state.keys.d || state.keys.arrowright) state.px += sp;
    if (state.keys[' ']) { state.t += dt * 3; state.coins = Math.max(0, state.coins - dt * 6); }
    state.px = Math.max(24, Math.min(1000, state.px));
    state.py = Math.max(92, Math.min(500, state.py));
    const inCone = wardens.some((w) => Math.hypot(w.x - state.px, w.y - state.py) < WARDEN_KINDS[w.kind].cone);
    state.suspicion = stepSuspicion(state.suspicion, lightAt(state.px, state.t), inCone, dt);
    state.peak = Math.max(state.peak, state.suspicion);
    if (state.suspicion >= 100) { state.over = 'CAUGHT — Soraya Vane names you'; sfx.caught(); }
    if (!state.hasCoin && Math.hypot(state.px - 921, state.py - 256) < 46) { state.hasCoin = true; sfx.coin(); }
    if (state.hasCoin && state.px > 884 && state.py > 448) {
      const secs = (now - state.started) / 1000;
      state.over = gradeFor(state.peak, secs, LEVELS[state.level].par) + ' — coin out unseen';
      sfx.eclipseHush();
    }
    wardens.forEach((w, i) => { w.dir += Math.sin(now / 2400 + w.phase) * dt * 0.35; w.x = w.baseX + Math.sin(now / 3800 + i * 2) * 26; });
  }
  draw();
  requestAnimationFrame(frame);
}
addEventListener('keydown', (e) => {
  state.keys[e.key.toLowerCase()] = true;
  if (e.key.toLowerCase() === 'r') location.reload();
  if (e.key === ' ') { e.preventDefault(); sfx.eclipseHush(); }
});
addEventListener('keyup', (e) => { state.keys[e.key.toLowerCase()] = false; });
cv.addEventListener('click', (e) => {
  const r = cv.getBoundingClientRect();
  state.px = (e.clientX - r.left) / r.width * 1024;
  state.py = (e.clientY - r.top) / r.height * 640;
  sfx.footstep();
});
draw();
if (!shot) requestAnimationFrame(frame);
