// SALTFALL ATLAS — art. One aesthetic, held hard: bleached salt,
// teal shallows, oxblood-and-brass accents, long dusk shadows.
// Three value layers: pale ground, mid landmarks, saturated hero.

import { WORLD, ROAD } from './world.js';

export function drawGround(ctx, cam, scatter, t) {
  const g = ctx.createLinearGradient(0, 0, 0, 720);
  g.addColorStop(0, '#e9dfc4'); g.addColorStop(0.55, '#dfd2ac'); g.addColorStop(1, '#d3bf92');
  ctx.fillStyle = g; ctx.fillRect(0, 0, 1280, 720);
  // Salt polygons: a cracked-pan lattice drifting with the camera.
  ctx.strokeStyle = 'rgba(150,128,84,0.28)'; ctx.lineWidth = 1.4;
  const step = 92, ox = -(cam.x % step), oy = -(cam.y % step);
  ctx.beginPath();
  for (let x = ox - step; x < 1280 + step; x += step)
    for (let y = oy - step; y < 720 + step; y += step) {
      ctx.moveTo(x + step / 2, y); ctx.lineTo(x + step, y + step / 2);
      ctx.lineTo(x + step / 2, y + step); ctx.lineTo(x, y + step / 2); ctx.closePath();
    }
  ctx.stroke();
  // Shallow pools: teal lenses with a bright rim and slow glints.
  for (const p of scatter.pools) {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x < -p.rx || y < -p.ry || x > 1280 + p.rx || y > 720 + p.ry) continue;
    const pg = ctx.createRadialGradient(x, y, 4, x, y, p.rx);
    pg.addColorStop(0, 'rgba(64,168,164,0.85)'); pg.addColorStop(0.75, 'rgba(38,128,138,0.75)');
    pg.addColorStop(1, 'rgba(38,128,138,0)');
    ctx.fillStyle = pg;
    ctx.beginPath(); ctx.ellipse(x, y, p.rx, p.ry, 0, 0, 6.29); ctx.fill();
    ctx.strokeStyle = 'rgba(255,252,235,0.55)'; ctx.lineWidth = 2;
    ctx.beginPath(); ctx.ellipse(x, y, p.rx * 0.82, p.ry * 0.82, 0, 3.4, 5.6); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,240,0.5)';
    for (let i = 0; i < 4; i++) {
      const gx = x + Math.sin(t * 0.7 + i * 1.7 + p.x) * p.rx * 0.5;
      ctx.fillRect(gx, y + Math.cos(i * 2.3 + p.y) * p.ry * 0.4, 14, 2);
    }
  }
  // The causeway road, packed pale stone with edge stones.
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  ctx.strokeStyle = 'rgba(120,96,58,0.55)'; ctx.lineWidth = 30;
  traceRoad(ctx, cam); ctx.stroke();
  ctx.strokeStyle = '#f2e7c8'; ctx.lineWidth = 22; traceRoad(ctx, cam); ctx.stroke();
  ctx.strokeStyle = 'rgba(160,130,80,0.8)'; ctx.lineWidth = 2;
  ctx.setLineDash([3, 16]); traceRoad(ctx, cam); ctx.stroke(); ctx.setLineDash([]);
  // Grass tufts and rocks.
  ctx.strokeStyle = 'rgba(96,124,62,0.85)'; ctx.lineWidth = 2;
  ctx.beginPath();
  for (const tuft of scatter.grass) {
    const x = tuft.x - cam.x, y = tuft.y - cam.y;
    if (x < -20 || y < -20 || x > 1300 || y > 740) continue;
    for (let b = -1; b <= 1; b++) {
      ctx.moveTo(x, y); ctx.lineTo(x + b * 5 + Math.sin(tuft.a) * 3, y - 11 - Math.abs(b) * -3);
    }
  }
  ctx.stroke();
  for (const r of scatter.rocks) {
    const x = r.x - cam.x, y = r.y - cam.y;
    if (x < -60 || y < -60 || x > 1340 || y > 780) continue;
    shadow(ctx, x, y, r.r * 1.15);
    ctx.fillStyle = '#8d7c62';
    ctx.beginPath();
    for (let i = 0; i < 6; i++) {
      const a = r.a + i * 1.047, rr = r.r * (0.75 + ((i * 37) % 10) / 22);
      const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr * 0.72 - r.r * 0.25;
      i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
    }
    ctx.closePath(); ctx.fill();
    ctx.fillStyle = 'rgba(255,246,220,0.35)';
    ctx.beginPath(); ctx.ellipse(x - r.r * 0.25, y - r.r * 0.5, r.r * 0.45, r.r * 0.22, -0.4, 0, 6.29); ctx.fill();
  }
}

