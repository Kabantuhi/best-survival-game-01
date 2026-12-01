// Sparks, embers, leaves and the small words that float up when something
// is gathered. Particles are pure decoration: they never change the game.

export function createParticles() {
  return { list: [], texts: [], rain: [], fireflies: [] };
}

export function addParticles(game, x, y, color, count) {
  for (let i = 0; i < count; i += 1) {
    const angle = game.random() * Math.PI * 2;
    const speed = 30 + game.random() * 70;
    game.particles.list.push({
      x, y,
      vx: Math.cos(angle) * speed, vy: Math.sin(angle) * speed - 20,
      life: 0.4 + game.random() * 0.4, maxLife: 0.8,
      color, size: 2 + game.random() * 3,
    });
  }
}

export function addFloatText(game, x, y, text, color) {
  game.particles.texts.push({ x, y, text, color, life: 1.1, maxLife: 1.1 });
}

export function updateParticles(game, dt) {
  const parts = game.particles;
  for (const p of parts.list) {
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 60 * dt;
    p.life -= dt;
  }
  parts.list = parts.list.filter((p) => p.life > 0);
  for (const t of parts.texts) {
    t.y -= 28 * dt;
    t.life -= dt;
  }
  parts.texts = parts.texts.filter((t) => t.life > 0);

  // Rain streaks fall across the camera's view.
  if (game.rain > 0) {
    const view = game.camera;
    for (let i = 0; i < 3; i += 1) {
      parts.rain.push({
        x: view.x + game.random() * view.w,
        y: view.y - 10,
        speed: 520 + game.random() * 160,
      });
    }
  }
  for (const drop of parts.rain) drop.y += drop.speed * dt;
  parts.rain = parts.rain.filter((drop) => drop.y < game.camera.y + game.camera.h + 10);

  // Fireflies drift at night, a few at a time.
  if (game.isNight && parts.fireflies.length < 24) {
    parts.fireflies.push({
      x: game.camera.x + game.random() * game.camera.w,
      y: game.camera.y + game.random() * game.camera.h,
      phase: game.random() * Math.PI * 2,
      speed: 12 + game.random() * 18,
    });
  }
  if (!game.isNight) parts.fireflies = [];
  for (const fly of parts.fireflies) {
    fly.phase += dt * 1.4;
    fly.x += Math.cos(fly.phase) * fly.speed * dt;
    fly.y += Math.sin(fly.phase * 1.3) * fly.speed * dt;
  }
}
