// differences.js — turn a level's trick list into the right-hand panel and
// the clickable zones. A zone sits where the trick is visible: for a moved
// object that is midway between its two homes, so clicking either panel works.

export function buildPanels(level) {
  const left = level.objects.map((o) => [...o]);
  const right = level.objects.map((o) => [...o]);
  const zones = [];
  for (const trick of level.tricks) {
    if (trick.t === "extra") {
      right.push([...trick.obj]);
      zones.push(zoneOf(trick.obj, trick.t));
      continue;
    }
    const base = level.objects[trick.i];
    const [kind, x, y, s, col] = base;
    if (trick.t === "gone") {
      right[trick.i] = null;
      zones.push(zoneOf(base, trick.t));
    } else if (trick.t === "color") {
      right[trick.i] = [kind, x, y, s, trick.c];
      zones.push(zoneOf(base, trick.t));
    } else if (trick.t === "move") {
      right[trick.i] = [kind, x + trick.dx, y + trick.dy, s, col];
      zones.push({ x: x + trick.dx / 2, y: y + trick.dy / 2, r: Math.max(34, s + Math.abs(trick.dx) / 2), kind: trick.t, name: kind });
    } else if (trick.t === "size") {
      right[trick.i] = [kind, x, y, s * trick.s, col];
      zones.push({ x, y, r: Math.max(32, s * trick.s * 0.95), kind: trick.t, name: kind });
    }
  }
  return { left, right: right.filter(Boolean), zones };
}

function zoneOf(obj, kind) {
  const [name, x, y, s] = obj;
  return { x, y, r: Math.max(30, s * 1.05), kind, name };
}

// Which unfound zone (if any) contains a panel-space point? Nearest wins.
export function zoneAt(zones, found, px, py) {
  let best = -1, bestDist = Infinity;
  zones.forEach((z, i) => {
    if (found.has(i)) return;
    const d = Math.hypot(px - z.x, py - z.y);
    if (d <= z.r && d < bestDist) { best = i; bestDist = d; }
  });
  return best;
}
