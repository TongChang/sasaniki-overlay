// ぴょんぴょん（小さく2回）
import type { Motion } from '../schema';

export default {
  name: 'hop-twice',
  duration: 2200,
  keys: [
    { at: 0, y: 0, squash: 0, eye: 'closed' },
    { at: 0.08, y: 0, squash: 0.09 },
    { at: 0.25, y: -36, squash: -0.04 },
    { at: 0.42, y: 0, squash: 0.09 },
    { at: 0.58, y: 0, squash: 0.09 },
    { at: 0.75, y: -36, squash: -0.04 },
    { at: 0.92, y: 0, squash: 0.09 },
    { at: 1, y: 0, squash: 0, eye: 'open' },
  ],
} satisfies Motion;
