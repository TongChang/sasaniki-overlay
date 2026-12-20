// ちらっと上を見る（ちょっと伸びあがる）
import type { Motion } from '../schema';

export default {
  name: 'look-up',
  duration: 2900,
  keys: [
    { at: 0.08, eye: 'up' },
    { at: 0.5, y: -6, squash: -0.03 },
    { at: 0.9, eye: 'open' },
  ],
} satisfies Motion;
