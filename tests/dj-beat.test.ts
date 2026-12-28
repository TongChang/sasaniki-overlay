// 円盤とスクラッチの動きが、つなぎ目で飛ばないか
import { describe, expect, it } from 'vitest';
import { beatSpin, scratch } from '../src/engine/dj-beat';

const E = 1e-6;

describe('beatSpin', () => {
  it('拍の変わり目で角度が飛ばない', () => {
    for (let b = 1; b <= 32; b++) expect(beatSpin(b - E)).toBeCloseTo(beatSpin(b), 2);
  });
});

describe('scratch', () => {
  it('同時に動く手は1つだけで、始まりと終わりは 0', () => {
    for (let b = 0; b < 32; b += 0.05) expect(scratch(b, 0) * scratch(b, 1)).toBeCloseTo(0);
    for (const b of [3, 5 - E, 11, 13 - E]) {
      expect(scratch(b, 0)).toBeCloseTo(0, 3);
      expect(scratch(b, 1)).toBeCloseTo(0, 3);
    }
  });
});
