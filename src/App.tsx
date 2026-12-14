import { memo, useCallback, useEffect, useLayoutEffect, useRef, useState } from 'react';
import { Effects } from './art/effects';
import { Icon, SvgDefs } from './art/svgArt';
import type { WorldRenderer } from './art/worldRenderer';
import { audio } from './game/audio';
import { REGIONS, ROMAN, VERSES, clamp, habitat } from './game/constants';
import { game } from './game/simulation';
import type { HabitatId, SheetName, WorldIntent } from './game/types';
import {
  ChestSheet,
  FinaleSheet,
  HelpSheet,
  NewsSheet,
  OfflineSheet,
  SettingsSheet,
  SupportSheet,
} from './ui/ComfortSheets';
import {
  BlessingsSheet,
  BuildSheet,
  GoalsSheet,
  HeartSheet,
  JournalSheet,
  PlotSheet,
  WaystoneSheet,
} from './ui/GardenSheets';
import { Dock, Hud } from './ui/Hud';
import { MatchScreen } from './ui/MatchScreen';
import { DesktopSurround, FrameCorner, TitleScreen } from './ui/TitleScreen';
import { Valley } from './ui/Valley';
import { UIContext, useGame, type UIState } from './ui/context';
import { Ornament } from './ui/shared';
const Library = memo(SvgDefs),
  Surround = memo(DesktopSurround);
