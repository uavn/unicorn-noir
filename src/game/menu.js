import { ARC } from './state.js';
import { Scene } from '../engine/index.js';
import { Input } from '../engine/input.js';
import { beepSelect, startMenuMelody, stopMenuMelody } from '../audio.js';

const TITLE = 'UNICORN NOIR';
const SUB = 'The Case of the Stolen Rainbow';

export class MenuScene extends Scene {
  constructor(onStart) {
    super();
    this.onStart = onStart;
    this.bg = '#080808';
    startMenuMelody();
  }

  update(dt) {
    if (Input.press('KeyE') || Input.press('Space')) {
      stopMenuMelody();
      beepSelect();
      this.onStart();
    }
  }

  draw(ctx, w, h) {
    // background
    ctx.fillStyle = this.bg;
    ctx.fillRect(0, 0, w, h);

    // rain streaks — noir atmosphere
    ctx.strokeStyle = 'rgba(255,255,255,0.04)';
    ctx.lineWidth = 1;
    for (let i = 0; i < 40; i++) {
      const x = ((i * 137 + (Date.now() / 30 | 0) * 3) % w);
      ctx.beginPath();
      ctx.moveTo(x, 0);
      ctx.lineTo(x - 20, h);
      ctx.stroke();
    }

    ctx.textAlign = 'center';

    // unicorn silhouette
    // drawn as canvas primitives — no image bytes spent
    ctx.fillStyle = '#1a1a1a';
    const ux = w / 2, uy = h / 2 - 130;
    // body
    ctx.fillRect(ux - 28, uy, 56, 28);
    // head
    ctx.fillRect(ux + 16, uy - 18, 24, 22);
    // horn
    ctx.fillStyle = '#333';
    ctx.beginPath();
    ctx.moveTo(ux + 28, uy - 18);
    ctx.lineTo(ux + 32, uy - 38);
    ctx.lineTo(ux + 36, uy - 18);
    ctx.fill();
    // legs
    ctx.fillStyle = '#1a1a1a';
    for (let i = 0; i < 4; i++) ctx.fillRect(ux - 22 + i * 14, uy + 28, 8, 20);
    // tail
    ctx.fillRect(ux - 34, uy + 4, 8, 16);
    // eye
    ctx.fillStyle = '#888';
    ctx.fillRect(ux + 30, uy - 12, 4, 4);
    // detective hat
    ctx.fillStyle = '#111';
    ctx.fillRect(ux + 12, uy - 32, 32, 6);   // brim
    ctx.fillRect(ux + 18, uy - 48, 20, 18);  // crown

    // title — UNICORN in rainbow, NOIR alternating noir BW
    const fs = w < 500 ? 28 : 42;
    ctx.font = `bold ${fs}px monospace`;
    ctx.textAlign = 'left';
    let totalW = 0;
    for (const c of TITLE) totalW += ctx.measureText(c).width;
    let cx = w / 2 - totalW / 2;
    // UNICORN=0..6, space=7, NOIR=8..11
    let rainbowIdx = 0;
    for (let i = 0; i < TITLE.length; i++) {
      const c = TITLE[i];
      if (c === ' ') { cx += ctx.measureText(c).width; rainbowIdx = 0; continue; }
      const inUnicorn = i < 7;
      if (inUnicorn) {
        ctx.fillStyle = ARC(rainbowIdx % 7);
        ctx.shadowColor = ARC(rainbowIdx % 7);
        ctx.shadowBlur = 14;
        ctx.shadowOffsetX = 0; ctx.shadowOffsetY = 0;
        rainbowIdx++;
      } else {
        const dark = rainbowIdx % 2 === 0;
        ctx.fillStyle = dark ? '#111' : '#e8e8e8';
        ctx.shadowColor = 'rgba(255,255,255,0.9)';
        ctx.shadowBlur = 8;
        rainbowIdx++;
      }
      ctx.fillText(c, cx, h / 2 - 30);
      cx += ctx.measureText(c).width;
    }
    ctx.shadowBlur = 0;
    ctx.textAlign = 'center';
    ctx.fillStyle = '#666';
    ctx.font = `${w < 500 ? 11 : 15}px monospace`;
    ctx.fillText(SUB, w / 2, h / 2 - 6);

    // divider
    ctx.strokeStyle = '#333';
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.moveTo(w / 2 - 120, h / 2 + 8);
    ctx.lineTo(w / 2 + 120, h / 2 + 8);
    ctx.stroke();

    // start button
    const bw2 = 160, bh2 = 44;
    const bx = w / 2 - bw2 / 2, by = h / 2 + 26;

    ctx.fillStyle = '#161616';
    ctx.fillRect(bx, by, bw2, bh2);
    ctx.strokeStyle = '#444';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw2, bh2);

    ctx.fillStyle = '#aaa';
    ctx.font = 'bold 18px monospace';
    ctx.fillText('START  [E]', w / 2, by + 28);

    // footer
    ctx.fillStyle = '#2a2a2a';
    ctx.font = '10px monospace';
    ctx.fillText('js13k 2026', w / 2, h - 12);
  }
}
