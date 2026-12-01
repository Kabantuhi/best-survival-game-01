// Keyboard and mouse, read fresh every frame. Movement keys give a direction
// vector; action keys raise one-shot flags the loop consumes once.

export const ACTION_CONFIRM = 1; // Space / Enter / click: start, swing, confirm
export const ACTION_PAUSE = 2; // Esc / P: pause
export const ACTION_INTERACT = 4; // E: gather / chop the nearest node
export const ACTION_EAT = 8; // Q: eat the best food in the pack
export const ACTION_REFUEL = 16; // F: feed wood to the nearest campfire
export const ACTION_MUTE = 32; // M: toggle sound
export const ACTION_CRAFT_1 = 64;
export const ACTION_CRAFT_2 = 128;
export const ACTION_CRAFT_3 = 256;
export const ACTION_CRAFT_4 = 512;
export const ACTION_CRAFT_5 = 1024;
export const ACTION_CRAFT_6 = 2048;
export const ACTION_CRAFT_7 = 4096;

const CRAFT_ACTIONS = [
  ACTION_CRAFT_1, ACTION_CRAFT_2, ACTION_CRAFT_3, ACTION_CRAFT_4,
  ACTION_CRAFT_5, ACTION_CRAFT_6, ACTION_CRAFT_7,
];

export function createInput(canvas) {
  const keys = new Set();
  let actions = 0;
  let mouseX = 0;
  let mouseY = 0;
  let mouseDown = false;
  let mouseClicked = false;

  function keyAction(code) {
    if (code === 'Space' || code === 'Enter') return ACTION_CONFIRM;
    if (code === 'Escape' || code === 'KeyP') return ACTION_PAUSE;
    if (code === 'KeyE') return ACTION_INTERACT;
    if (code === 'KeyQ') return ACTION_EAT;
    if (code === 'KeyF') return ACTION_REFUEL;
    if (code === 'KeyM') return ACTION_MUTE;
    if (code >= 'Digit1' && code <= 'Digit7') return CRAFT_ACTIONS[Number(code.slice(5)) - 1];
    return 0;
  }

  window.addEventListener('keydown', (event) => {
    if (event.repeat) return;
    keys.add(event.code);
    actions |= keyAction(event.code);
    if (event.code === 'Space' || event.code.startsWith('Arrow')) event.preventDefault();
  });
  window.addEventListener('keyup', (event) => keys.delete(event.code));
  window.addEventListener('blur', () => keys.clear());

  canvas.addEventListener('mousemove', (event) => {
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
  });
  canvas.addEventListener('mousedown', (event) => {
    mouseDown = true;
    mouseClicked = true;
    const rect = canvas.getBoundingClientRect();
    mouseX = event.clientX - rect.left;
    mouseY = event.clientY - rect.top;
    event.preventDefault();
  });
  window.addEventListener('mouseup', () => { mouseDown = false; });

  function direction() {
    let x = 0;
    let y = 0;
    if (keys.has('KeyA') || keys.has('ArrowLeft')) x -= 1;
    if (keys.has('KeyD') || keys.has('ArrowRight')) x += 1;
    if (keys.has('KeyW') || keys.has('ArrowUp')) y -= 1;
    if (keys.has('KeyS') || keys.has('ArrowDown')) y += 1;
    if (x !== 0 && y !== 0) {
      x *= Math.SQRT1_2;
      y *= Math.SQRT1_2;
    }
    return { x, y };
  }

  function sprinting() {
    return keys.has('ShiftLeft') || keys.has('ShiftRight');
  }

  function takeActions() {
    const taken = actions | (mouseClicked ? ACTION_CONFIRM : 0);
    actions = 0;
    mouseClicked = false;
    return taken;
  }

  function mouse() {
    return { x: mouseX, y: mouseY, down: mouseDown };
  }

  return { direction, sprinting, takeActions, mouse };
}
