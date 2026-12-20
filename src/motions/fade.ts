// すーっと透けて、ふわっと戻ってくる（おばけらしく）
import type { Motion } from '../schema';

export default {
  name: 'fade',
  duration: 5200,
  keys: [
    { at: 0.2, eye: 'closed' },
    { at: 0.5, opacity: 0.25, y: -24, scale: 1.04 },
    { at: 0.8, eye: 'open' },
  ],
} satisfies Motion;
