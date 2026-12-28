/**
 * URL パラメータの読み取り。
 * 外から来る値なので実行時にチェックして、おかしな値はデフォルトに戻す（配信中に画面が壊れないように）。
 */
import * as z from 'zod/mini';

const Params = z.object({
  /** ゲーム配信のどのシーンを出すか */
  scene: z.catch(z.enum(['main', 'starting', 'brb', 'ending']), 'main'),
  /** 縦横を固定する。なければソースの縦横比で自動 */
  layout: z.catch(z.optional(z.enum(['port', 'land'])), undefined),
  /** 開始前のカウントダウン（分） */
  minutes: z.catch(z.coerce.number().check(z.minimum(0), z.maximum(120)), 5),
  /** タイトルを差し替える */
  title: z.catch(z.optional(z.string().check(z.maxLength(40))), undefined),
  /** DJ画面のメッセージ欄に出す文字。なければ空欄（LIVE Studio 側で入れる） */
  msg: z.catch(z.optional(z.string().check(z.maxLength(60))), undefined),
  /** DJ画面のノリの速さ */
  bpm: z.catch(z.coerce.number().check(z.minimum(60), z.maximum(200)), 124),
  /** 0 でメイン画面の夜空背景を消す */
  bg: z.catch(z.enum(['0', '1']), '1'),
  /** 1 でチェック柄背景（見た目確認用） */
  preview: z.catch(z.enum(['0', '1']), '0'),
});

export type Params = z.infer<typeof Params>;

export function readParams(search: string): Params {
  return Params.parse(Object.fromEntries(new URLSearchParams(search)));
}

/** URL のパスで配信の種類を分ける。/dj/ は DJ配信、/game/ はゲーム配信 */
export function readPage(pathname: string): 'game' | 'dj' {
  return /\/dj(\/|$)/.test(pathname) ? 'dj' : 'game';
}
