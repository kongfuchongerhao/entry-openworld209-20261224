// SALTFALL ATLAS — world data: one drowned salt-flat archipelago,
// 3600x2600 paces, crossed on foot and by sand-skiff. Six beacons,
// twelve chart fragments, eight named landmarks, four talkers.

export const WORLD = { w: 3600, h: 2600 };

export const LANDMARKS = [
  { id: 'lighthouse', name: 'Gullspire Lighthouse', x: 620, y: 520, kind: 'lighthouse', beacon: true,
    blurb: 'Its lamp still turns for ships that sank a century ago.' },
  { id: 'observatory', name: 'Saltfall Observatory', x: 2980, y: 480, kind: 'observatory', beacon: true,
    blurb: 'The dome charts stars reflected in the shallows.' },
  { id: 'wreck', name: 'The Brine Widow (wreck)', x: 1180, y: 1500, kind: 'wreck', beacon: true,
    blurb: 'A three-masted hull the flats refused to swallow.' },
  { id: 'windmill', name: 'Nine-Sail Windmill', x: 2050, y: 900, kind: 'windmill', beacon: true,
    blurb: 'It grinds salt, gossip, and the occasional pearl.' },
  { id: 'shrine', name: 'Arch of the Low Tide', x: 760, y: 2150, kind: 'shrine', beacon: true,
    blurb: 'Walk through at dusk and the flats whisper back.' },
  { id: 'market', name: 'Tarpmarket of Sef', x: 2380, y: 1780, kind: 'market', beacon: true,
    blurb: 'Everything is for sale except the shade. Shade is free.' },
  { id: 'spires', name: 'Choir of Crystal Spires', x: 1620, y: 420, kind: 'spires', beacon: false,
    blurb: 'Wind through the crystal hums in a minor key.' },
  { id: 'bridge', name: 'The Long Causeway', x: 1780, y: 2080, kind: 'bridge', beacon: false,
    blurb: 'Nine hundred paces of stone over singing water.' },
];

export const NPCS = [
  { name: 'Maren the Lamplighter', x: 700, y: 610, color: '#e8b34b',
    lines: ['Six beacons, cartographer. Light them all and the atlas finishes itself.',
            'The skiff is yours. E to board, E to step off. She flies on wet salt.'] },
  { name: 'Old Sef, Tarpmerchant', x: 2440, y: 1860, color: '#c96f4a',
    lines: ['Chart fragments? Twelve of them, scattered like dropped coins.',
            'Click anywhere and your route draws itself. Even I cannot sell you that.'] },
  { name: 'Pell, Wreck-Diver', x: 1260, y: 1590, color: '#5fb8a6',
    lines: ['The Widow went down with her atlas open. Rude, but useful.',
            'Sprint with Shift. Your lungs are a resource; spend them uphill.'] },
  { name: 'Sister Vey of the Arch', x: 840, y: 2230, color: '#b48ce0',
    lines: ['The tide keeps what it is given. Give it a lit beacon.',
            'Press M for the full chart. The world is bigger than your errand.'] },
];

// Deterministic scatter so every visit (and every screenshot) agrees.
function seeded(seed) {
  let s = seed >>> 0;
  return () => { s = (s * 1664525 + 1013904223) >>> 0; return s / 4294967296; };
}

export function buildScatter() {
  const rnd = seeded(20261224);
  const fragments = [];
  const anchors = [[980, 820], [1480, 640], [1900, 1240], [2620, 1080], [3120, 1420],
    [520, 1280], [1040, 1960], [1560, 1780], [2160, 2280], [2860, 2160], [3300, 760], [420, 2380]];
  for (const [x, y] of anchors) fragments.push({ x, y, taken: false });
  const rocks = [], palms = [], crystals = [], pools = [], grass = [];
  for (let i = 0; i < 90; i++) rocks.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, r: 8 + rnd() * 26, a: rnd() * 6.28 });
  for (let i = 0; i < 130; i++) palms.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, s: 0.7 + rnd() * 0.7, a: rnd() * 6.28 });
  for (let i = 0; i < 46; i++) crystals.push({ x: 1300 + rnd() * 700, y: 220 + rnd() * 520, s: 0.5 + rnd() });
  for (let i = 0; i < 26; i++) pools.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, rx: 90 + rnd() * 190, ry: 42 + rnd() * 88 });
  for (let i = 0; i < 420; i++) grass.push({ x: rnd() * WORLD.w, y: rnd() * WORLD.h, a: rnd() * 6.28 });
  return { fragments, rocks, palms, crystals, pools, grass };
}

// The causeway road: a walked route joining the landmarks, drawn as
// packed pale stone so the eye can follow a journey across the flats.
export const ROAD = [[620, 520], [1180, 900], [1620, 700], [2050, 900], [2480, 700],
  [2980, 480], [2720, 1240], [2380, 1780], [1780, 2080], [1180, 1960], [760, 2150],
  [560, 1400], [620, 520]];

export const QUESTS = [
  'Light the six beacons of the Saltfall',
  'Recover the twelve chart fragments',
  'Hear out the four talkers of the flats',
  'Return to the Observatory and close the atlas',
];
