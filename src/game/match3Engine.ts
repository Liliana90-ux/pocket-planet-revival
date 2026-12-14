import { COLS, ROWS } from './constants';
import type { Booster, Gem, GemType, MatchFrame, Outcome, Rng, Round, Special } from './types';

const N = COLS * ROWS;
export function random(r: Rng) {
  r.seed = (Math.imul(r.seed, 1664525) + 1013904223) >>> 0;
  return r.seed / 4294967296;
}
const pick = (r: Rng, n: number) => Math.floor(random(r) * n);
const gem = (r: Rng, type?: number): Gem => ({
  id: r.nextId++,
  type: (type ?? pick(r, 5)) as GemType,
  special: null,
});
const copy = (b: Gem[]) => b.map((g) => ({ ...g }));
export const adjacent = (a: number, b: number) =>
  a >= 0 &&
  b >= 0 &&
  a < N &&
  b < N &&
  Math.abs((a % COLS) - (b % COLS)) + Math.abs(Math.floor(a / COLS) - Math.floor(b / COLS)) === 1;
export type Match = { cells: number[]; special: Special };

export function findMatches(board: Gem[]): Match[] {
  const runs: { cells: number[]; axis: 'row' | 'column' }[] = [];
  for (const axis of ['row', 'column'] as const) {
    const lines = axis === 'row' ? ROWS : COLS,
      len = axis === 'row' ? COLS : ROWS;
    for (let line = 0; line < lines; line++) {
      let run: number[] = [];
      for (let k = 0; k <= len; k++) {
        const i = axis === 'row' ? line * COLS + k : k * COLS + line;
        if (run.length && (k === len || board[i].type !== board[run[0]].type)) {
          if (run.length >= 3) runs.push({ cells: run, axis });
          run = [];
        }
        if (k < len) run.push(i);
      }
    }
  }
  const groups: (typeof runs)[] = [];
  for (const run of runs) {
    const group = [run];
    for (let k = groups.length - 1; k >= 0; k--)
      if (groups[k].some((s) => s.cells.some((i) => run.cells.includes(i))))
        group.push(...groups.splice(k, 1)[0]);
    groups.push(group);
  }
  return groups.map((group) => ({
    cells: [...new Set(group.flatMap((g) => g.cells))],
    special: group.some((g) => g.cells.length >= 5)
      ? 'prism'
      : group.some((g) => g.axis === 'row') && group.some((g) => g.axis === 'column')
        ? 'bomb'
        : group[0].cells.length === 4
          ? group[0].axis
          : null,
  }));
}
export function validMove(board: Gem[], a: number, b: number) {
  if (!adjacent(a, b)) return false;
  if (
    board[a].special === 'prism' ||
    board[b].special === 'prism' ||
    (board[a].special && board[b].special)
  )
    return true;
  if (board[a].type === board[b].type) return false;
  const next = board.slice();
  [next[a], next[b]] = [next[b], next[a]];
  return findMatches(next).some((m) => m.cells.includes(a) || m.cells.includes(b));
}
export function findMove(board: Gem[]): [number, number] | null {
  for (let i = 0; i < N; i++)
    for (const j of [i + 1, i + COLS]) if (validMove(board, i, j)) return [i, j];
  return null;
}
export function friendlyHint(round: Round): [number, number] | null {
  let best: [number, number] | null = null,
    highest = -1;
  for (let a = 0; a < N; a++)
    for (const b of [a + 1, a + COLS]) {
      if (!validMove(round.board, a, b)) continue;
      const board = round.board.slice();
      [board[a], board[b]] = [board[b], board[a]];
      const matches = findMatches(board);
      let value =
        board[a].special === 'prism' ||
        board[b].special === 'prism' ||
        (board[a].special && board[b].special)
          ? 40
          : 0;
      for (const m of matches) {
        value += m.special ? 9 : 0;
        for (const i of m.cells)
          value +=
            1 +
            (round.clay[i] ? 8 : 0) +
            (board[i].type === round.target && round.collected[round.target] < round.targetCount
              ? 3
              : 0) +
            (board[i].special ? 12 : 0);
      }
      if (value > highest) {
        highest = value;
        best = [a, b];
      }
    }
  return best;
}
export function spawnBoard(r: Rng): Gem[] {
  for (let attempt = 0; attempt < 200; attempt++) {
    const b: Gem[] = [];
    for (let i = 0; i < N; i++) {
      const allowed = [0, 1, 2, 3, 4].filter(
        (t) =>
          !(i % COLS >= 2 && b[i - 1].type === t && b[i - 2].type === t) &&
          !(i >= COLS * 2 && b[i - COLS].type === t && b[i - COLS * 2].type === t),
      );
      b.push(gem(r, allowed[pick(r, allowed.length)]));
    }
    if (findMove(b)) return b;
  }
  const fallback = Array.from({ length: N }, (_, i) =>
    gem(r, ((i % COLS) + Math.floor(i / COLS) * 2) % 5),
  );
  fallback[0].special = 'prism';
  return fallback;
}
export function shuffleBoard(board: Gem[], r: Rng): Gem[] {
  for (let k = 0; k < 100; k++) {
    const b = copy(board);
    for (let i = b.length - 1; i > 0; i--) {
      const j = pick(r, i + 1);
      [b[i], b[j]] = [b[j], b[i]];
    }
    if (!findMatches(b).length && findMove(b)) return b;
  }
  return spawnBoard(r);
}
export function createRound(n: number, seed: number, lucky = 0): Round {
  const rng = { seed: seed >>> 0, nextId: 1 },
    board = spawnBoard(rng);
  if (lucky >= 2) board[pick(rng, N)].special = 'row';
  const clayGoal = n === 1 ? 8 : n === 2 ? 10 : Math.min(18, 12 + Math.floor((n - 3) / 2));
  const clay = Array<number>(N).fill(0),
    spots = Array.from({ length: N }, (_, i) => i);
  for (let k = 0; k < clayGoal; k++) {
    const i = spots.splice(pick(rng, spots.length), 1)[0];
    clay[i] = n >= 3 && k < Math.min(4, n - 2) ? 2 : 1;
  }
  const target = (n === 1 ? 2 : n === 2 ? 0 : pick(rng, 5)) as GemType;
  return {
    number: n,
    rng,
    board,
    clay,
    healed: Array(N).fill(false),
    moves: n < 3 ? 16 : 16 + (n % 3),
    score: 0,
    clearedClay: 0,
    collected: [0, 0, 0, 0, 0],
    target,
    targetCount: n === 1 ? 10 : n === 2 ? 12 : Math.min(18, 10 + n),
    clayGoal,
    secondTarget: n >= 5 ? (target + 2) % 5 : -1,
    secondCount: n >= 5 ? 6 : 0,
    status: 'playing',
    stars: 0,
  };
}
function cloneRound(s: Round): Round {
  return {
    ...s,
    board: copy(s.board),
    clay: [...s.clay],
    healed: [...s.healed],
    collected: [...s.collected],
    rng: { ...s.rng },
  };
}
function area(index: number, radius: number) {
  const all: number[] = [];
  for (let i = 0; i < N; i++)
    if (
      Math.abs((i % COLS) - (index % COLS)) <= radius &&
      Math.abs(Math.floor(i / COLS) - Math.floor(index / COLS)) <= radius
    )
      all.push(i);
  return all;
}
function beam(index: number, kind: Special, board: Gem[], type?: number) {
  if (kind === 'bomb') return area(index, 1);
  return board
    .map((g, i) =>
      (kind === 'row' && Math.floor(i / COLS) === Math.floor(index / COLS)) ||
      (kind === 'column' && i % COLS === index % COLS) ||
      (kind === 'prism' && g.type === (type ?? board[index].type))
        ? i
        : -1,
    )
    .filter((i) => i >= 0);
}
function combo(r: Round, a: number, b: number) {
  const A = r.board[a].special,
    B = r.board[b].special,
    indices = new Set<number>([a, b]);
  if (A === 'prism' || B === 'prism') {
    if (A === 'prism' && B === 'prism') return r.board.map((_, i) => i);
    const other = A === 'prism' ? b : a,
      sp = r.board[other].special;
    const counts = [0, 0, 0, 0, 0];
    r.board.forEach((g) => counts[g.type]++);
    const type = sp ? counts.indexOf(Math.max(...counts)) : r.board[other].type;
    r.board.forEach((g, i) => {
      if (g.type === type) {
        if (sp) g.special = sp === 'bomb' ? 'bomb' : pick(r.rng, 2) ? 'row' : 'column';
        indices.add(i);
      }
    });
  } else if (A === 'bomb' && B === 'bomb') {
    area(b, 2).forEach((i) => indices.add(i));
  } else if (A === 'bomb' || B === 'bomb') {
    for (let i = 0; i < N; i++)
      if (
        Math.abs((i % COLS) - (b % COLS)) <= 1 ||
        Math.abs(Math.floor(i / COLS) - Math.floor(b / COLS)) <= 1
      )
        indices.add(i);
  } else {
    beam(b, 'row', r.board)
      .concat(beam(b, 'column', r.board))
      .forEach((i) => indices.add(i));
  }
  return [...indices];
}
function resolve(
  r: Round,
  frames: MatchFrame[],
  forced: number[] = [],
  preferred = -1,
  rush = false,
  consumed: number[] = [],
) {
  for (let cascade = 1; cascade <= 24; cascade++) {
    const groups = findMatches(r.board),
      popped = new Set(forced),
      created = new Map<number, Special>();
    for (const group of groups) {
      group.cells.forEach((i) => popped.add(i));
      if (group.special) {
        const anchor =
          group.cells.includes(preferred) && !r.board[preferred].special
            ? preferred
            : (group.cells.find((i) => !r.board[i].special) ?? group.cells[0]);
        created.set(anchor, group.special);
      }
    }
    if (!popped.size) break;
    const before = copy(r.board),
      beams: MatchFrame['beams'] = [];
    // Set iteration also visits newly added cells, allowing chained special detonations.
    for (const i of popped) {
      const sp = r.board[i].special;
      if (sp) {
        beams.push({ index: i, kind: sp });
        if (!consumed.includes(i)) beam(i, sp, r.board).forEach((k) => popped.add(k));
      }
    }
    let clearedClay = 0;
    const types = [0, 0, 0, 0, 0];
    for (const i of popped) {
      types[r.board[i].type]++;
      r.collected[r.board[i].type]++;
      if (r.clay[i] > 0) {
        r.clay[i]--;
        if (!r.clay[i]) {
          clearedClay++;
          r.clearedClay++;
          r.healed[i] = true;
        }
      }
    }
    for (let x = 0; x < COLS; x++) {
      const survivors: Gem[] = [];
      for (let y = ROWS - 1; y >= 0; y--) {
        const i = y * COLS + x;
        if (created.has(i)) survivors.push({ ...r.board[i], special: created.get(i)! });
        else if (!popped.has(i)) survivors.push(r.board[i]);
      }
      for (let y = ROWS - 1; y >= 0; y--)
        r.board[y * COLS + x] = survivors[ROWS - 1 - y] ?? gem(r.rng);
    }
    r.score += Math.round(popped.size * 55 * (1 + (cascade - 1) * 0.5) + clearedClay * 90);
    frames.push({
      before,
      after: copy(r.board),
      popped: [...popped],
      clay: [...r.clay],
      clearedClay,
      types,
      specials: created.size,
      beams,
      cascade,
      rush,
    });
    forced = [];
    preferred = -1;
    consumed = [];
  }
}
function finish(r: Round, initial: Gem[], frames: MatchFrame[]): Outcome {
  let rush = false,
    shuffled = false;
  if (
    r.clearedClay >= r.clayGoal &&
    r.collected[r.target] >= r.targetCount &&
    (r.secondTarget < 0 || r.collected[r.secondTarget] >= r.secondCount)
  ) {
    if (r.moves > 0) {
      rush = true;
      const spots = Array.from({ length: N }, (_, i) => i),
        chosen: number[] = [];
      for (let i = 0; i < r.moves && spots.length; i++) {
        const k = spots.splice(pick(r.rng, spots.length), 1)[0];
        r.board[k].special = (['row', 'column', 'bomb'] as const)[pick(r.rng, 3)];
        chosen.push(k);
      }
      resolve(r, frames, chosen, -1, true);
    }
    r.moves = 0;
    r.stars = r.score >= 4600 ? 3 : r.score >= 2300 ? 2 : 1;
    r.status = 'won';
  } else if (r.moves === 0) r.status = 'breeze';
  if (findMatches(r.board).length || !findMove(r.board)) {
    r.board = shuffleBoard(r.board, r.rng);
    shuffled = true;
  }
  return { valid: true, initial, frames, round: r, shuffled, rush };
}
export function playMove(s: Round, a: number, b: number): Outcome {
  if (s.status !== 'playing' || !validMove(s.board, a, b))
    return { valid: false, round: s, initial: s.board, frames: [], shuffled: false, rush: false };
  const r = cloneRound(s);
  [r.board[a], r.board[b]] = [r.board[b], r.board[a]];
  r.moves--;
  const initial = copy(r.board),
    frames: MatchFrame[] = [];
  const special =
    r.board[a].special === 'prism' ||
    r.board[b].special === 'prism' ||
    (r.board[a].special && r.board[b].special);
  resolve(r, frames, special ? combo(r, a, b) : [], b, false, special ? [a, b] : []);
  return finish(r, initial, frames);
}
export function useBooster(s: Round, b: Booster, index = 0): Outcome {
  const r = cloneRound(s),
    frames: MatchFrame[] = [];
  if (s.status !== 'playing' || index < 0 || index >= N)
    return { valid: false, initial: s.board, frames, round: s, shuffled: false, rush: false };
  if (b === 'shuffle') r.board = shuffleBoard(r.board, r.rng);
  if (b === 'sunbeam') r.board[index].special = 'bomb';
  const initial = copy(r.board);
  if (b === 'hammer') resolve(r, frames, [index]);
  return finish(r, initial, frames);
}

export function createCozyRound(n: number, seed: number, lucky = 0): Round {
  if (n > 3) return createRound(n, seed, lucky);
  // A short deterministic look-ahead gives the opening chapters a gentle, solvable route.
  // The proof is discarded: players receive an untouched board and choose every move.
  for (let attempt = 0; attempt < 4; attempt++) {
    const initial = createRound(n, (seed + Math.imul(attempt, 2654435761)) >>> 0, lucky);
    let trial = initial;
    for (let turn = 0; turn < 18 && trial.status === 'playing'; turn++) {
      const move = friendlyHint(trial);
      if (!move) break;
      trial = playMove(trial, ...move).round;
    }
    if (trial.status === 'won') return initial;
  }
  return createRound(n, [1, 1, 8][n - 1], lucky);
}
