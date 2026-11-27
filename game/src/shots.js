// The screenshot scenes behind ?shot=start|play|kitchen|end. Each one plays the
// real rules forward from a fresh world for a fixed number of steps, steered by
// the world's own autopilot, so the frame is what a short game really looks
// like and the same seed always gives the same frame.

import { STEP } from './config.js';
import { EVENT_ESCAPED, EVENT_OVER } from './world.js';
import {
  SCREEN_OVER_CAUGHT,
  SCREEN_OVER_ESCAPED,
  SCREEN_PLAY,
  SCREEN_TITLE,
} from './render.js';

const START_SECONDS = 6;
const PLAY_SECONDS = 24;
const KITCHEN_SECONDS = 82;
const END_LIMIT_SECONDS = 600;
/**
 * How far ahead, in pixels, the shot pilots look: the play scenes keep all
 * their lives; the end scene's pilot is a hurried player, so the farmer
 * catches the turkey once the kitchen speeds up.
 */
const PLAY_LOOKAHEAD = 230;
/** The end scene's pilot reacts far too late, so the farmer catches the turkey. */
const END_LOOKAHEAD = 30;

/**
 * A pilot with a chosen lookahead: it jumps and slides exactly when the
 * world's autopilot would, but only for obstacles already that close. An
 * obstacle stays the pilot's concern until its far edge has passed the
 * turkey's back, and the swinging knife is judged by where its blade is,
 * not where its rope hangs.
 */
function pilotWithLookahead(world, lookahead) {
  const state = world.state;
  const turkey = state.turkey;
  const front = 220 + turkey.xOffset + 86;
  let nearest = null;
  let nearestDistance = Infinity;
  for (const obstacle of state.obstacles) {
    if (!obstacle.active) continue;
    const left = obstacle.kind === 'knifeSwing' ? obstacle.x + Math.sin(obstacle.swing) * 34 : obstacle.x;
    const rear = left + obstacle.width;
    if (rear <= 220 + turkey.xOffset - 10) continue;
    const gap = left - front;
    if (gap < nearestDistance) {
      nearest = obstacle;
      nearestDistance = gap;
    }
  }
  if (nearest === null || nearestDistance > 260) return { jump: false, slide: false, lean: 0 };
  const slideKinds = ['knifeSwing', 'beam'];
  if (slideKinds.includes(nearest.kind)) {
    return { jump: false, slide: nearestDistance < lookahead, lean: 0 };
  }
  return { jump: turkey.y === 0 && nearestDistance < lookahead, slide: false, lean: 0 };
}

function runFor(world, seconds, lookahead) {
  const steps = Math.round(seconds / STEP);
  for (let index = 0; index < steps; index += 1) {
    const events = world.step(STEP, pilotWithLookahead(world, lookahead), false);
    if (events & (EVENT_OVER | EVENT_ESCAPED)) return events;
  }
  return 0;
}

/**
 * Set `world` to the named scene (start, play, kitchen or end; any other name
 * is start) and return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'kitchen' && name !== 'end') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) {
      world.step(STEP, world.autoControl(), true);
    }
    return { screen: SCREEN_TITLE, best: 0 };
  }
  if (name === 'play') {
    runFor(world, PLAY_SECONDS, PLAY_LOOKAHEAD);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  if (name === 'kitchen') {
    runFor(world, KITCHEN_SECONDS, PLAY_LOOKAHEAD);
    return { screen: SCREEN_PLAY, best: world.state.score };
  }
  const events = runFor(world, END_LIMIT_SECONDS, END_LOOKAHEAD);
  const escaped = (events & EVENT_ESCAPED) !== 0;
  const over = world.state.lives === 0 || escaped;
  return {
    screen: over ? (escaped ? SCREEN_OVER_ESCAPED : SCREEN_OVER_CAUGHT) : SCREEN_PLAY,
    best: world.state.score,
  };
}
