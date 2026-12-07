// The renderer: it paints the scene the art module draws, then the game chrome over it —
// the hotspot glows and their names, the dialogue box, the inventory strip, the title and
// win screens, and the little label that follows the cursor. Everything is canvas-drawn, so
// a screenshot shows exactly what a player sees.

import {
  DIALOGUE_HEIGHT,
  DIALOGUE_Y,
  HOTSPOTS,
  INVENTORY_HEIGHT,
  INVENTORY_Y,
  ITEMS,
  PALETTE,
  VIEW_HEIGHT,
  VIEW_WIDTH,
} from './config.js';
import { drawItemIcon, drawScene } from './art.js';

export const SCREEN_TITLE = 'title';
export const SCREEN_PLAY = 'play';
export const SCREEN_LIGHTING = 'lighting';
export const SCREEN_WIN = 'win';

/** Where each inventory slot sits, so input and rendering agree. */
export function inventorySlot(index) {
  return { x: 170 + index * 84, y: INVENTORY_Y + 8, size: 52 };
}

function drawHotspotGlow(ctx, hotspot, time, hovered) {
  const pulse = 0.5 + 0.3 * Math.sin(time * 2 + hotspot.x);
  const radius = hotspot.r * (hovered ? 0.52 : 0.44);
  ctx.save();
  ctx.globalAlpha = hovered ? 0.95 : pulse * 0.75;
  ctx.strokeStyle = hovered ? '#ffe9b8' : 'rgba(255,217,138,0.9)';
  ctx.lineWidth = hovered ? 3.5 : 2.5;
  ctx.setLineDash([10, 8]);
  ctx.lineDashOffset = -time * 14;
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y, radius, 0, Math.PI * 2);
  ctx.stroke();
  ctx.setLineDash([]);
  ctx.globalAlpha = hovered ? 0.9 : 0.55;
  ctx.fillStyle = '#ffd98a';
  ctx.beginPath();
  ctx.arc(hotspot.x, hotspot.y - radius - 6, 3.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.restore();
  if (hovered) {
    ctx.save();
    ctx.font = 'bold 17px Georgia, serif';
    const label = `${hotspot.verb} \u2014 ${hotspot.label}`;
    const width = ctx.measureText(label).width;
    const x = Math.max(8, Math.min(VIEW_WIDTH - width - 28, hotspot.x - width / 2));
    const y = hotspot.y - radius - 34;
    ctx.fillStyle = 'rgba(26,20,38,0.88)';
    ctx.beginPath();
    ctx.roundRect(x - 10, y - 20, width + 20, 30, 8);
    ctx.fill();
    ctx.fillStyle = '#ffe9b8';
    ctx.textAlign = 'left';
    ctx.textBaseline = 'middle';
    ctx.fillText(label, x, y - 5);
    ctx.restore();
  }
}

function drawDialogueBox(ctx, dialogue) {
  if (!dialogue) return;
  ctx.save();
  ctx.fillStyle = 'rgba(26,20,38,0.88)';
  ctx.beginPath();
  ctx.roundRect(24, DIALOGUE_Y, VIEW_WIDTH - 48, DIALOGUE_HEIGHT, 14);
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,217,138,0.55)';
  ctx.lineWidth = 2;
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 18px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'top';
  ctx.fillText(dialogue.speaker, 48, DIALOGUE_Y + 14);
  ctx.fillStyle = '#f6ead0';
  ctx.font = '19px Georgia, serif';
  wrapText(ctx, dialogue.text, 48, DIALOGUE_Y + 44, VIEW_WIDTH - 96, 26);
  ctx.fillStyle = 'rgba(246,234,208,0.6)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText('click to continue \u25B8', VIEW_WIDTH - 48, DIALOGUE_Y + DIALOGUE_HEIGHT - 22);
  ctx.restore();
}

/** Word-wrap a paragraph inside the dialogue box, up to three lines. */
function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
  const words = text.split(' ');
  let line = '';
  let lineY = y;
  let lines = 0;
  for (const word of words) {
    const test = line === '' ? word : `${line} ${word}`;
    if (ctx.measureText(test).width > maxWidth && line !== '') {
      ctx.fillText(line, x, lineY);
      line = word;
      lineY += lineHeight;
      lines += 1;
      if (lines >= 2) break;
    } else {
      line = test;
    }
  }
  if (lines < 3) ctx.fillText(line, x, lineY);
}

function drawInventoryStrip(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,20,38,0.92)';
  ctx.fillRect(0, INVENTORY_Y, VIEW_WIDTH, INVENTORY_HEIGHT);
  ctx.strokeStyle = 'rgba(255,217,138,0.4)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, INVENTORY_Y);
  ctx.lineTo(VIEW_WIDTH, INVENTORY_Y);
  ctx.stroke();
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 15px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('INVENTORY', 36, INVENTORY_Y + 14);
  for (let index = 0; index < state.inventory.length; index += 1) {
    const id = state.inventory[index];
    const slot = inventorySlot(index);
    const selected = state.selected === id;
    ctx.fillStyle = selected ? 'rgba(255,217,138,0.3)' : 'rgba(246,234,208,0.08)';
    ctx.beginPath();
    ctx.roundRect(slot.x, slot.y, slot.size, slot.size, 10);
    ctx.fill();
    ctx.strokeStyle = selected ? '#ffd98a' : 'rgba(246,234,208,0.35)';
    ctx.lineWidth = selected ? 3 : 1.5;
    ctx.stroke();
    drawItemIcon(ctx, id, slot.x + slot.size / 2, slot.y + slot.size / 2, slot.size);
  }
  const item = state.selected ? ITEMS[state.selected] : null;
  ctx.fillStyle = 'rgba(246,234,208,0.75)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(
    item ? `${item.name} \u2014 ${item.blurb}` : 'Click an object to look at it. Click the lantern to wake it.',
    VIEW_WIDTH - 36,
    INVENTORY_Y + 14,
  );
  ctx.fillStyle = 'rgba(246,234,208,0.55)';
  ctx.font = '14px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.fillText('M \u2014 sound', VIEW_WIDTH - 120, INVENTORY_Y + INVENTORY_HEIGHT - 16);
  ctx.restore();
}

