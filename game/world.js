// The game world: pure state plus one step function. No DOM, no canvas,
// no input here — main.js feeds it input, render.js draws it, shots.js
// steers it. That keeps the rules testable in plain Node.
import { CANVAS, FARMER, GOAL_DISTANCE, GROUND_Y, POINTS, RUN, SPAWN, TURKEY } from './config.js';
import { makeRng, pick, range } from './rng.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_OVER = 'over';
export const SCREEN_ESCAPED = 'escaped';

export const EVENT_CORN = 1;
export const EVENT_FEATHER = 2;
export const EVENT_HIT = 4;
export const EVENT_OVER = 8;
export const EVENT_ESCAPED = 16;

const OBSTACLES = {
  bale: { width: 56, height: 46, kind: 'bale' },
  fence: { width: 34, height: 58, kind: 'fence' },
  oven: { width: 48, height: 78, kind: 'oven' },
  knife: { width: 30, height: 65, kind: 'knife', hang: 95 },
};

function turkeyBox(state) {
  // While sliding the turkey ducks: its box is shorter and stays on the
  // ground. Otherwise the box follows the turkey's jump height.
  if (state.turkey.sliding) {
    return { x: TURKEY.x, y: GROUND_Y - TURKEY.slideHeight, width: TURKEY.width, height: TURKEY.slideHeight };
  }
  return { x: TURKEY.x, y: state.turkey.y, width: TURKEY.width, height: TURKEY.height };
}

