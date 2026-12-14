import {
  ANCHORS,
  HEART,
  PLOTS,
  REGIONS,
  SPROUT,
  STONES,
  WILDLIFE,
  WORLD_H,
  WORLD_W,
  clamp,
  habitat,
  EDGES,
} from '../game/constants';
import type { Simulation } from '../game/simulation';
import type { Point, WorldIntent } from '../game/types';
import {
  bakeSprite,
  drawSprite,
  ellipse,
  line,
  paintBeveledStone,
  paintGrassTuft,
  paintLayeredFlower,
  paintSoftShadow,
  seeded,
  soilGrain,
} from './spriteBakery';
const TAU = Math.PI * 2;
export type WorldOptions = {
  onIntent: (i: WorldIntent) => void;
  onToast: (s: string) => void;
  onRegion: (n: number, away: boolean) => void;
  interact: boolean;
  visible: boolean;
  compare: boolean;
  wipe: number;
  decorate: number | null;
  selected: number;
};
const canvasIcons = new Map<string, HTMLImageElement>();
function iconImage(name: string) {
  if (canvasIcons.has(name)) return canvasIcons.get(name)!;
  const im = new Image(),
    defs = document.querySelector('.svg-library defs'),
    sym = document.getElementById('ppr-icon-' + name);
  if (defs && sym) {
    const bits = Array.from(defs.children)
      .filter((s) => s.tagName.toLowerCase() !== 'symbol')
      .map((s) => s.outerHTML)
      .join('');
    im.src =
      'data:image/svg+xml;charset=utf-8,' +
      encodeURIComponent(
        `<svg xmlns="http://www.w3.org/2000/svg" width="128" height="128" viewBox="0 0 64 64"><defs>${bits}</defs>${sym.innerHTML}</svg>`,
      );
  }
  canvasIcons.set(name, im);
  return im;
}
function icon(c: CanvasRenderingContext2D, name: string, x: number, y: number, size: number) {
  const im = iconImage(name);
  if (im.complete && im.naturalWidth) c.drawImage(im, x - size / 2, y - size / 2, size, size);
}
function label(c: CanvasRenderingContext2D, text: string, x: number, y: number, small = false) {
  c.save();
  c.font = `${small ? '600 8.2px system-ui' : 'bold 10.3px Georgia'}`;
  const w = c.measureText(text).width + 17,
    h = small ? 15 : 20;
  x = clamp(x, w / 2 + 12, WORLD_W - w / 2 - 12);
  const g = c.createLinearGradient(0, y - h / 2, 0, y + h / 2);
  g.addColorStop(0, '#fff2cc');
  g.addColorStop(0.52, '#e9d6a7');
  g.addColorStop(1, '#c8b287');
  c.fillStyle = '#433c3742';
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2 + 1.8, w, h, small ? 7 : 6);
  c.fill();
  c.beginPath();
  c.roundRect(x - w / 2, y - h / 2, w, h, small ? 7 : 6);
  c.fillStyle = g;
  c.fill();
  c.strokeStyle = '#8f7952';
  c.lineWidth = 0.95;
  c.stroke();
  c.textAlign = 'center';
  c.textBaseline = 'middle';
  c.fillStyle = '#56492e';
  c.fillText(text, x, y + 0.7);
  c.restore();
}
function sky(c: CanvasRenderingContext2D) {
  const g = c.createLinearGradient(0, 0, 0, 400);
  g.addColorStop(0, '#91baca');
  g.addColorStop(0.48, '#decda8');
  g.addColorStop(1, '#b0b78c');
  c.fillStyle = g;
  c.fillRect(0, 0, WORLD_W, 390);
  const sun = c.createRadialGradient(277, 83, 2, 277, 83, 65);
  sun.addColorStop(0, '#fff8cb');
  sun.addColorStop(0.25, '#fff0b1e0');
  sun.addColorStop(1, '#fff0b100');
  ellipse(c, 277, 83, 65, 65, sun);
}
function terrain(image: HTMLImageElement, panorama: HTMLImageElement, ledge?: HTMLImageElement) {
  const can = document.createElement('canvas');
  can.width = WORLD_W * 2;
  can.height = WORLD_H * 2;
  const c = can.getContext('2d')!;
  c.scale(2, 2);
  const rng = seeded(313);
  sky(c);
  if (panorama.complete && panorama.naturalWidth)
    c.drawImage(
      panorama,
      panorama.width * 0.22,
      0,
      panorama.width * 0.55,
      panorama.height,
      0,
      0,
      390,
      370,
    );
  const base = c.createLinearGradient(0, 210, 390, 1800);
  base.addColorStop(0, '#b0ba8b');
  base.addColorStop(0.3, '#c0b58b');
  base.addColorStop(0.7, '#bcab82');
  base.addColorStop(1, '#d0bc91');
  c.fillStyle = base;
  c.fillRect(0, 326, WORLD_W, WORLD_H - 326);
  if (image.complete && image.naturalWidth) {
    [
      [300, 675],
      [675, 1020],
      [1020, 1365],
      [1365, WORLD_H],
    ].forEach(([top, bottom], i) => {
      c.save();
      if (i % 2) {
        c.translate(390, 0);
        c.scale(-1, 1);
      }
      c.drawImage(image, 0, top, 390, bottom - top + 1);
      c.restore();
    });
  }
  const blend = c.createLinearGradient(0, 262, 0, 335);
  blend.addColorStop(0, '#c2c8a400');
  blend.addColorStop(0.7, '#c2c8a4a6');
  blend.addColorStop(1, '#c2c8a400');
  c.fillStyle = blend;
  c.fillRect(0, 262, 390, 73);
  for (let i = 0; i < 270; i++) {
    const x = rng() * 390,
      y = 326 + rng() * 1520;
    if (x < 62 || x > 335) {
      paintGrassTuft(c, x, y, 3 + rng() * 8);
      if (i % 3 === 0) paintBeveledStone(c, x, y, 4 + rng() * 10, 2.5 + rng() * 5, true);
    } else if (i % 7 === 0) {
      line(c, [x, y, x + 4, y + 5, x + 10, y + 3], '#8a785b38', 0.9);
      line(c, [x + 5, y + 4, x + 4, y + 9], '#8a785b28', 0.8);
    }
  }
  for (const ws of STONES) {
    const y = ws.y + 14;
    if (ledge?.complete && ledge.naturalWidth) {
      c.save();
      c.drawImage(ledge, -49, y - 26, 248, 43);
      c.translate(390, 0);
      c.scale(-1, 1);
      c.drawImage(ledge, -50, y - 29, 247, 45);
      c.restore();
      continue;
    }
    for (let x = -9; x < 409; x += 22) {
      if (x > 159 && x < 227) continue;
      const yy = y + Math.sin(x * 0.025) * 9,
        h = 14 + rng() * 12;
      const rg = c.createLinearGradient(0, yy - h, 0, yy + 13);
      rg.addColorStop(0, '#c9bd8e');
      rg.addColorStop(0.28, '#b2a37f');
      rg.addColorStop(0.6, '#9c8a72');
      rg.addColorStop(1, '#776c5b');
      c.beginPath();
      c.moveTo(x - 16, yy - h);
      c.quadraticCurveTo(x - 1, yy - h - 6, x + 15, yy - h + 4);
      c.lineTo(x + 12, yy + 6);
      c.quadraticCurveTo(x, yy + 16, x - 14, yy + 7);
      c.closePath();
      c.fillStyle = rg;
      c.fill();
      line(c, [x + 4, yy - h + 5, x + 5, yy - 1, x + 2, yy + 5], '#80735e8c', 1.6);
      paintBeveledStone(c, x, yy - h, 20, 6, true);
      if (x % 3) paintGrassTuft(c, x - 6, yy - h - 2, 9);
    }
  }
  const points = [
      { x: 180, y: WORLD_H + 12 },
      SPROUT,
      PLOTS[0],
      PLOTS[1],
      PLOTS[2],
      STONES[0],
      PLOTS[3],
      PLOTS[4],
      PLOTS[5],
      STONES[1],
      PLOTS[6],
      PLOTS[7],
      PLOTS[8],
      STONES[2],
      PLOTS[9],
      PLOTS[10],
      PLOTS[11],
      HEART,
    ],
    curve: Point[] = [];
  for (let i = 0; i < points.length - 1; i++) {
    const a = points[Math.max(0, i - 1)],
      b = points[i],
      d = points[i + 1],
      e = points[Math.min(i + 2, points.length - 1)];
    for (let j = 0; j < 25; j++) {
      const t = j / 25;
      const spline = (k: 'x' | 'y') =>
        0.5 *
        (2 * b[k] +
          (-a[k] + d[k]) * t +
          (2 * a[k] - 5 * b[k] + 4 * d[k] - e[k]) * t * t +
          (-a[k] + 3 * b[k] - 3 * d[k] + e[k]) * t * t * t);
      curve.push({ x: spline('x'), y: spline('y') });
    }
  }
  for (const [width, col] of [
    [27, '#8a79594d'],
    [23, '#ad9b76'],
    [19, '#d0bd95'],
  ] as const) {
    c.beginPath();
    curve.forEach((p, i) => (i ? c.lineTo(p.x, p.y) : c.moveTo(p.x, p.y)));
    c.strokeStyle = col;
    c.lineWidth = width;
    c.lineJoin = 'round';
    c.stroke();
  }
  let length = 0,
    row = 0;
  for (let i = 1; i < curve.length; i++) {
    const p = curve[i],
      old = curve[i - 1],
      dx = p.x - old.x,
      dy = p.y - old.y,
      dist = Math.hypot(dx, dy);
    length += dist;
    if (length > 8.6) {
      length = 0;
      row++;
      const stones = row % 3 === 0 ? 3 : 2;
      for (let k = 0; k < stones; k++) {
        const offset = (k - (stones - 1) / 2) * (22 / stones),
          x = p.x - (dy / dist) * offset,
          y = p.y + (dx / dist) * offset;
        c.save();
        c.translate(x, y);
        c.rotate((Math.atan2(dy, dx) + Math.PI * 0.5) * 0.55 + (rng() - 0.5) * 0.16);
        paintBeveledStone(
          c,
          0,
          0,
          stones === 3 ? 3.8 + rng() : 5.3 + rng(),
          3.6 + rng() * 1.4,
          row % 6 !== 0,
        );
        c.restore();
      }
      if (i % 9 === 0) {
        paintGrassTuft(c, p.x + 13, p.y + 3, 4);
        paintLayeredFlower(c, p.x + 12, p.y + 1, 2.1, 3);
      }
    }
  }
  c.globalAlpha = 0.28;
  c.fillStyle = c.createPattern(soilGrain(), 'repeat')!;
  c.fillRect(0, 290, 390, 1550);
  return can;
}

