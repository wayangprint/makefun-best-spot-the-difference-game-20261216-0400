// The six glass reef chambers. Every chamber is data: a palette, a cast of
// props placed by hand, and the differences — each difference points at one
// prop and describes how the shifted panel changes it (recolour, hide, grow,
// turn, or an extra prop that only the shifted tide carries). Coordinates
// live in a 480x360 picture; the renderer draws both panels from this data,
// so a difference can never drift away from its hotspot.

const P = (k, x, y, s, c, extra = {}) => ({ k, x, y, s, c, ...extra });
const D = (label, x, y, prop, change, r = 30) => ({ label, x, y, prop, change, r });

// Deterministic filler (small plants, pebbles, bubbles) so each chamber
// feels crowded without hand-placing every blade. Seeded per chamber.
export function filler(seed, count, palette) {
  let state = seed * 2654435761 % 4294967296;
  const next = () => (state = (state * 1664525 + 1013904223) % 4294967296) / 4294967296;
  const kinds = ['kelp', 'anemone', 'rock', 'bubble', 'shell'];
  const out = [];
  for (let i = 0; i < count; i++) {
    const k = kinds[Math.floor(next() * kinds.length)];
    out.push(P(k, 18 + next() * 444, k === 'bubble' ? 30 + next() * 200 : 292 + next() * 52,
      0.35 + next() * 0.5, palette.filler[Math.floor(next() * palette.filler.length)],
      { flip: next() > 0.5 ? -1 : 1, faint: true }));
  }
  return out;
}

