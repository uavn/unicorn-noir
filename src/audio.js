// Синтез звуків - процедурна генерація через Web Audio API
let ac;

const beep = (f, d, g = 0.1) => {
  if (!ac) ac = new (window.AudioContext || window.webkitAudioContext)();
  const o = ac.createOscillator(), ga = ac.createGain();
  o.frequency.value = f;
  o.connect(ga); ga.connect(ac.destination);
  ga.gain.setValueAtTime(g, 0);
  ga.gain.exponentialRampToValueAtTime(0.01, ac.currentTime + d);
  o.start(); o.stop(ac.currentTime + d);
};

export const beepSelect = () => {
  beep(600, 0.08, 0.05);
  setTimeout(() => beep(700, 0.08, 0.05), 100);
};

export const beepWin = () => {
  beep(800, 0.15, 0.08);
  setTimeout(() => beep(1000, 0.15, 0.08), 180);
};

export const beepFail = () => {
  beep(300, 0.3, 0.06);
};

export const beepHoof = () => {
  beep(200, 0.05, 0.04);
  setTimeout(() => beep(200, 0.05, 0.04), 70);
  setTimeout(() => beep(200, 0.05, 0.04), 140);
};

let melodyTimer;
export const startMenuMelody = () => {
  if (melodyTimer) return;
  const notes = [330, 392, 494, 392, 330, 392]; // E G B G E G
  let idx = 0;
  const play = () => {
    beep(notes[idx], 0.2, 0.03);
    idx = (idx + 1) % notes.length;
    melodyTimer = setTimeout(play, 250);
  };
  play();
};

export const stopMenuMelody = () => {
  if (melodyTimer) clearTimeout(melodyTimer);
  melodyTimer = null;
};
