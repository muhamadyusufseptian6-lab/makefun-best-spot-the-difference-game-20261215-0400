// state.js — one run of Twin Tides: level, clock, score, combo, hints, stars.
import { RULES } from "./config.js";
import { LEVELS } from "./scenes.js";
import { buildPanels } from "./differences.js";

export function newRun() {
  return {
    screen: "title",            // title | map | play | clear | win | outoftime
    levelIndex: 0,
    unlocked: 1,
    stars: LEVELS.map(() => 0),
    totalScore: 0,
    level: null, panels: null, found: new Set(),
    clock: 0, score: 0, combo: 0, misses: 0, hintsLeft: 0, hintZone: -1, hintUntil: 0,
    message: "", messageUntil: 0,
    crosshair: { panel: 0, x: 280, y: 235, on: false },
    shakeUntil: 0, lastFindAt: 0,
  };
}

export function startLevel(run, index, now) {
  run.levelIndex = index;
  run.level = LEVELS[index];
  run.panels = buildPanels(run.level);
  run.found = new Set();
  run.clock = run.level.seconds;
  run.score = 0; run.combo = 0; run.misses = 0;
  run.hintsLeft = RULES.hintsPerLevel;
  run.hintZone = -1; run.hintUntil = 0;
  run.screen = "play";
  run.message = `${run.level.keeper} is watching. Find ${run.panels.zones.length} tricks!`;
  run.messageUntil = now + 3400;
  return run;
}

export function remaining(run) { return run.panels.zones.length - run.found.size; }

// Returns "found" | "miss" | "clear".
export function markZone(run, zoneIndex, now) {
  if (zoneIndex < 0) {
    run.misses += 1; run.combo = 0;
    run.clock = Math.max(0, run.clock - RULES.missSeconds);
    run.shakeUntil = now + 320;
    run.message = `Not a trick — the tide steals ${RULES.missSeconds}s!`;
    run.messageUntil = now + 1800;
    return "miss";
  }
  run.found.add(zoneIndex);
  run.combo += 1;
  const gained = RULES.findScore + (run.combo - 1) * RULES.comboStep;
  run.score += gained;
  run.clock += RULES.bankSeconds;
  run.lastFindAt = now;
  const z = run.panels.zones[zoneIndex];
  run.message = `+${gained} · the ${z.name} ${labelFor(z.kind)} (+${RULES.bankSeconds}s banked)`;
  run.messageUntil = now + 2200;
  if (remaining(run) === 0) { finishLevel(run); return "clear"; }
  return "found";
}

export function labelFor(kind) {
  return { gone: "vanished", color: "changed colour", move: "moved house", size: "grew", extra: "sneaked in" }[kind] || kind;
}

export function useHint(run, now) {
  if (run.hintsLeft <= 0 || remaining(run) === 0) return -1;
  const open = run.panels.zones.map((z, i) => i).filter((i) => !run.found.has(i));
  const pick = open[Math.floor(Math.random() * open.length)];
  run.hintsLeft -= 1;
  run.score = Math.max(0, run.score - RULES.hintCost);
  run.combo = 0;
  run.hintZone = pick; run.hintUntil = now + 2600;
  run.message = `Lantern hint (−${RULES.hintCost}): watch the pulsing ring…`;
  run.messageUntil = now + 2200;
  return pick;
}

export function finishLevel(run) {
  const frac = run.clock / run.level.seconds;
  const stars = frac >= RULES.starTimes[0] ? 3 : frac >= RULES.starTimes[1] ? 2 : 1;
  run.stars[run.levelIndex] = Math.max(run.stars[run.levelIndex], stars);
  run.unlocked = Math.min(LEVELS.length, Math.max(run.unlocked, run.levelIndex + 2));
  run.totalScore += run.score + Math.round(run.clock) * 5;
  run.screen = run.levelIndex === LEVELS.length - 1 ? "win" : "clear";
  return stars;
}

export function tickClock(run, dtSeconds) {
  if (run.screen !== "play") return;
  run.clock -= dtSeconds;
  if (run.clock <= 0) { run.clock = 0; run.screen = "outoftime"; }
}
