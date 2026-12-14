import assert from 'node:assert/strict';
import { build } from 'esbuild';

// Use the template's existing TypeScript bundler and Node's built-in assertions.
const source = await build({
  stdin: {
    contents: `export * from './src/game/match3Engine'; export * from './src/game/simulation'; export * from './src/game/storage'; export * from './src/game/supportDemo';`,
    resolveDir: process.cwd(),
    loader: 'ts',
  },
  bundle: true,
  platform: 'node',
  format: 'esm',
  write: false,
  logLevel: 'silent',
});
const engine = await import(
  'data:text/javascript;base64,' + Buffer.from(source.outputFiles[0].text).toString('base64')
);
const {
  createRound,
  findMatches,
  findMove,
  playMove,
  validMove,
  useBooster,
  freshSave,
  Simulation,
} = engine;
let moves = 0,
  cascades = 0,
  wins = 0,
  breeze = 0,
  specials = 0;
for (let seed = 1; seed <= 400; seed++) {
  let round = createRound(1 + (seed % 7), seed, seed % 4);
  assert.equal(findMatches(round.board).length, 0);
  assert.ok(findMove(round.board));
  assert.deepEqual(round, createRound(1 + (seed % 7), seed, seed % 4));
  for (let turn = 0; turn < 22; turn++) {
    const move = findMove(round.board);
    assert.ok(move);
    const serialized = JSON.stringify(round);
    const out = playMove(round, ...move);
    assert.equal(JSON.stringify(round), serialized, 'A pure move must not mutate its input');
    assert.ok(out.valid);
    if (turn === 0) assert.deepEqual(out, playMove(round, ...move));
    round = out.round;
    assert.equal(round.board.length, 42);
    assert.equal(new Set(round.board.map((g) => g.id)).size, 42);
    assert.equal(findMatches(round.board).length, 0);
    assert.ok(findMove(round.board), 'Deadlocks must be resolved before returning');
    assert.ok(round.clay.every((c) => c >= 0 && c <= 2));
    moves++;
    cascades += out.frames.length;
    specials += out.frames.reduce((n, f) => n + f.specials, 0);
    if (round.status === 'won') {
      assert.ok(round.stars >= 1 && round.stars <= 3);
      wins++;
      break;
    }
    if (round.status === 'breeze') {
      assert.equal(round.moves, 0);
      round.moves += 5;
      round.status = 'playing';
      breeze++;
    }
  }
}
const fixture = createRound(1, 335);
let guidedTurns = 0;
for (let n = 1; n <= 3; n++) {
  for (let seed = 0; seed < 50; seed++) {
    let r = engine.createCozyRound(n, seed * 31667241);
    while (r.status === 'playing') {
      r = playMove(r, ...engine.friendlyHint(r)).round;
      guidedTurns++;
    }
    assert.equal(r.status, 'won', 'Early boards have a gentle route within their move allowance');
  }
}
console.log(`PASS: 150 gentle opening boards solved in ${(guidedTurns / 150).toFixed(1)} moves on average.`);
const safe = fixture.board.map((g, i) => ({
  ...g,
  type: ((i % 6) + Math.floor(i / 6) * 2) % 4,
  special: null,
}));
for (const [cells, result] of [
  [[0, 1, 2, 3], 'row'],
  [[0, 6, 12, 18], 'column'],
  [[0, 1, 2, 3, 4], 'prism'],
  [[0, 1, 2, 6, 12], 'bomb'],
]) {
  const board = safe.map((g) => ({ ...g }));
  cells.forEach((i) => (board[i].type = 4));
  assert.ok(
    findMatches(board).some((m) => m.special === result),
    `Detect ${result}`,
  );
}
for (const [a, b, min] of [
  ['row', 'column', 12],
  ['bomb', 'column', 24],
  ['bomb', 'bomb', 20],
  ['prism', 'row', 6],
  ['prism', 'bomb', 6],
  ['prism', 'prism', 42],
]) {
  const r = createRound(1, 25);
  r.board[20].special = a;
  r.board[21].special = b;
  assert.ok(validMove(r.board, 20, 21));
  const out = playMove(r, 20, 21);
  assert.ok(out.frames[0].popped.length >= min, `${a}+${b} must detonate`);
}
const hammer = useBooster(fixture, 'hammer', fixture.clay.findIndex(Boolean));
assert.ok(hammer.round.clearedClay >= 1);
assert.equal(hammer.round.moves, fixture.moves);
assert.equal(useBooster(fixture, 'sunbeam', 6).round.board[6].special, 'bomb');
assert.ok(findMove(useBooster(fixture, 'shuffle').round.board));
const rush = createRound(1, 311);
rush.clayGoal = 0;
rush.targetCount = 0;
const rushOut = playMove(rush, ...findMove(rush.board));
assert.ok(rushOut.rush && rushOut.frames.some((f) => f.rush));
assert.equal(rushOut.round.status, 'won');
const sim = new Simulation(freshSave());
sim.s.seeds = 1e8;
sim.s.dew = 1e5;
assert.equal(sim.rate().seeds, 0.5);
assert.equal(sim.plant(0, 'moss'), null);
assert.equal(sim.s.bio, 8);
assert.equal(sim.s.stars, 1);
assert.equal(sim.upgrade(0), null);
assert.equal(sim.s.bio, 14);
const before = sim.s.seeds;
const invested = sim.s.plots[0].invested;
sim.clear(0);
assert.equal(sim.s.seeds, before + invested * 0.5);
sim.plant(0, 'moss');
sim.upgrade(0);
assert.equal(sim.s.bio, 14);
assert.equal(sim.s.stars, 1);
sim.plant(1, 'meadow');
assert.ok(sim.synergy(0) && sim.synergy(1));
sim.plant(2, 'moss');
assert.ok(sim.synergy(2));
assert.equal(sim.awaken(0), null);
assert.equal(sim.s.regions, 2);
for (let i = 3; i < 12; i++) {
  if (i === 6) assert.equal(sim.awaken(1), null);
  if (i === 9) assert.equal(sim.awaken(2), null);
  assert.equal(sim.plant(i, i < 6 ? 'grove' : i < 9 ? 'hollow' : 'orchard'), null);
}
for (let i = 0; i < 12; i++) while (sim.s.plots[i].level < 5) assert.equal(sim.upgrade(i), null);
assert.equal(sim.awakenHeart(), null);
assert.ok(sim.s.heart);
assert.equal(sim.wildlife, 8);
assert.ok(sim.chest());
for (let i = 0; i < 6; i++) {
  while (sim.buyBlessing(i) === null) {}
}
sim.s.started = true;
sim.s.savedAt = Date.now() - 999999999;
const delta = sim.applyOffline(Date.now());
assert.equal(delta.seconds, 8 * 3600);
assert.ok(delta.dew > 0);
sim.s.savedAt = Date.now() + 50000;
assert.equal(sim.applyOffline(Date.now()), null);
assert.equal(engine.simulateSupport(3, false).ok, false);
assert.equal(engine.simulateSupport(3, true).ok, true);
console.log(
  `PASS: 400 deterministic boards, ${moves} moves, ${cascades} cascades, ${specials} specials, ${wins} wins, ${breeze} free extensions.`,
);
console.log(
  'PASS: special combinations, three boosters, Petal Rush, replant protection, all four regions, finale, eight wildlife species, Star Chest, blessings, offline cap, and mock confirmation.',
);
