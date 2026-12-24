// SALTFALL ATLAS — landmark painting: eight named places, each
// readable as a silhouette, each beacon with its brazier.

import { shadow, roundRect } from './art.js';

export function drawLandmark(ctx, lm, cam, lit, t) {
  const x = lm.x - cam.x, y = lm.y - cam.y;
  if (x < -260 || y < -320 || x > 1540 || y > 980) return;
  shadow(ctx, x, y + 6, 74);
  const ink = '#3d2c1c';
  if (lm.kind === 'lighthouse') {
    for (let i = 0; i < 5; i++) {
      ctx.fillStyle = i % 2 ? '#f4ead2' : '#a63d2e';
      const w0 = 30 - i * 3.4, w1 = 30 - (i + 1) * 3.4, y0 = y - i * 34, y1 = y - (i + 1) * 34;
      ctx.beginPath(); ctx.moveTo(x - w0, y0); ctx.lineTo(x + w0, y0);
      ctx.lineTo(x + w1, y1); ctx.lineTo(x - w1, y1); ctx.closePath(); ctx.fill();
    }
    ctx.fillStyle = ink; ctx.fillRect(x - 17, y - 196, 34, 26);
    ctx.fillStyle = lit ? '#ffd964' : '#6b7a7a';
    ctx.beginPath(); ctx.arc(x, y - 183, 11, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#7c2d20';
    ctx.beginPath(); ctx.moveTo(x - 22, y - 196); ctx.lineTo(x, y - 224); ctx.lineTo(x + 22, y - 196); ctx.closePath(); ctx.fill();
    if (lit) beam(ctx, x, y - 183, t);
    door(ctx, x, y);
  } else if (lm.kind === 'observatory') {
    ctx.fillStyle = '#e6d9ba'; ctx.fillRect(x - 62, y - 78, 124, 78);
    ctx.fillStyle = '#c9b586'; ctx.fillRect(x - 62, y - 78, 124, 10);
    const dome = ctx.createLinearGradient(x - 60, y - 160, x + 60, y - 78);
    dome.addColorStop(0, '#7fb5ad'); dome.addColorStop(1, '#2e6b6e');
    ctx.fillStyle = dome;
    ctx.beginPath(); ctx.arc(x, y - 78, 58, Math.PI, 0); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#173f45'; ctx.fillRect(x + 8, y - 150, 15, 74);
    ctx.save(); ctx.translate(x + 30, y - 128); ctx.rotate(-0.62);
    ctx.fillStyle = '#b98a3e'; ctx.fillRect(-7, -58, 14, 66);
    ctx.fillStyle = '#8a6428'; ctx.fillRect(-10, -64, 20, 10); ctx.restore();
    windows(ctx, x, y, 3); door(ctx, x, y);
  } else if (lm.kind === 'wreck') {
    ctx.save(); ctx.translate(x, y); ctx.rotate(-0.10);
    ctx.fillStyle = '#6e4a2c';
    ctx.beginPath(); ctx.moveTo(-118, -16); ctx.lineTo(122, -30); ctx.lineTo(88, 26);
    ctx.lineTo(-78, 30); ctx.closePath(); ctx.fill();
    ctx.strokeStyle = 'rgba(40,24,12,0.6)'; ctx.lineWidth = 3;
    for (let i = 0; i < 4; i++) { ctx.beginPath(); ctx.moveTo(-104 + i * 6, -6 + i * 9); ctx.lineTo(106 - i * 8, -18 + i * 9); ctx.stroke(); }
    ctx.strokeStyle = '#4c331e'; ctx.lineWidth = 6;
    for (const mx of [-62, 4, 64]) { ctx.beginPath(); ctx.moveTo(mx, -22); ctx.lineTo(mx + 8, -168 + Math.abs(mx)); ctx.stroke(); }
    ctx.fillStyle = 'rgba(244,234,210,0.92)';
    sail(ctx, -54, -150, 52, 74); sail(ctx, 12, -164, 60, 88); sail(ctx, 72, -138, 44, 62);
    ctx.fillStyle = '#a63d2e'; ctx.fillRect(10, -176, 30, 12);
    ctx.restore();
  } else if (lm.kind === 'windmill') {
    ctx.fillStyle = '#e9dcbc';
    ctx.beginPath(); ctx.moveTo(x - 38, y); ctx.lineTo(x - 22, y - 132);
    ctx.lineTo(x + 22, y - 132); ctx.lineTo(x + 38, y); ctx.closePath(); ctx.fill();
    ctx.fillStyle = '#8a4b32';
    ctx.beginPath(); ctx.moveTo(x - 30, y - 132); ctx.lineTo(x, y - 164); ctx.lineTo(x + 30, y - 132); ctx.closePath(); ctx.fill();
    ctx.save(); ctx.translate(x, y - 138); ctx.rotate(t * 0.35);
    for (let i = 0; i < 4; i++) {
      ctx.rotate(Math.PI / 2);
      ctx.fillStyle = 'rgba(248,240,216,0.95)';
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(13, -16); ctx.lineTo(11, -86); ctx.lineTo(-3, -86); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = '#7a5a38'; ctx.lineWidth = 3;
      ctx.beginPath(); ctx.moveTo(0, 0); ctx.lineTo(4, -88); ctx.stroke();
    }
    ctx.restore();
    ctx.fillStyle = '#b98a3e'; ctx.beginPath(); ctx.arc(x, y - 138, 8, 0, 6.29); ctx.fill();
    windows(ctx, x, y, 2); door(ctx, x, y);
  } else if (lm.kind === 'shrine') {
    ctx.fillStyle = '#8c3b2c';
    ctx.fillRect(x - 66, y - 128, 14, 128); ctx.fillRect(x + 52, y - 128, 14, 128);
    ctx.beginPath(); ctx.moveTo(x - 92, y - 128); ctx.quadraticCurveTo(x, y - 152, x + 92, y - 128);
    ctx.lineTo(x + 92, y - 112); ctx.quadraticCurveTo(x, y - 134, x - 92, y - 112); ctx.closePath(); ctx.fill();
    ctx.fillRect(x - 74, y - 96, 148, 10);
    ctx.fillStyle = '#5d5a52';
    ctx.beginPath(); ctx.ellipse(x, y - 6, 34, 12, 0, 0, 6.29); ctx.fill();
    lantern(ctx, x - 59, y - 92, lit); lantern(ctx, x + 59, y - 92, lit);
  } else if (lm.kind === 'market') {
    const tents = [[-88, 6, '#a63d2e'], [-8, -26, '#2e7d7b'], [74, 8, '#d99a3d'], [-46, 44, '#7a4a86'], [42, 48, '#4e7d46']];
    for (const [dx, dy, color] of tents) {
      ctx.fillStyle = '#e8dcc0'; ctx.fillRect(x + dx - 34, y + dy - 26, 68, 30);
      ctx.fillStyle = color;
      ctx.beginPath(); ctx.moveTo(x + dx - 44, y + dy - 24); ctx.lineTo(x + dx, y + dy - 66);
      ctx.lineTo(x + dx + 44, y + dy - 24); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,250,230,0.75)'; ctx.lineWidth = 4;
      ctx.beginPath(); ctx.moveTo(x + dx - 22, y + dy - 44); ctx.lineTo(x + dx + 22, y + dy - 44); ctx.stroke();
      ctx.fillStyle = '#b98a3e'; ctx.fillRect(x + dx - 24, y + dy + 6, 12, 10); ctx.fillRect(x + dx + 12, y + dy + 6, 12, 10);
    }
    ctx.strokeStyle = '#5d4426'; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.moveTo(x - 110, y - 78); ctx.quadraticCurveTo(x, y - 52, x + 110, y - 78); ctx.stroke();
    for (let i = 0; i < 9; i++) {
      const px = x - 100 + i * 25, py = y - 74 + Math.sin(i / 8 * Math.PI) * 16;
      ctx.fillStyle = ['#a63d2e', '#d99a3d', '#2e7d7b'][i % 3];
      ctx.beginPath(); ctx.moveTo(px, py); ctx.lineTo(px + 13, py); ctx.lineTo(px + 6, py + 15); ctx.closePath(); ctx.fill();
    }
  } else if (lm.kind === 'spires') {
    for (const [dx, h, w] of [[-70, 120, 30], [-24, 190, 40], [30, 150, 34], [78, 96, 26]]) {
      const grad = ctx.createLinearGradient(x + dx, y - h, x + dx, y);
      grad.addColorStop(0, '#e3f2ec'); grad.addColorStop(0.5, '#7fc4ba'); grad.addColorStop(1, '#35706e');
      ctx.fillStyle = grad;
      ctx.beginPath(); ctx.moveTo(x + dx - w / 2, y); ctx.lineTo(x + dx, y - h);
      ctx.lineTo(x + dx + w / 2, y); ctx.closePath(); ctx.fill();
      ctx.strokeStyle = 'rgba(255,255,255,0.65)'; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(x + dx, y - h); ctx.lineTo(x + dx - w / 6, y); ctx.stroke();
    }
  } else if (lm.kind === 'bridge') {
    ctx.fillStyle = 'rgba(38,128,138,0.8)';
    ctx.beginPath(); ctx.ellipse(x, y + 26, 240, 58, 0, 0, 6.29); ctx.fill();
    ctx.fillStyle = '#c9b586'; ctx.fillRect(x - 230, y - 16, 460, 30);
    ctx.strokeStyle = '#8a7350'; ctx.lineWidth = 3;
    for (let i = -10; i <= 10; i++) { ctx.beginPath(); ctx.moveTo(x + i * 22, y - 16); ctx.lineTo(x + i * 22, y + 14); ctx.stroke(); }
    ctx.strokeStyle = '#6e5636'; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.moveTo(x - 230, y - 34); ctx.lineTo(x + 230, y - 34); ctx.stroke();
    for (let i = -10; i <= 10; i += 2) { ctx.beginPath(); ctx.moveTo(x + i * 22, y - 34); ctx.lineTo(x + i * 22, y - 14); ctx.stroke(); }
    lantern(ctx, x - 150, y - 52, lit); lantern(ctx, x + 150, y - 52, lit);
  }
  // Beacon brazier at every beacon landmark: flame when lit.
  if (lm.beacon) {
    const bx = x + 58, by = y + 18;
    ctx.fillStyle = '#4c4038'; ctx.fillRect(bx - 4, by - 34, 8, 34);
    ctx.fillStyle = '#2e2a26';
    ctx.beginPath(); ctx.moveTo(bx - 17, by - 34); ctx.lineTo(bx + 17, by - 34);
    ctx.lineTo(bx + 9, by - 20); ctx.lineTo(bx - 9, by - 20); ctx.closePath(); ctx.fill();
    if (lit) flame(ctx, bx, by - 36, t);
    else { ctx.fillStyle = 'rgba(90,80,70,0.8)'; ctx.beginPath(); ctx.arc(bx, by - 38, 6, 0, 6.29); ctx.fill(); }
  }
  // Name plate.
  ctx.font = '600 15px Georgia, serif'; ctx.textAlign = 'center';
  const label = lm.name + (lm.beacon ? (lit ? '  ·  lit' : '  ·  beacon dark') : '');
  const w = ctx.measureText(label).width + 22;
  ctx.fillStyle = 'rgba(24,38,40,0.78)';
  roundRect(ctx, x - w / 2, y + 26, w, 24, 7); ctx.fill();
  ctx.fillStyle = '#f4ead2'; ctx.fillText(label, x, y + 43);
}

