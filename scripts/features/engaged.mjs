import { MODULE_ID } from "../main.mjs";

const STATUS = "engaged";
const GRIDLESS_GAP = 0.25; // grid units
const WATCHED = ["x", "y", "width", "height", "hidden", "disposition"];
let timer;

const eligible = t =>
  !t.hidden &&
  ["mech", "npc"].includes(t.actor?.type) &&
  [CONST.TOKEN_DISPOSITIONS.FRIENDLY, CONST.TOKEN_DISPOSITIONS.HOSTILE].includes(t.disposition);

// Hex cells whose centre lies inside the token's rectangle (at least the centre cell).
function hexCells(grid, t) {
  const x0 = t.x, y0 = t.y, x1 = x0 + t.width * grid.size, y1 = y0 + t.height * grid.size;
  const cells = new Map();
  for (let y = y0; y <= y1; y += grid.size / 4) {
    for (let x = x0; x <= x1; x += grid.size / 4) {
      const o = grid.getOffset({ x, y });
      const c = grid.getCenterPoint(o);
      if (c.x >= x0 && c.x <= x1 && c.y >= y0 && c.y <= y1) cells.set(`${o.i},${o.j}`, o);
    }
  }
  if (!cells.size) {
    const o = grid.getOffset({ x: (x0 + x1) / 2, y: (y0 + y1) / 2 });
    cells.set(`${o.i},${o.j}`, o);
  }
  return cells;
}

function adjacent(grid, a, b) {
  if (grid.isHexagonal) {
    const cb = hexCells(grid, b);
    for (const [k, o] of hexCells(grid, a)) {
      if (cb.has(k) || grid.getAdjacentOffsets(o).some(n => cb.has(`${n.i},${n.j}`))) return true;
    }
    return false;
  }
  // Square / gridless: rectangles touch (gridless allows a small gap).
  const s = grid.size;
  const tol = grid.isGridless ? GRIDLESS_GAP : 0.01;
  const gx = Math.max(a.x - (b.x + b.width * s), b.x - (a.x + a.width * s)) / s;
  const gy = Math.max(a.y - (b.y + b.height * s), b.y - (a.y + a.height * s)) / s;
  return gx <= tol && gy <= tol;
}

async function refresh() {
  const scene = canvas.scene;
  if (!scene || !game.users.activeGM?.isSelf || !game.settings.get(MODULE_ID, "autoEngaged")) return;
  const tokens = scene.tokens.filter(eligible);
  for (const t of scene.tokens) {
    const actor = t.actor;
    if (!actor) continue;
    const engaged = tokens.includes(t) &&
      tokens.some(o => o.disposition !== t.disposition && adjacent(scene.grid, t, o));
    if (engaged && !actor.statuses.has(STATUS)) {
      const data = (await ActiveEffect.implementation.fromStatusEffect(STATUS)).toObject();
      foundry.utils.setProperty(data, `flags.${MODULE_ID}.auto`, true);
      await actor.createEmbeddedDocuments("ActiveEffect", [data]);
    } else if (!engaged) {
      // Only remove what this module added.
      await actor.effects.find(e => e.statuses.has(STATUS) && e.getFlag(MODULE_ID, "auto"))?.delete();
    }
  }
}

function schedule(scene) {
  if (scene !== canvas.scene) return;
  clearTimeout(timer);
  timer = setTimeout(refresh, 150);
}

export function register() {
  game.settings.register(MODULE_ID, "autoEngaged", {
    name: "LANCER-TOOLBELT.Engaged.Name",
    hint: "LANCER-TOOLBELT.Engaged.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: () => schedule(canvas.scene)
  });
  Hooks.on("createToken", t => schedule(t.parent));
  Hooks.on("deleteToken", t => schedule(t.parent));
  Hooks.on("updateToken", (t, change) => WATCHED.some(k => k in change) && schedule(t.parent));
  Hooks.on("canvasReady", () => schedule(canvas.scene));
}
