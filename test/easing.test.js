import { test } from 'node:test';
import assert from 'node:assert/strict';
import { EASINGS, OVERSHOOTS, ease, peakSpeed, sample, tween } from '../src/easing.js';

const names = Object.keys(EASINGS);
const near = (a, b, eps = 1e-9) => Math.abs(a - b) <= eps;

test('every curve starts at 0 and ends at 1', () => {
  for (const name of names) {
    assert.ok(near(ease(name, 0), 0), `${name} at 0`);
    assert.ok(near(ease(name, 1), 1), `${name} at 1`);
  }
});

test('input outside 0..1 is clamped, so a late frame cannot fling an object past its target', () => {
  for (const name of names) {
    assert.ok(near(ease(name, -0.5), 0), name);
    assert.ok(near(ease(name, 7), 1), name);
  }
});

test('curves that are not marked as overshooting stay within 0..1', () => {
  for (const name of names.filter((n) => !OVERSHOOTS.has(n))) {
    for (const value of sample(name, 500)) assert.ok(value >= -1e-12 && value <= 1 + 1e-12, `${name} gave ${value}`);
  }
});

test('the overshoot list is accurate: those curves do leave the range', () => {
  for (const name of OVERSHOOTS) {
    const values = sample(name, 500);
    assert.ok(Math.min(...values) < 0 || Math.max(...values) > 1, name);
  }
  // Back's constant is chosen for a 10% overshoot.
  assert.ok(near(Math.max(...sample('backOut', 2000)), 1.1, 0.001));
});

test('plain polynomial and sine curves only ever move forward', () => {
  for (const name of ['linear', 'quadIn', 'quadOut', 'quadInOut', 'cubicIn', 'cubicOut', 'cubicInOut', 'quintOut', 'sineInOut', 'expoOut', 'circOut']) {
    const values = sample(name, 500);
    for (let i = 1; i < values.length; i++) assert.ok(values[i] >= values[i - 1] - 1e-12, `${name} went backwards at ${i}`);
  }
});

test('Out is In played backwards and upside down', () => {
  for (const [a, b] of [['quadIn', 'quadOut'], ['cubicIn', 'cubicOut'], ['backIn', 'backOut'], ['bounceIn', 'bounceOut']]) {
    for (const t of [0.1, 0.25, 0.5, 0.8]) assert.ok(near(ease(b, t), 1 - ease(a, 1 - t)), `${a}/${b} at ${t}`);
  }
});

test('InOut curves are symmetric about the midpoint', () => {
  for (const name of ['quadInOut', 'cubicInOut', 'sineInOut']) {
    assert.ok(near(ease(name, 0.5), 0.5), name);
    for (const t of [0.1, 0.3, 0.45]) assert.ok(near(ease(name, t) + ease(name, 1 - t), 1), `${name} at ${t}`);
  }
});

test('known values', () => {
  assert.ok(near(ease('quadIn', 0.5), 0.25));
  assert.ok(near(ease('quadOut', 0.5), 0.75));
  assert.ok(near(ease('cubicIn', 0.5), 0.125));
  assert.ok(near(ease('cubicInOut', 0.25), 0.0625));
  assert.ok(near(ease('expoOut', 0.1), 0.5));
  assert.ok(near(ease('bounceOut', 1 / 2.75), 1), 'first bounce lands exactly on the target');
});

test('bounce has no gaps where its four arcs meet', () => {
  const values = sample('bounceOut', 20000);
  for (let i = 1; i < values.length; i++) assert.ok(Math.abs(values[i] - values[i - 1]) < 0.001);
});

test('peak speed ranks the curves the way they feel', () => {
  assert.ok(near(peakSpeed('linear'), 1, 1e-6));
  assert.ok(near(peakSpeed('quadOut'), 2, 0.01));
  assert.ok(near(peakSpeed('cubicOut'), 3, 0.01));
  assert.ok(peakSpeed('expoOut') > peakSpeed('cubicOut'));
});

test('tween blends between two values and handles odd durations', () => {
  assert.equal(tween(100, 200, 0, 1000), 100);
  assert.equal(tween(100, 200, 500, 1000), 150);
  assert.equal(tween(100, 200, 500, 1000, 'quadIn'), 125);
  assert.equal(tween(100, 200, 5000, 1000, 'quadIn'), 200);
  assert.equal(tween(200, 100, 250, 1000), 175, 'works downward too');
  assert.equal(tween(0, 50, 10, 0), 50, 'zero duration jumps to the end');
  assert.throws(() => tween(0, 1, 1, 2, 'wobble'), /unknown easing/);
});
