# ささにきの配信オーバーレイ

TikTok LIVE Studio / OBS のリンク（ブラウザ）ソースで読み込む配信画面。
ビルドすると、CSS・JS・画像を全部埋め込んだ 1ファイルが `dist/game/` と `dist/dj/` にできる。

公開先:

- ゲーム配信 https://tongchang.github.io/sasaniki-overlay/game/
- DJ配信 https://tongchang.github.io/sasaniki-overlay/dj/

## 使い方

| 配信   | シーン | URL                     |
| ------ | ------ | ----------------------- |
| ゲーム | メイン | `/game/`                |
| ゲーム | 開始前 | `/game/?scene=starting` |
| ゲーム | 休憩中 | `/game/?scene=brb`      |
| ゲーム | おわり | `/game/?scene=ending`   |
| DJ     | メイン | `/dj/`                  |

ソースの大きさで縦横が自動で切り替わる（縦 1080x1920 / 横 1920x1080）。

| パラメータ | 値                               | 説明                             |
| ---------- | -------------------------------- | -------------------------------- |
| `scene`    | `main` `starting` `brb` `ending` | ゲーム配信のシーン               |
| `layout`   | `port` `land`                    | 縦横を固定する                   |
| `minutes`  | 数値（0〜120）                   | 開始前のカウントダウン（分）     |
| `title`    | 文字列                           | タイトルを差し替える             |
| `msg`      | 文字列（60字まで）               | DJ画面のメッセージ欄に出す文字   |
| `bpm`      | 数値（60〜200）                  | DJ画面のノリの速さ（初期値 124） |
| `bg`       | `0`                              | メイン画面の夜空背景を消す       |
| `preview`  | `1`                              | チェック柄背景（見た目確認用）   |

ゲームキャプチャ・ふきだしの文字を合わせる位置は `src/data/layout.ts` に書いてある。

## 開発

```sh
npm install
npm run dev        # 開発サーバー（保存するとすぐ反映）
npm test           # データのルールチェック
npm run build      # dist/game/ と dist/dj/ を作る
npm run format     # 整形
```

`main` に push すると GitHub Actions がテスト → ビルド → Pages に公開する。

## どこを触ればいいか

| やりたいこと                   | 触るファイル                                                           |
| ------------------------------ | ---------------------------------------------------------------------- |
| 位置・大きさを変える           | `src/data/layout.ts`                                                   |
| 文言を変える                   | `src/data/copy.ts`                                                     |
| 色・フォントを変える           | `src/styles/theme.css`                                                 |
| しぐさの動きを変える           | `src/motions/<名前>.ts`                                                |
| しぐさを足す                   | `src/motions/` にファイルを追加して `index.ts` に1行 → 使うシーンに1行 |
| シーンごとのしぐさの頻度・間隔 | `src/scenes/<シーン>.ts`                                               |
| ふだんのふわふわ・まばたき     | `src/scenes/<シーン>.ts` の `idle`                                     |
| 目の形                         | `src/view/ghost-view.ts` の `EYE_SHAPES`                               |

データの形とルールは `src/schema.ts` にまとまっていて、`npm test` で全データをチェックする。

## 構成

```
index.html             骨組み
src/
  schema.ts            データの形とルール（Zod）
  params.ts            URL パラメータの読み取り
  main.ts              起動
  data/                配置・文言
  motions/             しぐさ（1つ1ファイル。動きだけを持つ）
  scenes/              シーン（どのしぐさをどれくらいの頻度でやるか）
  engine/              キーフレームの補間、おばけの動きの決定
  view/                描画（背景、おばけ、カウントダウン、配置）
  styles/              CSS
  assets/              おばけの体（目なし）
tests/                 データのルールチェック
```

### モーションの書き方

```ts
// src/motions/hop.ts
export default {
  name: 'hop',
  duration: 1360, // ミリ秒
  keys: [
    { at: 0, y: 0, squash: 0, eye: 'open' },
    { at: 0.5, y: -55, squash: -0.06 },
    { at: 1, y: 0, squash: 0 },
  ],
} satisfies Motion;
```

- `at` は 0〜1 の進み具合。小さい順に並べる
- 書ける値は `x` `y` `rotate` `squash` `scale` `opacity` `eye`
- 書かなかった値は前後のキーから補間される。最初と最後に書かなかった値は自然な状態から始まって自然な状態に戻る
- 目は補間されず、そのキーでパッと切り替わる
- しぐさは「ふだんのふわふわ」の上に足される
