import type { HabitatId, Point } from './types';
export const WORLD_W = 390,
  WORLD_H = 1840,
  COLS = 6,
  ROWS = 7;
export const PLOTS: Point[] = [
  [262, 1595],
  [122, 1525],
  [268, 1455],
  [125, 1275],
  [268, 1195],
  [122, 1115],
  [265, 930],
  [122, 850],
  [268, 770],
  [122, 585],
  [268, 505],
  [125, 430],
].map(([x, y]) => ({ x, y }));
export const SPROUT = { x: 195, y: 1705 },
  HEART = { x: 195, y: 285 };
export const STONES = [
  { x: 195, y: 1365, cost: 180, plots: 3 },
  { x: 195, y: 1020, cost: 1100, plots: 6 },
  { x: 195, y: 675, cost: 4800, plots: 9 },
];
export const EDGES = [
  ...Array.from({ length: 11 }, (_, i) => [i, i + 1]),
  [0, 2],
  [3, 5],
  [6, 8],
  [9, 11],
];
export const REGIONS = ['Sunbaked Basin', 'Dusty Terrace', 'Whispering Canyon', 'Highland Summit'];
export const ROMAN = ['I', 'II', 'III', 'IV'];
export const VERSES = [
  'Even the smallest seed remembers the sun.',
  'A little green returns to the old stone.',
  'Listen. The canyon is learning to sing.',
  'Above the clouds, an ancient heart stirs.',
];
export const HABITATS: {
  id: HabitatId;
  name: string;
  cost: number;
  rate: number;
  dew: number;
  bio: number;
  region: number;
  note: string;
}[] = [
  {
    id: 'moss',
    name: 'Moss Bed',
    cost: 15,
    rate: 1,
    dew: 0,
    bio: 8,
    region: 1,
    note: 'A soft green beginning, beaded with dew.',
  },
  {
    id: 'meadow',
    name: 'Wildflower Meadow',
    cost: 50,
    rate: 3,
    dew: 0,
    bio: 14,
    region: 1,
    note: 'A bright little feast for wandering wings.',
  },
  {
    id: 'grove',
    name: 'Tree Grove',
    cost: 180,
    rate: 10,
    dew: 0,
    bio: 24,
    region: 2,
    note: 'A quiet canopy of sheltering branches.',
  },
  {
    id: 'spring',
    name: 'Clear Spring',
    cost: 500,
    rate: 24,
    dew: 0.15,
    bio: 38,
    region: 2,
    note: 'Cool water finds its way home.',
  },
  {
    id: 'hollow',
    name: 'Mushroom Hollow',
    cost: 1400,
    rate: 60,
    dew: 0.3,
    bio: 58,
    region: 3,
    note: 'Little lanterns for the forest floor.',
  },
  {
    id: 'orchard',
    name: 'Sunlit Orchard',
    cost: 4000,
    rate: 160,
    dew: 0,
    bio: 85,
    region: 4,
    note: 'Honey-gold fruit ripens in the sun.',
  },
];
export const habitat = (id: HabitatId) => HABITATS.find((h) => h.id === id)!;
export const LEVEL_MULT = [0, 1, 2, 3.5, 6, 10],
  UPGRADE_COST = [0, 2.5, 6, 15, 35],
  LEVEL_BIO = [0, 0, 6, 18, 36, 64];
