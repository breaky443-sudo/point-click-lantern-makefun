// The world: what Momo carries, who she has met, what the lantern still needs, and every line
// anybody says. The puzzle is story-driven, not combine-everything-with-everything: Grandma Lin
// tells you what the lantern drinks, the well keeps the oil, the shrine keeps the spark — and
// the spark answers only after Lin has spoken for you. Lin remembers what you did: her lines
// change with each flag, and so does the cat's hint.

import { ITEMS } from './config.js';

/** A line of dialogue: who speaks, and the words the dialogue box shows. */
function line(speaker, text) {
  return { speaker, text };
}

const LIN_LINES = {
  first: line(
    'Grandma Lin',
    '\u201CThe crane lantern only wakes for firefly oil and a true spark, child. The well keeps the oil; the shrine keeps the spark \u2014 but the spark answers only to a kind hand.\u201D',
  ),
  oil: line(
    'Grandma Lin',
    '\u201CYou found the oil! Good. Now ask the shrine\u2019s ember \u2014 gently, mind. It knows a rude hand from a kind one.\u201D',
  ),
  ember: line(
    'Grandma Lin',
    '\u201CYou carry them both. Go \u2014 wake the lantern before the moon sets, and Willow Lane will shine.\u201D',
  ),
  lit: line(
    'Grandma Lin',
    '\u201CLook at it shine! Willow Lane remembers this night, Momo. You did it.\u201D',
  ),
};

/**
 * Create a fresh world. `onEvent` is called with 'pickup' | 'talk' | 'light' | 'win' | 'click'
 * so the caller can play the matching sound.
 */
export function createWorld(onEvent) {
  const state = {
    screen: 'title',
    inventory: ['crane'],
    selected: null,
    metLin: false,
    hasOil: false,
    hasEmber: false,
    oilPoured: false,
    lanternLit: false,
    lighting: 0,
    catPetted: false,
    dialogue: null,
    steps: 0,
    startedAt: 0,
    elapsedSeconds: 0,
    wonAt: 0,
  };

  function say(dialogueLine) {
    state.dialogue = dialogueLine;
  }

  function addItem(id) {
    if (!state.inventory.includes(id)) state.inventory.push(id);
  }

  function has(id) {
    return state.inventory.includes(id);
  }

  /** The festival is won the moment the lantern burns. */
  function checkWin() {
    if (state.oilPoured && state.hasEmber && !state.lanternLit) {
      state.lanternLit = true;
      state.lighting = 0.0001;
      state.screen = 'lighting';
      onEvent('light');
    }
  }

  function talkToLin() {
    state.metLin = true;
    if (state.lanternLit) say(LIN_LINES.lit);
    else if (state.hasEmber) say(LIN_LINES.ember);
    else if (state.hasOil) say(LIN_LINES.oil);
    else say(LIN_LINES.first);
    onEvent('talk');
  }

  function drawFromWell() {
    if (state.hasOil) {
      say(line('Momo', '\u201CThe bucket comes up empty now \u2014 the well gave all its oil.\u201D'));
      return;
    }
    state.hasOil = true;
    addItem('oil');
    say(line('Momo', '\u201CThere \u2014 a vial of firefly oil, glowing green-gold in the bucket! The lantern drinks this.\u201D'));
    onEvent('pickup');
  }

  function takeEmber() {
    if (state.hasEmber) {
      say(line('Momo', '\u201CThe ember sleeps warm in its pot. One is enough.\u201D'));
      return;
    }
    if (!state.metLin) {
      say(line('Momo', '\u201CThe ember sleeps in its clay pot. It feels like it is waiting for permission\u2026 Grandma Lin would know.\u201D'));
      return;
    }
    state.hasEmber = true;
    addItem('ember');
    say(line('Momo', '\u201CThe ember wakes in my hands, warm as a held breath. Grandma Lin spoke for me, and it listened.\u201D'));
    onEvent('pickup');
  }

  function useLantern() {
    if (state.lanternLit) {
      say(line('Momo', '\u201CThe crane lantern burns bright enough to read by. The festival is saved!\u201D'));
      return;
    }
    if (!state.hasOil) {
      say(line('Momo', '\u201CThe great crane lantern hangs dark. Grandma Lin says it drinks firefly oil \u2014 the old well keeps some.\u201D'));
      return;
    }
    if (!state.oilPoured) {
      state.oilPoured = true;
      say(line('Momo', '\u201CThe oil runs into the lantern like liquid starlight. Now it needs a spark.\u201D'));
      onEvent('pickup');
      return;
    }
    if (!state.hasEmber) {
      say(line('Momo', '\u201CThe lantern is oiled and waiting. The shrine\u2019s ember is the spark it needs.\u201D'));
      return;
    }
    checkWin();
  }

  function petCat() {
    state.catPetted = true;
    if (state.lanternLit) {
      say(line('Momo', '\u201CThe cat purrs under the lantern light, proud as if it lit the thing itself.\u201D'));
    } else if (!state.hasOil) {
      say(line('Momo', '\u201CPrrrt. The cat stares at the old well, tail flicking \u2014 as if it knows something I don\u2019t.\u201D'));
    } else {
      say(line('Momo', '\u201CPrrrt. The cat curls back to sleep, warm and unbothered.\u201D'));
    }
    onEvent('purr');
  }

  /** What a click on a hotspot does, by hotspot id. Every click is a step toward the festival. */
  function clickHotspot(id) {
    if (state.screen !== 'play') return;
    state.steps += 1;
    if (id === 'lantern') useLantern();
    else if (id === 'lin') talkToLin();
    else if (id === 'well') drawFromWell();
    else if (id === 'shrine') takeEmber();
    else if (id === 'cat') petCat();
  }

  /** What a click on an inventory object does: select it and read its blurb aloud. */
  function clickItem(id) {
    if (state.screen !== 'play') return;
    state.selected = state.selected === id ? null : id;
    const item = ITEMS[id];
    if (item) say(line(item.name, `\u201C${item.blurb}\u201D`));
  }

  /** Advance the lighting bloom; when it finishes, the festival is won. */
  function step(seconds) {
    if (state.screen === 'play') state.elapsedSeconds += seconds;
    if (state.screen === 'lighting') {
      state.lighting += seconds;
      if (state.lighting >= 2.4) {
        state.screen = 'win';
        state.wonAt = state.elapsedSeconds;
        onEvent('win');
      }
    }
  }

  function startGame() {
    state.screen = 'play';
    state.startedAt = 0;
    state.elapsedSeconds = 0;
    state.dialogue = line(
      'Momo',
      '\u201CTonight is the Willow Lantern Festival \u2014 and the great crane lantern is dark. I have to wake it before the moon sets.\u201D',
    );
    onEvent('click');
  }

  function reset() {
    state.screen = 'title';
    state.inventory = ['crane'];
    state.selected = null;
    state.metLin = false;
    state.hasOil = false;
    state.hasEmber = false;
    state.oilPoured = false;
    state.lanternLit = false;
    state.lighting = 0;
    state.catPetted = false;
    state.dialogue = null;
    state.steps = 0;
    state.startedAt = 0;
    state.elapsedSeconds = 0;
    state.wonAt = 0;
  }

  return { state, say, clickHotspot, clickItem, step, startGame, reset };
}
