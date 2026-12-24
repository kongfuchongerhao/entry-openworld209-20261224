// SALTFALL ATLAS — HUD: quest ledger, minimap with the drawn route,
// compass, stamina, and the full chart (M). Compact, diegetic,
// brass-on-deep-teal like a cartographer's instrument case.

import { WORLD, LANDMARKS, NPCS, QUESTS } from './world.js';
import { roundRect } from './art.js';

const PANEL = 'rgba(18,40,44,0.86)', BRASS = '#d9a441', PAPER = '#f4ead2';

export function drawHud(ctx, s) {
  drawTitle(ctx, s);
  drawQuestLedger(ctx, s);
  drawMinimap(ctx, s, 1012, 18, 250, 181);
  drawVitals(ctx, s);
  if (s.dialogue) drawDialogue(ctx, s);
  if (s.toast && s.toastUntil > s.t) drawToast(ctx, s);
  if (s.mapOpen) drawFullChart(ctx, s);
  if (s.won) drawVictory(ctx, s);
  drawFooter(ctx, s);
}

function panel(ctx, x, y, w, h) {
  ctx.fillStyle = PANEL; roundRect(ctx, x, y, w, h, 10); ctx.fill();
  ctx.strokeStyle = 'rgba(217,164,65,0.65)'; ctx.lineWidth = 1.6;
  roundRect(ctx, x, y, w, h, 10); ctx.stroke();
}

function drawTitle(ctx, s) {
  panel(ctx, 18, 16, 392, 64);
  ctx.textAlign = 'left';
  ctx.fillStyle = PAPER; ctx.font = '700 27px Georgia, serif';
  ctx.fillText('SALTFALL ATLAS', 34, 48);
  ctx.fillStyle = BRASS; ctx.font = '600 13.5px Georgia, serif';
  ctx.fillText('chart the drowned flats · foot & sand-skiff', 35, 68);
  // Compass rose, top centre.
  const cx = 640, cy = 46;
  ctx.fillStyle = PANEL; ctx.beginPath(); ctx.arc(cx, cy, 30, 0, 6.29); ctx.fill();
  ctx.strokeStyle = BRASS; ctx.lineWidth = 1.6; ctx.stroke();
  for (let i = 0; i < 8; i++) {
    const a = i * Math.PI / 4, r = i % 2 ? 15 : 25;
    ctx.fillStyle = i === 0 ? '#c6503c' : PAPER;
    ctx.beginPath();
    ctx.moveTo(cx + Math.sin(a) * r, cy - Math.cos(a) * r);
    ctx.lineTo(cx + Math.sin(a + 0.32) * 7, cy - Math.cos(a + 0.32) * 7);
    ctx.lineTo(cx + Math.sin(a - 0.32) * 7, cy - Math.cos(a - 0.32) * 7);
    ctx.closePath(); ctx.fill();
  }
  ctx.fillStyle = PAPER; ctx.font = '700 13px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('N', cx, cy - 36 + 30);
  // Day clock beside the compass.
  const hour = 6 + (s.t / 90) % 12;
  panel(ctx, 688, 24, 118, 44);
  ctx.fillStyle = PAPER; ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText(`Day ${1 + Math.floor(s.t / 1080)} · ${String(Math.floor(hour)).padStart(2, '0')}:${String(Math.floor(hour % 1 * 60)).padStart(2, '0')}`, 702, 52);
}

function questState(s) {
  return [
    { label: QUESTS[0], now: s.lit.size, of: 6 },
    { label: QUESTS[1], now: s.fragments, of: 12 },
    { label: QUESTS[2], now: s.talked.size, of: 4 },
    { label: QUESTS[3], now: s.won ? 1 : 0, of: 1 },
  ];
}

function drawQuestLedger(ctx, s) {
  panel(ctx, 18, 92, 392, 158);
  ctx.textAlign = 'left';
  ctx.fillStyle = BRASS; ctx.font = '700 15px Georgia, serif';
  ctx.fillText('THE CARTOGRAPHER’S LEDGER', 34, 118);
  questState(s).forEach((q, i) => {
    const y = 144 + i * 27, done = q.now >= q.of;
    ctx.strokeStyle = done ? '#7fc47f' : BRASS; ctx.lineWidth = 1.8;
    ctx.strokeRect(34, y - 12, 14, 14);
    if (done) {
      ctx.strokeStyle = '#7fc47f'; ctx.beginPath();
      ctx.moveTo(36, y - 5); ctx.lineTo(40, y - 1); ctx.lineTo(47, y - 12); ctx.stroke();
    }
    ctx.fillStyle = done ? 'rgba(244,234,210,0.55)' : PAPER;
    ctx.font = '600 14.5px Georgia, serif';
    ctx.fillText(q.label, 58, y);
    ctx.fillStyle = done ? '#7fc47f' : BRASS; ctx.textAlign = 'right';
    ctx.fillText(`${q.now}/${q.of}`, 394, y); ctx.textAlign = 'left';
  });
}