function beam(ctx, x, y, t) {
  const a = Math.sin(t * 0.45) * 0.5 - 0.25;
  const grad = ctx.createRadialGradient(x, y, 6, x, y, 340);
  grad.addColorStop(0, 'rgba(255,224,130,0.55)'); grad.addColorStop(1, 'rgba(255,224,130,0)');
  ctx.fillStyle = grad;
  ctx.beginPath(); ctx.moveTo(x, y);
  ctx.arc(x, y, 340, a - 0.16, a + 0.16); ctx.closePath(); ctx.fill();
}
function sail(ctx, x, y, w, h) {
  ctx.beginPath(); ctx.moveTo(x, y); ctx.quadraticCurveTo(x + w, y + h * 0.4, x + 6, y + h);
  ctx.lineTo(x - 8, y + h * 0.7); ctx.closePath(); ctx.fill();
}
function door(ctx, x, y) {
  ctx.fillStyle = '#4c331e';
  ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.lineTo(x - 11, y - 30);
  ctx.quadraticCurveTo(x, y - 42, x + 11, y - 30); ctx.lineTo(x + 11, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#d9a441'; ctx.beginPath(); ctx.arc(x + 6, y - 16, 2.6, 0, 6.29); ctx.fill();
}
function windows(ctx, x, y, n) {
  ctx.fillStyle = '#ffd964';
  for (let i = 0; i < n; i++) ctx.fillRect(x - 40 + i * 34, y - 58, 15, 20);
}
export function lantern(ctx, x, y, lit) {
  ctx.strokeStyle = '#4c4038'; ctx.lineWidth = 3;
  ctx.beginPath(); ctx.moveTo(x, y + 26); ctx.lineTo(x, y); ctx.stroke();
  ctx.fillStyle = lit ? '#ffca55' : '#9aa5a0';
  roundRect(ctx, x - 8, y - 14, 16, 20, 4); ctx.fill();
  if (lit) {
    const g = ctx.createRadialGradient(x, y - 4, 2, x, y - 4, 46);
    g.addColorStop(0, 'rgba(255,202,85,0.55)'); g.addColorStop(1, 'rgba(255,202,85,0)');
    ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 4, 46, 0, 6.29); ctx.fill();
  }
}
export function flame(ctx, x, y, t) {
  const flick = Math.sin(t * 11 + x) * 3;
  const g = ctx.createRadialGradient(x, y - 12, 2, x, y - 12, 62);
  g.addColorStop(0, 'rgba(255,190,80,0.65)'); g.addColorStop(1, 'rgba(255,140,40,0)');
  ctx.fillStyle = g; ctx.beginPath(); ctx.arc(x, y - 12, 62, 0, 6.29); ctx.fill();
  ctx.fillStyle = '#ff9a3c';
  ctx.beginPath(); ctx.moveTo(x - 11, y); ctx.quadraticCurveTo(x - 12, y - 26, x + flick, y - 44);
  ctx.quadraticCurveTo(x + 12, y - 24, x + 11, y); ctx.closePath(); ctx.fill();
  ctx.fillStyle = '#ffe08a';
  ctx.beginPath(); ctx.moveTo(x - 6, y); ctx.quadraticCurveTo(x - 5, y - 16, x + flick * 0.6, y - 28);
  ctx.quadraticCurveTo(x + 6, y - 14, x + 6, y); ctx.closePath(); ctx.fill();
}

