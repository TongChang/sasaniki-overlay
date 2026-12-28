// 目を閉じて、左右に大きくノる
import type { Motion } from '../schema';

export default {
  name: 'groove',
  duration: 3900,
  keys: [
    { at: 0, eye: 'closed' },
    { at: 0.125, x: -12, rotate: -8, squash: 0.05 },
    { at: 0.25, x: 12, rotate: 8, squash: -0.02 },
    { at: 0.375, x: -12, rotate: -8, squash: 0.05 },
    { at: 0.5, x: 12, rotate: 8, squash: -0.02 },
    { at: 0.625, x: -12, rotate: -8, squash: 0.05 },
    { at: 0.75, x: 12, rotate: 8, squash: -0.02 },
    { at: 0.95, eye: 'open' },
    { at: 1, x: 0, rotate: 0, squash: 0 },
  ],
} satisfies Motion;
