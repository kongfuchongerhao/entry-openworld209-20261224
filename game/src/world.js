// SALTFALL ATLAS world data, rewritten in the main session (B route):
// 3600x2600 salt flats, six beacons, twelve fragments, four talkers.
export const WORLD = { w: 3600, h: 2600 };
const L = (id, name, x, y, kind, beacon, blurb) => ({ id, name, x, y, kind, beacon, blurb });
export const LANDMARKS = [
  L('lighthouse', 'Gullspire Lighthouse', 620, 520, 'lighthouse', true, 'Its lamp still turns for ships that sank a century ago.'),
  L('observatory', 'Saltfall Observatory', 2980, 480, 'observatory', true, 'The dome charts stars reflected in the shallows.'),
  L('wreck', 'The Brine Widow (wreck)', 1180, 1500, 'wreck', true, 'A three-masted hull the flats refused to swallow.'),
  L('windmill', 'Nine-Sail Windmill', 2050, 900, 'windmill', true, 'It grinds salt, gossip, and the occasional pearl.'),
  L('shrine', 'Arch of the Low Tide', 760, 2150, 'shrine', true, 'Walk through at dusk and the flats whisper back.'),
  L('market', 'Tarpmarket of Sef', 2380, 1780, 'market', true, 'Everything is for sale except the shade. Shade is free.'),
  L('spires', 'Choir of Crystal Spires', 1620, 420, 'spires', false, 'Wind through the crystal hums in a minor key.'),
  L('bridge', 'The Long Causeway', 1780, 2080, 'bridge', false, 'Nine hundred paces of stone over singing water.'),
];
const N = (name, x, y, color, lines) => ({ name, x, y, color, lines });
export const NPCS = [
  N('Maren the Lamplighter', 700, 610, '#e8b34b', ['Six beacons, cartographer. Light them all and the atlas finishes itself.', 'The skiff is yours. E to board, E to step off. She flies on wet salt.']),
  N('Old Sef, Tarpmerchant', 2440, 1860, '#c96f4a', ['Chart fragments? Twelve of them, scattered like dropped coins.', 'Click anywhere and your route draws itself. Even I cannot sell you that.']),
  N('Pell, Wreck-Diver', 1260, 1590, '#5fb8a6', ['The Widow went down with her atlas open. Rude, but useful.', 'Sprint with Shift. Your lungs are a resource; spend them uphill.']),
  N('Sister Vey of the Arch', 840, 2230, '#b48ce0', ['The tide keeps what it is given. Give it a lit beacon.', 'Press M for the full chart. The world is bigger than your errand.']),
];
export const ROAD = [[620, 520], [1180, 900], [1620, 700], [2050, 900], [2480, 700], [2980, 480],
  [2720, 1240], [2380, 1780], [1780, 2080], [1180, 1960], [760, 2150], [560, 1400], [620, 520]];
export const QUESTS = ['Light the six beacons of the Saltfall', 'Recover the twelve chart fragments',
  'Hear out the four talkers of the flats', 'Return to the Observatory and close the atlas'];
export function buildScatter() {
  let seed = 20261224 >>> 0;
  const rnd = () => { seed = (seed * 1664525 + 1013904223) >>> 0; return seed / 4294967296; };
  const anchors = [[980, 820], [1480, 640], [1900, 1240], [2620, 1080], [3120, 1420], [520, 1280],
    [1040, 1960], [1560, 1780], [2160, 2280], [2860, 2160], [3300, 760], [420, 2380]];
  const fragments = anchors.map(([x, y]) => ({ x, y, taken: false }));
  const scatter = (n, f) => Array.from({ length: n }, f);
  return {
    fragments,
    rocks: scatter(90, () => ({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, r: 8 + rnd() * 26 })),
    palms: scatter(130, () => ({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, s: 0.7 + rnd() * 0.7 })),
    crystals: scatter(46, () => ({ x: 1300 + rnd() * 700, y: 220 + rnd() * 520, s: 0.5 + rnd() })),
    pools: scatter(26, () => ({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, rx: 90 + rnd() * 190, ry: 42 + rnd() * 88 })),
    grass: scatter(420, () => ({ x: rnd() * WORLD.w, y: rnd() * WORLD.h })),
  };
}