function drawTopBar(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(26,20,38,0.72)';
  ctx.beginPath();
  ctx.roundRect(24, 16, 430, 40, 10);
  ctx.fill();
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 19px Georgia, serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText('The Last Lantern of Willow Lane', 40, 37);
  ctx.fillStyle = 'rgba(246,234,208,0.85)';
  ctx.font = '15px Georgia, serif';
  ctx.textAlign = 'right';
  ctx.fillText(`Steps ${state.steps}   \u00B7   ${Math.floor(state.elapsedSeconds)}s`, VIEW_WIDTH - 40, 37);
  ctx.restore();
}

function drawTitleScreen(ctx, time) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,14,30,0.55)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('The Last Lantern', VIEW_WIDTH / 2, 250);
  ctx.font = 'bold 64px Georgia, serif';
  ctx.fillText('of Willow Lane', VIEW_WIDTH / 2, 322);
  ctx.fillStyle = '#f6ead0';
  ctx.font = '21px Georgia, serif';
  ctx.fillText('A point-and-click tale of one dark lantern, one kind grandmother,', VIEW_WIDTH / 2, 392);
  ctx.fillText('and the night a whole lane learned to shine.', VIEW_WIDTH / 2, 424);
  const glow = 0.65 + 0.35 * Math.sin(time * 2.4);
  ctx.globalAlpha = glow;
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 24px Georgia, serif';
  ctx.fillText('Click anywhere to begin', VIEW_WIDTH / 2, 500);
  ctx.globalAlpha = 1;
  ctx.fillStyle = 'rgba(246,234,208,0.75)';
  ctx.font = '16px Georgia, serif';
  ctx.fillText('Talk to Grandma Lin \u00B7 find firefly oil at the old well \u00B7 wake the ember at the shrine', VIEW_WIDTH / 2, 556);
  ctx.fillText('Then light the great crane lantern before the moon sets.', VIEW_WIDTH / 2, 582);
  ctx.restore();
}

function drawWinScreen(ctx, state) {
  ctx.save();
  ctx.fillStyle = 'rgba(16,14,30,0.5)';
  ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffe9b8';
  ctx.font = 'bold 56px Georgia, serif';
  ctx.fillText('The festival is saved!', VIEW_WIDTH / 2, 250);
  ctx.fillStyle = '#f6ead0';
  ctx.font = '22px Georgia, serif';
  ctx.fillText('The crane lantern burns bright over Willow Lane,', VIEW_WIDTH / 2, 320);
  ctx.fillText('and every window in the lane answers it with light.', VIEW_WIDTH / 2, 352);
  ctx.fillStyle = '#ffd98a';
  ctx.font = 'bold 22px Georgia, serif';
  ctx.fillText(`Finished in ${state.steps} steps and ${Math.floor(state.wonAt)} seconds`, VIEW_WIDTH / 2, 420);
  ctx.fillStyle = 'rgba(246,234,208,0.85)';
  ctx.font = '19px Georgia, serif';
  ctx.fillText('Press R or click to play again', VIEW_WIDTH / 2, 478);
  ctx.restore();
}

/** Build the renderer for a canvas: it scales the 1280x800 view to fit the window. */
export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');

  function resize() {
    const scale = Math.min(window.innerWidth / VIEW_WIDTH, window.innerHeight / VIEW_HEIGHT);
    canvas.width = Math.floor(VIEW_WIDTH * scale);
    canvas.height = Math.floor(VIEW_HEIGHT * scale);
    canvas.style.width = `${canvas.width}px`;
    canvas.style.height = `${canvas.height}px`;
  }

  function scale() {
    return canvas.width / VIEW_WIDTH;
  }

  function draw(scene, state, time, hoveredId) {
    resize();
    ctx.setTransform(scale(), 0, 0, scale(), 0, 0);
    drawScene(ctx, scene, state, time);
    if (state.screen === 'play' || state.screen === 'lighting') {
      for (const hotspot of HOTSPOTS) {
        drawHotspotGlow(ctx, hotspot, time, hoveredId === hotspot.id);
      }
      drawTopBar(ctx, state);
      drawDialogueBox(ctx, state.dialogue);
      drawInventoryStrip(ctx, state);
    }
    if (state.screen === 'title') drawTitleScreen(ctx, time);
    if (state.screen === 'win') drawWinScreen(ctx, state);
    if (state.screen === 'lighting') {
      ctx.save();
      ctx.fillStyle = `rgba(255,220,140,${Math.min(0.5, state.lighting * 0.2)})`;
      ctx.fillRect(0, 0, VIEW_WIDTH, VIEW_HEIGHT);
      ctx.restore();
    }
  }

  return { draw, scale };
}
