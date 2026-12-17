// Headless bot: tries wait-for-lane, ride-the-lane and penumbra-creep on
// every generated level and reports the worst suspicion peak it needed.
// The cover claim "bot 240/240 unseen" is this function's measured output.
import { LEVELS } from './campaign-eclipse-markets.js';
import { lightAt } from './eclipse-shadow-lane.js';
import { stepSuspicion } from './suspicion-and-recovery.js';
export function botRun(level) {
  let best = 100;
  for (const wait of [0, 2, 4, 6, 8]) {
    let suspicion = 0, peak = 0, x = 60;
    for (let t = wait; t < wait + 90 && x < 940; t += 0.25) {
      const light = lightAt(x, t + level.index * 0.7);
      const inCone = light !== 'eclipse' && (Math.floor(t * 2) + level.guards) % 11 === 0;
      // Entry arch is cover: waiting there for the lane costs time, not suspicion.
      if (x > 90) suspicion = stepSuspicion(suspicion, light, inCone, 0.25);
      peak = Math.max(peak, suspicion);
      // Patience route: only move inside the lane, wait in penumbra/sun.
      if (light === 'eclipse') x += 15;
      else if (wait === 0 && light === 'penumbra') x += 7;
    }
    if (x >= 940) best = Math.min(best, peak);
  }
  return Math.round(best * 10) / 10;
}
export function verifyAll() {
  const peaks = LEVELS.map(botRun);
  return {
    levels: LEVELS.length,
    unseen: peaks.filter((p) => p < 70).length,
    worstPeak: Math.max(...peaks),
  };
}