const sheets = {
  build: BuildSheet,
  blessings: BlessingsSheet,
  journal: JournalSheet,
  settings: SettingsSheet,
  plot: PlotSheet,
  waystone: WaystoneSheet,
  heart: HeartSheet,
  chest: ChestSheet,
  news: NewsSheet,
  support: SupportSheet,
  finale: FinaleSheet,
  offline: OfflineSheet,
  goals: GoalsSheet,
  help: HelpSheet,
};
export default function App() {
  const g = useGame(),
    [title, setTitle] = useState(true),
    [match, setMatch] = useState(false),
    [sheet, setSheet] = useState<SheetName>(null),
    [plot, setPlot] = useState(0),
    [stone, setStone] = useState(0),
    [quick, setQuick] = useState<{ kind: HabitatId; sticky: boolean } | null>(null),
    [decor, setDecor] = useState<number | null>(null),
    [chapter, setChapter] = useState<number | null>(null),
    [notification, setNotification] = useState({ text: '', key: 0 }),
    [speech, setSpeech] = useState<{ x: number; y: number; text: string } | null>(null),
    [epoch, setEpoch] = useState(0),
    [snapshotting, setSnapshotting] = useState(false);
  const effectsCanvas = useRef<HTMLCanvasElement>(null),
    effects = useRef<Effects | null>(null),
    world = useRef<WorldRenderer | null>(null),
    shell = useRef<HTMLElement>(null),
    valleyArea = useRef<HTMLDivElement>(null),
    toastTimer = useRef(0),
    speechTimer = useRef(0),
    chapterTimer = useRef(0),
    shotTimer = useRef(0),
    status = useRef({ title, match, sheet, chapter });
  status.current = { title, match, sheet, chapter };
  useEffect(() => {
    game.inMatch = match;
    if (!match) game.boardBusy = false;
  }, [match]);
  const toast = useCallback((text: string) => {
    clearTimeout(toastTimer.current);
    setNotification((v) => ({ text, key: v.key + 1 }));
    toastTimer.current = window.setTimeout(
      () => setNotification((v) => ({ ...v, text: '' })),
      3100,
    );
  }, []);
  const close = useCallback(() => {
    if (status.current.sheet === 'offline') game.offline = null;
    setSheet(null);
  }, []);
  const open = useCallback((s: SheetName) => {
    game.stopPour();
    setSpeech(null);
    setSheet(s);
    setChapter(null);
    audio.play('tap');
  }, []);
  const valley = useCallback(() => {
    setMatch(false);
    setSheet(null);
    g.stopPour();
  }, [g]);
  const play = useCallback(() => {
    g.stopPour();
    g.ensureRound();
    g.s.hints = Math.max(1, g.s.hints);
    g.persist();
    setQuick(null);
    setDecor(null);
    setSheet(null);
    setSpeech(null);
    setChapter(null);
    setMatch(true);
    audio.play('tap');
  }, [g]);
  const begin = () => {
    audio.unlock();
    g.begin();
    setTitle(false);
    if (g.offline) setSheet('offline');
  };
  const takeSnapshot = () => {
    setSnapshotting(true);
    clearTimeout(shotTimer.current);
    shotTimer.current = window.setTimeout(() => {
      const ok = world.current?.snapshot();
      setSnapshotting(false);
      toast(
        ok
          ? 'A keepsake of your valley, saved as a PNG.'
          : 'Snapshot export is unavailable in this preview.',
      );
    }, 110);
  };
  const showChapter = (n: number) => {
    close();
    setMatch(false);
    setChapter(n);
    world.current?.jump(n);
    clearTimeout(chapterTimer.current);
    chapterTimer.current = window.setTimeout(() => setChapter(null), 3900);
  };
  useLayoutEffect(() => {
    if (!effectsCanvas.current) return;
    const f = new Effects(effectsCanvas.current);
    effects.current = f;
    return () => {
      f.destroy();
      effects.current = null;
    };
  }, []);
  useEffect(() => {
    if (effects.current) effects.current.reduced = g.s.settings.reducedMotion;
  }, [g.s.settings.reducedMotion]);
  useEffect(() => {
    audio.connect(() => game.s);
    let raf = 0,
      last = performance.now(),
      lastWave = game.waveId;
    const tick = (now: number) => {
      if (!document.hidden) game.tick((now - last) / 1000);
      last = now;
      if (lastWave !== game.waveId) {
        lastWave = game.waveId;
        audio.play('wave');
      }
      raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const stop = () => game.stopPour();
    const hide = () => {
      stop();
      if (document.hidden) {
        if (game.s.started) game.persist();
        audio.suspend();
      } else {
        last = performance.now();
        if (game.active) {
          const offline = game.applyOffline(Date.now());
          if (offline) {
            game.offline = offline;
            setSheet('offline');
            game.emit();
          }
        }
        if (game.s.settings.music || game.s.settings.sfx) audio.unlock();
      }
    };
    const save = () => {
      stop();
      if (game.s.started) game.persist();
    };
    const key = (e: KeyboardEvent) => {
      const t = e.target as HTMLElement,
        st = status.current;
      if (t.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(t.tagName)) return;
      if (
        e.code === 'Space' &&
        !st.title &&
        !st.match &&
        !st.sheet &&
        st.chapter === null &&
        t.tagName !== 'BUTTON'
      ) {
        e.preventDefault();
        if (!e.repeat) game.startPour();
      }
      if (e.key === 'Escape' && !st.sheet) {
        if (st.chapter !== null) setChapter(null);
        else if (st.match) setMatch(false);
        else {
          setQuick(null);
          setDecor(null);
          setSpeech(null);
        }
      }
    };
    const keyUp = (e: KeyboardEvent) => {
      if (e.code === 'Space' && !game.s.settings.autoPour) stop();
    };
    window.addEventListener('keydown', key);
    window.addEventListener('keyup', keyUp);
    window.addEventListener('blur', stop);
    document.addEventListener('visibilitychange', hide);
    window.addEventListener('beforeunload', save);
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('keydown', key);
      window.removeEventListener('keyup', keyUp);
      window.removeEventListener('blur', stop);
      document.removeEventListener('visibilitychange', hide);
      window.removeEventListener('beforeunload', save);
      [toastTimer, speechTimer, chapterTimer, shotTimer].forEach((r) => clearTimeout(r.current));
      game.stopPour();
      audio.dispose();
    };
  }, []);
  const intent = (i: WorldIntent) => {
    if (i.kind === 'plot') {
      setPlot(i.index);
      if (Math.floor(i.index / 3) >= g.s.regions) {
        setStone(Math.min(2, Math.floor(i.index / 3) - 1));
        open('waystone');
        return;
      }
      if (quick && !g.s.plots[i.index].kind) {
        const err = g.plant(i.index, quick.kind);
        if (err) toast(err);
        else {
          audio.play('fanfare');
          toast(`${habitat(quick.kind).name} took root.`);
          if (!quick.sticky) setQuick(null);
        }
        return;
      }
      open('plot');
    }
    if (i.kind === 'waystone') {
      setStone(i.index);
      open('waystone');
    }
    if (i.kind === 'heart') open('heart');
    if (i.kind === 'anchor' && decor !== null) {
      const err = g.placeDecor(i.index, decor);
      toast(err ?? 'A lovely new detail for the valley.');
      if (!err) setDecor(null);
    }
    if (i.kind === 'animal') {
      toast(g.pet(i.index));
      audio.play('pet');
      const box = valleyArea.current?.getBoundingClientRect();
      if (box && effects.current) {
        const p = effects.current.point(box.left + i.x, box.top + i.y);
        effects.current.burst(p.x, p.y, '#f2b3ad', 8);
      }
    }
    if (i.kind === 'pip') {
      const text = g.s.heart
        ? 'Look at our home. We grew this, together.'
        : g.s.rain > 0
          ? 'Can you hear the little leaves drinking?'
          : g.isNight
            ? 'Even the stars are tending their gardens.'
            : g.s.blessings[5]
              ? 'Rest a while. I can help with the watering.'
              : g.events.length
                ? 'A little treasure is drifting nearby.'
                : g.s.plots.some((_, j) => g.synergy(j))
                  ? 'Different roots make the happiest neighbors.'
                  : g.planted
                    ? 'I think that new leaf just waved at us.'
                    : 'One little sprout is all a world needs.';
      const w = valleyArea.current?.clientWidth ?? 390,
        h = valleyArea.current?.clientHeight ?? 500;
      setSpeech({
        text,
        x: clamp(i.x - 112, 12, Math.max(12, w - 236)),
        y: clamp(i.y - 110, 12, Math.max(12, h - 110)),
      });
      clearTimeout(speechTimer.current);
      speechTimer.current = window.setTimeout(() => setSpeech(null), 4000);
      audio.play('pet');
    }
  };
  const ui: UIState = {
    sheet,
    open,
    close,
    toast,
    plot,
    stone,
    isTitle: title,
    quick: (kind, sticky) => {
      setQuick({ kind, sticky });
      setDecor(null);
      valley();
      toast('Tap an empty stone basin to plant.');
    },
    decorate: (n) => {
      setDecor(n);
      setQuick(null);
      valley();
      toast('Tap a golden path-side anchor.');
    },
    chapter: showChapter,
    finale: () => open('finale'),
    reset: () => {
      g.reset();
      audio.sync();
      setSheet(null);
      setTitle(true);
      setMatch(false);
      setQuick(null);
      setDecor(null);
      setSpeech(null);
      setNotification({ text: '', key: 0 });
      setEpoch((n) => n + 1);
    },
    play,
    valley,
    snapshot: takeSnapshot,
    fx: () => effects.current,
    world: () => world.current,
  };
  const Sheet = sheet ? sheets[sheet] : null;
  return (
    <UIContext.Provider value={ui}>
      <main className="viewport-lock">
        <Surround />
        <section
          className={`phone-shell ${title ? 'on-title' : 'in-game'} ${g.s.settings.reducedMotion ? 'reduce-motion' : ''} ${g.s.settings.largeText ? 'large-text' : ''} ${snapshotting ? 'snapshotting' : ''}`}
          ref={shell}
          aria-label="Pocket Planet Revival game"
          onPointerDownCapture={() => audio.unlock()}
          onContextMenu={(e) => {
            if ((e.target as HTMLElement).tagName !== 'INPUT') e.preventDefault();
          }}
        >
          <Library />
          {!title && <Hud />}
          <div className="valley-wrapper" ref={valleyArea}>
            <Valley
              key={epoch}
              world={world}
              visible={!match}
              active={!title && !match && !sheet && chapter === null}
              onIntent={intent}
              quick={quick?.kind ?? null}
              decor={decor}
              done={() => {
                setQuick(null);
                setDecor(null);
              }}
              selected={sheet === 'plot' ? plot : -1}
            />
            {!title && match && <MatchScreen />}
            {speech && !sheet && !match && (
              <button
                className="pip-speech"
                style={{ left: speech.x, top: speech.y }}
                onClick={() => setSpeech(null)}
              >
                <b>{g.s.settings.pip}</b>
                <span>{speech.text}</span>
              </button>
            )}
          </div>
          {!title && <Dock match={match} />} {title && <TitleScreen onBegin={begin} />}
          <canvas ref={effectsCanvas} className="vfx-canvas" aria-hidden="true" />
          {!title && !sheet && (
            <span className="saved-indicator" key={Math.floor(g.s.savedAt / 5000)}>
              Saved
            </span>
          )}
          {Sheet && <Sheet key={sheet} />}{' '}
          {chapter !== null && (
            <button
              className="chapter-shroud"
              onClick={() => setChapter(null)}
              aria-label="Dismiss chapter introduction"
            >
              <div className="chapter-card">
                <Icon name="waystone" size={59} />
                <span className="eyebrow">CHAPTER {ROMAN[chapter]}</span>
                <h2>{REGIONS[chapter]}</h2>
                <Ornament />
                <p>{VERSES[chapter]}</p>
                <small>Tap to continue</small>
              </div>
            </button>
          )}
          {notification.text && (
            <div
              className={`game-toast ${sheet ? 'above-sheet' : ''}`}
              role="status"
              key={notification.key}
            >
              <Icon name="leaf" size={19} />
              {notification.text}
            </div>
          )}
          {['tl', 'tr', 'bl', 'br'].map((type) => (
            <FrameCorner key={type} type={type} />
          ))}
        </section>
      </main>
    </UIContext.Provider>
  );
}