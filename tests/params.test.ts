// URL パラメータが変な値でも壊れないか
import { describe, expect, it } from 'vitest';
import { readParams } from '../src/params';

describe('readParams', () => {
  it('何もなければデフォルト', () => {
    expect(readParams('')).toEqual({
      scene: 'main',
      minutes: 5,

      bpm: 124,
      bg: '1',
      preview: '0',
    });
  });

  it('正しい値はそのまま読む', () => {
    const p = readParams('?scene=brb&layout=land&minutes=3');
    expect(p.scene).toBe('brb');
    expect(p.layout).toBe('land');
    expect(p.minutes).toBe(3);
  });

  it('おかしな値はデフォルトに戻す', () => {
    const p = readParams('?scene=nope&layout=diagonal&minutes=abc');
    expect(p.scene).toBe('main');
    expect(p.layout).toBeUndefined();
    expect(p.minutes).toBe(5);
  });
});
