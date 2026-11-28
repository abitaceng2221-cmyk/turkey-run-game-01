// Tunables for Turkey Run: Escape the Farm. One place holds every number
// the world and the renderer share, so a balance change is a one-line edit.
export const CANVAS = { width: 960, height: 540 };
export const GROUND_Y = 452;
export const GOAL_DISTANCE = 1000;

export const TURKEY = {
  x: 170,
  width: 58,
  height: 52,
  slideHeight: 30,
  jumpSpeed: 860,
  gravity: 1900,
};

export const FARMER = { width: 54, height: 74, catchUpPerHit: 55 };

export const RUN = {
  startSpeed: 260,
  maxSpeed: 560,
  speedGainPerSecond: 6,
  startGap: 210,
  minGap: 60,
  maxLives: 3,
  invulnerableSeconds: 1.2,
  slideSeconds: 0.7,
};

// Spawn pacing: a new pattern every spawnEvery seconds, tightened as the
// run goes on. Patterns are picked by the seeded RNG in world.js.
export const SPAWN = {
  startEvery: 1.35,
  minEvery: 0.72,
  tightenPerSecond: 0.004,
  cornChance: 0.55,
  featherChance: 0.14,
};

export const POINTS = { corn: 10, feather: 50, metre: 1 };

// Colours, kept in one place so the farm always looks like one place.
export const PALETTE = {
  skyTop: '#7ec3ee',
  skyBottom: '#dceffb',
  sun: '#ffd94d',
  hillFar: '#a8d08d',
  hillNear: '#7fb069',
  ground: '#c9a06b',
  groundDark: '#a97f4f',
  barnRed: '#b8452f',
  barnRoof: '#7e2d1e',
  fence: '#8a5a33',
  turkeyBody: '#8d5a2b',
  turkeyWing: '#6e451f',
  turkeyHead: '#e8b48a',
  turkeyBeak: '#e8912d',
  turkeyWattle: '#d43d2a',
  tailDark: '#5d3a17',
  tailLight: '#c98a3f',
  farmerShirt: '#c0392b',
  farmerHat: '#f2d38a',
  farmerPants: '#2e4a6b',
  knifeBlade: '#dfe6ea',
  knifeHandle: '#5b3a1e',
  ovenBody: '#4a4a52',
  ovenDoor: '#2c2c33',
  ovenFire: '#ff7a1a',
  cornYellow: '#f7c948',
  cornGreen: '#4e9b47',
  featherGold: '#ffd94d',
  hudInk: '#2b2118',
  hudPanel: 'rgba(255, 255, 255, 0.82)',
};
