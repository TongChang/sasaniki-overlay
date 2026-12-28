/**
 * 画面に出る文言。
 * 改行は \n で書く。
 */
import type { SceneName } from '../schema';

export const copy = {
  title: 'ささにきのゲーム配信',
  djLead: 'DJやってる',
  djTitle: 'ささにきです',
  djSign: '「きたよ」って\nコメントしてね',
  gameLabel: 'ゲーム画面はこちら',
  /** カウントダウンが 0 になったときの表示 */
  countdownDone: 'もうすぐ！',
  scenes: {
    main: null,
    dj: null,
    starting: { heading: 'もうすぐ\nはじまるよ', message: null },
    brb: { heading: 'ちょっと\nひと休み', message: 'あったかいのでも飲んで\n待っててね' },
    ending: { heading: 'おやすみ\nなさい', message: '今日もいっしょにいてくれて\nありがとう' },
  },
} as const satisfies {
  title: string;
  djLead: string;
  djTitle: string;
  djSign: string;
  gameLabel: string;
  countdownDone: string;
  scenes: Record<SceneName, { heading: string; message: string | null } | null>;
};
