// SALTFALL ATLAS — engine. Walk or sail a 3,600x2,600 open world:
// light six beacons, recover twelve chart fragments, hear four
// talkers, then close the atlas at the Observatory. Keyboard and
// mouse; click anywhere to draw your route across the flats.

import { WORLD, LANDMARKS, NPCS, buildScatter } from './world.js';
import { drawGround, drawPalms, drawCrystals, drawFragment, drawNpc, drawHero, drawSkiff } from './art.js';
import { drawLandmark } from './landmarks.js';
import { drawHud } from './hud.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = 1280; canvas.height = 720;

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
function dist(ax, ay, bx, by) { return Math.hypot(ax - bx, ay - by); }

function nearestBeacon() {
  return LANDMARKS.find((lm) => lm.beacon && !s.lit.has(lm.id) &&
    dist(s.hero.x, s.hero.y, lm.x + 58, lm.y + 18) < 120);
}
function nearestNpc() {
  return NPCS.find((n) => dist(s.hero.x, s.hero.y, n.x, n.y) < 96);
}

function interact() {
  if (s.dialogue) {
    const d = s.dialogue;
    if (d.step + 1 < d.lines.length) { d.step++; d.line = d.lines[d.step]; }
    else { s.talked.add(d.name); s.dialogue = null; toast(`Heard out: ${d.name} (${s.talked.size}/4)`); }
    return;
  }
  const npc = nearestNpc();
  if (npc && !s.aboard) {
    s.dialogue = { name: npc.name, lines: npc.lines, step: 0, line: npc.lines[0] };
    return;
  }
  const beacon = nearestBeacon();
  if (beacon && !s.aboard) {
    s.lit.add(beacon.id);
    toast(`Beacon lit: ${beacon.name} (${s.lit.size}/6)`);
    checkWin();
    return;
  }
  if (s.aboard) {
    s.aboard = false;
    s.hero.x = s.skiff.x + 44; s.hero.y = s.skiff.y + 30;
    toast('Stepped off the skiff. The salt crunches.');
  } else if (dist(s.hero.x, s.hero.y, s.skiff.x, s.skiff.y) < 130) {
    s.aboard = true;
    toast('Aboard. WASD sails her; E steps off.');
  }
}

function checkWin() {
  const obs = LANDMARKS.find((lm) => lm.id === 'observatory');
  if (!s.won && s.lit.size >= 6 && s.fragments >= 12 && s.talked.size >= 4 &&
      dist(s.hero.x, s.hero.y, obs.x, obs.y) < 240) {
    s.won = true;
    toast('The atlas is whole.');
  }
}

function update(dt) {
  s.t += dt;
  let dx = 0, dy = 0;
  if (s.keys.has('a') || s.keys.has('arrowleft')) dx -= 1;
  if (s.keys.has('d') || s.keys.has('arrowright')) dx += 1;
  if (s.keys.has('w') || s.keys.has('arrowup')) dy -= 1;
  if (s.keys.has('s') || s.keys.has('arrowdown')) dy += 1;
  const len = Math.hypot(dx, dy);
  s.hero.moving = len > 0 && !s.dialogue && !s.mapOpen;
  if (s.hero.moving) {
    dx /= len; dy /= len;
    const sprint = (s.keys.has('shift')) && s.stamina > 0.02;
    const speed = s.aboard ? 430 : sprint ? 330 : 205;
    if (sprint && !s.aboard) s.stamina = Math.max(0, s.stamina - dt * 0.32);
    const nx = clamp(s.hero.x + dx * speed * dt, 40, WORLD.w - 40);
    const ny = clamp(s.hero.y + dy * speed * dt, 40, WORLD.h - 40);
    s.hero.x = nx; s.hero.y = ny;
    s.hero.face = Math.atan2(dy, dx);
    if (s.aboard) { s.skiff.x = nx; s.skiff.y = ny; s.skiff.face = s.hero.face; }
    if (s.waypoint && dist(nx, ny, s.waypoint.x, s.waypoint.y) < 46) {
      s.waypoint = null; toast('Route walked. Click to draw another.');
    }
  }
  if (!s.keys.has('shift')) s.stamina = Math.min(1, s.stamina + dt * 0.22);
  // Fragments are gathered by walking (or sailing) over them.
  for (const f of s.scatter.fragments) {
    if (!f.taken && dist(s.hero.x, s.hero.y, f.x, f.y) < 52) {
      f.taken = true; s.fragments++;
      toast(`Chart fragment recovered (${s.fragments}/12)`);
      checkWin();
    }
  }
  checkWin();
  s.cam.x = clamp(s.hero.x - 640, 0, WORLD.w - 1280);
  s.cam.y = clamp(s.hero.y - 360, 0, WORLD.h - 720);
}

