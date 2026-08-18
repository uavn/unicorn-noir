// --- клавіатура/миша, в стилі Unity Input ---
const held = new Set();
const hitK = new Set(); // натиснуто в цьому кадрі

export const Input = {
  init() {
    onkeydown = (e) => {
      if (!held.has(e.code)) hitK.add(e.code);
      held.add(e.code);
      if (e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault();
    };
    onkeyup = (e) => { held.delete(e.code); };
    onblur = () => held.clear();
  },

  down: (k) => held.has(k),
  press: (k) => hitK.has(k),

  // -1 / 0 / 1
  axisX: () => (Input.down('ArrowRight') || Input.down('KeyD') ? 1 : 0) -
                (Input.down('ArrowLeft') || Input.down('KeyA') ? 1 : 0),
  axisY: () => (Input.down('ArrowDown') || Input.down('KeyS') ? 1 : 0) -
                (Input.down('ArrowUp') || Input.down('KeyW') ? 1 : 0),

  // викликається движком в кінці кадру
  flush() { hitK.clear(); },
};
