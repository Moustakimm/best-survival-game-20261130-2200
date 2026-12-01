// Ember Hollow — the grey wolves that hunt after dark, and keep their distance from fire.
import { WOLF, WORLD } from './config.js';
import { litLights } from './world.js';

export function createWolf(x, y) {
  return {
    x, y,
    hp: WOLF.maxHealth,
    kx: 0, ky: 0, // knockback velocity
    biteTimer: 0,
    flash: 0,
    phase: Math.random() * Math.PI * 2,
    state: 'stalk', // stalk | attack | flee
    howl: 0,
  };
}

/** Spawn `count` wolves at the world's edge, away from the player's firelight. */
export function spawnWolves(wolves, player, count, rng) {
  for (let i = 0; i < count; i += 1) {
    const angle = rng() * Math.PI * 2;
    const x = Math.max(40, Math.min(WORLD.width - 40, player.x + Math.cos(angle) * WOLF.spawnDistance));
    const y = Math.max(40, Math.min(WORLD.height - 40, player.y + Math.sin(angle) * WOLF.spawnDistance));
    wolves.push(createWolf(x, y));
  }
}

function nearLight(world, player, x, y) {
  for (const light of litLights(world, player)) {
    if (Math.hypot(x - light.x, y - light.y) < WOLF.fireKeepAway) return true;
  }
  return false;
}

export function updateWolves(wolves, player, world, isNight, dt, onEvent) {
  const speed = isNight ? WOLF.nightSpeed : WOLF.speed;
  for (const w of wolves) {
    w.phase += dt * 8;
    if (w.flash > 0) w.flash -= dt;
    if (w.biteTimer > 0) w.biteTimer -= dt;
    // Knockback decays.
    w.x += w.kx * dt;
    w.y += w.ky * dt;
    w.kx *= Math.pow(0.02, dt);
    w.ky *= Math.pow(0.02, dt);
    const d = Math.hypot(player.x - w.x, player.y - w.y);
    const inFirelight = nearLight(world, player, w.x, w.y);
    if (w.state === 'flee') {
      const a = Math.atan2(w.y - player.y, w.x - player.x);
      w.face = Math.cos(a) > 0 ? 1 : -1;
      w.x += Math.cos(a) * speed * 1.15 * dt;
      w.y += Math.sin(a) * speed * 1.15 * dt;
      if (d > 700) w.gone = true;
      continue;
    }
    if (inFirelight && d > 120) {
      // Circle the firelight, unwilling to step in.
      const a = Math.atan2(w.y - player.y, w.x - player.x) + Math.PI / 2;
      w.x += Math.cos(a) * speed * 0.5 * dt;
      w.y += Math.sin(a) * speed * 0.5 * dt;
      continue;
    }
    if (d > 26) {
      const a = Math.atan2(player.y - w.y, player.x - w.x);
      w.face = Math.cos(a) > 0 ? 1 : -1;
      w.x += Math.cos(a) * speed * dt;
      w.y += Math.sin(a) * speed * dt;
    } else if (w.biteTimer <= 0) {
      w.biteTimer = WOLF.biteCooldown;
      player.health = Math.max(0, player.health - WOLF.biteDamage);
      player.hurtFlash = 0.35;
      onEvent({ type: 'bitten', x: player.x, y: player.y - 24, label: `-${WOLF.biteDamage} HP` });
    }
  }
  // Dawn breaks their nerve: wolves still out at first light flee.
  return wolves.filter((w) => !w.gone && w.hp > 0);
}

/** At dawn, every living wolf turns tail. */
export function wolvesFlee(wolves) {
  for (const w of wolves) w.state = 'flee';
}
