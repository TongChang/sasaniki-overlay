/**
 * データの形とルール。
 * モーション・シーン・配置はこのスキーマに沿って書く。型はここから作る。
 * ルールのチェックは tests/ で全データに対して行う（配信画面には Zod の検証は載せない）。
 */
import { z } from 'zod';

// ---------- 目 ----------
export const EyeSchema = z.enum(['open', 'closed', 'sleep', 'left', 'right', 'up']);
export type Eye = z.infer<typeof EyeSchema>;

// ---------- モーション ----------
/**
 * キーフレーム 1つ分。
 * at は 0〜1 の進み具合。書かなかった値は「その値を書いた前後のキー」から補間される。
 * 最初と最後に書かなかった値は、自然な状態（0 や 1）から始まって、自然な状態に戻る。
 */
export const KeyframeSchema = z.object({
  at: z.number().min(0).max(1),
  /** 横の移動（px） */
  x: z.number().optional(),
  /** 縦の移動（px、マイナスで上） */
  y: z.number().optional(),
  /** 回転（度） */
  rotate: z.number().optional(),
  /** つぶれ具合（プラスで横に広がって縦に縮む） */
  squash: z.number().min(-0.5).max(0.5).optional(),
  /** 全体の大きさ（1 が等倍） */
  scale: z.number().positive().optional(),
  /** 不透明度（1 がふつう） */
  opacity: z.number().min(0).max(1).optional(),
  /** このキーから切り替わる目 */
  eye: EyeSchema.optional(),
});
export type Keyframe = z.infer<typeof KeyframeSchema>;

export const MotionSchema = z
  .object({
    name: z.string().regex(/^[a-z][a-z-]*$/),
    /** 1回の長さ（ミリ秒） */
    duration: z.number().int().positive(),
    keys: z.array(KeyframeSchema).min(1),
  })
  .refine((m) => m.keys.every((k, i) => i === 0 || k.at >= m.keys[i - 1]!.at), {
    message: 'keys は at の小さい順に並べる',
  });
export type Motion = z.infer<typeof MotionSchema>;

// ---------- シーン ----------
const RangeSchema = z
  .tuple([z.number().nonnegative(), z.number().nonnegative()])
  .refine(([min, max]) => min <= max, { message: '[最小, 最大] の順で書く' });

export const SceneNameSchema = z.enum(['main', 'starting', 'brb', 'ending', 'dj']);
export type SceneName = z.infer<typeof SceneNameSchema>;

export const SceneSchema = z.object({
  name: SceneNameSchema,
  /** ふだんの動き（しぐさをしていないとき） */
  idle: z.object({
    /** ふわふわ上下する周期（ミリ秒） */
    bobPeriod: z.number().positive(),
    /** ふわふわの高さ（px） */
    bobHeight: z.number().nonnegative(),
    /** ふわふわに合わせて傾く角度（度） */
    sway: z.number().nonnegative(),
    /** ふだんの目 */
    eye: EyeSchema,
    /** まばたき。null でしない */
    blink: z.object({ every: RangeSchema, duration: z.number().positive() }).nullable(),
    /** 頭の上に z z z を出す（目が sleep のときだけ見える） */
    zzz: z.boolean(),
  }),
  /** しぐさとしぐさの間隔（ミリ秒） */
  gap: RangeSchema,
  /** [モーション, 出やすさ] の一覧。出やすさは相対値 */
  motions: z.array(z.tuple([MotionSchema, z.number().positive()])).min(1),
  /** 上っていく光の粒の数 */
  motes: z.number().int().nonnegative(),
});
export type Scene = z.infer<typeof SceneSchema>;

// ---------- 配置 ----------
export const BoxSchema = z.object({
  x: z.number(),
  y: z.number(),
  w: z.number().positive(),
  h: z.number().positive(),
});
export type Box = z.infer<typeof BoxSchema>;

export const LayoutSchema = z.object({
  width: z.number().positive(),
  height: z.number().positive(),
  title: z.object({ top: z.number(), fontSize: z.number().positive() }),
  /** メイン画面のゲーム枠。ゲームキャプチャをここに合わせる */
  game: BoxSchema,
  /** メイン画面のふきだし。文字は LIVE Studio 側で入れる */
  bubble: BoxSchema.extend({ tail: z.enum(['left', 'bottom']) }),
  /** メイン画面のおばけ */
  ghost: BoxSchema,
});
export type Layout = z.infer<typeof LayoutSchema>;

/** DJ配信の配置。game は rekordbox の画面を合わせる枠、bubble はメッセージ欄として使う */
export const DjLayoutSchema = LayoutSchema.extend({
  /** 「コメントで雑談してね」の看板 */
  sign: BoxSchema.extend({ fontSize: z.number().positive() }),
  /** おばけの前に置くDJ卓 */
  booth: BoxSchema,
  /** ターンテーブル */
  ball: BoxSchema,
});
export type DjLayout = z.infer<typeof DjLayoutSchema>;

export const OrientationSchema = z.enum(['port', 'land']);
export type Orientation = z.infer<typeof OrientationSchema>;
