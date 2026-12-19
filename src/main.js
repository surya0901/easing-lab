import Phaser from 'phaser';
import { EASINGS, OVERSHOOTS, ease, sample, tween } from './easing.js';

const W = 960;
const ROW = 34;
const TOP = 78;
const NAMES = Object.keys(EASINGS);
const H = TOP + NAMES.length * ROW + 26;

const TRACK = { x: 170, width: 520 };
const GRAPH = { x: 760, width: 150, height: 22 };
const INK = 0xe9e5db;
const DIM = 0x4a4f57;
const AMBER = 0xe8a33d;
const TEAL = 0x55b8a6;

class Lab extends Phaser.Scene {
  create() {
    this.duration = 1200; // ms for one run
    this.clock = 0;
    this.paused = false;

    const font = { fontFamily: 'ui-monospace, Menlo, Consolas, monospace', color: '#e9e5db' };
    this.add.text(28, 22, 'Easing lab', { ...font, fontSize: '20px' });
    this.help = this.add.text(28, 48, '', { ...font, fontSize: '13px', color: '#8b9099' });

    // Everything that never changes is drawn once into this layer.
    const still = this.add.graphics();
    this.rows = NAMES.map((name, i) => {
      const y = TOP + i * ROW + ROW / 2;
      this.add.text(28, y, name, { ...font, fontSize: '14px' }).setOrigin(0, 0.5);

      still.lineStyle(1, DIM).lineBetween(TRACK.x, y, TRACK.x + TRACK.width, y);
      still.fillStyle(DIM).fillRect(TRACK.x - 1, y - 6, 2, 12).fillRect(TRACK.x + TRACK.width - 1, y - 6, 2, 12);

      // The curve itself: time runs left to right, eased progress bottom to top.
      // Overshooting curves poke above or below their box, which is the point.
      const points = sample(name, 60);
      const gy = (value) => y + GRAPH.height / 2 - value * GRAPH.height;
      still.lineStyle(1, DIM).strokeRect(GRAPH.x, y - GRAPH.height / 2, GRAPH.width, GRAPH.height);
      still.lineStyle(2, OVERSHOOTS.has(name) ? AMBER : TEAL).beginPath();
      points.forEach((value, k) => {
        const px = GRAPH.x + (k / 60) * GRAPH.width;
        if (k === 0) still.moveTo(px, gy(value));
        else still.lineTo(px, gy(value));
      });
      still.strokePath();

      return { name, y, gy, ball: this.add.circle(TRACK.x, y, 7, OVERSHOOTS.has(name) ? AMBER : TEAL), dot: this.add.circle(GRAPH.x, y, 3, INK) };
    });

    this.input.on('pointerdown', () => (this.clock = 0));
    this.input.keyboard.on('keydown-SPACE', () => (this.paused = !this.paused));
    this.input.keyboard.on('keydown-UP', () => this.setDuration(this.duration + 200));
    this.input.keyboard.on('keydown-DOWN', () => this.setDuration(this.duration - 200));
    this.setDuration(this.duration);
  }

  setDuration(ms) {
    this.duration = Phaser.Math.Clamp(ms, 200, 4000);
    this.help.setText(`click to replay   space to pause   up and down change duration (${(this.duration / 1000).toFixed(1)}s)   amber curves overshoot`);
  }

  update(_time, delta) {
    if (!this.paused) this.clock += delta;
    // Run for `duration`, rest at the end for 700 ms, then start again.
    const elapsed = this.clock % (this.duration + 700);

    for (const row of this.rows) {
      row.ball.x = tween(TRACK.x, TRACK.x + TRACK.width, elapsed, this.duration, row.name);
      const t = Math.min(1, elapsed / this.duration);
      row.dot.setPosition(GRAPH.x + t * GRAPH.width, row.gy(ease(row.name, t)));
    }
  }
}

const game = new Phaser.Game({
  type: Phaser.AUTO,
  parent: 'game',
  width: W,
  height: H,
  backgroundColor: 0x15171a,
  scale: { mode: Phaser.Scale.FIT, autoCenter: Phaser.Scale.CENTER_BOTH },
  scene: [Lab],
});

// In development only, expose the game and Phaser so a browser test can
// compare these functions with Phaser's built-in easing.
if (import.meta.env.DEV) Object.assign(window, { __lab: game, __Phaser: Phaser, __ease: ease });
