import {
  ANCHORS,
  BLESSINGS,
  BOOST_COST,
  DECOR,
  EDGES,
  GOALS,
  HABITATS,
  HEART,
  LEVEL_BIO,
  LEVEL_MULT,
  PLOTS,
  REGIONS,
  STONES,
  SPROUT,
  UPGRADE_COST,
  WILDLIFE,
  clamp,
  habitat,
} from './constants';
import { createCozyRound } from './match3Engine';
import { freshSave, loadGame, saveGame, vibrate } from './storage';
import type { Booster, HabitatId, Outcome, Point, SaveData, WorldEvent } from './types';

export class Simulation {
  s: SaveData;
  revision = 0;
  listeners = new Set<() => void>();
  active = false;
  inMatch = false;
  boardBusy = false;
  pouring = false;
  pourTime = 0;
  autoTime = 0;
  wave = 0;
  waveId = 0;
  waveOrigin: Point = SPROUT;
  camera = 1260;
  visibleWorld = 600;
  events: WorldEvent[] = [];
  offline: { seconds: number; seeds: number; dew: number } | null = null;
  lastReveal = { index: -1, at: -5 };
  private hud = 0;
  private saveTimer = 0;
  private helper = 0;
  private dewTimer = 15;
  private eventTimer = 45;
  private harvestTimer = 30;
  private eventId = 0;
  private petTimes = new Map<number, number>();
  constructor(data: SaveData = loadGame()) {
    this.s = data;
    this.offline = this.applyOffline(Date.now());
  }
  subscribe = (cb: () => void) => {
    this.listeners.add(cb);
    return () => {
      this.listeners.delete(cb);
    };
  };
  snapshot = () => this.revision;
  emit() {
    this.revision++;
    this.listeners.forEach((fn) => fn());
  }
  persist() {
    saveGame(this.s);
  }
  begin() {
    this.s.started = true;
    this.active = true;
    if (!this.s.moments.length) this.note('A new seed of hope arrived in Sunbaked Basin.');
    this.persist();
    this.emit();
  }
  get planted() {
    return this.s.plots.filter((p) => p.kind).length;
  }
  get wildlife() {
    return WILDLIFE.filter((w) => this.s.bio >= w[1]).length;
  }
  get can() {
    return [1, 1.6, 2.5, 4][this.s.blessings[0]];
  }
  get lucky() {
    return [1, 1.25, 1.55, 2][this.s.blessings[3]];
  }
  get neighborBonus() {
    return [0.2, 0.3, 0.4][this.s.blessings[2]];
  }
  synergy(i: number) {
    const p = this.s.plots[i];
    return (
      !!p.kind &&
      EDGES.some(([a, b]) => {
        const n = a === i ? b : b === i ? a : -1;
        return n >= 0 && this.s.plots[n].kind && this.s.plots[n].kind !== p.kind;
      })
    );
  }
  rate(offline = false) {
    let seeds = 0.5,
      dew = 0;
    this.s.plots.forEach((p, i) => {
      if (p.kind) {
        const h = habitat(p.kind),
          mul = LEVEL_MULT[p.level] * (this.synergy(i) ? 1 + this.neighborBonus : 1);
        seeds += h.rate * mul;
        dew += h.dew * mul;
      }
    });
    const weather = offline ? 1 : (this.s.dewKissed > 0 ? 1.35 : 1) * (this.s.rain > 0 ? 2 : 1);
    return {
      seeds:
        seeds *
        [1, 1.15, 1.35, 1.6][this.s.blessings[1]] *
        (1 + 0.02 * this.wildlife) *
        (1 + 0.01 * this.s.critters.length) *
        weather,
      dew: dew * weather,
    };
  }
  applyOffline(now: number) {
    const seconds = clamp((now - this.s.savedAt) / 1000, 0, 8 * 3600);
    if (!this.s.started || seconds <= 0) return null;
    const r = this.rate(true),
      seeds = seconds * r.seeds,
      dew = this.s.blessings[5] ? seconds * (r.dew + 1 / (this.s.blessings[5] === 1 ? 24 : 14)) : 0;
    this.s.seeds += seeds;
    this.s.dew += dew;
    this.s.dewKissed = Math.max(0, this.s.dewKissed - seconds);
    this.s.rain = Math.max(0, this.s.rain - seconds);
    this.s.rainCooldown = Math.max(0, this.s.rainCooldown - seconds);
    this.persist();
    return seconds >= 60 && (seeds >= 1 || dew >= 1) ? { seconds, seeds, dew } : null;
  }
  tick(dt: number) {
    if (!this.active || !this.s.started) return;
    dt = clamp(dt, 0, 0.05);
    const s = this.s,
      r = this.rate();
    s.playTime += dt;
    s.seeds += r.seeds * dt;
    s.dew += r.dew * dt;
    s.dewKissed = Math.max(0, s.dewKissed - dt);
    s.rainCooldown = Math.max(0, s.rainCooldown - dt);
    if (s.rain > 0) {
      s.rain = Math.max(0, s.rain - dt);
      if (!s.rain) this.spawnEvent('rainbow');
    }
    this.wave = Math.max(0, this.wave - dt);
    if (this.autoTime > 0) {
      this.autoTime = Math.max(0, this.autoTime - dt);
      if (!this.autoTime) this.stopPour();
    }
    if (this.pouring) {
      this.pourTime += dt;
      s.seeds += 2 * this.can * dt;
      if (this.pourTime >= 2.5) {
        this.bloom();
        this.pourTime -= 2.5;
      }
    }
    if (s.blessings[5]) {
      this.helper += dt;
      if (this.helper >= (s.blessings[5] === 1 ? 24 : 14)) {
        this.bloom(true);
        this.helper = 0;
      }
    }
    this.dewTimer -= dt;
    this.eventTimer -= dt;
    this.harvestTimer -= dt;
    if (this.dewTimer <= 0) {
      this.spawnEvent('dew');
      this.dewTimer = 25 + Math.random() * 10;
    }
    if (this.eventTimer <= 0) {
      const k =
        this.s.critters.length < 5 && Math.random() < 0.28
          ? 'critter'
          : Math.random() < 0.4
            ? 'sparkle'
            : this.isNight
              ? 'star'
              : 'butterfly';
      this.spawnEvent(k);
      this.eventTimer = 50 + Math.random() * 30;
    }
    if (this.harvestTimer <= 0) {
      const p = s.plots.map((p, i) => (p.kind ? i : -1)).filter((i) => i >= 0);
      if (p.length) {
        const i = p[Math.floor(Math.random() * p.length)];
        this.spawnEvent('harvest', PLOTS[i].x, PLOTS[i].y - 35);
      }
      this.harvestTimer = 25 + Math.random() * 25;
    }
    this.events = this.events.filter((e) => (e.age += dt) < e.life);
    this.hud += dt;
    this.saveTimer += dt;
    const hudInterval = this.inMatch ? 1.5 : 0.45;
    if (this.hud >= hudInterval && !this.boardBusy) {
      this.hud = 0;
      this.emit();
    }
    if (this.saveTimer >= 5) {
      this.saveTimer = 0;
      this.persist();
    }
  }
  get isNight() {
    return !this.s.settings.alwaysDay && this.s.playTime % 240 > 125 && this.s.playTime % 240 < 205;
  }
  startPour() {
    this.pouring = true;
    if (this.s.settings.autoPour) this.autoTime = 12;
  }
  stopPour() {
    this.pouring = false;
    this.pourTime = 0;
    this.autoTime = 0;
  }
  bloom(mini = false) {
    this.waveOrigin = mini ? { x: 263, y: 1691 } : SPROUT;
    this.s.seeds += (5 * this.can + 1.5 * this.rate().seeds) * (mini ? 0.5 : 1);
    this.s.dew += !mini && this.s.blessings[0] >= 2 ? 2 : 1;
    this.s.dewKissed = 15 + 5 * this.s.blessings[0];
    this.wave = 1.8;
    this.waveId++;
    vibrate(this.s.settings.haptics && !mini);
    this.emit();
  }
  spawnEvent(
    kind: WorldEvent['kind'],
    x = 110 + Math.random() * 170,
    y = clamp(this.camera + this.visibleWorld * (0.3 + Math.random() * 0.45), 340, 1740),
  ) {
    this.events.push({
      kind,
      id: ++this.eventId,
      x,
      y,
      age: 0,
      life: kind === 'critter' ? 90 : 30,
    });
  }
  collect(id: number) {
    const i = this.events.findIndex((e) => e.id === id);
    if (i < 0) return '';
    const e = this.events.splice(i, 1)[0];
    let text = '';
    if (e.kind === 'critter') {
      const name = ['Bunny', 'Hedgehog', 'Mole', 'Robin', 'Turtle'][this.s.critters.length];
      if (name) {
        this.s.critters.push(name);
        text = `${name} found a home! +1% Seed growth`;
        this.note(text);
      }
    } else if (e.kind === 'dew' || e.kind === 'rainbow') {
      const n = e.kind === 'dew' ? 2 : 8;
      this.s.dew += n;
      text = `${e.kind === 'dew' ? 'Sky Dew' : 'A little rainbow'}: +${n} Dew`;
    } else {
      const n = Math.round(5 + this.rate().seeds * (e.kind === 'star' ? 15 : 6));
      this.s.seeds += n;
      text = `A little treasure! +${n} Seeds`;
    }
    this.emit();
    return text;
  }
  note(text: string) {
    this.s.moments = [{ text, at: Date.now() }, ...this.s.moments].slice(0, 40);
  }
  cost(id: HabitatId) {
    return Math.round(habitat(id).cost * 1.35 ** this.s.plots.filter((p) => p.kind === id).length);
  }
  awardStar(n: number) {
    this.s.stars += n;
    this.s.chestStars += n;
  }
  plant(i: number, id: HabitatId) {
    const p = this.s.plots[i],
      h = habitat(id),
      cost = this.cost(id);
    if (!p || p.kind || Math.floor(i / 3) >= this.s.regions || h.region > this.s.regions)
      return 'This garden is not ready yet.';
    if (this.s.seeds < cost) return `Gather ${Math.ceil(cost - this.s.seeds)} more Seeds.`;
    this.s.seeds -= cost;
    p.kind = id;
    p.level = 1;
    p.invested = cost;
    this.awardBio(i, h.bio);
    if (!p.discovered) {
      this.awardStar(1);
      p.discovered = true;
    }
    this.reveal(i);
    this.note(`${h.name} took root in ${REGIONS[Math.floor(i / 3)]}.`);
    this.s.hints = Math.max(2, this.s.hints);
    this.persist();
    this.emit();
    return null;
  }
  awardBio(i: number, target: number) {
    const p = this.s.plots[i],
      old = this.wildlife;
    this.s.bio += Math.max(0, target - p.peakBioAwarded);
    p.peakBioAwarded = Math.max(p.peakBioAwarded, target);
    for (let j = old; j < this.wildlife; j++)
      this.note(`${WILDLIFE[j][0]} have arrived in your sanctuary.`);
  }
  reveal(i: number, origin: Point = PLOTS[i] ?? SPROUT) {
    this.waveOrigin = origin;
    this.lastReveal = { index: i, at: this.s.playTime };
    this.wave = 1.8;
    this.waveId++;
  }
  upgrade(i: number) {
    const p = this.s.plots[i];
    if (!p?.kind || p.level >= 5) return 'This habitat is fully grown.';
    const h = habitat(p.kind),
      cost = Math.round(h.cost * UPGRADE_COST[p.level]);
    if (this.s.seeds < cost) return `Gather ${Math.ceil(cost - this.s.seeds)} more Seeds.`;
    this.s.seeds -= cost;
    p.invested += cost;
    p.level++;
    this.awardBio(i, h.bio + LEVEL_BIO[p.level]);
    this.reveal(i);
    this.note(`${h.name} grew to Level ${p.level}.`);
    this.persist();
    this.emit();
    return null;
  }
  clear(i: number) {
    const p = this.s.plots[i];
    if (!p.kind) return;
    this.s.seeds += p.invested * 0.5;
    this.note(`${habitat(p.kind).name} made room for a new beginning.`);
    p.kind = null;
    p.level = 0;
    p.invested = 0;
    this.persist();
    this.emit();
  }
  buyBlessing(i: number) {
    const b = BLESSINGS[i],
      level = this.s.blessings[i],
      cost = b.costs[level];
    if (cost === undefined) return 'This blessing is complete.';
    if (this.s.dew < cost) return `Gather ${Math.ceil(cost - this.s.dew)} more Dew.`;
    this.s.dew -= cost;
    this.s.blessings[i]++;
    this.note(`${b.name} reached Tier ${level + 1}.`);
    this.persist();
    this.emit();
    return null;
  }
  placeDecor(i: number, type: number) {
    const d = DECOR[type];
    if (!ANCHORS[i] || this.s.decor[i] !== null) return 'This spot is already decorated.';
    if (this.s.bio < d.bio) return `Needs ${d.bio} Biodiversity.`;
    if (this.s.seeds < d.cost) return `Gather ${Math.ceil(d.cost - this.s.seeds)} more Seeds.`;
    this.s.seeds -= d.cost;
    this.s.decor[i] = type;
    this.note(`A ${d.name.toLowerCase()} brightens the path.`);
    this.persist();
    this.emit();
    return null;
  }
  rain() {
    if (!this.s.blessings[4]) return 'Unlock Rain Caller in Blessings.';
    if (this.s.rainCooldown > 0) return `Rain returns in ${Math.ceil(this.s.rainCooldown)}s.`;
    this.s.rain = 30;
    this.s.rainCooldown = 120;
    this.note('A gentle shower kissed the valley.');
    this.emit();
    return null;
  }
  awaken(i: number) {
    const w = STONES[i];
    if (this.s.regions !== i + 1 || this.planted < w.plots)
      return `Restore ${w.plots} habitats first.`;
    if (this.s.seeds < w.cost) return `Gather ${Math.ceil(w.cost - this.s.seeds)} more Seeds.`;
    this.s.seeds -= w.cost;
    this.s.regions++;
    this.reveal(-1, w);
    this.note(`The way to ${REGIONS[i + 1]} is open.`);
    this.persist();
    this.emit();
    return null;
  }
  awakenHeart() {
    if (this.s.heart) return null;
    if (this.planted < 12 || this.s.bio < 420 || this.s.seeds < 12000 || this.s.dew < 120)
      return 'Restore 12 habitats, reach 420 Bio, and gather the offering.';
    this.s.seeds -= 12000;
    this.s.dew -= 120;
    this.s.heart = true;
    this.reveal(-1, HEART);
    this.note('The Ancient Heart Tree blooms. Your planet is alive.');
    this.persist();
    this.emit();
    return null;
  }
  goalReady() {
    const s = this.s;
    return (
      [
        s.gemsMatched >= 15,
        s.plots.some((p) => p.discovered),
        s.plots.some((_, i) => this.synergy(i)),
        s.specialsMade > 0,
        s.plots.some((p) => p.level >= 2),
        s.regions >= 2,
        s.chests > 0,
        s.regions >= 3,
        s.regions >= 4,
        s.heart,
        s.roundsWon >= 10,
        s.plots.filter((p) => p.level >= 5).length >= 6,
        s.decor.filter((d) => d !== null).length >= 4,
        s.bio >= 420,
        s.roundsWon >= 25,
        s.plots.filter((p) => p.level >= 5).length >= 12,
      ][s.goal] ?? false
    );
  }
  claimGoal() {
    if (!this.goalReady() || !GOALS[this.s.goal]) return false;
    const g = GOALS[this.s.goal];
    this.s.seeds += g[1];
    this.s.dew += g[2];
    this.s.goal++;
    this.note(`Milestone: ${g[0]}.`);
    this.persist();
    this.emit();
    return true;
  }
  chest() {
    if (this.s.chestStars < 5) return null;
    const seeds = Math.max(100, Math.round(this.rate().seeds * 35)),
      dew = 8 + this.s.regions * 2,
      booster = (['hammer', 'shuffle', 'sunbeam'] as const)[Math.floor(Math.random() * 3)];
    this.s.chestStars -= 5;
    this.s.chests++;
    this.s.seeds += seeds;
    this.s.dew += dew;
    this.s.boosters[booster]++;
    this.note(`A Star Chest brought ${seeds} Seeds and a free booster.`);
    vibrate(this.s.settings.haptics);
    this.persist();
    this.emit();
    return { seeds, dew, booster };
  }
  ensureRound(fresh = false) {
    if (!this.s.round || fresh)
      this.s.round = createCozyRound(
        this.s.roundNum,
        Math.floor(Math.random() * 4294967296),
        this.s.blessings[3],
      );
    return this.s.round;
  }
  spendBooster(b: Booster) {
    if (this.s.boosters[b] > 0) this.s.boosters[b]--;
    else if (this.s.dew >= BOOST_COST[b]) this.s.dew -= BOOST_COST[b];
    else return false;
    return true;
  }
  applyOutcome(o: Outcome) {
    if (!o.valid) return;
    const unit = Math.max(1, Math.round(1 + this.rate().seeds * 0.25)) * this.lucky;
    for (const f of o.frames) {
      this.s.seeds += (f.popped.length + f.clearedClay * 3) * unit * (1 + (f.cascade - 1) * 0.5);
      this.s.dew += f.types[0] * 0.25 * this.lucky;
      this.s.gemsMatched += f.popped.length;
      this.s.specialsMade += f.specials;
    }
    this.s.round = o.round;
    this.s.hints = Math.max(1, this.s.hints);
    this.persist();
    this.emit();
  }
  sunReward() {
    return {
      seeds: Math.max(40, Math.round(35 * this.s.roundNum + this.rate().seeds * 18)),
      dew: Math.min(18, 4 + this.s.roundNum),
      stars: this.s.round?.stars ?? 1,
    };
  }
  claimRound() {
    if (this.s.round?.status !== 'won') return;
    const r = this.sunReward();
    this.s.seeds += r.seeds;
    this.s.dew += r.dew;
    this.awardStar(r.stars);
    this.s.roundsWon++;
    this.note(`Bloom Round ${this.s.roundNum} blossomed with ${r.stars} golden stars.`);
    this.s.roundNum++;
    this.s.round = null;
    this.s.dewKissed = 25;
    this.waveOrigin = { x: 195, y: clamp(this.camera + this.visibleWorld * 0.58, 285, 1705) };
    this.wave = 2;
    this.waveId++;
    this.persist();
    this.emit();
  }
  pet(i: number) {
    if (this.s.playTime - (this.petTimes.get(i) ?? -20) < 10) return 'A contented little friend.';
    this.petTimes.set(i, this.s.playTime);
    this.s.seeds += 3;
    this.emit();
    return `${WILDLIFE[i][0]} feel loved. +3 Seeds`;
  }
  petAge(i: number) {
    return this.s.playTime - (this.petTimes.get(i) ?? -20);
  }
  reset() {
    this.s = freshSave();
    this.active = false;
    this.inMatch = false;
    this.boardBusy = false;
    this.offline = null;
    this.stopPour();
    this.events = [];
    this.petTimes.clear();
    this.wave = 0;
    this.lastReveal = { index: -1, at: -5 };
    this.persist();
    this.emit();
  }
  get habitatCount() {
    return HABITATS.filter((h) => this.s.plots.some((p) => p.kind === h.id)).length;
  }
}
export const game = new Simulation();