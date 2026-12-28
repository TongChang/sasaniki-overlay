/**
 * DJ画面の卓・音符・看板・メッセージと、たまに出るちびヤモリ。背景は dj-circuit.ts。
 * 音には反応しない。URL の bpm に合わせて動く。
 */
import { beatSpin, scratch } from '../engine/dj-beat';
import { boothArt, crawlerArt, signIcon } from './dj-art';

const TAU = Math.PI * 2;
const $ = (id: string) => document.getElementById(id)!;

const add = (parent: HTMLElement, tag: string, className = '') => {
  const el = document.createElement(tag);
  el.className = className;
  parent.append(el);
  return el;
};

/** ちびヤモリが横切るのにかかる時間 */
const CRAWL_MS = 8000;

/** 音符の横位置（ヤモリの顔にかぶらないように左右に散らす） */
const NOTE_X = [-150, 158, -178];

/** 単語の途中で改行されないように、区切ってよい所だけに <wbr> を入れる */
function setPhrases(el: HTMLElement, text: string) {
  const phrases: string[] = [];
  for (const { segment, isWordLike } of new Intl.Segmenter('ja', { granularity: 'word' }).segment(
    text,
  )) {
    // 記号と短いひらがな（助詞など）は前の単語にくっつける
    if (phrases.length && (!isWordLike || /^[ぁ-ん]{1,2}$/.test(segment)))
      phrases[phrases.length - 1] += segment;
    else phrases.push(segment);
  }
  el.replaceChildren(...phrases.flatMap((p) => [document.createElement('wbr'), p]));
}

function fitText(el: HTMLElement) {
  el.style.height = 'auto';
  for (let size = 64; size >= 24; size -= 2) {
    el.style.fontSize = `${size}px`;
    if (el.offsetHeight <= el.parentElement!.clientHeight) break;
  }
  el.style.height = '';
}

export class DjStage {
  private readonly notes: HTMLElement[] = [];
  private readonly platters: SVGElement[];
  private readonly pads: SVGElement[];
  private readonly fader: SVGElement;
  private readonly crawler = $('crawler');
  /** ちびヤモリが次に出る時刻と向き */
  private crawlAt = 8000;
  private crawlDir = 1;

  constructor(
    signText: string,
    message: string,
    private readonly beat: number,
  ) {
    $('booth').innerHTML = boothArt;
    this.platters = [...$('booth').querySelectorAll<SVGElement>('.platter')];
    this.pads = [...$('booth').querySelectorAll<SVGElement>('.pad')];
    this.fader = $('booth').querySelector<SVGElement>('.fader')!;

    for (const note of ['♪', '♫', '♪']) {
      const el = add($('notes'), 'span');
      el.textContent = note;
      this.notes.push(el);
    }

    this.crawler.innerHTML = crawlerArt;

    $('sign').innerHTML = signIcon;
    add($('sign'), 'span').textContent = signText;

    // 枠に収まるまで文字を小さくする（フォントが読み込まれたらもう一度）
    const text = $('dj-message');
    setPhrases(text, message);
    fitText(text);
    void document.fonts.ready.then(() => fitText(text));
    addEventListener('resize', () => fitText(text));
  }

  /** 2〜4分に1回、レコボの枠の上をちょろちょろ走って、途中で立ち止まる */
  private crawl(now: number) {
    const p = (now - this.crawlAt) / CRAWL_MS;
    if (p > 1) {
      this.crawlAt = now + 120_000 + Math.random() * 120_000;
      this.crawlDir *= -1;
    }
    const visible = p > 0 && p <= 1;
    this.crawler.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) return;

    // 走る → 止まる → 走る → 止まる → 走る
    const stops = [
      [0, 0],
      [0.22, 0.34],
      [0.42, 0.34],
      [0.6, 0.62],
      [0.72, 0.62],
      [1, 1],
    ] as const;
    const i = Math.max(
      1,
      stops.findIndex(([t]) => p <= t),
    );
    const [t0, x0] = stops[i - 1]!;
    const [t1, x1] = stops[i]!;
    const progress = x0 + ((x1 - x0) * (p - t0)) / (t1 - t0);
    const moving = x0 !== x1;
    const width = document.body.offsetWidth + 320;
    const x = (this.crawlDir > 0 ? progress : 1 - progress) * width - 235;
    this.crawler.style.transform = `translateX(${x}px) scaleX(${this.crawlDir})`;

    // 走っている間だけ、光の線を引く
    this.crawler.querySelector<SVGElement>('.trail')!.style.visibility = moving
      ? 'visible'
      : 'hidden';

    const step = moving ? Math.sin(now / 38) : 0;
    this.crawler
      .querySelectorAll('.leg')
      .forEach((leg, n) => leg.setAttribute('transform', `rotate(${(n % 2 ? -22 : 22) * step})`));
    const wag = moving ? 10 * Math.sin(now / 60) : 6 * Math.sin(now / 420);
    this.crawler.querySelector('.crawler-tail')!.setAttribute('transform', `rotate(${wag} 92 40)`);
  }

  render(now: number) {
    this.crawl(now);
    const beats = now / this.beat;
    // 拍ごとにグッと回って、スクラッチ中は手と一緒に前後する
    this.platters.forEach((el, i) => {
      const angle = beatSpin(beats) + 75 * scratch(beats, i);
      el.setAttribute('transform', `rotate(${angle.toFixed(1)})`);
    });
    this.pads.forEach((el, i) => {
      el.style.opacity = Math.floor(beats * 2) % 8 === i ? '1' : '0.4';
    });
    this.fader.style.transform = `translateX(${9 * Math.sin(beats * (TAU / 16))}px)`;

    this.notes.forEach((el, i) => {
      const p = (beats / 9 + i / 3) % 1;
      const dx = NOTE_X[i]! + 12 * Math.sin(p * TAU + i);
      el.style.transform = `translate(${dx}px, ${-150 * p}px) rotate(${12 * Math.sin(p * TAU)}deg)`;
      el.style.opacity = String(Math.sin(Math.PI * p));
    });
  }
}
