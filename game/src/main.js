// Ember Hollow — the loop: days turn, hunger bites, wolves hunt, fires hold the dark.
import { VIEW, WORLD, DAY, DAY_LENGTH, PLAYER } from './config.js';
import { hashSeed } from './random.js';
import { generateWorld } from './world.js';
import { Input } from './input.js';
import { createPlayer, updatePlayer, act, eat } from './player.js';
import { spawnWolves, updateWolves, wolvesFlee } from './creatures.js';
import { craft, recipeList } from './craft.js';
import { render, timeInfo } from './render.js';
import { applyShot } from './shots.js';

const canvas = document.getElementById('game');
const ctx = canvas.getContext('2d');
canvas.width = VIEW.width;
canvas.height = VIEW.height;

const params = new URLSearchParams(location.search);
const seedText = params.get('seed') || 'ember-hollow';
const shotName = params.get('shot');
const seed = hashSeed(seedText);

const input = new Input(canvas);

function freshState() {
  return {
    screen: 'title', // title | play | over
    time: 0,
    timeOfDay: 0.12,
    day: 1,
    player: createPlayer(),
    world: generateWorld(seed),
    wolves: [],
    floats: [],
    toast: '',
    toastTimer: 0,
    kills: 0,
    nightSpawned: false,
    raining: false,
    rainTimer: 14,
    status: document.getElementById('status'),
  };
}

let state = freshState();
if (shotName) applyShot(state, shotName);

function camera() {
  return {
    x: Math.max(0, Math.min(WORLD.width - VIEW.width, state.player.x - VIEW.width / 2)),
    y: Math.max(0, Math.min(WORLD.height - VIEW.height, state.player.y - VIEW.height / 2)),
  };
}

function say(text) {
  state.toast = text;
  state.toastTimer = 3.2;
  if (state.status) state.status.textContent = text;
}

function onEvent(ev) {
  if (ev.type === 'gather' || ev.type === 'hit' || ev.type === 'bitten') {
    state.floats.push({ x: ev.x, y: ev.y, label: ev.label, life: 1 });
  }
  if (ev.type === 'wolfDown') {
    state.kills += 1;
    say('Wolf driven off!');
  }
  if (ev.type === 'bitten') say('A wolf bites you!');
}

function startGame() {
  state = freshState();
  state.screen = 'play';
  say('Day 1 — gather wood, stone and berries before dark');
}

function update(dt) {
  if (state.screen !== 'play') return;
  state.time += dt;
  const prev = state.timeOfDay;
  state.timeOfDay = (state.time / DAY_LENGTH) % 1;
  state.day = Math.floor(state.time / DAY_LENGTH) + 1;
  const info = timeInfo(state.timeOfDay);
  // Night falls: wolves come. Dawn breaks: they flee.
  if (prev < DAY.duskEnd && state.timeOfDay >= DAY.duskEnd) {
    const count = Math.min(4, 1 + Math.floor(state.day / 2));
    spawnWolves(state.wolves, state.player, count, Math.random);
    say(`Night ${state.day} — ${count} ${count === 1 ? 'wolf' : 'wolves'} hunt in the dark`);
    state.nightSpawned = true;
  }
  if (prev < DAY.nightEnd && state.timeOfDay >= DAY.nightEnd) {
    wolvesFlee(state.wolves);
    say(`Dawn of day ${state.day} — you survived the night`);
  }
  // Weather: passing showers.
  state.rainTimer -= dt;
  if (state.rainTimer <= 0) {
    state.raining = !state.raining && Math.random() < 0.35;
    state.rainTimer = state.raining ? 12 + Math.random() * 10 : 18 + Math.random() * 20;
  }
  updatePlayer(state.player, state.world, input, dt, onEvent);
  state.wolves = updateWolves(state.wolves, state.player, state.world, info.isNight, dt, onEvent);
  for (const f of state.floats) f.life -= dt * 0.9;
  state.floats = state.floats.filter((f) => f.life > 0);
  if (state.toastTimer > 0) state.toastTimer -= dt;
  if (state.player.health <= 0) {
    state.screen = 'over';
    say('The hollow claims you');
  }
}

function handleInput() {
  if (state.screen === 'title') {
    if (input.pressed('enter') || input.clicked()) startGame();
    return;
  }
  if (state.screen === 'over') {
    if (input.pressed('r') || input.clicked()) startGame();
    return;
  }
  // Crafting keys.
  for (const recipe of recipeList()) {
    if (input.pressed(recipe.key)) {
      const msg = craft(state.player, state.world, recipe);
      if (msg) say(msg);
    }
  }
  if (input.pressed('q')) {
    const msg = eat(state.player, 'berry');
    if (msg) say(msg);
    else say('No berries — pick some from a bush');
  }
  if (input.pressed('5')) {
    const msg = eat(state.player, 'meal');
    if (msg) say(msg);
    else say('No cooked meal — press 4 by a campfire');
  }
  if (input.pressed('e')) {
    const cam = camera();
    act(state.player, state.world, state.wolves, { x: state.player.x, y: state.player.y }, onEvent);
  }
  if (input.clicked()) {
    const cam = camera();
    const wx = input.mouse.x + cam.x;
    const wy = input.mouse.y + cam.y;
    act(state.player, state.world, state.wolves, { x: wx, y: wy }, onEvent);
  }
}

let last = performance.now();
function frame(now) {
  const dt = Math.min(0.05, (now - last) / 1000);
  last = now;
  handleInput();
  update(dt);
  render(ctx, state);
  input.endFrame();
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