export class WorldRenderer {
  private c: CanvasRenderingContext2D;
  private ro: ResizeObserver | null = null;
  private raf = 0;
  private gone = false;
  private width = 390;
  private height = 680;
  private dpr = 1;
  private scale = 1;
  private cam = 0;
  private velocity = 0;
  private target: number | null = null;
  private start: {
    x: number;
    y: number;
    cy: number;
    last: number;
    time: number;
    drag: boolean;
    sprout: boolean;
  } | null = null;
  private ground: HTMLCanvasElement;
  private glowCache = new Map<string, HTMLCanvasElement>();
  private map = new Image();
  private bg = new Image();
  private ledge = new Image();
  private clock = 0;
  private last = 0;
  private region = -1;
  private away = false;
  private waveId = -1;
  private particles: {
    x: number;
    y: number;
    vx: number;
    vy: number;
    life: number;
    color: string;
  }[] = [];
  private born = false;
  constructor(
    private canvas: HTMLCanvasElement,
    private game: Simulation,
    public options: WorldOptions,
  ) {
    this.c = canvas.getContext('2d')!;
    this.ground = terrain(this.map, this.bg, this.ledge);
    const ready = () => {
      if (!this.gone) this.ground = terrain(this.map, this.bg, this.ledge);
    };
    this.map.onload = ready;
    this.bg.onload = ready;
    this.ledge.onload = ready;
    this.ledge.src = '/art/sprites/terrace.webp';
    this.map.src = '/art/saga-terrain.jpg';
    this.bg.src = '/art/valley-panorama.jpg';
    this.resize();
    this.ro =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(() => this.resize()) : null;
    this.ro?.observe(canvas.parentElement!);
    window.addEventListener('resize', this.resize);
    canvas.addEventListener('pointerdown', this.down);
    canvas.addEventListener('pointermove', this.move);
    canvas.addEventListener('pointerup', this.up);
    canvas.addEventListener('pointercancel', this.cancel);
    canvas.addEventListener('wheel', this.wheel, { passive: false });
    canvas.addEventListener('contextmenu', this.context);
    window.addEventListener('blur', this.cancel);
    this.raf = requestAnimationFrame(this.frame);
  }
  private resize = () => {
    const atBottom = !this.born || Math.abs(this.cam - this.maxCam) < 8;
    const rect = this.canvas.parentElement!.getBoundingClientRect();
    this.width = rect.width || 390;
    this.height = rect.height || 680;
    this.dpr = Math.min(window.devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    this.scale = this.width / WORLD_W;
    const max = Math.max(0, WORLD_H - this.height / this.scale);
    this.cam = atBottom ? max : clamp(this.cam, 0, max);
    this.born = true;
  };
  private context = (e: Event) => e.preventDefault();
  private position = (e: PointerEvent) => {
    const r = this.canvas.getBoundingClientRect();
    return { x: (e.clientX - r.left) / this.scale, y: (e.clientY - r.top) / this.scale + this.cam };
  };
  private down = (e: PointerEvent) => {
    if (!this.options.interact || this.options.compare) return;
    this.canvas.setPointerCapture(e.pointerId);
    const p = this.position(e);
    this.velocity = 0;
    this.target = null;
    const sprout = Math.hypot(p.x - SPROUT.x, p.y - (SPROUT.y - 13)) < 41;
    this.start = {
      x: e.clientX,
      y: e.clientY,
      cy: this.cam,
      last: e.clientY,
      time: performance.now(),
      drag: false,
      sprout,
    };
    if (sprout) this.game.startPour();
    this.magnet(p);
  };
  private magnet(p: Point) {
    if (this.options.compare || !this.options.interact) return;
    for (const e of [...this.game.events])
      if (Math.hypot(p.x - e.x, p.y - e.y) < 54) {
        const txt = this.game.collect(e.id);
        if (txt) this.options.onToast(txt);
      }
  }
  private move = (e: PointerEvent) => {
    if (!this.options.interact) return;
    const p = this.position(e);
    this.magnet(p);
    if (!this.start) return;
    const s = this.start,
      dist = Math.hypot(e.clientX - s.x, e.clientY - s.y);
    if (dist >= 10) s.drag = true;
    if (dist >= 12) this.game.stopPour();
    if (s.drag) {
      const now = performance.now();
      this.velocity = clamp(
        (-(e.clientY - s.last) / this.scale / Math.max(8, now - s.time)) * 16,
        -45,
        45,
      );
      this.cam = clamp(s.cy - (e.clientY - s.y) / this.scale, 0, this.maxCam);
      s.last = e.clientY;
      s.time = now;
    }
  };
  private up = (e: PointerEvent) => {
    const s = this.start;
    this.start = null;
    if (!s) return;
    if (!this.game.s.settings.autoPour || s.drag) this.game.stopPour();
    if (s.drag || !this.options.interact) return;
    const p = this.position(e);
    if (s.sprout) {
      if (!this.game.s.settings.autoPour)
        this.options.onToast('Press and hold the sprout to nurture.');
      else this.options.onToast('A gentle 12-second pour.');
      return;
    }
    const hit = (point: Point, rx: number, ry: number, offset = 0) =>
      ((p.x - point.x) / rx) ** 2 + ((p.y - point.y + offset) / ry) ** 2 <= 1;
    const send = (kind: WorldIntent['kind'], index: number, point: Point) =>
      this.options.onIntent({
        kind,
        index,
        x: clamp(point.x * this.scale, 12, this.width - 12),
        y: clamp((point.y - this.cam) * this.scale, 20, this.height - 25),
      });
    if (this.options.decorate !== null) {
      for (let i = 0; i < ANCHORS.length; i++)
        if (hit(ANCHORS[i], 27, 29, 8)) {
          send('anchor', i, ANCHORS[i]);
          return;
        }
    }
    const pip = { x: 263, y: 1691 };
    if (hit(pip, 24, 27, 13)) {
      send('pip', 0, pip);
      return;
    }
    for (let i = 0; i < this.game.wildlife; i++) {
      const pos = this.animalPos(i);
      if (hit(pos, 20, 23, 3)) {
        send('animal', i, pos);
        return;
      }
    }
    for (let i = 0; i < PLOTS.length; i++)
      if (hit(PLOTS[i], 45, 32, 8)) {
        send('plot', i, PLOTS[i]);
        return;
      }
    for (let i = 0; i < STONES.length; i++)
      if (hit(STONES[i], 45, 40, 17)) {
        send('waystone', i, STONES[i]);
        return;
      }
    if (hit(HEART, 76, 75, 32)) {
      send('heart', 0, HEART);
      return;
    }
    if (!this.game.s.settings.reducedMotion) {
      for (let i = 0; i < 5; i++) {
        this.particles.push({
          x: p.x + (Math.random() - 0.5) * 14,
          y: p.y - 4,
          vx: (Math.random() - 0.5) * 32,
          vy: -16 - Math.random() * 24,
          life: 0.7 + Math.random() * 0.4,
          color: ['#ffda79', '#feedd5', '#efa8a2', '#c5e0a1'][i % 4],
        });
      }
      if (this.particles.length > 160) this.particles.splice(0, this.particles.length - 160);
    }
  };
  private cancel = () => {
    this.start = null;
    this.velocity = 0;
    this.game.stopPour();
  };
  private wheel = (e: WheelEvent) => {
    if (!this.options.interact) return;
    e.preventDefault();
    this.cam = clamp(this.cam + (e.deltaY / this.scale) * 0.72, 0, this.maxCam);
    this.velocity = 0;
    this.target = null;
    this.game.stopPour();
  };
  private get maxCam() {
    return Math.max(0, WORLD_H - this.height / this.scale);
  }
  jump(region: number) {
    this.target =
      region === 0
        ? this.maxCam
        : clamp([1700, 1195, 850, 440][region] - (this.height / this.scale) * 0.5, 0, this.maxCam);
    this.velocity = 0;
    if (this.game.s.settings.reducedMotion) {
      this.cam = this.target;
      this.target = null;
    }
  }
  private animalPos(i: number) {
    if (i === 7) return { x: 244, y: 321 };
    const house = this.game.s.decor.indexOf(2);
    if (i === 2 && house >= 0 && this.game.s.playTime % 46 < 22)
      return { x: clamp(ANCHORS[house].x + 8, 110, 280), y: ANCHORS[house].y - 18 };
    const p = PLOTS[Math.min(11, (i * 1.5) | 0)];
    return { x: clamp(p.x + (i % 2 ? 42 : -41), 110, 280), y: p.y + 31 };
  }
  private frame = (now: number) => {
    if (this.gone) return;
    const dt = Math.min(0.05, (now - this.last) / 1000 || 0.016);
    this.last = now;
    this.clock += dt;
    this.raf = requestAnimationFrame(this.frame);
    if (!this.options.visible || document.hidden) return;
    const reduced = this.game.s.settings.reducedMotion;
    if (this.target !== null) {
      this.cam += (this.target - this.cam) * Math.min(1, dt * 8);
      if (Math.abs(this.cam - this.target) < 0.5) {
        this.cam = this.target;
        this.target = null;
      }
    } else if (!this.start && !reduced) {
      this.cam = clamp(this.cam + this.velocity * dt * 60, 0, this.maxCam);
      this.velocity *= Math.exp(-dt * 7);
    }
    this.game.camera = this.cam;
    this.game.visibleWorld = this.height / this.scale;
    const middle = this.cam + (this.height / this.scale) * 0.62,
      region = middle > 1365 ? 0 : middle > 1020 ? 1 : middle > 675 ? 2 : 3,
      away = this.cam + this.height / this.scale < SPROUT.y + 15;
    if (region !== this.region || away !== this.away) {
      this.region = region;
      this.away = away;
      this.options.onRegion(region, away);
    }
    if (this.waveId !== this.game.waveId) {
      this.waveId = this.game.waveId;
      if (!reduced && this.game.wave > 0) {
        const loc = this.game.waveOrigin;
        for (let i = 0; i < (this.game.s.heart && loc.y === HEART.y ? 70 : 34); i++)
          this.particles.push({
            x: loc.x,
            y: loc.y - 15,
            vx: (Math.random() - 0.5) * 85,
            vy: -20 - Math.random() * 65,
            life: 1 + Math.random(),
            color: ['#ffda79', '#feedd5', '#efa8a2', '#c5e0a1'][i % 4],
          });
      }
    }
    this.particles = this.particles.filter((p) => {
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 24 * dt;
      p.life -= dt;
      return p.life > 0;
    });
    const c = this.c;
    c.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
    c.clearRect(0, 0, this.width, this.height);
    this.paint(false);
    if (this.options.compare) {
      c.save();
      c.beginPath();
      c.rect(0, 0, this.width * this.options.wipe, this.height);
      c.clip();
      this.paint(true);
      c.restore();
    }
  };
  private paint(barren: boolean) {
    const c = this.c,
      g = this.game,
      s = g.s,
      t = s.settings.reducedMotion ? 0 : this.clock;
    const vh = this.height / this.scale;
    c.save();
    c.scale(this.scale, this.scale);
    c.translate(0, -this.cam);
    c.drawImage(this.ground, 0, 0, WORLD_W, WORLD_H);
    const vis = (y: number, margin = 110) => y > this.cam - margin && y < this.cam + vh + margin;
    if (this.cam < 260 && this.bg.complete && this.bg.naturalWidth) {
      c.save();
      c.beginPath();
      c.rect(0, 0, 390, 260);
      c.clip();
      c.drawImage(
        this.bg,
        this.bg.width * 0.22 + this.cam * 0.07,
        0,
        this.bg.width * 0.55,
        this.bg.height,
        0,
        this.cam * 0.09,
        390,
        370,
      );
      const healed = barren ? 0 : clamp(s.bio / 420, 0, 1),
        skyWash = c.createLinearGradient(0, 0, 0, 201);
      skyWash.addColorStop(
        0,
        `rgba(${Math.round(212 - healed * 102)},${Math.round(176 + healed * 6)},${Math.round(137 + healed * 86)},.72)`,
      );
      skyWash.addColorStop(0.68, '#e9e2c533');
      skyWash.addColorStop(1, '#d7ddc300');
      c.fillStyle = skyWash;
      c.fillRect(0, 0, 390, 210);
      for (let k = 0; k < 3; k++) {
        const cx = ((k * 151 + t * (1 + k * 0.2) + this.cam * 0.055) % 495) - 45,
          cy = 49 + k * 24;
        for (let j = 0; j < 5; j++) {
          const x = cx + j * 11,
            y = cy - Math.sin(j * 0.8) * 7,
            r = 10 + Math.sin(j * 0.7) * 5;
          const cloud = c.createLinearGradient(0, y - r, 0, y + r);
          cloud.addColorStop(0, '#fff8dda8');
          cloud.addColorStop(0.48, '#f4ebcfa6');
          cloud.addColorStop(1, '#b9c8be7a');
          ellipse(c, x, y, r + 4, r * 0.61, cloud);
        }
      }
      c.restore();
    }
    if (!barren) {
      for (const [a, b] of EDGES) {
        const p = s.plots[a],
          q = s.plots[b];
        if (p.kind && q.kind && p.kind !== q.kind && vis(PLOTS[a].y, 220)) {
          const A = PLOTS[a],
            B = PLOTS[b];
          const pts = [A.x, A.y + 8, (A.x + B.x) / 2 + 18, (A.y + B.y) / 2 + 17, B.x, B.y + 8];
          line(c, pts, '#ffe39144', 5.5);
          line(
            c,
            pts,
            this.options.selected === a || this.options.selected === b ? '#ffe591' : '#e8cc7799',
            2.4,
          );
        }
      }
    }
    if (vis(HEART.y, 180)) {
      drawSprite(c, 'heart', 195, 285, 204, s.heart && !barren ? 1 : 0);
      this.glow(195, 249, (s.heart && !barren ? 23 : 8) + Math.sin(t * 1.2) * 1.2, '#ffcc7f');
      label(c, 'Ancient Heart Tree', 195, 307);
    }
    for (let i = 0; i < 3; i++) {
      const w = STONES[i];
      if (!vis(w.y)) continue;
      const open = s.regions > i + 1 && !barren;
      drawSprite(c, 'waystone', w.x, w.y, 119, open ? 1 : 0);
      if (!barren && s.regions >= i + 1) {
        const charge = open ? 1 : clamp(g.planted / w.plots, 0, 1) * clamp(s.seeds / w.cost, 0, 1);
        if (charge > 0.05) this.glow(w.x, w.y - 65, 4 + charge * 10, '#f4d68d');
      }
      label(c, ['Terrace Waystone', 'Canyon Waystone', 'Summit Waystone'][i], w.x, w.y + 19);
      if (!open) {
        for (let k = 0; k < 4; k++) {
          const x = w.x - 90 + k * 58 + Math.sin(t * 0.16 + k) * 8;
          const mist = c.createRadialGradient(x, w.y - 23, 0, x, w.y - 23, 53);
          mist.addColorStop(0, '#f0e5cb66');
          mist.addColorStop(1, '#f0e5cb00');
          ellipse(c, x, w.y - 23, 53, 18, mist);
        }
      }
    }
    for (let i = 11; i >= 0; i--) {
      const p = PLOTS[i];
      if (!vis(p.y)) continue;
      const plot = s.plots[i],
        kind = barren ? null : plot.kind,
        locked = Math.floor(i / 3) >= s.regions;
      const age = s.playTime - g.lastReveal.at,
        scale =
          !barren && !s.settings.reducedMotion && g.lastReveal.index === i && age < 1
            ? clamp(1 - Math.exp(-age * 5.5) * Math.cos(age * 11), 0.08, 1.16)
            : 1;
      if (kind) {
        const green = c.createRadialGradient(p.x - 8, p.y, 3, p.x, p.y, 66 * scale);
        green.addColorStop(0, '#90b56bbe');
        green.addColorStop(0.6, '#93b37093');
        green.addColorStop(1, '#91ad6d00');
        ellipse(c, p.x, p.y, 73 * scale, 33 * scale, green);
      }
      c.save();
      c.translate(p.x, p.y);
      c.scale(scale, scale);
      if (kind && !s.settings.reducedMotion) c.rotate(Math.sin(t * 0.7 + i) * 0.005);
      if (locked) c.globalAlpha = 0.75;
      drawSprite(
        c,
        kind ?? 'empty',
        0,
        0,
        kind ? 121 : 105,
        kind ? Math.min(2, Math.floor((plot.level - 1) / 2)) : 0,
      );
      c.restore();
      if (kind && !s.settings.reducedMotion && (plot.level >= 3 || kind === 'hollow')) {
        for (let j = 0; j < 4; j++) {
          const age = (t * 0.23 + j * 0.25) % 1;
          c.globalAlpha = Math.sin(age * Math.PI) * 0.73;
          ellipse(
            c,
            p.x + Math.sin(j * 2.3 + t * 0.4) * 30,
            p.y - 15 - age * 48,
            1.7,
            1.1,
            j % 2 ? '#ffe391' : '#ffe4c9',
            t * 0.6 + j,
          );
        }
        c.globalAlpha = 1;
      }
      if (locked) icon(c, 'lock', p.x, p.y - 8, 18);
      else if (kind) label(c, `Lv ${plot.level}  ${habitat(kind).name}`, p.x, p.y + 17, true);
      else label(c, `PLOT ${String(i + 1).padStart(2, '0')}`, p.x, p.y + 13, true);
      if (kind === 'spring') {
        c.beginPath();
        c.ellipse(p.x, p.y - 11, 9 + ((t * 4) % 22), 2 + ((t * 0.8) % 5), 0, 0, TAU);
        c.strokeStyle = '#d9ffffa0';
        c.lineWidth = 1;
        c.stroke();
      }
    }
    if (vis(SPROUT.y)) {
      c.save();
      c.translate(SPROUT.x, SPROUT.y);
      c.rotate(Math.sin(t * 0.8) * 0.007);
      drawSprite(c, 'sprout', 0, 0, 136, Math.min(2, Math.floor(s.bio / 150)));
      c.restore();
      label(c, 'Starter Sprout', SPROUT.x, SPROUT.y + 21);
      if (g.pouring && !barren) {
        const prog = g.pourTime / 2.5;
        ellipse(c, 195, 1684, 34, 8, `rgba(66,57,39,${0.12 + prog * 0.16})`);
        c.beginPath();
        c.ellipse(195, 1708, 52, 17, 0, -Math.PI * 0.5, -Math.PI * 0.5 + TAU * prog);
        c.strokeStyle = '#b5f5dc66';
        c.lineWidth = 7;
        c.stroke();
        c.strokeStyle = '#ffe3a0';
        c.lineWidth = 4;
        c.stroke();
        icon(c, 'water', 222, 1636, 39);
        for (let j = 0; j < 8; j++) {
          const u = (t * 1.9 + j / 8) % 1;
          ellipse(c, 210 - u * 17, 1643 + u * u * 59, 1.6, 2.8, '#c5f3ea');
        }
      }
    }
    if (vis(1691) && !barren) {
      const y = 1691 + Math.sin(t * 1.9) * 1.7;
      paintSoftShadow(c, 263, 1692, 21, 6);
      c.save();
      c.translate(263, y);
      if (g.wave > 1.1 && !s.settings.reducedMotion) c.rotate(Math.sin(g.wave * 13) * 0.08);
      drawSprite(c, 'pip', 0, 0, 82);
      c.restore();
    }
    if (!barren) {
      s.decor.forEach((d, i) => {
        const p = ANCHORS[i];
        if (!vis(p.y)) return;
        if (d !== null) {
          drawSprite(c, (['lantern', 'bench', 'birdhouse', 'chime'] as const)[d], p.x, p.y, 69);
          if (d === 0 && g.isNight) this.glow(p.x, p.y - 24, 42, '#ffe195');
        }
        if (this.options.decorate !== null) {
          c.save();
          c.setLineDash([3, 3]);
          c.strokeStyle = '#ffe6a5';
          c.lineWidth = 2;
          c.beginPath();
          c.ellipse(p.x, p.y, 20, 9, 0, 0, TAU);
          c.stroke();
          c.restore();
          if (d === null) label(c, '+ Decor', p.x, p.y - 8, true);
        }
      });
      for (let i = 0; i < g.wildlife; i++) {
        const p = this.animalPos(i);
        if (vis(p.y)) {
          const drift = Math.sin(t * 0.7 + i) * 3,
            age = g.petAge(i),
            hop = !s.settings.reducedMotion && age < 0.7 ? Math.sin((age / 0.7) * Math.PI) * 12 : 0;
          paintSoftShadow(c, p.x, p.y + 7, 12, 3);
          icon(
            c,
            WILDLIFE[i][2],
            p.x + drift,
            p.y + Math.sin(t * 1.2 + i) * 2 - hop,
            i === 5 ? 35 : 26,
          );
          if (age < 1.3 && !s.settings.reducedMotion) {
            c.globalAlpha = Math.min(1, (1.3 - age) * 2);
            icon(c, 'heart', p.x + 4, p.y - 18 - age * 14, 9);
            icon(c, 'heart', p.x - 5, p.y - 15 - age * 11, 6);
            c.globalAlpha = 1;
          }
        }
      }
      for (const e of g.events) {
        if (!vis(e.y)) continue;
        const y = e.y + Math.sin(t * 1.6 + e.id) * 3;
        this.glow(e.x, y, 18, '#ffdf84');
        const rg = c.createRadialGradient(e.x - 4, y - 5, 0, e.x, y, 12);
        rg.addColorStop(0, '#f7ffffc7');
        rg.addColorStop(0.4, '#c1f2cc66');
        rg.addColorStop(1, '#8ebfaa99');
        ellipse(c, e.x, y, 12, 12, rg, 0, '#f7e9b6');
        icon(
          c,
          e.kind === 'dew'
            ? 'dew'
            : e.kind === 'critter'
              ? 'fox'
              : e.kind === 'butterfly'
                ? 'butterfly'
                : e.kind === 'harvest'
                  ? 'seeds'
                  : e.kind === 'rainbow'
                    ? 'bloom'
                    : 'star',
          e.x,
          y,
          18,
        );
      }
    }
    if (!s.settings.reducedMotion && !barren) {
      for (let i = 0; i < 13; i++) {
        const x = (i * 77.3 + t * (1 + (i % 3))) % 390,
          y = this.cam + ((i * 62 + t * ((i % 3) - 1)) % vh);
        c.globalAlpha = 0.35 + Math.sin(t + i) * 0.22;
        ellipse(c, x, y, 1.3, 1.3, '#fff1ba');
      }
      c.globalAlpha = 1;
      for (const p of this.particles) {
        c.globalAlpha = Math.min(1, p.life);
        ellipse(c, p.x, p.y, 2.4, 1.4, p.color, t + p.x);
      }
      c.globalAlpha = 1;
      if (g.wave > 0) {
        const radius = (2 - g.wave) * 180 + 20;
        c.beginPath();
        c.ellipse(g.waveOrigin.x, g.waveOrigin.y, radius, radius * 0.45, 0, 0, TAU);
        c.strokeStyle = `rgba(255,230,154,${g.wave * 0.45})`;
        c.lineWidth = 3;
        c.stroke();
      }
    }
    c.restore();
    c.save();
    const phase = s.settings.alwaysDay ? 0 : (s.playTime % 240) / 240;
    const night = Math.max(0, -Math.cos((phase - 0.19) * TAU)) * 0.33;
    if (night > 0.01) {
      c.fillStyle = `rgba(64,65,110,${night})`;
      c.fillRect(0, 0, this.width, this.height);
    }
    if (phase > 0.25 && phase < 0.58) {
      c.fillStyle = `rgba(241,171,93,${Math.sin(((phase - 0.25) / 0.33) * Math.PI) * 0.1})`;
      c.fillRect(0, 0, this.width, this.height);
    }
    if (phase > 0.82) {
      c.fillStyle = `rgba(226,148,157,${Math.sin(((phase - 0.82) / 0.18) * Math.PI) * 0.13})`;
      c.fillRect(0, 0, this.width, this.height);
    }
    if (g.isNight && !barren) {
      c.save();
      c.scale(this.scale, this.scale);
      c.translate(0, -this.cam);
      this.glow(263, 1678, 36, '#ffe7a7');
      s.plots.forEach((p, i) => {
        if (p.kind === 'hollow' && vis(PLOTS[i].y))
          this.glow(PLOTS[i].x, PLOTS[i].y - 24, 45, '#b6eac0');
      });
      if (this.cam < 190) {
        for (let i = 0; i < 26; i++) {
          c.globalAlpha = 0.5 + Math.sin(t * 0.8 + i) * 0.3;
          ellipse(c, (i * 53) % 390, (i * 29) % 170, 1.1, 1.1, '#fff6da');
        }
        c.globalAlpha = 1;
        ellipse(c, 277, 82, 15, 15, '#fff2c9');
        ellipse(c, 284, 77, 14, 14, '#b8b5aa');
        if (s.bio >= 260) {
          const a = c.createLinearGradient(0, 10, 390, 160);
          a.addColorStop(0, '#d5abdb00');
          a.addColorStop(0.5, '#94e3c06c');
          a.addColorStop(1, '#b0dbc700');
          line(c, [0, 78, 90, 10 + Math.sin(t * 0.3) * 15, 224, 132, 390, 50], a, 14);
        }
      }
      c.restore();
    }
    if (s.rain > 0 && !s.settings.reducedMotion) {
      c.strokeStyle = '#d5f3f4a6';
      c.lineWidth = 1;
      for (let i = 0; i < 55; i++) {
        const x = (i * 43 + t * 39) % this.width,
          y = (i * 71 + t * 230) % this.height;
        line(c, [x, y, x - 4, y + 10], '#d6eff385', 0.9);
      }
    }
    const vign = c.createLinearGradient(0, 0, this.width, 0);
    vign.addColorStop(0, '#3c432b26');
    vign.addColorStop(0.13, '#3c432b00');
    vign.addColorStop(0.87, '#3c432b00');
    vign.addColorStop(1, '#3c432b26');
    c.fillStyle = vign;
    c.fillRect(0, 0, this.width, this.height);
    c.restore();
  }
  private glow(x: number, y: number, r: number, color: string) {
    let can = this.glowCache.get(color);
    if (!can) {
      can = document.createElement('canvas');
      can.width = can.height = 64;
      const gc = can.getContext('2d')!;
      const g = gc.createRadialGradient(32, 32, 0, 32, 32, 32);
      g.addColorStop(0, color + '88');
      g.addColorStop(0.5, color + '25');
      g.addColorStop(1, color + '00');
      gc.fillStyle = g;
      gc.fillRect(0, 0, 64, 64);
      this.glowCache.set(color, can);
    }
    this.c.drawImage(can, x - r, y - r, r * 2, r * 2);
  }
  snapshot() {
    try {
      this.paint(false);
      const a = document.createElement('a');
      a.download = `${this.game.s.settings.planet}-sanctuary.png`;
      a.href = this.canvas.toDataURL('image/png');
      a.click();
      return true;
    } catch {
      return false;
    }
  }
  destroy() {
    this.gone = true;
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.glowCache.clear();
    this.particles = [];
    this.map.onload = null;
    this.bg.onload = null;
    this.ledge.onload = null;
    window.removeEventListener('resize', this.resize);
    window.removeEventListener('blur', this.cancel);
    this.canvas.removeEventListener('pointerdown', this.down);
    this.canvas.removeEventListener('pointermove', this.move);
    this.canvas.removeEventListener('pointerup', this.up);
    this.canvas.removeEventListener('pointercancel', this.cancel);
    this.canvas.removeEventListener('wheel', this.wheel);
    this.canvas.removeEventListener('contextmenu', this.context);
    this.cancel();
  }
}
export function warmSprites() {
  ['empty', 'sprout', 'pip', 'waystone', 'heart', 'moss', 'meadow'].forEach((k) =>
    bakeSprite(k as Parameters<typeof bakeSprite>[0]),
  );
}
export const regionName = (i: number) => REGIONS[i];