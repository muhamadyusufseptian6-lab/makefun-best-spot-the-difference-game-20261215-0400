// main.js — boot, screens, input. Twin Tides of Port Sable: two near-identical
// harbor pictures, click the tricks. Mirror-Tide: a find rings BOTH panels
// and banks +3s; a miss lets the tide steal 5s. Keyboard: arrows + Enter, H hint.
import { TITLE, PITCH, MECHANISM, VIEW, PANEL, RULES } from "./config.js";
import { LEVELS } from "./scenes.js";
import { paintBackground, paintObject } from "./paint.js";
import { zoneAt } from "./differences.js";
import { newRun, startLevel, remaining, markZone, useHint, tickClock } from "./state.js";
import { newEffects, ringBurst, missRipple, confettiRain, drawEffects } from "./effects.js";
import { wakeAudio, findChime, missBuzz, hintBell, clearFanfare } from "./audio.js";

const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");
const run = newRun();
const fx = newEffects();
let buttons = [];
let lastT = performance.now();

const INK = "#f4f1de", GOLD = "#ffd166", TEAL = "#06d6a0", PINK = "#ef476f", DEEP = "#0b1626";

function fitCanvas() {
  const s = Math.min(innerWidth / VIEW.w, innerHeight / VIEW.h);
  canvas.style.width = `${Math.floor(VIEW.w * s)}px`;
  canvas.style.height = `${Math.floor(VIEW.h * s)}px`;
}
addEventListener("resize", fitCanvas); fitCanvas();

function panelX(i) { return i === 0 ? PANEL.leftX : PANEL.rightX; }
function fmtClock(sec) {
  const m = Math.floor(sec / 60), s = Math.floor(sec % 60);
  return `${m}:${String(s).padStart(2, "0")}`;
}
function text(str, x, y, size, col = INK, align = "left", font = "system-ui, sans-serif", weight = 600) {
  ctx.fillStyle = col; ctx.textAlign = align; ctx.textBaseline = "middle";
  ctx.font = `${weight} ${size}px ${font}`;
  ctx.fillText(str, x, y);
}
function roundRect(x, y, w, h, r, fill, stroke) {
  ctx.beginPath(); ctx.roundRect(x, y, w, h, r);
  if (fill) { ctx.fillStyle = fill; ctx.fill(); }
  if (stroke) { ctx.strokeStyle = stroke; ctx.lineWidth = 2; ctx.stroke(); }
}
function button(id, x, y, w, h, label, col = "#1d3557") {
  roundRect(x, y, w, h, 12, col, "rgba(255,209,102,.65)");
  text(label, x + w / 2, y + h / 2 + 1, 19, INK, "center");
  buttons.push({ id, x, y, w, h });
}