export function drawMinimap(ctx, s, x, y, w, h) {
  panel(ctx, x - 6, y - 6, w + 12, h + 34);
  ctx.fillStyle = '#e7dbba'; roundRect(ctx, x, y, w, h, 7); ctx.fill();
  ctx.save(); roundRect(ctx, x, y, w, h, 7); ctx.clip();
  const sx = (wx) => x + wx / WORLD.w * w, sy = (wy) => y + wy / WORLD.h * h;
  ctx.fillStyle = 'rgba(64,168,164,0.40)';
  for (const p of s.scatter.pools) {
    ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y), p.rx / WORLD.w * w, p.ry / WORLD.h * h, 0, 0, 6.29); ctx.fill();
  }
  // The drawn route: hero -> waypoint, dashed oxblood.
  if (s.waypoint) {
    ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 2.4; ctx.setLineDash([6, 5]);
    ctx.beginPath(); ctx.moveTo(sx(s.hero.x), sy(s.hero.y));
    ctx.lineTo(sx(s.waypoint.x), sy(s.waypoint.y)); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = '#a63d2e';
    ctx.beginPath(); ctx.arc(sx(s.waypoint.x), sy(s.waypoint.y), 5, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 1.6; ctx.stroke();
  }
  for (const lm of LANDMARKS) {
    const lit = s.lit.has(lm.id);
    ctx.fillStyle = lm.beacon ? (lit ? '#e8a33d' : '#5d6a6a') : '#7a5a38';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), lm.beacon ? 5.5 : 4, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 1.4; ctx.stroke();
  }
  for (const f of s.scatter.fragments) {
    if (f.taken) continue;
    ctx.fillStyle = '#c6503c'; ctx.fillRect(sx(f.x) - 2.4, sy(f.y) - 2.4, 4.8, 4.8);
  }
  // Skiff and hero markers.
  ctx.fillStyle = '#7c4a26';
  ctx.beginPath(); ctx.arc(sx(s.skiff.x), sy(s.skiff.y), 4.5, 0, 6.29); ctx.fill();
  const hx = sx(s.hero.x), hy = sy(s.hero.y);
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath();
  ctx.moveTo(hx + Math.cos(s.hero.face) * 10, hy + Math.sin(s.hero.face) * 10);
  ctx.lineTo(hx + Math.cos(s.hero.face + 2.5) * 7, hy + Math.sin(s.hero.face + 2.5) * 7);
  ctx.lineTo(hx + Math.cos(s.hero.face - 2.5) * 7, hy + Math.sin(s.hero.face - 2.5) * 7);
  ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 1.6; ctx.stroke();
  ctx.restore();
  ctx.fillStyle = PAPER; ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'left';
  ctx.fillText('CHART OF THE FLATS · M for full map', x + 2, y + h + 22);
}

function drawVitals(ctx, s) {
  panel(ctx, 18, 606, 330, 78);
  ctx.textAlign = 'left'; ctx.fillStyle = PAPER; ctx.font = '600 14px Georgia, serif';
  ctx.fillText(s.aboard ? 'Aboard the sand-skiff — she flies' : 'On foot — WASD / arrows', 34, 632);
  ctx.fillStyle = 'rgba(244,234,210,0.25)'; roundRect(ctx, 34, 642, 200, 12, 6); ctx.fill();
  ctx.fillStyle = s.stamina > 0.25 ? '#7fc47f' : '#c6503c';
  roundRect(ctx, 34, 642, 200 * Math.max(0, Math.min(1, s.stamina)), 12, 6); ctx.fill();
  ctx.fillStyle = BRASS; ctx.font = '600 13px Georgia, serif';
  ctx.fillText('stamina', 244, 653);
  ctx.fillStyle = PAPER;
  ctx.fillText(`beacons ${s.lit.size}/6 · fragments ${s.fragments}/12 · talkers ${s.talked.size}/4`, 34, 676);
}

function drawDialogue(ctx, s) {
  const d = s.dialogue;
  panel(ctx, 330, 540, 620, 116);
  ctx.textAlign = 'left';
  ctx.fillStyle = BRASS; ctx.font = '700 17px Georgia, serif';
  ctx.fillText(d.name, 356, 574);
  ctx.fillStyle = PAPER; ctx.font = '16.5px Georgia, serif';
  wrap(ctx, d.line, 356, 602, 568, 23);
  ctx.fillStyle = 'rgba(244,234,210,0.6)'; ctx.font = '600 12.5px Georgia, serif';
  ctx.fillText('E — continue', 356, 642);
}

function drawToast(ctx, s) {
  ctx.font = '700 19px Georgia, serif';
  const w = ctx.measureText(s.toast).width + 44;
  panel(ctx, 640 - w / 2, 96, w, 42);
  ctx.fillStyle = '#ffd964'; ctx.textAlign = 'center';
  ctx.fillText(s.toast, 640, 124);
}