export const SCENES = [
  {
    id: 'nursery', name: 'Coral Nursery', sub: 'Chamber 1 · the tide is gentle here',
    time: 120, seed: 11,
    palette: { top: '#0b5e74', bottom: '#06384d', sand: '#d9c08a', glow: '#7fe7dc', filler: ['#1d8a7a', '#2aa198', '#c96f4a'] },
    props: [
      P('coral', 62, 306, 1.5, '#ff7e67'), P('coral', 418, 310, 1.7, '#ff9e7d', { flip: -1 }),
      P('kelp', 118, 318, 1.6, '#2fae72'), P('kelp', 368, 320, 1.4, '#35b57f', { flip: -1 }),
      P('fish', 150, 108, 1.1, '#ffb340'), P('fish', 248, 76, 0.9, '#ff8fab', { flip: -1 }),
      P('fish', 338, 128, 1.0, '#4cc9f0'), P('fish', 96, 176, 0.8, '#ffd166', { flip: -1 }),
      P('turtle', 268, 196, 1.25, '#3a9d6e'), P('crab', 176, 322, 1.1, '#e4572e'),
      P('oyster', 316, 326, 1.2, '#b089c9', { pearl: false }), P('star', 428, 272, 1.0, '#f4a261'),
      P('star', 52, 238, 0.85, '#e76f51'), P('bubble', 206, 150, 1.0, '#bdeffc'),
      P('bubble', 392, 66, 0.8, '#bdeffc'), P('seahorse', 452, 168, 1.0, '#f2c14e'),
      P('anemone', 228, 324, 1.2, '#ef6f9c'), P('shell', 128, 336, 1.0, '#f6d8b8'),
      P('rock', 30, 332, 1.3, '#5b7a8c'), P('rock', 452, 334, 1.2, '#52707f'),
      P('jelly', 196, 52, 0.8, '#cdb4f6'), P('fish', 410, 206, 0.75, '#90e0a8'),
    ],
    diffs: [
      D('The orange fish turned violet', 150, 108, 4, { c: '#9b5de5' }),
      D('A pearl appeared in the oyster', 316, 326, 10, { pearl: true }),
      D('The starfish spun around', 428, 272, 11, { rot: 72 }),
      D('One bubble cluster vanished', 206, 150, 13, { hide: true }),
      D('The crab lost its raised claw', 176, 322, 9, { claw: false }),
    ],
  },
  {
    id: 'kelp', name: 'Kelp Cathedral', sub: 'Chamber 2 · light falls like stained glass',
    time: 115, seed: 23,
    palette: { top: '#0a6e5c', bottom: '#04382f', sand: '#cdb87e', glow: '#a7f3c9', filler: ['#177a5b', '#1f9d74', '#d9a441'] },
    props: [
      P('kelp', 44, 322, 2.2, '#1f9d74'), P('kelp', 104, 326, 1.9, '#27b083', { flip: -1 }),
      P('kelp', 392, 324, 2.1, '#1c8f6a'), P('kelp', 448, 320, 1.8, '#2bb673', { flip: -1 }),
      P('kelp', 238, 330, 1.5, '#35b57f'), P('fish', 168, 92, 1.0, '#ffd166'),
      P('fish', 300, 140, 0.9, '#ff8fab', { flip: -1 }), P('fish', 356, 72, 0.8, '#4cc9f0'),
      P('seahorse', 196, 210, 1.15, '#f2c14e'), P('seahorse', 330, 248, 0.95, '#e88ca0', { flip: -1 }),
      P('anchor', 128, 306, 1.3, '#6c7a89'), P('chest', 288, 322, 1.25, '#8a5a33'),
      P('star', 72, 262, 0.9, '#f4a261'), P('bubble', 252, 66, 0.9, '#c8f7e3'),
      P('bubble', 140, 168, 0.75, '#c8f7e3'), P('shell', 420, 338, 1.0, '#f6d8b8'),
      P('crab', 368, 330, 0.95, '#e4572e'), P('anemone', 186, 330, 1.1, '#ef6f9c'),
      P('jelly', 84, 70, 0.85, '#a7f3c9'), P('fish', 226, 168, 0.7, '#90e0a8', { flip: -1 }),
      P('rock', 24, 336, 1.2, '#4c6b5d'), P('rock', 462, 338, 1.1, '#456355'),
    ],
    diffs: [
      D('The treasure chest lid opened', 288, 322, 11, { open: true }),
      D('A seahorse changed its curl', 196, 210, 8, { flip: -1 }),
      D('The anchor rope snapped away', 128, 306, 10, { rope: false }),
      D('The pink fish grew a stripe', 300, 140, 6, { stripe: true }),
      D('The starfish moved up the kelp', 72, 262, 12, { dy: -34 }),
    ],
  },
  {
    id: 'grotto', name: 'Pearl Grotto', sub: 'Chamber 3 · every shell keeps a secret',
    time: 110, seed: 37,
    palette: { top: '#3b2d6e', bottom: '#191238', sand: '#b8a6d9', glow: '#e0c3fc', filler: ['#5a4a9e', '#7b6cc4', '#c96f9e'] },
    props: [
      P('rock', 52, 318, 1.9, '#4a3f7d'), P('rock', 430, 320, 2.0, '#443a75'),
      P('oyster', 108, 324, 1.3, '#b089c9', { pearl: false }), P('oyster', 238, 332, 1.5, '#9d7bc0'),
      P('oyster', 366, 324, 1.25, '#c09bd6'), P('coral', 168, 312, 1.4, '#c96f9e'),
      P('coral', 316, 314, 1.3, '#e08bb8', { flip: -1 }), P('fish', 140, 96, 0.95, '#e0c3fc'),
      P('fish', 262, 70, 0.85, '#8ecae6', { flip: -1 }), P('fish', 378, 118, 1.0, '#ffb3c6'),
      P('jelly', 206, 140, 1.0, '#cdb4f6'), P('jelly', 88, 186, 0.8, '#ffc8dd'),
      P('jelly', 424, 196, 0.85, '#bde0fe'), P('star', 196, 282, 0.95, '#ffd6a5'),
      P('bubble', 322, 190, 0.9, '#e6dcff'), P('bubble', 158, 222, 0.7, '#e6dcff'),
      P('crab', 292, 330, 1.0, '#d96c47'), P('shell', 66, 340, 1.0, '#f1e3ff'),
      P('anemone', 428, 330, 1.1, '#ef6f9c'), P('seahorse', 338, 252, 0.9, '#f2c14e'),
      P('fish', 52, 120, 0.7, '#90e0a8'), P('kelp', 462, 326, 1.3, '#5a4a9e'),
    ],
    diffs: [
      D('The middle oyster lost its pearl', 238, 332, 3, { pearl: false }, 32),
      D('A jellyfish dimmed to grey', 206, 140, 10, { c: '#8d99ae' }),
      D('The left oyster grew a pearl', 108, 324, 2, { pearl: true }),
      D('A coral branch turned teal', 316, 314, 6, { c: '#2ec4b6' }),
      D('The pink fish grew a white stripe', 378, 118, 9, { stripe: true }),
      D('One bubble cluster doubled', 322, 190, 14, { n: 7 }),
    ],
  },
  {
    id: 'observatory', name: 'Sunken Observatory', sub: 'Chamber 4 · brass, glass and old star charts',
    time: 105, seed: 41,
    palette: { top: '#14506e', bottom: '#0a2c42', sand: '#c9b083', glow: '#ffe3a3', filler: ['#2a7a8c', '#8a6d3b', '#3f8f7a'] },
    props: [
      P('porthole', 96, 104, 1.5, '#b08d4f'), P('porthole', 384, 104, 1.5, '#b08d4f'),
      P('porthole', 240, 78, 1.15, '#c9a45c'), P('gear', 160, 216, 1.1, '#a67c44'),
      P('gear', 330, 226, 0.9, '#8a6d3b'), P('bottle', 84, 300, 1.2, '#2a9d8f'),
      P('bottle', 404, 304, 1.05, '#21867a', { flip: -1 }), P('key', 246, 300, 1.15, '#e9c46a'),
      P('chest', 150, 326, 1.2, '#7a4e2d'), P('anchor', 356, 316, 1.2, '#5d6d7e'),
      P('fish', 196, 140, 0.9, '#ffb340'), P('fish', 300, 156, 0.8, '#ff8fab', { flip: -1 }),
      P('turtle', 240, 196, 1.0, '#3a9d6e'), P('bubble', 128, 170, 0.8, '#d6f2ff'),
      P('bubble', 420, 196, 0.75, '#d6f2ff'), P('star', 52, 252, 0.9, '#f4a261'),
      P('shell', 300, 338, 1.0, '#f6d8b8'), P('crab', 448, 330, 0.9, '#e4572e'),
      P('kelp', 28, 324, 1.5, '#2a7a5c'), P('kelp', 462, 326, 1.4, '#2a7a5c', { flip: -1 }),
      P('jelly', 240, 250, 0.7, '#ffe3a3'), P('coral', 210, 330, 1.0, '#e07a5f'),
    ],
    diffs: [
      D('A porthole lamp went dark', 96, 104, 0, { lamp: false }, 34),
      D('The brass gear lost a tooth ring', 160, 216, 3, { teeth: 6 }),
      D('The golden key flipped over', 246, 300, 7, { flip: -1 }),
      D('A bottle message appeared', 404, 304, 6, { note: true }),
      D('The turtle shell pattern shifted', 240, 196, 12, { spots: 3 }, 34),
      D('The chest clasp turned silver', 150, 326, 8, { clasp: '#cfd8dc' }),
    ],
  },
  {
    id: 'ballroom', name: 'Jellyfish Ballroom', sub: 'Chamber 5 · the dancers never repeat a step',
    time: 100, seed: 53,
    palette: { top: '#4a1e5c', bottom: '#220b33', sand: '#9d7bb8', glow: '#ffb3e2', filler: ['#6d3b8e', '#8e4a9e', '#c96f9e'] },
    props: [
      P('jelly', 80, 84, 1.2, '#ff9ecb'), P('jelly', 176, 60, 1.0, '#cdb4f6'),
      P('jelly', 272, 88, 1.25, '#8ecae6'), P('jelly', 372, 62, 1.05, '#ffc8dd'),
      P('jelly', 438, 122, 0.95, '#bde0fe'), P('jelly', 128, 168, 0.9, '#a7f3c9'),
      P('jelly', 322, 176, 0.9, '#ffd6a5'), P('fish', 220, 150, 0.85, '#ffb340'),
      P('fish', 60, 228, 0.8, '#4cc9f0', { flip: -1 }), P('fish', 420, 238, 0.85, '#ff8fab'),
      P('coral', 66, 314, 1.5, '#e08bb8'), P('coral', 414, 316, 1.5, '#c96f9e', { flip: -1 }),
      P('anemone', 160, 328, 1.25, '#ef6f9c'), P('anemone', 320, 330, 1.2, '#b565d8'),
      P('oyster', 240, 330, 1.35, '#b089c9'), P('star', 108, 278, 0.9, '#ffd6a5'),
      P('star', 376, 282, 0.9, '#f4a261'), P('bubble', 240, 226, 0.85, '#ffe0f2'),
      P('bubble', 186, 262, 0.65, '#ffe0f2'), P('seahorse', 282, 262, 0.9, '#f2c14e'),
      P('crab', 200, 336, 0.9, '#d96c47'), P('shell', 452, 340, 0.95, '#f1e3ff'),
    ],
    diffs: [
      D('The blue jellyfish turned mint', 272, 88, 2, { c: '#7fe7c4' }, 34),
      D('A dancer lost her spots', 80, 84, 0, { spots: 0 }, 34),
      D('The oyster pearl vanished', 240, 330, 14, { pearl: false }),
      D('An anemone closed up', 160, 328, 12, { closed: true }),
      D('The seahorse drifted left', 282, 262, 19, { dx: -36 }),
      D('A starfish turned rose', 376, 282, 16, { c: '#ef6f9c' }),
      D('One bubble cluster vanished', 240, 226, 17, { hide: true }),
    ],
  },
  {
    id: 'trench', name: 'BOSS · The Leviathan Trench', sub: 'Final chamber · something huge is watching',
    time: 95, seed: 67, boss: true,
    palette: { top: '#0d1b2e', bottom: '#04080f', sand: '#5d6d7e', glow: '#7fe7dc', filler: ['#1b3a4b', '#24505e', '#6d3b8e'] },
    props: [
      P('leviathan', 228, 104, 1.55, '#1d425f'), P('angler', 92, 196, 1.2, '#2a4a66'),
      P('angler', 392, 210, 1.1, '#24425c', { flip: -1 }), P('jelly', 160, 92, 0.85, '#7fe7dc'),
      P('jelly', 336, 78, 0.8, '#cdb4f6'), P('coral', 58, 316, 1.4, '#7b4a8e'),
      P('coral', 424, 318, 1.45, '#8e4a7a', { flip: -1 }), P('chest', 240, 328, 1.3, '#6e4525'),
      P('key', 150, 322, 1.0, '#e9c46a'), P('oyster', 330, 330, 1.2, '#8d7bb8'),
      P('fish', 196, 238, 0.8, '#4cc9f0'), P('fish', 292, 252, 0.75, '#ff8fab', { flip: -1 }),
      P('star', 104, 282, 0.85, '#ffd6a5'), P('bubble', 240, 180, 0.8, '#bdeffc'),
      P('bubble', 64, 130, 0.7, '#bdeffc'), P('bubble', 428, 140, 0.7, '#bdeffc'),
      P('crab', 196, 336, 0.95, '#b84a2e'), P('anemone', 382, 334, 1.05, '#9d4a7a'),
      P('anchor', 44, 262, 1.0, '#455a6b'), P('shell', 452, 338, 0.95, '#cbb8d9'),
      P('seahorse', 130, 250, 0.85, '#c9a44e'), P('rock', 462, 330, 1.3, '#2c3e50'),
    ],
    diffs: [
      D('The leviathan opened its eye', 402, 98, 0, { eye: true }, 36),
      D('An angler lure went dark', 133, 155, 1, { lure: false }, 30),
      D('The other angler lure brightened', 355, 173, 2, { lure: 'bright' }, 30),
      D('The chest lid creaked open', 240, 328, 7, { open: true }),
      D('A jellyfish lost its glow spots', 160, 92, 3, { spots: 0 }),
      D('The golden key sank lower', 150, 322, 8, { dy: 16 }),
      D('The blue fish grew a stripe', 196, 238, 10, { stripe: true }),
      D('One bubble cluster vanished', 64, 130, 14, { hide: true }),
    ],
  },
];

// Defaults the shifted panel overrides; the calm panel shows these.
export const PROP_DEFAULTS = {
  pearl: true, claw: true, rope: true, open: false, stripe: false,
  lamp: true, teeth: 9, note: false, spots: 5, clasp: '#e9c46a',
  closed: false, eye: false, lure: true, n: 4, rot: 0, dx: 0, dy: 0, hide: false,
};

export function propFor(scene, index, shifted) {
  const base = { ...PROP_DEFAULTS, ...scene.props[index] };
  if (!shifted) return base;
  const diff = scene.diffs.find((d) => d.prop === index);
  return diff ? { ...base, ...diff.change } : base;
}
