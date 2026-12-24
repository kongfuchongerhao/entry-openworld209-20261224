// SALTFALL ATLAS — engine, art and HUD in one authored file (B route).
// Walk or sail a 3600x2600 open world: light six beacons, recover
// twelve chart fragments, hear four talkers, close the atlas at the
// Observatory. WASD/arrows move, Shift sprints, E interacts, M chart,
// click anywhere to draw your route across the flats.
import { WORLD, LANDMARKS, NPCS, ROAD, QUESTS, buildScatter } from './world.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;
const clamp = (v, lo, hi) => Math.max(lo, Math.min(hi, v));
const dist = (ax, ay, bx, by) => Math.hypot(ax - bx, ay - by);

const s = {
  t: 0, scatter: buildScatter(),
  hero: { x: 760, y: 700, face: -0.7, moving: false },
  skiff: { x: 880, y: 780, face: -0.7 },
  aboard: false, stamina: 1, lit: new Set(), fragments: 0,
  talked: new Set(), waypoint: { x: 1620, y: 420 },
  dialogue: null, toast: '', toastUntil: 0, mapOpen: false, won: false,
  keys: new Set(), cam: { x: 0, y: 0 },
};
function toast(msg) { s.toast = msg; s.toastUntil = s.t + 3.6; }
const nearBeacon = () => LANDMARKS.find((l) => l.beacon && !s.lit.has(l.id) && dist(s.hero.x, s.hero.y, l.x + 58, l.y + 18) < 120);
const nearNpc = () => NPCS.find((n) => dist(s.hero.x, s.hero.y, n.x, n.y) < 96);

function checkWin() {
  const obs = LANDMARKS.find((l) => l.id === 'observatory');
  if (!s.won && s.lit.size >= 6 && s.fragments >= 12 && s.talked.size >= 4 && dist(s.hero.x, s.hero.y, obs.x, obs.y) < 240) {
    s.won = true; toast('The atlas is whole.');
  }
}
function interact() {
  if (s.dialogue) {
    const d = s.dialogue;
    if (d.step + 1 < d.lines.length) { d.step++; d.line = d.lines[d.step]; }
    else { s.talked.add(d.name); s.dialogue = null; toast(`Heard out: ${d.name} (${s.talked.size}/4)`); }
    return;
  }
  const npc = nearNpc(), beacon = nearBeacon();
  if (npc && !s.aboard) { s.dialogue = { name: npc.name, lines: npc.lines, step: 0, line: npc.lines[0] }; return; }
  if (beacon && !s.aboard) { s.lit.add(beacon.id); toast(`Beacon lit: ${beacon.name} (${s.lit.size}/6)`); checkWin(); return; }
  if (s.aboard) { s.aboard = false; s.hero.x = s.skiff.x + 44; s.hero.y = s.skiff.y + 30; toast('Stepped off the skiff. The salt crunches.'); }
  else if (dist(s.hero.x, s.hero.y, s.skiff.x, s.skiff.y) < 130) { s.aboard = true; toast('Aboard. WASD sails her; E steps off.'); }
}
function update(dt) {
  s.t += dt;
  let dx = (s.keys.has('d') || s.keys.has('arrowright') ? 1 : 0) - (s.keys.has('a') || s.keys.has('arrowleft') ? 1 : 0);
  let dy = (s.keys.has('s') || s.keys.has('arrowdown') ? 1 : 0) - (s.keys.has('w') || s.keys.has('arrowup') ? 1 : 0);
  const len = Math.hypot(dx, dy);
  s.hero.moving = len > 0 && !s.dialogue && !s.mapOpen;
  if (s.hero.moving) {
    dx /= len; dy /= len;
    const sprint = s.keys.has('shift') && s.stamina > 0.02;
    const speed = s.aboard ? 430 : sprint ? 330 : 205;
    if (sprint && !s.aboard) s.stamina = Math.max(0, s.stamina - dt * 0.32);
    s.hero.x = clamp(s.hero.x + dx * speed * dt, 40, WORLD.w - 40);
    s.hero.y = clamp(s.hero.y + dy * speed * dt, 40, WORLD.h - 40);
    s.hero.face = Math.atan2(dy, dx);
    if (s.aboard) { s.skiff.x = s.hero.x; s.skiff.y = s.hero.y; s.skiff.face = s.hero.face; }
    if (s.waypoint && dist(s.hero.x, s.hero.y, s.waypoint.x, s.waypoint.y) < 46) { s.waypoint = null; toast('Route walked. Click to draw another.'); }
  }
  if (!s.keys.has('shift')) s.stamina = Math.min(1, s.stamina + dt * 0.22);
  for (const f of s.scatter.fragments) {
    if (!f.taken && dist(s.hero.x, s.hero.y, f.x, f.y) < 52) { f.taken = true; s.fragments++; toast(`Chart fragment recovered (${s.fragments}/12)`); }
  }
  checkWin();
  s.cam.x = clamp(s.hero.x - 640, 0, WORLD.w - 1280);
  s.cam.y = clamp(s.hero.y - 360, 0, WORLD.h - 720);
}

