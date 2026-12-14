import type { HabitatId } from '../game/types';
type Ctx = CanvasRenderingContext2D;
const TAU = Math.PI * 2;
export function seeded(seed: number) {
  return () => {
    seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
    return seed / 4294967296;
  };
}
export function ellipse(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  fill: string | CanvasGradient | CanvasPattern,
  angle = 0,
  stroke?: string,
) {
  c.beginPath();
  c.ellipse(x, y, Math.max(0.01, rx), Math.max(0.01, ry), angle, 0, TAU);
  c.fillStyle = fill;
  c.fill();
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = 1.25;
    c.stroke();
  }
}
export function line(c: Ctx, pts: number[], color: string | CanvasGradient, width: number) {
  c.beginPath();
  c.moveTo(pts[0], pts[1]);
  if (pts.length === 8) c.bezierCurveTo(pts[2], pts[3], pts[4], pts[5], pts[6], pts[7]);
  else if (pts.length === 6) c.quadraticCurveTo(pts[2], pts[3], pts[4], pts[5]);
  else c.lineTo(pts[2], pts[3]);
  c.strokeStyle = color;
  c.lineWidth = width;
  c.lineCap = 'round';
  c.stroke();
}
function grad(c: Ctx, x: number, y: number, r: number, colors: string[]) {
  const g = c.createRadialGradient(x - r * 0.32, y - r * 0.36, r * 0.02, x, y, r);
  colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
  return g;
}
function shape(c: Ctx, d: string, fill: string | CanvasGradient, stroke?: string, w = 1.7) {
  const p = new Path2D(d);
  c.fillStyle = fill;
  c.fill(p);
  if (stroke) {
    c.strokeStyle = stroke;
    c.lineWidth = w;
    c.stroke(p);
  }
}
export function paintSoftShadow(c: Ctx, x: number, y: number, rx: number, ry: number, alpha = 0.3) {
  c.save();
  c.translate(x, y);
  c.scale(1, ry / rx);
  const g = c.createRadialGradient(0, 0, 0, 0, 0, rx);
  g.addColorStop(0, `rgba(37,45,28,${alpha})`);
  g.addColorStop(0.6, `rgba(50,51,28,${alpha * 0.65})`);
  g.addColorStop(1, 'rgba(47,40,30,0)');
  ellipse(c, 0, 0, rx, rx, g);
  c.restore();
}
export function paintVolumeBlob(
  c: Ctx,
  x: number,
  y: number,
  rx: number,
  ry: number,
  colors: string[],
  rot = 0,
) {
  ellipse(c, x, y, rx, ry, grad(c, x, y, rx, colors), rot, colors[colors.length - 1]);
}
export function paintRimLight(c: Ctx, x: number, y: number, w: number, h: number, col = '#ecedba') {
  line(
    c,
    [x - w * 0.73, y - h * 0.2, x - w * 0.45, y - h * 1.02, x + w * 0.23, y - h * 0.85],
    col,
    Math.max(0.8, w * 0.065),
  );
}
export function paintBeveledStone(
  c: Ctx,
  x: number,
  y: number,
  w: number,
  h: number,
  warm = false,
) {
  c.save();
  c.translate(x, y);
  c.scale(w / 20, h / 12);
  const colors = warm
    ? ['#e5d3a0', '#c3ae80', '#99865e', '#78664a']
    : ['#dce1bf', '#b6b99b', '#8c967f', '#68735e'];
  const g = c.createLinearGradient(-8, -11, 5, 12);
  colors.forEach((z, i) => g.addColorStop(i / 3, z));
  shape(c, 'M-19 2Q-20-5-13-8L-4-12Q6-13 12-7L19-2Q23 4 15 9Q2 16-12 9Z', g, colors[3], 1.3);
  shape(c, 'M-17-2L-10-8L1-10L10-7L13-3L2 2L-11 3Z', colors[0] + '88');
  line(c, [-13, -5, -5, -13, 5, -9], '#fff4d28c', 1.5);
  line(c, [0, 8, 9, 7, 15, 1], colors[2], 1.3);
  c.restore();
}
export function paintTaperedTrunk(c: Ctx, x: number, y: number, h: number, w: number) {
  c.save();
  c.translate(x, y);
  c.scale(w / 18, h / 95);
  const g = c.createLinearGradient(-17, 0, 18, 2);
  ['#ceb887', '#a88a61', '#826549', '#574b36'].forEach((v, i) => g.addColorStop(i / 3, v));
  shape(
    c,
    'M-27 3C-11-6-4-34-9-57L-25-79L-16-82L-3-67L-12-96L-2-96L6-68L24-88L30-79L11-53C2-30 12-2 28 7Q10 6 3 0Q-8 9-9 6L-5-3Z',
    g,
    '#65523c',
    1.7,
  );
  for (let j = 0; j < 5; j++)
    line(
      c,
      [-13 + j * 5, 2, -1 + j * 2, -19, -7 + j * 3, -49, -8 + j * 2, -68],
      j % 2 ? '#ccae7c' : '#796447',
      1.2,
    );
  c.restore();
}
export function paintCanopyCluster(c: Ctx, x: number, y: number, r: number, gold = false) {
  const rng = seeded(Math.floor(x * 13 + y * 19)),
    col = gold
      ? ['#f5eeaa', '#d4d57b', '#a3b262', '#677e4b']
      : ['#d9e8a5', '#accb7f', '#77a169', '#496e4c'];
  for (let i = 0; i < 9; i++) {
    const a = i * 2.4,
      rx = r * (0.58 + rng() * 0.22),
      xx = x + Math.cos(a) * r * 0.48,
      yy = y + Math.sin(a) * r * 0.38;
    paintVolumeBlob(c, xx, yy, rx, rx * 0.79, col);
    paintRimLight(c, xx, yy, rx, rx * 0.8, col[0]);
  }
  for (let i = 0; i < 34; i++) {
    const a = rng() * TAU,
      d = Math.sqrt(rng()) * r * 0.95;
    ellipse(
      c,
      x + Math.cos(a) * d,
      y + Math.sin(a) * d * 0.7,
      1.4 + rng() * 3.8,
      0.9 + rng() * 2.1,
      i % 3 === 0 ? '#edf1b88c' : '#74965c77',
      rng() - 0.5,
    );
  }
}
export function paintGlossyFruit(c: Ctx, x: number, y: number, r: number, kind = 0) {
  paintVolumeBlob(
    c,
    x,
    y,
    r,
    r * 1.04,
    kind % 2
      ? ['#ffe9a3', '#f3bb66', '#db8d46', '#a36c38']
      : ['#ffe2ba', '#efa375', '#ce7153', '#9e5742'],
  );
  ellipse(c, x - r * 0.33, y - r * 0.4, r * 0.21, r * 0.14, '#fff4d2', -0.5);
  line(c, [x, y - r * 0.8, x + 1, y - r * 1.4, x + 3, y - r * 1.55], '#6b6541', 1.65);
}
export function paintLayeredFlower(c: Ctx, x: number, y: number, r: number, palette = 0) {
  const col = [
    ['#ffddc8', '#ec9c8d', '#b96469'],
    ['#fff2b8', '#ead278', '#b29445'],
    ['#f1dcf6', '#bc9ac9', '#8d74a3'],
    ['#fffef0', '#ede9d0', '#bdb79b'],
  ][palette % 4];
  for (let i = 0; i < 6; i++) {
    const a = (i * TAU) / 6;
    ellipse(
      c,
      x + Math.cos(a) * r * 0.52,
      y + Math.sin(a) * r * 0.45,
      r * 0.54,
      r * 0.34,
      grad(c, x, y, r, col),
      a,
    );
  }
  ellipse(c, x, y, r * 0.3, r * 0.25, grad(c, x, y, r * 0.4, ['#fff4ba', '#edca6d', '#af873e']));
  ellipse(c, x - r * 0.08, y - r * 0.09, r * 0.08, r * 0.06, '#fff9d2');
}
export function paintGrassTuft(c: Ctx, x: number, y: number, h: number, tint = '#809960') {
  for (let i = -3; i <= 3; i++) {
    const dx = i * h * 0.29;
    c.beginPath();
    c.moveTo(x + i * 0.6, y);
    c.quadraticCurveTo(x + dx * 0.45, y - h * 0.8, x + dx, y - h * (0.8 + Math.cos(i) * 0.3));
    c.quadraticCurveTo(x + dx * 0.55, y - h * 0.3, x + i * 1.2, y + 1);
    c.fillStyle = i % 2 ? tint : '#b2bd7f';
    c.fill();
  }
}
function leaf(c: Ctx, x: number, y: number, w: number, h: number, rotation: number) {
  c.save();
  c.translate(x, y);
  c.rotate(rotation);
  c.scale(w / 30, h / 50);
  const g = c.createLinearGradient(-13, -40, 13, 0);
  ['#eaf2af', '#b0cf78', '#78a65c', '#447445'].forEach((v, i) => g.addColorStop(i / 3, v));
  shape(c, 'M0 0C-22-12-19-36-1-50C17-31 19-12 0 0Z', g, '#5b804b', 1.2);
  line(c, [0, -1, -3, -29, -1, -44], '#e2e9a7', 1.5);
  [-12, -23, -32].forEach((y) => {
    line(c, [-1, y, -12, y - 9], '#c8d98e', 1.1);
    line(c, [-1, y, 9, y - 10], '#c8d98e', 1.1);
  });
  c.restore();
}
function fern(c: Ctx, x: number, y: number, h: number, dir = 1) {
  line(c, [x, y, x + dir * h * 0.04, y - h * 0.85, x + dir * h * 0.53, y - h], '#69844d', 2.1);
  for (let i = 1; i <= 6; i++) {
    const t = i / 7,
      xx = x + dir * h * t * t * 0.5,
      yy = y - h * t;
    leaf(c, xx, yy, h * 0.13 * (1 - t * 0.6), h * 0.35 * (1 - t * 0.6), -1.1 + dir * 0.2);
    leaf(c, xx, yy, h * 0.12 * (1 - t * 0.6), h * 0.3 * (1 - t * 0.6), 0.9 + dir * 0.2);
  }
}
function moss(c: Ctx, x: number, y: number, r: number, n = 0) {
  paintVolumeBlob(
    c,
    x,
    y,
    r,
    r * 0.54,
    n === 2
      ? ['#e5e9a0', '#c0d483', '#8bad63', '#64814c']
      : ['#cfdf96', '#a5bf73', '#7b9f5c', '#59794c'],
  );
  paintRimLight(c, x, y, r, r * 0.54, '#dce9a6');
  const rng = seeded(x + y + r);
  for (let i = 0; i < 12; i++) {
    const xx = x + (rng() - 0.5) * r * 1.6,
      yy = y - r * 0.1 + (rng() - 0.5) * r * 0.6;
    ellipse(c, xx, yy, 1.8, 1.05, i % 3 ? '#c4d58c99' : '#77985399');
  }
}
function shroom(c: Ctx, x: number, y: number, size: number, t: number) {
  c.save();
  c.translate(x, y);
  c.scale(size, size);
  shape(
    c,
    'M-4 1Q0-13-4-27L5-28Q4-11 9 0Q4 6-4 1Z',
    grad(c, 0, -12, 21, ['#fff4d5', '#dccba6', '#ab9d7d']),
    '#ac9473',
    1,
  );
  ellipse(c, 0, -27, 22, 7, grad(c, 0, -26, 23, ['#f7dbc0', '#c2a991', '#8c7866']));
  for (let i = -4; i < 5; i++) line(c, [i * 4, -27, i * 2.7, -23, 0, -23], '#d8bca0', 0.9);
  shape(
    c,
    'M-23-28C-18-44-10-55 3-51C14-47 20-35 23-28C11-21-10-22-23-28Z',
    grad(
      c,
      0,
      -39,
      30,
      t % 3 === 0
        ? ['#ffcfac', '#de8766', '#b45946', '#8c493c']
        : t % 3 === 1
          ? ['#ffedb1', '#e1bb72', '#b29154', '#8c7549']
          : ['#d6fff0', '#8bd3c6', '#60a99d', '#4d867e'],
    ),
    '#927b5a',
    1.3,
  );
  [
    [-9, -37, 3.7],
    [2, -44, 3.4],
    [12, -33, 2.7],
    [-1, -30, 2.2],
  ].forEach(([x, y, r]) => ellipse(c, x, y, r, r * 0.6, '#fff0ce', -0.3));
  c.restore();
}
function basin(c: Ctx, empty: boolean) {
  paintSoftShadow(c, 132, 204, 108, 29, 0.4);
  ellipse(c, 128, 183, 91, 33, grad(c, 120, 174, 90, ['#b2b191', '#989782', '#747a63', '#5b6353']));
  for (let i = 0; i < 18; i++) {
    const a = (i * TAU) / 18;
    paintBeveledStone(c, 128 + Math.cos(a) * 84, 180 + Math.sin(a) * 28, 16, 10, true);
  }
  ellipse(
    c,
    128,
    173,
    76,
    22,
    grad(
      c,
      110,
      162,
      82,
      empty
        ? ['#b29976', '#9c8565', '#7d6a50', '#625440']
        : ['#8d8060', '#66593d', '#504831', '#3d3b2b'],
    ),
  );
  for (let i = 0; i < 17; i++) {
    const a = ((i + 0.5) * TAU) / 17;
    paintBeveledStone(c, 128 + Math.cos(a) * 85, 170 + Math.sin(a) * 27, 16, 8.4, true);
  }
  const rng = seeded(77);
  for (let i = 0; i < 24; i++) {
    const a = rng() * TAU,
      d = Math.sqrt(rng());
    ellipse(
      c,
      128 + Math.cos(a) * d * 68,
      173 + Math.sin(a) * d * 18,
      1.2 + rng() * 2,
      0.9,
      '#d1c39a66',
    );
  }
  for (let i = 0; i < 7; i++) {
    const a = (i * TAU) / 7 + 0.2;
    paintGrassTuft(c, 128 + Math.cos(a) * 80, 180 + Math.sin(a) * 29, 5 + (i % 3) * 2);
  }
}
const cache = new Map<string, HTMLCanvasElement>();
let grain: HTMLCanvasElement | null = null;
export function soilGrain() {
  if (grain) return grain;
  const can = document.createElement('canvas');
  can.width = can.height = 256;
  const ctx = can.getContext('2d')!;
  const im = ctx.createImageData(256, 256),
    rand = seeded(4321);
  for (let i = 0; i < im.data.length; i += 4) {
    const n = rand() * 85;
    im.data[i] = 140 + n;
    im.data[i + 1] = 121 + n;
    im.data[i + 2] = 91 + n;
    im.data[i + 3] = Math.floor(rand() * 35);
  }
  ctx.putImageData(im, 0, 0);
  grain = can;
  return can;
}
export type SpriteKind =
  | HabitatId
  | 'empty'
  | 'sprout'
  | 'waystone'
  | 'heart'
  | 'pip'
  | 'lantern'
  | 'bench'
  | 'birdhouse'
  | 'chime';
