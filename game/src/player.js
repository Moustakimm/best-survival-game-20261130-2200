// Ember Hollow — Wren, the forager: movement, gathering, eating, and the axe swing.
import { WORLD, PLAYER, GATHER } from './config.js';
import { nearestNode, harvest } from './world.js';

export function createPlayer() {
  return {
    x: WORLD.width / 2,
    y: WORLD.height / 2,
    vx: 0,
    vy: 0,
    facing: 1, // 1 right, -1 left
    health: PLAYER.maxHealth,
    hunger: PLAYER.maxHunger,
    torch: false,
    swing: 0, // seconds left on the axe swing
    swingTarget: null,
    hurtFlash: 0,
    walkPhase: 0,
    moving: false,
    inv: { wood: 0, stone: 0, berry: 0, fibre: 0, meal: 0 },
  };
}

function clampToWorld(p) {
  p.x = Math.max(24, Math.min(WORLD.width - 24, p.x));
  p.y = Math.max(24, Math.min(WORLD.height - 24, p.y));
}

function blockedByWall(world, x, y) {
  for (const s of world.structures) {
    if (s.kind !== 'wall') continue;
    if (Math.abs(x - s.x) < 26 && Math.abs(y - s.y) < 26) return true;
  }
  return false;
}

export function updatePlayer(player, world, input, dt, onEvent) {
  let mx = 0;
  let my = 0;
  if (input.down('a') || input.down('arrowleft')) mx -= 1;
  if (input.down('d') || input.down('arrowright')) mx += 1;
  if (input.down('w') || input.down('arrowup')) my -= 1;
  if (input.down('s') || input.down('arrowdown')) my += 1;
  const len = Math.hypot(mx, my) || 1;
  const speed = PLAYER.speed;
  const nx = player.x + (mx / len) * speed * dt;
  const ny = player.y + (my / len) * speed * dt;
  player.moving = mx !== 0 || my !== 0;
  if (player.moving) {
    player.walkPhase += dt * 11;
    if (mx !== 0) player.facing = mx > 0 ? 1 : -1;
    if (!blockedByWall(world, nx, player.y)) player.x = nx;
    if (!blockedByWall(world, player.x, ny)) player.y = ny;
  }
  clampToWorld(player);
  if (player.swing > 0) player.swing -= dt;
  if (player.hurtFlash > 0) player.hurtFlash -= dt;
  // Hunger drains; starving drains health.
  player.hunger = Math.max(0, player.hunger - PLAYER.hungerDrain * dt);
  if (player.hunger <= 0) {
    player.health = Math.max(0, player.health - PLAYER.starveDrain * dt);
    onEvent({ type: 'starving' });
  }
  return player;
}

/** Eat a berry (Q) or a cooked meal (key 5 / click). Returns a label or null. */
export function eat(player, what) {
  if (what === 'berry' && player.inv.berry > 0) {
    player.inv.berry -= 1;
    player.hunger = Math.min(PLAYER.maxHunger, player.hunger + 18);
    player.health = Math.min(PLAYER.maxHealth, player.health + 4);
    return 'Ate a berry  +18 hunger';
  }
  if (what === 'meal' && player.inv.meal > 0) {
    player.inv.meal -= 1;
    player.hunger = Math.min(PLAYER.maxHunger, player.hunger + 40);
    player.health = Math.min(PLAYER.maxHealth, player.health + 12);
    return 'Ate a cooked meal  +40 hunger';
  }
  return null;
}

/** Mouse click or E: gather the nearest node, or swing at a wolf. */
export function act(player, world, wolves, target, onEvent) {
  if (player.swing > 0) return;
  player.swing = PLAYER.swingSeconds;
  player.swingTarget = target;
  // Attack a wolf in range first.
  let wolf = null;
  let wolfD = PLAYER.attackRange;
  for (const w of wolves) {
    const d = Math.hypot(w.x - player.x, w.y - player.y);
    if (d < wolfD) {
      wolfD = d;
      wolf = w;
    }
  }
  if (wolf) {
    wolf.hp -= PLAYER.attackDamage;
    wolf.kx = ((wolf.x - player.x) / (wolfD || 1)) * 260;
    wolf.ky = ((wolf.y - player.y) / (wolfD || 1)) * 260;
    wolf.flash = 0.15;
    onEvent({ type: 'hit', x: wolf.x, y: wolf.y, label: `-${PLAYER.attackDamage}` });
    if (wolf.hp <= 0) onEvent({ type: 'wolfDown', x: wolf.x, y: wolf.y });
    return;
  }
  // Otherwise gather the nearest node in reach.
  const hit = nearestNode(world, player.x, player.y, PLAYER.gatherRange + 40);
  if (hit) {
    const got = harvest(hit.node, hit.kind);
    if (got) {
      player.inv[got.item] += got.amount;
      if (hit.kind === 'tree') player.inv.fibre += 0; // fibre comes from bushes
      onEvent({ type: 'gather', x: hit.node.x, y: hit.node.y - 20, label: got.label });
      if (hit.kind === 'bush' && Math.random() < 0.5) {
        player.inv.fibre += 1;
        onEvent({ type: 'gather', x: hit.node.x, y: hit.node.y - 40, label: '+1 Fibre' });
      }
    }
    return;
  }
  onEvent({ type: 'whiff', x: target.x, y: target.y });
}

export function inventoryCount(player) {
  return Object.values(player.inv).reduce((a, b) => a + b, 0);
}
