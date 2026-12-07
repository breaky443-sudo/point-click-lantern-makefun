// The painted scene: every pixel of Willow Lane is drawn here with canvas gradients and
// shapes — night sky, moon, roofs, canal, willow, lantern strings, the great crane lantern,
// Grandma Lin's tea stall, the old well, the shrine, the sleepy cat and Momo herself. No image
// files, no network: the art is code, so it is identical on every machine.

import { PALETTE, VIEW_HEIGHT, VIEW_WIDTH, WORLD_SEED } from './config.js';
import { createRandom } from './random.js';

/** Precompute the fixed decorations — stars, fireflies, string lanterns — from the seed. */
export function createScene() {
  const random = createRandom(WORLD_SEED);
  const stars = [];
  for (let index = 0; index < 90; index += 1) {
    stars.push({
      x: random() * VIEW_WIDTH,
      y: random() * 260,
      r: 0.6 + random() * 1.6,
      twinkle: random() * Math.PI * 2,
    });
  }
  const fireflies = [];
  for (let index = 0; index < 26; index += 1) {
    fireflies.push({
      x: 60 + random() * (VIEW_WIDTH - 120),
      y: 330 + random() * 260,
      phase: random() * Math.PI * 2,
      speed: 0.3 + random() * 0.5,
    });
  }
  const stringLanterns = [];
  for (let index = 0; index < 9; index += 1) {
    stringLanterns.push({ x: 60 + index * 142, sag: 26 + Math.sin(index * 1.3) * 14, hue: index % 3 });
  }
  return { stars, fireflies, stringLanterns };
}

function paperCrane(ctx, x, y, size, rotation, color) {
  ctx.save();
  ctx.translate(x, y);
  ctx.rotate(rotation);
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(size * 0.4, -size * 0.55);
  ctx.lineTo(size * 0.9, -size * 0.2);
  ctx.lineTo(size * 0.2, size * 0.25);
  ctx.lineTo(size * 0.75, size * 0.7);
  ctx.lineTo(-size * 0.1, size * 0.45);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = 'rgba(36,29,51,0.35)';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(-size, 0);
  ctx.lineTo(size * 0.2, size * 0.25);
  ctx.stroke();
  ctx.restore();
}

