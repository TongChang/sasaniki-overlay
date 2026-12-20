// うとうと（目が閉じて沈んでいって、はっと起きる）
import type { Motion } from '../schema';

export default {
  name: 'doze',
  duration: 4400,
  keys: [
    { at: 0.25, y: 0, rotate: 0, eye: 'sleep' },
    { at: 0.75, y: 14, rotate: 5 },
    { at: 0.76, eye: 'open' },
    { at: 0.8, y: -16, rotate: 0 },
    { at: 0.88, y: 0 },
  ],
} satisfies Motion;
