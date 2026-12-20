// 配置が画面からはみ出していないか、パーツ同士が重なっていないか
import { describe, expect, it } from 'vitest';
import { layouts } from '../src/data/layout';
import { LayoutSchema, type Box } from '../src/schema';

const inside = (b: Box, w: number, h: number) =>
  b.x >= 0 && b.y >= 0 && b.x + b.w <= w && b.y + b.h <= h;
const overlaps = (a: Box, b: Box) =>
  a.x < b.x + b.w && b.x < a.x + a.w && a.y < b.y + b.h && b.y < a.y + a.h;

describe('layouts', () => {
  for (const [name, layout] of Object.entries(layouts)) {
    describe(name, () => {
      it('スキーマどおり', () => {
        expect(() => LayoutSchema.parse(layout)).not.toThrow();
      });

      it('ゲーム枠・ふきだし・おばけが画面の中に収まっている', () => {
        for (const part of ['game', 'bubble', 'ghost'] as const) {
          expect(inside(layout[part], layout.width, layout.height), part).toBe(true);
        }
      });

      it('ゲーム枠・ふきだし・おばけが重なっていない', () => {
        expect(overlaps(layout.game, layout.bubble)).toBe(false);
        expect(overlaps(layout.game, layout.ghost)).toBe(false);
        expect(overlaps(layout.bubble, layout.ghost)).toBe(false);
      });

      it('ゲーム枠は 16:9', () => {
        expect(layout.game.w / layout.game.h).toBeCloseTo(16 / 9, 1);
      });
    });
  }
});
