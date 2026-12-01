// Starlight Salvage — keyboard and mouse input. The game reads only this
// module's snapshot each frame, so the loop never touches DOM events
// directly and the screenshot autopilot can drive the same snapshot.
export function createInput(canvas) {
  const keys = new Set();
  const input = {
    left: false,
    right: false,
    fire: false, // held: Space or mouse button
    firePressed: false, // edge: set on keydown / mousedown, cleared by the game
    mouseX: null, // pointer x in canvas pixels, null when the mouse is away
    pointerActive: false,
    restartPressed: false, // R or Enter, edge-triggered
    startPressed: false, // Space / click on a menu screen, edge-triggered
  };

  function pressFire() {
    input.fire = true;
    input.firePressed = true;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') input.left = true;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') input.right = true;
    if (event.code === 'Space') {
      pressFire();
      input.startPressed = true;
      event.preventDefault();
    }
    if (event.code === 'KeyR' || event.code === 'Enter') input.restartPressed = true;
    if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') event.preventDefault();
  });

  window.addEventListener('keyup', (event) => {
    keys.delete(event.code);
    if (event.code === 'ArrowLeft' || event.code === 'KeyA') input.left = false;
    if (event.code === 'ArrowRight' || event.code === 'KeyD') input.right = false;
    if (event.code === 'Space') input.fire = false;
  });

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.pointerActive = true;
  });
  canvas.addEventListener('mouseleave', () => {
    input.pointerActive = false;
    input.mouseX = null;
  });
  canvas.addEventListener('mousedown', (event) => {
    if (event.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    input.mouseX = ((event.clientX - rect.left) / rect.width) * canvas.width;
    input.pointerActive = true;
    pressFire();
    input.startPressed = true;
  });
  window.addEventListener('mouseup', () => {
    input.fire = false;
  });

  // The game calls this after each frame so edge flags fire exactly once.
  input.consumeEdges = () => {
    input.firePressed = false;
    input.restartPressed = false;
    input.startPressed = false;
  };

  return input;
}
