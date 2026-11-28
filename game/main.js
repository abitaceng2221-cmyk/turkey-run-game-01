// Bootstrap and game loop for Turkey Run. Owns the canvas, the clock, the
// best score in localStorage, and the tiny WebAudio beeps. The rules live
// in world.js, the drawing in render.js, the staging in shots.js.
import { CANVAS } from './config.js';
import { makeInput } from './input.js';
import { render } from './render.js';
import { stageShot } from './shots.js';
import { EVENT_CORN, EVENT_ESCAPED, EVENT_FEATHER, EVENT_HIT, EVENT_OVER, SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE, newWorld, startRun, stepWorld } from './world.js';

const BEST_KEY = 'turkey-run-best-score';
const STEP = 1 / 60;

function loadBest() {
  try {
    return Number(window.localStorage.getItem(BEST_KEY) || 0) || 0;
  } catch {
    return 0;
  }
}

function saveBest(score) {
  try {
    window.localStorage.setItem(BEST_KEY, String(Math.floor(score)));
  } catch {
    // Private mode or no storage: the run still counts, the best just
    // does not survive the page.
  }
}

// Short beeps from an oscillator: no audio files, nothing to download.
function makeBeeps() {
  let audio = null;
  function context() {
    if (audio === null) {
      try {
        audio = new (window.AudioContext || window.webkitAudioContext)();
      } catch {
        audio = false;
      }
    }
    return audio || null;
  }
  function beep(frequency, seconds, type, gainValue) {
    const ctx = context();
    if (ctx === null) return;
    const oscillator = ctx.createOscillator();
    const gain = ctx.createGain();
    oscillator.type = type;
    oscillator.frequency.value = frequency;
    gain.gain.setValueAtTime(gainValue, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + seconds);
    oscillator.connect(gain);
    gain.connect(ctx.destination);
    oscillator.start();
    oscillator.stop(ctx.currentTime + seconds);
  }
  return {
    jump() { beep(420, 0.12, 'square', 0.04); },
    corn() { beep(880, 0.08, 'sine', 0.05); },
    feather() { beep(660, 0.1, 'sine', 0.05); setTimeout(() => beep(990, 0.12, 'sine', 0.05), 70); },
    hit() { beep(160, 0.25, 'sawtooth', 0.06); },
    win() { [523, 659, 784].forEach((f, i) => setTimeout(() => beep(f, 0.18, 'sine', 0.06), i * 110)); },
  };
}

function boot() {
  const canvas = document.getElementById('game');
  const ctx = canvas.getContext('2d');
  const params = new URLSearchParams(window.location.search);
  const shotName = params.get('shot');
  const seed = Number(params.get('seed') || 1) || 1;
  let best = loadBest();
  const beeps = makeBeeps();
  const state = newWorld(seed);

  if (shotName !== null) {
    // Screenshot mode: stage one fixed frame and draw it once. No loop,
    // no clock, so the same seed always renders the same picture.
    const screen = stageShot(shotName, state, seed);
    state.screen = screen;
    if (screen === SCREEN_TITLE) state.screen = SCREEN_TITLE;
    render(state, ctx, 0);
    document.title = `Turkey Run — ${shotName}`;
    return;
  }

  const input = makeInput();
  let last = performance.now();
  let accumulator = 0;

  function frame(now) {
    const elapsed = Math.min(0.1, (now - last) / 1000);
    last = now;
    accumulator += elapsed;
    const keys = input.consume();

    if (state.screen === SCREEN_TITLE && (keys.jump || keys.restart)) {
      startRun(state);
      beeps.jump();
    } else if ((state.screen === SCREEN_OVER || state.screen === SCREEN_ESCAPED) && (keys.restart || keys.jump)) {
      startRun(state);
    }

    while (accumulator >= STEP) {
      accumulator -= STEP;
      if (state.screen === SCREEN_PLAY) {
        const events = stepWorld(state, STEP, {
          jump: keys.jump || keys.heldJump,
          slide: keys.slide || keys.heldSlide,
        });
        keys.jump = false;
        keys.slide = false;
        if (events & EVENT_CORN) beeps.corn();
        if (events & EVENT_FEATHER) beeps.feather();
        if (events & EVENT_HIT) beeps.hit();
        if (events & EVENT_OVER) {
          if (state.score > best) { best = state.score; saveBest(best); }
          beeps.hit();
        }
        if (events & EVENT_ESCAPED) {
          if (state.score > best) { best = state.score; saveBest(best); }
          beeps.win();
        }
      } else if (state.screen === SCREEN_TITLE) {
        state.animTime += STEP;
        state.time += STEP;
      }
    }
    render(state, ctx, best);
    requestAnimationFrame(frame);
  }

  canvas.addEventListener('pointerdown', () => {
    if (state.screen === SCREEN_TITLE) {
      startRun(state);
    } else if (state.screen === SCREEN_OVER || state.screen === SCREEN_ESCAPED) {
      startRun(state);
    }
  });
  requestAnimationFrame(frame);
}

document.addEventListener('DOMContentLoaded', boot);
