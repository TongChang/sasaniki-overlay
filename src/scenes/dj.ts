// DJ画面：拍に合わせた弾みは view/dj-character.ts が付けるので、ここではふわふわしない
import type { Scene } from '../schema';
import * as m from '../motions';

export default {
  name: 'dj',
  idle: {
    bobPeriod: 1000,
    bobHeight: 0,
    sway: 0,
    eye: 'open',
    blink: { every: [3000, 7000], duration: 200 },
    zzz: false,
  },
  gap: [4000, 9000],
  motions: [
    [m.groove, 3],
    [m.happy, 2],
    [m.hop, 1],
    [m.lookLeft, 1],
    [m.lookRight, 1.5],
  ],
  motes: 6,
} satisfies Scene;
