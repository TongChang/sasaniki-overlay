/**
 * DJ画面の飾り：電球、ミラーボール、光の粒、家並みのレベルメーター、卓、音符、看板。
 * 音には反応しない。URL の bpm に合わせて動く。
 */
import { ballArt, boothArt, crawlerArt, signIcon } from './dj-art';

const TAU = Math.PI * 2;
const $ = (id: string) => document.getElementById(id)!;

const add = (parent: HTMLElement, tag: string, className = '') => {
  const el = document.createElement(tag);
  el.className = className;
  parent.append(el);
  return el;
};

/** 家並み：左端・幅・窓の段数（窓の明かりがメーターになる） */
const HOUSES = [
  { x: 24, w: 96, floors: 3 },
  { x: 134, w: 112, floors: 4 },
  { x: 262, w: 92, floors: 3 },
  { x: 370, w: 118, floors: 4 },
  { x: 504, w: 94, floors: 3 },
  { x: 614, w: 112, floors: 4 },
  { x: 742, w: 92, floors: 5 },
  { x: 850, w: 100, floors: 3 },
  { x: 966, w: 94, floors: 4 },
] as const;

const SPOTS = [
  ['#ffcf8a', 70],
  ['#7fd6a4', 54],
  ['#ff9d7d', 60],
  ['#ffe9c4', 40],
  ['#9db8e8', 56],
  ['#ffcf8a', 46],
  ['#7fd6a4', 66],
  ['#ff9d7d', 42],
  ['#ffe9c4', 58],
  ['#9db8e8', 44],
] as const;

const BULBS = 13;

/** ちびヤモリが横切るのにかかる時間 */
const CRAWL_MS = 8000;

/** 音符の横位置（おばけの顔にかぶらないように左右に散らす） */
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
  for (let size = 60; size >= 24; size -= 2) {
    el.style.fontSize = `${size}px`;
    if (el.offsetHeight <= el.parentElement!.clientHeight) break;
  }
  el.style.height = '';
}

export class DjStage {
  private readonly bulbs: HTMLElement[] = [];
  private readonly spots: HTMLElement[] = [];
  private readonly houses: HTMLElement[][] = [];
  private readonly notes: HTMLElement[] = [];
  private readonly tiles: SVGElement[];
  private readonly platters: SVGElement[];
  private readonly pads: SVGElement[];
  private readonly fader: SVGElement;
  private readonly sign = $('sign');
  private readonly crawler = $('crawler');
  /** ちびヤモリが次に出る時刻と向き */
  private crawlAt = 8000;
  private crawlDir = 1;

  constructor(
    signText: string,
    message: string,
    private readonly beat: number,
  ) {
    // 電球：たるんだコードに沿って並べる
    const festoon = $('festoon');
    festoon.innerHTML =
      '<svg viewBox="0 0 100 100" preserveAspectRatio="none"><path d="M0 0Q25 100 50 40Q75 100 100 0" vector-effect="non-scaling-stroke"/></svg>';
    for (let i = 0; i < BULBS; i++) {
      const p = (i + 0.5) / BULBS;
      const half = p < 0.5;
      const t = half ? p * 2 : p * 2 - 1;
      const [a, b] = half ? [0, 40] : [40, 0];
      const y = (1 - t) ** 2 * a + 2 * (1 - t) * t * 100 + t ** 2 * b;
      const bulb = add(festoon, 'i');
      bulb.style.left = `${p * 100}%`;
      bulb.style.top = `${y}%`;
      this.bulbs.push(bulb);
    }

    // ミラーボールと、そこから散る光
    $('ball').innerHTML = ballArt();
    this.tiles = [...$('ball').querySelectorAll<SVGElement>('.tile')];
    for (const [color, size] of SPOTS) {
      const spot = add($('light-spots'), 'i');
      Object.assign(spot.style, {
        width: `${size}px`,
        height: `${size * 0.7}px`,
        background: color,
      });
      this.spots.push(spot);
    }

    // 家並み：真ん中ほど高い丘に合わせて、土台を上げ下げする
    for (const { x, w, floors } of HOUSES) {
      const house = add($('town'), 'div', 'town-house');
      const d = (x + w / 2 - 540) / 648;
      Object.assign(house.style, {
        left: `${x}px`,
        width: `${w}px`,
        height: `${floors * 34 + 44}px`,
        bottom: `${55 + 210 * Math.sqrt(1 - d * d)}px`,
      });
      const windows: HTMLElement[] = [];
      for (let f = 0; f < floors; f++) windows.unshift(add(house, 'i'));
      this.houses.push(windows);
    }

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

    this.sign.innerHTML = signIcon;
    add(this.sign, 'span').textContent = signText;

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
    const phase = beats % 1;
    const kick = Math.exp(-4 * phase);

    this.bulbs.forEach((el, i) => {
      el.style.filter = `brightness(${0.88 + 0.14 * Math.sin(beats * (TAU / 8) + i * 1.7)})`;
    });

    this.tiles.forEach((el, i) => {
      el.style.opacity = String(0.62 + 0.38 * Math.sin(now / 900 + i * 2.4));
    });

    // 光は画面の下半分と上のすき間を、ゆっくり横切る
    this.spots.forEach((el, i) => {
      const p = (now / 26000 + i * 0.381966) % 1;
      const x = 108 - 116 * p;
      const top = i % 3 === 0 ? 2 + ((i * 7) % 18) : 53 + ((i * 11) % 40);
      el.style.left = `${x}%`;
      el.style.top = `${top + 2.5 * Math.sin(p * TAU)}%`;
      el.style.opacity = String(0.3 * Math.sin(Math.PI * p));
    });

    this.houses.forEach((windows, i) => {
      const wave = 0.5 + 0.5 * Math.sin(beats * (TAU / 4) + i * 1.9);
      const level = (0.3 + 0.4 * wave + 0.35 * kick * (i % 2 ? 0.6 : 1)) * windows.length;
      windows.forEach((w, f) => {
        w.style.opacity = String(0.12 + 0.88 * Math.min(1, Math.max(0, level - f)));
      });
    });

    // 33回転のレコードと同じ速さ（1.8秒で1周）
    for (const el of this.platters)
      el.setAttribute('transform', `rotate(${((now / 1800) * 360) % 360})`);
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

    this.sign.style.transform = `rotate(${1.1 * Math.sin(beats * (TAU / 8))}deg)`;
  }
}
