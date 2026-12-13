// Each automation lives in its own file in this folder and exports a
// register() function that sets up its settings and hooks.
import { register as engaged } from "./engaged.mjs";
import { register as clocks } from "./clocks.mjs";

export function registerFeatures() {
  engaged();
  clocks();
}
