import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent as RPointer,
} from 'react';
import { GemArt, Icon } from '../art/svgArt';
import { audio } from '../game/audio';
import { BOOST_COST, BOOST_NAMES, GEM_COLORS, GEM_NAMES, clamp, compact } from '../game/constants';
import { adjacent, friendlyHint, playMove, useBooster } from '../game/match3Engine';
import { vibrate } from '../game/storage';
import type { Booster, Gem, MatchFrame, Outcome } from '../game/types';
import { useGame, useUI } from './context';
import { Money, Ornament, Panel } from './shared';
const gemIcons = ['dew', 'seeds', 'flower', 'leaf', 'berry'];
const praise = ['', '', 'Fresh!', 'Lush!', 'Radiant!', 'BLOSSOMING!', 'HARMONY!'];
export function MatchScreen() {
  const g = useGame(),
    ui = useUI(),
    round = g.ensureRound(),
    initial = useRef(round);
  const [board, setBoard] = useState<Gem[]>(() => round.board),
    [clay, setClay] = useState(() => round.clay),
    [busy, setBusy] = useState(false),
    [popped, setPopped] = useState<number[]>([]),
    [selected, setSelected] = useState<number | null>(null),
    [hint, setHint] = useState<number[]>([]),
    [booster, setBooster] = useState<Booster | null>(null),
    [banner, setBanner] = useState(''),
    [invalid, setInvalid] = useState<number[]>([]),
    [bump, setBump] = useState(0),
    [chestOpen, setChestOpen] = useState(false);
  const area = useRef<HTMLDivElement>(null),
    grid = useRef<HTMLDivElement>(null),
    [sizing, setSizing] = useState({ tile: 42, scale: 1 }),
    locked = useRef(false),
    runId = useRef(0),
    alive = useRef(true),
    timers = useRef<Set<number>>(new Set()),
    drag = useRef<{ x: number; y: number; i: number; done: boolean } | null>(null);
  const { tile, scale } = sizing;
  const lastBoard = useRef(board);
  useLayoutEffect(() => {
    const old = lastBoard.current;
    lastBoard.current = board;
    if (!busy || g.s.settings.reducedMotion || old === board || !grid.current) return;
    const previous = new Map(old.map((gem, index) => [gem.id, index]));
    board.forEach((gem, i) => {
      const was = previous.get(gem.id),
        el = grid.current?.querySelector<HTMLElement>(`[data-cell="${i}"]`);
      if (!el) return;
      if (was === undefined) {
        const x = (i % 6) * tile,
          y = Math.floor(i / 6) * tile;
        el.animate(
          [
            {
              transform: `translate3d(${x}px,${y - (1 + Math.floor(i / 6)) * tile}px,0)`,
              opacity: 0.3,
            },
            { transform: `translate3d(${x}px,${y}px,0)`, opacity: 1 },
          ],
          { duration: 220, easing: 'cubic-bezier(.3,.6,.45,1.08)' },
        );
      }
      if (was === undefined || (was % 6 === i % 6 && was < i))
        el.firstElementChild?.animate(
          [
            { transform: 'scale(.96,1.04)' },
            { transform: 'scale(1.065,.94)' },
            { transform: 'scale(1)' },
          ],
          { duration: 160, delay: 150 },
        );
    });
  }, [board, busy, tile, g]);
  const later = (fn: () => void, ms: number) => {
    const id = window.setTimeout(() => {
      timers.current.delete(id);
      if (alive.current) fn();
    }, ms);
    timers.current.add(id);
    return id;
  };
  const wait = (ms: number) => new Promise<void>((ok) => later(ok, ms));
  useEffect(() => {
    alive.current = true;
    const currentTimers = timers.current;
    return () => {
      alive.current = false;
      g.boardBusy = false;
      runId.current++;
      currentTimers.forEach(clearTimeout);
      currentTimers.clear();
    };
  }, [g]);
  useLayoutEffect(() => {
    const resize = () => {
      const b = area.current?.getBoundingClientRect();
      if (!b) return;
      const tile = clamp(Math.floor(Math.min((b.width - 20) / 6, (b.height - 20) / 7)), 36, 58),
        scale = Math.min(1, (b.width - 6) / (tile * 6 + 16), (b.height - 4) / (tile * 7 + 16));
      setSizing({ tile, scale: Math.max(0.2, scale) });
    };
    resize();
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null;
    if (area.current) ro?.observe(area.current);
    window.addEventListener('resize', resize);
    return () => {
      ro?.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);
  useEffect(() => {
    setHint([]);
    if (busy || round.status !== 'playing' || booster) return;
    const id = window.setTimeout(() => setHint(friendlyHint(g.ensureRound()) ?? []), 4000);
    return () => clearTimeout(id);
  }, [board, busy, selected, booster, round.status, g]);
  const position = (i: number) => {
    const box = grid.current?.getBoundingClientRect(),
      fx = ui.fx();
    if (!box || !fx) return null;
    return fx.point(
      box.left + ((i % 6) + 0.5) * tile * scale,
      box.top + (Math.floor(i / 6) + 0.5) * tile * scale,
    );
  };
  const frameFX = (f: MatchFrame) => {
    const fx = ui.fx();
    if (!fx) return;
    if ((f.beams.length || f.popped.length >= 9) && !g.s.settings.reducedMotion)
      grid.current?.animate(
        [
          { transform: 'translateX(0)' },
          { transform: 'translateX(-1.6px)' },
          { transform: 'translateX(1.1px)' },
          { transform: 'translateX(0)' },
        ],
        { duration: 170 },
      );
    f.popped.forEach((i) => {
      const p = position(i);
      if (p) fx.burst(p.x, p.y, GEM_COLORS[f.before[i].type], f.popped.length > 15 ? 4 : 8);
    });
    for (const b of f.beams) {
      const p = position(b.index);
      if (!p) continue;
      if (b.kind === 'bomb') fx.ring(p.x, p.y);
      else if (b.kind === 'prism') {
        f.popped.slice(0, 12).forEach((i, j) => {
          const q = position(i);
          if (q) fx.beam(p.x, p.y, q.x, q.y, GEM_COLORS[j % 5]);
        });
      } else {
        const a = position(b.kind === 'row' ? Math.floor(b.index / 6) * 6 : b.index % 6),
          z = position(b.kind === 'row' ? Math.floor(b.index / 6) * 6 + 5 : 36 + (b.index % 6));
        if (a && z) fx.beam(a.x, a.y, z.x, z.y);
      }
    }
    f.popped.slice(0, 5).forEach((i, j) => {
      const p = position(i),
        key = f.before[i].type === 0 ? 'dew' : 'seeds',
        el = document.querySelector<HTMLElement>(`[data-hud="${key}"]`),
        r = el?.getBoundingClientRect();
      if (!p || !r) return;
      const dest = fx.point(r.left + r.width * 0.5, r.top + r.height / 2);
      later(
        () =>
          fx.orb(p.x, p.y, dest.x, dest.y, key === 'dew' ? '#86deed' : '#f7ce67', () => {
            el?.animate?.(
              [
                { filter: 'brightness(1.55)', transform: 'scale(1.06)' },
                { filter: 'brightness(1)', transform: 'scale(1)' },
              ],
              { duration: g.s.settings.reducedMotion ? 60 : 320 },
            );
          }),
        j * 55,
      );
    });
  };
  const animate = async (o: Outcome) => {
    const run = ++runId.current;
    locked.current = true;
    g.boardBusy = true;
    setBusy(true);
    setSelected(null);
    setHint([]);
    setBooster(null);
    const fast = g.s.settings.reducedMotion;
    g.applyOutcome(o);
    setBoard(o.initial);
    const finish = () => {
      if (run !== runId.current || !alive.current) return;
      setBoard(o.round.board);
      setClay(o.round.clay);
      setPopped([]);
      setBanner('');
      setBusy(false);
      g.boardBusy = false;
      locked.current = false;
      if (o.shuffled) ui.toast('Gentle Breeze! A fresh path to a match.');
      if (o.round.status === 'won') audio.play('fanfare');
    };
    const guard = later(
      () => {
        finish();
        runId.current++;
      },
      6000 + o.frames.length * 850,
    );
    try {
      await wait(fast ? 45 : 180);
      let rushed = false;
      for (const f of o.frames) {
        if (run !== runId.current || !alive.current) return;
        if (f.rush && !rushed) {
          rushed = true;
          setBanner('PETAL RUSH!');
          setBoard(f.before);
          audio.play('fanfare');
          const fx = ui.fx(),
            movesBox = document.querySelector('.moves-left')?.getBoundingClientRect();
          if (fx && movesBox) {
            const origin = fx.point(
              movesBox.left + movesBox.width / 2,
              movesBox.top + movesBox.height / 2,
            );
            f.before.forEach((gem, i) => {
              const dest = position(i);
              if (gem.special && dest)
                fx.orb(origin.x, origin.y, dest.x, dest.y, '#ffe49c', () =>
                  fx.burst(dest.x, dest.y, '#f7d489', 3),
                );
            });
          }
          await wait(fast ? 120 : 650);
        } else if (f.cascade > 1) setBanner(praise[Math.min(6, f.cascade)]);
        setBoard(f.before);
        setPopped(f.popped);
        frameFX(f);
        if (f.beams.length || f.cascade >= 2) vibrate(g.s.settings.haptics);
        audio.play(
          f.beams.some((b) => b.kind === 'prism')
            ? 'prism'
            : f.beams.some((b) => b.kind === 'bomb')
              ? 'bomb'
              : f.beams.length
                ? 'stream'
                : 'match',
          f.cascade,
        );
        if (f.clearedClay) audio.play('clay');
        if (f.beams.length || f.cascade > 2) setBump((v) => v + 1);
        await wait(fast ? 60 : 185);
        if (run !== runId.current) return;
        setClay(f.clay);
        setPopped([]);
        setBoard(f.after);
        await wait(fast ? 75 : 260);
      }
    } finally {
      clearTimeout(guard);
      timers.current.delete(guard);
      finish();
    }
  };
  const swap = (a: number, b: number) => {
    if (locked.current || round.status !== 'playing' || !adjacent(a, b)) return;
    setHint([]);
    setSelected(null);
    const o = playMove(g.ensureRound(), a, b);
    vibrate(g.s.settings.haptics);
    if (!o.valid) {
      locked.current = true;
      g.boardBusy = true;
      setBusy(true);
      setInvalid([a, b]);
      const swapped = [...board];
      [swapped[a], swapped[b]] = [swapped[b], swapped[a]];
      setBoard(swapped);
      audio.play('invalid');
      later(() => {
        setBoard(g.ensureRound().board);
        setInvalid([]);
        later(() => {
          locked.current = false;
          g.boardBusy = false;
          setBusy(false);
        }, 130);
      }, 140);
      return;
    }
    void animate(o);
  };
  const boost = (b: Booster, i = 0) => {
    if (locked.current || round.status !== 'playing') return;
    if (!g.spendBooster(b)) {
      ui.toast(`Needs ${BOOST_COST[b]} Dew, or a free Star Chest refill.`);
      return;
    }
    if (b === 'sunbeam') {
      ui.toast('Sunbeam! Match your new Bloom Bomb.');
    } else if (b === 'shuffle') ui.toast('A gentle breeze rearranges the garden.');
    else audio.play('clay');
    void animate(useBooster(g.ensureRound(), b, i));
  };
  const choose = (i: number) => {
    if (locked.current || round.status !== 'playing') return;
    if (booster) {
      boost(booster, i);
      return;
    }
    if (selected !== null && adjacent(selected, i)) {
      swap(selected, i);
      return;
    }
    setSelected(selected === i ? null : i);
  };
  const pointerDown = (e: RPointer<HTMLDivElement>) => {
    if (locked.current) return;
    const cell = (e.target as Element).closest('[data-cell]');
    if (!cell) return;
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    drag.current = {
      x: e.clientX,
      y: e.clientY,
      i: Number(cell.getAttribute('data-cell')),
      done: false,
    };
  };
  const pointerMove = (e: RPointer<HTMLDivElement>) => {
    const d = drag.current;
    if (!d || d.done || booster) return;
    const dx = e.clientX - d.x,
      dy = e.clientY - d.y;
    if (Math.max(Math.abs(dx), Math.abs(dy)) < 16) return;
    d.done = true;
    swap(d.i, d.i + (Math.abs(dx) > Math.abs(dy) ? (dx > 0 ? 1 : -1) : dy > 0 ? 6 : -6));
  };
  const pointerUp = () => {
    const d = drag.current;
    drag.current = null;
    if (d && !d.done) choose(d.i);
  };
  const restart = () => {
    const r = g.ensureRound(true);
    initial.current = r;
    setBoard(r.board);
    setClay(r.clay);
    setSelected(null);
    setBooster(null);
    setChestOpen(false);
    g.persist();
    g.emit();
  };
  const targetIcon = gemIcons[round.target];
  return (
    <section className="match-screen" aria-label="Bloom Match">
      <header className="match-heading">
        <Icon
          name={banner ? 'pip-happy' : 'pip'}
          size={53}
          className={banner ? 'pip-cheer' : 'pip-peek'}
        />
        <div>
          <span className="eyebrow">BLOOM ROUND {String(round.number).padStart(2, '0')}</span>
          <h2>Bloom Match</h2>
        </div>
        <button
          className="round-button match-help"
          aria-label="How to play Bloom Match"
          onClick={() => ui.open('help')}
        >
          <Icon name="info" size={25} />
        </button>
      </header>
      <div className="round-objectives">
        <div className="moves-left">
          <strong>{round.moves}</strong>
          <span>MOVES</span>
        </div>
        <div className="objective">
          <Icon name="clay" size={29} />
          <span>
            <small>Heal clay</small>
            <b>
              {Math.min(round.clearedClay, round.clayGoal)} / {round.clayGoal}
            </b>
          </span>
        </div>
        <div className="objective">
          {targetIcon === 'berry' ? (
            <svg width="29" height="29" viewBox="0 0 64 64">
              <use href="#ppr-gem-4" />
            </svg>
          ) : (
            <Icon name={targetIcon} size={29} />
          )}
          <span>
            <small>
              {['Dewdrops', 'Sun-Seeds', 'Blossoms', 'Clovers', 'Berries'][round.target]}
            </small>
            <b>
              {Math.min(round.collected[round.target], round.targetCount)} / {round.targetCount}
            </b>
          </span>
        </div>
        {round.secondTarget >= 0 && (
          <div className="second-target" title="Second botanical target">
            <svg width="17" height="17" viewBox="0 0 64 64">
              <use href={`#ppr-gem-${round.secondTarget}`} />
            </svg>
            {Math.min(round.collected[round.secondTarget], round.secondCount)}/{round.secondCount}
          </div>
        )}
      </div>
      <div className="score-line">
        <span>
          {compact(round.score)} <small>PTS</small>
        </span>
        <div className="star-track">
          <i style={{ width: `${Math.min(100, (round.score / 4600) * 100)}%` }} />
          {[0.13, 0.5, 1].map((v, i) => (
            <Icon
              key={i}
              name="star"
              size={17}
              className={round.score < 4600 * v ? 'unlit' : ''}
              style={{ left: `${v * 96}%` }}
            />
          ))}
        </div>
      </div>
      <div className="board-area" ref={area}>
        <div
          className="board-sizing"
          style={{ width: (tile * 6 + 16) * scale, height: (tile * 7 + 16) * scale }}
        >
          <div
            className="board-frame"
            style={{ width: tile * 6 + 16, height: tile * 7 + 16, transform: `scale(${scale})` }}
          >
            <div
              ref={grid}
              className={`gem-grid ${busy ? 'resolving' : ''} ${booster ? 'targeting' : ''}`}
              role="grid"
              aria-label="Six columns by seven rows of botanical gems"
              aria-busy={busy}
              style={{ width: tile * 6, height: tile * 7, '--tile': `${tile}px` } as CSSProperties}
              onContextMenu={(e) => e.preventDefault()}
              onPointerDown={pointerDown}
              onPointerMove={pointerMove}
              onPointerUp={pointerUp}
              onPointerCancel={() => {
                drag.current = null;
              }}
            >
              {clay.map((v, i) => (
                <span
                  key={i}
                  className={`tile-socket ${v ? 'clay layer-' + v : round.healed[i] ? 'healed' : ''} ${((i % 6) + Math.floor(i / 6)) % 2 ? 'alternate' : ''}`}
                  style={{
                    left: (i % 6) * tile,
                    top: Math.floor(i / 6) * tile,
                    width: tile - 1,
                    height: tile - 1,
                  }}
                >
                  {v > 0 && (
                    <svg viewBox="0 0 50 50">
                      <path
                        d={
                          v === 2
                            ? 'M3 2L13 12L8 19L20 27M48 24L36 27L39 39L29 49M15 13L25 4'
                            : 'M4 0L11 10L7 18M48 30L39 34L41 42L35 49'
                        }
                      />
                    </svg>
                  )}
                </span>
              ))}
              {board.map((gem, i) => (
                <button
                  key={gem.id}
                  role="gridcell"
                  data-cell={i}
                  data-type={gem.type}
                  data-special={gem.special ?? ''}
                  aria-label={`${GEM_NAMES[gem.type]}${gem.special ? ' ' + gem.special + ' special' : ''}, row ${Math.floor(i / 6) + 1}, column ${(i % 6) + 1}${clay[i] ? ', cracked clay' : ''}`}
                  aria-selected={selected === i}
                  className={`gem-cell ${selected === i ? 'selected' : ''} ${hint.includes(i) ? 'hinted' : ''} ${popped.includes(i) ? 'popping' : ''} ${invalid.includes(i) ? 'wrong' : ''}`}
                  style={{
                    width: tile,
                    height: tile,
                    transform: `translate3d(${(i % 6) * tile}px,${Math.floor(i / 6) * tile}px,0)`,
                  }}
                  onClick={(e) => {
                    if (e.detail === 0) choose(i);
                  }}
                  onKeyDown={(e) => {
                    const dirs: Record<string, number> = {
                      ArrowRight: 1,
                      ArrowLeft: -1,
                      ArrowDown: 6,
                      ArrowUp: -6,
                    };
                    if (e.key in dirs) {
                      e.preventDefault();
                      if (selected === i) swap(i, i + dirs[e.key]);
                      else if (adjacent(i, i + dirs[e.key]))
                        grid.current
                          ?.querySelector<HTMLButtonElement>(`[data-cell="${i + dirs[e.key]}"]`)
                          ?.focus();
                    }
                  }}
                >
                  <span className="gem-inset">
                    <GemArt gem={gem} />
                  </span>
                </button>
              ))}
            </div>
          </div>
        </div>
        {banner && (
          <div key={banner + bump} className="combo-ribbon">
            {banner}
          </div>
        )}
        {booster && (
          <button className="booster-instruction" onClick={() => setBooster(null)}>
            Tap a gem for {BOOST_NAMES[booster]} <Icon name="close" size={16} />
          </button>
        )}
      </div>
      <div className="booster-rack">
        {(['hammer', 'shuffle', 'sunbeam'] as const).map((b) => (
          <button
            key={b}
            aria-label={`${BOOST_NAMES[b]}, ${g.s.boosters[b] ? g.s.boosters[b] + ' free' : BOOST_COST[b] + ' Dew'}`}
            className={`booster-button ${booster === b ? 'active' : ''}`}
            disabled={busy || round.status !== 'playing'}
            onClick={() => {
              if (b === 'shuffle') boost(b);
              else if (g.s.boosters[b] > 0 || g.s.dew >= BOOST_COST[b]) {
                setBooster(booster === b ? null : b);
                setSelected(null);
              } else ui.toast(`Gather ${BOOST_COST[b]} Dew or open a Star Chest.`);
            }}
          >
            <span className="booster-image">
              <Icon name={b} size={34} />
              <i>
                {g.s.boosters[b] > 0 ? (
                  g.s.boosters[b]
                ) : (
                  <Money amount={BOOST_COST[b]} type="dew" size={10} />
                )}
              </i>
            </span>
            <span>{BOOST_NAMES[b]}</span>
          </button>
        ))}
      </div>
      {!busy && round.status === 'breeze' && (
        <Panel
          title="A little breathing room"
          kicker="NO RUSH, NO PENALTIES"
          icon="shuffle"
          onClose={ui.valley}
          wide
        >
          <div className="reward-body">
            <Icon name="pip" size={71} />
            <p>Your garden keeps every Seed and Dewdrop. Take a breeze, or start fresh.</p>
            <button
              className="green-button full"
              onClick={() => {
                round.moves += 5;
                round.status = 'playing';
                g.persist();
                g.emit();
              }}
            >
              +5 Breeze Moves (Free)
            </button>
            <button className="paper-button full" onClick={restart}>
              Harvest &amp; Fresh Board
            </button>
          </div>
        </Panel>
      )}
      {!busy && round.status === 'won' && (
        <Panel
          title={chestOpen ? 'Your garden thanks you' : 'A blooming success!'}
          kicker={`ROUND ${round.number} COMPLETE`}
          onClose={ui.valley}
          wide
        >
          <div className="reward-body">
            <div className="reward-stars">
              {[1, 2, 3].map((n) => (
                <Icon
                  name="star"
                  size={n === 2 ? 39 : 30}
                  className={n > round.stars ? 'unlit' : ''}
                  key={n}
                />
              ))}
            </div>
            <button
              className={`chest-presentation ${chestOpen ? 'opened' : ''}`}
              aria-label="Open Sun-Chest"
              onClick={() => {
                setChestOpen(true);
                audio.play('fanfare');
              }}
            >
              <Icon name="chest" size={91} />
            </button>
            <h3>Sun-Chest</h3>
            <p>
              {chestOpen
                ? 'A golden harvest for your sanctuary.'
                : 'A little sunshine, tucked away for you.'}
            </p>
            <div className="reward-values">
              <Money amount={g.sunReward().seeds} />
              <Money amount={g.sunReward().dew} type="dew" />
              <Money amount={round.stars} type="star" />
            </div>
            <Ornament />
            <button
              className="green-button full"
              onClick={() => {
                const rewards = g.sunReward();
                g.claimRound();
                audio.play('wave');
                ui.valley();
                ui.toast(
                  `Sun-Chest: +${compact(rewards.seeds)} Seeds, +${rewards.dew} Dew, +${rewards.stars} Stars`,
                );
              }}
            >
              Gather &amp; Return to Valley
            </button>
            <p className="microcopy">Dew-Kissed: 25 seconds of extra growth.</p>
          </div>
        </Panel>
      )}
    </section>
  );
}