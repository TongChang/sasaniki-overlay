/**
 * DJ画面の拍に合わせた動きの計算。手・円盤・背景が同じ値を使うので、動きが揃う。
 */
const TAU = Math.PI * 2;

/** 拍の頭で 1、すぐ 0 に落ちる */
export const kick = (beats: number) => Math.exp(-5 * (beats % 1));

/**
 * 円盤の角度（度）。1拍ごとにグッと回って、次の拍まで少し粘る。
 * 16拍の最後の1拍は、逆向きにギュルッと巻き戻す。
 */
export function beatSpin(beats: number): number {
  const bar = beats % 16;
  const phase = beats % 1;
  const ease = 1 - (1 - phase) ** 3;
  // 15拍で 90度ずつ進み、最後の1拍で 1350度（= 270度 + 3周）戻すと、16拍でちょうど元の角度になる
  return bar < 15 ? 90 * (Math.floor(bar) + ease) : 1350 * (1 - ease);
}

/** スクラッチの振れ幅（-1〜1）。8拍ごとに、0 番と 1 番の手が交代する */
export function scratch(beats: number, hand: number): number {
  const bar = beats % 8;
  const active = bar >= 3 && bar < 5 && Math.floor(beats / 8) % 2 === hand;
  return active ? Math.sin((beats % 1) * 2 * TAU) : 0;
}
