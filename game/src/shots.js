// Ember Hollow — screenshot scenes. Each one stages the real game deterministically:
// a morning gather, a night by the fire with wolves closing in, a built camp, and dawn.
import { addStructure } from './world.js';
import { createWolf } from './creatures.js';

function nearestTree(world, x, y) {
  let best = null;
  let bestD = Infinity;
  for (const t of world.trees) {
    const d = Math.hypot(t.x - x, t.y - y);
    if (d < bestD) {
      bestD = d;
      best = t;
    }
  }
  return best;
}

export function applyShot(state, name) {
  const p = state.player;
  const w = state.world;
  state.screen = 'play';
  if (name === 'day') {
    state.timeOfDay = 0.2;
    state.time = state.timeOfDay * 120;
    state.day = 1;
    const tree = nearestTree(w, p.x, p.y);
    p.x = tree.x - 46;
    p.y = tree.y + 30;
    p.facing = 1;
    p.swing = 0.14;
    p.inv = { wood: 6, stone: 2, berry: 4, fibre: 3, meal: 0 };
    state.toast = 'Gathered wood from the old pine';
    state.toastTimer = 3;
  } else if (name === 'night') {
    state.timeOfDay = 0.8;
    state.time = state.timeOfDay * 120;
    state.day = 2;
    addStructure(w, 'campfire', p.x + 90, p.y - 10);
    addStructure(w, 'torch', p.x - 110, p.y + 40);
    p.inv = { wood: 9, stone: 5, berry: 6, fibre: 2, meal: 1 };
    p.health = 82;
    p.hunger = 64;
    const w1 = createWolf(p.x + 260, p.y - 120);
    const w2 = createWolf(p.x + 320, p.y + 90);
    w1.state = 'stalk';
    w2.state = 'stalk';
    state.wolves.push(w1, w2);
    state.toast = 'Night falls — the wolves are coming';
    state.toastTimer = 3;
  } else if (name === 'build') {
    state.timeOfDay = 0.35;
    state.time = state.timeOfDay * 120;
    state.day = 2;
    addStructure(w, 'campfire', p.x + 100, p.y - 20);
    addStructure(w, 'wall', p.x + 60, p.y + 90);
    addStructure(w, 'wall', p.x + 130, p.y + 90);
    addStructure(w, 'torch', p.x - 90, p.y - 60);
    p.inv = { wood: 12, stone: 8, berry: 7, fibre: 5, meal: 2 };
    p.health = 100;
    p.hunger = 88;
    state.toast = 'Camp built — fire, palisade and torch';
    state.toastTimer = 3;
  } else if (name === 'dawn') {
    state.timeOfDay = 0.97;
    state.time = state.timeOfDay * 120;
    state.day = 3;
    addStructure(w, 'campfire', p.x + 90, p.y - 10);
    p.inv = { wood: 4, stone: 3, berry: 2, fibre: 1, meal: 1 };
    p.health = 71;
    p.hunger = 52;
    const w1 = createWolf(p.x + 300, p.y - 60);
    w1.state = 'flee';
    state.wolves.push(w1);
    state.toast = 'Dawn — you survived the night';
    state.toastTimer = 3;
  }
}
