// dev-харнес для знімків: ?#N рендерить N-й рівень із уже повернутими кольорами
import { Engine } from '../src/engine/index.js';
import { LevelScene, LEVELS } from '../src/game/scenes.js';
import { S } from '../src/game/state.js';
const n = +(location.hash.slice(1) || 1);
S.n = n - 1;
new Engine(new LevelScene(LEVELS[n - 1], () => {}, () => {}), 'c').run();
