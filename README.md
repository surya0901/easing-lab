# Easing lab

**[Live demo](https://surya0901.github.io/easing-lab/)**

Sixteen easing functions written out by hand and raced against each other in Phaser 3. Every ball starts and finishes at the same moment. Only the shape of time between differs.

![Sixteen balls part way along their tracks, each with its curve drawn beside it](docs/lab.png)

```
npm install
npm run dev
npm test
```

Click to replay, space to pause, up and down arrows change the duration.

The [Codédex easing tutorial](https://www.codedex.io/projects/add-easing-to-your-game-animations-with-phaser) passes names like `'Bounce.easeOut'` to Phaser's tweens. This project opens the box: [`src/easing.js`](src/easing.js) implements the curves, and the scene animates with those functions instead of Phaser's.

## What an easing function is

A function from progress to progress. It takes `t` between 0 and 1 (how much of the animation's time has passed) and returns how far along the movement should be. A tween is then one line:

```js
value = from + (to - from) * ease(elapsed / duration)
```

Linear easing returns `t` unchanged, and looks robotic because nothing physical starts or stops instantly.

## Three things the code shows

**Only the "In" curves are written by hand.** Out is In played backwards and flipped, `1 - easeIn(1 - t)`, and InOut is the two glued together at the midpoint. Two small helper functions derive both from any In curve. The tests check the relationship holds.

**Some curves leave the 0 to 1 range, and that matters.** Back overshoots the target by 10 percent before settling. Elastic swings past several times. That looks great on a position and breaks things on an opacity or a width, which cannot be negative. The module exports the set of overshooting curves, and a test checks the list is accurate in both directions: those curves do leave the range, and no other curve does.

**Input is clamped.** A frame that arrives late can ask for `t = 1.03`. Without a clamp, cubic easing would return a value past the target. Every curve returns exactly 0 at or before the start and exactly 1 at or after the end.

## Checked against Phaser

In a browser test, each function was compared with Phaser's built-in version at 201 points.

- 14 of 16 agree to within floating point error (differences of 0 to 4e-16).
- **expoOut** differs by 0.001. Phaser's version never quite reaches 1, ending at 0.999. This one lands exactly on the target.
- **elasticOut** differs substantially. Phaser's takes amplitude and period parameters and uses a different default wave. Both are valid springs. This is the standard fixed form.

## Choosing one

| Situation | Use | Why |
| --- | --- | --- |
| Something entering the screen | An Out curve (cubicOut, quintOut) | Arrives fast and settles, so it feels responsive |
| Something leaving | An In curve | Starts gently, gone quickly |
| Moving between two on-screen places | InOut | Natural start and stop |
| Playful emphasis, such as a button pop | backOut | Small overshoot reads as energy |
| A dropped object | bounceOut | It is literally a bouncing ball |
| Opacity, size, colour | Anything not marked as overshooting | Negative opacity is not a thing |

`peakSpeed()` puts a number on "snappy": linear peaks at 1, quadOut at 2, cubicOut at 3. Higher means a more abrupt start.

## Layout

```
src/easing.js   the functions, plus tween(), sample() and peakSpeed(). No dependencies.
src/main.js     Phaser scene that draws the tracks, balls and curves
test/           endpoints, monotonicity, symmetry, overshoot, continuity of bounce
```