function drawBackdrop(now) {
  const g = ctx.createLinearGradient(0, 0, 0, VIEW.h);
  g.addColorStop(0, "#10233f"); g.addColorStop(0.7, "#0b1626"); g.addColorStop(1, "#081120");
  ctx.fillStyle = g; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  ctx.strokeStyle = "rgba(76,201,240,.16)"; ctx.lineWidth = 2;
  for (let i = 0; i < 5; i++) {
    ctx.beginPath();
    for (let x = 0; x <= VIEW.w; x += 32) {
      const y = 668 + i * 12 + Math.sin(x / 90 + now / 1400 + i) * 4;
      x === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
  }
}

function drawPanel(i, now) {
  const x0 = panelX(i), y0 = PANEL.y;
  const shake = now < run.shakeUntil ? Math.sin(now / 18) * 5 : 0;
  ctx.save();
  roundRect(x0 - 5, y0 - 5, PANEL.w + 10, PANEL.h + 10, 16, "#f4f1de");
  ctx.beginPath(); ctx.roundRect(x0, y0, PANEL.w, PANEL.h, 12); ctx.clip();
  ctx.translate(x0 + shake, y0);
  paintBackground(ctx, run.level, run.levelIndex, PANEL.w, PANEL.h, now);
  const objs = i === 0 ? run.panels.left : run.panels.right;
  for (const o of objs) if (o) paintObject(ctx, o);
  // found markers ring both panels (Mirror-Tide)
  run.panels.zones.forEach((z, zi) => {
    if (!run.found.has(zi)) return;
    const r = Math.min(46, Math.max(27, z.r * 0.92));
    ctx.strokeStyle = GOLD; ctx.lineWidth = 5;
    ctx.beginPath(); ctx.arc(z.x, z.y, r, 0, 7); ctx.stroke();
    ctx.strokeStyle = TEAL; ctx.lineWidth = 2.4;
    ctx.beginPath(); ctx.arc(z.x, z.y, r + 5, 0, 7); ctx.stroke();
    ctx.fillStyle = TEAL;
    ctx.beginPath(); ctx.arc(z.x + r * 0.72, z.y - r * 0.72, 11, 0, 7); ctx.fill();
    text("✓", z.x + r * 0.72, z.y - r * 0.72 + 1, 15, DEEP, "center");
  });
  // lantern hint pulse
  if (run.hintZone >= 0 && now < run.hintUntil && !run.found.has(run.hintZone)) {
    const z = run.panels.zones[run.hintZone];
    const u = ((now % 900) / 900);
    ctx.strokeStyle = `rgba(255,209,102,${1 - u})`; ctx.lineWidth = 4;
    ctx.setLineDash([9, 7]);
    ctx.beginPath(); ctx.arc(z.x, z.y, 26 + u * 54, 0, 7); ctx.stroke();
    ctx.setLineDash([]);
  }
  // keyboard crosshair
  if (run.crosshair.on && run.crosshair.panel === i && run.screen === "play") {
    const { x, y } = run.crosshair;
    ctx.strokeStyle = "#ffffff"; ctx.lineWidth = 2.6;
    ctx.beginPath(); ctx.arc(x, y, 21, 0, 7); ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(x - 30, y); ctx.lineTo(x - 12, y); ctx.moveTo(x + 12, y); ctx.lineTo(x + 30, y);
    ctx.moveTo(x, y - 30); ctx.lineTo(x, y - 12); ctx.moveTo(x, y + 12); ctx.lineTo(x, y + 30);
    ctx.stroke();
    disc(x, y, 3, PINK);
  }
  ctx.restore();
  text(i === 0 ? "THE HARBOR AS IT WAS" : "THE HARBOR AS IT IS", x0 + PANEL.w / 2, y0 - 22, 15, "rgba(244,241,222,.75)", "center");
}
function disc(x, y, r, col) { ctx.fillStyle = col; ctx.beginPath(); ctx.arc(x, y, r, 0, 7); ctx.fill(); }

function drawHud(now) {
  text(TITLE, 26, 30, 27, GOLD, "left", "Georgia, serif", 700);
  text(`${run.level.name} — ${run.level.keeper}`, 26, 60, 17, "rgba(244,241,222,.85)");
  // named deadline clock, centre
  const low = run.clock < 30;
  roundRect(512, 10, 256, 66, 14, low ? "#5c1a2e" : "#132c4d", low ? PINK : "rgba(255,209,102,.6)");
  text(run.level.deadline, 640, 28, 14, "rgba(244,241,222,.8)", "center");
  text(fmtClock(Math.max(0, run.clock)), 640, 56, 34, low ? "#ffb3c6" : INK, "center", "Georgia, serif", 700);
  // score / combo / hints, right
  text(`SCORE ${run.score}`, 1254, 28, 22, INK, "right");
  text(run.combo > 1 ? `COMBO ×${run.combo}  ·  next +${RULES.findScore + run.combo * RULES.comboStep}` : "combo builds with chained finds",
    1254, 56, 15, run.combo > 1 ? TEAL : "rgba(244,241,222,.65)", "right");
  // remaining medallion between the panels
  const cx = 640, cy = PANEL.y + PANEL.h / 2;
  disc(cx, cy, 52, "#132c4d");
  ctx.strokeStyle = GOLD; ctx.lineWidth = 3.4;
  ctx.beginPath(); ctx.arc(cx, cy, 52, 0, 7); ctx.stroke();
  text(String(remaining(run)), cx, cy - 14, 46, GOLD, "center", "Georgia, serif", 700);
  text("TRICKS", cx, cy + 20, 14, INK, "center");
  text("LEFT", cx, cy + 38, 14, INK, "center");
  text("⇋", cx, cy - 92, 30, "rgba(255,209,102,.85)", "center");
  // progress pips + tide bar
  const total = run.panels.zones.length;
  for (let i = 0; i < total; i++) {
    const x = 640 - (total - 1) * 17 + i * 34;
    disc(x, 606, 11, i < run.found.size ? TEAL : "rgba(244,241,222,.22)");
    if (i < run.found.size) text("✓", x, 607, 13, DEEP, "center");
  }
  const frac = Math.max(0, Math.min(1, run.clock / run.level.seconds));
  roundRect(340, 628, 600, 12, 6, "rgba(244,241,222,.14)");
  roundRect(340, 628, 600 * frac, 12, 6, frac < 0.2 ? PINK : "#4cc9f0");
  text("THE TIDE", 330, 634, 13, "rgba(244,241,222,.7)", "right");
  // message + buttons + controls
  if (now < run.messageUntil) text(run.message, 640, 664, 19, GOLD, "center");
  else text(MECHANISM, 640, 664, 16, "rgba(244,241,222,.75)", "center");
  button("hint", 26, 642, 196, 48, `✦ Hint ×${run.hintsLeft}  (H)`);
  button("map", 238, 642, 150, 48, "⚓ Harbors (M)");
  button("restart", 892, 642, 170, 48, "↻ Restart (R)");
  button("title", 1078, 642, 176, 48, "Title (Esc)");
  text("Click either picture · arrows + Enter also mark · a miss costs 5s", 640, 706, 14, "rgba(244,241,222,.55)", "center");
}

function drawPlay(now) {
  drawPanel(0, now); drawPanel(1, now); drawHud(now);
}

function drawTitle(now) {
  // live diorama behind the title: level 1, three tricks already ringed
  if (!run.level) { startLevel(run, 0, now); run.screen = "title"; [0, 2, 4].forEach((i) => run.found.add(i)); }
  drawPanel(0, now); drawPanel(1, now);
  ctx.fillStyle = "rgba(8,17,32,.62)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text("TWIN TIDES", 640, 196, 92, GOLD, "center", "Georgia, serif", 700);
  text("OF PORT SABLE", 640, 268, 44, INK, "center", "Georgia, serif", 700);
  text(PITCH, 640, 330, 24, TEAL, "center");
  text(MECHANISM, 640, 372, 20, "rgba(244,241,222,.92)", "center");
  text("Two harbors that should match. One of them is lying — find every trick before the tide turns.",
    640, 410, 19, "rgba(244,241,222,.8)", "center");
  button("play", 490, 452, 300, 66, "⚓  SET SAIL", "#7a3b2e");
  button("map", 490, 536, 300, 54, "Choose a harbor");
  text("Mouse or keyboard · arrows move the ring, Enter marks · H = lantern hint", 640, 640, 16, "rgba(244,241,222,.65)", "center");
}

function drawMap(now) {
  text("THE SIX HARBORS OF PORT SABLE", 640, 74, 40, GOLD, "center", "Georgia, serif", 700);
  text(PITCH, 640, 116, 19, TEAL, "center");
  LEVELS.forEach((lv, i) => {
    const x = 90 + (i % 3) * 386, y = 156 + Math.floor(i / 3) * 216;
    const open = i < run.unlocked;
    roundRect(x, y, 348, 186, 16, open ? "#132c4d" : "rgba(19,44,77,.45)", "rgba(255,209,102,.55)");
    const g = ctx.createLinearGradient(x, y, x, y + 86);
    g.addColorStop(0, lv.sky[0]); g.addColorStop(1, lv.sky[1]);
    ctx.save(); ctx.beginPath(); ctx.roundRect(x + 10, y + 10, 328, 76, 10); ctx.clip();
    ctx.fillStyle = g; ctx.fillRect(x + 10, y + 10, 328, 76);
    lv.objects.slice(0, 14).forEach(([kind, ox, oy, s, col]) => {
      if (oy < 300) paintObject(ctx, [kind, x + 16 + ox * 0.56, y + 14 + oy * 0.24, s * 0.5, col]);
    });
    ctx.restore();
    text(open ? lv.name : `${lv.name}  🔒`, x + 174, y + 112, 21, INK, "center");
    text(`${lv.tricks.length} tricks · ${fmtClock(lv.seconds)} · ${lv.keeper}`, x + 174, y + 140, 14.5, "rgba(244,241,222,.75)", "center");
    text("★".repeat(run.stars[i]) + "☆".repeat(3 - run.stars[i]), x + 174, y + 166, 22, GOLD, "center");
    if (open) buttons.push({ id: `level${i}`, x, y, w: 348, h: 186 });
  });
  text(`Total score ${run.totalScore} · click a harbor, or press 1–6`, 640, 632, 18, "rgba(244,241,222,.8)", "center");
  button("title", 540, 652, 200, 48, "Title (Esc)");
}

function drawClear(now, won) {
  drawPanel(0, now); drawPanel(1, now);
  ctx.fillStyle = "rgba(8,17,32,.55)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  const stars = run.stars[run.levelIndex];
  text(won ? "THE TIDE IS YOURS, KEEPER!" : `${run.level.name.split("·")[1].trim().toUpperCase()} — EVERY TRICK FOUND!`,
    640, 208, won ? 54 : 46, GOLD, "center", "Georgia, serif", 700);
  text("★".repeat(stars) + "☆".repeat(3 - stars), 640, 282, 64, GOLD, "center");
  text(`Score ${run.score}  ·  time banked ${fmtClock(run.clock)}  ·  misses ${run.misses}  ·  total ${run.totalScore}`,
    640, 348, 23, INK, "center");
  text(won ? "All 49 tricks across six harbors, spotted. Port Sable matches again — for tonight."
           : `${run.level.keeper} nods: "Sharp eyes. The next harbor lies better."`,
    640, 392, 19, "rgba(244,241,222,.88)", "center");
  if (!won) button("next", 440, 440, 400, 62, `Sail to ${LEVELS[run.levelIndex + 1].name} →`, "#7a3b2e");
  else button("map", 440, 440, 400, 62, "⚓  Back to the harbors", "#7a3b2e");
  button("replay", 490, 522, 300, 52, "Replay for 3 stars (R)");
}

function drawOutOfTime(now) {
  drawPanel(0, now); drawPanel(1, now);
  ctx.fillStyle = "rgba(20,8,18,.62)"; ctx.fillRect(0, 0, VIEW.w, VIEW.h);
  text("THE TIDE TURNED…", 640, 250, 58, "#ffb3c6", "center", "Georgia, serif", 700);
  text(`${remaining(run)} trick${remaining(run) === 1 ? "" : "s"} still hiding in ${run.level.name}.`, 640, 322, 24, INK, "center");
  text("Chained finds bank +3s each — speed is a lantern too.", 640, 362, 19, "rgba(244,241,222,.85)", "center");
  button("replay", 460, 420, 360, 62, "↻  Try this harbor again", "#7a3b2e");
  button("map", 510, 502, 260, 52, "⚓ Harbors (M)");
}

function tryMark(panel, px, py, now) {
  const zi = zoneAt(run.panels.zones, run.found, px, py);
  const result = markZone(run, zi, now);
  if (result === "miss") {
    missRipple(fx, panelX(panel) + px, PANEL.y + py, now);
    missBuzz();
  } else {
    const z = run.panels.zones[zi];
    ringBurst(fx, panelX(0) + z.x, PANEL.y + z.y, now);
    ringBurst(fx, panelX(1) + z.x, PANEL.y + z.y, now);
    findChime(run.combo);
    if (result === "clear") { clearFanfare(); confettiRain(fx, VIEW.w, now); }
  }
}

function act(id, now) {
  wakeAudio();
  if (id === "play") startLevel(run, Math.min(run.unlocked - 1, LEVELS.length - 1), now);
  else if (id === "map") run.screen = "map";
  else if (id === "title") { run.screen = "title"; run.level = null; }
  else if (id === "hint" && run.screen === "play") { if (useHint(run, now) >= 0) hintBell(); }
  else if (id === "restart" || id === "replay") startLevel(run, run.levelIndex, now);
  else if (id === "next") startLevel(run, run.levelIndex + 1, now);
  else if (id.startsWith("level")) startLevel(run, Number(id.slice(5)), now);
}

canvas.addEventListener("pointerdown", (e) => {
  wakeAudio();
  const r = canvas.getBoundingClientRect();
  const x = (e.clientX - r.left) * VIEW.w / r.width;
  const y = (e.clientY - r.top) * VIEW.h / r.height;
  const now = performance.now();
  for (const b of buttons) {
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) { act(b.id, now); return; }
  }
  if (run.screen !== "play") return;
  for (let i = 0; i < 2; i++) {
    const px = x - panelX(i), py = y - PANEL.y;
    if (px >= 0 && px <= PANEL.w && py >= 0 && py <= PANEL.h) { tryMark(i, px, py, now); return; }
  }
});

