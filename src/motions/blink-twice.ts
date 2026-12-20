// まばたきを2回
import type { Motion } from '../schema';

export default {
  name: 'blink-twice',
  duration: 820,
  keys: [
    { at: 0, eye: 'closed' },
    { at: 0.3, eye: 'open' },
    { at: 0.55, eye: 'closed' },
    { at: 0.85, eye: 'open' },
  ],
} satisfies Motion;
