// Gobble Run — every tuning number and colour in one place.
// The playfield is a fixed 1280x720 logical area; the renderer scales it to the
// window, so no rule below depends on the screen size.

export const FIELD = { width: 1280, height: 720, groundY: 620 };

/** The simulation's fixed step, in seconds: 60 updates a second whatever the display's rate. */
export const STEP = 1 / 60;

/** How far the turkey must run, in metres, to escape Thanksgiving dinner. */
export const ESCAPE_DISTANCE = 1000;

export const TURKEY = {
  x: 220,
  width: 86,
  height: 64,
  standHeight: 64,
  slideHeight: 34,
  jumpVelocity: 1050,
  gravity: 2700,
  invulnerable: 1.6,
};

/** The farmer starts this far behind the turkey, in metres of gap; 0 means caught. */
export const FARMER = {
  startGap: 26,
  catchGap: 0,
  /** Gap regained per second while the turkey runs clean. */
  recoverRate: 2.2,
  /** Gap lost when the turkey stumbles on an obstacle. */
  stumbleCost: 7,
  /** Gap lost when the turkey is hit by a knife. */
  knifeCost: 9,
};

export const LIVES = 3;

/** Running speed, in metres per second, from a slow waddle to a full sprint. */
export const SPEED = { start: 9, max: 17, rampPerMetre: 0.0045 };

export const OBSTACLE = {
  /** Seconds between spawns at the start; shrinks as the run goes on. */
  interval: 1.15,
  intervalMin: 0.55,
  intervalShrinkPerMetre: 0.00045,
  /** How far ahead of the right edge obstacles appear. */
  spawnAhead: 140,
};

export const PICKUP = {
  cornPoints: 10,
  pumpkinPoints: 25,
  gravyPoints: 50,
  /** A small speed gift: every corn widens the gap to the farmer a little. */
  cornGapBonus: 0.6,
  interval: 1.7,
  intervalJitter: 0.9,
};

/** The three legs of the escape: farmyard, barn, then the kitchen. */
export const STAGES = [
  { name: 'FARMYARD', from: 0, to: 300, skyTop: '#f7b267', skyBottom: '#f4845f', ground: '#8a5a2b', grass: '#c98f2e' },
  { name: 'THE BARN', from: 300, to: 650, skyTop: '#e07a5f', skyBottom: '#b5654a', ground: '#6b4423', grass: '#a9712a' },
  { name: 'THE KITCHEN', from: 650, to: 1000, skyTop: '#d95d39', skyBottom: '#8c2f39', ground: '#4a2c2a', grass: '#7a3b2e' },
];

/** Seconds of play before the next difficulty notch. */
export const LEVEL = { seconds: 10, max: 10 };

/** How many obstacles and pickups can exist at once; pools are allocated once, at boot. */
export const POOL_SIZE = 48;

export const PALETTE = {
  text: '#fff7e6',
  muted: '#ffe9c4',
  panel: 'rgba(46, 24, 8, 0.72)',
  panelEdge: '#ffb347',
  heart: '#ff5d73',
  heartEmpty: 'rgba(255,255,255,0.25)',
  turkeyBody: '#8a5a2b',
  turkeyWing: '#6b4423',
  turkeyTail: ['#a0522d', '#d2691e', '#e8a33c', '#c0392b'],
  turkeyHead: '#e8e0d0',
  turkeyWattle: '#e5534b',
  turkeyBeak: '#f2a33c',
  farmerShirt: '#3b6ea5',
  farmerOveralls: '#2f4d6d',
  farmerSkin: '#e8b98a',
  farmerHat: '#d9a441',
  knifeBlade: '#dfe6ee',
  knifeHandle: '#4a2c14',
  ovenBody: '#3d3d4d',
  ovenGlow: '#ff7b24',
  ovenFire: '#ffc93c',
  hay: '#e8c15a',
  fence: '#7a4a26',
  corn: '#f2c94c',
  pumpkin: '#e8722a',
  gravy: '#f7ead7',
};

export const FONT = '"Trebuchet MS", "Segoe UI", system-ui, sans-serif';

/** Where the best score is kept between visits (this browser only). */
export const BEST_KEY = 'gobble-run.best';
