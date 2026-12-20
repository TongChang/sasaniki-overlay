// うれしくてゆらゆら（だんだん小さく）
import type { Motion } from '../schema';

export default {
  name: 'happy',
  duration: 2550,
  keys: [
    { at: 0, eye: 'closed' },
    { at: 0.08, rotate: 9 },
    { at: 0.25, rotate: -8 },
    { at: 0.42, rotate: 7 },
    { at: 0.5, y: -10 },
    { at: 0.58, rotate: -6 },
    { at: 0.75, rotate: 5 },
    { at: 0.92, rotate: -3 },
    { at: 0.95, eye: 'open' },
  ],
} satisfies Motion;