// ---- art ----------------------------------------------------------
const X = (wx) => wx - s.cam.x, Y = (wy) => wy - s.cam.y;
const onScreen = (x, y, m = 220) => x > -m && x < 1280 + m && y > -m && y < 720 + m;
function poly(pts, fill) { ctx.fillStyle = fill; ctx.beginPath(); pts.forEach(([x, y], i) => i ? ctx.lineTo(x, y) : ctx.moveTo(x, y)); ctx.closePath(); ctx.fill(); }
function ellipse(x, y, rx, ry, fill) { ctx.fillStyle = fill; ctx.beginPath(); ctx.ellipse(x, y, rx, ry, 0, 0, 6.29); ctx.fill(); }
function label(text, x, y, size = 15, color = '#f4ead2') {
  ctx.font = `700 ${size}px Georgia, serif`; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(18,40,44,0.72)';
  const w = ctx.measureText(text).width + 18;
  ctx.beginPath(); ctx.roundRect(x - w / 2, y - size - 6, w, size + 13, 7); ctx.fill();
  ctx.fillStyle = color; ctx.fillText(text, x, y + 2);
}
function drawGround() {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#e8d9ae'); g.addColorStop(0.55, '#dfc491'); g.addColorStop(1, '#cdb27e');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  for (const p of s.scatter.pools) { const x = X(p.x), y = Y(p.y); if (onScreen(x, y, 320)) { ellipse(x, y, p.rx, p.ry, 'rgba(84,164,168,0.55)'); ellipse(x, y, p.rx * 0.72, p.ry * 0.66, 'rgba(126,196,196,0.5)'); } }
  ctx.strokeStyle = 'rgba(244,234,210,0.85)'; ctx.lineWidth = 26; ctx.lineJoin = 'round'; ctx.lineCap = 'round';
  ctx.beginPath(); ROAD.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke();
  ctx.strokeStyle = 'rgba(166,61,46,0.35)'; ctx.lineWidth = 2; ctx.setLineDash([4, 14]);
  ctx.beginPath(); ROAD.forEach(([x, y], i) => i ? ctx.lineTo(X(x), Y(y)) : ctx.moveTo(X(x), Y(y))); ctx.stroke(); ctx.setLineDash([]);
  for (const r of s.scatter.rocks) { const x = X(r.x), y = Y(r.y); if (onScreen(x, y)) ellipse(x, y, r.r, r.r * 0.55, 'rgba(120,104,78,0.8)'); }
  ctx.strokeStyle = 'rgba(122,140,74,0.8)'; ctx.lineWidth = 2;
  for (const gr of s.scatter.grass) { const x = X(gr.x), y = Y(gr.y); if (onScreen(x, y, 40)) { ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 3, y - 11); ctx.moveTo(x + 5, y); ctx.lineTo(x + 9, y - 9); ctx.stroke(); } }
}
function drawPalm(p) {
  const x = X(p.x), y = Y(p.y); if (!onScreen(x, y)) return;
  const sway = Math.sin(s.t * 1.3 + p.x * 0.01) * 4, h = 64 * p.s;
  ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 6; ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + 8, y - h * 0.6, x + sway, y - h); ctx.stroke();
  ctx.strokeStyle = '#4e7d4a'; ctx.lineWidth = 4;
  for (let i = 0; i < 6; i++) { const a = -2.7 + i * 0.55; ctx.beginPath(); ctx.moveTo(x + sway, y - h); ctx.quadraticCurveTo(x + sway + Math.cos(a) * 34 * p.s, y - h + Math.sin(a) * 20 - 8, x + sway + Math.cos(a) * 52 * p.s, y - h + Math.sin(a) * 34 + 14); ctx.stroke(); }
}
function drawCrystal(c) {
  const x = X(c.x), y = Y(c.y); if (!onScreen(x, y)) return;
  const h = 74 * c.s;
  poly([[x - 13 * c.s, y], [x, y - h], [x + 13 * c.s, y]], 'rgba(150,210,220,0.85)');
  poly([[x, y - h], [x + 13 * c.s, y], [x + 3 * c.s, y]], 'rgba(90,160,180,0.8)');
}
function drawFragment(f) {
  if (f.taken) return;
  const x = X(f.x), y = Y(f.y) + Math.sin(s.t * 2.4 + f.x) * 5; if (!onScreen(x, y)) return;
  ellipse(x, y + 16, 20, 6, 'rgba(90,70,40,0.35)');
  poly([[x - 17, y - 12], [x + 15, y - 16], [x + 18, y + 11], [x - 13, y + 14]], '#f4ead2');
  ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 2; ctx.setLineDash([5, 4]);
  ctx.beginPath(); ctx.moveTo(x - 11, y + 6); ctx.quadraticCurveTo(x, y - 9, x + 12, y - 4); ctx.stroke(); ctx.setLineDash([]);
  ellipse(x + 12, y - 4, 3.4, 3.4, '#a63d2e');
}
function beaconGlow(x, y, lit) {
  if (!lit) return;
  const g = ctx.createRadialGradient(x, y, 4, x, y, 130);
  g.addColorStop(0, 'rgba(255,217,100,0.75)'); g.addColorStop(1, 'rgba(255,217,100,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 130, 0, 6.29); ctx.fill();
}
function drawLandmark(lm) {
  const x = X(lm.x), y = Y(lm.y); if (!onScreen(x, y, 340)) return;
  const lit = s.lit.has(lm.id);
  ellipse(x + 30, y + 66, 96, 20, 'rgba(90,70,40,0.28)');
  if (lm.kind === 'lighthouse') {
    poly([[x - 26, y + 64], [x - 15, y - 118], [x + 17, y - 118], [x + 28, y + 64]], '#f4ead2');
    poly([[x - 22, y + 18], [x + 24, y + 18], [x + 26, y + 46], [x - 24, y + 46]], '#a63d2e');
    poly([[x - 18, y - 62], [x + 20, y - 62], [x + 21, y - 34], [x - 19, y - 34]], '#a63d2e');
    ctx.fillStyle = '#24383c'; ctx.fillRect(x - 17, y - 140, 36, 24);
    ellipse(x + 1, y - 128, 9, 9, lit ? '#ffd964' : '#8aa0a4');
    poly([[x - 22, y - 140], [x + 1, y - 168], [x + 24, y - 140]], '#24383c');
    beaconGlow(x + 1, y - 128, lit);
  } else if (lm.kind === 'observatory') {
    ctx.fillStyle = '#e6dcc2'; ctx.fillRect(x - 62, y - 30, 124, 94);
    ctx.beginPath(); ctx.arc(x, y - 30, 62, Math.PI, 0); ctx.fillStyle = '#37555c'; ctx.fill();
    ctx.fillRect(x - 8, y - 108, 16, 44);
    ctx.save(); ctx.translate(x, y - 88); ctx.rotate(-0.6); ctx.fillStyle = '#d9a441'; ctx.fillRect(0, -7, 86, 14); ctx.restore();
    ellipse(x, y + 18, 13, 20, '#24383c'); beaconGlow(x, y - 96, lit);
  } else if (lm.kind === 'wreck') {
    poly([[x - 110, y + 44], [x + 118, y + 44], [x + 72, y + 78], [x - 66, y + 78]], '#6e4a2f');
    ctx.strokeStyle = '#54381f'; ctx.lineWidth = 7;
    for (const mx of [-58, 2, 60]) { ctx.beginPath(); ctx.moveTo(x + mx, y + 44); ctx.lineTo(x + mx + 8, y - 108); ctx.stroke(); }
    poly([[x - 50, y - 100], [x + 4, y - 100], [x - 20, y - 34]], 'rgba(244,234,210,0.92)');
    poly([[x + 12, y - 104], [x + 66, y - 96], [x + 40, y - 30]], 'rgba(232,217,174,0.9)');
    beaconGlow(x + 8, y - 112, lit); ellipse(x + 8, y - 112, 7, 7, lit ? '#ffd964' : '#8aa0a4');
  } else if (lm.kind === 'windmill') {
    poly([[x - 34, y + 66], [x - 18, y - 84], [x + 20, y - 84], [x + 36, y + 66]], '#e6dcc2');
    poly([[x - 24, y - 84], [x + 1, y - 118], [x + 26, y - 84]], '#a63d2e');
    ctx.save(); ctx.translate(x + 1, y - 76); ctx.rotate(s.t * 0.35);
    ctx.fillStyle = 'rgba(244,234,210,0.95)';
    for (let i = 0; i < 4; i++) { ctx.rotate(Math.PI / 2); poly([[0, 0], [13, -16], [13, -96], [0, -96]], 'rgba(244,234,210,0.95)'); }
    ctx.restore(); ellipse(x + 1, y - 76, 8, 8, '#24383c'); beaconGlow(x + 1, y - 76, lit);
  } else if (lm.kind === 'shrine') {
    ctx.fillStyle = '#cbb98f';
    ctx.fillRect(x - 74, y - 96, 26, 162); ctx.fillRect(x + 48, y - 96, 26, 162);
    ctx.fillRect(x - 92, y - 124, 184, 30);
    ellipse(x, y - 108, 10, 10, lit ? '#ffd964' : '#8aa0a4'); beaconGlow(x, y - 108, lit);
  } else if (lm.kind === 'market') {
    const cols = ['#a63d2e', '#d9a441', '#4e7d6a', '#7a4a7d'];
    cols.forEach((c, i) => { const tx = x - 96 + i * 62; poly([[tx - 34, y + 40], [tx, y - 42], [tx + 34, y + 40]], c); ctx.fillStyle = '#6e4a2f'; ctx.fillRect(tx - 26, y + 40, 52, 22); });
    beaconGlow(x, y - 60, lit); ellipse(x, y - 60, 8, 8, lit ? '#ffd964' : '#8aa0a4');
  } else if (lm.kind === 'spires') {
    [[-70, 150], [-24, 210], [28, 178], [74, 124]].forEach(([ox, h]) => {
      poly([[x + ox - 22, y + 64], [x + ox, y + 64 - h], [x + ox + 22, y + 64]], 'rgba(150,210,220,0.9)');
      poly([[x + ox, y + 64 - h], [x + ox + 22, y + 64], [x + ox + 5, y + 64]], 'rgba(90,160,180,0.85)');
    });
  } else if (lm.kind === 'bridge') {
    ctx.strokeStyle = '#9a8a68'; ctx.lineWidth = 34; ctx.beginPath(); ctx.moveTo(x - 190, y + 60); ctx.quadraticCurveTo(x, y - 30, x + 190, y + 60); ctx.stroke();
    ctx.strokeStyle = '#cbb98f'; ctx.lineWidth = 24; ctx.beginPath(); ctx.moveTo(x - 190, y + 56); ctx.quadraticCurveTo(x, y - 34, x + 190, y + 56); ctx.stroke();
  }
  label(lm.name + (lm.beacon ? (lit ? ' · lit' : ' · beacon') : ''), x, y + 96, 15, lit ? '#ffd964' : '#f4ead2');
}
function person(x, y, color, face, moving, name) {
  ellipse(x, y + 24, 17, 6, 'rgba(90,70,40,0.35)');
  const bob = moving ? Math.sin(s.t * 11) * 2.4 : Math.sin(s.t * 2 + x) * 1.2;
  poly([[x - 11, y + 22], [x - 7, y - 8 + bob], [x + 7, y - 8 + bob], [x + 11, y + 22]], color);
  ellipse(x, y - 18 + bob, 9.5, 10.5, '#e8c39a');
  ctx.fillStyle = '#24383c'; ctx.beginPath(); ctx.arc(x, y - 22 + bob, 10, Math.PI, 0); ctx.fill();
  ctx.fillRect(x - 13, y - 23 + bob, 26, 4);
  ellipse(x + Math.cos(face) * 13, y - 2 + bob, 4, 4, '#e8c39a');
  if (name) label(name, x, y - 44, 13);
}
function drawSkiff() {
  const x = X(s.skiff.x), y = Y(s.skiff.y);
  ctx.save(); ctx.translate(x, y); ctx.rotate(s.skiff.face + Math.PI / 2);
  ellipse(0, 34, 30, 9, 'rgba(90,70,40,0.3)');
  poly([[-26, 30], [26, 30], [15, -38], [0, -54], [-15, -38]], '#8a5a34');
  poly([[-19, 24], [19, 24], [11, -30], [0, -42], [-11, -30]], '#c99a5b');
  ctx.strokeStyle = '#54381f'; ctx.lineWidth = 5; ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -66); ctx.stroke();
  const billow = Math.sin(s.t * 2.2) * 7;
  poly([[2, -64], [40 + billow, -18], [2, -8]], 'rgba(244,234,210,0.96)');
  poly([[2, -64], [40 + billow, -18], [2, -40]], 'rgba(166,61,46,0.85)');
  ctx.restore();
  label(s.aboard ? 'sand-skiff · under sail' : 'sand-skiff · E to board', x, y + 58, 13, '#ffd964');
}
function drawRoute() {
  if (!s.waypoint) return;
  const x0 = X(s.hero.x), y0 = Y(s.hero.y), x1 = X(s.waypoint.x), y1 = Y(s.waypoint.y);
  ctx.strokeStyle = 'rgba(166,61,46,0.9)'; ctx.lineWidth = 3.4; ctx.setLineDash([12, 10]); ctx.lineDashOffset = -s.t * 40;
  ctx.beginPath(); ctx.moveTo(x0, y0); ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 40, x1, y1); ctx.stroke(); ctx.setLineDash([]);
  ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x1, y1, 12 + Math.sin(s.t * 4) * 3, 0, 6.29); ctx.stroke();
  ellipse(x1, y1, 5, 5, '#ffd964');
  label(`route · ${Math.round(dist(s.hero.x, s.hero.y, s.waypoint.x, s.waypoint.y))} paces`, x1, y1 - 30, 14);
}
function panel(x, y, w, h, title) {
  ctx.fillStyle = 'rgba(16,38,42,0.9)'; ctx.beginPath(); ctx.roundRect(x, y, w, h, 12); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.6; ctx.stroke();
  if (title) { ctx.fillStyle = '#ffd964'; ctx.font = '700 16px Georgia, serif'; ctx.textAlign = 'left'; ctx.fillText(title, x + 16, y + 27); }
}
function drawHud() {
  panel(18, 16, 372, 168, 'SALTFALL ATLAS');
  ctx.font = '15px Georgia, serif'; ctx.textAlign = 'left';
  const done = [s.lit.size >= 6, s.fragments >= 12, s.talked.size >= 4, s.won];
  const counts = [`${s.lit.size}/6`, `${s.fragments}/12`, `${s.talked.size}/4`, s.won ? 'closed' : 'open'];
  QUESTS.forEach((q, i) => {
    ctx.fillStyle = done[i] ? '#9fd8a8' : '#f4ead2';
    ctx.fillText(`${done[i] ? '✓' : '○'} ${q}`, 34, 58 + i * 24);
    ctx.textAlign = 'right'; ctx.fillStyle = '#ffd964'; ctx.fillText(counts[i], 374, 58 + i * 24); ctx.textAlign = 'left';
  });
  ctx.fillStyle = '#f4ead2'; ctx.fillText('stamina', 34, 166);
  ctx.fillStyle = 'rgba(244,234,210,0.25)'; ctx.fillRect(104, 156, 150, 10);
  ctx.fillStyle = '#9fd8a8'; ctx.fillRect(104, 156, 150 * s.stamina, 10);
  ctx.fillStyle = '#ffd964'; ctx.fillText(s.aboard ? 'under sail' : 'on foot', 268, 166);
  // minimap
  panel(1012, 16, 250, 196, 'CHART · M');
  const mx = (wx) => 1028 + wx / WORLD.w * 218, my = (wy) => 52 + wy / WORLD.h * 146;
  ctx.strokeStyle = 'rgba(244,234,210,0.6)'; ctx.lineWidth = 2;
  ctx.beginPath(); ROAD.forEach(([x, y], i) => i ? ctx.lineTo(mx(x), my(y)) : ctx.moveTo(mx(x), my(y))); ctx.stroke();
  for (const lm of LANDMARKS) ellipse(mx(lm.x), my(lm.y), 4.5, 4.5, lm.beacon ? (s.lit.has(lm.id) ? '#ffd964' : '#a63d2e') : '#cbb98f');
  for (const f of s.scatter.fragments) if (!f.taken) ellipse(mx(f.x), my(f.y), 2.6, 2.6, '#f4ead2');
  if (s.waypoint) ellipse(mx(s.waypoint.x), my(s.waypoint.y), 4, 4, '#ff7a5c');
  ellipse(mx(s.hero.x), my(s.hero.y), 5.5, 5.5, '#ffffff');
  ctx.strokeStyle = '#24383c'; ctx.lineWidth = 1.6; ctx.beginPath(); ctx.arc(mx(s.hero.x), my(s.hero.y), 5.5, 0, 6.29); ctx.stroke();
  // controls strip
  panel(18, 664, 620, 40);
  ctx.fillStyle = '#f4ead2'; ctx.font = '700 14px Georgia, serif';
  ctx.fillText('WASD move · Shift sprint · E talk / light / board · M chart · click draws route', 34, 689);
  if (s.toast && s.t < s.toastUntil) label(s.toast, 640, 96, 19, '#ffd964');
  if (s.dialogue) {
    panel(240, 520, 800, 118, s.dialogue.name);
    ctx.fillStyle = '#f4ead2'; ctx.font = '19px Georgia, serif';
    ctx.fillText(s.dialogue.line, 264, 588);
    ctx.fillStyle = '#ffd964'; ctx.font = '700 14px Georgia, serif';
    ctx.fillText(`E — continue (${s.dialogue.step + 1}/${s.dialogue.lines.length})`, 264, 618);
  }
  if (s.mapOpen) drawBigChart();
  if (s.won) {
    panel(340, 250, 600, 190, 'THE ATLAS IS WHOLE');
    ctx.fillStyle = '#f4ead2'; ctx.font = '19px Georgia, serif';
    ctx.fillText('Six beacons lit, twelve fragments charted, four voices heard.', 372, 316);
    ctx.fillText('The Saltfall keeps its shape now. So do you.', 372, 348);
    ctx.fillStyle = '#ffd964'; ctx.font = '700 15px Georgia, serif';
    ctx.fillText('R — sail it again', 372, 398);
  }
}
function drawBigChart() {
  ctx.fillStyle = 'rgba(10,28,32,0.78)'; ctx.fillRect(0, 0, 1280, 720);
  panel(150, 92, 980, 536, 'THE SALTFALL CHART — click to plot your route · M to close');
  const mx = (wx) => 186 + wx / WORLD.w * 908, my = (wy) => 146 + wy / WORLD.h * 440;
  ctx.fillStyle = '#e8d9ae'; ctx.fillRect(186, 146, 908, 440);
  for (const p of s.scatter.pools) ellipse(mx(p.x), my(p.y), p.rx / WORLD.w * 908, p.ry / WORLD.h * 440, 'rgba(84,164,168,0.55)');
  ctx.strokeStyle = 'rgba(166,61,46,0.65)'; ctx.lineWidth = 3; ctx.setLineDash([8, 7]);
  ctx.beginPath(); ROAD.forEach(([x, y], i) => i ? ctx.lineTo(mx(x), my(y)) : ctx.moveTo(mx(x), my(y))); ctx.stroke(); ctx.setLineDash([]);
  for (const lm of LANDMARKS) {
    ellipse(mx(lm.x), my(lm.y), 7, 7, lm.beacon ? (s.lit.has(lm.id) ? '#d9a441' : '#a63d2e') : '#7a6a4a');
    ctx.fillStyle = '#24383c'; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillText(lm.name, mx(lm.x), my(lm.y) - 13);
  }
  for (const f of s.scatter.fragments) if (!f.taken) ellipse(mx(f.x), my(f.y), 3.6, 3.6, '#a63d2e');
  if (s.waypoint) ellipse(mx(s.waypoint.x), my(s.waypoint.y), 6, 6, '#ff7a5c');
  ellipse(mx(s.hero.x), my(s.hero.y), 8, 8, '#ffffff');
  ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 2.4; ctx.beginPath(); ctx.arc(mx(s.hero.x), my(s.hero.y), 8, 0, 6.29); ctx.stroke();
}
function drawPrompt() {
  if (s.dialogue || s.mapOpen) return;
  const npc = nearNpc(), beacon = nearBeacon();
  const msg = npc && !s.aboard ? `E — talk to ${npc.name}`
    : beacon && !s.aboard ? `E — light the ${beacon.name} beacon`
    : !s.aboard && dist(s.hero.x, s.hero.y, s.skiff.x, s.skiff.y) < 130 ? 'E — board the sand-skiff'
    : s.aboard ? 'E — step off · WASD sails' : null;
  if (msg) label(msg, 640, 640, 16, '#ffd964');
}
function draw() {
  drawGround();
  for (const c of s.scatter.crystals) drawCrystal(c);
  for (const lm of LANDMARKS) drawLandmark(lm);
  const palms = [...s.scatter.palms].sort((a, b) => a.y - b.y);
  for (const p of palms) drawPalm(p);
  for (const f of s.scatter.fragments) drawFragment(f);
  drawRoute();
  drawSkiff();
  for (const n of NPCS) person(X(n.x), Y(n.y), n.color, 2.4, false, n.name);
  person(X(s.hero.x), Y(s.hero.y) - (s.aboard ? 6 : 0), '#a63d2e', s.hero.face, s.hero.moving, 'you · cartographer');
  const v = ctx.createRadialGradient(640, 350, 320, 640, 360, 860);
  v.addColorStop(0, 'rgba(255,190,110,0.05)'); v.addColorStop(1, 'rgba(8,34,40,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
  drawHud();
  drawPrompt();
}
// ---- input --------------------------------------------------------
addEventListener('keydown', (e) => {
  const k = e.key.toLowerCase();
  if (['arrowup', 'arrowdown', 'arrowleft', 'arrowright', ' '].includes(k)) e.preventDefault();
  if (k === 'e') interact();
  else if (k === 'm') s.mapOpen = !s.mapOpen;
  else if (k === 'escape') { s.mapOpen = false; s.dialogue = null; }
  else if (k === 'r' && s.won) location.reload();
  s.keys.add(k);
});
addEventListener('keyup', (e) => s.keys.delete(e.key.toLowerCase()));
canvas.addEventListener('pointerdown', (e) => {
  const r = canvas.getBoundingClientRect();
  const px = (e.clientX - r.left) / r.width * 1280, py = (e.clientY - r.top) / r.height * 720;
  s.waypoint = s.mapOpen
    ? { x: clamp((px - 186) / 908 * WORLD.w, 40, WORLD.w - 40), y: clamp((py - 146) / 440 * WORLD.h, 40, WORLD.h - 40) }
    : { x: clamp(px + s.cam.x, 40, WORLD.w - 40), y: clamp(py + s.cam.y, 40, WORLD.h - 40) };
  if (s.mapOpen) { s.mapOpen = false; toast('Route drawn on the chart.'); }
});
// ---- staged screenshots: real engine at peak moments --------------
function stage(scene) {
  const take = (n) => s.scatter.fragments.forEach((f, i) => { f.taken = i < n; });
  if (scene === '1') {
    Object.assign(s.hero, { x: 742, y: 638, face: -0.9, moving: true });
    Object.assign(s.skiff, { x: 884, y: 722, face: -0.9 });
    s.lit = new Set(['lighthouse', 'wreck', 'shrine']); s.fragments = 5; take(5);
    s.talked = new Set([NPCS[0].name, NPCS[2].name]); s.waypoint = { x: 1620, y: 420 };
    s.dialogue = { name: NPCS[0].name, lines: NPCS[0].lines, step: 0, line: NPCS[0].lines[0] };
    toast('Beacon lit: Gullspire Lighthouse (3/6)');
  } else if (scene === '2') {
    s.aboard = true;
    Object.assign(s.hero, { x: 1330, y: 1420, face: -0.45, moving: true });
    Object.assign(s.skiff, { x: 1330, y: 1420, face: -0.45 });
    s.lit = new Set(['lighthouse', 'wreck', 'shrine', 'market']); s.fragments = 8; take(8);
    s.talked = new Set([NPCS[0].name, NPCS[1].name, NPCS[2].name]); s.waypoint = { x: 2050, y: 900 };
    toast('Chart fragment recovered (8/12)');
  } else if (scene === '3') {
    Object.assign(s.hero, { x: 2050, y: 1020, face: -0.4 });
    Object.assign(s.skiff, { x: 2180, y: 1120, face: -0.4 });
    s.lit = new Set(['lighthouse', 'wreck', 'shrine', 'market', 'windmill']); s.fragments = 10; take(10);
    s.talked = new Set(NPCS.map((n) => n.name)); s.waypoint = { x: 2980, y: 480 }; s.mapOpen = true;
  } else if (scene === '4') {
    Object.assign(s.hero, { x: 3070, y: 770, face: -1.57 });
    Object.assign(s.skiff, { x: 3220, y: 840, face: -1.2 });
    s.lit = new Set(LANDMARKS.filter((l) => l.beacon).map((l) => l.id)); s.fragments = 12; take(12);
    s.talked = new Set(NPCS.map((n) => n.name)); s.waypoint = null; s.won = true;
  }
  s.t = 42; update(0);
}
const shot = new URLSearchParams(location.search).get('shot') || window.__SHOT;
if (shot) stage(String(shot));
let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000); last = now;
  if (!shot) update(dt);
  else { s.t += dt; s.cam.x = clamp(s.hero.x - 640, 0, WORLD.w - 1280); s.cam.y = clamp(s.hero.y - 360, 0, WORLD.h - 720); }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
