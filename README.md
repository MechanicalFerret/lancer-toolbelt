# Lancer Toolbelt

Automations for the [LANCER](https://github.com/Eranziel/foundryvtt-lancer) system in Foundry VTT.

## Features

**Automatic Engaged**
Adds Engaged to mechs and NPCs adjacent to an opposing one, and removes it when they separate. Works on square, hex and gridless grids, in the viewed scene only. Engaged set by hand is left alone.

**Event Clocks**
A clock panel at the top right, left of the sidebar.
- GM adds clocks with a name, 1-24 segments, a category (Event, Personal, Misc) and a share option.
- Click a segment to set the clock to it. Click a lit segment to lower the clock to just below it.
- Clocks are grouped by category. Empty categories are hidden.
- Filter buttons and a collapse arrow, saved per user.
- Clocks are hidden from players by default. The GM always sees all clocks.

Both features can be turned off in module settings.

## Install

1. In Foundry, go to Add-on Modules > Install Module.
2. Paste this into Manifest URL:
   ```
   https://github.com/MechanicalFerret/lancer-toolbelt/releases/latest/download/module.json
   ```
3. Enable Lancer Toolbelt in your world.

Requires Foundry v13 and LANCER 3.1.0 or later.
