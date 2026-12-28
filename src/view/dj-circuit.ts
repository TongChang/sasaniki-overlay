/**
 * DJ画面の背景：青緑のネオンライン、ターンテーブル、床のグリッド。
 * 枠・メッセージ欄・看板の形も、data/layout.ts の数値からここで描く。
 */
import { beatSpin, kick, scratch } from '../engine/dj-beat';
import { between, pickWeighted } from '../engine/random';
import type { Box, DjLayout, Orientation } from '../schema';

const LINE = '#1fffe0';
const SUB = '#12807c';
const PULSE = '#ffffff';

/** 角を落とした四角。a は左上と右下、b は右上と左下の落とし幅 */
export function chamfer({ x, y, w, h }: Box, a: number, b = a): string {
  return (
    `M${x + a} ${y}H${x + w - b}L${x + w} ${y + b}V${y + h - a}L${x + w - a} ${y + h}` +
    `H${x + b}L${x} ${y + h - b}V${y + a}Z`
  );
}

const grow = ({ x, y, w, h }: Box, d: number): Box => ({
  x: x - d,
  y: y - d,
  w: w + d * 2,
  h: h + d * 2,
});

/** ネオンの線：くっきりした芯と、ぼかさない薄い縁 */
const neon = (d: string, width = 4) =>
  `<path d="${d}" stroke="${LINE}" stroke-opacity=".2" stroke-width="${width + 12}"/>` +
  `<path d="${d}" stroke="${LINE}" stroke-width="${width}"/>`;

/** 線の上を走る光。動きは Runner が決める。pace は長い線ほど大きくして、速くなりすぎないようにする */
const pulse = (d: string, pace: number, width = 7) =>
  `<path class="pulse" d="${d}" pathLength="1000" stroke="${PULSE}" stroke-width="${width}" data-pace="${pace}"/>`;

type Run = { beats: number; size: number; ease: number; rest: [number, number] };

/** 光の走り方。[種類, 出やすさ]。beats は走り抜ける拍数、size は光の長さ（線全体が 1000） */
const RUNS: [Run, number][] = [
  // 一瞬で駆け抜ける
  [{ beats: 0.5, size: 260, ease: 1.7, rest: [0, 1.5] }, 4],
  [{ beats: 1, size: 160, ease: 1.4, rest: [0, 1] }, 3],
  // ふつう
  [{ beats: 2.5, size: 90, ease: 1, rest: [0, 1] }, 2],
  // じわじわ進む
  [{ beats: 7, size: 36, ease: 1, rest: [0, 0.5] }, 2],
];

/** 1本の線の上を、毎回ちがう速さ・長さ・向きで光を走らせる */
class Runner {
  private startAt = 0;
  private run: Run = RUNS[0]![0];
  private reverse = false;
  private readonly pace: number;

  constructor(private readonly el: SVGElement) {
    this.pace = Number(el.dataset.pace);
    this.next(0);
  }

  private next(beats: number) {
    this.run = pickWeighted(RUNS);
    this.reverse = Math.random() < 0.35;
    // 拍の頭か裏で走り出す
    this.startAt = Math.ceil((beats + between(this.run.rest)) * 2) / 2;
    this.el.style.strokeDasharray = `${this.run.size} 3000`;
  }

  render(beats: number) {
    const p = (beats - this.startAt) / (this.run.beats * this.pace);
    if (p >= 1) this.next(beats);
    const visible = p > 0 && p < 1;
    this.el.style.visibility = visible ? 'visible' : 'hidden';
    if (!visible) return;
    const { size, ease } = this.run;
    const head = p ** ease;
    const from = (this.reverse ? 1 - head : head) * (1000 + size) - size;
    this.el.style.strokeDashoffset = String(-from);
  }
}

type Traces = { main: string[]; sub: string[]; nodes: [number, number][] };

/** 飾りの回路。タイトルの文字にかからない所だけを通す */
const TRACES: Record<Orientation, Traces> = {
  port: {
    main: ['M0 116H634L734 216H812L832 236', 'M1080 120H1000L925 195'],
    sub: [
      'M0 104H640L712 176H760',
      'M0 128H628L654 154',
      'M1080 96H1004L960 140',
      'M12 430V1010L30 1028V1230',
      'M1068 430V1180L1056 1192V1440',
      'M0 1020H60',
    ],
    nodes: [
      [654, 154],
      [760, 176],
      [960, 140],
    ],
  },
  land: {
    main: ['M1060 110H1560L1582 132H1628', 'M1920 34H1808L1752 82'],
    sub: ['M1140 132H1500L1520 152', 'M1920 14H1800L1764 48', 'M1904 262V620L1894 630V1013'],
    nodes: [
      [1060, 110],
      [1140, 132],
      [1764, 48],
    ],
  },
};

const GRID_ROWS = 9;
/** 円盤のまわりのメーターの本数 */
const BARS = 28;

export class Circuit {
  private runners: Runner[] = [];
  private disc: Record<'disc' | 'ticks' | 'core' | 'bars', SVGElement> | null = null;
  private rows: SVGElement[] = [];
  private floor = { top: 0, height: 0 };

  constructor(private readonly svg: HTMLElement) {}

