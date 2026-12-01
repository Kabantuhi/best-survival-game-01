// CINDERWOOD — the loop that holds the game together. One requestAnimationFrame
// tick: read input, move the world, draw the world. Screens are states, not
// pages: title, play, paused, won, over. Nothing here touches the network.

import {
  ACTION_CONFIRM, ACTION_CRAFT_1, ACTION_CRAFT_2, ACTION_CRAFT_3,
  ACTION_CRAFT_4, ACTION_CRAFT_5, ACTION_CRAFT_6, ACTION_CRAFT_7,
  ACTION_EAT, ACTION_INTERACT, ACTION_MUTE, ACTION_PAUSE, ACTION_REFUEL,
  createInput,
} from './input.js';
import { createWorld } from './world.js';
import { createPlayer, eatBestFood, gatherNearest, swingAxe, updatePlayer } from './player.js';
import { updateSurvival } from './survival.js';
import { craft, refuelNearest, updateFires } from './crafting.js';
import { updateWolves } from './enemies.js';
import { updateDayNight } from './daynight.js';
import { addFloatText, addParticles, createParticles, updateParticles } from './particles.js';
import { createRenderer } from './render.js';
import { drawGameOver, drawHud, drawPaused, drawTitle, drawWin } from './hud.js';
import { createSfx } from './audio.js';
import { applyShot } from './shots.js';
import { mulberry32 } from './random.js';
import { SEED, WIN_DAY } from './config.js';

const CRAFT_ACTIONS = [
  ACTION_CRAFT_1, ACTION_CRAFT_2, ACTION_CRAFT_3, ACTION_CRAFT_4,
  ACTION_CRAFT_5, ACTION_CRAFT_6, ACTION_CRAFT_7,
];
const CRAFT_IDS = ['campfire', 'shelter', 'axe', 'torch', 'meal', 'roast', 'pyre'];

function bestDayKey() {
  return 'cinderwood-best-day';
}

function loadBestDay() {
  try {
    return Number(window.localStorage.getItem(bestDayKey())) || 1;
  } catch {
    return 1;
  }
}

function saveBestDay(day) {
  try {
    window.localStorage.setItem(bestDayKey(), String(day));
  } catch {
    // Best-day memory is nice, not load-bearing.
  }
}

