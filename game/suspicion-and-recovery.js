// Detection is a ladder, not a switch: suspicion fills by light and cone,
// peaks at 70–99% as a NEAR MISS, and cools inside the eclipse lane while
// the warden searches the ghost — where she thinks you are, not where you are.
import { LIGHT_RULES } from './eclipse-shadow-lane.js';
export function stepSuspicion(suspicion, light, inCone, dt) {
  let rate = LIGHT_RULES[light].fillPerSecond;
  if (inCone && light !== 'eclipse') rate += 42;
  if (light === 'eclipse') rate = -14; // 84% cools to 14% in 5s of shadow
  return Math.max(0, Math.min(100, suspicion + rate * dt));
}
export function gradeFor(peak, seconds, par) {
  if (peak >= 100) return 'CAUGHT';
  if (peak < 20 && seconds <= par) return 'S — UNSEEN';
  if (peak < 45) return 'A — GHOST';
  if (peak < 70) return 'B — SHADOWED';
  return 'C — NEAR MISS, ESCAPED';
}
export const RECOVERY = {
  banner: 'NEAR MISS — the eclipse saved you · watch is WARY',
  ghostLabel: 'SHE THINKS YOU ARE HERE',
  coolLine: 'hide in eclipse 5s: 84% → 14%',
  audioCue: 'a brass scale clinks · heard, not seen',
};
