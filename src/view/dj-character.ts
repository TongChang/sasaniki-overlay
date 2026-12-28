/**
 * DJ画面のキャラ。
 * しぐさ（engine/ghost.ts の姿勢）に、拍に合わせた弾みと揺れを足して描く。
 */
import type { GhostFrame } from '../engine/ghost';
import { geckoArt, geckoHands } from './dj-art';

/** 1拍で1回弾んで、2拍で左右に1往復揺れる。4小節ごとの最後の2拍は大きめ */
function bounce(beats: number) {
  const hop = Math.abs(Math.sin(Math.PI * beats));
  const bar = beats % 16;
  const accent = bar > 14 ? 1 + 0.6 * Math.sin((Math.PI * (bar - 14)) / 2) : 1;
  return { hop: hop * accent, sway: Math.sin(Math.PI * beats) * accent, land: (1 - hop) ** 3 };
}

export class GeckoView {
  private readonly figure: SVGElement;
  private readonly head: SVGElement;
  private readonly tail: SVGElement;
  private readonly tongue: SVGElement;
  private readonly pupils: SVGElement[];
  private readonly lids: { half: SVGElement[]; full: SVGElement[] };
  private readonly hands: SVGElement[];

  constructor(
    slot: HTMLElement,
    booth: HTMLElement,
    private readonly beat: number,
  ) {
    slot.innerHTML = geckoArt;
    booth.insertAdjacentHTML('beforeend', geckoHands);
    const all = (root: HTMLElement, selector: string) => [
      ...root.querySelectorAll<SVGElement>(selector),
    ];
    this.figure = all(slot, '.ghost-figure')[0]!;
    this.head = all(slot, '.head')[0]!;
    this.tail = all(slot, '.tail')[0]!;
    this.tongue = all(slot, '.tongue')[0]!;
    this.pupils = all(slot, '.pupil');
    this.lids = { half: all(slot, '.lid-half'), full: all(slot, '.lid-full') };
    this.hands = all(booth, '.hand');
  }

  render(f: GhostFrame, now: number) {
    const beats = now / this.beat;
    const { hop, sway, land } = bounce(beats);
    const squash = f.squash + 0.04 * land;
    this.figure.style.transform =
      `translate(${f.x * 0.6}px, ${f.y * 0.3 - 12 * hop}px) rotate(${f.rotate * 0.5 + 2 * sway}deg) ` +
      `scale(${0.94 * (1 + squash * 0.6)}, ${0.94 * (1 - squash)})`;

    // 頭は体より大きく、少し遅れて揺れる
    this.head.setAttribute('transform', `rotate(${5 * Math.sin(Math.PI * (beats - 0.2))} 318 380)`);
    this.tail.setAttribute('transform', `rotate(${5 * Math.sin(Math.PI * (beats / 2))} 420 540)`);

    const shut = f.eye === 'closed' || f.eye === 'sleep';
    const look = f.eye === 'left' ? -16 : f.eye === 'right' ? 14 : 0;
    this.pupils.forEach((el) => el.setAttribute('transform', `translate(${look} 0)`));
    this.lids.half.forEach((el) => (el.style.display = shut ? 'none' : ''));
    this.lids.full.forEach((el) => (el.style.display = shut ? '' : 'none'));

    // 8拍に1回、舌をペロペロッと出す
    const lick = beats % 8;
    const out = lick > 6 && lick < 7.5 ? Math.abs(Math.sin(((lick - 6) / 1.5) * TAU)) : 0;
    this.tongue.setAttribute('transform', `translate(0 ${316 * (1 - out)}) scale(1 ${out})`);

    // 8拍ごとに、左右の手が交代でスクラッチ
    const turn = Math.floor(beats / 8) % 2;
    const scratching = beats % 8 > 3 && beats % 8 < 5;
    this.hands.forEach((el, i) => {
      const rub = scratching && i === turn ? 13 * Math.sin((beats % 1) * 2 * TAU) : 0;
      const tap = !scratching || i !== turn ? 3 * land : 0;
      el.setAttribute('transform', `translate(${rub} ${tap}) rotate(${rub * 0.6})`);
    });
  }
}

const TAU = Math.PI * 2;
