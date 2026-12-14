import { useState } from 'react';
import { Icon } from '../art/svgArt';
import { audio } from '../game/audio';
import {
  BLESSINGS,
  DECOR,
  GOALS,
  HABITATS,
  LEVEL_MULT,
  REGIONS,
  ROMAN,
  STONES,
  UPGRADE_COST,
  VOICE,
  WILDLIFE,
  compact,
  habitat,
} from '../game/constants';
import { useGame, useUI } from './context';
import { Money, Ornament, Panel, PriceButton, SectionLabel, Tabs, Toggle } from './shared';

export function BuildSheet() {
  const g = useGame(),
    ui = useUI(),
    [tab, setTab] = useState('Habitats'),
    [sticky, setSticky] = useState(false);
  return (
    <Panel title="The Garden Workshop" kicker="PLANT & PERSONALIZE" icon="build" onClose={ui.close}>
      <Tabs items={['Habitats', 'Decor']} active={tab} onChange={setTab} />
      {tab === 'Habitats' ? (
        <>
          <div className="setting-line quick-setting">
            <div>
              <b>Quick-plant mode</b>
              <small>Keep planting the same habitat.</small>
            </div>
            <Toggle label="Sticky Quick-Plant" value={sticky} onChange={() => setSticky(!sticky)} />
          </div>
          <div className="catalog-list">
            {HABITATS.map((h) => (
              <div
                className={`catalog-item ${h.region > g.s.regions ? 'locked-item' : ''}`}
                key={h.id}
              >
                <div className="catalog-art">
                  <Icon name={h.id} size={61} />
                </div>
                <div className="catalog-copy">
                  <h3>{h.name}</h3>
                  <p>{h.note}</p>
                  <div className="item-bottom">
                    <span className="yield-line">
                      +{h.rate.toFixed(1)}/s <i />
                      {h.bio} Bio
                    </span>
                    {h.region <= g.s.regions ? (
                      <PriceButton
                        cost={g.cost(h.id)}
                        onClick={() => {
                          if (g.planted === 12) {
                            ui.toast('Replant a habitat to make room.');
                            return;
                          }
                          if (g.s.seeds < g.cost(h.id)) {
                            ui.toast(
                              `Gather ${Math.ceil(g.cost(h.id) - g.s.seeds)} more Seeds. Bloom or nurture!`,
                            );
                            return;
                          }
                          ui.quick(h.id, sticky);
                        }}
                      />
                    ) : (
                      <span className="locked-label">
                        <Icon name="lock" size={13} />
                        Chapter {ROMAN[h.region - 1]}
                      </span>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="sheet-intro">
            Small comforts for the path. Choose a decoration, then tap a golden anchor in the
            valley.
          </p>
          {DECOR.map((d, i) => (
            <div className="catalog-item" key={d.name}>
              <Icon name={d.icon} size={56} />
              <div className="catalog-copy">
                <h3>{d.name}</h3>
                <p>
                  {
                    [
                      'A golden pool of light at night.',
                      'A quiet spot to watch the garden grow.',
                      'A snug little stop for visiting songbirds.',
                      'Airy chime notes join your soundtrack.',
                    ][i]
                  }
                </p>
                <div className="item-bottom">
                  <span className="yield-line">{d.bio ? `${d.bio} Bio needed` : 'Cosmetic'}</span>
                  <PriceButton
                    cost={d.cost}
                    onClick={() => {
                      if (g.s.bio < d.bio) {
                        ui.toast(`Reach ${d.bio} Bio first.`);
                        return;
                      }
                      if (g.s.seeds < d.cost) {
                        ui.toast(`Gather ${Math.ceil(d.cost - g.s.seeds)} more Seeds.`);
                        return;
                      }
                      ui.decorate(i);
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          {g.s.decor.some((v) => v !== null) && (
            <>
              <SectionLabel>Placed decorations</SectionLabel>
              {g.s.decor.map((v, i) =>
                v === null ? null : (
                  <div className="setting-line" key={i}>
                    <span>
                      {DECOR[v].name} <small>Anchor {i + 1}</small>
                    </span>
                    <button
                      className="paper-button"
                      onClick={() => {
                        g.s.decor[i] = null;
                        g.persist();
                        g.emit();
                        ui.toast('Decoration removed.');
                      }}
                    >
                      Remove
                    </button>
                  </div>
                ),
              )}
            </>
          )}
        </>
      )}
      <p className="sheet-footnote">
        Only a little patience is needed. Your valley grows at its own pace.
      </p>
    </Panel>
  );
}
export function PlotSheet() {
  const g = useGame(),
    ui = useUI(),
    p = g.s.plots[ui.plot],
    [confirm, setConfirm] = useState(false);
  const region = REGIONS[Math.floor(ui.plot / 3)];
  return (
    <Panel
      title={p.kind ? habitat(p.kind).name : 'An empty stone basin'}
      kicker={`${region.toUpperCase()} / PLOT ${String(ui.plot + 1).padStart(2, '0')}`}
      icon={p.kind ?? 'build'}
      onClose={ui.close}
    >
      {!p.kind ? (
        <>
          <p className="sheet-intro">A small patch of possibility. What shall we grow here?</p>
          {HABITATS.filter((h) => h.region <= g.s.regions).map((h) => (
            <div className="catalog-item" key={h.id}>
              <Icon name={h.id} size={57} />
              <div className="catalog-copy">
                <h3>{h.name}</h3>
                <p>{h.note}</p>
                <div className="item-bottom">
                  <span className="yield-line">
                    +{h.rate}/s <i />+{h.bio} Bio
                  </span>
                  <PriceButton
                    cost={g.cost(h.id)}
                    onClick={() => {
                      const first = !p.discovered;
                      const err = g.plant(ui.plot, h.id);
                      if (err) {
                        ui.toast(err);
                        return;
                      }
                      audio.play('fanfare');
                      ui.close();
                      ui.toast(`${h.name} planted!${first ? ' +1 Golden Star' : ''}`);
                    }}
                  />
                </div>
              </div>
            </div>
          ))}
          <p className="gentle-note">
            <Icon name="pip" size={29} />
            Hold the Starter Sprout or play Bloom Match to gather Seeds.
          </p>
        </>
      ) : (
        <>
          <div className="habitat-showcase">
            <Icon name={p.kind} size={94} />
            <span className="eyebrow">
              {p.level < 3 ? 'BUDDING' : p.level < 5 ? 'THRIVING' : 'RADIANT MASTER'}
            </span>
            <h3>Level {p.level} habitat</h3>
            <div className="tier-pips">
              {[1, 2, 3, 4, 5].map((n) => (
                <i key={n} className={p.level >= n ? 'filled' : ''} />
              ))}
            </div>
          </div>
          <p className="modal-prose">{habitat(p.kind).note}</p>
          <div className="detail-line">
            <span>Base production</span>
            <b>{(habitat(p.kind).rate * LEVEL_MULT[p.level]).toFixed(1)} Seeds/s</b>
          </div>
          {habitat(p.kind).dew > 0 && (
            <div className="detail-line">
              <span>Spring Dew</span>
              <b>{(habitat(p.kind).dew * LEVEL_MULT[p.level]).toFixed(2)}/s</b>
            </div>
          )}
          <div className="detail-line">
            <span>Neighbor synergy</span>
            <b>{g.synergy(ui.plot) ? `+${g.neighborBonus * 100}% active` : 'Not connected'}</b>
          </div>
          <p className="microcopy left">
            One different neighboring habitat boosts this plot by {g.neighborBonus * 100}%. Multiple
            neighbors do not stack.
          </p>
          {p.level < 5 ? (
            <button
              className="green-button full"
              onClick={() => {
                const err = g.upgrade(ui.plot);
                if (err) ui.toast(err);
                else {
                  audio.play('fanfare');
                  ui.toast(`Your habitat grew to Level ${p.level}!`);
                }
              }}
            >
              Upgrade to Lv {p.level + 1}
              <Money amount={Math.round(habitat(p.kind).cost * UPGRADE_COST[p.level])} />
            </button>
          ) : (
            <div className="gentle-note">
              <Icon name="star" />
              Fully grown. A radiant part of your sanctuary.
            </div>
          )}
          <Ornament />
          {confirm ? (
            <div className="confirmation">
              <b>Make room for a new habitat?</b>
              <p>
                Receive {compact(Math.floor(p.invested * 0.5))} Seeds back. Your biodiversity
                discoveries stay with you.
              </p>
              <div className="button-row">
                <button className="paper-button" onClick={() => setConfirm(false)}>
                  Keep growing
                </button>
                <button
                  className="amber-button"
                  onClick={() => {
                    g.clear(ui.plot);
                    setConfirm(false);
                    ui.toast('Basin cleared. Half your investment was returned.');
                  }}
                >
                  Clear basin
                </button>
              </div>
            </div>
          ) : (
            <button className="text-button" onClick={() => setConfirm(true)}>
              Replant this basin <small>(50% Seed refund)</small>
            </button>
          )}
        </>
      )}
    </Panel>
  );
}
export function BlessingsSheet() {
  const g = useGame(),
    ui = useUI();
  return (
    <Panel
      title="Sanctuary Blessings"
      kicker="A LITTLE EXTRA MAGIC"
      icon="blessings"
      onClose={ui.close}
    >
      <div className="balance-line">
        <span>Your collected Dew</span>
        <Money amount={g.s.dew} type="dew" />
      </div>
      {BLESSINGS.map((b, i) => {
        const lv = g.s.blessings[i],
          cost = b.costs[lv];
        return (
          <div className="catalog-item" key={b.name}>
            <Icon name={b.icon} size={48} />
            <div className="catalog-copy">
              <h3>{b.name}</h3>
              <p>{b.note}</p>
              <div className="item-bottom">
                <div className="tier-pips">
                  {b.costs.map((_, j) => (
                    <i key={j} className={j < lv ? 'filled' : ''} />
                  ))}
                </div>
                {cost === undefined ? (
                  <span className="completed-text">Fully blessed</span>
                ) : (
                  <PriceButton
                    type="dew"
                    cost={cost}
                    onClick={() => {
                      const err = g.buyBlessing(i);
                      if (err) ui.toast(err);
                      else {
                        audio.play('wave');
                        ui.toast(`${b.name}: Tier ${lv + 1} unlocked.`);
                      }
                    }}
                  />
                )}
              </div>
            </div>
          </div>
        );
      })}
    </Panel>
  );
}
export function JournalSheet() {
  const g = useGame(),
    ui = useUI(),
    [tab, setTab] = useState('Wildlife'),
    [inspect, setInspect] = useState(-1),
    discovered = g.s.plots.filter((p) => p.discovered).length;
  return (
    <Panel
      title="The Valley Journal"
      kicker="A FIELD GUIDE TO YOUR WORLD"
      icon="journal"
      onClose={ui.close}
    >
      <Tabs items={['Wildlife', 'Moments', 'Voice']} active={tab} onChange={setTab} />
      {tab === 'Wildlife' ? (
        <>
          <div className="journal-progress">
            <span>
              <Icon name="leaf" size={19} />
              <b>{compact(g.s.bio)} Biodiversity</b>
            </span>
            <small>{g.wildlife} / 8 discovered</small>
          </div>
          <div className="progress-track">
            <i style={{ width: `${Math.min(100, (g.s.bio / 420) * 100)}%` }} />
          </div>
          <p className="microcopy left">Each new species adds 2% to global Seed growth.</p>
          <div className="wildlife-grid">
            {WILDLIFE.map(([name, bio, icon, note], i) => (
              <button
                key={name}
                className={`wildlife-entry ${g.s.bio < bio ? 'undiscovered' : ''} ${inspect === i ? 'inspected' : ''}`}
                onClick={() => setInspect(inspect === i ? -1 : i)}
              >
                <Icon name={icon} size={46} />
                <b>{name}</b>
                <small>{g.s.bio >= bio ? 'At home' : `${bio} Bio`}</small>
                {inspect === i && <p>{note}</p>}
              </button>
            ))}
          </div>
          {g.s.critters.length > 0 && (
            <>
              <SectionLabel>Little wanderers</SectionLabel>
              <p className="modal-prose">
                {g.s.critters.join(' · ')}. Each welcomed friend adds 1% Seed growth.
              </p>
            </>
          )}
        </>
      ) : tab === 'Moments' ? (
        <>
          <p className="sheet-intro">The small things worth remembering.</p>
          <div className="moment-list">
            {g.s.moments.map((m, i) => (
              <article key={m.at + '-' + i}>
                <span className="moment-dot" />
                <small>
                  {new Date(m.at).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}{' '}
                  &middot;{' '}
                  {new Date(m.at).toLocaleTimeString(undefined, {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </small>
                <p>{m.text}</p>
              </article>
            ))}
          </div>
        </>
      ) : (
        <>
          <p className="sheet-intro">
            Listen closely. As the valley returns, your planet finds its voice.
          </p>
          {VOICE.map((v, i) => {
            const unlocked = i === 5 ? g.s.heart : discovered >= [1, 3, 6, 9, 12][i];
            return (
              <div className={`voice-entry ${unlocked ? 'revealed' : ''}`} key={i}>
                <span className="eyebrow">FRAGMENT {ROMAN[i] ?? (i === 4 ? 'V' : 'VI')}</span>
                <p>
                  {unlocked
                    ? `“${v}”`
                    : i === 5
                      ? 'Awaken the Heart Tree to listen.'
                      : `Restore ${[1, 3, 6, 9, 12][i]} ${i === 0 ? 'habitat' : 'habitats'} to listen.`}
                </p>
              </div>
            );
          })}
        </>
      )}
      <div className="future-planets">
        <Icon name="planet" size={38} />
        <div>
          <span className="eyebrow">FUTURE PLANETS · COMING SOON</span>
          <h3>Beyond the valley</h3>
          <p>Coral Atoll &amp; Frostbloom Tundra</p>
          <small>A glimpse of future worlds, not part of this demo.</small>
        </div>
      </div>
    </Panel>
  );
}
export function WaystoneSheet() {
  const g = useGame(),
    ui = useUI(),
    w = STONES[ui.stone],
    open = g.s.regions > ui.stone + 1;
  return (
    <Panel
      title={['Terrace Waystone', 'Canyon Waystone', 'Summit Waystone'][ui.stone]}
      kicker="AN ANCIENT CROSSING"
      onClose={ui.close}
      wide
    >
      <div className="reward-body">
        <Icon name="waystone" size={87} />
        <h3>{open ? 'The path is open' : REGIONS[ui.stone + 1] + ' awaits'}</h3>
        <p>
          {open
            ? 'The warm runes remember your kindness.'
            : 'A little restoration will wake the runes and part the mist.'}
        </p>
        <div className="detail-line">
          <span>Restored habitats</span>
          <b>
            {Math.min(g.planted, w.plots)} / {w.plots}
          </b>
        </div>
        {open ? (
          <button
            className="green-button full"
            onClick={() => {
              ui.world()?.jump(ui.stone + 1);
              ui.close();
            }}
          >
            Explore the region
          </button>
        ) : (
          <button
            className="green-button full"
            onClick={() => {
              const err = g.awaken(ui.stone);
              if (err) ui.toast(err);
              else {
                audio.play('fanfare');
                ui.chapter(ui.stone + 1);
              }
            }}
          >
            Awaken Waystone <Money amount={w.cost} />
          </button>
        )}
      </div>
    </Panel>
  );
}
export function HeartSheet() {
  const g = useGame(),
    ui = useUI();
  return (
    <Panel title="Ancient Heart Tree" kicker="THE SUMMIT SANCTUARY" onClose={ui.close} wide>
      <div className="reward-body">
        <Icon name="grove" size={96} />
        <h3>{g.s.heart ? 'The heart is awake' : 'A heartbeat beneath the bark'}</h3>
        <p>Every habitat, every small kindness, has been leading here.</p>
        <div className="detail-line">
          <span>Habitats restored</span>
          <b>{g.planted} / 12</b>
        </div>
        <div className="detail-line">
          <span>Biodiversity</span>
          <b>{Math.min(420, g.s.bio)} / 420</b>
        </div>
        <div className="reward-values">
          <Money amount={12000} />
          <Money amount={120} type="dew" />
        </div>
        <button
          className="green-button full"
          onClick={() => {
            const err = g.awakenHeart();
            if (err) ui.toast(err);
            else {
              audio.play('fanfare');
              ui.finale();
            }
          }}
        >
          {g.s.heart ? 'View Revival Postcard' : 'Awaken the Heart Tree'}
        </button>
      </div>
    </Panel>
  );
}
export function GoalsSheet() {
  const g = useGame(),
    ui = useUI();
  return (
    <Panel title="Sanctuary Milestones" kicker="SANCTUARY STEPS" icon="star" onClose={ui.close}>
      {GOALS.map((goal, i) => (
        <div className={`milestone ${g.s.goal === i ? 'current' : ''}`} key={goal[0]}>
          <span className="milestone-number">
            {g.s.goal > i ? <Icon name="check" size={18} /> : String(i + 1).padStart(2, '0')}
          </span>
          <div>
            <h3>{goal[0]}</h3>
            <div className="small-rewards">
              {i === 9 ? (
                <span>Revival Postcard</span>
              ) : (
                <>
                  <Money amount={goal[1]} size={15} />
                  <Money amount={goal[2]} size={15} type="dew" />
                </>
              )}
            </div>
            {i === g.s.goal && g.goalReady() && (
              <button
                className="price-button"
                onClick={() => {
                  g.claimGoal();
                  audio.play('fanfare');
                  ui.toast('Milestone rewards gathered.');
                  if (i === 9) ui.finale();
                }}
              >
                Claim reward
              </button>
            )}
          </div>
        </div>
      ))}
    </Panel>
  );
}