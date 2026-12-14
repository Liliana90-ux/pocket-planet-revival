import type { Round, SaveData, Settings } from './types';
const KEY = 'pocket-planet-revival-v4';
let memory: string | null = null;
let persistent = true;
export const hasDeviceSave = () => persistent;
export function freshSave(): SaveData {
  const settings: Settings = {
    music: false,
    sfx: false,
    musicVolume: 0.42,
    sfxVolume: 0.58,
    autoPour: false,
    alwaysDay: false,
    reducedMotion:
      typeof matchMedia === 'function' && matchMedia('(prefers-reduced-motion: reduce)').matches,
    haptics: true,
    largeText: false,
    planet: 'Verdant-9',
    pip: 'Pip',
  };
  return {
    version: 4,
    started: false,
    seeds: 0,
    dew: 0,
    bio: 0,
    stars: 0,
    chestStars: 0,
    chests: 0,
    roundNum: 1,
    roundsWon: 0,
    gemsMatched: 0,
    specialsMade: 0,
    goal: 0,
    regions: 1,
    heart: false,
    plots: Array.from({ length: 12 }, () => ({
      kind: null,
      level: 0,
      invested: 0,
      peakBioAwarded: 0,
      discovered: false,
    })),
    blessings: [0, 0, 0, 0, 0, 0],
    boosters: { hammer: 1, shuffle: 1, sunbeam: 1 },
    decor: Array(8).fill(null),
    critters: [],
    moments: [],
    hints: 0,
    playTime: 0,
    savedAt: Date.now(),
    dewKissed: 0,
    rain: 0,
    rainCooldown: 0,
    settings,
    round: null,
  };
}
export const cleanName = (s: string, fallback: string) =>
  s
    .replace(/[<>\u0000-\u001f]/g, '')
    .trim()
    .slice(0, 18) || fallback;
function validRound(r: Round | null): boolean {
  return (
    r === null ||
    !!(
      r &&
      Array.isArray(r.board) &&
      r.board.length === 42 &&
      r.board.every((g) => g && Number.isInteger(g.type) && g.type >= 0 && g.type < 5) &&
      r.clay?.length === 42 &&
      r.collected?.length === 5 &&
      r.healed?.length === 42 &&
      r.rng &&
      Number.isFinite(r.rng.seed) &&
      ['playing', 'won', 'breeze'].includes(r.status)
    )
  );
}
export function loadGame(): SaveData {
  const base = freshSave();
  let raw = memory;
  try {
    raw = localStorage.getItem(KEY) ?? memory;
  } catch {
    persistent = false;
  }
  if (!raw) return base;
  try {
    const data = JSON.parse(raw) as SaveData;
    if (
      data.version !== 4 ||
      data.plots?.length !== 12 ||
      data.blessings?.length !== 6 ||
      data.decor?.length !== 8 ||
      !data.settings
    )
      return base;
    const s = {
      ...base,
      ...data,
      settings: { ...base.settings, ...data.settings },
      boosters: { ...base.boosters, ...data.boosters },
    };
    for (const key of Object.keys(base) as (keyof SaveData)[]) {
      if (typeof base[key] === 'number' && (!Number.isFinite(s[key]) || Number(s[key]) < 0))
        return base;
    }
    if (
      !s.plots.every(
        (p) =>
          p &&
          [null, 'moss', 'meadow', 'grove', 'spring', 'hollow', 'orchard'].includes(p.kind) &&
          p.level >= 0 &&
          p.level <= 5,
      )
    )
      return base;
    if (!s.blessings.every((v, i) => Number.isInteger(v) && v >= 0 && v <= [3, 3, 2, 3, 1, 2][i]))
      return base;
    if (
      !s.plots.every(
        (p) =>
          Number.isFinite(p.invested) &&
          p.invested >= 0 &&
          Number.isFinite(p.peakBioAwarded) &&
          p.peakBioAwarded >= 0,
      )
    )
      return base;
    for (const b of ['hammer', 'shuffle', 'sunbeam'] as const)
      s.boosters[b] = Number.isFinite(s.boosters[b]) ? Math.max(0, Math.floor(s.boosters[b])) : 1;
    for (const k of ['musicVolume', 'sfxVolume'] as const)
      s.settings[k] = Number.isFinite(s.settings[k])
        ? Math.max(0, Math.min(1, s.settings[k]))
        : base.settings[k];
    s.settings.planet = cleanName(s.settings.planet, 'Verdant-9');
    s.settings.pip = cleanName(s.settings.pip, 'Pip');
    s.regions = Math.max(1, Math.min(4, Math.floor(s.regions)));
    s.goal = Math.min(16, s.goal);
    s.moments = Array.isArray(s.moments) ? s.moments.slice(0, 40) : [];
    if (!Array.isArray(s.critters)) s.critters = [];
    if (!validRound(s.round)) s.round = null;
    return s;
  } catch {
    return base;
  }
}
export function saveGame(s: SaveData) {
  s.savedAt = Date.now();
  try {
    memory = JSON.stringify(s);
    localStorage.setItem(KEY, memory);
    persistent = true;
    return true;
  } catch {
    persistent = false;
    return false;
  }
}
export function vibrate(enabled: boolean) {
  if (enabled)
    try {
      navigator.vibrate?.(10);
    } catch {
      /* Optional hardware feedback. */
    }
}