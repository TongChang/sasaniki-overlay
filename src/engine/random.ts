/** 乱数まわりの小さな道具 */

/** [最小, 最大] の範囲からランダムに選ぶ */
export const between = ([min, max]: readonly [number, number]) => min + Math.random() * (max - min);

/** 出やすさの重みに応じて1つ選ぶ */
export function pickWeighted<T>(items: readonly (readonly [T, number])[]): T {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let r = Math.random() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r < 0) return item;
  }
  return items[items.length - 1]![0];
}