export const BLESSINGS = [
  {
    name: 'Warm Watering Can',
    icon: 'water',
    costs: [6, 20, 50],
    note: 'A fuller pour, longer Dew-Kissed waves, and more Dew.',
  },
  {
    name: 'Rich Soil',
    icon: 'moss',
    costs: [12, 30, 70],
    note: 'Nourish all passive Seed growth by 15%, 35%, then 60%.',
  },
  {
    name: 'Pollinator Network',
    icon: 'butterfly',
    costs: [18, 45],
    note: 'Grow the diverse-neighbor bonus to 30%, then 40%.',
  },
  {
    name: 'Lucky Petals',
    icon: 'flower',
    costs: [10, 28, 60],
    note: 'Earn 25%, 55%, then 100% more from Bloom. Tier II adds a Stream Gem.',
  },
  {
    name: 'Rain Caller',
    icon: 'rain',
    costs: [25],
    note: 'Call 30 seconds of gentle rain for double passive growth.',
  },
  {
    name: "Pip's Helping Hand",
    icon: 'pip',
    costs: [15, 40],
    note: 'Pip nurtures every 24s, then 14s. Earn Dew while away.',
  },
];
export const WILDLIFE = [
  ['Meadow Butterflies', 15, 'butterfly', 'Their painted wings follow the first flowers.'],
  ['Dew Beetles', 45, 'beetle', 'A dewdrop makes the most splendid hat.'],
  ['Songbirds', 90, 'bird', 'A little melody tucked between the leaves.'],
  ['Pond Frogs', 145, 'frog', "Patient dreamers at the water's edge."],
  ['Red Foxes', 210, 'fox', 'A copper tail slips through the evening grass.'],
  ['Forest Deer', 280, 'deer', 'Gentle footsteps in the oldest grove.'],
  ['Lantern Fireflies', 350, 'firefly', 'Small stars, too curious to stay in the sky.'],
  ['Sky Crane', 420, 'crane', "A white wing carries the valley's song."],
] as const;
export const DECOR = [
  { name: 'Warm Lantern', cost: 120, bio: 0, icon: 'lantern' },
  { name: 'Cozy Bench', cost: 220, bio: 0, icon: 'bench' },
  { name: 'Birdhouse', cost: 320, bio: 50, icon: 'birdhouse' },
  { name: 'Wind Chime', cost: 480, bio: 110, icon: 'chime' },
];
export const ANCHORS = [
  [113, 1640],
  [276, 1557],
  [112, 1320],
  [278, 1235],
  [112, 974],
  [278, 885],
  [112, 625],
  [278, 470],
].map(([x, y]) => ({ x, y }));
export const GOALS = [
  ['Match 15 gems on the Bloom Board', 20, 3],
  ['Plant your first habitat', 25, 3],
  ['Create a diverse neighbor synergy', 50, 5],
  ['Create a Special Gem', 70, 6],
  ['Upgrade a habitat to Level 2', 100, 8],
  ['Awaken the Terrace Waystone', 180, 10],
  ['Open your first Star Chest', 260, 12],
  ['Awaken the Canyon Waystone', 600, 18],
  ['Awaken the Summit Waystone', 1800, 30],
  ['Awaken the Ancient Heart Tree', 0, 0],
  ['Complete 10 Bloom Rounds', 2400, 35],
  ['Upgrade 6 habitats to Level 5', 4000, 50],
  ['Place 4 Valley Decorations', 5000, 60],
  ['Reach 420 Biodiversity', 6000, 75],
  ['Complete 25 Bloom Rounds', 8000, 100],
  ['Grow all 12 habitats to Level 5', 12000, 150],
] as const;
export const VOICE = [
  'A root, a breath. I remember.',
  'Three small gardens, and already I feel the rain.',
  'The canyon carries your kindness farther than you know.',
  'My hills are green beneath the stars again.',
  'Every empty place has learned a name.',
  'I was never truly lost. Thank you for finding me.',
];
export const GEM_NAMES = ['Dewdrop', 'Sun-Seed', 'Rose Blossom', 'Clover Leaf', 'Plum Berry'];
export const GEM_COLORS = ['#63d5ed', '#f9bd46', '#f18491', '#91ce68', '#b08bdd'];
export const BOOST_COST = { hammer: 6, shuffle: 4, sunbeam: 10 };
export const BOOST_NAMES = { hammer: 'Dew Hammer', shuffle: 'Breeze Shuffle', sunbeam: 'Sunbeam' };
export const compact = (n: number) =>
  n >= 10000 ? `${(n / 1000).toFixed(1)}K` : Math.floor(n).toLocaleString('en-US');
export const clamp = (v: number, a: number, b: number) => Math.max(a, Math.min(b, v));