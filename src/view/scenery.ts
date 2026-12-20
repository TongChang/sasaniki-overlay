/**
 * 背景の飾り：またたく星と、ふわふわ上っていく光の粒。
 */
const between = (min: number, max: number) => min + Math.random() * (max - min);

type Star = { el: HTMLElement; period: number; offset: number };
type Mote = { el: HTMLElement; period: number; offset: number; dx: number };

const STAR_COUNT = 40;
/** 光の粒が上る距離（px） */
const MOTE_RISE = 1300;

export class Scenery {
  private readonly stars: Star[] = [];
  private readonly motes: Mote[] = [];

  constructor(starBox: HTMLElement, moteBox: HTMLElement, moteCount: number) {
    for (let i = 0; i < STAR_COUNT; i++) {
      const el = document.createElement('i');
      const size = between(3, 7);
      Object.assign(el.style, {
        left: `${between(2, 98)}%`,
        top: `${between(2, 98)}%`,
        width: `${size}px`,
        height: `${size}px`,
      });
      starBox.append(el);
      this.stars.push({ el, period: between(4000, 9000), offset: between(0, 9000) });
    }
    for (let i = 0; i < moteCount; i++) {
      const el = document.createElement('i');
      const size = between(10, 26);
      Object.assign(el.style, {
        left: `${between(0, 100)}%`,
        width: `${size}px`,
        height: `${size}px`,
      });
      moteBox.append(el);
      this.motes.push({
        el,
        period: between(22000, 38000),
        offset: between(0, 38000),
        dx: between(-120, 120),
      });
    }
  }

  render(now: number) {
    for (const s of this.stars) {
      const p = ((now + s.offset) % s.period) / s.period;
      s.el.style.opacity = String(0.575 + 0.425 * Math.cos(2 * Math.PI * p));
    }
    for (const m of this.motes) {
      const p = ((now + m.offset) % m.period) / m.period;
      m.el.style.transform = `translate(${m.dx * p}px, ${-MOTE_RISE * p}px)`;
      // 下から現れて、上で消える
      const opacity =
        p < 0.15
          ? (p / 0.15) * 0.8
          : p > 0.85
            ? ((1 - p) / 0.15) * 0.6
            : 0.8 - ((p - 0.15) / 0.7) * 0.2;
      m.el.style.opacity = String(opacity);
    }
  }
}
