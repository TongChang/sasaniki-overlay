// キーフレームの補間の決まりごと
import { describe, expect, it } from 'vitest';
import { NEUTRAL, poseAt } from '../src/engine/keyframes';
import type { Motion } from '../src/schema';

const motion: Motion = {
  name: 'test',
  duration: 1000,
  keys: [
    { at: 0.2, eye: 'left' },
    { at: 0.5, y: -50 },
    { at: 0.8, eye: 'open' },
  ],
};

describe('poseAt', () => {
  it('書かなかった値は自然な状態から始まって自然な状態に戻る', () => {
    expect(poseAt(motion, 0).pose).toEqual(NEUTRAL);
    expect(poseAt(motion, 1).pose.y).toBe(0);
  });

  it('キーの位置ではその値になる', () => {
    expect(poseAt(motion, 0.5).pose.y).toBe(-50);
  });

  it('キーの間は補間される', () => {
    const y = poseAt(motion, 0.25).pose.y;
    expect(y).toBeLessThan(0);
    expect(y).toBeGreaterThan(-50);
  });

  it('目は最後に通過したキーの目になる', () => {
    expect(poseAt(motion, 0.1).eye).toBeUndefined();
    expect(poseAt(motion, 0.3).eye).toBe('left');
    expect(poseAt(motion, 0.9).eye).toBe('open');
  });
});