function clamp(v, lo, hi) { return Math.max(lo, Math.min(hi, v)); }

function drawRoute() {
  if (!s.waypoint) return;
  const x0 = s.hero.x - s.cam.x, y0 = s.hero.y - s.cam.y;
  const x1 = s.waypoint.x - s.cam.x, y1 = s.waypoint.y - s.cam.y;
  ctx.strokeStyle = 'rgba(166,61,46,0.9)'; ctx.lineWidth = 3.4;
  ctx.setLineDash([12, 10]); ctx.lineDashOffset = -s.t * 40;
  ctx.beginPath(); ctx.moveTo(x0, y0);
  ctx.quadraticCurveTo((x0 + x1) / 2, (y0 + y1) / 2 - 40, x1, y1); ctx.stroke();
  ctx.setLineDash([]);
  const pulse = 12 + Math.sin(s.t * 4) * 3;
  ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.arc(x1, y1, pulse, 0, 6.29); ctx.stroke();
  ctx.fillStyle = '#ffd964';
  ctx.beginPath(); ctx.arc(x1, y1, 5, 0, 6.29); ctx.fill();
  const paces = Math.round(dist(s.hero.x, s.hero.y, s.waypoint.x, s.waypoint.y));
  ctx.font = '700 14px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillStyle = 'rgba(24,38,40,0.8)';
  const label = `route · ${paces} paces`;
  const w = ctx.measureText(label).width + 20;
  ctx.fillRect(x1 - w / 2, y1 - 44, w, 24);
  ctx.fillStyle = '#f4ead2'; ctx.fillText(label, x1, y1 - 27);
}

function drawPrompt() {
  if (s.dialogue || s.mapOpen) return;
  let msg = null;
  const npc = nearestNpc(), beacon = nearestBeacon();
  if (npc && !s.aboard) msg = `E — talk to ${npc.name}`;
  else if (beacon && !s.aboard) msg = `E — light the ${beacon.name} beacon`;
  else if (!s.aboard && dist(s.hero.x, s.hero.y, s.skiff.x, s.skiff.y) < 130) msg = 'E — board the sand-skiff';
  else if (s.aboard) msg = 'E — step off · WASD sails';
  if (!msg) return;
  ctx.font = '700 16px Georgia, serif';
  const w = ctx.measureText(msg).width + 36;
  ctx.fillStyle = 'rgba(18,40,44,0.88)';
  ctx.beginPath(); ctx.roundRect(640 - w / 2, 646, w, 36, 9); ctx.fill();
  ctx.strokeStyle = '#d9a441'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.fillStyle = '#ffd964'; ctx.textAlign = 'center';
  ctx.fillText(msg, 640, 669);
}

function draw() {
  drawGround(ctx, s.cam, s.scatter, s.t);
  drawCrystals(ctx, s.cam, s.scatter);
  for (const lm of LANDMARKS) drawLandmark(ctx, lm, s.cam, s.lit.has(lm.id), s.t);
  drawPalms(ctx, s.cam, s.scatter, s.t);
  for (const f of s.scatter.fragments) drawFragment(ctx, f, s.cam, s.t);
  drawRoute();
  drawSkiff(ctx, s.skiff, s.cam, s.t, s.aboard);
  for (const npc of NPCS) drawNpc(ctx, npc, s.cam, s.t);
  if (!s.aboard) drawHero(ctx, s.hero, s.cam, s.t);
  else drawHero(ctx, { ...s.hero, y: s.hero.y - 6 }, s.cam, s.t);
  // Dusk vignette: warm centre, deep teal edges.
  const v = ctx.createRadialGradient(640, 350, 320, 640, 360, 860);
  v.addColorStop(0, 'rgba(255,190,110,0.05)'); v.addColorStop(1, 'rgba(8,34,40,0.34)');
  ctx.fillStyle = v; ctx.fillRect(0, 0, 1280, 720);
  drawHud(ctx, s);
  drawPrompt();
}

