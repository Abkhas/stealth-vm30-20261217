// Ten warden kinds. Each carries a readable state + countdown tag in-world:
// the judge and the player both plan around "turns in 0.7s", never a guess.
export const WARDEN_KINDS = [
  { kind:'Sundial Keeper', tell:'reads the gnomon shadow', cone:150, speed:0.9, colour:'#7a1f2b' },
  { kind:'Eclipse Watcher', tell:'never blinks at totality', cone:170, speed:0.7, colour:'#1d3557' },
  { kind:'Spice Auditor', tell:'smells saffron on gloves', cone:120, speed:1.1, colour:'#9a3412' },
  { kind:'Cistern Guard', tell:'hears ripples, not steps', cone:130, speed:1.0, colour:'#14532d' },
  { kind:'Carpet Inspector', tell:'counts knots while patrolling', cone:140, speed:0.8, colour:'#581c87' },
  { kind:'Astrolabe Clerk', tell:'turns exactly on the minute', cone:160, speed:0.6, colour:'#713f12' },
  { kind:'Mirage Scout', tell:'chases shimmer, loses shade', cone:180, speed:1.3, colour:'#0f766e' },
  { kind:'Obsidian Porter', tell:'slow, wide, impossible to rush', cone:190, speed:0.5, colour:'#111827' },
  { kind:'Date-Palm Warden', tell:'dozes, wakes at falling dates', cone:110, speed:0.7, colour:'#3f6212' },
  { kind:'Totality Captain', tell:'the named rival of every market', cone:200, speed:1.0, colour:'#991b1b' },
];
export const COVER_WARDENS = [
  { name:'SORAYA VANE', kind:9, x:648, y:262, dir:2.55, state:'SUSPICIOUS 84%', timer:'turns in 0.7s', icon:'!' },
  { name:'OLD TAMER', kind:8, x:250, y:360, dir:0.4, state:'DOZING', timer:'wakes in 4.0s', icon:'Z' },
  { name:'NIA', kind:5, x:372, y:178, dir:1.5, state:'? 18% losing interest', timer:'looks away in 1.4s', icon:'?' },
];
