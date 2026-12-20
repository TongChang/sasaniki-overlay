// 寝てたのにちょっと起きて、きょろきょろして、また寝る（休憩中用）
import type { Motion } from '../schema';

export default {
  name: 'wake',
  duration: 7100,
  keys: [
    { at: 0, eye: 'sleep' },
    { at: 0.08, y: 0, eye: 'open' },
    { at: 0.16, rotate: -4, eye: 'left' },
    { at: 0.4, rotate: -4, eye: 'open' },
    { at: 0.44, y: -12, rotate: 4, eye: 'right' },
    { at: 0.68, rotate: 4, eye: 'open' },
    { at: 0.8, y: 0, rotate: 0, eye: 'sleep' },
  ],
} satisfies Motion;
