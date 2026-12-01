// The interface over the forest: bars for the body, a dial for the day, the
// pack, the craft list, and the screens that open and close the game. All of
// it is drawn on the same canvas, so a screenshot always shows the whole
// game — numbers, inventory and objective together.

import { MAX_HEALTH, MAX_HUNGER, MAX_STAMINA, RECIPES, WIN_DAY } from './config.js';
import { recipeById } from './crafting.js';
import { isWarm } from './survival.js';

const FONT = 'ui-monospace, Menlo, Consolas, monospace';

function bar(ctx, x, y, w, h, frac, fill, label, value) {
  ctx.fillStyle = 'rgba(10,10,14,0.72)';
  ctx.fillRect(x - 2, y - 2, w + 4, h + 4);
  ctx.fillStyle = '#2a2a2e';
  ctx.fillRect(x, y, w, h);
  ctx.fillStyle = fill;
  ctx.fillRect(x, y, w * Math.max(0, Math.min(1, frac)), h);
  ctx.fillStyle = '#fff';
  ctx.font = `bold 11px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  ctx.fillText(`${label} ${value}`, x + 6, y + h / 2 + 0.5);
}

export function drawHud(game, ctx, w, h) {
  const player = game.player;
  ctx.textBaseline = 'alphabetic';

  // --- Body bars, top left.
  bar(ctx, 14, 14, 210, 16, player.health / MAX_HEALTH, '#c0392b', '♥', `${Math.ceil(player.health)}`);
  bar(ctx, 14, 36, 210, 16, player.hunger / MAX_HUNGER, '#e67e22', '🍖', `${Math.ceil(player.hunger)}`);
  bar(ctx, 14, 58, 210, 16, player.stamina / MAX_STAMINA, '#27ae60', '⚡', `${Math.ceil(player.stamina)}`);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.font = `11px ${FONT}`;
  ctx.textAlign = 'left';
  const status = [];
  if (player.torchTime > 0) status.push(`Torch ${Math.ceil(player.torchTime)}s`);
  if (player.hasAxe) status.push('Axe ✓');
  if (game.isNight && !isWarm(game)) status.push('COLD — find light!');
  if (game.rain > 0) status.push('Rain');
  if (status.length > 0) ctx.fillText(status.join('  ·  '), 14, 90);

  // --- Day dial, top centre.
  const cx = w / 2;
  ctx.fillStyle = 'rgba(10,10,14,0.72)';
  ctx.fillRect(cx - 150, 10, 300, 40);
  ctx.strokeStyle = '#8a8a92';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(cx, 44, 16, Math.PI, 0);
  ctx.stroke();
  const dial = game.dayTime / 150;
  const angle = Math.PI + dial * Math.PI;
  const dotX = cx + Math.cos(angle) * 16;
  const dotY = 44 + Math.sin(angle) * 16;
  ctx.fillStyle = game.isNight ? '#dfe6ff' : '#ffd27d';
  ctx.beginPath();
  ctx.arc(dotX, dotY, 5, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#fff';
  ctx.font = `bold 13px ${FONT}`;
  ctx.textAlign = 'center';
  ctx.fillText(`DAY ${game.day} / ${WIN_DAY} — ${game.isNight ? 'NIGHT' : 'DAY'}`, cx, 24);
  ctx.font = `11px ${FONT}`;
  ctx.fillStyle = '#ffd27d';
  const phase = game.isNight
    ? `Night ${game.day} — wolves hunt`
    : `Day ${game.day} — gather before dark`;
  ctx.fillText(phase, cx, 66);

  // --- Objective, top right.
  ctx.textAlign = 'right';
  ctx.font = `bold 12px ${FONT}`;
  ctx.fillStyle = '#ffe9a8';
  const objective = game.world.state.pyre && game.world.state.pyre.lit
    ? '🔥 Pyre lit — survive to dawn!'
    : game.day >= WIN_DAY
      ? 'Survive the last night!'
      : `Survive to dawn of day ${WIN_DAY}`;
  ctx.fillText(objective, w - 14, 24);
  ctx.font = `11px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  const hints = [];
  if (game.world.state.fires.length === 0) hints.push('Build a campfire (1)');
  if (!player.hasAxe) hints.push('Craft an axe (3)');
  if (game.world.state.pyre === null) hints.push('Signal pyre: 12 wood + 6 stone (7)');
  ctx.fillText(hints.join('  ·  ') || 'You are ready — hold the night', w - 14, 42);

  // --- Inventory, bottom left.
  const inv = player.inv;
  const items = [
    ['🪵', 'wood', inv.wood], ['🪨', 'stone', inv.stone], ['🫐', 'berry', inv.berry],
    ['🍄', 'mushroom', inv.mushroom], ['🍖', 'cooked', inv.cooked], ['🥩', 'meat', inv.meat],
  ];
  ctx.textAlign = 'left';
  items.forEach(([icon, , count], i) => {
    const x = 14 + i * 52;
    const y = h - 52;
    ctx.fillStyle = 'rgba(10,10,14,0.72)';
    ctx.fillRect(x, y, 46, 40);
    ctx.strokeStyle = 'rgba(255,255,255,0.25)';
    ctx.strokeRect(x + 0.5, y + 0.5, 46, 40);
    ctx.font = '18px sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText(icon, x + 23, y + 22);
    ctx.fillStyle = '#fff';
    ctx.font = `bold 12px ${FONT}`;
    ctx.fillText(String(count), x + 23, y + 36);
  });
  ctx.textAlign = 'left';
  ctx.font = `11px ${FONT}`;
  ctx.fillStyle = 'rgba(255,255,255,0.8)';
  ctx.fillText('Q eat best food · F feed fire / light pyre · E gather · Space swing', 14, h - 60);

  // --- Craft list, bottom right.
  const craftX = w - 14 - 300;
  const craftY = h - 14 - RECIPES.length * 24 - 22;
  ctx.fillStyle = 'rgba(10,10,14,0.72)';
  ctx.fillRect(craftX - 6, craftY - 6, 312, RECIPES.length * 24 + 28);
  ctx.fillStyle = '#ffe9a8';
  ctx.font = `bold 12px ${FONT}`;
  ctx.textAlign = 'left';
  ctx.fillText('CRAFT  (keys 1–7)', craftX, craftY + 12);
  RECIPES.forEach((recipe, i) => {
    const y = craftY + 26 + i * 24;
    const missing = Object.entries(recipe.cost).filter(([key, amount]) => (inv[key] ?? 0) < amount);
    const affordable = missing.length === 0;
    ctx.fillStyle = affordable ? '#fff' : 'rgba(255,255,255,0.45)';
    ctx.font = `12px ${FONT}`;
    const cost = Object.entries(recipe.cost).map(([key, amount]) => `${amount} ${key}`).join(' + ');
    ctx.fillText(`${i + 1} ${recipe.name} — ${cost}`, craftX, y);
  });

  // --- Toasts, under the day dial (never over the craft panel).
  ctx.textAlign = 'center';
  game.toasts.forEach((toast, i) => {
    const alpha = Math.min(1, toast.life / 1.2);
    ctx.fillStyle = `rgba(10,10,14,${0.72 * alpha})`;
    const tw = ctx.measureText(toast.text).width + 20;
    const ty = 130 + i * 26;
    ctx.fillRect(w / 2 - tw / 2, ty - 15, tw, 22);
    ctx.fillStyle = `rgba(255,233,168,${alpha})`;
    ctx.font = `12px ${FONT}`;
    ctx.fillText(toast.text, w / 2, ty);
  });

  // --- Danger banner.
  if (game.warnText) {
    ctx.fillStyle = 'rgba(160,20,10,0.85)';
    const tw = ctx.measureText(game.warnText).width + 24;
    ctx.fillRect(w / 2 - tw / 2, 76, tw, 26);
    ctx.fillStyle = '#fff';
    ctx.font = `bold 13px ${FONT}`;
    ctx.textAlign = 'center';
    ctx.fillText(game.warnText, w / 2, 94);
  }
}

