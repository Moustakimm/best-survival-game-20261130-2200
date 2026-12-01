// Ember Hollow — tuning constants. One place for every number the game balances on.
export const WORLD = { width: 2600, height: 1800 };
export const VIEW = { width: 1280, height: 800 };
export const DAY_LENGTH = 120; // seconds per full day/night cycle
export const DAY = { dawnEnd: 0.08, dayEnd: 0.52, duskEnd: 0.62, nightEnd: 0.96 };

export const PLAYER = {
  radius: 16,
  speed: 205,
  maxHealth: 100,
  maxHunger: 100,
  hungerDrain: 100 / 150, // hunger empties in ~150s without food
  starveDrain: 4, // health lost per second while starving
  gatherRange: 78,
  attackRange: 92,
  attackDamage: 34,
  swingSeconds: 0.28,
};

export const WOLF = {
  radius: 15,
  speed: 118,
  nightSpeed: 142,
  maxHealth: 68,
  biteDamage: 9,
  biteCooldown: 1.1,
  spawnDistance: 560,
  fireKeepAway: 150, // wolves will not step inside a lit campfire's glow
};

export const GATHER = {
  treeWood: 3,
  treeFibre: 1,
  rockStone: 3,
  bushBerry: 3,
  bushFibre: 1,
  pondFish: 1,
};

export const RECIPES = [
  { key: '1', id: 'campfire', name: 'Campfire', cost: { wood: 5, stone: 3 }, hint: 'light + safety at night' },
  { key: '2', id: 'wall', name: 'Palisade', cost: { wood: 4 }, hint: 'blocks wolves' },
  { key: '3', id: 'torch', name: 'Torch', cost: { wood: 2, fibre: 1 }, hint: 'carry light with you' },
  { key: '4', id: 'meal', name: 'Cooked meal', cost: { berry: 2 }, hint: 'restores 40 hunger', needsFire: true },
];

export const EAT = { berryHunger: 18, berryHealth: 4, mealHunger: 40, mealHealth: 12 };

export const COLORS = {
  grassLight: '#7fae56',
  grassDark: '#5d8f43',
  ground: '#6da055',
  pond: '#4f8fc9',
  pondDeep: '#3a6ea8',
  wood: '#8a5a2b',
  stone: '#9aa0a8',
  berry: '#c94f6d',
  fibre: '#c9b458',
  fire: '#ff9a3c',
  fireCore: '#ffd76a',
  night: '#0d1b33',
  dusk: '#e07840',
};
