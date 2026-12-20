/**
 * キーフレームの補間。
 * モーションと進み具合（0〜1）から、その瞬間の姿勢を計算する。
 */
import type { Eye, Keyframe, Motion } from '../schema';

export type Pose = {
  x: number;
  y: number;
  rotate: number;
  squash: number;
  scale: number;
  opacity: number;
};

type NumericKey = keyof Pose;

/** 何も書かれていないときの値 */
export const NEUTRAL: Pose = { x: 0, y: 0, rotate: 0, squash: 0, scale: 1, opacity: 1 };

const NUMERIC_KEYS = Object.keys(NEUTRAL) as NumericKey[];

/** キーとキーの間はゆっくり動き出して、ゆっくり止まる */
const easeInOut = (t: number) => (t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2);

/** ひとつの値について、キーの間を補間する */
function interpolate(keys: Keyframe[], prop: NumericKey, p: number): number {
  const points = keys
    .filter((k) => k[prop] !== undefined)
    .map((k) => ({ at: k.at, value: k[prop] as number }));
  // 最初と最後に書かれていなければ、自然な状態から始まって自然な状態に戻る
  if (points.length === 0 || points[0]!.at > 0) points.unshift({ at: 0, value: NEUTRAL[prop] });
  if (points[points.length - 1]!.at < 1) points.push({ at: 1, value: NEUTRAL[prop] });

  for (let i = 1; i < points.length; i++) {
    const a = points[i - 1]!;
    const b = points[i]!;
    if (p <= b.at) {
      const span = b.at - a.at;
      const t = span === 0 ? 1 : (p - a.at) / span;
      return a.value + (b.value - a.value) * easeInOut(t);
    }
  }
  return points[points.length - 1]!.value;
}

/** 目は補間せず、最後に通過したキーの目にパッと切り替わる */
function eyeAt(keys: Keyframe[], p: number): Eye | undefined {
  let eye: Eye | undefined;
  for (const k of keys) {
    if (k.at > p) break;
    if (k.eye) eye = k.eye;
  }
  return eye;
}

export function poseAt(motion: Motion, p: number): { pose: Pose; eye: Eye | undefined } {
  const pose = { ...NEUTRAL };
  for (const prop of NUMERIC_KEYS) pose[prop] = interpolate(motion.keys, prop, p);
  return { pose, eye: eyeAt(motion.keys, p) };
}
