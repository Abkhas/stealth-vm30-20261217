// No free move. WAIT is the patience route and it is priced: advancing the
// eclipse costs par time and sun-coins. Every option names its loss.
export const NEXT_MOVES = [
  { n:1, name:'WAIT 4s — ride the eclipse lane', price:'seen +0% · lose $24 sun-coins + par medal pace' },
  { n:2, name:'DASH NOW — 2.1s in sunlight', price:'Soraya Vane +85% · near-miss or caught' },
  { n:3, name:'BRASS MIRROR — blind her cone', price:'seen +40% · Nia sees the flash, noise 4 tiles' },
];
export const TOOLS = [
  { key:'1', name:'Wait (advance eclipse)', loss:'$6/s sun-coins' },
  { key:'2', name:'Brass mirror', loss:'flash seen +40%' },
  { key:'3', name:'Smoke date', loss:'lose 3rd medal' },
  { key:'4', name:'Saffron cloak', loss:'speed −20%' },
  { key:'5', name:'Borrowed sash', loss:'return it or pay $65' },
  { key:'6', name:'Sundial crank', loss:'lane jumps, guards +10%' },
];
export const OBJECTIVE = { name:'the $720 Sun Coin', value:720, rival:'Captain Soraya Vane' };
