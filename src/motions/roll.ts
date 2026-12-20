// 寝返りみたいにゆっくりかたむく（休憩中用）
import type { Motion } from '../schema';

export default {
  name: 'roll',
  duration: 5100,
  keys: [{ at: 0.5, rotate: 14, x: 10 }],
} satisfies Motion;
