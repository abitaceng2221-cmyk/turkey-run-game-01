// Keyboard and mouse input, kept apart from the world so the same game
// can be driven by a real player or by the shot autopilot.
export function makeInput() {
  const held = { jump: false, slide: false };
  const pressed = { jump: false, slide: false, restart: false, start: false };

  function keyDown(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') {
      if (!event.repeat) pressed.jump = true;
      held.jump = true;
      event.preventDefault();
    } else if (event.code === 'ArrowDown' || event.code === 'KeyS') {
      if (!event.repeat) pressed.slide = true;
      held.slide = true;
      event.preventDefault();
    } else if (event.code === 'KeyR' || event.code === 'Enter') {
      if (!event.repeat) pressed.restart = true;
    }
  }

  function keyUp(event) {
    if (event.code === 'Space' || event.code === 'ArrowUp' || event.code === 'KeyW') held.jump = false;
    if (event.code === 'ArrowDown' || event.code === 'KeyS') held.slide = false;
  }

  function pointerDown() {
    pressed.jump = true;
    held.jump = true;
  }

  window.addEventListener('keydown', keyDown);
  window.addEventListener('keyup', keyUp);
  window.addEventListener('pointerdown', pointerDown);

  return {
    // Edge-triggered presses since the last consume(); the world reads
    // these once per frame, so a tap is never lost between frames.
    consume() {
      const out = { ...pressed, heldJump: held.jump, heldSlide: held.slide };
      pressed.jump = false;
      pressed.slide = false;
      pressed.restart = false;
      pressed.start = false;
      return out;
    },
    pressJump() {
      pressed.jump = true;
    },
    pressRestart() {
      pressed.restart = true;
    },
  };
}
