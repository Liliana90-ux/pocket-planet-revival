import { useEffect, useRef, useState } from 'react';
import { Icon } from '../art/svgArt';
import { GOALS, compact } from '../game/constants';
import { audio } from '../game/audio';
import { useGame, useUI } from './context';
function RollingNumber({ value, reduced }: { value: number; reduced: boolean }) {
  const el = useRef<HTMLElement>(null),
    shown = useRef(value);
  useEffect(() => {
    if (!el.current) return;
    const start = shown.current,
      begin = performance.now();
    let frame = 0;
    const draw = (now: number) => {
      const t = reduced ? 1 : Math.min(1, (now - begin) / 220);
      shown.current = start + (value - start) * (1 - (1 - t) ** 3);
      if (el.current) el.current.textContent = compact(shown.current);
      if (t < 1) frame = requestAnimationFrame(draw);
    };
    frame = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(frame);
  }, [value, reduced]);
  return <b ref={el}>{compact(value)}</b>;
}
export function Hud() {
  const g = useGame(),
    ui = useUI(),
    [collapsed, setCollapsed] = useState(false),
    s = g.s;
  return (
    <header className="game-hud">
      <div className="resource-row">
        <div
          className="resource-pill seed-counter"
          data-hud="seeds"
          aria-label={`${compact(s.seeds)} Seeds`}
        >
          <Icon name="seeds" size={29} />
          <span>
            <RollingNumber value={Math.floor(s.seeds)} reduced={s.settings.reducedMotion} />
            <small>+{g.rate().seeds.toFixed(1)}/s</small>
          </span>
        </div>
        <div className="resource-pill" data-hud="dew" title="Dew">
          <Icon name="dew" size={25} />
          <RollingNumber value={Math.floor(s.dew)} reduced={s.settings.reducedMotion} />
        </div>
        <div className="resource-pill" data-hud="bio" title="Biodiversity">
          <Icon name="bio" size={27} />
          <RollingNumber value={Math.floor(s.bio)} reduced={s.settings.reducedMotion} />
        </div>
        <button
          className={`chest-counter ${s.chestStars >= 5 ? 'ready' : ''}`}
          aria-label={`Star Chest, ${s.chestStars} of 5 stars`}
          onClick={() => ui.open('chest')}
        >
          <Icon name="chest" size={36} />
          <span>
            <Icon name="star" size={13} />
            {Math.min(5, s.chestStars)}/5
          </span>
        </button>
      </div>
      <div className={`goal-strip ${g.goalReady() ? 'ready' : ''}`}>
        <button
          onClick={() => {
            if (g.goalReady()) {
              const goal = GOALS[s.goal];
              g.claimGoal();
              audio.play('fanfare');
              ui.toast(`Milestone claimed: +${compact(goal[1])} Seeds, +${goal[2]} Dew`);
              if (s.goal === 10) ui.finale();
            } else ui.open('goals');
          }}
        >
          <Icon name="leaf" size={16} />
          <span>
            {collapsed
              ? 'Sanctuary goals'
              : s.goal >= GOALS.length
                ? 'All milestones complete'
                : g.goalReady()
                  ? 'Claim: ' + GOALS[s.goal][0]
                  : GOALS[s.goal][0]}
          </span>
          {s.goal === 0 && !collapsed && <b>{Math.min(s.gemsMatched, 15)}/15</b>}
        </button>
        <button
          className="goal-collapse"
          aria-label={collapsed ? 'Expand goal' : 'Collapse goal'}
          aria-expanded={!collapsed}
          onClick={() => setCollapsed(!collapsed)}
        >
          <Icon name="down" size={15} style={{ transform: collapsed ? '' : 'rotate(180deg)' }} />
        </button>
      </div>
    </header>
  );
}
export function Dock({ match }: { match: boolean }) {
  const ui = useUI(),
    g = useGame();
  return (
    <nav className="bottom-dock" aria-label="Sanctuary navigation">
      {(['build', 'blessings', 'bloom', 'journal', 'settings'] as const).map((item) =>
        item === 'bloom' ? (
          <button
            key={item}
            className={`bloom-button ${match ? 'board-open' : ''} ${!g.s.gemsMatched ? 'invited' : ''}`}
            aria-label={match ? 'Return to valley' : 'Play Bloom Match'}
            onClick={match ? ui.valley : ui.play}
          >
            <span className="bloom-medal">
              <Icon name={match ? 'planet' : 'bloom'} size={43} />
              <i />
            </span>
            <b>{match ? 'VALLEY' : 'BLOOM'}</b>
          </button>
        ) : (
          <button
            key={item}
            className={`dock-item ${ui.sheet === item ? 'active' : ''}`}
            onClick={() => ui.open(item)}
          >
            <Icon name={item} size={31} />
            <span>{item[0].toUpperCase() + item.slice(1)}</span>
          </button>
        ),
      )}
    </nav>
  );
}