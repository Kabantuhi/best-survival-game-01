// Everything the eye sees: the forest, the pond, the things you built, the
// wolves, the survivor, and the dark itself. Light is painted last: a dark
// sheet with holes cut where fires, torches and the moon let you see.

import { TILE, WORLD_H, WORLD_W } from './config.js';
import { tileShade } from './world.js';
import { darkness } from './daynight.js';

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  const light = document.createElement('canvas');
  const lightCtx = light.getContext('2d');

  function resize(w, h) {
    canvas.width = w;
    canvas.height = h;
    light.width = w;
    light.height = h;
  }

  function drawGround(game, cam) {
    const dark = darkness(game);
    const dayTint = game.isNight ? 0.55 : 1;
    const col0 = Math.max(0, Math.floor(cam.x / TILE) - 1);
    const row0 = Math.max(0, Math.floor(cam.y / TILE) - 1);
    const col1 = Math.min(WORLD_W - 1, Math.ceil((cam.x + cam.w) / TILE) + 1);
    const row1 = Math.min(WORLD_H - 1, Math.ceil((cam.y + cam.h) / TILE) + 1);
    for (let row = row0; row <= row1; row += 1) {
      for (let col = col0; col <= col1; col += 1) {
        const shade = tileShade(col, row);
        const g = Math.floor(124 * shade * dayTint);
        const r = Math.floor(74 * shade * dayTint);
        const b = Math.floor(58 * shade * dayTint);
        ctx.fillStyle = `rgb(${r},${g},${b})`;
        ctx.fillRect(col * TILE, row * TILE, TILE, TILE);
      }
    }
    // The pond: still water that catches the sky.
    const pond = game.world.state.pond;
    const grad = ctx.createRadialGradient(pond.x, pond.y, 10, pond.x, pond.y, pond.radius);
    grad.addColorStop(0, game.isNight ? '#1d3a52' : '#3f7d9e');
    grad.addColorStop(1, game.isNight ? '#12283a' : '#2c5f7c');
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.arc(pond.x, pond.y, pond.radius, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = 'rgba(220,240,250,0.35)';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.arc(pond.x, pond.y, pond.radius - 6, 0.4 + game.time * 0.12, 2.2 + game.time * 0.12);
    ctx.stroke();
  }

  function drawNode(game, node) {
    if (!node.alive) return;
    const sway = Math.sin(game.time * 0.8 + node.sway) * 1.5;
    if (node.kind === 'tree') {
      ctx.fillStyle = '#5a3d24';
      ctx.fillRect(node.x - 4, node.y - 6, 8, 22);
      ctx.fillStyle = node.shade > 1 ? '#2f6b2f' : '#276127';
      ctx.beginPath();
      ctx.moveTo(node.x + sway, node.y - 46);
      ctx.lineTo(node.x - 17, node.y - 8);
      ctx.lineTo(node.x + 17, node.y - 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#35853a';
      ctx.beginPath();
      ctx.moveTo(node.x + sway, node.y - 34);
      ctx.lineTo(node.x - 12, node.y - 2);
      ctx.lineTo(node.x + 12, node.y - 2);
      ctx.closePath();
      ctx.fill();
      if (node.hits < node.maxHits) {
        ctx.fillStyle = '#2b2b2b';
        ctx.fillRect(node.x - 12, node.y - 52, 24, 4);
        ctx.fillStyle = '#ffd27d';
        ctx.fillRect(node.x - 12, node.y - 52, 24 * (node.hits / node.maxHits), 4);
      }
    } else if (node.kind === 'rock') {
      ctx.fillStyle = '#6f7680';
      ctx.beginPath();
      ctx.moveTo(node.x - 16 * node.size, node.y + 8);
      ctx.lineTo(node.x - 10 * node.size, node.y - 12 * node.size);
      ctx.lineTo(node.x + 8 * node.size, node.y - 14 * node.size);
      ctx.lineTo(node.x + 17 * node.size, node.y + 8);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#8b929c';
      ctx.beginPath();
      ctx.moveTo(node.x - 8 * node.size, node.y - 8 * node.size);
      ctx.lineTo(node.x + 2 * node.size, node.y - 12 * node.size);
      ctx.lineTo(node.x + 8 * node.size, node.y - 2);
      ctx.closePath();
      ctx.fill();
    } else if (node.kind === 'bush') {
      ctx.fillStyle = '#2e7d32';
      ctx.beginPath();
      ctx.arc(node.x - 8, node.y - 4, 9, 0, Math.PI * 2);
      ctx.arc(node.x + 8, node.y - 4, 9, 0, Math.PI * 2);
      ctx.arc(node.x, node.y - 10, 10, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#e0483e';
      for (let i = 0; i < node.berries; i += 1) {
        ctx.beginPath();
        ctx.arc(node.x - 8 + i * 8, node.y - 6, 2.5, 0, Math.PI * 2);
        ctx.fill();
      }
    } else if (node.kind === 'mushroom') {
      ctx.fillStyle = '#e8dcc8';
      ctx.fillRect(node.x - 2, node.y - 6, 4, 8);
      ctx.fillStyle = '#c0392b';
      ctx.beginPath();
      ctx.arc(node.x, node.y - 6, 7, Math.PI, 0);
      ctx.fill();
      ctx.fillStyle = '#f5e6c8';
      ctx.fillRect(node.x - 4, node.y - 9, 2, 2);
      ctx.fillRect(node.x + 2, node.y - 10, 2, 2);
    }
  }

  function drawStructures(game) {
    for (const fire of game.world.state.fires) {
      ctx.fillStyle = '#7d838c';
      for (let i = 0; i < 7; i += 1) {
        const a = (i / 7) * Math.PI * 2;
        ctx.beginPath();
        ctx.arc(fire.x + Math.cos(a) * 20, fire.y + Math.sin(a) * 14, 4, 0, Math.PI * 2);
        ctx.fill();
      }
      if (fire.fuel > 0) {
        const flick = Math.sin(game.time * 11 + fire.x) * 3 + Math.sin(game.time * 23) * 2;
        ctx.fillStyle = '#ff7b24';
        ctx.beginPath();
        ctx.moveTo(fire.x - 9, fire.y + 6);
        ctx.quadraticCurveTo(fire.x - 12, fire.y - 16 + flick, fire.x, fire.y - 26 + flick);
        ctx.quadraticCurveTo(fire.x + 12, fire.y - 16 + flick, fire.x + 9, fire.y + 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#ffd27d';
        ctx.beginPath();
        ctx.moveTo(fire.x - 5, fire.y + 6);
        ctx.quadraticCurveTo(fire.x - 6, fire.y - 8 + flick, fire.x, fire.y - 15 + flick);
        ctx.quadraticCurveTo(fire.x + 6, fire.y - 8 + flick, fire.x + 5, fire.y + 6);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = '#5a3d24';
        ctx.fillRect(fire.x - 14, fire.y + 4, 28, 4);
      } else {
        ctx.fillStyle = '#3a3a3a';
        ctx.beginPath();
        ctx.arc(fire.x, fire.y, 6, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    for (const shelter of game.world.state.shelters) {
      ctx.fillStyle = '#8a5a30';
      ctx.beginPath();
      ctx.moveTo(shelter.x - 26, shelter.y + 12);
      ctx.lineTo(shelter.x, shelter.y - 26);
      ctx.lineTo(shelter.x + 26, shelter.y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#6b4423';
      ctx.beginPath();
      ctx.moveTo(shelter.x - 18, shelter.y + 12);
      ctx.lineTo(shelter.x, shelter.y - 16);
      ctx.lineTo(shelter.x + 18, shelter.y + 12);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = '#1a1210';
      ctx.fillRect(shelter.x - 8, shelter.y - 2, 16, 14);
    }
    const pyre = game.world.state.pyre;
    if (pyre) {
      ctx.fillStyle = '#6b4423';
      for (let i = -2; i <= 2; i += 1) {
        ctx.fillRect(pyre.x - 18, pyre.y - 6 + i * 7, 36, 5);
      }
      if (pyre.lit) {
        const flick = Math.sin(game.time * 13) * 4;
        ctx.fillStyle = '#ff9b2f';
        ctx.beginPath();
        ctx.moveTo(pyre.x - 12, pyre.y - 8);
        ctx.quadraticCurveTo(pyre.x - 16, pyre.y - 44 + flick, pyre.x, pyre.y - 58 + flick);
        ctx.quadraticCurveTo(pyre.x + 16, pyre.y - 44 + flick, pyre.x + 12, pyre.y - 8);
        ctx.closePath();
        ctx.fill();
        ctx.fillStyle = 'rgba(200,200,200,0.5)';
        ctx.beginPath();
        ctx.arc(pyre.x + Math.sin(game.time * 0.9) * 8, pyre.y - 80, 10 + Math.sin(game.time * 2) * 3, 0, Math.PI * 2);
        ctx.fill();
      }
    }
  }

  function drawWolves(game) {
    for (const wolf of game.wolves) {
      if (wolf.hp <= 0) continue;
      const flash = wolf.flash > 0;
      ctx.fillStyle = flash ? '#ffffff' : '#5d6470';
      ctx.beginPath();
      ctx.ellipse(wolf.x, wolf.y, 16, 9, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(wolf.x + 13, wolf.y - 5, 7, 0, Math.PI * 2);
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(wolf.x + 8, wolf.y - 11);
      ctx.lineTo(wolf.x + 11, wolf.y - 18);
      ctx.lineTo(wolf.x + 14, wolf.y - 10);
      ctx.closePath();
      ctx.fill();
      ctx.beginPath();
      ctx.moveTo(wolf.x - 14, wolf.y - 2);
      ctx.lineTo(wolf.x - 24, wolf.y - 8);
      ctx.lineTo(wolf.x - 22, wolf.y + 2);
      ctx.closePath();
      ctx.fill();
      ctx.fillStyle = game.isNight ? '#ff5a4d' : '#2b2b2b';
      ctx.beginPath();
      ctx.arc(wolf.x + 15, wolf.y - 6, 1.8, 0, Math.PI * 2);
      ctx.fill();
      if (wolf.hp < wolf.maxHp) {
        ctx.fillStyle = '#2b2b2b';
        ctx.fillRect(wolf.x - 14, wolf.y - 26, 28, 4);
        ctx.fillStyle = '#e0483e';
        ctx.fillRect(wolf.x - 14, wolf.y - 26, 28 * (wolf.hp / wolf.maxHp), 4);
      }
    }
  }

  function drawPlayer(game) {
    const p = game.player;
    const bob = p.moving ? Math.sin(game.time * 12) * 2 : 0;
    ctx.save();
    ctx.translate(p.x, p.y + bob * 0.3);
    // Shadow.
    ctx.fillStyle = 'rgba(0,0,0,0.3)';
    ctx.beginPath();
    ctx.ellipse(0, 12, 12, 4, 0, 0, Math.PI * 2);
    ctx.fill();
    // Cloak.
    ctx.fillStyle = '#c97b2d';
    ctx.beginPath();
    ctx.moveTo(0, -16);
    ctx.lineTo(-11, 10);
    ctx.lineTo(11, 10);
    ctx.closePath();
    ctx.fill();
    // Hood.
    ctx.fillStyle = '#a86422';
    ctx.beginPath();
    ctx.arc(0, -10, 8, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#ffd9a0';
    ctx.beginPath();
    ctx.arc(Math.cos(p.facing) * 3, -10 + Math.sin(p.facing) * 3, 4.5, 0, Math.PI * 2);
    ctx.fill();
    // Axe in hand when carried.
    if (p.hasAxe) {
      const ax = Math.cos(p.facing) * 14;
      const ay = Math.sin(p.facing) * 14;
      ctx.strokeStyle = '#6b4423';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(ax * 0.4, ay * 0.4);
      ctx.lineTo(ax, ay);
      ctx.stroke();
      ctx.fillStyle = '#b9c0c8';
      ctx.beginPath();
      ctx.arc(ax, ay, 5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Torch flame when lit.
    if (p.torchTime > 0) {
      const tx = Math.cos(p.facing + 0.6) * 16;
      const ty = Math.sin(p.facing + 0.6) * 16 - 8;
      ctx.fillStyle = '#ff9b2f';
      ctx.beginPath();
      ctx.arc(tx, ty + Math.sin(game.time * 14) * 2, 5, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#ffd27d';
      ctx.beginPath();
      ctx.arc(tx, ty, 2.5, 0, Math.PI * 2);
      ctx.fill();
    }
    // Swing arc.
    if (p.swing > 0) {
      ctx.strokeStyle = 'rgba(255,255,255,0.7)';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.arc(0, 0, 34, p.swingArc - 0.9, p.swingArc + 0.9);
      ctx.stroke();
    }
    ctx.restore();
  }

  function drawParticles(game) {
    for (const p of game.particles.list) {
      ctx.globalAlpha = Math.max(0, p.life / p.maxLife);
      ctx.fillStyle = p.color;
      ctx.fillRect(p.x - p.size / 2, p.y - p.size / 2, p.size, p.size);
    }
    ctx.globalAlpha = 1;
    ctx.font = 'bold 13px ui-monospace, monospace';
    ctx.textAlign = 'center';
    for (const t of game.particles.texts) {
      ctx.globalAlpha = Math.max(0, t.life / t.maxLife);
      ctx.fillStyle = t.color;
      ctx.fillText(t.text, t.x, t.y);
    }
    ctx.globalAlpha = 1;
  }

  function drawLighting(game, cam) {
    const dark = darkness(game);
    if (dark <= 0.01) return;
    lightCtx.clearRect(0, 0, light.width, light.height);
    lightCtx.fillStyle = `rgba(6, 10, 34, ${dark})`;
    lightCtx.fillRect(0, 0, light.width, light.height);
    lightCtx.globalCompositeOperation = 'destination-out';
    const cut = (wx, wy, radius, strength) => {
      const sx = wx - cam.x;
      const sy = wy - cam.y;
      if (sx < -radius || sy < -radius || sx > cam.w + radius || sy > cam.h + radius) return;
      const grad = lightCtx.createRadialGradient(sx, sy, 10, sx, sy, radius);
      grad.addColorStop(0, `rgba(0,0,0,${strength})`);
      grad.addColorStop(1, 'rgba(0,0,0,0)');
      lightCtx.fillStyle = grad;
      lightCtx.beginPath();
      lightCtx.arc(sx, sy, radius, 0, Math.PI * 2);
      lightCtx.fill();
    };
    // Moonlight: a wide soft pool around the player.
    cut(game.player.x, game.player.y, 260, 0.35);
    if (game.player.torchTime > 0) cut(game.player.x, game.player.y, 155, 0.95);
    for (const fire of game.world.state.fires) {
      if (fire.fuel > 0) cut(fire.x, fire.y, 230, 0.95);
    }
    const pyre = game.world.state.pyre;
    if (pyre && pyre.lit) cut(pyre.x, pyre.y, 260, 0.95);
    lightCtx.globalCompositeOperation = 'source-over';
    ctx.drawImage(light, 0, 0);
  }

  function drawWeather(game, cam) {
    if (game.rain > 0) {
      ctx.strokeStyle = `rgba(180,200,230,${0.35 * game.rain})`;
      ctx.lineWidth = 1;
      ctx.beginPath();
      for (const drop of game.particles.rain) {
        ctx.moveTo(drop.x - cam.x, drop.y - cam.y);
        ctx.lineTo(drop.x - cam.x - 4, drop.y - cam.y + 14);
      }
      ctx.stroke();
    }
    if (game.isNight) {
      for (const fly of game.particles.fireflies) {
        const glow = 0.4 + 0.6 * Math.abs(Math.sin(fly.phase * 2));
        ctx.fillStyle = `rgba(190,255,120,${glow})`;
        ctx.beginPath();
        ctx.arc(fly.x - cam.x, fly.y - cam.y, 2, 0, Math.PI * 2);
        ctx.fill();
      }
    }
    if (game.hurtFlash > 0) {
      ctx.fillStyle = `rgba(200,30,20,${game.hurtFlash * 0.5})`;
      ctx.fillRect(0, 0, cam.w, cam.h);
    }
  }

  function draw(game) {
    const cam = game.camera;
    ctx.save();
    ctx.clearRect(0, 0, cam.w, cam.h);
    ctx.translate(-cam.x, -cam.y);
    drawGround(game, cam);
    const drawables = [];
    for (const node of game.world.nodes()) if (node.alive) drawables.push({ y: node.y, fn: () => drawNode(game, node) });
    drawables.push({ y: game.player.y, fn: () => drawPlayer(game) });
    for (const wolf of game.wolves) drawables.push({ y: wolf.y, fn: () => {} });
    drawables.sort((a, b) => a.y - b.y);
    for (const d of drawables) d.fn();
    drawStructures(game);
    drawWolves(game);
    drawParticles(game);
    ctx.restore();
    drawLighting(game, cam);
    drawWeather(game, cam);
  }

  return { draw, resize };
}