function panel(ctx, w, h, title, lines, foot) {
  ctx.fillStyle = 'rgba(8,8,12,0.78)';
  ctx.fillRect(0, 0, w, h);
  const pw = Math.min(560, w - 40);
  const ph = Math.min(430, h - 60);
  const px = (w - pw) / 2;
  const py = (h - ph) / 2;
  ctx.fillStyle = '#141a12';
  ctx.fillRect(px, py, pw, ph);
  ctx.strokeStyle = '#c97b2d';
  ctx.lineWidth = 3;
  ctx.strokeRect(px + 1.5, py + 1.5, pw - 3, ph - 3);
  ctx.textAlign = 'center';
  ctx.fillStyle = '#ffd27d';
  ctx.font = `bold 34px ${FONT}`;
  ctx.fillText(title, w / 2, py + 56);
  ctx.fillStyle = '#fff';
  ctx.font = `14px ${FONT}`;
  let y = py + 96;
  for (const line of lines) {
    ctx.fillText(line, w / 2, y);
    y += 26;
  }
  if (foot) {
    ctx.fillStyle = '#ffe9a8';
    ctx.font = `bold 15px ${FONT}`;
    ctx.fillText(foot, w / 2, py + ph - 28);
  }
}

export function drawTitle(game, ctx, w, h) {
  const best = game.bestDay > 1 ? `Best run: survived to day ${game.bestDay}` : 'A forest that does not forgive the unprepared';
  panel(ctx, w, h, 'CINDERWOOD', [
    'You wake at the edge of an emberwood, with nothing.',
    'Gather wood, stone and food. Craft fire, shelter, an axe.',
    'Wolves hunt every night. The cold bites away from light.',
    '',
    'Survive to the dawn of day 6 — or light the signal pyre',
    'and hold until rescue comes.',
    '',
    'WASD / arrows — move · Shift — sprint · E — gather',
    'Space — swing · Q — eat · F — feed fire · 1–7 — craft',
    '',
    best,
  ], 'Press SPACE or click to begin');
}

