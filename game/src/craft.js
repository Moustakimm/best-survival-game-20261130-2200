// Ember Hollow — crafting: turn gathered wood, stone, berries and fibre into survival.
import { RECIPES } from './config.js';
import { addStructure } from './world.js';

export function canAfford(player, recipe) {
  return Object.entries(recipe.cost).every(([item, n]) => (player.inv[item] ?? 0) >= n);
}

export function nearFire(world, player) {
  for (const s of world.structures) {
    if (s.kind === 'campfire' && s.lit && Math.hypot(s.x - player.x, s.y - player.y) < 190) return true;
  }
  return false;
}

/** Build or cook. Returns a message for the HUD, or null when it cannot be done. */
export function craft(player, world, recipe) {
  if (!canAfford(player, recipe)) return `Need ${Object.entries(recipe.cost).map(([i, n]) => `${n} ${i}`).join(' + ')}`;
  if (recipe.needsFire && !nearFire(world, player)) return 'Cook at a lit campfire';
  for (const [item, n] of Object.entries(recipe.cost)) player.inv[item] -= n;
  if (recipe.id === 'campfire') {
    addStructure(world, 'campfire', player.x + 70 * player.facing, player.y + 30);
    return 'Campfire built — the dark keeps its distance';
  }
  if (recipe.id === 'wall') {
    addStructure(world, 'wall', player.x + 70 * player.facing, player.y + 30);
    return 'Palisade raised — wolves must go around';
  }
  if (recipe.id === 'torch') {
    player.torch = true;
    return 'Torch lit — you carry light now';
  }
  if (recipe.id === 'meal') {
    player.inv.meal += 1;
    return 'Cooked meal ready — press 5 to eat';
  }
  return null;
}

export function recipeList() {
  return RECIPES;
}
