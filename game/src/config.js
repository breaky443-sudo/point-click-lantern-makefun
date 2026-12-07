// The one place for the numbers every other file shares: the canvas size, the palette of the
// painted night scene, where each hotspot sits, and what each inventory object is.
export const VIEW_WIDTH = 1280;
export const VIEW_HEIGHT = 800;

// The inventory strip sits along the bottom of the screen; the dialogue box above it.
export const INVENTORY_Y = 716;
export const INVENTORY_HEIGHT = 68;
export const DIALOGUE_Y = 596;
export const DIALOGUE_HEIGHT = 108;

/** Night palette: deep indigo sky, warm lantern amber, jade canal, paper white. */
export const PALETTE = {
  skyTop: '#1a2340',
  skyMid: '#2c3560',
  skyLow: '#4a3f6b',
  moon: '#f7e8b0',
  roofFar: '#232a4a',
  roofNear: '#1b2140',
  canal: '#27355e',
  canalLight: '#3d4f83',
  lane: '#3a3049',
  laneEdge: '#2c2438',
  bamboo: '#6b4a2f',
  paper: '#f6ead0',
  paperWarm: '#ffd98a',
  amber: '#ffb347',
  ember: '#ff7a3c',
  jade: '#7fc8a9',
  momoCoat: '#c94f5e',
  momoScarf: '#e8b13c',
  linRobe: '#7a6ba8',
  ink: '#241d33',
};

/** Every thing in the scene you can click. `verb` is the cursor label it answers with. */
export const HOTSPOTS = [
  { id: 'lantern', label: 'Festival lantern', verb: 'Light', x: 640, y: 196, r: 96 },
  { id: 'lin', label: 'Grandma Lin', verb: 'Talk', x: 1064, y: 512, r: 92 },
  { id: 'well', label: 'Old well', verb: 'Look', x: 296, y: 556, r: 78 },
  { id: 'shrine', label: 'Shrine of Embers', verb: 'Take', x: 856, y: 478, r: 64 },
  { id: 'cat', label: 'Sleepy cat', verb: 'Pet', x: 484, y: 548, r: 52 },
];

/** The objects the inventory strip can hold, in the order they are found. */
export const ITEMS = {
  crane: { id: 'crane', name: 'Paper crane', blurb: 'Momo\'s lucky crane, folded at dawn. It waits for the festival.' },
  oil: { id: 'oil', name: 'Firefly oil', blurb: 'A vial of firefly oil, glowing faintly green-gold. The lantern drinks this.' },
  ember: { id: 'ember', name: 'Shrine ember', blurb: 'An ember asleep in a clay pot. It wakes only for a kind hand.' },
};

/** Fixed seed, so the stars, fireflies and lantern sway are the same every visit. */
export const WORLD_SEED = 20261207;

/** How long the lantern-lighting glow takes to bloom, in seconds. */
export const LIGHTING_SECONDS = 2.4;
