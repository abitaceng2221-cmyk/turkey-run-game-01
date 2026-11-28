// Screenshot scenes behind ?shot=start|play|end. Each one plays the real
// rules forward from a fresh world for a fixed number of steps, steered by
// a simple autopilot, so the frame is what a short game really looks like
// and the same seed always gives the same frame.
import { TURKEY } from './config.js';
import { SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, newWorld, resetWorld, stepWorld } from './world.js';

const START_SECONDS = 2;
const PLAY_SECONDS = 16;
const END_LIMIT_SECONDS = 240;
const STEP = 1 / 60;

// Look at the nearest obstacle ahead and decide: jump a bale, fence or
// oven in time; slide under a hanging knife; otherwise keep running.
function autopilot(state) {
  const box = { x: TURKEY.x, width: TURKEY.width };
  let nearest = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < box.x) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  if (nearest === null) return { jump: false, slide: false };
  const gap = nearest.x - (box.x + box.width);
  if (nearest.kind === 'knife') {
    return { jump: false, slide: gap < 80 };
  }
  return { jump: gap < 100 && state.turkey.onGround, slide: false };
}

// A weaker pilot for the end scene: it hesitates, so the farmer catches
// it once the run speeds up. One in three obstacles it simply misses.
function hurriedAutopilot(state, mistakeRate) {
  const box = { x: TURKEY.x, width: TURKEY.width };
  let nearest = null;
  for (const obstacle of state.obstacles) {
    if (obstacle.x + obstacle.width < box.x) continue;
    if (nearest === null || obstacle.x < nearest.x) nearest = obstacle;
  }
  if (nearest === null) return { jump: false, slide: false };
  if (state.rng() < mistakeRate) return { jump: false, slide: false };
  const gap = nearest.x - (box.x + box.width);
  if (nearest.kind === 'knife') return { jump: false, slide: gap < 40 };
  return { jump: gap < 60 && state.turkey.onGround, slide: false };
}

// Set `state` to the named scene (start, play or end; anything else is
// start) and return the screen to draw over it.
export function stageShot(name, state, seed) {
  resetWorld(state, seed);
  if (name !== 'play' && name !== 'end') {
    state.screen = SCREEN_TITLE;
    // The farmer stands a little closer on the title screen, so the chase
    // reads at a glance.
    state.farmerGap = 130;
    for (let i = 0; i < START_SECONDS / STEP; i += 1) {
      state.animTime += STEP;
      state.time += STEP;
    }
    return SCREEN_TITLE;
  }
  state.screen = SCREEN_PLAY;
  const limit = name === 'end' ? END_LIMIT_SECONDS : PLAY_SECONDS;
  if (name !== 'end') {
    for (let i = 0; i < limit / STEP; i += 1) {
      stepWorld(state, STEP, autopilot(state));
      if (state.screen !== SCREEN_PLAY) break;
    }
    return state.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
  }
  // The end scene must end caught: try clumsier pilots until one is
  // caught, so the frame always shows the end screen.
  for (const mistakeRate of [0.34, 0.5, 0.65, 0.8]) {
    resetWorld(state, seed);
    state.screen = SCREEN_PLAY;
    for (let i = 0; i < limit / STEP; i += 1) {
      stepWorld(state, STEP, hurriedAutopilot(state, mistakeRate));
      if (state.screen !== SCREEN_PLAY) break;
    }
    if (state.screen === SCREEN_OVER) return SCREEN_OVER;
  }
  return state.screen === SCREEN_OVER ? SCREEN_OVER : SCREEN_PLAY;
}

export function freshStateForShot(seed) {
  return newWorld(seed);
}
