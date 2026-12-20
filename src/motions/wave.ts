// 手をふるみたいに大きく揺れる（見送り用）
import type { Motion } from '../schema';

export default {
  name: 'wave',
  duration: 3700,
  keys: [
    { at: 0, eye: 'closed' },
    { at: 0.125, rotate: 12, x: 8 },
    { at: 0.375, rotate: -12, x: -8 },
    { at: 0.625, rotate: 12, x: 8 },
    { at: 0.875, rotate: -12, x: -8 },
    { at: 0.95, eye: 'open' },
  ],
} satisfies Motion;
