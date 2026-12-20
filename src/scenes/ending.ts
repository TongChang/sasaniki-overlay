// おわり：見送ってる
import type { Scene } from '../schema';
import * as m from '../motions';

export default {
  name: 'ending',
  idle: {
    bobPeriod: 7000,
    bobHeight: 16,
    sway: 3,
    eye: 'open',
    blink: { every: [3500, 8000], duration: 200 },
    zzz: false,
  },
  gap: [5000, 9000],
  motions: [
    [m.wave, 2.5],
    [m.happy, 2],
    [m.hop, 1],
    [m.driftLeft, 0.75],
    [m.driftRight, 0.75],
    [m.fade, 1.5],
    [m.blinkTwice, 1],
  ],
  motes: 14,
} satisfies Scene;