function traceRoad(ctx, cam) {
  ctx.beginPath();
  ROAD.forEach(([x, y], i) => i ? ctx.lineTo(x - cam.x, y - cam.y) : ctx.moveTo(x - cam.x, y - cam.y));
}

export function shadow(ctx, x, y, rx) {
  ctx.fillStyle = 'rgba(74,52,30,0.30)';
  ctx.beginPath(); ctx.ellipse(x + rx * 0.55, y + 4, rx, rx * 0.30, 0, 0, 6.29); ctx.fill();
}

export function drawPalms(ctx, cam, scatter, t) {
  for (const p of scatter.palms) {
    const x = p.x - cam.x, y = p.y - cam.y;
    if (x < -70 || y < -90 || x > 1350 || y > 800) continue;
    shadow(ctx, x, y, 26 * p.s);
    ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 5 * p.s; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(x, y);
    ctx.quadraticCurveTo(x + 8 * p.s, y - 30 * p.s, x + 20 * p.s, y - 52 * p.s); ctx.stroke();
    const tx = x + 20 * p.s, ty = y - 52 * p.s;
    ctx.strokeStyle = '#4e7d46'; ctx.lineWidth = 3.4 * p.s;
    for (let i = 0; i < 7; i++) {
      const a = p.a + i * 0.9 + Math.sin(t * 0.9 + p.x) * 0.04;
      ctx.beginPath(); ctx.moveTo(tx, ty);
      ctx.quadraticCurveTo(tx + Math.cos(a) * 26 * p.s, ty + Math.sin(a) * 12 * p.s - 12 * p.s,
        tx + Math.cos(a) * 44 * p.s, ty + Math.sin(a) * 20 * p.s + 8 * p.s);
      ctx.stroke();
    }
    ctx.fillStyle = '#a8763e';
    ctx.beginPath(); ctx.arc(tx - 4, ty + 5, 4.5 * p.s, 0, 6.29); ctx.arc(tx + 5, ty + 6, 4 * p.s, 0, 6.29); ctx.fill();
  }
}

export function drawCrystals(ctx, cam, scatter) {
  for (const c of scatter.crystals) {
    const x = c.x - cam.x, y = c.y - cam.y;
    if (x < -50 || y < -90 || x > 1330 || y > 800) continue;
    shadow(ctx, x, y, 16 * c.s);
    for (const [dx, h, w] of [[-9, 34, 9], [2, 52, 12], [12, 27, 8]]) {
      const grad = ctx.createLinearGradient(x, y - h * c.s, x, y);
      grad.addColorStop(0, '#cfe9e2'); grad.addColorStop(1, '#4f9a94');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.moveTo(x + dx * c.s - w * c.s / 2, y); ctx.lineTo(x + dx * c.s, y - h * c.s);
      ctx.lineTo(x + dx * c.s + w * c.s / 2, y); ctx.closePath(); ctx.fill();
    }
  }
}

