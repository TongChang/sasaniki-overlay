/**
 * 起動：URL パラメータを読んで、シーンを組み立てて、毎フレーム動かす。
 */
import './styles/theme.css';
import './styles/base.css';
import './styles/backdrop.css';
import './styles/main-scene.css';
import './styles/wait-scene.css';
import './styles/ghost.css';
import './styles/dj-scene.css';

import { copy } from './data/copy';
import { djLayouts, layouts } from './data/layout';
import { GhostBrain } from './engine/ghost';
import { readPage, readParams } from './params';
import { scenes } from './scenes';
import { startCountdown } from './view/countdown';
import { Circuit } from './view/dj-circuit';
import { GeckoView } from './view/dj-character';
import { DjStage } from './view/dj-stage';
import { GhostView } from './view/ghost-view';
import { Scenery } from './view/scenery';
import { applyLayout, detectOrientation } from './view/stage';

const $ = <T extends HTMLElement>(selector: string) => document.querySelector<T>(selector)!;

const params = readParams(location.search);
const isDj = readPage(location.pathname) === 'dj';
const scene = scenes[isDj ? 'dj' : params.scene];
const body = document.body;

body.dataset.scene = scene.name;
document.title = isDj ? 'ささにきのDJ配信 Overlay' : 'ささにきのゲーム配信 Overlay';
body.classList.toggle('is-preview', params.preview === '1');
body.classList.toggle('no-bg', params.bg === '0');

// 縦横の切り替え
const circuit = isDj ? new Circuit($('#circuit')) : null;
const layout = () => {
  const orientation = detectOrientation(params.layout);
  applyLayout((isDj ? djLayouts : layouts)[orientation], orientation);
  circuit?.draw(djLayouts[orientation], orientation);
};
layout();
addEventListener('resize', layout);

// 文言
$('#title').textContent = params.title ?? (isDj ? copy.djTitle : copy.title);
if (isDj && !params.title) {
  const lead = document.createElement('span');
  lead.className = 'title-lead';
  lead.textContent = copy.djLead;
  $('#title').prepend(lead);
}
$('#game-label').textContent = copy.gameLabel;
const waitCopy = copy.scenes[scene.name];
if (waitCopy) {
  $('#wait-heading').textContent = waitCopy.heading;
  $('#wait-message').textContent = waitCopy.message ?? '';
}
if (scene.name === 'starting') startCountdown($('#countdown'), params.minutes, copy.countdownDone);

// おばけと背景
const slot = $(isDj ? '#dj-ghost' : scene.name === 'main' ? '#main-ghost' : '#wait-ghost');
const beat = 60_000 / params.bpm;
const djStage = isDj ? new DjStage(copy.djSign, params.msg ?? '', beat) : null;
const ghostView = isDj
  ? new GeckoView(slot, $('#booth'), beat)
  : new GhostView(slot, scene.idle.zzz);
const brain = new GhostBrain(scene, performance.now());
const scenery = new Scenery($('#stars'), $('#motes'), scene.motes);

function frame(now: number) {
  ghostView.render(brain.frame(now), now);
  scenery.render(now);
  djStage?.render(now);
  circuit?.render(now, now / beat);
  requestAnimationFrame(frame);
}
if (matchMedia('(prefers-reduced-motion: reduce)').matches) {
  ghostView.render(brain.frame(0), 0);
  djStage?.render(0);
  circuit?.render(0, 0);
} else {
  requestAnimationFrame(frame);
}
