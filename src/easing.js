// Easing functions, written out. Each takes progress t from 0 to 1 and
// returns eased progress. Linear motion (returning t unchanged) looks
// mechanical because nothing in the real world starts or stops instantly.
// These reshape time so movement accelerates, decelerates, overshoots or bounces.
//
// Naming: "In" starts slow, "Out" ends slow, "InOut" does both.

const clamp01 = (t) => Math.min(1, Math.max(0, t));

// Any "In" curve can be turned into its "Out" and "InOut" partners, so only
// the In version of each family is written by hand.
const out = (easeIn) => (t) => 1 - easeIn(1 - t);
const inOut = (easeIn) => (t) => (t < 0.5 ? easeIn(2 * t) / 2 : 1 - easeIn(2 - 2 * t) / 2);

const quadIn = (t) => t * t;
const cubicIn = (t) => t * t * t;
const quintIn = (t) => t * t * t * t * t;
const sineIn = (t) => 1 - Math.cos((t * Math.PI) / 2);
const expoIn = (t) => (t === 0 ? 0 : 2 ** (10 * t - 10));
const circIn = (t) => 1 - Math.sqrt(1 - t * t);

// Back: pulls back slightly before moving (In) or overshoots the target and
// settles (Out). 1.70158 is the conventional constant, chosen to give a 10% overshoot.
const BACK = 1.70158;
const backIn = (t) => (BACK + 1) * t * t * t - BACK * t * t;

// Elastic: overshoots and oscillates like a spring, with the swings dying away.
// An exponential decay multiplied by a sine wave.
const elasticOut = (t) => {
  if (t === 0 || t === 1) return t;
  return 2 ** (-10 * t) * Math.sin((t * 10 - 0.75) * ((2 * Math.PI) / 3)) + 1;
};

// Bounce: four parabolic arcs, each shorter and lower than the last, like a
// dropped ball. The constants place the arcs so they join without a gap.
const bounceOut = (t) => {
  const n = 7.5625;
  const d = 2.75;
  if (t < 1 / d) return n * t * t;
  if (t < 2 / d) return n * (t -= 1.5 / d) * t + 0.75;
  if (t < 2.5 / d) return n * (t -= 2.25 / d) * t + 0.9375;
  return n * (t -= 2.625 / d) * t + 0.984375;
};

export const EASINGS = {
  linear: (t) => t,
  quadIn, quadOut: out(quadIn), quadInOut: inOut(quadIn),
  cubicIn, cubicOut: out(cubicIn), cubicInOut: inOut(cubicIn),
  quintOut: out(quintIn),
  sineInOut: inOut(sineIn),
  expoOut: out(expoIn),
  circOut: out(circIn),
  backIn, backOut: out(backIn),
  elasticOut,
  bounceOut, bounceIn: (t) => 1 - bounceOut(1 - t),
};

// Curves that leave the 0..1 range on the way. Useful to know when the eased
// value drives something that must not go negative, such as a width or opacity.
export const OVERSHOOTS = new Set(['backIn', 'backOut', 'elasticOut']);

export function ease(name, t) {
  const fn = EASINGS[name];
  if (!fn) throw new Error(`unknown easing: ${name}`);
  return fn(clamp01(t));
}

// The value of an animation at a moment in time. This one function is all a
// tween is: work out progress, ease it, blend between the two ends.
export function tween(from, to, elapsed, duration, name = 'linear') {
  if (duration <= 0) return to;
  return from + (to - from) * ease(name, elapsed / duration);
}

// Sample a curve at n + 1 evenly spaced points, for drawing or testing.
export function sample(name, n = 100) {
  return Array.from({ length: n + 1 }, (_, i) => ease(name, i / n));
}

// Steepest slope of a curve. A value of 3 means that at some moment the
// object moves three times as fast as it would under linear motion, which
// is what makes an ease feel "snappy".
export function peakSpeed(name, n = 1000) {
  const points = sample(name, n);
  let peak = 0;
  for (let i = 1; i < points.length; i++) peak = Math.max(peak, Math.abs(points[i] - points[i - 1]) * n);
  return peak;
}
