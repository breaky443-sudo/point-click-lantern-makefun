// Input: the mouse and the keyboard, translated into the game's own coordinates. Hovering a
// hotspot answers at once — the cursor turns into a pointer and the hotspot names itself —
// and a click acts on whatever is under the cursor: a hotspot, an inventory object, or the
// dialogue box (which a click dismisses).

import { DIALOGUE_HEIGHT, DIALOGUE_Y, HOTSPOTS, INVENTORY_HEIGHT, INVENTORY_Y, VIEW_HEIGHT, VIEW_WIDTH } from './config.js';
import { inventorySlot } from './render.js';

/** The actions the loop reads each frame: confirm, restart, mute. */
export const ACTION_CONFIRM = 1;
export const ACTION_RESTART = 2;
export const ACTION_MUTE = 4;

/** Find the hotspot under a point in view coordinates, or null. */
export function hotspotAt(x, y) {
  for (const hotspot of HOTSPOTS) {
    const dx = x - hotspot.x;
    const dy = y - hotspot.y;
    if (dx * dx + dy * dy <= hotspot.r * hotspot.r) return hotspot;
  }
  return null;
}

/** Find the inventory slot under a point, returning its item id, or null. */
export function itemAt(x, y, inventory) {
  if (y < INVENTORY_Y || y > INVENTORY_Y + INVENTORY_HEIGHT) return null;
  for (let index = 0; index < inventory.length; index += 1) {
    const slot = inventorySlot(index);
    if (x >= slot.x && x <= slot.x + slot.size && y >= slot.y && y <= slot.y + slot.size) return inventory[index];
  }
  return null;
}

function dialogueAt(x, y) {
  return x >= 24 && x <= VIEW_WIDTH - 24 && y >= DIALOGUE_Y && y <= DIALOGUE_Y + DIALOGUE_HEIGHT;
}

/** Wire the canvas up. `onClick` receives { kind, id } for 'hotspot' | 'item' | 'dialogue' | 'anywhere'. */
export function createInput(canvas, getScale, onClick) {
  let hoveredId = null;
  let actions = 0;
  let mouseX = 0;
  let mouseY = 0;

  function toView(event) {
    const rect = canvas.getBoundingClientRect();
    return {
      x: ((event.clientX - rect.left) / rect.width) * VIEW_WIDTH,
      y: ((event.clientY - rect.top) / rect.height) * VIEW_HEIGHT,
    };
  }

  canvas.addEventListener('mousemove', (event) => {
    const point = toView(event);
    mouseX = point.x;
    mouseY = point.y;
    const hotspot = hotspotAt(point.x, point.y);
    hoveredId = hotspot ? hotspot.id : null;
    canvas.style.cursor = hotspot ? 'pointer' : 'default';
  });

  canvas.addEventListener('click', (event) => {
    const point = toView(event);
    const hotspot = hotspotAt(point.x, point.y);
    if (hotspot) onClick({ kind: 'hotspot', id: hotspot.id });
    else if (dialogueAt(point.x, point.y)) onClick({ kind: 'dialogue' });
    else onClick({ kind: 'anywhere', x: point.x, y: point.y });
  });

  window.addEventListener('keydown', (event) => {
    if (event.key === ' ' || event.key === 'Enter') {
      actions |= ACTION_CONFIRM;
      event.preventDefault();
    } else if (event.key === 'r' || event.key === 'R') actions |= ACTION_RESTART;
    else if (event.key === 'm' || event.key === 'M') actions |= ACTION_MUTE;
  });

  return {
    hoveredId() {
      return hoveredId;
    },
    mouse() {
      return { x: mouseX, y: mouseY };
    },
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