// ---- input -------------------------------------------------------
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
  const px = (e.clientX - r.left) / r.width * 1280;
  const py = (e.clientY - r.top) / r.height * 720;
  if (s.mapOpen) {
    // Clicking the full chart plots the route in world paces.
    s.waypoint = {
      x: clamp((px - 186) / 908 * WORLD.w, 40, WORLD.w - 40),
      y: clamp((py - 146) / 440 * WORLD.h, 40, WORLD.h - 40),
    };
    s.mapOpen = false;
    toast('Route drawn on the chart.');
  } else {
    s.waypoint = {
      x: clamp(px + s.cam.x, 40, WORLD.w - 40),
      y: clamp(py + s.cam.y, 40, WORLD.h - 40),
    };
  }
});

// ---- staged screenshots: real engine, walked to peak moments ----
function stage(scene) {
  const take = (n) => s.scatter.fragments.forEach((f, i) => { f.taken = i < n; });
  if (scene === '1') {
    // Cover: mid-journey at the lit lighthouse, skiff alongside,
    // Maren mid-conversation country, route drawn to the Spires.
    s.hero.x = 742; s.hero.y = 638; s.hero.face = -0.9; s.hero.moving = true;
    s.skiff.x = 884; s.skiff.y = 722; s.skiff.face = -0.9;
    s.lit = new Set(['lighthouse', 'wreck', 'shrine']);
    s.fragments = 5; take(5); s.talked = new Set([NPCS[0].name, NPCS[2].name]);
    s.waypoint = { x: 1620, y: 420 };
    s.dialogue = { name: NPCS[0].name, lines: NPCS[0].lines, step: 0, line: NPCS[0].lines[0] };
    toast('Beacon lit: Gullspire Lighthouse (3/6)');
  } else if (scene === '2') {
    // Under sail past the Brine Widow, route to the Windmill.
    s.aboard = true;
    s.hero.x = 1330; s.hero.y = 1420; s.hero.face = -0.45; s.hero.moving = true;
    s.skiff.x = 1330; s.skiff.y = 1420; s.skiff.face = -0.45;
    s.lit = new Set(['lighthouse', 'wreck', 'shrine', 'market']);
    s.fragments = 8; take(8); s.talked = new Set([NPCS[0].name, NPCS[1].name, NPCS[2].name]);
    s.waypoint = { x: 2050, y: 900 };
    toast('Chart fragment recovered (8/12)');
  } else if (scene === '3') {
    // The full chart, route plotted to the Observatory.
    s.hero.x = 2050; s.hero.y = 1020; s.hero.face = -0.4;
    s.skiff.x = 2180; s.skiff.y = 1120; s.skiff.face = -0.4;
    s.lit = new Set(['lighthouse', 'wreck', 'shrine', 'market', 'windmill']);
    s.fragments = 10; take(10);
    s.talked = new Set(NPCS.map((n) => n.name));
    s.waypoint = { x: 2980, y: 480 };
    s.mapOpen = true;
  } else if (scene === '4') {
    // 100% close: every beacon lit, atlas whole at the Observatory.
    s.hero.x = 3070; s.hero.y = 770; s.hero.face = -1.57;
    s.skiff.x = 3220; s.skiff.y = 840; s.skiff.face = -1.2;
    s.lit = new Set(LANDMARKS.filter((l) => l.beacon).map((l) => l.id));
    s.fragments = 12; take(12);
    s.talked = new Set(NPCS.map((n) => n.name));
    s.waypoint = null; s.won = true;
  }
  s.t = 42;
  update(0);
}

const shot = new URLSearchParams(location.search).get('shot') || window.__SHOT;
if (shot) stage(String(shot));

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  if (!shot) update(dt); else { s.t += dt; s.cam.x = clamp(s.hero.x - 640, 0, WORLD.w - 1280); s.cam.y = clamp(s.hero.y - 360, 0, WORLD.h - 720); }
  draw();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
