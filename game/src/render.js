// Ember Hollow — everything the eye sees: the valley, its creatures, the firelight, and the HUD.
import { VIEW, WORLD, DAY, COLORS, RECIPES, PLAYER } from './config.js';
import { litLights } from './world.js';

/** 0 = high noon, 1 = deepest night. Also answers day/night for the rules. */
export function timeInfo(t) {
  const isNight = t >= DAY.duskEnd && t < DAY.nightEnd;
  const isDusk = t >= DAY.dayEnd && t < DAY.duskEnd;
  const isDawn = t >= DAY.nightEnd || t < DAY.dawnEnd;
  let darkness = 0;
  if (isDusk) darkness = (t - DAY.dayEnd) / (DAY.duskEnd - DAY.dayEnd) * 0.75;
  else if (isNight) darkness = 0.75 + Math.sin(((t - DAY.duskEnd) / (DAY.nightEnd - DAY.duskEnd)) * Math.PI) * 0.22;
  else if (isDawn) {
    const u = t >= DAY.nightEnd ? (t - DAY.nightEnd) / (1 - DAY.nightEnd) : (t + 1 - DAY.nightEnd) / (1 - DAY.nightEnd);
    darkness = Math.max(0, 0.75 * (1 - u));
  }
  const label = isNight ? 'Night' : isDusk ? 'Dusk' : isDawn ? 'Dawn' : 'Day';
  return { isNight, isDusk, isDawn, darkness, label };
}

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function drawTree(ctx, tree, time) {
  const sway = Math.sin(time * 1.4 + tree.sway) * 2;
  ctx.save();
  ctx.translate(tree.x + sway, tree.y);
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-4 * tree.size, -8 * tree.size, 8 * tree.size, 16 * tree.size);
  if (tree.kind === 'pine') {
    ctx.fillStyle = '#2f6b34';
    for (let i = 0; i < 3; i += 1) {
      const w = (44 - i * 11) * tree.size;
      const y = (-8 - i * 20) * tree.size;
      ctx.beginPath();
      ctx.moveTo(-w / 2, y + 22 * tree.size);
      ctx.lineTo(0, y);
      ctx.lineTo(w / 2, y + 22 * tree.size);
      ctx.closePath();
      ctx.fill();
    }
  } else {
    ctx.fillStyle = '#3f7d3a';
    ctx.beginPath();
    ctx.arc(-14 * tree.size, -26 * tree.size, 20 * tree.size, 0, Math.PI * 2);
    ctx.arc(12 * tree.size, -30 * tree.size, 22 * tree.size, 0, Math.PI * 2);
    ctx.arc(0, -44 * tree.size, 20 * tree.size, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#6aa84f';
    ctx.beginPath();
    ctx.arc(-8 * tree.size, -32 * tree.size, 12 * tree.size, 0, Math.PI * 2);
    ctx.fill();
  }
  if (tree.wood <= 0) {
    ctx.fillStyle = 'rgba(90,60,30,0.85)';
    ctx.beginPath();
    ctx.arc(0, -14 * tree.size, 6, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawRock(ctx, rock) {
  ctx.save();
  ctx.translate(rock.x, rock.y);
  ctx.fillStyle = '#8b9098';
  ctx.beginPath();
  ctx.ellipse(0, 0, 22 * rock.size, 15 * rock.size, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#aab0b8';
  ctx.beginPath();
  ctx.ellipse(-5 * rock.size, -5 * rock.size, 13 * rock.size, 8 * rock.size, -0.2, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawBush(ctx, bush, time) {
  ctx.save();
  ctx.translate(bush.x, bush.y);
  ctx.fillStyle = '#2e6b2f';
  ctx.beginPath();
  ctx.arc(-10 * bush.size, 0, 13 * bush.size, 0, Math.PI * 2);
  ctx.arc(10 * bush.size, -2, 14 * bush.size, 0, Math.PI * 2);
  ctx.arc(0, -10 * bush.size, 13 * bush.size, 0, Math.PI * 2);
  ctx.fill();
  if (bush.berries > 0) {
    for (let i = 0; i < bush.berries; i += 1) {
      const a = (i / 3) * Math.PI * 2 + bush.size;
      ctx.fillStyle = COLORS.berry;
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 11, -4 + Math.sin(a) * 8, 4, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e88ba0';
      ctx.beginPath();
      ctx.arc(Math.cos(a) * 11 - 1, -5 + Math.sin(a) * 8, 1.5, 0, Math.PI * 2);
      ctx.fill();
    }
  }
  ctx.restore();
}

function drawCampfire(ctx, s, time) {
  const flick = 1 + Math.sin(time * 9 + s.x) * 0.12 + Math.sin(time * 23) * 0.06;
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = '#7d838c';
  for (let i = 0; i < 6; i += 1) {
    const a = (i / 6) * Math.PI * 2;
    ctx.beginPath();
    ctx.arc(Math.cos(a) * 20, Math.sin(a) * 14, 5, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.strokeStyle = '#6b4423';
  ctx.lineWidth = 5;
  ctx.beginPath();
  ctx.moveTo(-12, 6);
  ctx.lineTo(12, -6);
  ctx.moveTo(12, 6);
  ctx.lineTo(-12, -6);
  ctx.stroke();
  if (s.lit) {
    ctx.fillStyle = COLORS.fire;
    ctx.beginPath();
    ctx.moveTo(0, -30 * flick);
    ctx.quadraticCurveTo(12 * flick, -8, 7, 2);
    ctx.quadraticCurveTo(0, 8, -7, 2);
    ctx.quadraticCurveTo(-12 * flick, -8, 0, -30 * flick);
    ctx.fill();
    ctx.fillStyle = COLORS.fireCore;
    ctx.beginPath();
    ctx.moveTo(0, -18 * flick);
    ctx.quadraticCurveTo(7, -4, 4, 2);
    ctx.quadraticCurveTo(0, 6, -4, 2);
    ctx.quadraticCurveTo(-7, -4, 0, -18 * flick);
    ctx.fill();
  }
  ctx.restore();
}

function drawWall(ctx, s) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = '#7a5230';
  for (let i = -1; i <= 1; i += 1) {
    ctx.beginPath();
    ctx.moveTo(i * 16 - 7, 14);
    ctx.lineTo(i * 16 - 7, -14);
    ctx.lineTo(i * 16 + 7, -20);
    ctx.lineTo(i * 16 + 7, 14);
    ctx.closePath();
    ctx.fill();
  }
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-28, -4, 56, 6);
  ctx.restore();
}

function drawTorchStand(ctx, s, time) {
  ctx.save();
  ctx.translate(s.x, s.y);
  ctx.fillStyle = '#5d3a1e';
  ctx.fillRect(-3, -18, 6, 22);
  const flick = 1 + Math.sin(time * 11 + s.y) * 0.15;
  ctx.fillStyle = COLORS.fire;
  ctx.beginPath();
  ctx.arc(0, -22, 7 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.fireCore;
  ctx.beginPath();
  ctx.arc(0, -22, 3.5 * flick, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPlayer(ctx, p, time) {
  ctx.save();
  ctx.translate(p.x, p.y);
  const bob = p.moving ? Math.sin(p.walkPhase) * 2 : Math.sin(time * 2) * 1;
  const flash = p.hurtFlash > 0;
  // Shadow
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 14, 15, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  // Cloak body (teal, Wren the forager)
  ctx.fillStyle = flash ? '#e86a6a' : '#2e7d7b';
  ctx.beginPath();
  ctx.moveTo(-13, 12);
  ctx.quadraticCurveTo(-15, -6 + bob, -8, -10 + bob);
  ctx.lineTo(8, -10 + bob);
  ctx.quadraticCurveTo(15, -6 + bob, 13, 12);
  ctx.closePath();
  ctx.fill();
  // Hood + face
  ctx.fillStyle = flash ? '#e86a6a' : '#2e7d7b';
  ctx.beginPath();
  ctx.arc(0, -14 + bob, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(p.facing * 3, -13 + bob, 7.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#1d2b2b';
  ctx.beginPath();
  ctx.arc(p.facing * 5, -14 + bob, 1.6, 0, Math.PI * 2);
  ctx.arc(p.facing * 1, -14 + bob, 1.6, 0, Math.PI * 2);
  ctx.fill();
  // Axe swing
  if (p.swing > 0) {
    const u = 1 - p.swing / PLAYER.swingSeconds;
    const ang = -1.9 + u * 2.6;
    ctx.save();
    ctx.rotate(p.facing > 0 ? ang : Math.PI - ang);
    ctx.strokeStyle = '#6b4423';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(10, 0);
    ctx.lineTo(26, -6);
    ctx.stroke();
    ctx.fillStyle = '#c8ccd2';
    ctx.beginPath();
    ctx.moveTo(26, -14);
    ctx.lineTo(36, -6);
    ctx.lineTo(26, 2);
    ctx.closePath();
    ctx.fill();
    ctx.restore();
  }
  ctx.restore();
}

function drawWolf(ctx, w, time, isNight) {
  ctx.save();
  ctx.translate(w.x, w.y);
  const run = Math.sin(w.phase) * 3;
  ctx.fillStyle = 'rgba(0,0,0,0.25)';
  ctx.beginPath();
  ctx.ellipse(0, 12, 16, 5, 0, 0, Math.PI * 2);
  ctx.fill();
  const dir = w.face ?? 1;
  ctx.scale(dir, 1);
  ctx.fillStyle = w.flash > 0 ? '#d8d8d8' : '#6f6f78';
  // Tail
  ctx.beginPath();
  ctx.moveTo(-16, -2);
  ctx.quadraticCurveTo(-26, -6 + run, -24, 2);
  ctx.quadraticCurveTo(-18, 4, -15, 2);
  ctx.closePath();
  ctx.fill();
  // Body
  ctx.beginPath();
  ctx.ellipse(0, 0, 20, 11, 0, 0, Math.PI * 2);
  ctx.fill();
  // Legs
  ctx.fillStyle = '#5a5a63';
  for (const lx of [-11, -4, 6, 12]) {
    ctx.fillRect(lx - 2, 6, 4, 9 + (lx % 2 === 0 ? run : -run));
  }
  // Head + ears
  ctx.fillStyle = w.flash > 0 ? '#d8d8d8' : '#6f6f78';
  ctx.beginPath();
  ctx.arc(18, -6, 10, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(12, -14);
  ctx.lineTo(14, -22);
  ctx.lineTo(19, -14);
  ctx.moveTo(20, -15);
  ctx.lineTo(24, -22);
  ctx.lineTo(26, -13);
  ctx.fill();
  // Snout
  ctx.beginPath();
  ctx.ellipse(27, -3, 6, 4, 0, 0, Math.PI * 2);
  ctx.fill();
  // Eye: glows red at night
  ctx.fillStyle = isNight ? '#ff4d4d' : '#c94f4f';
  ctx.beginPath();
  ctx.arc(20, -8, 2.4, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawPond(ctx, pond, time) {
  ctx.save();
  ctx.fillStyle = COLORS.pondDeep;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx, pond.ry, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = COLORS.pond;
  ctx.beginPath();
  ctx.ellipse(pond.x, pond.y, pond.rx - 12, pond.ry - 9, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,0.35)';
  ctx.lineWidth = 2;
  for (let i = 0; i < 3; i += 1) {
    const u = ((time * 0.12 + i / 3) % 1);
    ctx.beginPath();
    ctx.ellipse(pond.x, pond.y, (pond.rx - 30) * u, (pond.ry - 20) * u, 0, 0.3, Math.PI * 1.4);
    ctx.stroke();
  }
  ctx.restore();
}

function drawGround(ctx, world, cam, time) {
  ctx.fillStyle = COLORS.ground;
  ctx.fillRect(cam.x, cam.y, VIEW.width, VIEW.height);
  // Mown patches for texture
  ctx.fillStyle = 'rgba(0,0,0,0.05)';
  for (let i = 0; i < 40; i += 1) {
    const gx = ((i * 397) % WORLD.width);
    const gy = ((i * 251) % WORLD.height);
    if (gx < cam.x - 100 || gx > cam.x + VIEW.width + 100 || gy < cam.y - 100 || gy > cam.y + VIEW.height + 100) continue;
    ctx.beginPath();
    ctx.ellipse(gx, gy, 90, 55, (i % 5) * 0.5, 0, Math.PI * 2);
    ctx.fill();
  }
  for (const t of world.tufts) {
    if (t.x < cam.x - 20 || t.x > cam.x + VIEW.width + 20 || t.y < cam.y - 20 || t.y > cam.y + VIEW.height + 20) continue;
    ctx.strokeStyle = '#4e7f38';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(t.x, t.y);
    ctx.lineTo(t.x + t.lean * 6, t.y - 9);
    ctx.moveTo(t.x + 4, t.y);
    ctx.lineTo(t.x + 4 + t.lean * 6, t.y - 7);
    ctx.stroke();
  }
  for (const f of world.flowers) {
    if (f.x < cam.x - 20 || f.x > cam.x + VIEW.width + 20 || f.y < cam.y - 20 || f.y > cam.y + VIEW.height + 20) continue;
    ctx.fillStyle = f.color;
    ctx.beginPath();
    ctx.arc(f.x, f.y, 3.5, 0, Math.PI * 2);
    ctx.fill();
  }
}

/** Night darkness with warm holes punched out around every light. */
function drawLighting(ctx, state, cam, info) {
  if (info.darkness <= 0.02) return;
  const light = document.createElement('canvas');
  light.width = VIEW.width;
  light.height = VIEW.height;
  const lctx = light.getContext('2d');
  lctx.fillStyle = `rgba(10, 18, 42, ${info.darkness})`;
  lctx.fillRect(0, 0, VIEW.width, VIEW.height);
  lctx.globalCompositeOperation = 'destination-out';
  const holes = [...litLights(state.world, state.player), { x: state.player.x, y: state.player.y, radius: 120, warm: false }];
  for (const h of holes) {
    const sx = h.x - cam.x;
    const sy = h.y - cam.y;
    const g = lctx.createRadialGradient(sx, sy, 10, sx, sy, h.radius);
    g.addColorStop(0, 'rgba(0,0,0,0.95)');
    g.addColorStop(0.7, 'rgba(0,0,0,0.55)');
    g.addColorStop(1, 'rgba(0,0,0,0)');
    lctx.fillStyle = g;
    lctx.beginPath();
    lctx.arc(sx, sy, h.radius, 0, Math.PI * 2);
    lctx.fill();
  }
  ctx.drawImage(light, 0, 0);
  // Warm glow wash over the firelight.
  ctx.save();
  ctx.globalCompositeOperation = 'lighter';
  for (const h of litLights(state.world, state.player)) {
    const sx = h.x - cam.x;
    const sy = h.y - cam.y;
    const g = ctx.createRadialGradient(sx, sy, 4, sx, sy, h.radius * 0.8);
    g.addColorStop(0, 'rgba(255,150,50,0.20)');
    g.addColorStop(1, 'rgba(255,150,50,0)');
    ctx.fillStyle = g;
    ctx.beginPath();
    ctx.arc(sx, sy, h.radius * 0.8, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();
}

function drawBar(ctx, x, y, w, h, frac, fill, label) {
  ctx.fillStyle = 'rgba(20,16,10,0.72)';
  rr(ctx, x - 2, y - 2, w + 4, h + 4, 6);
  ctx.fill();
  ctx.fillStyle = '#3a2f22';
  rr(ctx, x, y, w, h, 4);
  ctx.fill();
  ctx.fillStyle = fill;
  if (frac > 0) {
    rr(ctx, x, y, Math.max(6, w * frac), h, 4);
    ctx.fill();
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 12px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(label, x + 8, y + h / 2 + 0.5);
}

function drawHeart(ctx, x, y, filled) {
  ctx.save();
  ctx.translate(x, y);
  ctx.fillStyle = filled ? '#e84a5f' : 'rgba(255,255,255,0.25)';
  ctx.beginPath();
  ctx.moveTo(0, 6);
  ctx.bezierCurveTo(-9, -3, -5, -10, 0, -5);
  ctx.bezierCurveTo(5, -10, 9, -3, 0, 6);
  ctx.fill();
  ctx.restore();
}

function drawHUD(ctx, state, info) {
  const p = state.player;
  // Top-left panel: health hearts + hunger bar
  ctx.fillStyle = 'rgba(20,16,10,0.62)';
  rr(ctx, 14, 12, 250, 74, 12);
  ctx.fill();
  for (let i = 0; i < 5; i += 1) {
    drawHeart(ctx, 34 + i * 26, 34, p.health > i * 20);
  }
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${Math.ceil(p.health)} HP`, 168, 34);
  drawBar(ctx, 28, 54, 190, 16, p.hunger / PLAYER.maxHunger, '#e8a13c', `Hunger ${Math.ceil(p.hunger)}`);
  // Top-centre: day counter + sun/moon dial
  ctx.fillStyle = 'rgba(20,16,10,0.62)';
  rr(ctx, VIEW.width / 2 - 130, 12, 260, 44, 12);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = 'bold 17px system-ui, sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText(`Day ${state.day} — ${info.label}`, VIEW.width / 2, 34);
  const dialX = VIEW.width / 2 + 96;
  ctx.strokeStyle = 'rgba(255,255,255,0.5)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(dialX, 34, 11, 0, Math.PI * 2);
  ctx.stroke();
  const a = -Math.PI / 2 + state.timeOfDay * Math.PI * 2;
  ctx.fillStyle = info.isNight ? '#f2e6b8' : '#ffcf4d';
  ctx.beginPath();
  ctx.arc(dialX + Math.cos(a) * 11, 34 + Math.sin(a) * 11, 5, 0, Math.PI * 2);
  ctx.fill();
  // Threat banner
  if (state.wolves.length > 0) {
    ctx.fillStyle = 'rgba(120,20,20,0.75)';
    rr(ctx, VIEW.width / 2 - 110, 64, 220, 26, 8);
    ctx.fill();
    ctx.fillStyle = '#ffd7d7';
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(`⚠ ${state.wolves.length} ${state.wolves.length === 1 ? 'wolf' : 'wolves'} near!`, VIEW.width / 2, 77);
  }
  // Bottom-left: inventory slots
  const items = [
    { id: 'wood', name: 'Wood', color: '#a9713a' },
    { id: 'stone', name: 'Stone', color: '#9aa0a8' },
    { id: 'berry', name: 'Berry', color: '#c94f6d' },
    { id: 'fibre', name: 'Fibre', color: '#c9b458' },
    { id: 'meal', name: 'Meal', color: '#e8a13c' },
  ];
  ctx.fillStyle = 'rgba(20,16,10,0.62)';
  rr(ctx, 14, VIEW.height - 66, 46 * items.length + 14, 52, 12);
  ctx.fill();
  items.forEach((it, i) => {
    const x = 22 + i * 46;
    const y = VIEW.height - 58;
    ctx.fillStyle = 'rgba(255,255,255,0.12)';
    rr(ctx, x, y, 38, 38, 8);
    ctx.fill();
    ctx.fillStyle = it.color;
    ctx.beginPath();
    ctx.arc(x + 19, y + 15, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(String(p.inv[it.id] ?? 0), x + 19, y + 31);
  });
  // Bottom-right: craft menu
  ctx.fillStyle = 'rgba(20,16,10,0.62)';
  rr(ctx, VIEW.width - 330, VIEW.height - 158, 316, 144, 12);
  ctx.fill();
  ctx.fillStyle = '#ffe9b0';
  ctx.font = 'bold 13px system-ui, sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('CRAFT — build from what you gather', VIEW.width - 318, VIEW.height - 140);
  RECIPES.forEach((r, i) => {
    const y = VIEW.height - 122 + i * 28;
    const afford = Object.entries(r.cost).every(([item, n]) => (p.inv[item] ?? 0) >= n);
    ctx.fillStyle = afford ? '#b8f0a8' : 'rgba(255,255,255,0.55)';
    ctx.font = 'bold 13px system-ui, sans-serif';
    ctx.fillText(`[${r.key}] ${r.name}`, VIEW.width - 318, y);
    ctx.fillStyle = 'rgba(255,255,255,0.75)';
    ctx.font = '12px system-ui, sans-serif';
    ctx.textAlign = 'right';
    ctx.fillText(Object.entries(r.cost).map(([item, n]) => `${n} ${item}`).join(' + '), VIEW.width - 26, y);
    ctx.textAlign = 'left';
  });
  // Controls hint
  ctx.fillStyle = 'rgba(20,16,10,0.55)';
  rr(ctx, 14, 96, 268, 62, 10);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = '12px system-ui, sans-serif';
  ctx.fillText('WASD move · Click gather / attack', 24, 112);
  ctx.fillText('E gather · Q eat berry · 5 eat meal', 24, 130);
  ctx.fillText('1-4 craft · stay by fire at night', 24, 148);
  // Toast message
  if (state.toast && state.toastTimer > 0) {
    ctx.font = 'bold 14px system-ui, sans-serif';
    ctx.fillStyle = 'rgba(20,16,10,0.78)';
    const w = ctx.measureText(state.toast).width + 28;
    rr(ctx, VIEW.width / 2 - w / 2, VIEW.height - 190, w, 30, 10);
    ctx.fill();
    ctx.fillStyle = '#ffe9b0';
    ctx.textAlign = 'center';
    ctx.fillText(state.toast, VIEW.width / 2, VIEW.height - 175);
  }
}

function drawTitle(ctx, state) {
  ctx.fillStyle = 'rgba(8,12,26,0.72)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('Ember Hollow', VIEW.width / 2, 260);
  ctx.fillStyle = '#fff';
  ctx.font = '20px Georgia, serif';
  ctx.fillText('Gather by day. Build by dusk. Survive the wolves by night.', VIEW.width / 2, 306);
  ctx.font = '16px system-ui, sans-serif';
  ctx.fillStyle = '#cfe3c0';
  ctx.fillText('WASD move · Click to gather wood, stone and berries · 1-4 craft', VIEW.width / 2, 360);
  ctx.fillText('Campfire light keeps the wolves back — hunger never waits.', VIEW.width / 2, 386);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 22px system-ui, sans-serif';
  ctx.fillText('Press ENTER or click to begin', VIEW.width / 2, 452);
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.font = '13px system-ui, sans-serif';
  ctx.fillText('An original survival game — Wren the forager, the valley of Ember Hollow', VIEW.width / 2, 520);
}

function drawGameOver(ctx, state) {
  ctx.fillStyle = 'rgba(10,6,6,0.78)';
  ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#e84a5f';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The hollow claims you', VIEW.width / 2, 300);
  ctx.fillStyle = '#fff';
  ctx.font = '22px system-ui, sans-serif';
  ctx.fillText(`You survived ${state.day - 1} ${state.day - 1 === 1 ? 'day' : 'days'} — ${state.kills} ${state.kills === 1 ? 'wolf' : 'wolves'} driven off`, VIEW.width / 2, 356);
  ctx.fillStyle = '#ffd76a';
  ctx.font = 'bold 20px system-ui, sans-serif';
  ctx.fillText('Press R to try again', VIEW.width / 2, 420);
}

export function render(ctx, state) {
  const info = timeInfo(state.timeOfDay);
  const cam = {
    x: Math.max(0, Math.min(WORLD.width - VIEW.width, state.player.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW.height, state.player.y - VIEW.height / 2)),
  };
  ctx.save();
  ctx.translate(-cam.x, -cam.y);
  drawGround(ctx, state.world, cam, state.time);
  drawPond(ctx, state.world.pond, state.time);
  // Sort drawables by y so nearer things overlap farther ones.
  const drawables = [];
  for (const t of state.world.trees) drawables.push({ y: t.y, fn: () => drawTree(ctx, t, state.time) });
  for (const r of state.world.rocks) drawables.push({ y: r.y, fn: () => drawRock(ctx, r) });
  for (const b of state.world.bushes) drawables.push({ y: b.y, fn: () => drawBush(ctx, b, state.time) });
  for (const s of state.world.structures) {
    drawables.push({
      y: s.y,
      fn: () => {
        if (s.kind === 'campfire') drawCampfire(ctx, s, state.time);
        else if (s.kind === 'wall') drawWall(ctx, s);
        else drawTorchStand(ctx, s, state.time);
      },
    });
  }
  for (const w of state.wolves) drawables.push({ y: w.y, fn: () => drawWolf(ctx, w, state.time, info.isNight) });
  drawables.push({ y: state.player.y, fn: () => drawPlayer(ctx, state.player, state.time) });
  drawables.sort((a, b) => a.y - b.y);
  for (const d of drawables) d.fn();
  // Floating pickup labels
  ctx.font = 'bold 15px system-ui, sans-serif';
  ctx.textAlign = 'center';
  for (const f of state.floats) {
    ctx.fillStyle = `rgba(255,233,176,${Math.min(1, f.life * 2)})`;
    ctx.fillText(f.label, f.x, f.y - (1 - f.life) * 30);
  }
  ctx.restore();
  drawLighting(ctx, state, cam, info);
  // Stars at night
  if (info.darkness > 0.4) {
    ctx.fillStyle = `rgba(255,255,255,${(info.darkness - 0.4) * 0.9})`;
    for (let i = 0; i < 60; i += 1) {
      const sx = ((i * 173) % VIEW.width);
      const sy = ((i * 97) % 300);
      ctx.fillRect(sx, sy, 2, 2);
    }
  }
  drawHUD(ctx, state, info);
  if (state.raining && state.screen === 'play') {
    ctx.strokeStyle = 'rgba(180,200,230,0.35)';
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    for (let i = 0; i < 70; i += 1) {
      const rx = ((i * 181 + state.time * 260) % (VIEW.width + 40)) - 20;
      const ry = ((i * 137 + state.time * 700) % (VIEW.height + 40)) - 20;
      ctx.moveTo(rx, ry);
      ctx.lineTo(rx - 6, ry + 16);
    }
    ctx.stroke();
  }
  if (state.screen === 'title') drawTitle(ctx, state);
  if (state.screen === 'over') drawGameOver(ctx, state);
  // Low-health vignette
  if (state.player.health < 30 && state.screen === 'play') {
    const g = ctx.createRadialGradient(VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.3, VIEW.width / 2, VIEW.height / 2, VIEW.height * 0.75);
    g.addColorStop(0, 'rgba(200,0,0,0)');
    g.addColorStop(1, `rgba(200,0,0,${0.35 * (1 - state.player.health / 30)})`);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, VIEW.width, VIEW.height);
  }
}
