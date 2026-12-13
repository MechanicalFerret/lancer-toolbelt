import { registerFeatures } from "./features/index.mjs";

export const MODULE_ID = "lancer-toolbelt";

Hooks.once("init", () => {
  console.log(`${MODULE_ID} | init`);
  registerFeatures();
});

Hooks.once("ready", () => {
  if (game.system.id !== "lancer") {
    ui.notifications.warn("Lancer Toolbelt requires the LANCER system.");
    return;
  }
  console.log(`${MODULE_ID} | ready`);
});
