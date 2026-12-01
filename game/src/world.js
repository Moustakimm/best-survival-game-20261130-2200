// Ember Hollow — the valley: trees, rocks, berry bushes, a pond, and what the player builds.
import { WORLD, GATHER } from './config.js';
import { mulberry32, range, pick } from './random.js';

export function generateWorld(seed) {
  const rng = mulberry32(seed);
  const world = { trees: [], rocks: [], bushes: [], pond: null, flowers: [], tufts: [], structures: [] };
  // A pond in the north-west, away from the spawn clearing.
  world.pond = { x: 430, y: 360, rx: 210, ry: 130 };
  const clearOfPond = (x, y, pad) => {
    const dx = (x - world.pond.x) / (world.pond.rx + pad);
    const dy = (y - world.pond.y) / (world.pond.ry + pad);
    return dx * dx + dy * dy > 1;
  };
  const scatter = (count, minEdge) => {
    const spots = [];
    let guard = 0;
    while (spots.length < count && guard < count * 40) {
      guard += 1;
      const x = range(rng, minEdge, WORLD.width - minEdge);
      const y = range(rng, minEdge, WORLD.height - minEdge);
      if (!clearOfPond(x, y, 60)) continue;
      if (Math.hypot(x - WORLD.width / 2, y - WORLD.height / 2) < 150) continue; // spawn clearing
      if (spots.some((s) => Math.hypot(s.x - x, s.y - y) < 70)) continue;
      spots.push({ x, y });
    }
    return spots;
  };
  for (const s of scatter(64, 70)) {
    world.trees.push({ ...s, kind: pick(rng, ['pine', 'pine', 'oak']), size: range(rng, 0.85, 1.25), wood: GATHER.treeWood, sway: rng() * Math.PI * 2 });
  }
  for (const s of scatter(26, 70)) {
    world.rocks.push({ ...s, size: range(rng, 0.8, 1.3), stone: GATHER.rockStone });
  }
  for (const s of scatter(22, 70)) {
    world.bushes.push({ ...s, size: range(rng, 0.9, 1.2), berries: GATHER.bushBerry, regrow: 0 });
  }
  for (let i = 0; i < 130; i += 1) {
    const x = range(rng, 30, WORLD.width - 30);
    const y = range(rng, 30, WORLD.height - 30);
    if (!clearOfPond(x, y, 10)) continue;
    world.flowers.push({ x, y, color: pick(rng, ['#e8e6f0', '#f2c94c', '#e88bb0', '#c9a7e8']), phase: rng() * 6 });
  }
  for (let i = 0; i < 260; i += 1) {
    const x = range(rng, 20, WORLD.width - 20);
    const y = range(rng, 20, WORLD.height - 20);
    if (!clearOfPond(x, y, 10)) continue;
    world.tufts.push({ x, y, lean: range(rng, -0.3, 0.3) });
  }
  return world;
}

/** The nearest gatherable node of any kind within range of (x, y), or null. */
export function nearestNode(world, x, y, maxDist) {
  let best = null;
  let bestD = maxDist;
  const consider = (list, kind) => {
    for (const node of list) {
      const d = Math.hypot(node.x - x, node.y - y);
      if (d < bestD) {
        bestD = d;
        best = { kind, node, dist: d };
      }
    }
  };
  consider(world.trees.filter((t) => t.wood > 0), 'tree');
  consider(world.rocks.filter((r) => r.stone > 0), 'rock');
  consider(world.bushes.filter((b) => b.berries > 0), 'bush');
  return best;
}

/** Take one unit from a node; returns what was gathered, or null when it is spent. */
export function harvest(node, kind) {
  if (kind === 'tree' && node.wood > 0) {
    node.wood -= 1;
    return { item: 'wood', amount: 1, label: '+1 Wood' };
  }
  if (kind === 'rock' && node.stone > 0) {
    node.stone -= 1;
    return { item: 'stone', amount: 1, label: '+1 Stone' };
  }
  if (kind === 'bush' && node.berries > 0) {
    node.berries -= 1;
    return { item: 'berry', amount: 1, label: '+1 Berry' };
  }
  return null;
}

export function addStructure(world, kind, x, y) {
  const s = { kind, x, y, lit: kind === 'campfire', hp: kind === 'wall' ? 60 : 0, angle: 0 };
  world.structures.push(s);
  return s;
}

/** Lit campfires and torches on the map, for light and wolf-repelling. */
export function litLights(world, player) {
  const lights = [];
  for (const s of world.structures) {
    if (s.kind === 'campfire' && s.lit) lights.push({ x: s.x, y: s.y, radius: 260, warm: true });
    if (s.kind === 'torch') lights.push({ x: s.x, y: s.y, radius: 130, warm: true });
  }
  if (player.torch) lights.push({ x: player.x, y: player.y, radius: 150, warm: true });
  return lights;
}
