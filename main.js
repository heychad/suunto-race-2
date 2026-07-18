/*
 * Dice Roller — SuuntoPlus sports app for Suunto Race 2 (and other Open
 * SuuntoPlus watches).
 *
 * Press the watch's lap button, or tap ROLL on screen (which fires a lap
 * trigger), to roll the dice. Dice count and sides are user settings read
 * from the Suunto app via localStorage.
 */

var numDice;
var sides;
var rollCount;
var lastTotal;
var seed;

function clampSetting(value, fallback, min, max) {
  var n = Number(value);
  if (isNaN(n) || n === 0) {
    n = fallback;
  }
  n = Math.floor(n);
  if (n < min) {
    n = min;
  }
  if (n > max) {
    n = max;
  }
  return n;
}

/* Linear congruential step; watch JS engines may lack a usable
 * Math.random, so keep our own generator and mix Math.random in
 * when it exists. Sensor noise folded in by evaluate() adds entropy. */
function nextSeed() {
  seed = (seed * 1664525 + 1013904223) >>> 0;
  return seed;
}

function rollDie() {
  var r = nextSeed() / 4294967296;
  if (Math.random) {
    r = (r + Math.random()) % 1;
  }
  return 1 + Math.floor(r * sides);
}

function doRoll(output) {
  var total = 0;
  var values = [null, null, null, null];
  for (var i = 0; i < numDice; i++) {
    values[i] = rollDie();
    total += values[i];
  }
  output.die1 = values[0];
  output.die2 = values[1];
  output.die3 = values[2];
  output.die4 = values[3];
  output.total = total;
  rollCount++;
  output.rolls = rollCount;
  lastTotal = total;
}

function onLoad(input, output) {
  numDice = clampSetting(localStorage.getItem("num_dice"), 2, 1, 4);
  sides = clampSetting(localStorage.getItem("sides"), 6, 2, 20);
  rollCount = 0;
  lastTotal = 0;
  seed = 2463534242;
  output.die1 = null;
  output.die2 = null;
  output.die3 = null;
  output.die4 = null;
  output.total = null;
  output.rolls = 0;
}

/* Runs every second during the workout: fold live sensor values into the
 * seed so roll results depend on when the user presses the button. */
function evaluate(input, output) {
  nextSeed();
  if (input.duration !== undefined && input.duration !== null) {
    seed = (seed ^ ((input.duration * 1000) >>> 0)) >>> 0;
  }
  if (input.altitude !== undefined && input.altitude !== null) {
    seed = (seed ^ ((input.altitude * 100) >>> 0)) >>> 0;
  }
}

/* Lap button (physical press, or the on-screen ROLL button which fires a
 * lap trigger) rolls the dice. */
function onLap(input, output) {
  doRoll(output);
}

function getUserInterface() {
  return {
    template: 't',
    tl: { input: 'output/die1' },
    tr: { input: 'output/die2' },
    ml: { input: 'output/die3' },
    mr: { input: 'output/die4' },
    bottom: { input: 'output/total' }
  };
}

function getSummaryOutputs() {
  return [
    { id: "rolls", name: "Dice rolls", format: "Count", value: rollCount },
    { id: "last_total", name: "Last roll total", format: "Count", value: lastTotal }
  ];
}
