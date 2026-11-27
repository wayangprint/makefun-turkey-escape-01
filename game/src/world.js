// The simulation: a fixed-step world with one job — move the turkey, the farmer,
// the obstacles and the pickups, and say what happened. It knows nothing about
// the canvas, the keyboard or the screen it is drawn on.

import {
  ESCAPE_DISTANCE,
  FARMER,
  FIELD,
  LIVES,
  OBSTACLE,
  PICKUP,
  POOL_SIZE,
  SPEED,
  STAGES,
  TURKEY,
} from './config.js';

export const EVENT_NONE = 0;
export const EVENT_HIT = 1;
export const EVENT_OVER = 2;
export const EVENT_ESCAPED = 4;
export const EVENT_PICKUP = 8;
export const EVENT_STAGE = 16;

export const KIND_FENCE = 'fence';
export const KIND_HAY = 'hay';
export const KIND_OVEN = 'oven';
export const KIND_POT = 'pot';
export const KIND_KNIFE_GROUND = 'knifeGround';
export const KIND_KNIFE_SWING = 'knifeSwing';
export const KIND_BEAM = 'beam';

/** Obstacles the turkey jumps over. */
export const JUMP_KINDS = [KIND_FENCE, KIND_HAY, KIND_OVEN, KIND_POT, KIND_KNIFE_GROUND];
/** Obstacles the turkey slides under. */
export const SLIDE_KINDS = [KIND_KNIFE_SWING, KIND_BEAM];

/** Pixels the world scrolls for every metre the turkey runs. */
const PX_PER_METRE = 60;

const KIND_TABLE = {
  [KIND_FENCE]: { width: 46, height: 72 },
  [KIND_HAY]: { width: 96, height: 56 },
  [KIND_OVEN]: { width: 120, height: 112 },
  [KIND_POT]: { width: 70, height: 62 },
  [KIND_KNIFE_GROUND]: { width: 64, height: 30 },
  [KIND_KNIFE_SWING]: { width: 34, height: 132 },
  [KIND_BEAM]: { width: 110, height: 70 },
};

/** Spawn weights per stage: farmyard, barn, kitchen. */
const STAGE_MIX = [
  { [KIND_FENCE]: 0.34, [KIND_HAY]: 0.3, [KIND_KNIFE_GROUND]: 0.2, [KIND_KNIFE_SWING]: 0.16 },
  { [KIND_FENCE]: 0.2, [KIND_HAY]: 0.18, [KIND_BEAM]: 0.26, [KIND_KNIFE_SWING]: 0.26, [KIND_KNIFE_GROUND]: 0.1 },
  { [KIND_OVEN]: 0.34, [KIND_KNIFE_SWING]: 0.24, [KIND_POT]: 0.2, [KIND_KNIFE_GROUND]: 0.12, [KIND_BEAM]: 0.1 },
];

function pickKind(random, stageIndex) {
  const mix = STAGE_MIX[stageIndex];
  let roll = random.next();
  for (const kind of Object.keys(mix)) {
    roll -= mix[kind];
    if (roll <= 0) return kind;
  }
  return KIND_FENCE;
}

function makePool() {
  const pool = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    pool.push({ active: false, kind: KIND_FENCE, x: 0, width: 0, height: 0, swing: 0, passed: false });
  }
  return pool;
}

function makePickupPool() {
  const pool = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    pool.push({ active: false, kind: 'corn', x: 0, y: 0, bob: 0 });
  }
  return pool;
}

