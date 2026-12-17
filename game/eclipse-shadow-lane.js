// The eclipse lane: a broad indigo shadow band sweeps the market as the
// moon crosses the sun. Inside it you are unseen; in amber sunlight you are
// exposed; WAIT advances the eclipse, so patience literally moves safety.
export function shadowBandAt(t, width = 1024) {
  const cycle = 24; // seconds for one full crossing, learnable like a patrol
  const phase = ((t % cycle) + cycle) % cycle / cycle;
  const centre = -140 + phase * (width + 280);
  const half = 105 + 55 * Math.sin(phase * Math.PI); // widest at totality
  return { centre, left: centre - half, right: centre + half, phase };
}
export function lightAt(x, t) {
  const band = shadowBandAt(t);
  if (x >= band.left && x <= band.right) return 'eclipse'; // safe lane
  const edge = Math.min(Math.abs(x - band.left), Math.abs(x - band.right));
  return edge < 46 ? 'penumbra' : 'sunlight'; // penumbra = slow suspicion
}
export const LIGHT_RULES = {
  eclipse: { fillPerSecond: 0, label: 'IN ECLIPSE — SAFE' },
  penumbra: { fillPerSecond: 9, label: 'PENUMBRA — SLOWLY SEEN' },
  sunlight: { fillPerSecond: 34, label: 'IN SUNLIGHT — SEEN FAST' },
};
export function secondsUntilLane(x, t) {
  for (let s = 0; s <= 24; s += 0.1) if (lightAt(x, t + s) === 'eclipse') return Math.round(s * 10) / 10;
  return 24;
}