export function drawFragment(ctx, f, cam, t) {
  if (f.taken) return;
  const x = f.x - cam.x, y = f.y - cam.y + Math.sin(t * 2.4 + f.x) * 4;
  if (x < -40 || y < -40 || x > 1320 || y > 760) return;
  const g = ctx.createRadialGradient(x, y, 2, x, y, 40);
  g.addColorStop(0, 'rgba(255,220,130,0.75)'); g.addColorStop(1, 'rgba(255,220,130,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y, 40, 0, 6.29); ctx.fill();
  ctx.save(); ctx.translate(x, y); ctx.rotate(Math.sin(t * 1.6 + f.y) * 0.18);
  ctx.fillStyle = '#f7ecd0'; ctx.strokeStyle = '#a67c3a'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-15, -11); ctx.lineTo(13, -14); ctx.lineTo(16, 10); ctx.lineTo(-12, 13);
  ctx.closePath(); ctx.fill(); ctx.stroke();
  ctx.strokeStyle = '#2e7d7b'; ctx.lineWidth = 2;
  ctx.beginPath(); ctx.moveTo(-10, 6); ctx.quadraticCurveTo(-2, -6, 6, 2); ctx.lineTo(12, -7); ctx.stroke();
  ctx.fillStyle = '#a63d2e'; ctx.beginPath(); ctx.arc(7, -4, 3, 0, 6.29); ctx.fill();
  ctx.restore();
}

export function drawNpc(ctx, npc, cam, t) {
  const x = npc.x - cam.x, y = npc.y - cam.y;
  if (x < -60 || y < -80 || x > 1340 || y > 800) return;
  shadow(ctx, x, y, 17);
  person(ctx, x, y, npc.color, '#3d2c1c', t + npc.x, false);
  ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
  const w = ctx.measureText(npc.name).width + 16;
  ctx.fillStyle = 'rgba(24,38,40,0.72)'; roundRect(ctx, x - w / 2, y - 74, w, 20, 6); ctx.fill();
  ctx.fillStyle = '#f4ead2'; ctx.fillText(npc.name, x, y - 60);
  ctx.fillStyle = '#ffd964';
  ctx.beginPath(); ctx.arc(x + w / 2 - 2, y - 84 + Math.sin(t * 3) * 2, 7, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#3d2c1c'; ctx.font = 'bold 11px Georgia, serif';
  ctx.fillText('!', x + w / 2 - 2, y - 80 + Math.sin(t * 3) * 2);
}

function person(ctx, x, y, cloak, hat, t, walking) {
  const bob = walking ? Math.abs(Math.sin(t * 9)) * 3 : Math.sin(t * 2) * 1;
  // Cloak: an asymmetric teardrop, readable as a black silhouette.
  ctx.fillStyle = cloak;
  ctx.beginPath();
  ctx.moveTo(x, y - 44 - bob);
  ctx.quadraticCurveTo(x + 15, y - 30 - bob, x + 13, y - 2);
  ctx.quadraticCurveTo(x + 4, y + 3, x - 12, y);
  ctx.quadraticCurveTo(x - 17, y - 26 - bob, x - 6, y - 42 - bob);
  ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(255,240,210,0.85)';
  ctx.beginPath(); ctx.arc(x + 1, y - 47 - bob, 8.5, 0, 6.29); ctx.fill();
  // Wide-brim hat with a feather: the hero's silhouette signature.
  ctx.fillStyle = hat;
  ctx.beginPath(); ctx.ellipse(x + 1, y - 53 - bob, 16, 4.6, -0.08, 0, 6.29); ctx.fill();
  ctx.beginPath(); ctx.arc(x + 1, y - 55 - bob, 9, Math.PI, 0); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#2e9d8f'; ctx.lineWidth = 3; ctx.lineCap = 'round';
  ctx.beginPath(); ctx.moveTo(x + 8, y - 60 - bob);
  ctx.quadraticCurveTo(x + 20, y - 74 - bob, x + 26, y - 70 - bob); ctx.stroke();
  // Satchel + staff.
  ctx.fillStyle = '#8a6428'; roundRect(ctx, x + 9, y - 26 - bob, 11, 13, 3); ctx.fill();
  ctx.strokeStyle = '#5d4426'; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.moveTo(x - 14, y + 2); ctx.lineTo(x - 18, y - 52 - bob); ctx.stroke();
  ctx.fillStyle = '#ffd964'; ctx.beginPath(); ctx.arc(x - 18, y - 55 - bob, 4, 0, 6.29); ctx.fill();
}

export function drawHero(ctx, hero, cam, t) {
  const x = hero.x - cam.x, y = hero.y - cam.y;
  shadow(ctx, x, y, 19);
  // Facing wedge on the ground: where the route will take you.
  ctx.fillStyle = 'rgba(166,61,46,0.30)';
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 34, hero.face - 0.42, hero.face + 0.42); ctx.closePath(); ctx.fill();
  person(ctx, x, y, '#a63d2e', '#2e3a42', t, hero.moving);
}