export function createWorld(random) {
  const state = {
    time: 0,
    distance: 0,
    score: 0,
    lives: LIVES,
    speed: SPEED.start,
    stageIndex: 0,
    farmerGap: FARMER.startGap,
    turkey: { y: 0, vy: 0, sliding: false, invulnerable: 0, runPhase: 0, xOffset: 0 },
    obstacles: makePool(),
    pickups: makePickupPool(),
    spawnTimer: 0.8,
    pickupTimer: 1.2,
    lastPickupKind: '',
    lastPickupPoints: 0,
  };

  function stageFor(distance) {
    for (let index = STAGES.length - 1; index >= 0; index -= 1) {
      if (distance >= STAGES[index].from) return index;
    }
    return 0;
  }

  function reset() {
    state.time = 0;
    state.distance = 0;
    state.score = 0;
    state.lives = LIVES;
    state.speed = SPEED.start;
    state.stageIndex = 0;
    state.farmerGap = FARMER.startGap;
    state.turkey.y = 0;
    state.turkey.vy = 0;
    state.turkey.sliding = false;
    state.turkey.invulnerable = 0;
    state.turkey.runPhase = 0;
    state.turkey.xOffset = 0;
    for (const obstacle of state.obstacles) obstacle.active = false;
    for (const pickup of state.pickups) pickup.active = false;
    state.spawnTimer = 0.8;
    state.pickupTimer = 1.2;
    state.lastPickupKind = '';
    state.lastPickupPoints = 0;
  }

  function spawnObstacle() {
    const kind = pickKind(random, state.stageIndex);
    const size = KIND_TABLE[kind];
    for (const obstacle of state.obstacles) {
      if (obstacle.active) continue;
      obstacle.active = true;
      obstacle.kind = kind;
      obstacle.width = size.width + random.int(-6, 10);
      obstacle.height = size.height;
      obstacle.x = FIELD.width + OBSTACLE.spawnAhead + random.range(0, 120);
      obstacle.swing = random.range(0, Math.PI * 2);
      obstacle.passed = false;
      return;
    }
  }

  function spawnPickup() {
    const roll = random.next();
    const kind = roll < 0.55 ? 'corn' : roll < 0.85 ? 'pumpkin' : 'gravy';
    const y = kind === 'corn' ? FIELD.groundY - 42 : kind === 'pumpkin' ? FIELD.groundY - 132 : FIELD.groundY - 212;
    for (const pickup of state.pickups) {
      if (pickup.active) continue;
      pickup.active = true;
      pickup.kind = kind;
      pickup.x = FIELD.width + 60 + random.range(0, 200);
      pickup.y = y;
      pickup.bob = random.range(0, Math.PI * 2);
      return;
    }
  }

  /** The box an obstacle occupies, in field coordinates (y grows downward). */
  function obstacleBox(obstacle) {
    if (obstacle.kind === KIND_BEAM) {
      return { x: obstacle.x, top: FIELD.groundY - 120, width: obstacle.width, height: obstacle.height };
    }
    if (obstacle.kind === KIND_KNIFE_SWING) {
      const sway = Math.sin(obstacle.swing) * 34;
      return { x: obstacle.x + sway, top: FIELD.groundY - 170, width: obstacle.width, height: obstacle.height };
    }
    return { x: obstacle.x, top: FIELD.groundY - obstacle.height, width: obstacle.width, height: obstacle.height };
  }

  function turkeyBox() {
    const turkey = state.turkey;
    const height = turkey.sliding ? TURKEY.slideHeight : TURKEY.standHeight;
    return {
      x: TURKEY.x + turkey.xOffset,
      top: FIELD.groundY - turkey.y - height,
      width: TURKEY.width,
      height,
    };
  }

  function boxesOverlap(a, b) {
    return a.x < b.x + b.width && a.x + a.width > b.x && a.top < b.top + b.height && a.top + a.height > b.top;
  }

  function loseLife(events) {
    state.lives -= 1;
    if (state.lives <= 0) return events | EVENT_OVER;
    state.farmerGap = FARMER.startGap * 0.55;
    state.turkey.invulnerable = TURKEY.invulnerable;
    return events | EVENT_HIT;
  }

  /**
   * One fixed step. `controls` is { jump, slide, lean }; in attract mode the
   * turkey steers itself and never loses a life. Returns an event bitmask.
   */
  function step(dt, controls, attract) {
    let events = EVENT_NONE;
    const turkey = state.turkey;
    state.time += dt;

    const speed = Math.min(SPEED.max, SPEED.start + state.distance * SPEED.rampPerMetre);
    state.speed = speed;
    const scroll = speed * PX_PER_METRE * dt;

    // The run itself: distance, score and the farmer slowly falling behind.
    state.distance += speed * dt;
    state.score += speed * dt;
    if (!attract) state.farmerGap = Math.min(FARMER.startGap, state.farmerGap + FARMER.recoverRate * dt);

    const nextStage = stageFor(state.distance);
    if (nextStage !== state.stageIndex) {
      state.stageIndex = nextStage;
      events |= EVENT_STAGE;
    }
    if (state.distance >= ESCAPE_DISTANCE) return events | EVENT_ESCAPED;

    // The turkey: lean, jump, slide, gravity, and the run-cycle clock.
    turkey.xOffset = Math.max(-60, Math.min(60, turkey.xOffset + controls.lean * 220 * dt));
    turkey.sliding = controls.slide && turkey.y === 0;
    if (controls.jump && turkey.y === 0 && !turkey.sliding) {
      turkey.vy = TURKEY.jumpVelocity;
    }
    turkey.y += turkey.vy * dt;
    turkey.vy -= TURKEY.gravity * dt;
    if (turkey.y <= 0) {
      turkey.y = 0;
      turkey.vy = 0;
    }
    turkey.runPhase += dt * (6 + speed * 0.9);
    if (turkey.invulnerable > 0) turkey.invulnerable -= dt;

    // Spawning, paced by distance: the further the run, the denser the farm.
    state.spawnTimer -= dt;
    if (state.spawnTimer <= 0) {
      spawnObstacle();
      const interval = Math.max(
        OBSTACLE.intervalMin,
        OBSTACLE.interval - state.distance * OBSTACLE.intervalShrinkPerMetre,
      );
      state.spawnTimer = interval * random.range(0.85, 1.2);
    }
    state.pickupTimer -= dt;
    if (state.pickupTimer <= 0) {
      spawnPickup();
      state.pickupTimer = PICKUP.interval + random.range(-PICKUP.intervalJitter, PICKUP.intervalJitter);
    }

    // Obstacles scroll left; the swinging knives keep swinging.
    const box = turkeyBox();
    for (const obstacle of state.obstacles) {
      if (!obstacle.active) continue;
      obstacle.x -= scroll;
      obstacle.swing += dt * 2.4;
      if (obstacle.x + obstacle.width < -40) {
        obstacle.active = false;
        continue;
      }
      if (!obstacle.passed && obstacle.x + obstacle.width < box.x) {
        obstacle.passed = true;
        state.score += 2;
      }
      if (turkey.invulnerable > 0) continue;
      if (!boxesOverlap(box, obstacleBox(obstacle))) continue;
      obstacle.active = false;
      if (attract) {
        state.farmerGap = FARMER.startGap;
        continue;
      }
      state.farmerGap -= obstacle.kind === KIND_KNIFE_SWING ? FARMER.knifeCost : FARMER.stumbleCost;
      if (state.farmerGap <= 0) events = loseLife(events);
      else {
        state.turkey.invulnerable = 1.0;
        events |= EVENT_HIT;
      }
    }

    // Pickups scroll left and bob; a touch collects them.
    for (const pickup of state.pickups) {
      if (!pickup.active) continue;
      pickup.x -= scroll;
      pickup.bob += dt * 3;
      if (pickup.x < -40) {
        pickup.active = false;
        continue;
      }
      const centreX = TURKEY.x + turkey.xOffset + TURKEY.width / 2;
      const centreY = FIELD.groundY - turkey.y - TURKEY.standHeight / 2;
      const dx = pickup.x - centreX;
      const dy = pickup.y + Math.sin(pickup.bob) * 4 - centreY;
      if (dx * dx + dy * dy > 48 * 48) continue;
      pickup.active = false;
      const points = pickup.kind === 'corn' ? PICKUP.cornPoints : pickup.kind === 'pumpkin' ? PICKUP.pumpkinPoints : PICKUP.gravyPoints;
      state.score += points;
      state.lastPickupKind = pickup.kind;
      state.lastPickupPoints = points;
      if (pickup.kind === 'corn') state.farmerGap = Math.min(FARMER.startGap, state.farmerGap + PICKUP.cornGapBonus);
      events |= EVENT_PICKUP;
    }

    return events;
  }

  /**
   * A simple autopilot for the title screen and the screenshots: jump the
   * fences and ovens, slide under the swinging knives and beams. An obstacle
   * stays the pilot's concern until its far edge has passed the turkey's
   * back — stopping early is how a turkey stands up into a swinging knife.
   */
  function autoControl() {
    const turkey = state.turkey;
    const box = turkeyBox();
    const front = box.x + box.width;
    let nearest = null;
    let nearestFront = Infinity;
    for (const obstacle of state.obstacles) {
      if (!obstacle.active) continue;
      const bounds = obstacleBox(obstacle);
      const rear = bounds.x + bounds.width;
      if (rear <= box.x - 10) continue;
      const gap = bounds.x - front;
      if (gap < nearestFront) {
        nearest = obstacle;
        nearestFront = gap;
      }
    }
    if (nearest === null || nearestFront > 260) return { jump: false, slide: false, lean: 0 };
    if (SLIDE_KINDS.includes(nearest.kind)) {
      return { jump: false, slide: nearestFront < 200, lean: 0 };
    }
    return { jump: turkey.y === 0 && nearestFront < 230, slide: false, lean: 0 };
  }

  return { state, reset, step, autoControl, stageFor };
}