function drawFullChart(ctx, s) {
  ctx.fillStyle = 'rgba(10,26,30,0.72)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 150, 56, 980, 608);
  ctx.textAlign = 'left'; ctx.fillStyle = PAPER; ctx.font = '700 26px Georgia, serif';
  ctx.fillText('THE SALTFALL, CHARTED', 186, 102);
  ctx.fillStyle = BRASS; ctx.font = '600 14px Georgia, serif';
  ctx.fillText('click the chart to draw your route · M or Esc to fold it away', 188, 126);
  const x = 186, y = 146, w = 908, h = 440;
  ctx.fillStyle = '#e7dbba'; roundRect(ctx, x, y, w, h, 8); ctx.fill();
  ctx.save(); roundRect(ctx, x, y, w, h, 8); ctx.clip();
  const sx = (wx) => x + wx / WORLD.w * w, sy = (wy) => y + wy / WORLD.h * h;
  ctx.fillStyle = 'rgba(64,168,164,0.40)';
  for (const p of s.scatter.pools) {
    ctx.beginPath(); ctx.ellipse(sx(p.x), sy(p.y), p.rx / WORLD.w * w, p.ry / WORLD.h * h, 0, 0, 6.29); ctx.fill();
  }
  if (s.waypoint) {
    ctx.strokeStyle = '#a63d2e'; ctx.lineWidth = 3; ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.moveTo(sx(s.hero.x), sy(s.hero.y));
    ctx.lineTo(sx(s.waypoint.x), sy(s.waypoint.y)); ctx.stroke(); ctx.setLineDash([]);
  }
  ctx.font = '600 14px Georgia, serif';
  for (const lm of LANDMARKS) {
    const lit = s.lit.has(lm.id);
    ctx.fillStyle = lm.beacon ? (lit ? '#e8a33d' : '#5d6a6a') : '#7a5a38';
    ctx.beginPath(); ctx.arc(sx(lm.x), sy(lm.y), 8, 0, 6.29); ctx.fill();
    ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 2; ctx.stroke();
    ctx.fillStyle = '#33413f';
    const label = lm.name + (lm.beacon ? (lit ? ' · lit' : ' · dark') : '');
    if (lm.x > 2700) { ctx.textAlign = 'right'; ctx.fillText(label, sx(lm.x) - 13, sy(lm.y) + 5); }
    else { ctx.textAlign = 'left'; ctx.fillText(label, sx(lm.x) + 13, sy(lm.y) + 5); }
  }
  ctx.restore();
  for (const npc of NPCS) {
    ctx.fillStyle = npc.color;
    ctx.beginPath(); ctx.arc(sx(npc.x), sy(npc.y), 5.5, 0, 6.29); ctx.fill();
  }
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath(); ctx.arc(sx(s.hero.x), sy(s.hero.y), 8, 0, 6.29); ctx.fill();
  ctx.strokeStyle = '#fff6dd'; ctx.lineWidth = 2.4; ctx.stroke();
  ctx.fillStyle = PAPER; ctx.font = '600 15px Georgia, serif';
  ctx.fillText(`Beacons lit ${s.lit.size}/6 · fragments ${s.fragments}/12 · talkers heard ${s.talked.size}/4 · the world is 3,600 × 2,600 paces`, 188, 632);
}

function drawVictory(ctx, s) {
  ctx.fillStyle = 'rgba(10,26,30,0.55)'; ctx.fillRect(0, 0, 1280, 720);
  panel(ctx, 330, 218, 620, 252);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd964'; ctx.font = '700 38px Georgia, serif';
  ctx.fillText('THE ATLAS IS WHOLE', 640, 288);
  ctx.fillStyle = PAPER; ctx.font = '18px Georgia, serif';
  wrap(ctx, 'Six beacons burn over the Saltfall, twelve fragments lie in their order, and every talker has been heard. The flats are charted — the map, at last, is the territory.', 400, 330, 480, 27, true);
  ctx.fillStyle = BRASS; ctx.font = '700 17px Georgia, serif';
  ctx.fillText('beacons 6/6 · fragments 12/12 · talkers 4/4', 640, 420);
  ctx.fillStyle = 'rgba(244,234,210,0.75)'; ctx.font = '600 14px Georgia, serif';
  ctx.fillText('R — chart it again · keep wandering as long as you like', 640, 448);
}

function drawFooter(ctx, s) {
  ctx.fillStyle = 'rgba(18,40,44,0.82)'; ctx.fillRect(0, 692, 1280, 28);
  ctx.fillStyle = PAPER; ctx.font = '600 13.5px Georgia, serif'; ctx.textAlign = 'center';
  ctx.fillText('WASD walk · Shift sprint · E talk / board / light · click draws your route · M full chart · 8 landmarks · 6 beacons · 12 fragments · 4 talkers · one skiff', 640, 711);
}

function wrap(ctx, text, x, y, maxW, lh, centre = false) {
  const words = text.split(' '); let line = '', yy = y;
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) {
      ctx.fillText(line, centre ? 640 : x, yy); line = word; yy += lh;
    } else line = test;
  }
  if (line) ctx.fillText(line, centre ? 640 : x, yy);
  return yy;
}
