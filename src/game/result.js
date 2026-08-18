import { Scene } from '../engine/index.js';
import { Input } from '../engine/input.js';
import { S, ARC } from './state.js';

const COLOR_NAME = ['RED', 'ORANGE', 'YELLOW', 'GREEN', 'BLUE', 'INDIGO', 'VIOLET'];

export class ResultScene extends Scene {
  constructor(won, onContinue, onMenu) {
    super();
    this.won = won;
    this.onContinue = onContinue;
    this.onMenu = onMenu;
    this.bg = '#080808';
  }

  update(dt) {
    if (Input.press('KeyE') || Input.press('Space')) {
      if (this.won) this.onContinue(); else this.onMenu();
    }
  }

  draw(ctx, w, h) {
    ctx.fillStyle = this.bg;
    ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';

    const cy = h / 2;

    const idx = S.n - 1;
    if (this.won) {
      ctx.fillStyle = ARC(idx);
      ctx.font = `bold ${w < 500 ? 28 : 38}px monospace`;
      ctx.fillText((COLOR_NAME[idx] || 'COLOR') + ' FOUND', w / 2, cy - 120);
      ctx.fillStyle = '#666';
      ctx.font = '14px monospace';
      ctx.fillText('The color is back in the rainbow.', w / 2, cy - 78);
    } else {
      ctx.fillStyle = '#555';
      ctx.font = `bold ${w < 500 ? 24 : 34}px monospace`;
      ctx.fillText('WRONG SUSPECT', w / 2, cy - 120);
      ctx.fillStyle = '#444';
      ctx.font = '14px monospace';
      ctx.fillText('The real thief ran away.', w / 2, cy - 78);
      ctx.fillText('The rainbow is still broken.', w / 2, cy - 56);
    }

    // rainbow arcs — shift down on fail to clear 2-line subtitle text
    const yOff = this.won ? 0 : 24;
    this._drawRainbow(ctx, w / 2, cy + 30 + yOff, Math.min(90, w * 0.18));
    this._drawUnicorn(ctx, w / 2, cy + 20 + yOff);

    // recovered color count
    ctx.fillStyle = '#444';
    ctx.font = '12px monospace';
    ctx.fillText(`Colors found: ${S.n} / 7`, w / 2, cy + 105);

    // action button
    const bw2 = 200, bh2 = 44;
    const bx = w / 2 - bw2 / 2, by = cy + 128;
    ctx.fillStyle = '#181818';
    ctx.fillRect(bx, by, bw2, bh2);
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw2, bh2);
    ctx.fillStyle = '#fff';
    ctx.font = 'bold 15px monospace';
    ctx.fillText(this.won ? 'NEXT LEVEL  [E]' : 'RESTART  [E]', w / 2, by + 28);
  }

  _drawRainbow(ctx, cx, cy, r0) {
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = i < S.n ? ARC(i) : '#1e1e1e';
      ctx.lineWidth = 8;
      ctx.beginPath();
      // outermost arc = first color (red)
      ctx.arc(cx, cy, r0 - i * 9, Math.PI, 0);
      ctx.stroke();
    }
  }

  _drawUnicorn(ctx, cx, cy) {
    ctx.fillStyle = '#1c1c1c';
    ctx.fillRect(cx - 22, cy, 44, 20);         // body
    ctx.fillRect(cx + 14, cy - 14, 18, 18);    // head
    // horn
    ctx.fillStyle = '#2a2a2a';
    ctx.beginPath();
    ctx.moveTo(cx + 20, cy - 14);
    ctx.lineTo(cx + 22, cy - 32);
    ctx.lineTo(cx + 26, cy - 14);
    ctx.fill();
    // legs
    ctx.fillStyle = '#1c1c1c';
    for (let i = 0; i < 4; i++) ctx.fillRect(cx - 16 + i * 11, cy + 20, 6, 14);
    // eye
    ctx.fillStyle = '#444';
    ctx.fillRect(cx + 22, cy - 8, 4, 4);
  }
}

export class FinalScene extends Scene {
  constructor(onMenu) {
    super();
    this.onMenu = onMenu;
    this._t = 0;
  }

  update(dt) {
    this._t += dt * 0.09;
    if (Input.press('KeyE') || Input.press('Space')) this.onMenu();
  }

  draw(ctx, w, h) {
    ctx.fillStyle = '#080808'; ctx.fillRect(0, 0, w, h);
    ctx.textAlign = 'center';
    const cy = h / 2, cx = w / 2;
    const r0 = Math.min(130, w * 0.24);
    const ry = cy + 50;

    // cycling rainbow title
    ctx.fillStyle = ARC((this._t * 40 | 0) % 7);
    ctx.font = `bold ${w < 500 ? 22 : 34}px monospace`;
    ctx.fillText('THE RAINBOW IS BACK!', cx, cy - 160);
    ctx.fillStyle = '#555'; ctx.font = '14px monospace';
    ctx.fillText('All seven colors are home again.', cx, cy - 118);
    ctx.fillStyle = '#2a2a2a';
    ctx.fillText('Good luck out there, little one.', cx, cy - 98);

    // full rainbow arcs (all 7 colors)
    for (let i = 0; i < 7; i++) {
      ctx.strokeStyle = ARC(i); ctx.lineWidth = 9;
      ctx.beginPath(); ctx.arc(cx, ry, r0 - i * 10, Math.PI, 0); ctx.stroke();
    }

    // unicorn galloping along the rainbow
    const t = Math.min(this._t, 1.06);
    if (t < 1.04) {
      const a = Math.PI * (1 - t);
      const wr = r0 - 30; // ride near middle arc
      const ux = cx + wr * Math.cos(a), uy = ry - wr * Math.sin(a);
      const rot = Math.atan2(Math.cos(a), Math.sin(a)) + Math.PI / 2;
      const hue = (t * 360) | 0;
      ctx.save();
      ctx.translate(ux, uy); ctx.rotate(rot);
      ctx.beginPath(); ctx.ellipse(0, 3, 10, 6, 0, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${hue},70%,65%)`; ctx.fill();
      ctx.beginPath(); ctx.arc(0, -5, 5, 0, Math.PI * 2);
      ctx.fillStyle = `hsl(${(hue + 30) % 360},65%,70%)`; ctx.fill();
      ctx.beginPath(); ctx.moveTo(0, -18); ctx.lineTo(-3, -8); ctx.lineTo(3, -8); ctx.closePath();
      ctx.fillStyle = '#ffee44'; ctx.fill();
      // galloping legs
      const lp = Math.sin(this._t * 200) * 3;
      ctx.fillStyle = `hsl(${hue},60%,55%)`;
      ctx.fillRect(-8, 7, 4, 8 + lp); ctx.fillRect(-3, 7, 4, 8 - lp);
      ctx.fillRect(2, 7, 4, 8 + lp); ctx.fillRect(7, 7, 4, 8 - lp);
      ctx.restore();
    }

    ctx.fillStyle = '#2a2a2a'; ctx.font = '12px monospace';
    ctx.fillText('[E]  Back to Menu', cx, h - 30);
  }
}
