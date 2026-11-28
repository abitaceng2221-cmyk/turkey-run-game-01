// Everything the player sees, drawn with canvas shapes only — no images,
// no fonts loaded from anywhere. render(state, ctx) draws the world for
// the screen the state is on.
import { CANVAS, FARMER, GOAL_DISTANCE, GROUND_Y, PALETTE, RUN, TURKEY } from './config.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './world.js';

function sky(ctx, width, height) {
  const gradient = ctx.createLinearGradient(0, 0, 0, height);
  gradient.addColorStop(0, PALETTE.skyTop);
  gradient.addColorStop(1, PALETTE.skyBottom);
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, width, height);
  ctx.fillStyle = PALETTE.sun;
  ctx.beginPath();
  ctx.arc(820, 84, 42, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(255, 255, 255, 0.9)';
  for (const [cx, cy, s] of [[180, 70, 1], [520, 46, 0.7], [700, 120, 0.55]]) {
    ctx.beginPath();
    ctx.ellipse(cx, cy, 46 * s, 16 * s, 0, 0, Math.PI * 2);
    ctx.ellipse(cx + 30 * s, cy + 6 * s, 34 * s, 13 * s, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function hills(ctx, scroll) {
  ctx.fillStyle = PALETTE.hillFar;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS.width; x += 60) {
    ctx.lineTo(x, GROUND_Y - 70 - Math.sin((x + scroll * 0.2) / 260) * 26);
  }
  ctx.lineTo(CANVAS.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.hillNear;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = 0; x <= CANVAS.width; x += 60) {
    ctx.lineTo(x, GROUND_Y - 34 - Math.sin((x + scroll * 0.5) / 190) * 16);
  }
  ctx.lineTo(CANVAS.width, GROUND_Y);
  ctx.closePath();
  ctx.fill();
}

function barnAndFence(ctx, scroll) {
  // A red barn far in the background, drifting slowly with the world.
  const barnX = 640 - ((scroll * 0.15) % 1400);
  ctx.fillStyle = PALETTE.barnRed;
  ctx.fillRect(barnX, GROUND_Y - 150, 130, 110);
  ctx.fillStyle = PALETTE.barnRoof;
  ctx.beginPath();
  ctx.moveTo(barnX - 12, GROUND_Y - 150);
  ctx.lineTo(barnX + 65, GROUND_Y - 196);
  ctx.lineTo(barnX + 142, GROUND_Y - 150);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#f5e6c8';
  ctx.fillRect(barnX + 48, GROUND_Y - 88, 34, 48);
  ctx.strokeStyle = PALETTE.barnRoof;
  ctx.lineWidth = 3;
  ctx.strokeRect(barnX + 48, GROUND_Y - 88, 34, 48);
  // Fence posts marching past, faster than the barn.
  ctx.fillStyle = PALETTE.fence;
  const offset = scroll % 90;
  for (let x = -offset; x < CANVAS.width; x += 90) {
    ctx.fillRect(x, GROUND_Y - 34, 8, 34);
  }
  ctx.fillRect(0, GROUND_Y - 26, CANVAS.width, 5);
}

function ground(ctx, scroll) {
  ctx.fillStyle = PALETTE.ground;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, CANVAS.height - GROUND_Y);
  ctx.fillStyle = PALETTE.groundDark;
  ctx.fillRect(0, GROUND_Y, CANVAS.width, 6);
  const offset = scroll % 46;
  ctx.fillStyle = 'rgba(0, 0, 0, 0.12)';
  for (let x = -offset; x < CANVAS.width; x += 46) {
    ctx.fillRect(x, GROUND_Y + 22, 22, 4);
    ctx.fillRect(x + 12, GROUND_Y + 58, 26, 4);
  }
}

function drawTurkey(ctx, state) {
  const t = state.turkey;
  const sliding = t.sliding;
  const height = sliding ? TURKEY.slideHeight : TURKEY.height;
  const x = TURKEY.x + TURKEY.width / 2;
  const y = t.y + height;
  const blink = state.invulnerable > 0 && Math.floor(state.time * 12) % 2 === 0;
  if (blink) return;
  const runPhase = state.animTime * 14;
  const legSwing = state.screen === SCREEN_PLAY && t.onGround ? Math.sin(runPhase) * 10 : 0;

  ctx.save();
  ctx.translate(x, y);
  if (sliding) ctx.scale(1.25, 0.62);

  // Tail fan.
  for (let i = -2; i <= 2; i += 1) {
    ctx.save();
    ctx.rotate(i * 0.32);
    ctx.fillStyle = i % 2 === 0 ? PALETTE.tailDark : PALETTE.tailLight;
    ctx.beginPath();
    ctx.ellipse(-26, -34, 9, 24, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }
  // Legs.
  ctx.strokeStyle = '#e8912d';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(-8, -6);
  ctx.lineTo(-8 + legSwing, 0);
  ctx.moveTo(8, -6);
  ctx.lineTo(8 - legSwing, 0);
  ctx.stroke();
  // Body.
  ctx.fillStyle = PALETTE.turkeyBody;
  ctx.beginPath();
  ctx.ellipse(0, -26, 30, 24, 0, 0, Math.PI * 2);
  ctx.fill();
  // Wing.
  ctx.fillStyle = PALETTE.turkeyWing;
  ctx.beginPath();
  ctx.ellipse(-4, -24, 16, 11, -0.4, 0, Math.PI * 2);
  ctx.fill();
  // Head.
  ctx.fillStyle = PALETTE.turkeyHead;
  ctx.beginPath();
  ctx.arc(24, -48, 13, 0, Math.PI * 2);
  ctx.fill();
  // Beak and wattle.
  ctx.fillStyle = PALETTE.turkeyBeak;
  ctx.beginPath();
  ctx.moveTo(34, -50);
  ctx.lineTo(46, -45);
  ctx.lineTo(34, -42);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.turkeyWattle;
  ctx.beginPath();
  ctx.ellipse(30, -36, 4, 7, 0.2, 0, Math.PI * 2);
  ctx.fill();
  // Eye.
  ctx.fillStyle = '#1d1d1d';
  ctx.beginPath();
  ctx.arc(27, -51, 2.6, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
}

function drawFarmer(ctx, state) {
  const gap = state.farmerGap;
  const x = TURKEY.x - gap;
  if (x + FARMER.width < -20) return;
  const runPhase = state.animTime * 12;
  const legSwing = Math.sin(runPhase) * 9;
  ctx.save();
  ctx.translate(x + FARMER.width / 2, GROUND_Y);
  // Legs.
  ctx.strokeStyle = PALETTE.farmerPants;
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(-6, -34);
  ctx.lineTo(-6 + legSwing, 0);
  ctx.moveTo(6, -34);
  ctx.lineTo(6 - legSwing, 0);
  ctx.stroke();
  // Body and shirt.
  ctx.fillStyle = PALETTE.farmerShirt;
  ctx.fillRect(-14, -66, 28, 34);
  // Head and hat.
  ctx.fillStyle = '#e8b48a';
  ctx.beginPath();
  ctx.arc(0, -76, 11, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = PALETTE.farmerHat;
  ctx.beginPath();
  ctx.ellipse(0, -84, 16, 6, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillRect(-9, -96, 18, 12);
  // Pitchfork, held high while he chases.
  ctx.strokeStyle = '#7a5a2e';
  ctx.lineWidth = 4;
  ctx.beginPath();
  ctx.moveTo(14, -60);
  ctx.lineTo(26, -104);
  ctx.stroke();
  ctx.strokeStyle = '#c9c9c9';
  ctx.lineWidth = 3;
  for (const dx of [-4, 0, 4]) {
    ctx.beginPath();
    ctx.moveTo(26 + dx, -104);
    ctx.lineTo(26 + dx, -116);
    ctx.stroke();
  }
  ctx.restore();
  // Keep the label on screen even when the farmer is half off the edge
  // (and at the mobile scale, where the canvas is drawn half-size).
  const labelX = Math.max(48, Math.min(CANVAS.width - 48, x + FARMER.width / 2));
  ctx.fillStyle = '#2b2118';
  ctx.font = 'bold 13px sans-serif';
  ctx.textAlign = 'center';
  ctx.fillText('FARMER', labelX, GROUND_Y - 108);
}

function drawObstacle(ctx, obstacle) {
  const { kind, x, y, width, height } = obstacle;
  if (kind === 'bale') {
    ctx.fillStyle = '#d9a441';
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#a87c1f';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2 - 8, 0, Math.PI * 2);
    ctx.stroke();
    ctx.beginPath();
    ctx.arc(x + width / 2, y + height / 2, width / 2 - 16, 0, Math.PI * 2);
    ctx.stroke();
  } else if (kind === 'fence') {
    ctx.fillStyle = PALETTE.fence;
    ctx.fillRect(x, y, 7, height);
    ctx.fillRect(x + width - 7, y, 7, height);
    ctx.fillRect(x - 4, y + 10, width + 8, 6);
    ctx.fillRect(x - 4, y + 32, width + 8, 6);
  } else if (kind === 'oven') {
    ctx.fillStyle = PALETTE.ovenBody;
    ctx.fillRect(x, y, width, height);
    ctx.fillStyle = PALETTE.ovenDoor;
    ctx.fillRect(x + 10, y + 22, width - 20, height - 30);
    ctx.fillStyle = PALETTE.ovenFire;
    ctx.beginPath();
    ctx.ellipse(x + width / 2, y + height - 12, 12, 7, 0, Math.PI, 0);
    ctx.fill();
    ctx.fillStyle = '#2c2c33';
    ctx.fillRect(x + 8, y - 18, 14, 18);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 11px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('OVEN', x + width / 2, y + 14);
  } else if (kind === 'knife') {
    // A carving knife hanging from a rope: slide under the blade.
    ctx.strokeStyle = '#7a5a2e';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x + width / 2, 0);
    ctx.lineTo(x + width / 2, y);
    ctx.stroke();
    ctx.fillStyle = PALETTE.knifeHandle;
    ctx.fillRect(x + width / 2 - 5, y, 10, 16);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(x + 2, y + 16);
    ctx.lineTo(x + width - 2, y + 16);
    ctx.lineTo(x + width / 2, y + height);
    ctx.closePath();
    ctx.fill();
  }
}

function drawPickup(ctx, pickup, time) {
  const bob = Math.sin(time * 3 + pickup.x * 0.05) * 3;
  const y = pickup.y + bob;
  if (pickup.kind === 'corn') {
    ctx.fillStyle = PALETTE.cornGreen;
    ctx.beginPath();
    ctx.ellipse(pickup.x - 12, y + 4, 8, 12, -0.5, 0, Math.PI * 2);
    ctx.ellipse(pickup.x + 12, y + 4, 8, 12, 0.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = PALETTE.cornYellow;
    ctx.beginPath();
    ctx.ellipse(pickup.x, y, 9, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9a441';
    ctx.fillRect(pickup.x - 5, y - 6, 10, 2);
    ctx.fillRect(pickup.x - 5, y + 1, 10, 2);
  } else {
    ctx.save();
    ctx.translate(pickup.x, y);
    ctx.rotate(-0.5 + Math.sin(time * 2) * 0.1);
    ctx.fillStyle = PALETTE.featherGold;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 16, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b8860b';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }
}

function drawHud(ctx, state, best) {
  ctx.fillStyle = PALETTE.hudPanel;
  ctx.fillRect(12, 12, 300, 64);
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = 'bold 22px sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(`SCORE ${Math.floor(state.score)}`, 24, 40);
  ctx.font = '16px sans-serif';
  ctx.fillText(`${Math.floor(state.distance)} m / ${GOAL_DISTANCE} m to the forest`, 24, 64);
  ctx.textAlign = 'right';
  ctx.font = 'bold 20px sans-serif';
  ctx.fillStyle = '#d43d2a';
  ctx.fillText('♥'.repeat(state.lives) + '♡'.repeat(RUN.maxLives - state.lives), CANVAS.width - 24, 40);
  ctx.fillStyle = PALETTE.hudInk;
  ctx.font = '14px sans-serif';
  ctx.fillText(`BEST ${Math.floor(best)}`, CANVAS.width - 24, 64);
  // Progress bar to the forest.
  ctx.fillStyle = 'rgba(0, 0, 0, 0.25)';
  ctx.fillRect(12, 84, 300, 8);
  ctx.fillStyle = '#4e9b47';
  ctx.fillRect(12, 84, 300 * Math.min(1, state.distance / GOAL_DISTANCE), 8);
}

function panel(ctx, title, lines, accent) {
  ctx.fillStyle = 'rgba(20, 14, 8, 0.55)';
  ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
  ctx.fillStyle = 'rgba(255, 250, 240, 0.96)';
  ctx.fillRect(230, 110, 500, 320);
  ctx.fillStyle = accent;
  ctx.fillRect(230, 110, 500, 10);
  ctx.fillStyle = PALETTE.hudInk;
  ctx.textAlign = 'center';
  ctx.font = 'bold 44px sans-serif';
  ctx.fillText(title, CANVAS.width / 2, 190);
  ctx.font = '19px sans-serif';
  lines.forEach((line, i) => ctx.fillText(line, CANVAS.width / 2, 238 + i * 32));
}

export function render(state, ctx, best) {
  const scroll = state.distance * 16;
  sky(ctx, CANVAS.width, CANVAS.height);
  hills(ctx, scroll);
  barnAndFence(ctx, scroll);
  ground(ctx, scroll);
  if (state.screen === SCREEN_TITLE) {
    drawTurkey(ctx, { ...state, turkey: { ...state.turkey, y: GROUND_Y - TURKEY.height } });
    drawFarmer(ctx, state);
    ctx.fillStyle = 'rgba(20, 14, 8, 0.45)';
    ctx.fillRect(0, 0, CANVAS.width, CANVAS.height);
    ctx.fillStyle = '#fff8ea';
    ctx.textAlign = 'center';
    ctx.font = 'bold 64px sans-serif';
    ctx.fillText('TURKEY RUN', CANVAS.width / 2, 150);
    ctx.font = 'bold 26px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('Escape the Farm — outrun the farmer!', CANVAS.width / 2, 196);
    ctx.fillStyle = '#fff8ea';
    ctx.font = '20px sans-serif';
    ctx.fillText('SPACE / ↑ / click — jump (again in the air: double jump)', CANVAS.width / 2, 268);
    ctx.fillText('↓ / S — slide under hanging knives', CANVAS.width / 2, 300);
    ctx.fillText('Eat corn (+10) and golden feathers (+50). Reach the forest at 1000 m!', CANVAS.width / 2, 332);
    ctx.fillText('3 stumbles and the farmer catches you.', CANVAS.width / 2, 364);
    ctx.font = 'bold 24px sans-serif';
    ctx.fillStyle = '#ffd94d';
    ctx.fillText('Press SPACE or click to start', CANVAS.width / 2, 392);
    if (best > 0) {
      ctx.fillStyle = '#fff8ea';
      ctx.font = '18px sans-serif';
      ctx.fillText(`Best score: ${Math.floor(best)}`, CANVAS.width / 2, 428);
    }
    return;
  }
  for (const pickup of state.pickups) drawPickup(ctx, pickup, state.time);
  for (const obstacle of state.obstacles) drawObstacle(ctx, obstacle);
  drawFarmer(ctx, state);
  drawTurkey(ctx, state);
  drawHud(ctx, state, best);
  if (state.screen === SCREEN_OVER) {
    panel(ctx, 'CAUGHT!', [
      `The farmer got you at ${Math.floor(state.distance)} m.`,
      `Score: ${Math.floor(state.score)}   Best: ${Math.floor(best)}`,
      `Corn eaten: ${state.cornEaten}   Feathers: ${state.feathers}`,
      'Press R or click to run again',
    ], '#c0392b');
  } else if (state.screen === SCREEN_ESCAPED) {
    panel(ctx, 'ESCAPED!', [
      'You reached the forest — Thanksgiving is cancelled!',
      `Score: ${Math.floor(state.score)}   Best: ${Math.floor(best)}`,
      `Corn eaten: ${state.cornEaten}   Feathers: ${state.feathers}`,
      'Press R or click to run again',
    ], '#4e9b47');
  }
}
