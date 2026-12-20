// 休憩中：寝落ちしてる
import type { Scene } from '../schema';
import * as m from '../motions';

export default {
  name: 'brb',
  idle: {
    bobPeriod: 9000,
    bobHeight: 9,
    sway: 2,
    eye: 'sleep',
    blink: null,
    zzz: true,
  },
  gap: [9000, 16000],
  motions: [
    [m.wake, 1.5],
    [m.roll, 2],
    [m.fade, 1],
  ],
  motes: 14,
} satisfies Scene;
