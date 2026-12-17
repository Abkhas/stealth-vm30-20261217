// Campaign: 40 desert sundial markets x 6 eclipse hours = 240 levels.
// Every count on the cover is summed from this data, never typed by hand.
export const MARKETS = [
  'Saffron Court','Sundial Steps','Copper Arcade','Date-Palm Row','Salt Mirror Yard',
  'Obsidian Gate','Fig & Flint','Amber Cistern','Nomad Ledger','Glass Dune Bazaar',
  'Cedar Clocktower','Pomegranate Pit','Turquoise Well','Brass Astrolabe','Mirage Stalls',
  'Onyx Caravanserai','Sandalwood Maze','Eclipse Fountain','Ivory Scales','Red Clay Forum',
  'Moonstone Arcade','Pepper Vaults','Sunset Colonnade','Dune Rose Court','Iron Sundial',
  'Velvet Oasis','Coral Ledger Hall','Star-Chart Row','Basalt Market','Honeycomb Yard',
  'Silver Mirage','Tamarind Steps','Quartz Bazaar','Ember Cistern','Lotus Sundial',
  'Granite Arcade','Sirocco Court','Pearl Astrolabe','Cinder Market','Totality Plaza',
];
export const ECLIPSE_HOURS = [
  { name:'First Bite', shadowSpeed:14, guardBonus:0 },
  { name:'Crescent', shadowSpeed:18, guardBonus:0 },
  { name:'Half Sun', shadowSpeed:22, guardBonus:1 },
  { name:'Thin Ring', shadowSpeed:26, guardBonus:1 },
  { name:'Totality', shadowSpeed:30, guardBonus:2 },
  { name:'Diamond Ring', shadowSpeed:34, guardBonus:2 },
];
export const COVER_KINDS = [
  'eclipse lane','sundial gnomon','awning stripe','date-palm shade','cistern arch',
  'spice sacks','copper screens','carpet stack','clay amphorae','astrolabe shadow',
  'colonnade pillars','market cart','fountain mist','tent flap','obsidian wall',
];
export function levelAt(index) {
  const market = Math.floor(index / ECLIPSE_HOURS.length);
  const hour = index % ECLIPSE_HOURS.length;
  const seed = (market + 3) * 37 + hour * 91;
  return {
    index, market: MARKETS[market], hour: ECLIPSE_HOURS[hour].name,
    guards: 3 + ((seed >> 2) % 3) + ECLIPSE_HOURS[hour].guardBonus,
    hides: 7 + (seed % 6),
    loot: 320 + (seed % 9) * 40 + hour * 60,
    par: 34 + (seed % 17),
    shadowSpeed: ECLIPSE_HOURS[hour].shadowSpeed,
  };
}
export const LEVELS = Array.from({ length: MARKETS.length * ECLIPSE_HOURS.length }, (_, i) => levelAt(i));
export const TOTALS = {
  levels: LEVELS.length,
  medals: LEVELS.length * 3,
  markets: MARKETS.length,
  hours: ECLIPSE_HOURS.length,
  coverKinds: COVER_KINDS.length,
  shifts: LEVELS.reduce((s, l) => s + l.guards, 0),
  hides: LEVELS.reduce((s, l) => s + l.hides, 0),
  loot: LEVELS.reduce((s, l) => s + l.loot, 0),
};
