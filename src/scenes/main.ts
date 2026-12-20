// メイン画面：ゲームの横で、のんびり過ごしてる
import type { Scene } from '../schema';
import * as m from '../motions';

export default {
  name: 'main',
  idle: {
    bobPeriod: 7000,
    bobHeight: 16,
    sway: 3,
    eye: 'open',
    blink: { every: [3500, 8000], duration: 200 },
    zzz: false,
  },
  gap: [6000, 12000],
  motions: [
    [m.lookLeft, 1],
    [m.lookRight, 1],
    [m.lookUp, 1],
    [m.kyoro, 2],
    [m.hop, 1.5],
    [m.nudgeLeft, 1.25],
    [m.nudgeRight, 1.25],
    [m.happy, 1.5],
    [m.fade, 1.2],
    [m.blinkTwice, 1.5],
    [m.doze, 1.2],
  ],
  motes: 8,
} satisfies Scene;
