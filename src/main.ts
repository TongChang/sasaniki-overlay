/**
 * 起動：URL パラメータを読んで、シーンを組み立てて、毎フレーム動かす。
 */
import './styles/theme.css';
import './styles/base.css';
import './styles/backdrop.css';
import './styles/main-scene.css';
import './styles/wait-scene.css';
import './styles/ghost.css';

import { copy } from './data/copy';
import { GhostBrain } from './engine/ghost';
import { readParams } from './params';
import { scenes } from './scenes';
import { startCountdown } from './view/countdown';
import { GhostView } from './view/ghost-view';
import { Scenery } from './view/scenery';
import { applyLayout, detectOrientation } from './view/stage';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const params = readParams(location.search);
const scene = scenes[params.scene];
const body = document.body;

body.dataset.scene = scene.name;
body.classList.toggle('is-preview', params.preview === '1');
body.classList.toggle('no-bg', params.bg === '0');

// 縦横の切り替え
const layout = () => applyLayout(detectOrientation(params.layout));
layout();
addEventListener('resize', layout);

// 文言
$('#title').textContent = params.title ?? copy.title;
$('#game-label').textContent = copy.gameLabel;
const waitCopy = copy.scenes[scene.name];
if (waitCopy) {
  $('#wait-heading').textContent = waitCopy.heading;
  $('#wait-message').textContent = waitCopy.message ?? '';
}
if (scene.name === 'starting') startCountdown($('#countdown'), params.minutes, copy.countdownDone);

// おばけと背景
const slot = $(scene.name === 'main' ? '#main-ghost' : '#wait-ghost');
const ghostView = new GhostView(slot, scene.idle.zzz);
const brain = new GhostBrain(scene, performance.now());
const scenery = new Scenery($('#stars'), $('#motes'), scene.motes);

function frame(now: number) {
  ghostView.render(brain.frame(now), now);
  scenery.render(now);
  requestAnimationFrame(frame);
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  ghostView.render(brain.frame(0), 0);
} else {
  requestAnimationFrame(frame);
}