export function createGame(canvas) {
  const random = mulberry32(SEED);
  const input = createInput(canvas);
  const renderer = createRenderer(canvas);
  const sfx = createSfx();

  const game = {
    random,
    screen: 'title',
    time: 0,
    day: 1,
    dayTime: 0,
    isNight: false,
    rain: 0,
    rainTimer: 40,
    wolves: [],
    toasts: [],
    particles: createParticles(),
    camera: { x: 0, y: 0, w: 960, h: 540 },
    hurtFlash: 0,
    warnText: '',
    lowHungerWarned: false,
    bestDay: loadBestDay(),
    endReason: '',
    stats: { gathered: 0, crafted: 0, slain: 0 },
    sfx,
    world: null,
    player: null,
  };

  function reset() {
    const fresh = mulberry32(SEED + (Date.now() % 100000));
    game.random = fresh;
    game.world = createWorld(fresh);
    const spawn = game.world.state.spawn;
    game.player = createPlayer(spawn.x, spawn.y);
    game.day = 1;
    game.dayTime = 0;
    game.isNight = false;
    game.rain = 0;
    game.rainTimer = 40;
    game.wolves = [];
    game.toasts = [];
    game.particles = createParticles();
    game.hurtFlash = 0;
    game.warnText = '';
    game.lowHungerWarned = false;
    game.endReason = '';
    game.stats = { gathered: 0, crafted: 0, slain: 0 };
    game.screen = 'play';
    game.centerCamera();
    game.addToast('You wake at the pond\'s edge — gather wood and stone before dark');
  }

  game.addToast = (text) => {
    game.toasts.push({ text, life: 4 });
    if (game.toasts.length > 4) game.toasts.shift();
  };
  game.addParticles = (x, y, color, count) => addParticles(game, x, y, color, count);
  game.addFloatText = (x, y, text, color) => addFloatText(game, x, y, text, color);

  game.centerCamera = () => {
    const cam = game.camera;
    cam.x = Math.max(0, Math.min(game.world.width - cam.w, game.player.x - cam.w / 2));
    cam.y = Math.max(0, Math.min(game.world.height - cam.h, game.player.y - cam.h / 2));
  };

  game.endGame = (won, reason) => {
    if (game.screen !== 'play') return;
    game.endReason = reason;
    game.screen = won ? 'win' : 'over';
    if (game.day > game.bestDay) {
      game.bestDay = game.day;
      saveBestDay(game.day);
    }
    if (won) sfx.win();
    else sfx.hurt();
  };

  function updateCamera(dt) {
    const cam = game.camera;
    const targetX = game.player.x - cam.w / 2;
    const targetY = game.player.y - cam.h / 2;
    cam.x += (targetX - cam.x) * Math.min(1, dt * 5);
    cam.y += (targetY - cam.y) * Math.min(1, dt * 5);
    cam.x = Math.max(0, Math.min(game.world.width - cam.w, cam.x));
    cam.y = Math.max(0, Math.min(game.world.height - cam.h, cam.y));
  }

  function handleActions(actions) {
    if (actions & ACTION_MUTE) {
      const muted = sfx.toggleMute();
      game.addToast(muted ? 'Sound off (M to turn back on)' : 'Sound on');
    }
    if (game.screen === 'title' || game.screen === 'win' || game.screen === 'over') {
      if (actions & ACTION_CONFIRM) {
        sfx.unlock();
        reset();
      }
      return;
    }
    if (game.screen === 'paused') {
      if (actions & (ACTION_PAUSE | ACTION_CONFIRM)) game.screen = 'play';
      return;
    }
    // Playing.
    if (actions & ACTION_PAUSE) {
      game.screen = 'paused';
      return;
    }
    if (actions & ACTION_INTERACT) gatherNearest(game);
    if (actions & ACTION_CONFIRM) swingAxe(game);
    if (actions & ACTION_EAT) eatBestFood(game.player, game.addToast);
    if (actions & ACTION_REFUEL) refuelNearest(game);
    CRAFT_ACTIONS.forEach((flag, i) => {
      if (actions & flag) {
        const message = craft(game, CRAFT_IDS[i]);
        if (message) game.addToast(message);
      }
    });
  }

  function update(dt) {
    game.time += dt;
    if (game.hurtFlash > 0) game.hurtFlash -= dt;
    for (const toast of game.toasts) toast.life -= dt;
    game.toasts = game.toasts.filter((toast) => toast.life > 0);
    if (game.screen !== 'play') return;
    updateDayNight(game, dt);
    if (game.screen !== 'play') return; // dawn may have ended the game
    updatePlayer(game, input, dt);
    updateSurvival(game, dt);
    if (game.screen !== 'play') return;
    game.world.regrow(dt);
    updateFires(game, dt);
    updateWolves(game, dt);
    updateParticles(game, dt);
    updateCamera(dt);
  }

  function draw() {
    const ctx = canvas.getContext('2d');
    if (game.screen === 'title') {
      renderer.draw(game);
      drawTitle(game, ctx, game.camera.w, game.camera.h);
      return;
    }
    renderer.draw(game);
    if (game.screen === 'play' || game.screen === 'paused') {
      drawHud(game, ctx, game.camera.w, game.camera.h);
    }
    if (game.screen === 'paused') drawPaused(game, ctx, game.camera.w, game.camera.h);
    if (game.screen === 'over') drawGameOver(game, ctx, game.camera.w, game.camera.h);
    if (game.screen === 'win') drawWin(game, ctx, game.camera.w, game.camera.h);
  }

  function resize() {
    const w = Math.min(window.innerWidth, 1280);
    const h = Math.min(window.innerHeight, 720);
    const scale = Math.min(w / 960, h / 540);
    const vw = Math.round(960 * scale);
    const vh = Math.round(540 * scale);
    canvas.style.width = `${vw}px`;
    canvas.style.height = `${vh}px`;
    renderer.resize(960, 540);
    game.camera.w = 960;
    game.camera.h = 540;
    if (game.world) game.centerCamera();
  }

  function frame(now) {
    const dt = Math.min(0.05, (now - (frame.last || now)) / 1000 || 0);
    frame.last = now;
    handleActions(input.takeActions());
    update(dt);
    draw();
    requestAnimationFrame(frame);
  }

  // Boot: a world exists behind the title screen, so the first frame is alive.
  game.world = createWorld(mulberry32(SEED));
  game.player = createPlayer(game.world.state.spawn.x, game.world.state.spawn.y);
  game.centerCamera();

  const params = new URLSearchParams(window.location.search);
  const shot = params.get('shot');
  if (shot) {
    applyShot(game, shot);
    game.centerCamera();
    // The staged frame is drawn once before the flag goes up.
    resize();
    draw();
    window.__shotReady = true;
  }

  window.addEventListener('resize', resize);
  resize();
  requestAnimationFrame(frame);
  return game;
}

export function winDay() {
  return WIN_DAY;
}

// Boot: the page owns one canvas; the game starts behind its title screen.
const canvas = document.getElementById('game');
if (canvas) createGame(canvas);
