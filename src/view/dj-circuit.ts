/**
 * DJ画面の背景：青緑のネオンライン、ターンテーブル、床のグリッド。
 * 枠・メッセージ欄・看板の形も、data/layout.ts の数値からここで描く。
 */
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

/** 線の上を走る光。pathLength をそろえて、dashoffset だけで動かす */
const pulse = (d: string, period: number, offset: number, size = 90) =>
  `<path class="pulse" d="${d}" pathLength="1000" stroke="${PULSE}" stroke-width="7"
    stroke-dasharray="${size} 2000" data-period="${period}" data-offset="${offset}" data-size="${size}"/>`;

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

export class Circuit {
  private pulses: SVGElement[] = [];
  private disc: SVGElement | null = null;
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
      ${main.map((d, i) => pulse(d, 4, i * 2)).join('')}
      ${nodes.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="9" fill="#04090b" stroke="${LINE}" stroke-width="4"/>`).join('')}
      <g transform="translate(${cx} ${cy}) scale(${s})"><circle r="100" fill="#071214"/>
        <circle r="96" stroke="${LINE}" stroke-opacity=".2" stroke-width="18"/><circle r="96" stroke="${LINE}" stroke-width="6"/>
        <circle r="60" stroke="${SUB}" stroke-width="4"/><circle r="12" fill="${LINE}"/>
        <g class="disc"><circle r="80" stroke="${LINE}" stroke-width="7" stroke-dasharray="4 8.56"/>
          <circle r="46" stroke="${LINE}" stroke-width="12" stroke-dasharray="100 44.5"/></g></g>
      <path fill="#071214" d="${frame}"/>${neon(frame, 6)}
      ${pulse(frame, 16, 0, 70)}${pulse(frame, 16, 8, 70)}
      <path fill="#071214" d="${message}"/>${neon(message, 5)}
      <path fill="${LINE}" d="${chamfer(sign, sign.h * 0.21, 0)}"/>
    </svg>`;

    this.pulses = [...this.svg.querySelectorAll<SVGElement>('.pulse')];
    this.rows = [...this.svg.querySelectorAll<SVGElement>('.row')];
    this.disc = this.svg.querySelector<SVGElement>('.disc');
    this.width = W;
  }

  private width = 0;

  render(now: number, beats: number) {
    for (const el of this.pulses) {
      const { period, offset, size } = el.dataset;
      const p = ((beats + Number(offset)) % Number(period)) / Number(period);
      el.style.strokeDashoffset = String(Number(size) - p * (1000 + Number(size)));
    }

    // 33回転のレコードと同じ速さ（1.8秒で1周）
    this.disc?.setAttribute('transform', `rotate(${((now / 1800) * 360) % 360})`);

    // 床の横線が、奥から手前に流れてくる
    const flow = (beats / 2) % 1;
    this.rows.forEach((el, i) => {
      const y = this.floor.top + this.floor.height * ((i + flow) / GRID_ROWS) ** 1.9;
      el.setAttribute('d', `M0 ${y.toFixed(1)}H${this.width}`);
    });
  }
}