  draw(layout: DjLayout, orientation: Orientation) {
    const { width: W, height: H, game, bubble, sign, booth, ball } = layout;
    const { main, sub, nodes } = TRACES[orientation];
    const horizon = booth.y + booth.h;
    this.floor = { top: horizon, height: H - horizon };

    const wall: string[] = [];
    for (let x = 0; x <= W; x += 90) wall.push(`M${x} 0V${horizon}`);
    for (let y = 0; y <= horizon; y += 90) wall.push(`M0 ${y}H${W}`);
    const fan: string[] = [];
    for (let i = -12; i <= 12; i++) {
      fan.push(`M${W / 2 + i * W * 0.065} ${horizon}L${W / 2 + i * W * 0.287} ${H}`);
    }

    const frame = chamfer(grow(game, 18), 46, 30);
    const right = bubble.x + bubble.w;
    const bottom = bubble.y + bubble.h;
    const message =
      bubble.tail === 'left'
        ? `M${bubble.x + 34} ${bubble.y}H${right}V${bottom - 34}L${right - 34} ${bottom}H${bubble.x}` +
          `V${bubble.y + 87}L${bubble.x - 26} ${bubble.y + 61}L${bubble.x} ${bubble.y + 35}V${bubble.y + 34}Z`
        : chamfer(bubble, 26, 0);
    // 枠 → メッセージ欄 → 看板をつなぐ線
    const links = [
      `M${sign.x + sign.w * 0.25} ${bottom}V${sign.y}`,
      `M${sign.x + sign.w * 0.75} ${bottom}V${sign.y}`,
      orientation === 'port'
        ? `M${bubble.x + bubble.w / 2} ${game.y + game.h + 18}V${bubble.y}`
        : `M${ball.x + ball.w / 2} ${ball.y + ball.h}V${bubble.y}`,
    ];

    const cx = ball.x + ball.w / 2;
    const cy = ball.y + ball.h / 2;
    const s = ball.w / 192;

    this.svg.innerHTML = `<svg viewBox="0 0 ${W} ${H}" fill="none">
      <path stroke="#0a1c1f" stroke-width="2" d="${wall.join('')}"/>
      <rect y="${horizon}" width="${W}" height="${H - horizon}" fill="#030708"/>
      <g stroke="#0d4f4e" stroke-width="3"><path d="${fan.join('')}"/>
        ${'<path class="row"/>'.repeat(GRID_ROWS)}</g>
      ${neon(`M0 ${horizon}H${W}`, 6)}
      <path stroke="${SUB}" stroke-width="4" d="${sub.join('')}"/>
      ${main.map((d) => neon(d)).join('')}${links.map((d) => neon(d)).join('')}
      ${main.map((d) => pulse(d, 1) + pulse(d, 1)).join('')}
      ${[...sub, ...links].map((d) => pulse(d, 0.8, 4)).join('')}
      ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#04090b" stroke="${LINE}" stroke-width="4"/>`).join('')}
      <g transform="translate(${cx} ${cy}) scale(${s})"><circle r="100" fill="#071214"/>
        <circle r="96" stroke="${LINE}" stroke-opacity=".2" stroke-width="18"/><circle r="96" stroke="${LINE}" stroke-width="6"/>
        <path class="bars" stroke="${LINE}" stroke-width="6"/>
        <circle class="ticks" r="87" stroke="${SUB}" stroke-width="6" stroke-dasharray="4 9.665"/>
        <circle class="core" r="12" fill="${LINE}"/>
        <g class="disc"><circle r="40" stroke="${LINE}" stroke-width="12" stroke-dasharray="86 39.66"/></g></g>
      <path fill="#071214" d="${frame}"/>${neon(frame, 6)}
      ${pulse(frame, 2.2).repeat(3)}
      <path fill="#071214" d="${message}"/>${neon(message, 5)}
      <path fill="${LINE}" d="${chamfer(sign, sign.h * 0.21, 0)}"/>
    </svg>`;

    this.runners = [...this.svg.querySelectorAll<SVGElement>('.pulse')].map((el) => new Runner(el));
    this.rows = [...this.svg.querySelectorAll<SVGElement>('.row')];
    const part = (name: string) => this.svg.querySelector<SVGElement>(`.${name}`)!;
    this.disc = {
      disc: part('disc'),
      ticks: part('ticks'),
      core: part('core'),
      bars: part('bars'),
    };
    this.width = W;
  }

  private width = 0;

  render(beats: number) {
    for (const runner of this.runners) runner.render(beats);
    if (this.disc) this.renderDisc(beats, this.disc);

    // 床の横線が、奥から手前に流れてくる
    const flow = (beats / 2) % 1;
    this.rows.forEach((el, i) => {
      const y = this.floor.top + this.floor.height * ((i + flow) / GRID_ROWS) ** 1.9;
      el.setAttribute('d', `M0 ${y.toFixed(1)}H${this.width}`);
    });
  }

  /** 円盤：拍ごとにグッと回り、スクラッチで前後し、まわりのメーターが跳ねる */
  private renderDisc(beats: number, { disc, ticks, core, bars }: NonNullable<Circuit['disc']>) {
    const rub = scratch(beats, 0) + scratch(beats, 1);
    const angle = beatSpin(beats) + 80 * rub;
    disc.setAttribute('transform', `rotate(${angle.toFixed(1)})`);
    ticks.setAttribute('transform', `rotate(${(-angle * 0.4).toFixed(1)})`);
    const hit = kick(beats);
    core.setAttribute('r', (11 + 11 * hit).toFixed(1));

    let d = '';
    for (let i = 0; i < BARS; i++) {
      const a = (i / BARS) * Math.PI * 2 - Math.PI / 2;
      const wave = Math.abs(Math.sin(i * 1.7 + beats * 1.3) * Math.sin(i * 0.9 - beats * 2.1));
      const r = 57 + 20 * Math.min(1, 0.65 * wave + 0.5 * hit * (i % 3 === 0 ? 1 : 0.5));
      const [x, y] = [Math.cos(a), Math.sin(a)];
      d += `M${(x * 53).toFixed(1)} ${(y * 53).toFixed(1)}L${(x * r).toFixed(1)} ${(y * r).toFixed(1)}`;
    }
    bars.setAttribute('d', d);
  }
}
