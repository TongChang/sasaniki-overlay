/**
 * おばけの動きを決める。
 * 「ふだんの動き（シーンの idle）」の上に「いま再生中のしぐさ」を重ねて、毎フレームの姿勢を出す。
 * 描画はしない（view/ghost-view.ts が担当）。
 */
import type { Eye, Motion, Scene } from '../schema';
import { NEUTRAL, poseAt, type Pose } from './keyframes';
import { between, pickWeighted } from './random';

export type GhostFrame = Pose & { eye: Eye };

export class GhostBrain {
  private current: { motion: Motion; startedAt: number } | null = null;
  private nextMotionAt: number;
  private nextBlinkAt: number;
  private blinkUntil = 0;

  constructor(
    private readonly scene: Scene,
    now: number,
  ) {
    this.nextMotionAt = now + between(scene.gap) / 2;
    this.nextBlinkAt = scene.idle.blink ? now + between(scene.idle.blink.every) : Infinity;
  }

  /** いま再生中のしぐさの名前（なければ null） */
  get playing(): string | null {
    return this.current?.motion.name ?? null;
  }

  /** 指定したしぐさをすぐ再生する */
  play(motion: Motion, now: number) {
    this.current = { motion, startedAt: now };
  }

  frame(now: number): GhostFrame {
    const { idle } = this.scene;

    // ふだんの上下ふわふわ（0 → 1 → 0 をなめらかに往復）
    const wave = (1 - Math.cos((2 * Math.PI * (now % idle.bobPeriod)) / idle.bobPeriod)) / 2;
    const base: GhostFrame = {
      ...NEUTRAL,
      y: -idle.bobHeight * wave,
      rotate: -idle.sway + 2 * idle.sway * wave,
      eye: idle.eye,
    };

    // 次のしぐさを始める
    if (!this.current && now >= this.nextMotionAt) {
      this.play(pickWeighted(this.scene.motions), now);
    }

    // 再生中のしぐさを重ねる
    if (this.current) {
      const p = (now - this.current.startedAt) / this.current.motion.duration;
      if (p >= 1) {
        this.current = null;
        this.nextMotionAt = now + between(this.scene.gap);
        this.nextBlinkAt = Math.max(this.nextBlinkAt, now + 800);
      } else {
        const { pose, eye } = poseAt(this.current.motion, p);
        return {
          x: base.x + pose.x,
          y: base.y + pose.y,
          rotate: base.rotate + pose.rotate,
          squash: pose.squash,
          scale: pose.scale,
          opacity: pose.opacity,
          eye: eye ?? base.eye,
        };
      }
    }

    // しぐさをしていないときだけ、ふだんのまばたき
    if (idle.blink) {
      if (now >= this.nextBlinkAt) {
        this.blinkUntil = now + idle.blink.duration;
        this.nextBlinkAt = now + between(idle.blink.every);
      }
      if (now < this.blinkUntil) base.eye = 'closed';
    }
    return base;
  }
}