export function drawSkiff(ctx, skiff, cam, t, aboard) {
  const x = skiff.x - cam.x, y = skiff.y - cam.y;
  if (x < -160 || y < -200 || x > 1440 || y > 920) return;
  shadow(ctx, x, y + 8, 58);
  ctx.save(); ctx.translate(x, y); ctx.rotate(skiff.face + Math.PI / 2);
  // Hull with runners: a boat that sails the wet salt.
  ctx.fillStyle = '#7c4a26';
  ctx.beginPath(); ctx.moveTo(0, -64); ctx.quadraticCurveTo(30, -20, 24, 44);
  ctx.lineTo(-24, 44); ctx.quadraticCurveTo(-30, -20, 0, -64); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#9a6535';
  ctx.beginPath(); ctx.moveTo(0, -52); ctx.quadraticCurveTo(20, -16, 16, 36);
  ctx.lineTo(-16, 36); ctx.quadraticCurveTo(-20, -16, 0, -52); ctx.closePath(); ctx.fill();
  ctx.strokeStyle = '#4c4038'; ctx.lineWidth = 4;
  ctx.beginPath(); ctx.moveTo(-30, -40); ctx.lineTo(-30, 52); ctx.moveTo(30, -40); ctx.lineTo(30, 52); ctx.stroke();
  // Mast and the big patched sail.
  ctx.strokeStyle = '#4c331e'; ctx.lineWidth = 5;
  ctx.beginPath(); ctx.moveTo(0, 18); ctx.lineTo(0, -108); ctx.stroke();
  const billow = 26 + Math.sin(t * 2.2) * 5;
  ctx.fillStyle = '#f4ead2';
  ctx.beginPath(); ctx.moveTo(2, -104);
  ctx.quadraticCurveTo(billow + 34, -52, 4, 8); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#a63d2e';
  ctx.beginPath(); ctx.moveTo(2, -104); ctx.quadraticCurveTo(30, -84, 16, -58);
  ctx.lineTo(2, -66); ctx.closePath(); ctx.fill();
  ctx.fillStyle = 'rgba(46,125,123,0.85)'; ctx.fillRect(14, -44, 17, 15);
  ctx.fillStyle = '#d99a3d';
  ctx.beginPath(); ctx.moveTo(0, -108); ctx.lineTo(26, -100 + Math.sin(t * 6) * 2); ctx.lineTo(0, -92); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#b98a3e'; ctx.fillRect(-14, 22, 12, 12); ctx.fillRect(4, 26, 11, 11);
  ctx.restore();
  if (!aboard) {
    ctx.font = '600 13px Georgia, serif'; ctx.textAlign = 'center';
    ctx.fillStyle = 'rgba(24,38,40,0.78)'; roundRect(ctx, x - 62, y + 58, 124, 22, 7); ctx.fill();
    ctx.fillStyle = '#ffd964'; ctx.fillText('Sand-skiff · E to board', x, y + 73);
  }
}

export function roundRect(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r); ctx.closePath();
}
