// 全シーンがスキーマのルールを守っていて、すべてのモーションがどこかで使われているか
import { describe, expect, it } from 'vitest';
import * as motions from '../src/motions';
import { SceneSchema } from '../src/schema';
import { scenes } from '../src/scenes';

describe('scenes', () => {
  for (const [key, scene] of Object.entries(scenes)) {
    it(`${key} はスキーマどおり`, () => {
      expect(() => SceneSchema.parse(scene)).not.toThrow();
      expect(scene.name).toBe(key);
    });
  }

  it('どのシーンからも使われていないモーションがない', () => {
    const used = new Set(Object.values(scenes).flatMap((s) => s.motions.map(([m]) => m.name)));
    const unused = Object.values(motions)
      .map((m) => m.name)
      .filter((name) => !used.has(name));
    expect(unused).toEqual([]);
  });
});