export function drawPaused(game, ctx, w, h) {
  panel(ctx, w, h, 'PAUSED', [
    `Day ${game.day} · ${game.isNight ? 'night' : 'daytime'}`,
    `Health ${Math.ceil(game.player.health)} · Hunger ${Math.ceil(game.player.hunger)}`,
    `Gathered ${game.stats.gathered} · Crafted ${game.stats.crafted} · Wolves slain ${game.stats.slain}`,
  ], 'Esc / P to resume');
}

export function drawGameOver(game, ctx, w, h) {
  const reason = game.endReason || 'the forest';
  panel(ctx, w, h, 'THE FOREST KEEPS YOU', [
    `You fell to ${reason} on day ${game.day}.`,
    '',
    `Days survived: ${game.day - 1} · Gathered: ${game.stats.gathered}`,
    `Crafted: ${game.stats.crafted} · Wolves slain: ${game.stats.slain}`,
  ], 'Press SPACE to try again');
}

export function drawWin(game, ctx, w, h) {
  const reason = game.endReason || 'five nights';
  panel(ctx, w, h, 'YOU SURVIVED', [
    `Five nights in the emberwood — and you are still here.`,
    `Rescued after ${reason}.`,
    '',
    `Days: ${game.day} · Gathered: ${game.stats.gathered}`,
    `Crafted: ${game.stats.crafted} · Wolves slain: ${game.stats.slain}`,
  ], 'Press SPACE to play again');
}

export function craftRecipeName(id) {
  const recipe = recipeById(id);
  return recipe ? recipe.name : id;
}
