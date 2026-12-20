// きょろきょろ（左 → 右）
import type { Motion } from '../schema';

export default {
  name: 'kyoro',
  duration: 3900,
  keys: [
    { at: 0.08, eye: 'left' },
    { at: 0.25, rotate: -5 },
    { at: 0.45, rotate: 0, eye: 'open' },
    { at: 0.52, eye: 'right' },
    { at: 0.75, rotate: 5 },
    { at: 0.88, eye: 'open' },
  ],
} satisfies Motion;