addEventListener("keydown", (e) => {
  wakeAudio();
  const now = performance.now(), k = e.key;
  const ch = run.crosshair;
  if (["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", " "].includes(k)) e.preventDefault();
  if (k === "Escape") return act("title", now);
  if (k === "m" || k === "M") return act("map", now);
  if ((k === "r" || k === "R") && run.level) return act("restart", now);
  if (run.screen === "map" && k >= "1" && k <= "6") {
    const i = Number(k) - 1;
    if (i < run.unlocked) startLevel(run, i, now);
    return;
  }
  if (run.screen === "title" && (k === "Enter" || k === " ")) return act("play", now);
  if (run.screen !== "play") {
    if (k === "Enter" && run.screen === "clear") act("next", now);
    return;
  }
  const step = e.shiftKey ? 6 : 22;
  if (k.startsWith("Arrow")) {
    ch.on = true;
    if (k === "ArrowLeft") { ch.x -= step; if (ch.x < 0 && ch.panel === 1) { ch.panel = 0; ch.x = PANEL.w - 8; } }
    if (k === "ArrowRight") { ch.x += step; if (ch.x > PANEL.w && ch.panel === 0) { ch.panel = 1; ch.x = 8; } }
    if (k === "ArrowUp") ch.y -= step;
    if (k === "ArrowDown") ch.y += step;
    ch.x = Math.max(4, Math.min(PANEL.w - 4, ch.x));
    ch.y = Math.max(4, Math.min(PANEL.h - 4, ch.y));
  } else if (k === "Enter" || k === " ") {
    ch.on = true; tryMark(ch.panel, ch.x, ch.y, now);
  } else if (k === "h" || k === "H") act("hint", now);
  else if (k === "Tab") { e.preventDefault(); ch.on = true; ch.panel = 1 - ch.panel; }
});

