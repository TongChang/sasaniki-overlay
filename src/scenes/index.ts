// シーンの一覧
import type { Scene, SceneName } from '../schema';
import brb from './brb';
import dj from './dj';
import ending from './ending';
import main from './main';
import starting from './starting';

export const scenes: Record<SceneName, Scene> = { main, starting, brb, ending, dj };