const paintings = new Map<string, HTMLImageElement>();
function paintedLayer(kind: SpriteKind, stage: number) {
  if (['lantern', 'bench', 'birdhouse', 'chime'].includes(kind)) return null;
  const name = kind === 'heart' && stage > 0 ? 'heart-awake' : kind;
  if (!paintings.has(name)) {
    const image = new Image();
    image.onload = () => {
      for (let lv = 0; lv < 3; lv++) cache.delete(kind + lv);
    };
    image.src = `/art/sprites/${name}.webp`;
    paintings.set(name, image);
  }
  const image = paintings.get(name)!;
  return image.complete && image.naturalWidth ? image : null;
}
function finishPainting(c: Ctx, kind: SpriteKind, stage: number, image: HTMLImageElement) {
  const rng = seeded(732 + kind.charCodeAt(0) * 7 + stage),
    plant = ['moss', 'meadow', 'grove', 'spring', 'hollow', 'orchard'].includes(kind);
  const w =
    kind === 'pip'
      ? 125
      : kind === 'waystone'
        ? 171
        : kind === 'heart'
          ? 230
          : plant
            ? 190 + stage * 13
            : 205;
  const h =
      Math.min(kind === 'heart' ? 218 : 196, (w * image.naturalHeight) / image.naturalWidth) *
      (kind === 'empty' ? 0.78 : 1),
    bottom = kind === 'heart' ? 219 : 202;
  paintSoftShadow(c, 131, bottom - 7, w * 0.56, w * 0.15, 0.39);
  c.save();
  if (kind === 'waystone' && !stage) c.filter = 'saturate(.64)';
  if (plant && stage === 2) c.filter = 'saturate(1.14) brightness(1.06)';
  c.drawImage(image, 128 - w / 2, bottom - h, w, h);
  c.restore();
  if (kind === 'empty') {
    line(c, [117, 150, 139, 150], '#725c3b', 5.3);
    line(c, [128, 143, 128, 157], '#725c3b', 5.3);
    line(c, [117, 148, 139, 148], '#e3c88a', 3.4);
    line(c, [128, 141, 128, 155], '#e3c88a', 3.4);
  } else if (plant) {
    // The painted subject and procedural understory share one sun direction and ground plane.
    for (let i = 0; i < 15 + stage * 6; i++) {
      const a = rng() * Math.PI,
        x = 128 + Math.cos(a) * (w * 0.39 + rng() * 5),
        y = bottom - 17 - Math.sin(a) * 7;
      paintGrassTuft(c, x, y, 2 + rng() * 5, '#92aa70');
      if (i % 4 === 0) paintBeveledStone(c, x + 2, y + 2, 2 + rng() * 3, 1 + rng() * 1.8);
    }
    if (stage >= 1) {
      fern(c, 128 - w * 0.36, bottom - 11, 20 + stage * 4, -1);
      for (let i = 0; i < 8 + 4 * stage; i++) {
        const x = 128 + (rng() - 0.5) * w * 0.82,
          y = bottom - 19 - rng() * 13;
        paintLayeredFlower(c, x, y, 1.8 + rng() * 2.8, i % 4);
      }
    }
    if (stage === 2) {
      for (let i = 0; i < 10; i++) {
        const x = 128 + (rng() - 0.5) * w * 0.62,
          y = bottom - h * (0.45 + rng() * 0.36);
        paintVolumeBlob(c, x, y, 1.5 + rng(), 1.5, ['#fff8d4', '#e4de8f', '#bbc079']);
      }
    }
  } else if (kind === 'sprout') {
    for (let i = 0; i < 7 + stage * 3; i++) {
      const x = 88 + rng() * 82,
        y = bottom - 21 + rng() * 7;
      paintLayeredFlower(c, x, y, 1.5 + rng() * 2, 3);
    }
    if (stage > 0) fern(c, 199, 181, 19 + stage * 8);
  }
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = 0.13;
  c.fillStyle = c.createPattern(soilGrain(), 'repeat')!;
  c.fillRect(0, 0, 256, 256);
  c.restore();
}
export function bakeSprite(kind: SpriteKind, stage = 0) {
  const key = kind + stage;
  if (cache.has(key)) return cache.get(key)!;
  const can = document.createElement('canvas');
  can.width = can.height = 256;
  const c = can.getContext('2d')!,
    rng = seeded(kind.charCodeAt(0) * 19 + stage);
  c.lineJoin = 'round';
  const painting = paintedLayer(kind, stage);
  if (painting) {
    finishPainting(c, kind, stage, painting);
    cache.set(key, can);
    return can;
  }
  if (kind === 'empty' || kind === 'sprout') {
    basin(c, kind === 'empty');
    if (kind === 'empty') {
      line(c, [116, 174, 141, 174], '#705e43', 5);
      line(c, [128, 165, 128, 183], '#705e43', 5);
      line(c, [116, 172, 140, 172], '#ebd9a9', 4);
      line(c, [128, 163, 128, 181], '#ebd9a9', 4);
    } else {
      const h = 55 + stage * 12;
      line(c, [127, 173, 114, 151, 140, 131, 129, 173 - h], '#48673b', 6.3);
      line(c, [127, 171, 118, 151, 139, 129, 129, 173 - h], '#b1c67c', 2.2);
      leaf(c, 130, 173 - h + 8, 39 + stage * 5, 48, -0.93);
      leaf(c, 128, 173 - h + 3, 40, 54, 0.87);
      leaf(c, 129, 148, 22, 29, 1.24);
      [
        [103, 116, 2.2],
        [151, 104, 3.2],
        [140, 135, 1.8],
      ].forEach(([x, y, r]) =>
        paintVolumeBlob(c, x, y, r, r * 1.1, ['#f5ffff', '#bce7da', '#7daea2']),
      );
      moss(c, 82, 188, 15);
      fern(c, 182, 177, 27);
    }
  } else if (kind === 'pip') {
    paintSoftShadow(c, 131, 199, 61, 16);
    const g = grad(c, 122, 144, 68, ['#fffbea', '#f9ecc6', '#e5d7ad', '#b4b08b']);
    shape(
      c,
      'M126 81C105 103 77 122 77 155C72 188 95 203 127 203C165 204 184 182 179 153C175 120 149 100 126 81Z',
      g,
      '#a7a37e',
      2,
    );
    line(c, [128, 88, 128, 64, 134, 60], '#718c53', 6);
    leaf(c, 131, 75, 44, 56, -1);
    leaf(c, 130, 75, 43, 64, 0.87);
    [108, 151].forEach((x) => {
      ellipse(c, x, 144, 7, 9.8, grad(c, x, 142, 12, ['#88603b', '#593e2b', '#342d25']));
      ellipse(c, x - 2, 140, 2.4, 3, '#fff9dc');
    });
    ellipse(c, 94, 158, 10, 5, '#e7b2a2');
    ellipse(c, 164, 157, 9, 4.8, '#e7b2a2');
    line(c, [120, 157, 129, 169, 139, 156], '#846547', 2.7);
    [103, 153].forEach((x) =>
      paintVolumeBlob(c, x, 197, 17, 11, ['#fff3cc', '#e7d8ad', '#c0b48e']),
    );
    line(c, [89, 165, 95, 179, 103, 169], '#c6b991', 3);
    line(c, [165, 165, 159, 178, 153, 170], '#c6b991', 3);
  } else if (kind === 'waystone') {
    paintSoftShadow(c, 131, 198, 97, 25);
    for (let i = 0; i < 8; i++) paintBeveledStone(c, 70 + i * 17, 191 + Math.sin(i) * 6, 24, 11);
    const g = c.createLinearGradient(70, 70, 175, 200);
    ['#d6d6b6', '#b6bca2', '#929d86', '#687964'].forEach((v, i) => g.addColorStop(i / 3, v));
    shape(
      c,
      'M65 185L73 87L91 60L119 53L154 59L177 80L188 186L154 191L146 112Q127 84 108 113L101 194Z',
      g,
      '#6b7860',
      2.3,
    );
    shape(c, 'M73 87L95 69L113 64L95 95L89 184L66 186Z', '#d9d9b1');
    shape(c, 'M154 61L176 81L187 185L172 187L163 94Z', '#8d9981');
    const rune = stage ? '#ffe08b' : '#b2c7af';
    line(c, [87, 108, 85, 143], rune, 4);
    line(c, [165, 110, 169, 144], rune, 4);
    line(c, [117, 80, 130, 66, 141, 81], rune, 3);
    line(c, [117, 80, 130, 94, 141, 81], rune, 3);
    for (let i = 0; i < 9; i++) moss(c, 65 + i * 15, 185 + Math.sin(i) * 8, 8 + rng() * 8);
    if (stage) for (let i = 0; i < 6; i++) leaf(c, 88 + i * 2, 104 - i * 5, 12, 18, i * 0.8);
  } else if (kind === 'heart') {
    paintSoftShadow(c, 130, 202, 110, 26);
    for (let i = 0; i < 7; i++) moss(c, 57 + i * 23, 189 + Math.sin(i) * 7, 20);
    paintTaperedTrunk(c, 127, 191, 135, 31);
    line(c, [111, 114, 45, 103, 79, 65, 42, 45], '#8e846b', 10);
    line(c, [134, 107, 194, 106, 197, 64, 219, 51], '#9c9073', 10);
    line(c, [114, 84, 87, 49, 99, 37, 72, 20], '#a89d82', 7);
    line(c, [145, 84, 172, 61, 153, 40, 181, 23], '#9c9076', 7);
    if (stage) {
      [
        [65, 73, 39],
        [103, 52, 43],
        [150, 47, 44],
        [191, 71, 41],
        [124, 79, 47],
      ].forEach(([x, y, r], i) => paintCanopyCluster(c, x, y, r, i % 2 === 0));
      for (let i = 0; i < 26; i++)
        paintLayeredFlower(c, 60 + rng() * 135, 31 + rng() * 55, 2 + rng() * 4, i % 4);
    }
    shape(
      c,
      'M127 154C101 141 115 126 127 136C140 121 154 139 127 154Z',
      grad(c, 124, 138, 17, ['#fff0a9', '#eabd68', '#b38c49']),
    );
  } else if (['lantern', 'bench', 'birdhouse', 'chime'].includes(kind)) {
    paintSoftShadow(c, 128, 198, 56, 16);
    if (kind === 'lantern' || kind === 'birdhouse') {
      paintTaperedTrunk(c, 128, 196, 86, 7);
      const g = grad(
        c,
        117,
        107,
        49,
        kind === 'lantern' ? ['#fffbc2', '#f6d870', '#bc9243'] : ['#eac995', '#bd9867', '#8f704c'],
      );
      shape(c, 'M91 102L157 99L150 151L104 153Z', g, '#806842', 4);
      shape(
        c,
        'M83 102Q108 78 126 69L166 97L157 105L125 85L94 110Z',
        grad(c, 110, 83, 45, ['#d9bd83', '#a98b56', '#766848']),
        '#756341',
        2,
      );
      if (kind === 'birdhouse')
        ellipse(c, 126, 119, 12, 13, grad(c, 126, 121, 16, ['#5b513a', '#736246', '#8e7f5b']));
      else {
        line(c, [125, 103, 126, 149], '#917e43', 4);
        line(c, [94, 108, 124, 114, 156, 105], '#ad9650', 3);
      }
    } else if (kind === 'bench') {
      for (const x of [80, 165]) line(c, [x, 196, x + 1, 140], '#7b704d', 8);
      for (let i = 0; i < 3; i++)
        shape(
          c,
          `M72 ${125 + i * 11}L174 ${118 + i * 11}L174 ${126 + i * 11}L72 ${134 + i * 11}Z`,
          grad(c, 93, 130, 100, ['#ddc596', '#b79c70', '#886e47']),
          '#947b54',
          1.2,
        );
      shape(
        c,
        'M68 159L176 151L192 165L83 176Z',
        grad(c, 104, 160, 75, ['#e6cda1', '#b49a70', '#8e7853']),
        '#7f714f',
        2,
      );
    } else {
      line(c, [123, 193, 122, 91, 137, 71, 170, 88], '#96805b', 6);
      for (let i = 0; i < 4; i++) {
        const x = 137 + i * 9;
        line(c, [x, 87, x, 115 + (i % 2) * 7], '#a79b76', 1.4);
        line(
          c,
          [x, 114, x, 149 + (i % 3) * 7],
          grad(c, x - 2, 117, 25, ['#f8e5ac', '#c6b483', '#8d8569']),
          5,
        );
      }
    }
  } else {
    paintSoftShadow(c, 130, 202, 112, 29, 0.4);
    paintVolumeBlob(c, 128, 183, 99, 28, ['#b7c689', '#94a673', '#78855e', '#687254']);
    for (let i = 0; i < 14; i++) {
      const a = (i * TAU) / 14;
      paintBeveledStone(
        c,
        128 + Math.cos(a) * 92,
        184 + Math.sin(a) * 22,
        8 + rng() * 9,
        5 + rng() * 4,
      );
    }
    for (let i = 0; i < 8; i++)
      moss(c, 58 + i * 18, 178 + Math.sin(i * 1.9) * 11, 18 + rng() * 14, stage);
    if (kind === 'moss') {
      for (let i = 0; i < 9; i++)
        moss(c, 60 + rng() * 136, 152 + rng() * 33, 18 + rng() * 18, stage);
      for (let i = 0; i < 3 + stage * 2; i++)
        fern(c, 63 + i * 22, 177, 31 + rng() * 24, i % 2 ? 1 : -1);
      for (let i = 0; i < 8 + stage * 6; i++) {
        const x = 58 + rng() * 135,
          y = 143 + rng() * 47;
        paintLayeredFlower(c, x, y, 2 + stage, 3);
        if (stage === 2)
          paintVolumeBlob(c, x + 2, y - 4, 2.6, 2.3, ['#fffcdc', '#e0eab5', '#a7c38b']);
      }
    }
    if (kind === 'meadow') {
      for (let i = 0; i < 29 + stage * 13; i++) {
        const x = 47 + rng() * 160,
          y = 146 + rng() * 43,
          h = 23 + rng() * (37 + stage * 14),
          dx = (rng() - 0.5) * 17;
        line(c, [x, y, x + dx + 4, y - h * 0.5, x + dx, y - h], '#679159', 1.8 + rng());
        leaf(c, x + dx * 0.4, y - h * 0.28, 7, 13, i % 2 ? 0.85 : -0.8);
        paintLayeredFlower(c, x + dx, y - h, 4 + rng() * 4 + stage, i % 4);
      }
    }
    if (kind === 'grove' || kind === 'orchard') {
      const tree = (x: number, y: number, h: number, r: number) => {
        paintTaperedTrunk(c, x, y, h, 12 + stage * 2);
        paintCanopyCluster(c, x, y - h, r + stage * 3, stage === 2);
        for (let i = 0; i < (kind === 'orchard' ? 9 : stage * 5); i++) {
          const xx = x + (rng() - 0.5) * r * 1.5,
            yy = y - h + (rng() - 0.4) * r;
          if (kind === 'orchard') paintGlossyFruit(c, xx, yy, 4 + stage * 1.1, i);
          else paintLayeredFlower(c, xx, yy, 3.5, i % 3);
        }
      };
      tree(168, 171, 69, 37);
      tree(91, 183, 86 + stage * 6, 44);
      if (stage > 0) tree(141, 180, 70, 31);
      if (kind === 'orchard') {
        shape(
          c,
          'M146 178L178 175L175 193Q159 201 147 191Z',
          grad(c, 151, 181, 32, ['#e6c28b', '#bc935c', '#976d43']),
          '#92734a',
          1.5,
        );
        line(c, [148, 180, 155, 153, 175, 176], '#af8956', 3);
        for (let i = 0; i < 4; i++) paintGlossyFruit(c, 150 + i * 7, 176 + rng() * 3, 5, i);
      }
    }
    if (kind === 'spring') {
      ellipse(
        c,
        125,
        166,
        82,
        25,
        grad(c, 119, 165, 81, ['#8be0df', '#5db5c1', '#398f9c', '#285f70']),
      );
      for (let i = 0; i < 20; i++) {
        const a = (i * TAU) / 20;
        paintBeveledStone(
          c,
          127 + Math.cos(a) * 84,
          164 + Math.sin(a) * 28,
          13 + rng() * 5,
          5 + rng() * 5,
        );
      }
      for (let i = 0; i < 6; i++)
        line(
          c,
          [83 + i * 7, 157 + i * 3, 110 + i * 4, 163 + i * 3, 134 + i * 5, 158 + i * 3],
          '#d1f0df9c',
          1.6,
        );
      ellipse(c, 151, 166, 14, 5.6, grad(c, 145, 164, 15, ['#d4e299', '#a2c376', '#6f9c59']));
      paintLayeredFlower(c, 151, 162, 8, 0);
      for (let i = 0; i < 3 + stage; i++) {
        line(c, [68 + i * 4, 158, 66 + i * 5, 123 - i * 2], '#6e8955', 2.5);
        ellipse(
          c,
          66 + i * 5,
          123 - i * 2,
          2.7,
          7,
          grad(c, 64 + i * 5, 120, 11, ['#dac899', '#a59269', '#7e7656']),
        );
      }
      if (stage === 2) {
        for (let i = 0; i < 4; i++) paintBeveledStone(c, 119 + i * 12, 123 - (i % 2) * 9, 23, 15);
        for (let j = 0; j < 7; j++)
          line(
            c,
            [126 + j * 3, 124, 136 + j * 2, 138, 130 + j * 3, 162],
            j % 2 ? '#b4e9e3' : '#75bcc5',
            3,
          );
      }
    }
    if (kind === 'hollow') {
      paintTaperedTrunk(c, 128, 173, 49, 23);
      for (let i = 0; i < 6 + stage * 3; i++)
        shroom(c, 57 + rng() * 141, 142 + rng() * 44, 0.46 + rng() * 0.39, i);
      if (stage === 2) shroom(c, 136, 170, 1.7, 2);
    }
    for (let i = 0; i < 14; i++) {
      const x = 36 + rng() * 185,
        y = 172 + rng() * 24;
      paintGrassTuft(c, x, y, 5 + rng() * 9);
      if (i % 4 === 0) paintLayeredFlower(c, x, y - 3, 3.7, i % 4);
    }
  }
  c.save();
  c.globalCompositeOperation = 'source-atop';
  c.globalAlpha = 0.17;
  c.fillStyle = c.createPattern(soilGrain(), 'repeat')!;
  c.fillRect(0, 0, 256, 256);
  c.restore();
  cache.set(key, can);
  return can;
}
export function drawSprite(
  c: Ctx,
  kind: SpriteKind,
  x: number,
  y: number,
  size: number,
  stage = 0,
) {
  c.drawImage(bakeSprite(kind, stage), x - size * 0.5, y - size * 0.76, size, size);
}
