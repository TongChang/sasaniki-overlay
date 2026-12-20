// 少しだけ右へ寄って戻る（小さめ。メイン画面用）
import type { Motion } from '../schema';

export default {
  name: 'nudge-right',
  duration: 7100,
  keys: [
    { at: 0.2, eye: 'right' },
    { at: 0.5, x: 28, rotate: 6 },
    { at: 0.8, eye: 'open' },
  ],
} satisfies Motion;
