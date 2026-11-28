// Input for Lullock: drag the ring with pointer or mouse, or turn it with the
// arrow keys. One confirm action (click, tap, Space) starts and restarts.
// Dragging follows the hand around the ring's centre; the puzzle caps the speed,
// so even a wild flick turns the night slowly.
export const ACTION_CONFIRM = 1;
export const ACTION_MUTE = 2;

export function createInput(canvas, centre) {
  let actions = 0;
  let dragDelta = 0;
  let dragging = false;
  let lastAngle = 0;
  const keys = new Set();

  function angleOf(event) {
    const rect = canvas.getBoundingClientRect();
    const x = event.clientX - rect.left - centre.x;
    const y = event.clientY - rect.top - centre.y;
    return Math.atan2(y, x);
  }

  function onDown(event) {
    dragging = true;
    lastAngle = angleOf(event);
    canvas.setPointerCapture(event.pointerId);
  }

  function onMove(event) {
    if (!dragging) return;
    const a = angleOf(event);
    let d = a - lastAngle;
    if (d > Math.PI) d -= Math.PI * 2;
    if (d < -Math.PI) d += Math.PI * 2;
    dragDelta += (d * 180) / Math.PI;
    lastAngle = a;
  }

  function onUp() {
    dragging = false;
  }

  function onKeyDown(event) {
    if (event.repeat) return;
    if (event.code === 'Space' || event.code === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.code === 'KeyM') {
      actions |= ACTION_MUTE;
    } else if (event.code === 'ArrowLeft' || event.code === 'ArrowRight') {
      keys.add(event.code);
      event.preventDefault();
    }
  }

  function onKeyUp(event) {
    keys.delete(event.code);
  }

  function onClick() {
    actions |= ACTION_CONFIRM;
  }

  canvas.addEventListener('pointerdown', onDown);
  canvas.addEventListener('pointermove', onMove);
  canvas.addEventListener('pointerup', onUp);
  canvas.addEventListener('pointercancel', onUp);
  canvas.addEventListener('click', onClick);
  window.addEventListener('keydown', onKeyDown);
  window.addEventListener('keyup', onKeyUp);

  /** Degrees the player turned since the last call (drag) plus held-key turning. */
  function takeTurn(dt, keyDegPerSec) {
    let turn = dragDelta;
    dragDelta = 0;
    if (keys.has('ArrowLeft')) turn -= keyDegPerSec * dt;
    if (keys.has('ArrowRight')) turn += keyDegPerSec * dt;
    return turn;
  }

  function takeActions() {
    const taken = actions;
    actions = 0;
    return taken;
  }

  return { takeTurn, takeActions };
}
