/**
 * おばけの描画。
 * 体は目のない画像1枚で、目は SVG で上に描く。姿勢は engine/ghost.ts から受け取る。
 */
import bodyUrl from '../assets/ghost-body.webp';
import type { GhostFrame } from '../engine/ghost';
import type { Eye } from '../schema';

const SVG_NS = 'http://www.w3.org/2000/svg';
/** 体の画像の大きさ（px） */
const BODY = { w: 636, h: 700 };
/** 目の中心（体の画像の座標） */
const EYE_CENTERS = [
  { x: 355, y: 190 },
  { x: 449, y: 191 },
] as const;

type EyeShape =
  | { kind: 'pupil'; dx: number; dy: number; rx: number; ry: number }
  | { kind: 'lid'; path: (x: number, y: number) => string };

/** 目の種類ごとの形 */
const EYE_SHAPES: Record<Eye, EyeShape> = {
  open: { kind: 'pupil', dx: 0, dy: 0, rx: 13, ry: 19 },
  left: { kind: 'pupil', dx: -9, dy: 0, rx: 12, ry: 18 },
  right: { kind: 'pupil', dx: 9, dy: 0, rx: 12, ry: 18 },
  up: { kind: 'pupil', dx: 0, dy: -8, rx: 12, ry: 18 },
  // にっこり（∩）
  closed: { kind: 'lid', path: (x, y) => `M${x - 12} ${y + 4}Q${x} ${y - 10} ${x + 12} ${y + 4}` },
  // すやすや（‿）
  sleep: { kind: 'lid', path: (x, y) => `M${x - 12} ${y}Q${x} ${y + 12} ${x + 12} ${y}` },
};

const svg = <K extends keyof SVGElementTagNameMap>(
  tag: K,
  attrs: Record<string, string | number>,
) => {
  const el = document.createElementNS(SVG_NS, tag);
  for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
  return el;
};

export class GhostView {
  private readonly figure: SVGSVGElement;
  private readonly shadow: HTMLDivElement;
  private readonly eyes: { pupil: SVGEllipseElement; lid: SVGPathElement }[];
  private readonly zzz: HTMLSpanElement[] = [];
  private eye: Eye | null = null;

  constructor(slot: HTMLElement, withZzz: boolean) {
    this.shadow = document.createElement('div');
    this.shadow.className = 'ghost-shadow';

    this.figure = svg('svg', { viewBox: `0 0 ${BODY.w} ${BODY.h}`, class: 'ghost-figure' });
    this.figure.append(svg('image', { href: bodyUrl, width: BODY.w, height: BODY.h }));
    this.eyes = EYE_CENTERS.map(() => {
      const pupil = svg('ellipse', { class: 'ghost-pupil' });
      const lid = svg('path', { class: 'ghost-lid' });
      this.figure.append(pupil, lid);
      return { pupil, lid };
    });

    slot.append(this.shadow, this.figure);

    if (withZzz) {
      for (let i = 0; i < 3; i++) {
        const z = document.createElement('span');
        z.className = 'ghost-zzz';
        z.textContent = 'z';
        slot.append(z);
        this.zzz.push(z);
      }
    }
  }

  private setEye(eye: Eye) {
    if (eye === this.eye) return;
    this.eye = eye;
    const shape = EYE_SHAPES[eye];
    this.eyes.forEach(({ pupil, lid }, i) => {
      const c = EYE_CENTERS[i]!;
      if (shape.kind === 'pupil') {
        pupil.setAttribute('cx', String(c.x + shape.dx));
        pupil.setAttribute('cy', String(c.y + shape.dy));
        pupil.setAttribute('rx', String(shape.rx));
        pupil.setAttribute('ry', String(shape.ry));
        pupil.style.display = '';
        lid.style.display = 'none';
      } else {
        lid.setAttribute('d', shape.path(c.x, c.y));
        lid.style.display = '';
        pupil.style.display = 'none';
      }
    });
  }

  render(f: GhostFrame, now: number) {
    const sx = f.scale * (1 + f.squash * 0.7);
    const sy = f.scale * (1 - f.squash);
    this.figure.style.transform = `translate(${f.x}px, ${f.y}px) rotate(${f.rotate}deg) scale(${sx}, ${sy})`;
    this.figure.style.opacity = String(f.opacity);
    this.setEye(f.eye);

    // 浮いているほど影は小さく薄く
    const lift = Math.min(1, Math.max(0, -f.y / 90));
    this.shadow.style.transform = `translateX(${f.x}px) scaleX(${1 - 0.35 * lift})`;
    this.shadow.style.opacity = String((0.8 - 0.5 * lift) * f.opacity);

    // z z z は寝ている目のときだけ
    this.zzz.forEach((z, i) => {
      const p = ((now + i * 1600) % 4800) / 4800;
      z.style.transform = `translate(${40 * p + 10 * Math.sin(p * 2 * Math.PI)}px, ${-110 * p}px) scale(${0.6 + 0.7 * p})`;
      z.style.opacity = f.eye === 'sleep' ? String(Math.sin(Math.PI * p) * 0.9) : '0';
    });
  }
}
