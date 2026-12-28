/**
 * 縦画面・横画面それぞれの配置（px）。
 * LIVE Studio でゲームキャプチャやテキストを合わせるときは、この数値を使う。
 */
import type { DjLayout, Layout, Orientation } from '../schema';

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

/** DJ配信。縦画面の枠はゲーム配信と同じ位置なので、キャプチャの設定を使い回せる */
export const djLayouts: Record<Orientation, DjLayout> = {
  port: {
    width: 1080,
    height: 1920,
    title: { top: 150, fontSize: 158 },
    game: { x: 40, y: 430, w: 1000, h: 563 },
    bubble: { x: 450, y: 1043, w: 590, h: 210, tail: 'left' },
    ghost: { x: 50, y: 1028, w: 340, h: 374 },
    sign: { x: 470, y: 1290, w: 550, h: 142, fontSize: 55 },
    booth: { x: 20, y: 1264, w: 410, h: 176 },
    ball: { x: 829, y: 196, w: 192, h: 192 },
  },
  land: {
    width: 1920,
    height: 1080,
    title: { top: 26, fontSize: 116 },
    game: { x: 40, y: 206, w: 1440, h: 810 },
    bubble: { x: 1520, y: 262, w: 360, h: 230, tail: 'bottom' },
    ghost: { x: 1545, y: 624, w: 310, h: 341 },
    sign: { x: 1530, y: 524, w: 340, h: 94, fontSize: 35 },
    booth: { x: 1510, y: 850, w: 380, h: 163 },
    ball: { x: 1630, y: 62, w: 140, h: 140 },
  },
};
