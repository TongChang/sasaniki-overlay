// 開始前：わくわくしてる
import type { Scene } from '../schema';
import * as m from '../motions';

export default {
  name: 'starting',
  idle: {
    bobPeriod: 7000,
    bobHeight: 16,
    sway: 3,
    eye: 'open',
    blink: { every: [3500, 8000], duration: 200 },
    zzz: false,
  },
  gap: [4500, 8500],
  motions: [
    [m.hop, 2],
    [m.hopTwice, 1.5],
    [m.kyoro, 2],
    [m.fade, 1.5],
    [m.driftLeft, 1.25],
    [m.driftRight, 1.25],
    [m.happy, 1.5],
    [m.lookLeft, 0.5],
    [m.lookRight, 0.5],
    [m.lookUp, 0.5],
  ],
  motes: 14,
} satisfies Scene;
