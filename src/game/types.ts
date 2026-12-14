export type HabitatId = 'moss' | 'meadow' | 'grove' | 'spring' | 'hollow' | 'orchard';
export type Special = 'row' | 'column' | 'bomb' | 'prism' | null;
export type GemType = 0 | 1 | 2 | 3 | 4;
export type Gem = { id: number; type: GemType; special: Special };
export type Booster = 'hammer' | 'shuffle' | 'sunbeam';
export type Point = { x: number; y: number };
export type Plot = {
  kind: HabitatId | null;
  level: number;
  invested: number;
  peakBioAwarded: number;
  discovered: boolean;
};
export type Rng = { seed: number; nextId: number };
export type Round = {
  number: number;
  board: Gem[];
  clay: number[];
  healed: boolean[];
  moves: number;
  score: number;
  clearedClay: number;
  collected: number[];
  target: GemType;
  targetCount: number;
  clayGoal: number;
  secondTarget: number;
  secondCount: number;
  rng: Rng;
  status: 'playing' | 'breeze' | 'won';
  stars: number;
};
export type MatchFrame = {
  before: Gem[];
  after: Gem[];
  popped: number[];
  clay: number[];
  clearedClay: number;
  types: number[];
  specials: number;
  beams: { index: number; kind: Special }[];
  cascade: number;
  rush?: boolean;
};
export type Outcome = {
  valid: boolean;
  initial: Gem[];
  frames: MatchFrame[];
  round: Round;
  shuffled: boolean;
  rush: boolean;
};
export type Settings = {
  music: boolean;
  sfx: boolean;
  musicVolume: number;
  sfxVolume: number;
  autoPour: boolean;
  alwaysDay: boolean;
  reducedMotion: boolean;
  haptics: boolean;
  largeText: boolean;
  planet: string;
  pip: string;
};
export type Moment = { text: string; at: number };
export type SaveData = {
  version: 4;
  started: boolean;
  seeds: number;
  dew: number;
  bio: number;
  stars: number;
  chestStars: number;
  chests: number;
  roundNum: number;
  roundsWon: number;
  gemsMatched: number;
  specialsMade: number;
  goal: number;
  regions: number;
  heart: boolean;
  plots: Plot[];
  blessings: number[];
  boosters: Record<Booster, number>;
  decor: (number | null)[];
  critters: string[];
  moments: Moment[];
  hints: number;
  playTime: number;
  savedAt: number;
  dewKissed: number;
  rain: number;
  rainCooldown: number;
  settings: Settings;
  round: Round | null;
};
export type SheetName =
  | 'build'
  | 'blessings'
  | 'journal'
  | 'settings'
  | 'plot'
  | 'waystone'
  | 'heart'
  | 'chest'
  | 'news'
  | 'support'
  | 'finale'
  | 'offline'
  | 'goals'
  | 'help'
  | null;
export type WorldIntent = {
  kind: 'plot' | 'waystone' | 'heart' | 'pip' | 'animal' | 'anchor' | 'event';
  index: number;
  x: number;
  y: number;
};
export type WorldEvent = Point & {
  id: number;
  kind: 'dew' | 'sparkle' | 'star' | 'butterfly' | 'rainbow' | 'critter' | 'harvest';
  age: number;
  life: number;
};
