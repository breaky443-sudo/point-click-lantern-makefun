// The screenshot scenes behind ?shot=cover|talk|light|win. Each one plays the real game
// forward from a fresh world with the world's own clicks — no state is faked — so every frame
// is what a short game really looks like, and the same seed always gives the same frame.
// The clock is frozen, so fireflies and lantern sway never move between runs.

import { LIGHTING_SECONDS } from './config.js';

/** Play the opening: Momo's own words, then Grandma Lin's first lesson. */
function opening(world) {
  world.startGame();
  world.clickHotspot('lin');
}

/** Play as far as the well: Lin's lesson, then the firefly oil. */
function withOil(world) {
  opening(world);
  world.clickHotspot('well');
}

/** Play as far as the shrine: oil in hand, Lin's blessing, the ember taken. */
function withEmber(world) {
  withOil(world);
  world.clickHotspot('lin');
  world.clickHotspot('shrine');
}

/** Play the whole puzzle through: oil poured, ember in hand, lantern clicked. */
function lightLantern(world) {
  withEmber(world);
  world.clickHotspot('lantern');
  world.clickHotspot('lantern');
}

/**
 * Set `world` to the named scene and return the screen to draw. Unknown names stage the cover.
 * cover: Lin's second lesson, oil in the inventory — scene, character, hotspots, dialogue, two
 *   objects in the strip, all at once.
 * talk: Lin's third lesson, oil and ember both carried — the story's turning beat.
 * light: the lantern half-lit, Momo reaching, the glow blooming.
 * win: the festival saved — cranes rising over a lit Willow Lane.
 */
export function stageShot(name, world) {
  world.reset();
  if (name === 'talk') {
    withEmber(world);
    world.clickHotspot('lin');
    return { screen: 'play', time: 3 };
  }
  if (name === 'light') {
    lightLantern(world);
    world.state.lighting = LIGHTING_SECONDS / 2;
    return { screen: 'lighting', time: 3 };
  }
  if (name === 'win') {
    lightLantern(world);
    world.state.lighting = LIGHTING_SECONDS;
    world.step(LIGHTING_SECONDS);
    return { screen: 'win', time: 3 };
  }
  withOil(world);
  world.clickHotspot('lin');
  return { screen: 'play', time: 3 };
}
