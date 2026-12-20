// ちらっと右を見る
import type { Motion } from '../schema';

export default {
  name: 'look-right',
  duration: 2900,
  keys: [
    { at: 0.08, eye: 'right' },
    { at: 0.5, rotate: 4 },
    { at: 0.9, eye: 'open' },
  ],
} satisfies Motion;
