// 全モーションがスキーマのルールを守っているか
import { describe, expect, it } from 'vitest';
import * as motions from '../src/motions';
import { MotionSchema } from '../src/schema';

describe('motions', () => {
  for (const [exportName, motion] of Object.entries(motions)) {
    it(`${exportName} はスキーマどおり`, () => {
      expect(() => MotionSchema.parse(motion)).not.toThrow();
    });
  }

  it('name が重複していない', () => {
    const names = Object.values(motions).map((m) => m.name);
    expect(new Set(names).size).toBe(names.length);
  });
});
