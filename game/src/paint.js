// paint.js — procedural canvas art. Every scene is drawn from shapes, so a
// trick (gone / recoloured / moved / resized / sneaked-in) is exact.
// Backgrounds use a seeded scatter, identical on both panels.

function seeded(seed) {
  let s = seed * 2654435761 >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function paintBackground(ctx, level, index, w, h, t) {
  const g = ctx.createLinearGradient(0, 0, 0, h);
  g.addColorStop(0, level.sky[0]); g.addColorStop(1, level.sky[1]);
  ctx.fillStyle = g; ctx.fillRect(0, 0, w, h);
  const rnd = seeded(index + 7);
  const dark = ["market", "festival", "cove"].includes(level.theme);
  // scatter: stars by night, motes by day
  for (let i = 0; i < 70; i++) {
    const x = rnd() * w, y = rnd() * h * 0.62, r = 0.8 + rnd() * 1.8;
    ctx.fillStyle = dark ? `rgba(255,244,200,${0.35 + rnd() * 0.6})` : `rgba(255,255,255,${0.25 + rnd() * 0.4})`;
    ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill();
  }
  if (level.theme === "glasshouse") { // glass panes
    ctx.strokeStyle = "rgba(255,255,255,.45)"; ctx.lineWidth = 3;
    for (let x = 0; x <= w; x += 70) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x - 60, h * 0.72); ctx.stroke(); }
    ctx.beginPath(); ctx.moveTo(0, h * 0.36); ctx.lineTo(w, h * 0.36); ctx.stroke();
  }
  if (level.theme === "workshop") { // wall planks + shelf
    ctx.strokeStyle = "rgba(0,0,0,.25)"; ctx.lineWidth = 2;
    for (let y = 40; y < h * 0.8; y += 44) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }
    ctx.fillStyle = "#5a3d24"; ctx.fillRect(30, 352, w - 60, 12); ctx.fillRect(30, 238, w - 60, 10);
  }
  if (level.theme === "festival" || level.theme === "market") { // bunting strings
    for (let row = 0; row < 2; row++) {
      const y0 = 118 + row * 64;
      ctx.strokeStyle = "rgba(255,255,255,.5)"; ctx.lineWidth = 2;
      ctx.beginPath(); ctx.moveTo(0, y0);
      ctx.quadraticCurveTo(w / 2, y0 + 46, w, y0); ctx.stroke();
      const cols = ["#ef476f", "#ffd166", "#06d6a0", "#4cc9f0", "#f77f00"];
      for (let i = 0; i < 14; i++) {
        const u = (i + 0.5) / 14, x = u * w, y = y0 + 2 * u * (1 - u) * 46;
        ctx.fillStyle = cols[(i + row * 2) % 5];
        ctx.beginPath(); ctx.moveTo(x - 9, y); ctx.lineTo(x + 9, y); ctx.lineTo(x, y + 20); ctx.fill();
      }
    }
  }
  // ground / sea
  const gy = h * 0.78;
  ctx.fillStyle = level.ground; ctx.fillRect(0, gy, w, h - gy);
  if (["harbor", "cove"].includes(level.theme)) {
    ctx.strokeStyle = "rgba(255,255,255,.55)"; ctx.lineWidth = 2.5;
    for (let i = 0; i < 26; i++) {
      const x = rnd() * w, y = gy + 8 + rnd() * (h - gy - 16), len = 14 + rnd() * 30;
      const drift = Math.sin(t / 900 + i) * 4;
      ctx.beginPath(); ctx.moveTo(x + drift, y); ctx.quadraticCurveTo(x + len / 2 + drift, y - 4, x + len + drift, y); ctx.stroke();
    }
    ctx.fillStyle = "rgba(90,60,35,.9)"; ctx.fillRect(0, gy - 8, w, 10); // dock edge
  } else {
    for (let i = 0; i < 90; i++) { // cobbles / soil flecks
      ctx.fillStyle = `rgba(255,255,255,${0.05 + rnd() * 0.12})`;
      ctx.beginPath(); ctx.ellipse(rnd() * w, gy + rnd() * (h - gy), 6 + rnd() * 12, 3 + rnd() * 4, 0, 0, 7); ctx.fill();
    }
  }
  // distant rooftops silhouette
  if (["harbor", "market", "festival", "cove"].includes(level.theme)) {
    ctx.fillStyle = dark ? "rgba(10,16,34,.55)" : "rgba(90,60,80,.35)";
    let x = -10;
    while (x < w) {
      const bw = 46 + rnd() * 60, bh = 40 + rnd() * 66;
      ctx.fillRect(x, gy - bh, bw, bh);
      ctx.beginPath(); ctx.moveTo(x - 4, gy - bh); ctx.lineTo(x + bw / 2, gy - bh - 22); ctx.lineTo(x + bw + 4, gy - bh); ctx.fill();
      x += bw + 6;
    }
  }
}

