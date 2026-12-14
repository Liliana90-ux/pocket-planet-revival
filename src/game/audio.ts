import type { SaveData } from './types';
type Sound =
  'match' | 'invalid' | 'stream' | 'bomb' | 'prism' | 'clay' | 'fanfare' | 'wave' | 'pet' | 'tap';
const notes = [261.63, 293.66, 329.63, 392, 440, 523.25, 587.33, 659.25];
export class GardenAudio {
  private ctx: AudioContext | null = null;
  private master: GainNode | null = null;
  private music: GainNode | null = null;
  private effects: GainNode | null = null;
  private delay: DelayNode | null = null;
  private timer = 0;
  private step = 0;
  private state: (() => SaveData) | null = null;
  private rainNoise: AudioBufferSourceNode | null = null;
  private rainGain: GainNode | null = null;
  connect(getState: () => SaveData) {
    this.state = getState;
  }
  unlock() {
    try {
      if (!this.ctx) {
        const Ctx =
          window.AudioContext ??
          (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
        if (!Ctx) return;
        const c = (this.ctx = new Ctx());
        this.master = c.createGain();
        this.master.gain.value = 0.56;
        const filter = c.createBiquadFilter();
        filter.type = 'lowpass';
        filter.frequency.value = 5400;
        const compressor = c.createDynamicsCompressor();
        compressor.threshold.value = -16;
        compressor.ratio.value = 4;
        this.master.connect(filter);
        filter.connect(compressor);
        compressor.connect(c.destination);
        this.music = c.createGain();
        this.effects = c.createGain();
        this.music.connect(this.master);
        this.effects.connect(this.master);
        this.delay = c.createDelay(1);
        this.delay.delayTime.value = 0.29;
        const feedback = c.createGain();
        feedback.gain.value = 0.22;
        this.delay.connect(feedback);
        feedback.connect(this.delay);
        const wet = c.createGain();
        wet.gain.value = 0.17;
        this.delay.connect(wet);
        wet.connect(this.master);
        this.timer = window.setInterval(() => this.beat(), 730);
      }
      if (this.ctx.state === 'suspended') void this.ctx.resume().catch(() => {});
      this.sync();
    } catch {
      /* Audio is optional in suspended or restricted previews. */
    }
  }
  sync() {
    if (!this.ctx || !this.state) return;
    const s = this.state().settings,
      t = this.ctx.currentTime;
    this.music?.gain.setTargetAtTime(s.music ? s.musicVolume : 0, t, 0.06);
    this.effects?.gain.setTargetAtTime(s.sfx ? s.sfxVolume : 0, t, 0.04);
  }
  private tone(
    freq: number,
    duration: number,
    volume: number,
    delay = 0,
    type: OscillatorType = 'sine',
    isMusic = false,
  ) {
    const c = this.ctx,
      bus = isMusic ? this.music : this.effects;
    if (!c || !bus || c.state !== 'running') return;
    try {
      const o = c.createOscillator(),
        g = c.createGain(),
        t = c.currentTime + delay;
      o.type = type;
      o.frequency.value = freq;
      g.gain.setValueAtTime(0.0001, t);
      g.gain.exponentialRampToValueAtTime(
        Math.max(0.0002, volume),
        t + Math.min(0.035, duration * 0.15),
      );
      g.gain.exponentialRampToValueAtTime(0.0001, t + duration);
      o.connect(g);
      g.connect(bus);
      if (this.delay) {
        const send = c.createGain();
        send.gain.value = 0.12;
        g.connect(send);
        send.connect(this.delay);
        o.onended = () => {
          o.disconnect();
          g.disconnect();
          send.disconnect();
        };
      }
      o.start(t);
      o.stop(t + duration + 0.02);
    } catch {
      /* A closing context can no longer schedule notes. */
    }
  }
  play(kind: Sound, level = 1) {
    if (!this.state?.().settings.sfx) return;
    const i = Math.min(7, Math.max(0, level - 1));
    if (kind === 'invalid') {
      this.tone(135, 0.09, 0.23, 0, 'triangle');
      return;
    }
    if (kind === 'tap') {
      this.tone(370, 0.13, 0.1);
      return;
    }
    if (kind === 'fanfare' || kind === 'prism' || kind === 'wave') {
      [0, 2, 3, 4, 5, 7].forEach((n, k) =>
        this.tone(notes[n] * (kind === 'prism' ? 1.5 : 1), 0.55, 0.16, k * 0.09),
      );
      this.tone(130.81, 1.6, 0.18, 0, 'triangle');
      return;
    }
    if (kind === 'bomb') {
      this.tone(98, 0.7, 0.4, 0, 'triangle');
      this.tone(196, 0.55, 0.25, 0.04);
      return;
    }
    if (kind === 'stream') {
      [0, 2, 4, 6].forEach((n, k) => this.tone(notes[n] * 2, 0.25, 0.12, k * 0.04));
      return;
    }
    if (kind === 'pet') {
      this.tone(1100, 0.13, 0.1);
      this.tone(1480, 0.19, 0.11, 0.09);
      return;
    }
    if (kind === 'clay') {
      this.tone(185, 0.1, 0.16, 0, 'triangle');
      this.tone(460, 0.17, 0.13, 0.05);
      return;
    }
    this.tone(notes[i] * 1.5, 0.32, 0.28, 0, 'triangle');
    this.tone(notes[(i + 3) % 8] * 2, 0.22, 0.11, 0.055);
  }
  private beat() {
    if (!this.state || !this.ctx || document.hidden) return;
    const s = this.state();
    this.sync();
    if (!s.settings.music) return;
    const count = s.plots.filter((p) => p.kind).length;
    this.step++;
    const night = !s.settings.alwaysDay && s.playTime % 240 > 125 && s.playTime % 240 < 205;
    if (this.step % (count < 3 ? 3 : 2) === 0)
      this.tone(
        notes[[0, 3, 2, 4, 1, 3, 5, 2][this.step % 8]],
        1.25,
        night ? 0.11 : 0.16,
        0,
        'sine',
        true,
      );
    if (count >= 3 && this.step % 8 === 0) {
      const chord = [
        [130.81, 196],
        [174.61, 261.63],
        [110, 164.81],
      ][Math.floor(this.step / 8) % 3];
      chord.forEach((f) => this.tone(f, 4.7, 0.055, 0, 'triangle', true));
    }
    if (count >= 9 || s.heart)
      [0, 2, 3].forEach((n, i) =>
        this.tone(notes[(this.step + n) % 8] * 2, 0.8, 0.038, i * 0.18, 'sine', true),
      );
    if (count >= 9 && !night && this.step % 11 === 0) {
      this.tone(1568, 0.16, 0.035, 0.14, 'sine', true);
      this.tone(1975.5, 0.22, 0.028, 0.28, 'sine', true);
    }
    if (s.decor.includes(3) && this.step % 7 === 0) this.tone(1318.5, 2.1, 0.07, 0, 'sine', true);
    if (s.rain > 0 && !this.rainNoise) {
      try {
        const c = this.ctx,
          b = c.createBuffer(1, c.sampleRate * 2, c.sampleRate),
          data = b.getChannelData(0);
        let last = 0;
        for (let i = 0; i < data.length; i++)
          data[i] = last = ((last + 0.12 * (Math.random() * 2 - 1)) / 0.99) * 0.96;
        const n = c.createBufferSource(),
          f = c.createBiquadFilter(),
          g = c.createGain();
        f.type = 'bandpass';
        f.frequency.value = 1200;
        g.gain.value = 0.12;
        n.buffer = b;
        n.loop = true;
        n.connect(f);
        f.connect(g);
        g.connect(this.music!);
        n.start();
        this.rainNoise = n;
        this.rainGain = g;
      } catch {
        /* Noise ambience is nonessential. */
      }
    }
    if (!s.rain && this.rainNoise) {
      this.rainGain?.gain.setTargetAtTime(0.0001, this.ctx.currentTime, 0.1);
      this.rainNoise.stop(this.ctx.currentTime + 0.4);
      this.rainNoise = null;
    }
  }
  suspend() {
    try {
      void this.ctx?.suspend().catch(() => {});
    } catch {
      /* Browser already suspended. */
    }
  }
  dispose() {
    clearInterval(this.timer);
    this.timer = 0;
    try {
      this.rainNoise?.stop();
      void this.ctx?.close().catch(() => {});
    } catch {
      /* Already closed. */
    }
    this.ctx = null;
    this.rainNoise = null;
    this.music = null;
    this.effects = null;
    this.master = null;
    this.delay = null;
  }
}
export const audio = new GardenAudio();
