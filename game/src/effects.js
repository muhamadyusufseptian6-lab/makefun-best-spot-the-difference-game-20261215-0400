// effects.js — juice: ring bursts on a find, miss ripples, clear confetti.
// Particles live in canvas space and are stepped by the main loop.

export function newEffects() { return { particles: [], rings: [] }; }

export function ringBurst(fx, x, y, now) {
  fx.rings.push({ x, y, born: now });
  for (let i = 0; i < 26; i++) {
    const a = (i / 26) * Math.PI * 2, sp = 90 + (i % 5) * 34;
    fx.particles.push({
      x, y, vx: Math.cos(a) * sp, vy: Math.sin(a) * sp - 40,
      born: now, life: 620, col: ["#ffd166", "#06d6a0", "#ffffff", "#ef476f"][i % 4], r: 2.6 + (i % 3),
    });
  }
}

export function missRipple(fx, x, y, now) {
  fx.rings.push({ x, y, born: now, miss: true });
}

export function confettiRain(fx, w, now) {
  for (let i = 0; i < 160; i++) {
    fx.particles.push({
      x: Math.random() * w, y: -20 - Math.random() * 240,
      vx: (Math.random() - 0.5) * 60, vy: 120 + Math.random() * 150,
      born: now, life: 3200, col: ["#ffd166", "#06d6a0", "#ef476f", "#4cc9f0", "#f77f00"][i % 5],
      r: 3 + Math.random() * 3.4, confetti: true,
    });
  }
}

export function drawEffects(ctx, fx, now, dt) {
  fx.rings = fx.rings.filter((r) => now - r.born < 560);
  for (const r of fx.rings) {
    const u = (now - r.born) / 560;
    ctx.strokeStyle = r.miss ? `rgba(239,71,111,${1 - u})` : `rgba(255,209,102,${1 - u})`;
    ctx.lineWidth = 5 - u * 3.4;
    ctx.beginPath(); ctx.arc(r.x, r.y, 14 + u * 58, 0, 7); ctx.stroke();
    ctx.strokeStyle = r.miss ? `rgba(239,71,111,${(1 - u) * 0.6})` : `rgba(6,214,160,${(1 - u) * 0.7})`;
    ctx.beginPath(); ctx.arc(r.x, r.y, 8 + u * 38, 0, 7); ctx.stroke();
  }
  fx.particles = fx.particles.filter((p) => now - p.born < p.life);
  for (const p of fx.particles) {
    p.x += p.vx * dt; p.y += p.vy * dt;
    if (!p.confetti) p.vy += 260 * dt;
    const u = 1 - (now - p.born) / p.life;
    ctx.globalAlpha = Math.max(0, u);
    ctx.fillStyle = p.col;
    ctx.beginPath(); ctx.arc(p.x, p.y, p.r, 0, 7); ctx.fill();
  }
  ctx.globalAlpha = 1;
}