const P = {
  sun(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 4; c.lineCap = "round";
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.85, y + Math.sin(a) * s * 0.85);
      c.lineTo(x + Math.cos(a) * s * 1.25, y + Math.sin(a) * s * 1.25); c.stroke();
    }
    disc(c, x, y, s * 0.72, col); disc(c, x, y, s * 0.5, "#fff3b0");
  },
  moon(c, x, y, s, col) {
    c.fillStyle = col; c.beginPath();
    c.arc(x, y, s * 0.8, 0, 7);
    c.arc(x + s * 0.44, y - s * 0.24, s * 0.66, 0, 7, true);
    c.fill("evenodd");
  },
  cloud(c, x, y, s, col) {
    c.fillStyle = col;
    for (const [dx, dy, r] of [[-0.7, 0.15, 0.55], [0, -0.18, 0.8], [0.72, 0.12, 0.6], [0, 0.28, 0.72]]) {
      c.beginPath(); c.arc(x + dx * s, y + dy * s, r * s, 0, 7); c.fill();
    }
  },
  star(c, x, y, s, col) {
    c.fillStyle = col; c.beginPath();
    for (let i = 0; i < 10; i++) {
      const r = i % 2 ? s * 0.45 : s, a = i * Math.PI / 5 - Math.PI / 2;
      c[i ? "lineTo" : "moveTo"](x + Math.cos(a) * r, y + Math.sin(a) * r);
    }
    c.closePath(); c.fill();
  },
  gull(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.arc(x - s * 0.55, y, s * 0.6, Math.PI * 1.15, Math.PI * 1.95); c.stroke();
    c.beginPath(); c.arc(x + s * 0.55, y, s * 0.6, Math.PI * 1.05, Math.PI * 1.85); c.stroke();
  },
  lighthouse(c, x, y, s, col) {
    c.fillStyle = "#f4f1de";
    c.beginPath(); c.moveTo(x - s * 0.42, y + s * 1.7); c.lineTo(x - s * 0.26, y - s * 1.1);
    c.lineTo(x + s * 0.26, y - s * 1.1); c.lineTo(x + s * 0.42, y + s * 1.7); c.fill();
    c.fillStyle = col;
    for (const yy of [-0.55, 0.35, 1.25]) c.fillRect(x - s * 0.36, y + yy * s, s * 0.72, s * 0.42);
    c.fillStyle = "#264653"; c.fillRect(x - s * 0.34, y - s * 1.55, s * 0.68, s * 0.45);
    disc(c, x, y - s * 1.32, s * 0.2, "#ffe66d");
    c.fillStyle = "rgba(255,230,109,.28)";
    c.beginPath(); c.moveTo(x, y - s * 1.32); c.lineTo(x - s * 3.4, y - s * 2.1); c.lineTo(x - s * 3.4, y - s * 0.5); c.fill();
  },
  house(c, x, y, s, col) {
    c.fillStyle = col; c.fillRect(x - s * 0.8, y - s * 0.3, s * 1.6, s * 1.25);
    c.fillStyle = "#8a4b3a";
    c.beginPath(); c.moveTo(x - s * 0.95, y - s * 0.3); c.lineTo(x, y - s * 1.15); c.lineTo(x + s * 0.95, y - s * 0.3); c.fill();
    c.fillStyle = "#ffe66d"; c.fillRect(x - s * 0.55, y + s * 0.05, s * 0.38, s * 0.42);
    c.fillRect(x + s * 0.2, y + s * 0.05, s * 0.38, s * 0.42);
    c.fillStyle = "#5a3d24"; c.fillRect(x - s * 0.16, y + s * 0.42, s * 0.32, s * 0.53);
  },
  tree(c, x, y, s, col) {
    c.fillStyle = "#6b4f35"; c.fillRect(x - s * 0.11, y + s * 0.2, s * 0.22, s * 0.85);
    for (const [dx, dy, r] of [[0, -0.55, 0.72], [-0.55, -0.1, 0.55], [0.55, -0.1, 0.55], [0, 0.05, 0.62]])
      disc(c, x + dx * s, y + dy * s, r * s, col);
    disc(c, x - s * 0.3, y - s * 0.35, s * 0.1, "#ef476f");
    disc(c, x + s * 0.35, y - s * 0.05, s * 0.1, "#ffd166");
    disc(c, x + s * 0.05, y - s * 0.75, s * 0.1, "#ef476f");
  },
  boat(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - s, y); c.lineTo(x + s, y); c.lineTo(x + s * 0.62, y + s * 0.55);
    c.lineTo(x - s * 0.62, y + s * 0.55); c.fill();
    c.strokeStyle = "#5a3d24"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y - s * 1.5); c.stroke();
    c.fillStyle = "#ffffff";
    c.beginPath(); c.moveTo(x + 3, y - s * 1.45); c.lineTo(x + s * 0.78, y - s * 0.12); c.lineTo(x + 3, y - s * 0.12); c.fill();
    c.fillStyle = "#ffe9d6";
    c.beginPath(); c.moveTo(x - 3, y - s * 1.3); c.lineTo(x - s * 0.6, y - s * 0.12); c.lineTo(x - 3, y - s * 0.12); c.fill();
  },
  lamp(c, x, y, s, col) {
    c.strokeStyle = "#2b2d42"; c.lineWidth = 4.5; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y + s * 1.1); c.lineTo(x, y - s * 0.7); c.stroke();
    disc(c, x, y - s * 0.85, s * 0.52, "rgba(255,230,109,.35)");
    disc(c, x, y - s * 0.85, s * 0.3, col === "#ffd166" ? "#ffe66d" : "#ffd166");
    c.fillStyle = "#2b2d42";
    c.beginPath(); c.moveTo(x - s * 0.42, y - s * 1.08); c.lineTo(x, y - s * 1.42); c.lineTo(x + s * 0.42, y - s * 1.08); c.fill();
  },
  crate(c, x, y, s, col) {
    c.fillStyle = col; c.fillRect(x - s * 0.75, y - s * 0.65, s * 1.5, s * 1.3);
    c.strokeStyle = "rgba(60,35,15,.7)"; c.lineWidth = 3;
    c.strokeRect(x - s * 0.75, y - s * 0.65, s * 1.5, s * 1.3);
    c.beginPath(); c.moveTo(x - s * 0.75, y - s * 0.65); c.lineTo(x + s * 0.75, y + s * 0.65);
    c.moveTo(x + s * 0.75, y - s * 0.65); c.lineTo(x - s * 0.75, y + s * 0.65); c.stroke();
  },
  barrel(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, s * 0.62, s * 0.85, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(40,25,10,.8)"; c.lineWidth = 3.4;
    for (const dy of [-0.5, 0, 0.5]) {
      c.beginPath(); c.ellipse(x, y + dy * s, s * 0.62, s * 0.2, 0, 0.15, Math.PI - 0.15); c.stroke();
    }
  },
  buoy(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.7, y + s * 0.6); c.lineTo(x - s * 0.7, y + s * 0.6); c.fill();
    c.fillStyle = "#ffffff"; c.fillRect(x - s * 0.42, y - s * 0.05, s * 0.84, s * 0.3);
    disc(c, x, y - s * 1.05, s * 0.2, "#ffe66d");
  },
  fish(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, s * 0.95, s * 0.5, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x + s * 0.8, y); c.lineTo(x + s * 1.45, y - s * 0.55);
    c.lineTo(x + s * 1.45, y + s * 0.55); c.fill();
    disc(c, x - s * 0.5, y - s * 0.12, s * 0.13, "#123");
    c.strokeStyle = "rgba(255,255,255,.7)"; c.lineWidth = 2.4;
    c.beginPath(); c.arc(x - s * 0.15, y, s * 0.34, -1.1, 1.1); c.stroke();
  },
  cat(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y + s * 0.3, s * 0.72, s * 0.55, 0, 0, 7); c.fill();
    disc(c, x - s * 0.42, y - s * 0.42, s * 0.46, col);
    for (const dx of [-0.72, -0.14]) {
      c.beginPath(); c.moveTo(x + dx * s, y - s * 0.72); c.lineTo(x + (dx + 0.16) * s, y - s * 1.12);
      c.lineTo(x + (dx + 0.34) * s, y - s * 0.66); c.fill();
    }
    c.strokeStyle = col; c.lineWidth = s * 0.22; c.lineCap = "round";
    c.beginPath(); c.moveTo(x + s * 0.65, y + s * 0.55);
    c.quadraticCurveTo(x + s * 1.25, y + s * 0.4, x + s * 1.15, y - s * 0.35); c.stroke();
    disc(c, x - s * 0.55, y - s * 0.45, s * 0.08, "#ffe66d");
    disc(c, x - s * 0.28, y - s * 0.45, s * 0.08, "#ffe66d");
  },
  stall(c, x, y, s, col) {
    c.fillStyle = "#7a5230"; c.fillRect(x - s * 0.95, y, s * 1.9, s * 1.05);
    c.fillStyle = col;
    for (let i = 0; i < 5; i++) {
      c.fillStyle = i % 2 ? "#f4f1de" : col;
      c.beginPath();
      c.moveTo(x - s * 1.05 + i * s * 0.42, y - s * 0.55);
      c.lineTo(x - s * 0.63 + i * s * 0.42, y - s * 0.55);
      c.lineTo(x - s * 0.52 + i * s * 0.42, y + s * 0.02);
      c.lineTo(x - s * 0.95 + i * s * 0.42, y + s * 0.02); c.fill();
    }
    c.strokeStyle = "#5a3d24"; c.lineWidth = 4;
    c.beginPath(); c.moveTo(x - s * 0.9, y); c.lineTo(x - s * 0.9, y - s * 0.6);
    c.moveTo(x + s * 0.9, y); c.lineTo(x + s * 0.9, y - s * 0.6); c.stroke();
    const goods = ["#ef476f", "#ffd166", "#06d6a0", "#f77f00"];
    goods.forEach((gcol, i) => disc(c, x - s * 0.6 + i * s * 0.4, y + s * 0.32, s * 0.17, gcol));
  },
  tent(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - s * 1.05, y + s * 0.95); c.lineTo(x, y - s * 1.15); c.lineTo(x + s * 1.05, y + s * 0.95); c.fill();
    c.fillStyle = "rgba(255,255,255,.85)";
    c.beginPath(); c.moveTo(x - s * 0.36, y + s * 0.95); c.lineTo(x, y - s * 1.15); c.lineTo(x + s * 0.36, y + s * 0.95); c.fill();
    c.fillStyle = "#3a2e4f";
    c.beginPath(); c.moveTo(x - s * 0.24, y + s * 0.95); c.lineTo(x, y + s * 0.18); c.lineTo(x + s * 0.24, y + s * 0.95); c.fill();
    c.strokeStyle = "#5a3d24"; c.lineWidth = 3.4;
    c.beginPath(); c.moveTo(x, y - s * 1.15); c.lineTo(x, y - s * 1.5); c.stroke();
    c.fillStyle = "#ffd166";
    c.beginPath(); c.moveTo(x, y - s * 1.5); c.lineTo(x + s * 0.42, y - s * 1.36); c.lineTo(x, y - s * 1.22); c.fill();
  },
  lantern(c, x, y, s, col) {
    c.strokeStyle = "rgba(255,255,255,.65)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y - s * 1.7); c.lineTo(x, y - s * 0.72); c.stroke();
    disc(c, x, y, s * 0.95, col + "55");
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, s * 0.62, s * 0.78, 0, 0, 7); c.fill();
    c.strokeStyle = "rgba(0,0,0,.3)"; c.lineWidth = 2;
    for (const dx of [-0.34, 0, 0.34]) {
      c.beginPath(); c.ellipse(x + dx * s, y, s * 0.2, s * 0.78, 0, 0, 7); c.stroke();
    }
    c.fillStyle = "#3a2a1c"; c.fillRect(x - s * 0.3, y - s * 0.92, s * 0.6, s * 0.2);
    c.fillRect(x - s * 0.3, y + s * 0.72, s * 0.6, s * 0.2);
  },
  jar(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y + s * 0.18, s * 0.66, s * 0.78, 0, 0, 7); c.fill();
    c.fillRect(x - s * 0.36, y - s * 0.85, s * 0.72, s * 0.3);
    c.fillStyle = "rgba(255,255,255,.5)";
    c.beginPath(); c.ellipse(x - s * 0.24, y, s * 0.15, s * 0.42, 0.25, 0, 7); c.fill();
  },
  bottle(c, x, y, s, col) {
    c.fillStyle = col;
    c.fillRect(x - s * 0.42, y - s * 0.25, s * 0.84, s * 1.1);
    c.beginPath(); c.moveTo(x - s * 0.42, y - s * 0.25); c.lineTo(x - s * 0.16, y - s * 0.85);
    c.lineTo(x + s * 0.16, y - s * 0.85); c.lineTo(x + s * 0.42, y - s * 0.25); c.fill();
    c.fillStyle = "#e9c46a"; c.fillRect(x - s * 0.17, y - s * 1.02, s * 0.34, s * 0.2);
    c.fillStyle = "rgba(255,255,255,.75)"; c.fillRect(x - s * 0.3, y + s * 0.1, s * 0.6, s * 0.42);
  },
  sign(c, x, y, s, col) {
    c.strokeStyle = "#5a3d24"; c.lineWidth = 4.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y + s * 1.05); c.lineTo(x, y - s * 0.5); c.stroke();
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - s * 0.95, y - s * 0.95); c.lineTo(x + s * 0.65, y - s * 0.95);
    c.lineTo(x + s * 1.05, y - s * 0.55); c.lineTo(x + s * 0.65, y - s * 0.15); c.lineTo(x - s * 0.95, y - s * 0.15); c.fill();
    c.strokeStyle = "rgba(255,255,255,.85)"; c.lineWidth = 3;
    c.beginPath(); c.moveTo(x - s * 0.7, y - s * 0.55); c.lineTo(x + s * 0.45, y - s * 0.55); c.stroke();
  },
  flag(c, x, y, s, col) {
    c.strokeStyle = "#e8e3d9"; c.lineWidth = 3.6; c.lineCap = "round";
    c.beginPath(); c.moveTo(x - s * 0.6, y + s * 0.95); c.lineTo(x - s * 0.6, y - s * 0.95); c.stroke();
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x - s * 0.6, y - s * 0.95);
    c.quadraticCurveTo(x + s * 0.25, y - s * 1.2, x + s * 0.95, y - s * 0.72);
    c.quadraticCurveTo(x + s * 0.25, y - s * 0.45, x - s * 0.6, y - s * 0.3); c.fill();
  },
  plant(c, x, y, s, col) {
    c.fillStyle = "#b56545";
    c.beginPath(); c.moveTo(x - s * 0.55, y + s * 0.15); c.lineTo(x + s * 0.55, y + s * 0.15);
    c.lineTo(x + s * 0.4, y + s * 0.95); c.lineTo(x - s * 0.4, y + s * 0.95); c.fill();
    c.strokeStyle = col; c.lineWidth = 4; c.lineCap = "round";
    for (const a of [-0.9, -0.45, 0, 0.45, 0.9]) {
      c.beginPath(); c.moveTo(x, y + s * 0.15);
      c.quadraticCurveTo(x + Math.sin(a) * s * 0.7, y - s * 0.5, x + Math.sin(a) * s * 1.05, y - s * (0.95 - Math.abs(a) * 0.35));
      c.stroke();
      disc(c, x + Math.sin(a) * s * 1.05, y - s * (0.95 - Math.abs(a) * 0.35), s * 0.17, col);
    }
  },
  flower(c, x, y, s, col) {
    c.strokeStyle = "#2d6a4f"; c.lineWidth = 3.4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y + s * 1.1); c.lineTo(x, y + s * 0.15); c.stroke();
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      disc(c, x + Math.cos(a) * s * 0.52, y - s * 0.2 + Math.sin(a) * s * 0.52, s * 0.42, col);
    }
    disc(c, x, y - s * 0.2, s * 0.36, "#ffe66d");
  },
  butterfly(c, x, y, s, col) {
    c.fillStyle = col;
    for (const m of [-1, 1]) {
      c.beginPath(); c.ellipse(x + m * s * 0.58, y - s * 0.3, s * 0.58, s * 0.4, m * 0.6, 0, 7); c.fill();
      c.beginPath(); c.ellipse(x + m * s * 0.48, y + s * 0.34, s * 0.44, s * 0.32, -m * 0.5, 0, 7); c.fill();
    }
    c.fillStyle = "#2b2d42";
    c.beginPath(); c.ellipse(x, y, s * 0.16, s * 0.62, 0, 0, 7); c.fill();
  },
  clock(c, x, y, s, col) {
    disc(c, x, y, s, "#5a3d24"); disc(c, x, y, s * 0.86, col);
    c.strokeStyle = "#2b2d42"; c.lineWidth = 3; c.lineCap = "round";
    for (let i = 0; i < 12; i++) {
      const a = i * Math.PI / 6;
      c.beginPath(); c.moveTo(x + Math.cos(a) * s * 0.68, y + Math.sin(a) * s * 0.68);
      c.lineTo(x + Math.cos(a) * s * 0.8, y + Math.sin(a) * s * 0.8); c.stroke();
    }
    c.lineWidth = 4.6;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x + s * 0.42, y - s * 0.3); c.stroke();
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - s * 0.18, y - s * 0.62); c.stroke();
    disc(c, x, y, s * 0.1, "#c75146");
  },
  gear(c, x, y, s, col) {
    c.fillStyle = col;
    for (let i = 0; i < 8; i++) {
      const a = i * Math.PI / 4;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillRect(-s * 0.17, -s * 1.08, s * 0.34, s * 0.42); c.restore();
    }
    disc(c, x, y, s * 0.82, col);
    disc(c, x, y, s * 0.34, "#3a2a1c");
  },
  key(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = s * 0.3; c.lineCap = "round";
    c.beginPath(); c.arc(x - s * 0.55, y, s * 0.48, 0, 7); c.stroke();
    c.beginPath(); c.moveTo(x - s * 0.1, y); c.lineTo(x + s * 1.05, y); c.stroke();
    c.beginPath(); c.moveTo(x + s * 0.72, y); c.lineTo(x + s * 0.72, y + s * 0.5); c.stroke();
    c.beginPath(); c.moveTo(x + s * 1.05, y); c.lineTo(x + s * 1.05, y + s * 0.62); c.stroke();
  },
  book(c, x, y, s, col) {
    c.fillStyle = col; c.fillRect(x - s * 0.62, y - s * 0.85, s * 1.24, s * 1.7);
    c.fillStyle = "#f4f1de"; c.fillRect(x - s * 0.42, y - s * 0.68, s * 0.88, s * 1.36);
    c.strokeStyle = "rgba(60,60,90,.7)"; c.lineWidth = 2.2;
    for (const dy of [-0.38, -0.08, 0.22]) {
      c.beginPath(); c.moveTo(x - s * 0.3, y + dy * s); c.lineTo(x + s * 0.34, y + dy * s); c.stroke();
    }
  },
  balloon(c, x, y, s, col) {
    c.strokeStyle = "rgba(255,255,255,.8)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y + s * 0.95);
    c.quadraticCurveTo(x + s * 0.3, y + s * 1.5, x - s * 0.1, y + s * 2.05); c.stroke();
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, s * 0.72, s * 0.9, 0, 0, 7); c.fill();
    c.beginPath(); c.moveTo(x - s * 0.14, y + s * 0.88); c.lineTo(x + s * 0.14, y + s * 0.88);
    c.lineTo(x, y + s * 1.08); c.fill();
    c.fillStyle = "rgba(255,255,255,.55)";
    c.beginPath(); c.ellipse(x - s * 0.26, y - s * 0.32, s * 0.16, s * 0.3, 0.4, 0, 7); c.fill();
  },
  kite(c, x, y, s, col) {
    c.strokeStyle = "rgba(255,255,255,.75)"; c.lineWidth = 2;
    c.beginPath(); c.moveTo(x, y + s); c.quadraticCurveTo(x - s * 0.7, y + s * 1.8, x - s * 0.3, y + s * 2.6); c.stroke();
    c.fillStyle = col;
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.72, y); c.lineTo(x, y + s); c.lineTo(x - s * 0.72, y); c.fill();
    c.fillStyle = "rgba(255,255,255,.65)";
    c.beginPath(); c.moveTo(x, y - s); c.lineTo(x + s * 0.72, y); c.lineTo(x, y); c.fill();
  },
  umbrella(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.arc(x, y, s, Math.PI, 0); c.fill();
    c.fillStyle = "rgba(255,255,255,.75)";
    c.beginPath(); c.moveTo(x, y - s); c.arc(x, y, s, -Math.PI / 2, -Math.PI / 6); c.fill();
    c.strokeStyle = "#5a3d24"; c.lineWidth = 4; c.lineCap = "round";
    c.beginPath(); c.moveTo(x, y); c.lineTo(x, y + s * 1.15);
    c.arc(x + s * 0.22, y + s * 1.15, s * 0.22, Math.PI, 0, true); c.stroke();
  },
  wheel(c, x, y, s, col) {
    c.strokeStyle = col; c.lineWidth = s * 0.24;
    c.beginPath(); c.arc(x, y, s * 0.85, 0, 7); c.stroke();
    c.lineWidth = 3.2;
    for (let i = 0; i < 6; i++) {
      const a = i * Math.PI / 3;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + Math.cos(a) * s * 0.85, y + Math.sin(a) * s * 0.85); c.stroke();
    }
    disc(c, x, y, s * 0.2, col);
  },
  shell(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.arc(x, y + s * 0.3, s * 0.85, Math.PI, 0); c.fill();
    c.strokeStyle = "rgba(160,80,110,.8)"; c.lineWidth = 2.4;
    for (const a of [-0.7, -0.35, 0, 0.35, 0.7]) {
      c.beginPath(); c.moveTo(x, y + s * 0.3);
      c.lineTo(x + Math.sin(a) * s * 0.85, y + s * 0.3 - Math.cos(a) * s * 0.85); c.stroke();
    }
  },
  crab(c, x, y, s, col) {
    c.fillStyle = col;
    c.beginPath(); c.ellipse(x, y, s * 0.78, s * 0.52, 0, 0, 7); c.fill();
    for (const m of [-1, 1]) {
      disc(c, x + m * s * 1.02, y - s * 0.42, s * 0.36, col);
      c.strokeStyle = col; c.lineWidth = 3.4; c.lineCap = "round";
      for (let i = 0; i < 3; i++) {
        c.beginPath(); c.moveTo(x + m * s * 0.6, y + s * 0.25);
        c.lineTo(x + m * s * (1.05 + i * 0.14), y + s * (0.55 + i * 0.16)); c.stroke();
      }
    }
    disc(c, x - s * 0.24, y - s * 0.5, s * 0.11, "#123");
    disc(c, x + s * 0.24, y - s * 0.5, s * 0.11, "#123");
  },
};

function disc(c, x, y, r, col) {
  c.fillStyle = col; c.beginPath(); c.arc(x, y, r, 0, 7); c.fill();
}

export function paintObject(ctx, obj) {
  const [kind, x, y, s, col] = obj;
  (P[kind] || P.star)(ctx, x, y, s, col);
}
export const PAINTER_KINDS = Object.keys(P);
