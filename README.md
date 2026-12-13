# Lancer Toolbelt

Small automations for the [LANCER](https://github.com/Eranziel/foundryvtt-lancer) system in Foundry VTT that the system doesn't cover itself.

## Features

- **Automatic Engaged**: mechs and NPCs that are adjacent to an opposing (friendly vs hostile) mech or NPC get the Engaged status, and lose it when they separate. Works on square, hex and gridless scenes, and only affects the scene being viewed. Engaged applied by hand is never removed. Can be turned off in the module settings.
- **Event Clocks**: a panel at the top right, left of the sidebar, with clocks the GM can count up and down.
  - The GM adds a clock with a name, a number of segments (1-24), a category (Event, Personal or Misc) and an option to share it with players.
  - Click a hexagon segment to set the clock to it. Click a lit segment to turn it, and any above it, off.
  - Clocks are grouped into a row per category, and empty categories are hidden.
  - Filter buttons limit the panel to chosen categories, and an arrow collapses the panel. Both are saved per user.
  - Clocks start hidden from players. The eye toggle shares or hides a clock, and the GM always sees every clock.
  - Can be turned off in the module settings.

## Install

1. In Foundry, open **Add-on Modules** and click **Install Module**.
2. Paste this into **Manifest URL** and click **Install**:

   ```
   https://github.com/MechanicalFerret/lancer-toolbelt/releases/latest/download/module.json
   ```

3. Enable **Lancer Toolbelt** in your world's module settings.

Requires Foundry v13 and the LANCER system 3.1.0 or later.
