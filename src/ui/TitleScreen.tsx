import { Icon } from '../art/svgArt';
import { audio } from '../game/audio';
import { useGame, useUI } from './context';
import { Ornament } from './shared';
export function FrameCorner({ type }: { type: string }) {
  return (
    <svg viewBox="0 0 50 50" className={`frame-corner ${type}`} aria-hidden="true">
      <path
        d="M2 44V14Q2 2 15 2H44M7 30V17Q7 7 20 7H29M7 23Q10 11 21 12Q20 20 13 18Q18 17 16 14Q9 14 7 23Z"
        fill="none"
        stroke="#e7ce87"
        strokeWidth="1.2"
      />
      <path d="M6 36L8 40L6 44L4 40ZM36 6L40 4L44 6L40 8Z" fill="#d3ba76" />
    </svg>
  );
}
export function TitleScreen({ onBegin }: { onBegin: () => void }) {
  const g = useGame(),
    ui = useUI();
  return (
    <div className="title-screen">
      <img className="cover-art" src="/art/revival-cover.jpg" alt="" draggable="false" />
      <div className="title-shading" />
      <h1 className="sr-only">Pocket Planet Revival</h1>
      <div className="cover-edition">
        <i />
        v0.4 <b>&middot;</b> Saga &amp; Bloom Demo
        <i />
      </div>
      <div className="cover-dust" aria-hidden="true">
        {Array.from({ length: 13 }, (_, i) => (
          <i
            key={i}
            style={{
              left: `${7 + ((i * 37) % 87)}%`,
              top: `${28 + ((i * 19) % 54)}%`,
              animationDelay: `-${i * 0.8}s`,
              animationDuration: `${4 + (i % 4)}s`,
            }}
          />
        ))}
      </div>
      <div className="title-actions">
        <p className="cover-tagline">A little care. A world reborn.</p>
        <button className={`revival-button ${g.s.started ? 'continuing' : ''}`} onClick={onBegin}>
          <Icon name="leaf" size={31} />
          <span>{g.s.started ? 'Continue Revival' : 'Begin Revival'}</span>
          <Icon name="chevron" size={19} />
        </button>
        <button
          className="cozy-music"
          role="switch"
          aria-checked={g.s.settings.music}
          aria-label="Enable Cozy Music"
          onClick={() => {
            g.s.settings.music = !g.s.settings.music;
            audio.unlock();
            audio.sync();
            g.persist();
            g.emit();
          }}
        >
          <Icon name="music" size={18} />
          <span>Cozy music</span>
          <span className={`small-switch ${g.s.settings.music ? 'on' : ''}`}>
            <i />
          </span>
        </button>
        <button className="news-link" onClick={() => ui.open('news')}>
          <span className="news-seed" />
          What&apos;s new in v0.4
          <Icon name="chevron" size={13} />
        </button>
      </div>
      <div className="title-bottom">
        <Ornament />
      </div>
    </div>
  );
}
export function DesktopSurround() {
  return (
    <>
      <div className="landscape-backdrop" />
      <div className="panorama-vignette" />
      <div className="desktop-brand">
        <div className="brand-seal">
          <Icon name="planet" size={39} />
        </div>
        <div>
          <strong>Pocket Planet</strong>
          <span>THE REVIVAL SERIES</span>
        </div>
      </div>
      <div className="edition-mark">
        <i />
        FIRST DEMO BUILD<span>v0.4</span>
      </div>
      <div className="landscape-caption">
        <div className="caption-rule" />
        <span>THE SANCTUARY COLLECTION</span>
        <strong>Verdant Valley</strong>
      </div>
      <div className="landscape-folio">
        <span>FIELD NO.</span>009
        <Icon name="leaf" size={19} />
      </div>
    </>
  );
}