// Screenshot staging (?shot=cover|festival|map|win): real game states, posed.
function stageShot(name) {
  const now = performance.now();
  if (name === "cover") {
    startLevel(run, 1, now);
    [0, 1, 3, 4].forEach((i) => run.found.add(i));
    run.score = 475; run.combo = 4; run.clock = 96; run.hintsLeft = 2;
    run.message = "+175 · the cat moved house (+3s banked)"; run.messageUntil = now + 60000;
    const z = run.panels.zones[3];
    ringBurst(fx, panelX(0) + z.x, PANEL.y + z.y, now - 160);
    ringBurst(fx, panelX(1) + z.x, PANEL.y + z.y, now - 160);
    run.crosshair = { panel: 1, x: 330, y: 150, on: true };
  } else if (name === "festival") {
    startLevel(run, 4, now);
    [0, 2, 3, 5, 7].forEach((i) => run.found.add(i));
    run.score = 800; run.combo = 5; run.clock = 118; run.hintsLeft = 3;
    run.hintZone = 8; run.hintUntil = now + 60000;
    run.message = "Lantern hint: watch the pulsing ring…"; run.messageUntil = now + 60000;
  } else if (name === "map") {
    run.unlocked = 6; run.stars = [3, 3, 2, 3, 1, 0]; run.totalScore = 4125;
    run.screen = "map";
  } else if (name === "win") {
    startLevel(run, 5, now);
    run.panels.zones.forEach((_, i) => run.found.add(i));
    run.stars = [3, 3, 2, 3, 3, 3]; run.score = 1650; run.clock = 74; run.misses = 2;
    run.totalScore = 6840; run.screen = "win";
    confettiRain(fx, VIEW.w, now - 900);
  }
}
const shot = new URLSearchParams(location.search).get("shot");
if (shot) stageShot(shot);

function frame(now) {
  const dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  if (!shot) tickClock(run, dt);
  buttons = [];
  drawBackdrop(now);
  if (run.screen === "title") drawTitle(now);
  else if (run.screen === "map") drawMap(now);
  else if (run.screen === "play") drawPlay(now);
  else if (run.screen === "clear") drawClear(now, false);
  else if (run.screen === "win") drawClear(now, true);
  else if (run.screen === "outoftime") drawOutOfTime(now);
  drawEffects(ctx, fx, now, dt);
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
