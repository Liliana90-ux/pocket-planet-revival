import { useState } from 'react';
import { GemArt, Icon } from '../art/svgArt';
import { audio } from '../game/audio';
import { BOOST_NAMES, compact } from '../game/constants';
import { cleanName, hasDeviceSave } from '../game/storage';
import { simulateSupport, type TipAmount } from '../game/supportDemo';
import type { Booster, Settings } from '../game/types';
import { useGame, useUI } from './context';
import { Money, Ornament, Panel, SectionLabel, Toggle } from './shared';
export function SettingsSheet() {
  const g = useGame(),
    ui = useUI(),
    s = g.s.settings,
    [reset, setReset] = useState(false);
  const change = <K extends keyof Settings>(k: K, v: Settings[K]) => {
    s[k] = v;
    audio.sync();
    g.persist();
    g.emit();
  };
  const toggle = (
    key: 'music' | 'sfx' | 'autoPour' | 'alwaysDay' | 'reducedMotion' | 'haptics' | 'largeText',
    label: string,
    note?: string,
  ) => (
    <div className="setting-line" key={key}>
      <div>
        <b>{label}</b>
        {note && <small>{note}</small>}
      </div>
      <Toggle
        label={label}
        value={s[key]}
        onChange={() => {
          change(key, !s[key]);
          if (key === 'music' || key === 'sfx') {
            audio.unlock();
            audio.sync();
            if (key === 'sfx') audio.play('match');
          }
        }}
      />
    </div>
  );
  return (
    <Panel
      title="Sanctuary Settings"
      icon="settings"
      kicker="MAKE YOURSELF AT HOME"
      onClose={ui.close}
    >
      <SectionLabel>Your little world</SectionLabel>
      {(['planet', 'pip'] as const).map((k) => (
        <label className="name-field" key={k}>
          <span>{k === 'planet' ? 'Planet name' : 'Seed sprite name'}</span>
          <input
            aria-label={k === 'planet' ? 'Planet name' : 'Seed sprite name'}
            maxLength={18}
            defaultValue={s[k]}
            onBlur={(e) => {
              const v = cleanName(e.target.value, k === 'pip' ? 'Pip' : 'Verdant-9');
              e.target.value = v;
              change(k, v);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter') e.currentTarget.blur();
            }}
          />
        </label>
      ))}
      <SectionLabel>Sound garden</SectionLabel>
      {toggle('music', 'Cozy music', 'An adaptive little pentatonic soundtrack.')}
      <label className="volume-line">
        <span>Music volume</span>
        <input
          type="range"
          min="0"
          max="100"
          aria-label="Music volume"
          value={s.musicVolume * 100}
          onChange={(e) => change('musicVolume', Number(e.target.value) / 100)}
        />
        <b>{Math.round(s.musicVolume * 100)}%</b>
      </label>
      {toggle('sfx', 'Garden sounds', 'Glass chimes, leaf rustles, and gentle fanfares.')}
      <label className="volume-line">
        <span>Sound volume</span>
        <input
          type="range"
          min="0"
          max="100"
          aria-label="Sound effects volume"
          value={s.sfxVolume * 100}
          onChange={(e) => change('sfxVolume', Number(e.target.value) / 100)}
        />
        <b>{Math.round(s.sfxVolume * 100)}%</b>
      </label>
      <SectionLabel>Play comfortably</SectionLabel>
      {toggle(
        'autoPour',
        'One-tap auto-pour',
        'Touch the sprout for 12 seconds of hands-free care.',
      )}
      {toggle('alwaysDay', 'Always day', 'Pause the day, dusk, twilight, and dawn cycle.')}
      {toggle(
        'reducedMotion',
        'Reduced motion',
        'Gentle fades, without particles, sway, or shake.',
      )}
      {toggle('haptics', 'Gentle haptics', 'A soft pulse on supported devices.')}
      <div className="setting-line">
        <b>Text size</b>
        <div className="mini-segment">
          {[false, true].map((v) => (
            <button
              key={String(v)}
              className={v === s.largeText ? 'active' : ''}
              onClick={() => change('largeText', v)}
            >
              {v ? 'Large' : 'Standard'}
            </button>
          ))}
        </div>
      </div>
      <SectionLabel>About the demo</SectionLabel>
      <button className="menu-link" onClick={() => ui.open('news')}>
        <Icon name="bloom" size={23} />
        What&apos;s New (v0.4)
        <Icon name="chevron" size={16} />
      </button>
      <button className="menu-link" onClick={() => ui.open('support')}>
        <Icon name="heart" size={22} />
        Support Development
        <Icon name="chevron" size={16} />
      </button>
      <div className="local-save">
        <i />
        {hasDeviceSave()
          ? 'Your garden is saved on this device.'
          : 'Device storage is blocked. Progress is kept for this session.'}
      </div>
      {reset ? (
        <div className="confirmation">
          <b>Start a new sanctuary?</b>
          <p>
            This removes this device&apos;s progress, collection, and saved Bloom round. This cannot
            be undone.
          </p>
          <div className="button-row">
            <button className="paper-button" onClick={() => setReset(false)}>
              Keep my planet
            </button>
            <button className="danger-button" onClick={ui.reset}>
              Confirm reset
            </button>
          </div>
        </div>
      ) : (
        <button className="reset-link" onClick={() => setReset(true)}>
          Reset this planet
        </button>
      )}
    </Panel>
  );
}
const updates = [
  [
    'flower',
    'A garden of glossy gems',
    'A 6 x 7 Bloom board with Stream Gems, Bloom Bombs, Prism Lotuses, and a sparkling Petal Rush finale.',
  ],
  [
    'chest',
    'A little more to discover',
    'Gather five Golden Stars for a Star Chest, generous resources, and a free cozy booster.',
  ],
  [
    'waystone',
    'Four chapters, one valley',
    'Follow the winding cobblestone path through twelve habitats to the Ancient Heart Tree.',
  ],
  [
    'grove',
    'Life in every little detail',
    'Richly layered 2.5D habitats, enamel botanical jewels, and eight illustrated wildlife friends.',
  ],
  [
    'water',
    'A slower way to grow',
    'Hold the sprout, try hands-free auto-pour, or simply let your sanctuary flourish.',
  ],
  [
    'music',
    'Made for your quiet moments',
    'Adaptive music, reduced motion, safe offline saves, and a snug mobile-first frame.',
  ],
];
export function NewsSheet() {
  const ui = useUI();
  return (
    <Panel title="What's New" kicker="V0.4 / SAGA & BLOOM DEMO" icon="bloom" onClose={ui.close}>
      <div className="news-intro">
        <span className="eyebrow">THE BLOOM UPDATE</span>
        <h3>A new season of small wonders.</h3>
        <p>Match a little. Plant a little. Bring a whole planet back to life.</p>
      </div>
      {updates.map(([icon, title, body]) => (
        <div className="news-item" key={title}>
          <Icon name={icon} size={35} />
          <div>
            <h3>{title}</h3>
            <p>{body}</p>
          </div>
        </div>
      ))}
      <button className="green-button full" onClick={ui.close}>
        Back to the garden
      </button>
    </Panel>
  );
}
export function HelpSheet() {
  const ui = useUI();
  return (
    <Panel
      title="How to Bloom"
      kicker="A POCKET-SIZED FIELD GUIDE"
      icon="flower"
      onClose={ui.close}
    >
      <p className="sheet-intro">
        Swap neighboring gems to make a line of three or more. Swipe, or tap one gem and then its
        neighbor.
      </p>
      <div className="help-section">
        <Icon name="clay" size={41} />
        <div>
          <h3>Heal the clay</h3>
          <p>
            Match over terracotta tiles to turn them into moss. Thick clay needs two matches. Finish
            both botanical goals to open a Sun-Chest.
          </p>
        </div>
      </div>
      {(['row', 'bomb', 'prism'] as const).map((sp, i) => (
        <div className="help-section" key={sp}>
          <div className="help-gem">
            <GemArt gem={{ id: i, type: i === 0 ? 0 : i === 1 ? 2 : 4, special: sp }} />
          </div>
          <div>
            <h3>{['Stream Gem', 'Bloom Bomb', 'Prism Lotus'][i]}</h3>
            <p>
              {
                [
                  'Match four in a line. Match this striped gem to clear its row or column.',
                  'Make an L or T match. A Bloom Bomb opens a 3 x 3 patch of garden.',
                  'Match five in a line. Swap it with any color to clear every gem of that color.',
                ][i]
              }
            </p>
          </div>
        </div>
      ))}
      <SectionLabel>A little extra magic</SectionLabel>
      <p className="modal-prose">
        Swap two specials for a bigger bloom. Two Streams make a cross; two Bombs clear a 5 x 5
        patch. Stream + Bomb sweeps three rows and columns. Pair a Prism with a special to transform
        the most common color, or two Prisms to bloom the whole board.
      </p>
      <div className="gentle-note">
        <Icon name="pip" size={36} />
        No lives or failure. Take five free breeze moves whenever you need them.
      </div>
      <button className="green-button full" onClick={ui.close}>
        Let&apos;s bloom
      </button>
    </Panel>
  );
}
export function SupportSheet() {
  const ui = useUI(),
    [amount, setAmount] = useState<TipAmount>(3),
    [message, setMessage] = useState('');
  return (
    <Panel
      title="Support Development"
      kicker="A LITTLE KINDNESS"
      icon="heart"
      onClose={ui.close}
      wide
    >
      <div className="reward-body">
        <Icon name={message ? 'pip' : 'heart'} size={68} />
        <h3>{message ? 'Thank you for the kindness' : 'Help the garden grow'}</h3>
        <p>Optional support for future updates. All prototype gameplay is free.</p>
        <strong className="demo-disclosure">Demo&mdash;no charge.</strong>
        {message ? (
          <>
            <p>{message}</p>
            <button className="green-button full" onClick={ui.close}>
              Return to my sanctuary
            </button>
          </>
        ) : (
          <>
            <div className="tip-options">
              {([1, 3, 5] as const).map((n) => (
                <button
                  className={n === amount ? 'selected' : ''}
                  key={n}
                  onClick={() => setAmount(n)}
                  aria-pressed={n === amount}
                >
                  ${n}
                </button>
              ))}
            </div>
            <p className="microcopy">
              Illustrative one-time tip only. No payment details, real transaction, or gameplay
              rewards.
            </p>
            <button
              className="green-button full"
              onClick={() => {
                const result = simulateSupport(amount, true);
                if (result.ok) setMessage(result.message);
              }}
            >
              Confirm ${amount} demo tip
            </button>
          </>
        )}
      </div>
    </Panel>
  );
}
export function ChestSheet() {
  const g = useGame(),
    ui = useUI(),
    [reward, setReward] = useState<{ seeds: number; dew: number; booster: Booster } | null>(null);
  return (
    <Panel
      title={reward ? 'A chest full of kindness' : 'The Star Chest'}
      kicker="GOLDEN STAR COLLECTION"
      onClose={ui.close}
      wide
    >
      <div className="reward-body">
        <div className={`chest-presentation ${reward ? 'opened' : ''}`}>
          <Icon name="chest" size={107} />
        </div>
        <div className="chest-star-row">
          {[0, 1, 2, 3, 4].map((i) => (
            <Icon
              name="star"
              size={27}
              key={i}
              className={reward || g.s.chestStars > i ? '' : 'unlit'}
            />
          ))}
        </div>
        <h3>
          {reward
            ? 'Golden treasures!'
            : g.s.chestStars >= 5
              ? 'Ready to open'
              : `${g.s.chestStars} of 5 Golden Stars`}
        </h3>
        {reward ? (
          <>
            <div className="reward-values">
              <Money amount={reward.seeds} />
              <Money amount={reward.dew} type="dew" />
            </div>
            <div className="booster-gift">
              <Icon name={reward.booster} size={37} />
              <b>+1 {BOOST_NAMES[reward.booster]}</b>
            </div>
            <button className="green-button full" onClick={ui.close}>
              Lovely, thank you
            </button>
          </>
        ) : (
          <>
            <p>
              Earn stars from Bloom rounds and the first restoration of each plot. Every five stars
              holds a new little surprise.
            </p>
            {g.s.chestStars >= 5 ? (
              <button
                className="green-button full"
                onClick={() => {
                  const r = g.chest();
                  if (r) {
                    setReward(r);
                    audio.play('fanfare');
                  }
                }}
              >
                Open Star Chest
              </button>
            ) : (
              <button className="green-button full" onClick={ui.play}>
                Play Bloom Match
              </button>
            )}
          </>
        )}
      </div>
    </Panel>
  );
}
export function OfflineSheet() {
  const ui = useUI(),
    g = useGame(),
    offline = g.offline;
  if (!offline) return null;
  return (
    <Panel title="Welcome back" kicker="YOUR VALLEY REMEMBERED" icon="pip" onClose={ui.close} wide>
      <div className="reward-body">
        <Icon name="moss" size={83} />
        <h3>A little growth while you were away.</h3>
        <p>
          Your sanctuary tended itself for{' '}
          {Math.floor(offline.seconds / 3600) > 0 ? `${Math.floor(offline.seconds / 3600)}h ` : ''}
          {Math.floor(offline.seconds / 60) % 60}m. Your harvest is already safely gathered.
        </p>
        <div className="reward-values">
          <Money amount={offline.seeds} />
          {offline.dew >= 1 && <Money amount={offline.dew} type="dew" />}
        </div>
        <p className="microcopy">Offline growth is gently capped at 8 hours.</p>
        <button className="green-button full" onClick={ui.close}>
          Back to my valley
        </button>
      </div>
    </Panel>
  );
}
export function FinaleSheet() {
  const g = useGame(),
    ui = useUI(),
    s = g.s;
  return (
    <Panel title="Revival Postcard" kicker="A KEEPSAKE FROM YOUR SANCTUARY" onClose={ui.close}>
      <div className="postcard-scene">
        <span className="eyebrow">RESTORED WITH CARE</span>
        <h3>{s.settings.planet}</h3>
        <p>A world reborn, together.</p>
      </div>
      <div className="postcard-letter">
        <p>Dear gardener,</p>
        <p>Every green leaf began with one small kindness. Look at the home we have grown.</p>
        <strong>With love, {s.settings.pip}</strong>
      </div>
      <Ornament />
      {[
        [
          'Time in the valley',
          `${Math.floor(s.playTime / 3600)}h ${Math.floor(s.playTime / 60) % 60}m`,
        ],
        ['Bloom rounds', s.roundsWon],
        ['Golden Stars earned', compact(s.stars)],
        ['Wildlife discovered', `${g.wildlife} / 8`],
        ['Lost critters welcomed', `${s.critters.length} / 5`],
      ].map(([name, v]) => (
        <div className="detail-line" key={name}>
          <span>{name}</span>
          <b>{v}</b>
        </div>
      ))}
      <button className="paper-button full" onClick={ui.snapshot}>
        <Icon name="camera" size={20} />
        Save a valley snapshot
      </button>
      <button className="green-button full" onClick={ui.valley}>
        Keep Playing: Endless Cozy Mode
      </button>
    </Panel>
  );
}
