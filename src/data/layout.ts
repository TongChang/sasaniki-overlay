/**
 * 縦画面・横画面それぞれの配置（px）。
 * LIVE Studio でゲームキャプチャやテキストを合わせるときは、この数値を使う。
 */
import type { Layout, Orientation } from '../schema';

export const layouts: Record<Orientation, Layout> = {
  // 縦画面 1080 x 1920（TikTok の縦配信）
  port: {
    width: 1080,
    height: 1920,
    title: { top: 232, fontSize: 92 },
    game: { x: 40, y: 430, w: 1000, h: 563 },
    bubble: { x: 360, y: 1063, w: 680, h: 220, tail: 'left' },
    ghost: { x: 30, y: 1033, w: 320, h: 340 },
  },

  // 横画面 1920 x 1080
  land: {
    width: 1920,
    height: 1080,
    title: { top: 16, fontSize: 76 },
    game: { x: 40, y: 178, w: 1440, h: 810 },
    bubble: { x: 1520, y: 200, w: 360, h: 330, tail: 'bottom' },
    ghost: { x: 1535, y: 590, w: 345, h: 370 },
  },
};
