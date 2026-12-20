// ぴょんと跳ねる：しゃがむ → 跳ぶ → 着地でつぶれる
import type { Motion } from '../schema';

export default {
  name: 'hop',
  duration: 1360,
  keys: [
    { at: 0, y: 0, squash: 0, eye: 'open' },
    { at: 0.2, y: 0, squash: 0.12 },
    { at: 0.22, eye: 'closed' },
    { at: 0.5, y: -55, squash: -0.06 },
    { at: 0.8, y: 0, squash: 0.08 },
    { at: 0.85, eye: 'open' },
    { at: 1, y: 0, squash: 0 },
  ],
} satisfies Motion;