function drawSky(ctx, scene, time) {
  const sky = ctx.createLinearGradient(0, 0, 0, 420);
  sky.addColorStop(0, PALETTE.skyTop);
  sky.addColorStop(0.55, PALETTE.skyMid);
  sky.addColorStop(1, PALETTE.skyLow);
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, VIEW_WIDTH, 430);
  for (const star of scene.stars) {
    const alpha = 0.35 + 0.4 * Math.abs(Math.sin(time * 0.7 + star.twinkle));
    ctx.globalAlpha = alpha;
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
  // The moon, low and fat over the roofs.
  const moonGlow = ctx.createRadialGradient(1120, 130, 10, 1120, 130, 120);
  moonGlow.addColorStop(0, 'rgba(247,232,176,0.55)');
  moonGlow.addColorStop(1, 'rgba(247,232,176,0)');
  ctx.fillStyle = moonGlow;
  ctx.fillRect(990, 0, 260, 260);
  ctx.fillStyle = PALETTE.moon;
  ctx.beginPath();
  ctx.arc(1120, 130, 46, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = 'rgba(214,190,130,0.7)';
  ctx.beginPath();
  ctx.arc(1108, 120, 8, 0, Math.PI * 2);
  ctx.arc(1136, 142, 5, 0, Math.PI * 2);
  ctx.arc(1124, 152, 3.5, 0, Math.PI * 2);
  ctx.fill();
}

function drawRoofs(ctx) {
  ctx.fillStyle = PALETTE.roofFar;
  ctx.beginPath();
  ctx.moveTo(0, 420);
  ctx.lineTo(0, 330);
  ctx.lineTo(90, 330);
  ctx.lineTo(150, 300);
  ctx.lineTo(210, 330);
  ctx.lineTo(300, 330);
  ctx.lineTo(360, 300);
  ctx.lineTo(430, 330);
  ctx.lineTo(560, 330);
  ctx.lineTo(620, 300);
  ctx.lineTo(700, 330);
  ctx.lineTo(830, 330);
  ctx.lineTo(900, 305);
  ctx.lineTo(970, 330);
  ctx.lineTo(1080, 330);
  ctx.lineTo(1150, 300);
  ctx.lineTo(1230, 330);
  ctx.lineTo(1280, 330);
  ctx.lineTo(1280, 420);
  ctx.closePath();
  ctx.fill();
  // Lit windows: a few warm squares in the dark roofs.
  ctx.fillStyle = 'rgba(255,179,71,0.85)';
  const windows = [[120, 352], [250, 352], [470, 352], [660, 352], [920, 352], [1180, 352], [330, 372], [780, 372]];
  for (const [x, y] of windows) ctx.fillRect(x, y, 14, 18);
}

function drawCanal(ctx, time) {
  const water = ctx.createLinearGradient(0, 420, 0, 580);
  water.addColorStop(0, PALETTE.canalLight);
  water.addColorStop(1, PALETTE.canal);
  ctx.fillStyle = water;
  ctx.fillRect(0, 420, VIEW_WIDTH, 160);
  // Lantern light ripples on the water.
  for (let index = 0; index < 9; index += 1) {
    const x = 60 + index * 142;
    const wobble = Math.sin(time * 1.1 + index * 1.7) * 8;
    ctx.strokeStyle = 'rgba(255,179,71,0.28)';
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.moveTo(x - 34 + wobble, 452 + index * 12);
    ctx.lineTo(x + 34 + wobble, 452 + index * 12);
    ctx.stroke();
    ctx.strokeStyle = 'rgba(247,232,176,0.18)';
    ctx.beginPath();
    ctx.moveTo(x - 22 - wobble, 478 + index * 9);
    ctx.lineTo(x + 22 - wobble, 478 + index * 9);
    ctx.stroke();
  }
  ctx.fillStyle = PALETTE.laneEdge;
  ctx.fillRect(0, 576, VIEW_WIDTH, 8);
}

function drawWillow(ctx, time) {
  const sway = Math.sin(time * 0.6) * 6;
  // A leaning trunk, then long drooping branches the leaves hang from.
  ctx.strokeStyle = '#2c4638';
  ctx.lineWidth = 18;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(96, 600);
  ctx.quadraticCurveTo(72, 440, 108, 306);
  ctx.stroke();
  ctx.strokeStyle = '#3d6b4f';
  ctx.lineWidth = 2.5;
  for (let branch = 0; branch < 12; branch += 1) {
    const bx = 108 + Math.sin(branch * 2.1) * 78;
    const by = 306 + branch * 10;
    ctx.beginPath();
    ctx.moveTo(108, 312 + branch * 7);
    ctx.quadraticCurveTo(bx + sway, by + 90, bx + sway * 1.4, by + 170 + (branch % 3) * 26);
    ctx.stroke();
  }
  // Small leaf clusters hanging off the branch tips, swaying with them.
  ctx.fillStyle = 'rgba(61,107,79,0.92)';
  for (let leaf = 0; leaf < 14; leaf += 1) {
    const lx = 44 + leaf * 13 + Math.sin(leaf * 1.7) * 18 + sway * 0.4;
    const ly = 348 + (leaf % 4) * 52 + Math.cos(leaf * 2.3) * 12;
    ctx.beginPath();
    ctx.ellipse(lx, ly, 13, 34, 0.12 * leaf, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLanternStrings(ctx, scene, time, lit) {
  ctx.strokeStyle = '#1c1426';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(0, 250);
  ctx.quadraticCurveTo(640, 330, 1280, 250);
  ctx.stroke();
  for (const lamp of scene.stringLanterns) {
    const y = 258 + lamp.sag + Math.sin(time * 0.9 + lamp.x * 0.02) * 3;
    const colors = [PALETTE.amber, '#ff8a5c', '#ffd98a'];
    const color = colors[lamp.hue];
    ctx.fillStyle = color;
    ctx.beginPath();
    ctx.ellipse(lamp.x, y, 15, 19, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = 'rgba(36,29,51,0.8)';
    ctx.fillRect(lamp.x - 3, y - 24, 6, 6);
    const glow = ctx.createRadialGradient(lamp.x, y, 2, lamp.x, y, 46);
    glow.addColorStop(0, lit ? 'rgba(255,179,71,0.5)' : 'rgba(255,179,71,0.22)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lamp.x - 46, y - 46, 92, 92);
  }
}

/** The great crane lantern, hanging from its bamboo pole: dark, oiled, or burning bright. */
export function drawFestivalLantern(ctx, state, time) {
  const cx = 640;
  const cy = 196;
  const sway = Math.sin(time * 0.5) * 5;
  // Bamboo pole and hanging cord.
  ctx.strokeStyle = PALETTE.bamboo;
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(640, 60);
  ctx.lineTo(640, 330);
  ctx.stroke();
  ctx.strokeStyle = '#241d33';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(640, 330);
  ctx.lineTo(cx + sway, cy - 74);
  ctx.stroke();
  const lit = state.lanternLit || state.lighting > 0;
  const brightness = state.lanternLit ? 1 : Math.min(1, state.lighting / 2.4);
  if (lit) {
    const halo = ctx.createRadialGradient(cx + sway, cy, 10, cx + sway, cy, 260);
    halo.addColorStop(0, `rgba(255,196,92,${0.55 * brightness})`);
    halo.addColorStop(1, 'rgba(255,196,92,0)');
    ctx.fillStyle = halo;
    ctx.fillRect(cx - 260, cy - 260, 520, 520);
  }
  // Paper body: a plump crane-shaped lantern.
  const body = ctx.createRadialGradient(cx + sway - 18, cy - 22, 8, cx + sway, cy, 78);
  if (state.oilPoured && !lit) {
    body.addColorStop(0, '#ffe9b8');
    body.addColorStop(1, '#d9a75e');
  } else if (lit) {
    body.addColorStop(0, '#fff3c4');
    body.addColorStop(1, '#ffb347');
  } else {
    body.addColorStop(0, '#8d84a0');
    body.addColorStop(1, '#5b5470');
  }
  ctx.fillStyle = body;
  ctx.beginPath();
  ctx.ellipse(cx + sway, cy, 62, 74, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = lit ? '#b97a1e' : 'rgba(36,29,51,0.6)';
  ctx.lineWidth = 3;
  for (let rib = -2; rib <= 2; rib += 1) {
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy, 62 - Math.abs(rib) * 8, 74, 0, -0.6, 0.6);
    ctx.stroke();
  }
  // Crane wings folded on its sides, and the tassel below.
  paperCrane(ctx, cx + sway - 66, cy - 6, 36, -0.45, lit ? '#ffe9b8' : '#6f6685');
  paperCrane(ctx, cx + sway + 66, cy - 6, 36, Math.PI + 0.45, lit ? '#ffe9b8' : '#6f6685');
  // The crane's neck and head rise from the top of the paper body.
  ctx.strokeStyle = lit ? '#ffe9b8' : '#6f6685';
  ctx.lineWidth = 9;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(cx + sway, cy - 66);
  ctx.quadraticCurveTo(cx + sway - 6, cy - 96, cx + sway - 26, cy - 104);
  ctx.stroke();
  ctx.fillStyle = lit ? '#ffe9b8' : '#6f6685';
  ctx.beginPath();
  ctx.arc(cx + sway - 30, cy - 106, 9, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.beginPath();
  ctx.moveTo(cx + sway - 38, cy - 108);
  ctx.lineTo(cx + sway - 52, cy - 104);
  ctx.lineTo(cx + sway - 38, cy - 100);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(cx + sway - 32, cy - 108, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c94f5e';
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(cx + sway, cy + 72);
  ctx.lineTo(cx + sway + Math.sin(time * 1.2) * 6, cy + 112);
  ctx.stroke();
  ctx.fillStyle = '#c94f5e';
  ctx.beginPath();
  ctx.moveTo(cx + sway, cy + 112);
  ctx.lineTo(cx + sway - 8, cy + 132);
  ctx.lineTo(cx + sway + 8, cy + 132);
  ctx.closePath();
  ctx.fill();
  if (lit) {
    ctx.fillStyle = `rgba(255,240,180,${0.75 * brightness})`;
    ctx.beginPath();
    ctx.ellipse(cx + sway, cy + 6, 26, 34, 0, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawWell(ctx) {
  ctx.fillStyle = '#4a4038';
  ctx.fillRect(238, 520, 116, 86);
  ctx.fillStyle = '#5d5245';
  ctx.fillRect(238, 520, 116, 14);
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.ellipse(296, 524, 48, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#6b4a2f';
  ctx.lineWidth = 8;
  ctx.beginPath();
  ctx.moveTo(244, 524);
  ctx.lineTo(244, 448);
  ctx.moveTo(348, 524);
  ctx.lineTo(348, 448);
  ctx.stroke();
  ctx.fillStyle = '#7a5a3a';
  ctx.beginPath();
  ctx.moveTo(228, 452);
  ctx.lineTo(364, 452);
  ctx.lineTo(348, 428);
  ctx.lineTo(244, 428);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#3a3049';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.moveTo(296, 448);
  ctx.lineTo(296, 500);
  ctx.stroke();
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(286, 496, 20, 14);
}

function drawShrine(ctx, time) {
  ctx.fillStyle = '#565064';
  ctx.fillRect(818, 470, 76, 56);
  ctx.fillStyle = '#6b6480';
  ctx.beginPath();
  ctx.moveTo(806, 472);
  ctx.lineTo(856, 428);
  ctx.lineTo(906, 472);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(856, 500, 12, 0, Math.PI * 2);
  ctx.fill();
  const emberGlow = 0.5 + 0.3 * Math.sin(time * 2.2);
  ctx.fillStyle = `rgba(255,122,60,${emberGlow})`;
  ctx.beginPath();
  ctx.arc(856, 500, 6, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(846, 526, 20, 26);
  ctx.fillStyle = '#e8b13c';
  ctx.font = 'bold 15px serif';
  ctx.textAlign = 'center';
  ctx.fillText('\u798f', 856, 544);
}

function drawTeaStall(ctx, time) {
  // Awning.
  ctx.fillStyle = '#a83c46';
  ctx.beginPath();
  ctx.moveTo(968, 470);
  ctx.lineTo(1160, 470);
  ctx.lineTo(1140, 500);
  ctx.lineTo(988, 500);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b13c';
  for (let stripe = 0; stripe < 5; stripe += 1) ctx.fillRect(984 + stripe * 36, 470, 16, 30);
  // Counter and jars.
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(972, 540, 184, 64);
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(972, 540, 184, 10);
  ctx.fillStyle = '#7fc8a9';
  ctx.fillRect(990, 512, 22, 28);
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(1024, 512, 22, 28);
  ctx.fillStyle = '#c94f5e';
  ctx.fillRect(1058, 512, 22, 28);
  // Steam curling from the teapot.
  ctx.strokeStyle = 'rgba(246,234,208,0.7)';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.moveTo(1110, 512);
  ctx.quadraticCurveTo(1104 + Math.sin(time * 1.4) * 4, 496, 1112, 482);
  ctx.stroke();
  ctx.fillStyle = '#3a3049';
  ctx.beginPath();
  ctx.ellipse(1112, 522, 16, 10, 0, 0, Math.PI * 2);
  ctx.fill();
  // Paper lanterns flanking the stall.
  for (const lx of [956, 1172]) {
    ctx.fillStyle = PALETTE.amber;
    ctx.beginPath();
    ctx.ellipse(lx, 512, 12, 15, 0, 0, Math.PI * 2);
    ctx.fill();
    const glow = ctx.createRadialGradient(lx, 512, 2, lx, 512, 34);
    glow.addColorStop(0, 'rgba(255,179,71,0.4)');
    glow.addColorStop(1, 'rgba(255,179,71,0)');
    ctx.fillStyle = glow;
    ctx.fillRect(lx - 34, 512 - 34, 68, 68);
  }
}

/** Grandma Lin, in her violet robe, behind the tea stall — the NPC who remembers. */
function drawLin(ctx, time) {
  const bob = Math.sin(time * 1.1) * 2;
  ctx.fillStyle = PALETTE.linRobe;
  ctx.beginPath();
  ctx.moveTo(1040, 596);
  ctx.quadraticCurveTo(1032, 500, 1064, 470 + bob);
  ctx.quadraticCurveTo(1096, 500, 1088, 596);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = '#e8b13c';
  ctx.fillRect(1058, 500 + bob, 12, 96);
  // Head, grey bun, kind face.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(1064, 446 + bob, 24, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d8d2e0';
  ctx.beginPath();
  ctx.arc(1064, 428 + bob, 18, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(1064, 424 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(1056, 444 + bob, 2.5, 0, Math.PI * 2);
  ctx.arc(1072, 444 + bob, 2.5, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241d33';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(1064, 452 + bob, 7, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // One hand holding a teacup, raised in greeting.
  ctx.strokeStyle = '#f2c9a0';
  ctx.lineWidth = 7;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(1044, 520 + bob);
  ctx.quadraticCurveTo(1024, 500 + bob, 1030, 478 + bob);
  ctx.stroke();
  ctx.fillStyle = '#7fc8a9';
  ctx.beginPath();
  ctx.arc(1030, 472 + bob, 8, 0, Math.PI * 2);
  ctx.fill();
}

/** The sleepy cat on its barrel, tail flicking — perched at the lane's edge, in full view. */
function drawCat(ctx, time) {
  ctx.fillStyle = '#6b4a2f';
  ctx.fillRect(452, 548, 64, 44);
  ctx.fillStyle = '#8a6f4d';
  ctx.fillRect(452, 548, 64, 8);
  ctx.fillStyle = '#e8e0c8';
  ctx.beginPath();
  ctx.ellipse(484, 534, 34, 16, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(458, 518, 13, 0, Math.PI * 2);
  ctx.fill();
  ctx.beginPath();
  ctx.moveTo(450, 510);
  ctx.lineTo(446, 496);
  ctx.lineTo(456, 506);
  ctx.closePath();
  ctx.moveTo(466, 510);
  ctx.lineTo(470, 496);
  ctx.lineTo(462, 506);
  ctx.closePath();
  ctx.fill();
  ctx.strokeStyle = '#e8e0c8';
  ctx.lineWidth = 5;
  ctx.lineCap = 'round';
  const flick = Math.sin(time * 1.6) * 6;
  ctx.beginPath();
  ctx.moveTo(514, 536);
  ctx.quadraticCurveTo(536, 534 + flick, 532, 512 + flick);
  ctx.stroke();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(454, 516, 1.8, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#c98a7a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.moveTo(450, 522);
  ctx.lineTo(454, 524);
  ctx.lineTo(458, 522);
  ctx.stroke();
}

/** Momo, the lantern-maker: red coat, yellow scarf, hair in a bun — read by silhouette.
 * She stands at the lane's edge, in full view above the dialogue box. */
function drawMomo(ctx, time, state) {
  const x = 700;
  const y = 584;
  const bob = state.screen === 'play' ? Math.sin(time * 2) * 1.5 : 0;
  const reach = state.screen === 'lighting';
  ctx.fillStyle = '#2c2438';
  ctx.beginPath();
  ctx.ellipse(x, y + 22, 42, 8, 0, 0, Math.PI * 2);
  ctx.fill();
  // Coat.
  ctx.fillStyle = PALETTE.momoCoat;
  ctx.beginPath();
  ctx.moveTo(x - 20, y + 18);
  ctx.quadraticCurveTo(x - 26, y - 34, x, y - 40 + bob);
  ctx.quadraticCurveTo(x + 26, y - 34, x + 20, y + 18);
  ctx.closePath();
  ctx.fill();
  ctx.fillStyle = PALETTE.momoScarf;
  ctx.fillRect(x - 12, y - 38 + bob, 24, 8);
  ctx.fillRect(x + 6, y - 32 + bob, 8, 22);
  // Arms: raised toward the lantern while it lights.
  ctx.strokeStyle = PALETTE.momoCoat;
  ctx.lineWidth = 8;
  ctx.lineCap = 'round';
  if (reach) {
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 24 + bob);
    ctx.lineTo(x - 30, y - 58 + bob);
    ctx.moveTo(x + 16, y - 24 + bob);
    ctx.lineTo(x + 30, y - 58 + bob);
    ctx.stroke();
  } else {
    ctx.beginPath();
    ctx.moveTo(x - 16, y - 24 + bob);
    ctx.lineTo(x - 24, y + 2 + bob);
    ctx.moveTo(x + 16, y - 24 + bob);
    ctx.lineTo(x + 24, y + 2 + bob);
    ctx.stroke();
  }
  // Head and bun.
  ctx.fillStyle = '#f2c9a0';
  ctx.beginPath();
  ctx.arc(x, y - 52 + bob, 17, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(x, y - 62 + bob, 15, Math.PI, 0);
  ctx.fill();
  ctx.beginPath();
  ctx.arc(x, y - 74 + bob, 7, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#c94f5e';
  ctx.beginPath();
  ctx.arc(x, y - 74 + bob, 3, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#241d33';
  ctx.beginPath();
  ctx.arc(x - 6, y - 52 + bob, 2, 0, Math.PI * 2);
  ctx.arc(x + 6, y - 52 + bob, 2, 0, Math.PI * 2);
  ctx.fill();
  ctx.strokeStyle = '#241d33';
  ctx.lineWidth = 1.6;
  ctx.beginPath();
  ctx.arc(x, y - 47 + bob, 4, 0.15 * Math.PI, 0.85 * Math.PI);
  ctx.stroke();
  // Legs.
  ctx.strokeStyle = '#2c2438';
  ctx.lineWidth = 7;
  ctx.beginPath();
  ctx.moveTo(x - 8, y + 16);
  ctx.lineTo(x - 8, y + 22);
  ctx.moveTo(x + 8, y + 16);
  ctx.lineTo(x + 8, y + 22);
  ctx.stroke();
}

function drawFireflies(ctx, scene, time) {
  for (const fly of scene.fireflies) {
    const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * fly.speed + fly.phase));
    const fx = fly.x + Math.sin(time * 0.4 + fly.phase) * 24;
    const fy = fly.y + Math.cos(time * 0.5 + fly.phase) * 14;
    ctx.fillStyle = `rgba(190,255,150,${alpha})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 2.6, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = `rgba(190,255,150,${alpha * 0.25})`;
    ctx.beginPath();
    ctx.arc(fx, fy, 7, 0, Math.PI * 2);
    ctx.fill();
  }
}

function drawLane(ctx, time) {
  const lane = ctx.createLinearGradient(0, 584, 0, VIEW_HEIGHT);
  lane.addColorStop(0, PALETTE.lane);
  lane.addColorStop(1, PALETTE.laneEdge);
  ctx.fillStyle = lane;
  ctx.fillRect(0, 584, VIEW_WIDTH, VIEW_HEIGHT - 584);
  ctx.strokeStyle = 'rgba(0,0,0,0.25)';
  ctx.lineWidth = 2;
  for (let row = 0; row < 4; row += 1) {
    const y = 612 + row * 44;
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(VIEW_WIDTH, y);
    ctx.stroke();
  }
  for (let col = 0; col < 12; col += 1) {
    const x = col * 110 + ((col % 2) * 55);
    ctx.beginPath();
    ctx.moveTo(x, 584);
    ctx.lineTo(x - 20, VIEW_HEIGHT);
    ctx.stroke();
  }
}

/** The whole scene, in painter order: sky, roofs, canal, lane, then the things in it. */
export function drawScene(ctx, scene, state, time) {
  drawSky(ctx, scene, time);
  drawRoofs(ctx);
  drawCanal(ctx, time);
  drawLane(ctx, time);
  drawWillow(ctx, time);
  drawLanternStrings(ctx, scene, time, state.lanternLit);
  drawWell(ctx);
  drawShrine(ctx, time);
  drawTeaStall(ctx, time);
  drawLin(ctx, time);
  drawCat(ctx, time);
  drawFestivalLantern(ctx, state, time);
  drawMomo(ctx, time, state);
  drawFireflies(ctx, scene, time);
  // When the lantern burns, paper cranes rise over the lane.
  if (state.lanternLit || state.screen === 'win') {
    for (let index = 0; index < 5; index += 1) {
      const rise = ((time * 24 + index * 130) % 420);
      paperCrane(ctx, 300 + index * 170, 640 - rise, 16, -0.4 + index * 0.15, '#ffe9b8');
    }
  }
}

/** The little picture of an inventory object, drawn into a slot of the inventory strip. */
export function drawItemIcon(ctx, id, x, y, size) {
  ctx.save();
  ctx.translate(x, y);
  if (id === 'crane') {
    paperCrane(ctx, 0, 0, size * 0.62, -0.35, '#f6ead0');
  } else if (id === 'oil') {
    ctx.fillStyle = 'rgba(190,255,150,0.85)';
    ctx.beginPath();
    ctx.moveTo(-size * 0.28, -size * 0.1);
    ctx.lineTo(size * 0.28, -size * 0.1);
    ctx.lineTo(size * 0.2, size * 0.42);
    ctx.lineTo(-size * 0.2, size * 0.42);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#8a6f4d';
    ctx.fillRect(-size * 0.16, -size * 0.5, size * 0.32, size * 0.4);
    ctx.fillStyle = '#fff6d8';
    ctx.beginPath();
    ctx.arc(0, size * 0.16, size * 0.09, 0, Math.PI * 2);
    ctx.fill();
  } else if (id === 'ember') {
    ctx.fillStyle = '#b07a4a';
    ctx.beginPath();
    ctx.ellipse(0, size * 0.18, size * 0.36, size * 0.3, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ff7a3c';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.5);
    ctx.quadraticCurveTo(size * 0.22, -size * 0.1, 0, size * 0.12);
    ctx.quadraticCurveTo(-size * 0.22, -size * 0.1, 0, -size * 0.5);
    ctx.fill();
    ctx.fillStyle = '#ffd98a';
    ctx.beginPath();
    ctx.moveTo(0, -size * 0.28);
    ctx.quadraticCurveTo(size * 0.12, -size * 0.02, 0, size * 0.08);
    ctx.quadraticCurveTo(-size * 0.12, -size * 0.02, 0, -size * 0.28);
    ctx.fill();
  }
  ctx.restore();
}
