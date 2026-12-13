# Lancer Toolbelt

Automations for the [LANCER](https://github.com/Eranziel/foundryvtt-lancer) system in Foundry VTT.

## Features

**Automatic Engaged**
Adds Engaged to mechs and NPCs adjacent to an opposing one, and removes it when they separate. Works on square, hex and gridless grids, in the viewed scene only. Engaged set by hand is left alone.

**Event Clocks**
Adds a panel of clocks at the top right of the screen, next to the sidebar. The GM can add clocks with a name, a number of segments, and a category (Event, Personal or Misc), and fill them by clicking segments. Clocks are hidden from players until the GM shares them, and each player can filter by category or collapse the panel.

Both features can be turned off in module settings.

## Install

1. In Foundry, go to Add-on Modules > Install Module.
2. Paste this into Manifest URL:
   ```
   https://github.com/MechanicalFerret/lancer-toolbelt/releases/latest/download/module.json
   ```
3. Enable Lancer Toolbelt in your world.

Requires Foundry v13 and LANCER 3.1.0 or later.
