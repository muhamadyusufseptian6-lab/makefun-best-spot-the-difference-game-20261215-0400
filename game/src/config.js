// config.js — the manifest: title pitch, panel geometry, scoring rules.
export const TITLE = "TWIN TIDES OF PORT SABLE";
export const PITCH = "6 harbors · 49 differences · 5 trick types · 3 lantern hints · 1 rising tide";
export const MECHANISM = "Mirror-Tide: every find rings BOTH panels and banks +3s; a miss lets the tide steal 5s.";

export const VIEW = { w: 1280, h: 720 };
export const PANEL = { w: 560, h: 470, y: 104, leftX: 24, rightX: 696 };
export const TRICK_TYPES = ["vanished", "recoloured", "moved", "resized", "sneaked-in"];

export const RULES = {
  findScore: 100,
  comboStep: 25,        // each chained find adds this much more
  missSeconds: 5,       // tide steals this on a wrong click
  bankSeconds: 3,       // tide banks this on a find
  hintCost: 150,
  hintsPerLevel: 3,
  starTimes: [0.55, 0.3], // fraction of the clock left for 3 / 2 stars
};
