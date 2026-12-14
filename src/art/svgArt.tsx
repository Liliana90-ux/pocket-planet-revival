import type { CSSProperties, ReactNode } from 'react';
import type { Gem } from '../game/types';
const G = (s: string) => `url(#ppr-${s})`;
const palettes: Record<string, string[]> = {
  dew: ['#e9ffff', '#85eaf5', '#249ec9', '#195887'],
  gold: ['#fff8c5', '#ffda66', '#d49929', '#89501d'],
  rose: ['#ffe2d0', '#ff9aa4', '#d74e7e', '#9a3663'],
  leaf: ['#effab3', '#b9df77', '#66a652', '#285e41'],
  plum: ['#f0d6ff', '#c4a0f1', '#9164c2', '#583c86'],
  wood: ['#efd3a0', '#c39963', '#936d44', '#5b422d'],
  cream: ['#fffcef', '#fcf2cc', '#ddcc9e', '#a79970'],
  stone: ['#e3dfc4', '#c1c4aa', '#8f9983', '#677564'],
  aqua: ['#edffd7', '#a6e3c6', '#57ad9d', '#387467'],
  coral: ['#ffe2a6', '#edaa6a', '#c57646', '#8c5034'],
  ink: ['#9b9a85', '#687968', '#4a5d4d', '#324939'],
};
const gemPaths = [
  'M32 4C28 15 10 28 10 40C10 53 20 60 32 60C46 60 56 51 54 38C52 25 39 15 32 4Z',
  'M32 5Q37 15 43 12Q44 21 50 20L51 28Q59 32 54 41Q53 52 41 56L32 61L22 56Q11 52 10 42Q5 33 13 28L14 20Q21 22 22 13Q28 15 32 5Z',
  'M32 16C41-3 59 10 50 25C71 25 67 47 48 46C56 63 35 69 29 52C15 66 0 49 14 37C-3 29 10 8 25 18Q28 9 32 16Z',
  'M32 26C20 11 28 1 38 6C48 3 55 17 41 29C58 17 65 31 57 39C57 50 43 51 34 40Q34 55 25 61L21 55Q29 49 29 39C12 56 0 43 9 32C3 19 18 13 32 26Z',
  'M31 17C42 9 52 15 51 25C65 31 57 44 50 46C49 58 36 64 27 56C16 59 7 49 10 39C0 27 13 15 23 19Q26 15 31 17Z',
];
function GemFace({ t }: { t: number }) {
  const col = ['dew', 'gold', 'rose', 'leaf', 'plum'][t],
    rim = ['#24678b', '#a26820', '#a13e69', '#3c7545', '#654287'][t];
  return (
    <g>
      <ellipse cx="33" cy="57" rx="22" ry="4.4" fill="#382c40" opacity=".22" />
      <path d={gemPaths[t]} fill={G(col)} stroke={rim} strokeWidth="2.5" strokeLinejoin="round" />
      {t === 0 && (
        <>
          <path
            d="M19 43Q20 54 35 53Q46 52 49 42Q44 49 35 48Q26 49 19 43"
            fill="#b1ffff"
            opacity=".74"
          />
          <path d="M26 24Q17 31 17 38" stroke="#edffff" strokeWidth="5.8" strokeLinecap="round" />
          <path
            d="M35 17Q39 25 43 29"
            fill="none"
            stroke="#d6fcff"
            strokeWidth="1.8"
            opacity=".7"
          />
        </>
      )}
      {t === 1 && (
        <>
          <path
            d="M18 32C20 17 45 17 47 33C50 49 22 52 23 36C23 26 40 25 40 35C40 40 33 41 31 36"
            fill="none"
            stroke="#b17c29"
            strokeWidth="4.8"
            strokeLinecap="round"
          />
          <path
            d="M17 30C22 16 44 18 46 32C49 47 22 49 24 34C26 25 40 25 39 34"
            fill="none"
            stroke="#ffe8a0"
            strokeWidth="2.7"
            strokeLinecap="round"
          />
        </>
      )}
      {t === 2 && (
        <>
          {[0, 72, 144, 216, 288].map((a) => (
            <g key={a} transform={`rotate(${a} 32 32)`}>
              <path d="M29 29Q21 21 25 16Q29 21 32 28" fill="#ba4873" opacity=".66" />
              <ellipse
                cx="29"
                cy="13"
                rx="4.6"
                ry="2.3"
                fill="#fff6e5"
                opacity=".83"
                transform="rotate(-20 29 13)"
              />
            </g>
          ))}
          <circle cx="32" cy="33" r="9" fill={G('gold')} stroke="#a4613d" strokeWidth="1.5" />
          <ellipse cx="29" cy="29" rx="3.7" ry="2.2" fill="#fffbe1" />
        </>
      )}
      {t === 3 && (
        <>
          <path
            d="M31 35Q34 27 39 13M30 34L16 25M34 35L51 33"
            stroke="#589846"
            strokeWidth="4"
            fill="none"
            strokeLinecap="round"
          />
          <path
            d="M30 33L38 14M29 32L17 25M34 33L49 31"
            stroke="#e4efac"
            strokeWidth="2"
            fill="none"
            strokeLinecap="round"
          />
        </>
      )}
      {t === 4 && (
        <>
          {[
            [21, 28, 11],
            [39, 23, 10],
            [45, 38, 11],
            [28, 46, 11],
            [20, 40, 10],
            [32, 33, 12],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <circle cx={x} cy={y} r={r} fill={G('plum')} stroke="#745199" strokeWidth="1.3" />
              <ellipse
                cx={x - 3}
                cy={y - 4}
                rx="3.8"
                ry="2.1"
                fill="#f6e6ff"
                opacity=".9"
                transform={`rotate(-24 ${x - 3} ${y - 4})`}
              />
            </g>
          ))}
          <path
            d="M32 21Q18 17 20 8Q34 5 36 17Q41 7 50 10Q46 19 36 21"
            fill={G('leaf')}
            stroke="#4d7946"
            strokeWidth="1.5"
          />
        </>
      )}
      {t !== 4 && (
        <path
          d={
            t === 3
              ? 'M56 35Q52 45 42 43'
              : t === 2
                ? 'M57 32Q60 39 51 42'
                : t === 1
                  ? 'M48 42Q45 51 35 54'
                  : 'M49 40Q48 50 37 54'
          }
          fill="none"
          stroke="#ffefbb"
          strokeWidth="2.8"
          opacity=".72"
          strokeLinecap="round"
        />
      )}
      {t !== 0 && t !== 4 && (
        <path
          d={t === 3 ? 'M31 13Q34 8 37 10' : t === 2 ? 'M38 12Q42 8 46 12' : 'M18 24Q22 18 27 19'}
          stroke="#fffdeb"
          strokeWidth="4.5"
          fill="none"
          strokeLinecap="round"
        />
      )}
      <circle cx={t === 4 ? 16 : 20} cy={t === 4 ? 25 : 31} r="1.8" fill="#fffdea" />
    </g>
  );
}
function Leaf({ transform = '' }: { transform?: string }) {
  return (
    <g transform={transform}>
      <path d="M11 47Q6 13 50 9Q55 41 11 47Z" fill={G('leaf')} stroke="#3c6741" strokeWidth="2" />
      <path
        d="M10 49Q29 29 45 15M25 34L22 23M31 28L42 28"
        fill="none"
        stroke="#e3e9a8"
        strokeWidth="2.2"
        strokeLinecap="round"
      />
      <path
        d="M16 32Q18 22 28 18"
        stroke="#f9f8cc"
        strokeWidth="3"
        fill="none"
        strokeLinecap="round"
      />
    </g>
  );
}
function Pip() {
  return (
    <g>
      <ellipse cx="33" cy="58" rx="21" ry="4" fill="#344e37" opacity=".24" />
      <path d="M31 22Q32 12 34 9" stroke="#557543" strokeWidth="3" />
      <Leaf transform="translate(33 0) rotate(12) scale(.36)" />
      <Leaf transform="translate(35 -1) scale(-.4 .4)" />
      <path
        d="M32 18C23 22 12 29 12 44C12 57 22 60 33 60C49 60 56 52 53 40C51 30 41 25 32 18Z"
        fill={G('cream')}
        stroke="#a38f5a"
        strokeWidth="1.8"
      />
      <ellipse cx="22" cy="57" rx="8" ry="5" fill={G('cream')} stroke="#b3a479" />
      <ellipse cx="43" cy="57" rx="8" ry="5" fill={G('cream')} stroke="#b3a479" />
      {[24, 41].map((x) => (
        <g className="pip-eye" key={x}>
          <ellipse cx={x} cy="39" rx="3.5" ry="4.6" fill="#49372c" />
          <circle cx={x - 1} cy="37.5" r="1.45" fill="#fffced" />
        </g>
      ))}
      <path
        d="M29 44Q33 48 37 43"
        fill="none"
        stroke="#72523e"
        strokeWidth="1.7"
        strokeLinecap="round"
      />
      <ellipse cx="18" cy="44" rx="4.5" ry="2.5" fill="#edab99" opacity=".8" />
      <ellipse cx="47" cy="44" rx="4.5" ry="2.5" fill="#edab99" opacity=".8" />
      <path d="M18 47Q20 52 23 50M47 47Q45 52 42 50" stroke="#c5b784" strokeWidth="2" fill="none" />
    </g>
  );
}
function Chest() {
  return (
    <g filter={G('gem-shadow')}>
      <path
        d="M6 27Q7 10 22 10L46 13Q57 14 58 29L56 50L19 57L7 47Z"
        fill={G('wood')}
        stroke="#68492b"
        strokeWidth="2.5"
      />
      <path
        d="M8 28L22 36L58 28L57 35L22 44L8 36Z"
        fill={G('gold')}
        stroke="#986c30"
        strokeWidth="1.5"
      />
      <path
        d="M16 14Q11 22 15 31L21 34Q18 22 23 12ZM43 14Q51 20 49 30L54 29Q57 20 49 15Z"
        fill={G('gold')}
        stroke="#b58536"
        strokeWidth="1.3"
      />
      <path d="M21 39L21 55M48 33L47 51" stroke={G('gold')} strokeWidth="5" />
      <path
        d="M28 29L39 27L41 40L31 44L27 37Z"
        fill={G('gold')}
        stroke="#91632b"
        strokeWidth="1.6"
      />
      <path d="M34 31L38 35L34 40L31 35Z" fill={G('aqua')} stroke="#698349" />
      <path
        d="M25 16Q34 15 40 19"
        fill="none"
        stroke="#ffe3a0"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
    </g>
  );
}
const Star = () => (
  <g filter={G('gem-shadow')}>
    <path
      d="M32 4L40 22L60 25L45 39L48 59L31 49L13 58L17 38L3 24L24 21Z"
      fill={G('gold')}
      stroke="#9c6927"
      strokeWidth="2.4"
      strokeLinejoin="round"
    />
    <path
      d="M31 12L27 26L13 28"
      fill="none"
      stroke="#fff7cc"
      strokeWidth="3.8"
      strokeLinejoin="round"
      strokeLinecap="round"
    />
    <path d="M31 35L44 52L40 38L53 28Z" fill="#e49f32" opacity=".7" />
  </g>
);
function Animal({ name }: { name: string }) {
  const eye = (x: number, y: number) => (
    <g>
      <ellipse cx={x} cy={y} rx="2.5" ry="3.3" fill="#3b3028" />
      <circle cx={x - 0.8} cy={y - 1} r="1" fill="#fff9db" />
    </g>
  );
  if (name === 'bunny')
    return (
      <g stroke="#a79877" strokeWidth="1.7">
        <ellipse cx="24" cy="18" rx="7" ry="16" transform="rotate(-16 24 18)" fill={G('cream')} />
        <ellipse cx="40" cy="17" rx="7" ry="16" transform="rotate(11 40 17)" fill={G('cream')} />
        <path
          d="M21 8Q18 16 25 23M42 6Q46 14 38 24"
          fill="none"
          stroke="#dbafa3"
          strokeWidth="3.5"
        />
        <ellipse cx="32" cy="41" rx="23" ry="19" fill={G('cream')} />
        {eye(24, 37)}
        {eye(41, 37)}
        <path d="M28 44Q32 40 36 44L32 48Z" fill={G('rose')} />
        <path d="M12 44L5 42M13 48L6 50M49 44L59 42M49 48L58 50" fill="none" strokeWidth="1" />
      </g>
    );
  if (name === 'turtle')
    return (
      <g>
        <ellipse cx="21" cy="49" rx="8" ry="6" fill={G('leaf')} />
        <ellipse cx="42" cy="50" rx="7" ry="6" fill={G('leaf')} />
        <path
          d="M5 43Q8 12 29 12Q49 13 51 42Q27 53 5 43Z"
          fill={G('aqua')}
          stroke="#66845b"
          strokeWidth="2.2"
        />
        <path
          d="M17 21L28 18L36 27L31 37L20 38L13 30ZM35 27L48 29M20 39L17 45"
          fill="none"
          stroke="#7faa79"
          strokeWidth="2.5"
        />
        <ellipse
          cx="51"
          cy="37"
          rx="11"
          ry="9"
          fill={G('leaf')}
          stroke="#76965f"
          strokeWidth="1.5"
        />
        {eye(55, 34)}
      </g>
    );
  if (name === 'hedgehog' || name === 'mole')
    return (
      <g>
        <path
          d={
            name === 'hedgehog'
              ? 'M5 40L4 30L9 29L8 21L14 22L16 13L23 16L29 9L32 15L41 11L43 19L50 22L47 40Q36 54 10 47Z'
              : 'M6 39Q6 19 24 15C40 9 52 25 47 43Q28 57 10 46Z'
          }
          fill={G(name === 'mole' ? 'ink' : 'wood')}
          stroke="#796a50"
          strokeWidth="2"
        />
        <path
          d="M28 31Q40 22 48 32L59 40Q58 48 43 50Q27 47 28 31Z"
          fill={G('cream')}
          stroke="#9b8b6c"
          strokeWidth="1.5"
        />
        {eye(44, 34)}
        <ellipse cx="57" cy="40" rx="4" ry="3" fill={G('coral')} />
        <ellipse cx="19" cy="49" rx="7" ry="4" fill={G('wood')} />
      </g>
    );
  if (name === 'butterfly')
    return (
      <g stroke="#6e573b" strokeWidth="1.8">
        {[false, true].map((f) => (
          <g key={String(f)} transform={f ? 'translate(64 0) scale(-1 1)' : ''}>
            <path d="M31 32C13-1-1 9 9 30Q12 39 26 39C0 35 12 67 29 46Z" fill={G('gold')} />
            <path d="M26 31Q5 10 12 25Q17 33 26 31" fill={G('coral')} />
            <path d="M27 39Q13 39 17 47Q24 47 27 39" fill={G('aqua')} />
          </g>
        ))}
        <path d="M31 29Q31 22 24 19M33 29Q36 21 42 21" fill="none" />
        <ellipse cx="32" cy="37" rx="3" ry="14" fill={G('wood')} />
      </g>
    );
  if (name === 'bird' || name === 'crane')
    return (
      <g stroke="#687d72" strokeWidth="1.5">
        <path
          d="M26 48L24 58M39 48L38 58M19 58L28 58M33 58L42 58"
          stroke="#987449"
          strokeWidth="2.6"
        />
        <path
          d="M12 31Q19 40 29 29Q33 9 45 16C59 20 55 34 46 42Q33 61 16 47L5 42L15 41Z"
          fill={G(name === 'crane' ? 'cream' : 'dew')}
        />
        <path d="M16 37Q31 26 39 32Q34 47 19 45Z" fill={G(name === 'crane' ? 'stone' : 'aqua')} />
        <path d="M50 25L62 29L51 32Z" fill={G('gold')} />
        {eye(44, 24)}
        <path d="M22 37Q29 32 33 33" fill="none" stroke="#f4ffe8" strokeWidth="2.5" />
      </g>
    );
  if (name === 'beetle' || name === 'firefly')
    return (
      <g stroke="#56694c" strokeWidth="2">
        <path
          d="M19 29L9 23M18 38L7 39M20 45L12 54M45 27L54 20M46 38L57 38M44 47L53 53"
          fill="none"
          strokeWidth="3"
          strokeLinecap="round"
        />
        {name === 'firefly' && <circle cx="32" cy="45" r="17" fill={G('gold')} />}
        <ellipse cx="32" cy="22" rx="11" ry="10" fill={G('ink')} />
        <ellipse cx="32" cy="37" rx="17" ry="21" fill={G(name === 'firefly' ? 'gold' : 'aqua')} />
        <path d="M31 17Q35 37 31 57" fill="none" />
        <ellipse
          cx="24"
          cy="29"
          rx="4"
          ry="7"
          transform="rotate(25 24 29)"
          fill="#deffe6"
          stroke="none"
        />
        <path d="M26 15L22 8M38 15L43 8" />
      </g>
    );
  if (name === 'frog')
    return (
      <g>
        <ellipse cx="31" cy="49" rx="25" ry="8" fill={G('leaf')} stroke="#568148" strokeWidth="2" />
        <path
          d="M10 39Q9 24 15 24C9 6 33 7 31 23C35 6 56 11 50 28Q63 47 43 51Q22 56 12 46Z"
          fill={G('leaf')}
          stroke="#537a42"
          strokeWidth="2"
        />
        {eye(23, 20)}
        {eye(43, 21)}
        <path d="M18 36Q33 47 48 34" stroke="#537644" strokeWidth="2.5" fill="none" />
        <ellipse cx="19" cy="33" rx="5" ry="3" fill="#dca78b" />
        <ellipse cx="47" cy="32" rx="5" ry="3" fill="#dca78b" />
      </g>
    );
  return (
    <g stroke="#8e6845" strokeWidth="1.8">
      {name === 'deer' && (
        <path
          d="M19 22Q12 14 15 3M16 13L8 8M43 21Q53 15 48 3M49 14L57 8"
          fill="none"
          strokeWidth="3.2"
          strokeLinecap="round"
        />
      )}
      <path
        d="M11 34Q6 17 9 9Q24 13 27 24Q34 19 39 24Q46 12 57 10Q60 24 53 34Q53 48 33 57Q14 50 11 34Z"
        fill={G(name === 'deer' ? 'wood' : 'coral')}
      />
      <path d="M13 16L23 26L15 29ZM50 18L44 27L52 28Z" fill="#cc9c88" />
      <path
        d="M12 36Q23 34 32 45Q43 34 53 35Q48 51 33 55Q17 50 12 36Z"
        stroke="none"
        fill={G('cream')}
      />
      {eye(23, 34)}
      {eye(42, 34)}
      <path d="M27 45Q32 40 38 45L33 51Z" fill="#654835" />
      <path d="M26 22Q30 20 34 21" stroke="#ffe3ad" strokeWidth="2.8" fill="none" />
    </g>
  );
}
function HabitatArt({ n }: { n: number }) {
  return (
    <g>
      <ellipse
        cx="32"
        cy="51"
        rx="28"
        ry="10"
        fill={G('wood')}
        stroke="#7a7148"
        strokeWidth="1.6"
      />
      <ellipse cx="32" cy="46" rx="28" ry="10" fill={G('leaf')} />
      {n === 0 ? (
        <>
          {[
            [18, 37, 12],
            [35, 31, 15],
            [48, 40, 10],
            [31, 43, 11],
          ].map(([x, y, r], i) => (
            <g key={i}>
              <ellipse cx={x} cy={y} rx={r} ry={r * 0.82} fill={G('leaf')} stroke="#659052" />
              <path
                d={`M${x - r * 0.6} ${y - 1}q1 -7 8 -7`}
                stroke="#e0ed9e"
                fill="none"
                strokeWidth="2"
              />
            </g>
          ))}
          <Leaf transform="translate(36 16) scale(.44)" />
        </>
      ) : n === 1 ? (
        <>
          {[
            [13, 29],
            [24, 15],
            [38, 24],
            [49, 17],
            [33, 38],
            [52, 37],
          ].map(([x, y], i) => (
            <g key={i}>
              <path
                d={`M${x - 3} 47Q${x + 5} 32 ${x} ${y}`}
                stroke="#507b47"
                fill="none"
                strokeWidth="2.6"
              />
              <g transform={`translate(${x - 9} ${y - 10}) scale(.3)`}>
                <GemFace t={i % 3 === 0 ? 2 : i % 3 === 1 ? 1 : 4} />
              </g>
            </g>
          ))}
        </>
      ) : n === 3 ? (
        <>
          <ellipse
            cx="32"
            cy="42"
            rx="22"
            ry="9"
            fill={G('dew')}
            stroke="#718779"
            strokeWidth="3"
          />
          <path d="M17 42Q28 47 40 42" stroke="#d6ffff" fill="none" strokeWidth="2" />
          <Leaf transform="translate(35 28) scale(.32)" />
          <g transform="translate(32 23) scale(.29)">
            <GemFace t={2} />
          </g>
        </>
      ) : n === 4 ? (
        <>
          {[
            [20, 24, 1],
            [42, 29, 0.76],
            [29, 38, 0.55],
          ].map(([x, y, z], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${z})`}>
              <path d="M-5 2Q-2 13 -7 21Q-1 25 6 21L4 0Z" fill={G('cream')} stroke="#9d8f64" />
              <path
                d="M-16 1Q-10-21 1-16Q13-13 17 3Q2 10-16 1Z"
                fill={G(i ? 'gold' : 'rose')}
                stroke="#9f634b"
              />
              <ellipse cx="-5" cy="-7" rx="3.4" ry="2" fill="#fff5d8" />
              <circle cx="7" cy="-2" r="2.2" fill="#fff5d8" />
            </g>
          ))}
        </>
      ) : (
        <>
          {[
            [25, 43, 1],
            [44, 47, 0.7],
          ].map(([x, y, z], i) => (
            <g key={i} transform={`translate(${x} ${y}) scale(${z})`}>
              <path d="M-7 5Q0-9-4-23L3-26Q2-5 9 5Z" fill={G('wood')} stroke="#816445" />
              {[
                [-9, -22, 12],
                [7, -24, 13],
                [-1, -33, 13],
                [0, -21, 14],
              ].map(([a, b, r], j) => (
                <circle
                  key={j}
                  cx={a}
                  cy={b}
                  r={r}
                  fill={G('leaf')}
                  stroke="#67905b"
                  strokeWidth="1"
                />
              ))}
              {n === 5 &&
                [
                  [-9, -21],
                  [8, -25],
                  [-4, -32],
                  [3, -17],
                ].map(([a, b], j) => (
                  <circle key={j} cx={a} cy={b} r="3.4" fill={G(j % 2 ? 'gold' : 'coral')} />
                ))}
            </g>
          ))}
        </>
      )}
    </g>
  );
}
function symbols(): Record<string, ReactNode> {
  const stroke = (d: string, w = 4) => (
    <path
      d={d}
      fill="none"
      stroke="currentColor"
      strokeWidth={w}
      strokeLinejoin="round"
      strokeLinecap="round"
    />
  );
  return {
    seeds: <GemFace t={1} />,
    dew: <GemFace t={0} />,
    flower: <GemFace t={2} />,
    bio: <Leaf />,
    leaf: <Leaf />,
    star: <Star />,
    chest: <Chest />,
    pip: <Pip />,
    'pip-happy': (
      <g>
        <Pip />
        {[24, 41].map((x) => (
          <path
            key={x}
            transform={`translate(${x} 39)`}
            d="M0-3L1-1L3 0L1 1L0 3L-1 1L-3 0L-1-1Z"
            fill="#fff2b9"
          />
        ))}
      </g>
    ),
    planet: (
      <g>
        <circle cx="32" cy="36" r="20" fill={G('aqua')} stroke="#d9c682" strokeWidth="2" />
        <path
          d="M15 26Q28 17 26 28L36 31L32 39L21 39L19 46M42 29L48 33L46 42L39 39Z"
          fill={G('leaf')}
        />
        <ellipse
          cx="32"
          cy="39"
          rx="30"
          ry="8"
          transform="rotate(-23 32 39)"
          fill="none"
          stroke={G('gold')}
          strokeWidth="3.5"
        />
        <Leaf transform="translate(29 1) scale(.36)" />
        <Leaf transform="translate(33 -1) scale(-.34 .34)" />
      </g>
    ),
    bloom: (
      <g>
        {Array.from({ length: 6 }, (_, i) => (
          <path
            key={i}
            d="M32 34Q14 20 31 4Q47 20 32 34Z"
            transform={`rotate(${i * 60} 32 34)`}
            fill={G(i % 2 ? 'leaf' : 'cream')}
            stroke="#a59e5c"
            strokeWidth="1.4"
          />
        ))}
        <circle cx="32" cy="34" r="9" fill={G('gold')} />
      </g>
    ),
    build: (
      <g>
        <path
          d="M15 32L48 32L43 56Q31 62 20 55Z"
          fill={G('coral')}
          stroke="#8a5b36"
          strokeWidth="2"
        />
        <path
          d="M12 30Q32 26 51 30L50 38Q32 42 13 37Z"
          fill={G('gold')}
          stroke="#937238"
          strokeWidth="2"
        />
        <path d="M31 32L30 15" stroke="#648542" strokeWidth="3" />
        <Leaf transform="translate(29 0) scale(.46)" />
        <Leaf transform="translate(33 4) scale(-.51 .43)" />
      </g>
    ),
    blessings: (
      <g>
        <path
          d="M24 17L39 17L38 27Q61 46 46 56Q29 65 15 54Q5 43 26 28Z"
          fill={G('dew')}
          stroke="#477f81"
          strokeWidth="2.3"
        />
        <path d="M17 41Q31 34 46 42Q50 56 34 57Q16 57 17 41Z" fill={G('aqua')} />
        <path d="M23 12L41 12L39 23L24 23Z" fill={G('wood')} stroke="#946e43" strokeWidth="2" />
        <path
          d="M23 37Q17 42 18 46"
          fill="none"
          stroke="#e8ffeb"
          strokeWidth="4"
          strokeLinecap="round"
        />
      </g>
    ),
    journal: (
      <g>
        <path
          d="M9 13L34 8L56 15L53 53L31 59L8 50Z"
          fill={G('cream')}
          stroke="#836442"
          strokeWidth="2"
        />
        <path d="M10 11L34 7L33 53L9 49Z" fill={G('wood')} stroke="#7a5738" strokeWidth="2" />
        <path d="M34 7L55 13L53 49L33 54Z" fill={G('leaf')} stroke="#67805a" strokeWidth="2" />
        <Leaf transform="translate(37 19) scale(.28)" />
        <path d="M16 16L15 43" stroke="#eed0a0" strokeWidth="2" />
      </g>
    ),
    settings: (
      <g>
        <path
          d="M26 6L37 6L39 13L45 15L52 11L58 19L53 25L54 32L61 36L57 46L49 44L43 49L42 57L31 59L27 52L20 50L13 54L6 46L12 39L10 32L4 28L7 18L16 20L22 14Z"
          fill={G('stone')}
          stroke="#646850"
          strokeWidth="2.4"
        />
        <circle cx="32" cy="32" r="13" fill={G('wood')} stroke="#dedabd" strokeWidth="3.5" />
        <circle cx="32" cy="32" r="7" fill="#647665" />
      </g>
    ),
    water: (
      <g>
        <path d="M43 25Q64 13 56 35L43 41" fill="none" stroke={G('gold')} strokeWidth="6" />
        <path
          d="M15 30L46 27L49 51Q34 61 19 52L17 43L4 28L9 24L17 32Z"
          fill={G('aqua')}
          stroke="#507967"
          strokeWidth="2"
        />
        <ellipse cx="31" cy="29" rx="15" ry="5" fill={G('gold')} />
        <ellipse cx="31" cy="28" rx="11" ry="2.8" fill="#598c80" />
        <path d="M25 36L26 47" stroke="#cdf2d9" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
    clay: (
      <g>
        <path
          d="M8 13Q29 7 52 12L56 47Q34 58 10 50Z"
          fill={G('coral')}
          stroke="#976442"
          strokeWidth="3"
        />
        <path
          d="M28 11L24 27L35 31L28 51M25 26L12 31M35 31L52 24"
          fill="none"
          stroke="#9e6946"
          strokeWidth="2.8"
        />
        <path d="M13 18L22 15" stroke="#faddaa" strokeWidth="3" strokeLinecap="round" />
      </g>
    ),
    hammer: (
      <g transform="rotate(32 32 32)">
        <path
          d="M27 23L37 23L37 56Q31 63 26 56Z"
          fill={G('wood')}
          stroke="#866440"
          strokeWidth="2"
        />
        <path
          d="M10 12Q31 5 52 12L52 29Q30 35 11 28Z"
          fill={G('dew')}
          stroke="#447e8b"
          strokeWidth="2.4"
        />
        <path
          d="M15 15Q27 12 37 13"
          stroke="#d8ffff"
          strokeWidth="3"
          fill="none"
          strokeLinecap="round"
        />
      </g>
    ),
    shuffle: (
      <g>
        <path
          d="M5 24Q24 7 42 19Q51 27 43 33Q37 37 31 32Q42 33 39 25Q29 17 5 28Z"
          fill={G('aqua')}
          stroke="#4b8877"
          strokeWidth="1.5"
        />
        <path
          d="M12 36Q31 43 44 36Q58 26 60 34Q59 48 43 49Q27 50 12 36Z"
          fill={G('dew')}
          stroke="#5c8890"
          strokeWidth="1.5"
        />
        <Leaf transform="translate(8 35) rotate(12) scale(.4)" />
      </g>
    ),
    sunbeam: (
      <g>
        <path d="M18 52L42 21" stroke="#936538" strokeWidth="9" strokeLinecap="round" />
        <path d="M17 50L42 19" stroke={G('gold')} strokeWidth="6" strokeLinecap="round" />
        <g transform="translate(24 0) scale(.56)">
          <Star />
        </g>
        <path d="M12 14L14 20L20 22L14 24L12 30L10 24L5 22L10 20Z" fill={G('gold')} />
      </g>
    ),
    waystone: (
      <g>
        <path
          d="M8 55L13 17L23 8L44 7L54 18L58 54L42 57L40 25Q33 18 25 26L25 55Z"
          fill={G('stone')}
          stroke="#66745f"
          strokeWidth="2.4"
        />
        <path
          d="M18 27L17 41M47 25L49 39M29 16L34 11L39 16L34 21Z"
          stroke="#ffe9a0"
          strokeWidth="2.5"
          fill="none"
        />
      </g>
    ),
    heart: (
      <path
        d="M32 55C23 48 4 35 6 21C9 6 26 8 32 20C41 4 59 10 59 23C59 37 42 49 32 55Z"
        fill={G('rose')}
        stroke="#aa6264"
        strokeWidth="2"
      />
    ),
    audio: (
      <>
        {stroke('M10 26L20 26L32 15L32 49L20 39L10 39Z', 3.5)}
        {stroke('M40 23Q49 32 40 41M47 16Q61 32 47 48', 3.6)}
      </>
    ),
    muted: (
      <>
        {stroke('M8 25L20 25L31 15L31 49L20 39L8 39Z', 3.5)}
        {stroke('M42 25L56 40M56 25L42 40', 3.8)}
      </>
    ),
    music: (
      <>
        {stroke('M24 46L24 18L49 12L49 40M25 24L48 18', 3.5)}
        <ellipse cx="18" cy="48" rx="8" ry="6" fill="currentColor" />
        <ellipse cx="43" cy="42" rx="8" ry="6" fill="currentColor" />
      </>
    ),
    camera: (
      <>
        {stroke('M9 23L21 23L25 16L38 16L43 23L55 23L55 49L9 49Z', 3.5)}
        <circle cx="32" cy="35" r="9" fill="none" stroke="currentColor" strokeWidth="3.5" />
      </>
    ),
    before: (
      <>
        {stroke('M30 9L30 55M22 17L10 17L10 47L22 47M38 17L54 17L54 47L38 47', 3.5)}
        {stroke('M36 23L49 23M36 30L49 30M36 37L49 37', 2.5)}
      </>
    ),
    rain: (
      <>
        <path
          d="M12 32Q3 22 16 19Q19 4 34 14Q43 7 49 19Q64 23 54 33Z"
          fill={G('stone')}
          stroke="#70867e"
          strokeWidth="2"
        />
        {stroke('M19 39L15 48M32 40L27 53M47 39L42 48', 3)}
      </>
    ),
    lock: (
      <>
        {stroke('M19 29L19 22C19 5 46 5 46 22L46 29', 5)}
        <rect
          x="12"
          y="28"
          width="40"
          height="29"
          rx="7"
          fill={G('wood')}
          stroke="#907448"
          strokeWidth="2"
        />
        {stroke('M32 38L32 46', 4)}
      </>
    ),
    close: stroke('M19 19L45 45M45 19L19 45', 4.5),
    chevron: stroke('M25 15L42 32L25 49', 4.4),
    back: stroke('M40 15L23 32L40 49', 4.4),
    check: stroke('M11 33L26 47L52 17', 5),
    down: stroke('M15 24L32 41L49 24', 4),
    info: (
      <>
        {stroke('M32 29L32 46', 4)}
        <circle cx="32" cy="19" r="2.8" fill="currentColor" />
        <circle cx="32" cy="32" r="24" fill="none" stroke="currentColor" strokeWidth="2.8" />
      </>
    ),
    sparkle: <path d="M32 3Q34 26 60 32Q35 36 32 61Q27 36 4 32Q27 27 32 3Z" fill={G('gold')} />,
    compass: (
      <>
        <circle cx="32" cy="32" r="25" fill="none" stroke="currentColor" strokeWidth="2.5" />
        {stroke('M42 16L36 37L21 48L27 27Z', 3)}
      </>
    ),
    lantern: (
      <g>
        <path d="M23 18Q19 2 32 4Q46 3 42 18" fill="none" stroke="#94773c" strokeWidth="3" />
        <path
          d="M11 24L32 10L54 24L45 52L31 59L18 52Z"
          fill={G('wood')}
          stroke="#886535"
          strokeWidth="2"
        />
        <path d="M18 27L30 31L30 51L21 46ZM35 31L47 26L42 47L35 51Z" fill={G('gold')} />
      </g>
    ),
    bench: (
      <g stroke="#8d6d45" strokeWidth="2.5">
        <path d="M12 19L52 16L51 34L12 36Z" fill={G('wood')} />
        <path d="M13 36L52 33L59 39L18 45L6 41Z" fill={G('wood')} />
        <path d="M15 44L12 55M49 40L51 51M13 18L11 39" fill="none" strokeWidth="4" />
      </g>
    ),
    birdhouse: (
      <g>
        <path d="M30 30L35 30L34 61L28 61Z" fill={G('wood')} />
        <path
          d="M12 24L33 9L51 25L48 47L15 46Z"
          fill={G('wood')}
          stroke="#956d45"
          strokeWidth="2"
        />
        <path
          d="M7 25L32 5L57 25L48 29L32 15L13 30Z"
          fill={G('coral')}
          stroke="#966a46"
          strokeWidth="2"
        />
        <circle cx="32" cy="30" r="6" fill={G('ink')} />
      </g>
    ),
    chime: (
      <g>
        <path d="M10 19L31 5L54 19Z" fill={G('wood')} stroke="#8d7352" strokeWidth="2" />
        {[15, 25, 35, 45].map((x, i) => (
          <g key={x}>
            <path d={`M${x} 18v12`} stroke="#7d8665" strokeWidth="1.4" />
            <rect
              x={x - 2}
              y={24 + (i % 2) * 4}
              width="6"
              height={24 - i}
              rx="2"
              fill={G('gold')}
            />
          </g>
        ))}
      </g>
    ),
  };
}
export function SvgDefs() {
  const all = symbols();
  return (
    <svg className="svg-library" width="0" height="0" aria-hidden="true">
      <defs>
        {Object.entries(palettes).map(([n, c]) => (
          <radialGradient key={n} id={`ppr-${n}`} cx="28%" cy="18%" r="95%">
            <stop offset="0" stopColor={c[0]} />
            <stop offset=".3" stopColor={c[1]} />
            <stop offset=".7" stopColor={c[2]} />
            <stop offset="1" stopColor={c[3]} />
          </radialGradient>
        ))}
        <linearGradient id="ppr-prism" x1="0" y1="0" x2="1" y2="1">
          {['#f4a2aa', '#ffe5a2', '#a5e2a5', '#8adee8', '#bca6ed', '#edb3d9'].map((c, i) => (
            <stop key={c} offset={i / 5} stopColor={c} />
          ))}
        </linearGradient>
        <filter id="ppr-gem-shadow" x="-25%" y="-25%" width="150%" height="160%">
          <feDropShadow dx="0" dy="1.7" stdDeviation="1" floodColor="#392a20" floodOpacity=".36" />
        </filter>
        {Array.from({ length: 5 }, (_, t) => (
          <symbol key={t} id={`ppr-gem-${t}`} viewBox="0 0 64 64">
            <GemFace t={t} />
          </symbol>
        ))}
        {Object.entries(all).map(([n, c]) => (
          <symbol id={`ppr-icon-${n}`} key={n} viewBox="0 0 64 64">
            {c}
          </symbol>
        ))}
        {[
          'butterfly',
          'beetle',
          'bird',
          'frog',
          'fox',
          'deer',
          'firefly',
          'crane',
          'bunny',
          'turtle',
          'mole',
          'hedgehog',
        ].map((n) => (
          <symbol key={n} id={`ppr-icon-${n}`} viewBox="0 0 64 64">
            <Animal name={n} />
          </symbol>
        ))}
        {['moss', 'meadow', 'grove', 'spring', 'hollow', 'orchard'].map((n, i) => (
          <symbol key={n} id={`ppr-icon-${n}`} viewBox="0 0 64 64">
            <HabitatArt n={i} />
          </symbol>
        ))}
      </defs>
    </svg>
  );
}
export function Icon({
  name,
  size = 24,
  className = '',
  style,
}: {
  name: string;
  size?: number;
  className?: string;
  style?: CSSProperties;
}) {
  return (
    <svg
      className={`art-icon ${className}`}
      width={size}
      height={size}
      viewBox="0 0 64 64"
      aria-hidden="true"
      style={style}
    >
      <use href={`#ppr-icon-${name}`} />
    </svg>
  );
}
export function GemArt({ gem: g }: { gem: Gem }) {
  return (
    <svg
      viewBox="0 0 64 64"
      className={`gem-art ${g.special ? 'special-' + g.special : ''}`}
      aria-hidden="true"
    >
      {g.special === 'prism' ? (
        <g className="prism-lotus">
          {Array.from({ length: 8 }, (_, i) => (
            <path
              key={i}
              transform={`rotate(${i * 45} 32 32)`}
              d="M32 37Q13 20 32 3Q47 20 32 37Z"
              fill={G('prism')}
              stroke="#c59b65"
              strokeWidth="1.6"
            />
          ))}
          <circle cx="32" cy="32" r="9" fill={G('cream')} />
        </g>
      ) : (
        <use href={`#ppr-gem-${g.type}`} />
      )}
      {(g.special === 'row' || g.special === 'column') && (
        <g transform={g.special === 'column' ? 'rotate(90 32 32)' : ''} className="silk-band">
          <path
            d="M8 28Q31 34 56 27L55 38Q31 44 9 36Z"
            fill={G('cream')}
            stroke="#b59450"
            strokeWidth="1.4"
          />
          <path
            d="M13 32L24 34M40 33L51 31M19 29L14 32L19 36M44 29L50 31L46 35"
            fill="none"
            stroke="#bd943a"
            strokeWidth="1.7"
          />
        </g>
      )}
      {g.special === 'bomb' && (
        <g>
          {[-32, 0, 32].map((a) => (
            <path
              key={a}
              transform={`rotate(${a} 32 57)`}
              d="M32 59Q11 46 15 37Q32 37 32 59Z"
              fill={G('gold')}
              stroke="#a47c35"
              strokeWidth="1.4"
            />
          ))}
          <path d="M17 54Q31 62 48 53" stroke="#ffe7a0" fill="none" strokeWidth="3" />
        </g>
      )}
    </svg>
  );
}