import { useEffect, useLayoutEffect, useRef, useState, type RefObject } from 'react';
import { Icon } from '../art/svgArt';
import { WorldRenderer, type WorldOptions } from '../art/worldRenderer';
import { audio } from '../game/audio';
import { REGIONS, ROMAN } from '../game/constants';
import { game } from '../game/simulation';
import type { HabitatId, WorldIntent } from '../game/types';
import { useGame, useUI } from './context';
export function Valley({
  world,
  visible,
  active,
  onIntent,
  quick,
  decor,
  done,
  selected,
}: {
  world: RefObject<WorldRenderer | null>;
  visible: boolean;
  active: boolean;
  onIntent: (i: WorldIntent) => void;
  quick: HabitatId | null;
  decor: number | null;
  done: () => void;
  selected: number;
}) {
  const canvas = useRef<HTMLCanvasElement>(null),
    ui = useUI(),
    g = useGame(),
    [region, setRegion] = useState(0),
    [away, setAway] = useState(false),
    [compare, setCompare] = useState(false),
    [wipe, setWipe] = useState(0.5),
    [hintHidden, setHintHidden] = useState(-1);
  const opts: WorldOptions = {
    onIntent,
    onToast: ui.toast,
    onRegion: (n, a) => {
      setRegion(n);
      setAway(a);
    },
    interact: active,
    visible,
    compare,
    wipe,
    decorate: decor,
    selected,
  };
  const latest = useRef(opts);
  latest.current = opts;
  useLayoutEffect(() => {
    if (!canvas.current) return;
    const w = new WorldRenderer(canvas.current, game, latest.current);
    world.current = w;
    return () => {
      w.destroy();
      world.current = null;
    };
  }, [world]);
  useLayoutEffect(() => {
    if (world.current) world.current.options = opts;
  });
  useEffect(() => {
    if (!active) g.stopPour();
  }, [active, g]);
  const hintIndex = g.planted
      ? g.s.plots.some((_, i) => g.synergy(i))
        ? 3
        : 2
      : g.s.gemsMatched
        ? 1
        : 0,
    showHint =
      active &&
      g.s.hints <= hintIndex &&
      hintIndex < 3 &&
      hintHidden !== hintIndex &&
      !quick &&
      decor === null &&
      !compare;
  return (
    <div className="valley-surface" style={{ visibility: visible ? 'visible' : 'hidden' }}>
      <canvas
        ref={canvas}
        className="valley-canvas"
        aria-label="Interactive sanctuary valley. Drag to explore, hold the Starter Sprout to nurture."
      />
      {visible && !ui.isTitle && (
        <>
          <div className="region-heading">
            <span>CHAPTER {ROMAN[region]}</span>
            <h2>{REGIONS[region]}</h2>
            <div>
              <i />
              <b />
              <i />
            </div>
          </div>
          <div className="valley-tools">
            <button
              className="map-tool"
              aria-label={g.s.settings.music || g.s.settings.sfx ? 'Mute audio' : 'Enable audio'}
              title="Toggle cozy audio"
              onClick={() => {
                const v = !(g.s.settings.music || g.s.settings.sfx);
                g.s.settings.music = v;
                g.s.settings.sfx = v;
                audio.unlock();
                audio.sync();
                g.emit();
                g.persist();
              }}
            >
              <Icon name={g.s.settings.music || g.s.settings.sfx ? 'audio' : 'muted'} size={23} />
            </button>
            {!!g.s.blessings[4] && (
              <button
                className="map-tool rain-tool"
                aria-label="Call gentle rain"
                style={{
                  backgroundImage: `conic-gradient(#d7be7f ${(g.s.rainCooldown / 120) * 360}deg, #eddfb6 0)`,
                }}
                onClick={() => ui.toast(g.rain() ?? 'Gentle rain: double growth for 30 seconds.')}
              >
                <Icon name="rain" size={25} />
              </button>
            )}
            <button
              className={`map-tool ${compare ? 'active' : ''}`}
              aria-label="Compare before and after"
              aria-pressed={compare}
              title="Before and after"
              onClick={() => {
                setCompare(!compare);
                g.stopPour();
              }}
            >
              <Icon name="before" size={24} />
            </button>
            <button
              className="map-tool"
              aria-label="Save valley snapshot"
              title="Save a snapshot"
              onClick={ui.snapshot}
            >
              <Icon name="camera" size={22} />
            </button>
          </div>
          <div className="region-pips" aria-label="Jump to a region">
            {[3, 2, 1, 0].map((i) => (
              <button
                key={i}
                title={REGIONS[i]}
                aria-label={`Explore ${REGIONS[i]}`}
                aria-pressed={region === i}
                onClick={() => world.current?.jump(i)}
              >
                <i
                  className={`${region === i ? 'active' : ''} ${i < g.s.regions ? 'unlocked' : ''}`}
                />
              </button>
            ))}
          </div>
          {g.s.dewKissed > 0 && (
            <div className="dew-kissed">
              <Icon name="dew" size={14} />
              Dew-Kissed <b>{Math.ceil(g.s.dewKissed)}s</b>
            </div>
          )}
          {compare && (
            <>
              <div className="wipe-labels">
                <span>Before</span>
                <span>After</span>
              </div>
              <div className="wipe-rule" style={{ left: `${wipe * 100}%` }}>
                <i>&lsaquo; &rsaquo;</i>
              </div>
              <input
                className="wipe-range"
                type="range"
                aria-label="Before and after comparison"
                min="4"
                max="96"
                value={wipe * 100}
                onChange={(e) => setWipe(Number(e.target.value) / 100)}
              />
              <button className="mode-done" onClick={() => setCompare(false)}>
                Finish comparison <Icon name="check" size={17} />
              </button>
            </>
          )}
          {(quick || decor !== null) && (
            <button className="mode-done" onClick={done}>
              {quick ? 'Quick-plant' : 'Decorate mode'} <span>Done</span>
              <Icon name="check" size={16} />
            </button>
          )}
          {away && !compare && !quick && decor === null && (
            <button
              className="water-pill"
              onPointerDown={(e) => {
                e.currentTarget.setPointerCapture(e.pointerId);
                g.startPour();
              }}
              onPointerUp={() => {
                if (!g.s.settings.autoPour) g.stopPour();
              }}
              onPointerCancel={() => g.stopPour()}
            >
              <Icon name="water" size={25} />
              Water
            </button>
          )}
          {showHint && (
            <div className="context-hint">
              <Icon
                name={hintIndex === 0 ? 'bloom' : hintIndex === 1 ? 'build' : 'butterfly'}
                size={24}
              />
              <span>
                {hintIndex === 0 ? (
                  <>
                    Tap <b>BLOOM</b> to play, or hold the sprout.
                  </>
                ) : hintIndex === 1 ? (
                  'Tap an empty basin to plant a habitat.'
                ) : (
                  'Try a different neighbor for +20% growth.'
                )}
              </span>
              <button
                aria-label="Dismiss hint"
                onClick={() => {
                  setHintHidden(hintIndex);
                  g.s.hints = Math.max(g.s.hints, hintIndex + 1);
                  g.persist();
                  g.emit();
                }}
              >
                <Icon name="close" size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