function boxesHit(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function newWorld(seed) {
  const rng = makeRng(seed);
  return {
    rng,
    seed,
    screen: SCREEN_TITLE,
    time: 0,
    distance: 0,
    speed: RUN.startSpeed,
    score: 0,
    lives: RUN.maxLives,
    farmerGap: RUN.startGap,
    invulnerable: 0,
    spawnTimer: 0.9,
    turkey: { y: GROUND_Y - TURKEY.height, vy: 0, sliding: false, slideTimer: 0, onGround: true, airJumps: 1 },
    obstacles: [],
    pickups: [],
    cornEaten: 0,
    feathers: 0,
    animTime: 0,
  };
}

export function resetWorld(state, seed) {
  const fresh = newWorld(seed);
  for (const key of Object.keys(fresh)) state[key] = fresh[key];
}

function spawnPattern(state) {
  const rng = state.rng;
  const roll = rng();
  const x = CANVAS.width + 40;
  if (roll < 0.3) {
    addObstacle(state, pick(rng, ['bale', 'fence', 'oven']), x);
  } else if (roll < 0.48) {
    // Two in a row: the gap grows with speed, so the turkey always has
    // time to land and jump again.
    addObstacle(state, 'bale', x);
    addObstacle(state, 'fence', x + 300 + state.speed * 0.45);
  } else if (roll < 0.62) {
    addObstacle(state, 'knife', x);
  } else if (roll < 0.8) {
    // Corn arc over a bale: jump through the arc to collect it all.
    addObstacle(state, 'bale', x + 90);
    state.pickups.push({ kind: 'corn', x: x + 60, y: GROUND_Y - 120 });
    state.pickups.push({ kind: 'corn', x: x + 110, y: GROUND_Y - 150 });
    state.pickups.push({ kind: 'corn', x: x + 160, y: GROUND_Y - 120 });
  } else if (roll < 0.92) {
    addObstacle(state, 'fence', x);
    state.pickups.push({ kind: 'feather', x: x + 150, y: GROUND_Y - 150 });
  } else {
    state.pickups.push({ kind: 'corn', x, y: GROUND_Y - 34 });
    state.pickups.push({ kind: 'corn', x: x + 46, y: GROUND_Y - 34 });
    state.pickups.push({ kind: 'corn', x: x + 92, y: GROUND_Y - 34 });
  }
  if (rng() < SPAWN.featherChance) {
    state.pickups.push({ kind: 'feather', x: x + range(rng, 200, 420), y: GROUND_Y - range(rng, 130, 170) });
  }
}

function addObstacle(state, kind, x) {
  const def = OBSTACLES[kind];
  const y = kind === 'knife' ? GROUND_Y - def.hang : GROUND_Y - def.height;
  state.obstacles.push({ kind, x, y, width: def.width, height: def.height });
}

// One fixed step. `input` is { jump: boolean, slide: boolean } for this
// step. Returns a bitmask of EVENT_* flags. Never reads the clock.
export function stepWorld(state, dt, input) {
  if (state.screen !== SCREEN_PLAY) return 0;
  let events = 0;
  state.time += dt;
  state.animTime += dt;
  state.speed = Math.min(RUN.maxSpeed, RUN.startSpeed + state.time * RUN.speedGainPerSecond);
  state.distance += (state.speed * dt) / 16;
  state.score += (state.speed * dt) / 16 * POINTS.metre;

  const turkey = state.turkey;
  // Jump from the ground, or once more in the air: a double jump clears
  // two obstacles in a row when the run gets fast.
  if (input.jump) {
    if (turkey.onGround) {
      turkey.vy = -TURKEY.jumpSpeed;
      turkey.onGround = false;
      turkey.airJumps = 1;
      turkey.sliding = false;
    } else if (turkey.airJumps > 0) {
      turkey.airJumps -= 1;
      turkey.vy = -TURKEY.jumpSpeed * 0.92;
    }
  }
  if (input.slide && turkey.onGround && !turkey.sliding) {
    turkey.sliding = true;
    turkey.slideTimer = RUN.slideSeconds;
  }
  if (turkey.sliding) {
    turkey.slideTimer -= dt;
    if (turkey.slideTimer <= 0) turkey.sliding = false;
  }
  if (!turkey.onGround) {
    turkey.vy += TURKEY.gravity * dt;
    turkey.y += turkey.vy * dt;
    if (turkey.y >= GROUND_Y - TURKEY.height) {
      turkey.y = GROUND_Y - TURKEY.height;
      turkey.vy = 0;
      turkey.onGround = true;
      turkey.airJumps = 1;
    }
  }

  state.spawnTimer -= dt;
  if (state.spawnTimer <= 0) {
    spawnPattern(state);
    const every = Math.max(SPAWN.minEvery, SPAWN.startEvery - state.time * SPAWN.tightenPerSecond);
    state.spawnTimer = every * range(state.rng, 0.85, 1.15);
  }

  const move = state.speed * dt;
  for (const obstacle of state.obstacles) obstacle.x -= move;
  for (const pickup of state.pickups) pickup.x -= move;
  state.obstacles = state.obstacles.filter((o) => o.x + o.width > -80);
  state.pickups = state.pickups.filter((p) => p.x > -60);

  if (state.invulnerable > 0) state.invulnerable -= dt;

  const box = turkeyBox(state);
  for (const obstacle of state.obstacles) {
    if (!obstacle.hit && boxesHit(box, obstacle)) {
      obstacle.hit = true;
      if (state.invulnerable <= 0) {
        state.lives -= 1;
        state.farmerGap -= FARMER.catchUpPerHit;
        state.invulnerable = RUN.invulnerableSeconds;
        events |= EVENT_HIT;
      }
    }
  }
  for (const pickup of state.pickups) {
    if (!pickup.taken && boxesHit(box, { x: pickup.x - 14, y: pickup.y - 14, width: 28, height: 28 })) {
      pickup.taken = true;
      if (pickup.kind === 'corn') {
        state.score += POINTS.corn;
        state.cornEaten += 1;
        events |= EVENT_CORN;
      } else {
        state.score += POINTS.feather;
        state.feathers += 1;
        events |= EVENT_FEATHER;
      }
    }
  }
  state.pickups = state.pickups.filter((p) => !p.taken);

  // The farmer gains slowly when you are clean, and is always there.
  state.farmerGap = Math.min(RUN.startGap, state.farmerGap + 9 * dt);

  if (state.distance >= GOAL_DISTANCE) {
    state.screen = SCREEN_ESCAPED;
    events |= EVENT_ESCAPED;
    return events;
  }
  if (state.lives <= 0 || state.farmerGap <= FARMER.minGap) {
    state.screen = SCREEN_OVER;
    events |= EVENT_OVER;
  }
  return events;
}

export function startRun(state) {
  resetWorld(state, state.seed);
  state.screen = SCREEN_PLAY;
}
