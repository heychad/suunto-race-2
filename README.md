# Dice Roller — SuuntoPlus sports app for the Suunto Race 2

A dice rolling app that runs on the watch as an [Open SuuntoPlus](https://www.suunto.com/sports/News-Articles-container-page/open-suuntoplus-built-by-the-community.-powered-by-suunto)
sports app. Add it to any sport mode, then press the **lap button** (or tap
**ROLL** on screen) to roll the dice mid-workout — settle bets about who buys
the coffee at the turnaround point.

Works on Suunto Race 2, Race, Race S, Vertical, Vertical 2 and Ocean.

## Features

- Roll 1–4 dice with 2–20 sides each (d6 by default, d20 for the D&D crowd)
- Configure dice count and sides from the Suunto mobile app (no re-install needed)
- Rolls are seeded from live sensor data (workout duration, altitude) plus an
  LCG, so results depend on exactly when you press the button
- Total shown alongside individual dice
- Workout summary shows total rolls and your last total

## Project layout

| File | Purpose |
|---|---|
| `manifest.json` | App metadata, sensor subscriptions (`in`), display outputs (`out`), user settings |
| `main.js` | App logic: `onLoad`, `evaluate`, `onLap`, `getUserInterface`, `getSummaryOutputs` |
| `t.html` | Watch UI template (`uiView` with four dice slots, total, and a ROLL push button) |
| `data.json` | Default setting values used by the simulator |

## How it works

- `onLoad(input, output)` reads the `num_dice` / `sides` settings via
  `localStorage.getItem(...)` and zeroes the outputs.
- `evaluate(input, output)` runs every second and folds workout duration and
  altitude into the random seed.
- `onLap(input, output)` performs the roll. The on-screen ROLL button fires a
  lap trigger (`$.put('Activity/Trigger', 24)`), so both the physical lap
  button and the touch button land in the same handler.
- `getUserInterface()` binds the template slots (`tl`, `tr`, `ml`, `mr`,
  `bottom`) to the `die1`–`die4` and `total` output variables. Unused dice
  slots are set to `null` so the watch renders them as `--`.

## Building and testing

1. Install [Visual Studio Code](https://code.visualstudio.com/) and the
   [SuuntoPlus Editor extension](https://marketplace.visualstudio.com/items?itemName=Suunto.suuntoplus-editor)
   (free, no account required).
2. Open this folder in VS Code.
3. Run **SuuntoPlus: Start Simulator** from the Command Palette to test the
   app with simulated workout data — trigger laps in the simulator to roll.
4. To try it on your Race 2, connect the watch over Bluetooth and deploy from
   the editor, or use **SuuntoPlus: Build** to validate, minify and package
   the app into a `.fea` file.
5. To publish, join the [Suunto Partner Program](https://apizone.suunto.com/suuntoplus)
   and submit through APIzone; approved apps appear in the SuuntoPlus Store
   under "Made by Suunto Community".

## Known rough edges

This scaffold follows the structure of published community apps, but a couple
of details are worth validating in the SuuntoPlus Editor, which has the
authoritative schemas:

- **Template markup** (`t.html`): the `eval` placeholder and CSS class
  conventions vary between the stock example templates. If the editor's
  validator complains, generate a fresh template with **SuuntoPlus: Create New
  App** and port the four dice slots + push button over.
- **Summary formats**: the `format` strings in `getSummaryOutputs()`
  (`"Count"`) may need to be swapped for one of the editor's known value
  formats.
- **Input source paths**: `Activity/Current/Duration` / `Fusion/Altitude` are
  only used for random-seed entropy; if a path fails validation it can simply
  be removed from `manifest.json` and `evaluate()`.
