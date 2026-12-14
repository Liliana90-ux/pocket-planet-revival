type Particle = {
  x: number;
  y: number;
  vx: number;
  vy: number;
  life: number;
  max: number;
  color: string;
  size: number;
  star: boolean;
};
type Orb = {
  x: number;
  y: number;
  tx: number;
  ty: number;
  t: number;
  color: string;
  onLand: () => void;
};
type Beam = { x: number; y: number; ex: number; ey: number; t: number; color: string };

export class Effects {
  private ctx: CanvasRenderingContext2D;
  private raf = 0;
  private particles: Particle[] = [];
  private orbs: Orb[] = [];
  private beams: Beam[] = [];
  private rings: { x: number; y: number; t: number }[] = [];
  private glowCache = new Map<string, HTMLCanvasElement>();
  private last = 0;
  private painted = false;
  private ro: ResizeObserver | null = null;
  private width = 390;
  private height = 680;
  private dpr = 1;
  reduced = false;

  constructor(private canvas: HTMLCanvasElement) {
    this.ctx = canvas.getContext('2d')!;
    this.resize();
    if (typeof ResizeObserver !== 'undefined') {
      this.ro = new ResizeObserver(() => this.resize());
      this.ro.observe(canvas.parentElement!);
    }
    this.raf = requestAnimationFrame(this.draw);
  }

  private resize() {
    const b = this.canvas.getBoundingClientRect();
    this.width = b.width || 390;
    this.height = b.height || 680;
    this.dpr = Math.min(devicePixelRatio || 1, 2);
    this.canvas.width = Math.round(this.width * this.dpr);
    this.canvas.height = Math.round(this.height * this.dpr);
    this.ctx.setTransform(this.dpr, 0, 0, this.dpr, 0, 0);
  }

  private getGlowSprite(color: string) {
    let can = this.glowCache.get(color);
    if (can) return can;
    can = document.createElement('canvas');
    can.width = can.height = 32;
    const gCtx = can.getContext('2d')!;
    const fade = color.startsWith('#') && color.length === 7 ? color + '00' : 'rgba(255,251,227,0)';
    const g = gCtx.createRadialGradient(16, 16, 0, 16, 16, 16);
    g.addColorStop(0, '#fffbe3');
    g.addColorStop(0.4, color);
    g.addColorStop(1, fade);
    gCtx.fillStyle = g;
    gCtx.fillRect(0, 0, 32, 32);
    this.glowCache.set(color, can);
    return can;
  }

  point(x: number, y: number) {
    const r = this.canvas.getBoundingClientRect();
    return { x: x - r.left, y: y - r.top };
  }

  burst(x: number, y: number, color: string, count = 9) {
    if (this.reduced) return;
    for (let i = 0; i < count; i++) {
      const a = Math.random() * Math.PI * 2,
        v = 30 + Math.random() * 95,
        life = 0.35 + Math.random() * 0.4;
      this.particles.push({
        x,
        y,
        vx: Math.cos(a) * v,
        vy: Math.sin(a) * v - 24,
        life,
        max: life,
        color,
        size: 1.8 + Math.random() * 3.3,
        star: i % 4 === 0,
      });
    }
    if (this.particles.length > 260) this.particles.splice(0, this.particles.length - 260);
  }

  orb(x: number, y: number, tx: number, ty: number, color: string, onLand: () => void) {
    if (this.reduced) {
      onLand();
      return;
    }
    this.orbs.push({ x, y, tx, ty, t: 0, color, onLand });
  }

  beam(x: number, y: number, ex: number, ey: number, color = '#c3f8df') {
    if (!this.reduced) this.beams.push({ x, y, ex, ey, t: 0, color });
  }

  ring(x: number, y: number) {
    if (!this.reduced) this.rings.push({ x, y, t: 0 });
  }

  private draw = (time: number) => {
    this.raf = requestAnimationFrame(this.draw);
    const dt = Math.min(0.05, (time - this.last) / 1000 || 0.016);
    this.last = time;
    const hasEffects = !!(
      this.particles.length ||
      this.orbs.length ||
      this.beams.length ||
      this.rings.length
    );
    if (!hasEffects && !this.painted) return;
    this.painted = hasEffects;
    const c = this.ctx;
    c.clearRect(0, 0, this.width, this.height);
    if (this.reduced) {
      this.particles = [];
      this.beams = [];
      this.rings = [];
      this.orbs.splice(0).forEach((o) => o.onLand());
      return;
    }
    this.particles = this.particles.filter((p) => {
      p.life -= dt;
      if (p.life <= 0) return false;
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += 95 * dt;
      c.globalAlpha = Math.min(1, p.life / 0.2);
      if (p.star) {
        c.fillStyle = p.color;
        c.beginPath();
        for (let i = 0; i < 8; i++) {
          const a = (i * Math.PI) / 4,
            r = i % 2 ? p.size * 0.35 : p.size * 1.5;
          c.lineTo(p.x + Math.cos(a) * r, p.y + Math.sin(a) * r);
        }
        c.closePath();
        c.fill();
      } else {
        const sprite = this.getGlowSprite(p.color);
        const s = p.size * 2.7;
        c.drawImage(sprite, p.x - s * 0.5, p.y - s * 0.5, s, s);
      }
      return true;
    });
    c.globalAlpha = 1;
    this.beams = this.beams.filter((b) => {
      b.t += dt;
      if (b.t > 0.46) return false;
      const fade = 1 - b.t / 0.46;
      c.lineCap = 'round';
      c.beginPath();
      c.moveTo(b.x, b.y);
      c.quadraticCurveTo((b.x + b.ex) / 2, (b.y + b.ey) / 2 - 4, b.ex, b.ey);
      c.globalAlpha = fade * 0.35;
      c.strokeStyle = b.color;
      c.lineWidth = 14 * fade;
      c.stroke();
      c.globalAlpha = fade;
      c.lineWidth = 7 * fade;
      c.stroke();
      c.strokeStyle = '#fffbe8';
      c.lineWidth = 2;
      c.stroke();
      return true;
    });
    c.globalAlpha = 1;
    this.rings = this.rings.filter((r) => {
      r.t += dt;
      if (r.t > 0.55) return false;
      c.strokeStyle = `rgba(255,221,128,${1 - r.t / 0.55})`;
      c.lineWidth = 4 * (1 - r.t / 0.55);
      c.beginPath();
      c.arc(r.x, r.y, r.t * 140, 0, Math.PI * 2);
      c.stroke();
      return true;
    });
    this.orbs = this.orbs.filter((o) => {
      o.t += dt * 1.4;
      if (o.t >= 1) {
        o.onLand();
        return false;
      }
      const t = o.t * o.t,
        x = o.x + (o.tx - o.x) * t + Math.sin(t * Math.PI) * 25,
        y = o.y + (o.ty - o.y) * t - Math.sin(t * Math.PI) * 32,
        r = 3.6 + Math.sin(t * Math.PI) * 1.8;
      const sprite = this.getGlowSprite(o.color);
      const s = r * 4;
      c.drawImage(sprite, x - s * 0.5, y - s * 0.5, s, s);
      return true;
    });
  };

  destroy() {
    cancelAnimationFrame(this.raf);
    this.ro?.disconnect();
    this.glowCache.clear();
    this.orbs = [];
    this.particles = [];
  }
}