import { MODULE_ID } from "../main.mjs";

const ENABLED = "eventClocks";
const DATA = "clocks";
const FILTER = "clockFilter"; // per-user: categories currently filtered to
const COLLAPSED = "clocksCollapsed"; // per-user
const CATEGORIES = ["event", "personal", "misc"];
let panel;

const t = k => game.i18n.localize(`LANCER-TOOLBELT.Clocks.${k}`);
const esc = str => String(str).replace(/[&<>"']/g, ch => `&#${ch.charCodeAt(0)};`);
const get = k => game.settings.get(MODULE_ID, k);
const set = (k, v) => game.settings.set(MODULE_ID, k, v);
const icon = n => `<i class="fa-solid fa-${n}"></i>`;

// Sit to the left of the right sidebar, whatever its current width.
function position() {
  const sidebar = document.getElementById("sidebar");
  if (panel && sidebar) panel.style.right = `${window.innerWidth - sidebar.getBoundingClientRect().left + 8}px`;
}

function create() {
  panel = document.createElement("div");
  panel.id = "lt-clocks";
  panel.addEventListener("click", onClick);
  document.body.append(panel);
  const sidebar = document.getElementById("sidebar");
  if (sidebar) new ResizeObserver(position).observe(sidebar);
  window.addEventListener("resize", position);
}

function clockHtml(c, gm) {
  const segs = Array.from({ length: c.max }, (_, i) =>
    `<i class="${i < c.value ? "on" : ""}"${gm ? ` data-action="set" data-value="${i + 1}"` : ""}></i>`
  ).join("");
  const controls = gm
    ? `<a data-action="hide" data-tooltip="${t(c.hidden ? "NotShared" : "Shared")}">${icon(c.hidden ? "eye-slash" : "eye")}</a>
       <a data-action="delete">${icon("trash")}</a>`
    : "";
  return `<div class="lt-clock" data-id="${c.id}">
    <span class="lt-name">${esc(c.name)}</span><span class="lt-segs">${segs}</span>
    <span class="lt-count">${c.value}/${c.max}</span>${controls}</div>`;
}

function render() {
  if (!get(ENABLED)) {
    panel?.remove();
    panel = null;
    return;
  }
  if (!panel) create();

  const gm = game.user.isGM;
  const clocks = get(DATA).filter(c => gm || !c.hidden); // hidden clocks are GM-only
  const filter = get(FILTER);
  const collapsed = get(COLLAPSED);

  const bar = [
    clocks.length && `<a class="lt-toggle" data-action="collapse">${icon(collapsed ? "chevron-down" : "chevron-up")}</a>`,
    ...(clocks.length
      ? CATEGORIES.map(c =>
          `<a class="lt-filter${filter.includes(c) ? " active" : ""}" data-action="filter" data-category="${c}">${t(`Cat.${c}`)}</a>`)
      : []),
    gm && `<a class="lt-add" data-action="add">${icon("clock")} ${t("Add")}</a>`
  ].filter(Boolean).join("");

  const rows = collapsed
    ? ""
    : CATEGORIES.filter(cat => !filter.length || filter.includes(cat))
        .map(cat => [cat, clocks.filter(c => (c.category ?? "event") === cat)])
        .filter(([, list]) => list.length)
        .map(([cat, list]) =>
          `<div class="lt-category"><div class="lt-cat-name">${t(`Cat.${cat}`)}</div>${list.map(c => clockHtml(c, gm)).join("")}</div>`)
        .join("");

  panel.innerHTML = (bar ? `<div class="lt-bar">${bar}</div>` : "") + rows;
  position();
}

async function addClock() {
  const data = await foundry.applications.api.DialogV2.prompt({
    window: { title: t("Add") },
    content: `
      <div class="form-group"><label>${t("ClockName")}</label><input name="name" type="text" autofocus></div>
      <div class="form-group"><label>${t("Max")}</label><input name="max" type="number" min="1" max="24" value="6"></div>
      <div class="form-group"><label>${t("Category")}</label>
        <select name="category">${CATEGORIES.map(c => `<option value="${c}">${t(`Cat.${c}`)}</option>`).join("")}</select></div>
      <div class="form-group"><label>${t("Share")}</label><input name="share" type="checkbox"></div>`,
    ok: {
      label: t("Create"),
      callback: (ev, button) => new foundry.applications.ux.FormDataExtended(button.form).object
    },
    rejectClose: false
  });
  if (!data) return;
  await set(DATA, [...get(DATA), {
    id: foundry.utils.randomID(),
    name: data.name || "Clock",
    max: Math.clamp(Math.round(Number(data.max)) || 6, 1, 24),
    value: 0,
    hidden: !data.share,
    category: CATEGORIES.includes(data.category) ? data.category : "event"
  }]);
}

async function onClick(ev) {
  const btn = ev.target.closest("[data-action]");
  if (!btn) return;
  const { action, category, value } = btn.dataset;
  if (action === "collapse") await set(COLLAPSED, !get(COLLAPSED));
  else if (action === "filter") {
    const f = get(FILTER);
    await set(FILTER, f.includes(category) ? f.filter(x => x !== category) : [...f, category]);
  } else if (!game.user.isGM) return;
  else if (action === "add") return addClock();
  else {
    const id = btn.closest(".lt-clock").dataset.id;
    const clocks = get(DATA);
    if (action === "delete") await set(DATA, clocks.filter(c => c.id !== id));
    else {
      // set: clicking a lit segment unlights it and any above; an unlit one lights up to it.
      const n = Number(value);
      const edit = c =>
        action === "hide" ? { ...c, hidden: !c.hidden } : { ...c, value: n <= c.value ? n - 1 : n };
      await set(DATA, clocks.map(c => (c.id === id ? edit(c) : c)));
    }
    return; // world setting onChange re-renders
  }
  render(); // client settings don't re-render on their own
}

export function register() {
  const reg = (key, extra) => game.settings.register(MODULE_ID, key, { config: false, ...extra });
  reg(ENABLED, {
    name: "LANCER-TOOLBELT.Clocks.Name",
    hint: "LANCER-TOOLBELT.Clocks.Hint",
    scope: "world",
    config: true,
    type: Boolean,
    default: true,
    onChange: render
  });
  reg(DATA, { scope: "world", type: Array, default: [], onChange: render });
  reg(FILTER, { scope: "client", type: Array, default: [] });
  reg(COLLAPSED, { scope: "client", type: Boolean, default: false });
  Hooks.once("ready", render);
}
