// Boot and the one loop: input is read every frame, the world advances in fixed 1/60 s
// steps, and the renderer paints what is there. The game moves between four screens: title,
// play, the lantern lighting, and win.
//
// ?shot=cover|talk|light|win stages that scene instead of running the loop,
// paints it twice and sets window.__shotReady for a screenshot.

import { createAudio } from './audio.js';
import { createScene } from './art.js';
import { ACTION_CONFIRM, ACTION_MUTE, ACTION_RESTART, createInput, itemAt } from './input.js';
import { SCREEN_LIGHTING, SCREEN_PLAY, SCREEN_TITLE, SCREEN_WIN, createRenderer } from './render.js';
import { stageShot } from './shots.js';
import { createWorld } from './world.js';

const STEP = 1 / 60;
const MAX_FRAME = 0.25;

const params = new URLSearchParams(window.location.search);
const shot = params.get('shot');

const canvas = document.getElementById('game');
const status = document.getElementById('status');
const audio = createAudio();
const scene = createScene();
const world = createWorld((event) => {
  if (event === 'pickup') audio.pickup();
  else if (event === 'talk') audio.talk();
  else if (event === 'light') audio.lanternLight();
  else if (event === 'win') audio.fanfare();
  else if (event === 'purr') audio.purr();
  else audio.click();
});
const renderer = createRenderer(canvas);

function announce(message) {
  status.textContent = message;
}

function runShot(name) {
  const staged = stageShot(name, world);
  let painted = 0;
  function paint() {
    renderer.draw(scene, world.state, staged.time, null);
    painted += 1;
    if (painted < 2) requestAnimationFrame(paint);
    else window.__shotReady = true;
  }
  requestAnimationFrame(paint);
}

function runGame() {
  const input = createInput(canvas, () => renderer.scale(), (click) => {
    audio.unlock();
    const state = world.state;
    if (state.screen === SCREEN_TITLE) {
      world.startGame();
      announce('Playing. Talk to Grandma Lin, find firefly oil at the old well.');
      return;
    }
    if (state.screen === SCREEN_WIN) {
      world.reset();
      announce('The Last Lantern of Willow Lane. Click to begin.');
      return;
    }
    if (state.screen !== SCREEN_PLAY && state.screen !== SCREEN_LIGHTING) return;
    if (click.kind === 'hotspot') {
      world.clickHotspot(click.id);
      announce(world.state.dialogue ? world.state.dialogue.text : '');
    } else if (click.kind === 'anywhere') {
      const item = itemAt(click.x, click.y, state.inventory);
      if (item) {
        world.clickItem(item);
        announce(world.state.dialogue ? world.state.dialogue.text : '');
      } else if (state.dialogue) {
        state.dialogue = null;
      }
    } else if (click.kind === 'dialogue') {
      state.dialogue = null;
    }
  });

  let time = 0;
  let accumulator = 0;
  let last = performance.now();

  function frame(now) {
    requestAnimationFrame(frame);
    accumulator += Math.min((now - last) / 1000, MAX_FRAME);
    last = now;
    const actions = input.takeActions();
    const state = world.state;
    if (actions & ACTION_MUTE) {
      const muted = audio.toggleMute();
      announce(muted ? 'Sound off.' : 'Sound on.');
    }
    if (actions & ACTION_CONFIRM) {
      if (state.screen === SCREEN_TITLE) {
        world.startGame();
        announce('Playing. Talk to Grandma Lin, find firefly oil at the old well.');
      } else if (state.screen === SCREEN_WIN) {
        world.reset();
        announce('The Last Lantern of Willow Lane. Click to begin.');
      } else if (state.dialogue) {
        state.dialogue = null;
      }
    }
    if (actions & ACTION_RESTART && state.screen === SCREEN_WIN) world.reset();
    while (accumulator >= STEP) {
      world.step(STEP);
      time += STEP;
      accumulator -= STEP;
      if (world.state.screen === SCREEN_WIN) break;
    }
    renderer.draw(scene, world.state, time, input.hoveredId());
  }

  announce('The Last Lantern of Willow Lane. Click to begin.');
  requestAnimationFrame(frame);
}

if (shot) runShot(shot);
else runGame();
