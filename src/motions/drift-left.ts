// ふわーっと左へお散歩して戻る（大きめ。広い場所用）
import type { Motion } from '../schema';

export default {
  name: 'drift-left',
  duration: 7100,
  keys: [
    { at: 0.2, eye: 'left' },
    { at: 0.5, x: -80, rotate: -6 },
    { at: 0.8, eye: 'open' },
  ],
} satisfies Motion;
