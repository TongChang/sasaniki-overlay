/**
 * 画面全体の大きさと配置。
 * data/layout.ts の数値を CSS 変数にして、ソースの大きさに合わせて拡大縮小する。
 */
import { chamfer } from './dj-circuit';
import type { Box, DjLayout, Layout, Orientation } from '../schema';

export function detectOrientation(forced: Orientation | undefined): Orientation {
  return forced ?? (innerWidth > innerHeight ? 'land' : 'port');
}

/** 角丸の四角 */
function rounded({ x, y, w, h }: Box, r = 28): string {
  return (
    `M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}` +
    `V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}` +
    `H${x + r}A${r} ${r} 0 0 1 ${x} ${y + h - r}` +
    `V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  );
}

/** 背景から、画面を映す枠の形をくり抜く SVG を作る */
function cutoutMask({ width, height }: Layout, hole: string): string {
  const svg =
    `<svg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'>` +
    `<path fill-rule='evenodd' d='M0 0H${width}V${height}H0Z ${hole}'/></svg>`;
  return `url("data:image/svg+xml,${encodeURIComponent(svg)}")`;
}

export function applyLayout(layout: Layout | DjLayout, orientation: Orientation) {
  const root = document.body;
  root.dataset.orientation = orientation;

  const vars: Record<string, number> = {
    'stage-w': layout.width,
    'stage-h': layout.height,
    'title-top': layout.title.top,
    'title-size': layout.title.fontSize,
  };
  const boxes: Record<string, Box> = {
    game: layout.game,
    bubble: layout.bubble,
    ghost: layout.ghost,
    ...('sign' in layout && { sign: layout.sign, booth: layout.booth, ball: layout.ball }),
  };
  if ('sign' in layout) vars['sign-size'] = layout.sign.fontSize;
  for (const [name, box] of Object.entries(boxes)) {
    vars[`${name}-x`] = box.x;
    vars[`${name}-y`] = box.y;
    vars[`${name}-w`] = box.w;
    vars[`${name}-h`] = box.h;
  }
  for (const [k, v] of Object.entries(vars)) root.style.setProperty(`--${k}`, `${v}px`);
  root.dataset.tail = layout.bubble.tail;
  root.style.setProperty(
    '--cutout',
    cutoutMask(layout, 'sign' in layout ? chamfer(layout.game, 40, 24) : rounded(layout.game)),
  );

  const scale = Math.min(innerWidth / layout.width, innerHeight / layout.height);
  root.style.transform = `scale(${scale})`;
}
