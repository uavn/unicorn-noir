import { Engine, Scene } from './engine/index.js';
import { MenuScene } from './game/menu.js';
import { ResultScene, FinalScene } from './game/result.js';
import { LevelScene, LEVELS } from './game/scenes.js';
import { S } from './game/state.js';

let eng;

const goMenu = () => { eng.scene = new MenuScene(() => goLevel(0)); };

const goLevel = (i) => {
  if (i === 0) S.n = 0;
  if (i >= LEVELS.length) { eng.scene = new FinalScene(goMenu); return; }
  eng.scene = new LevelScene(
    LEVELS[i],
    () => { eng.scene = new ResultScene(true,  () => goLevel(i + 1), goMenu); },
    () => { eng.scene = new ResultScene(false, () => goLevel(0), () => goLevel(0)); },
  );
};

eng = new Engine(new Scene(), 'c');
goMenu();
eng.run();
