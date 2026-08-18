import { Input } from '../engine/index.js';
import { beepSelect } from '../audio.js';

export class Dialog {
  constructor(npc, onClose, onAccuse) {
    this.npc = npc;
    this.onClose = onClose;
    this.onAccuse = onAccuse;
    this.node = 's';
    this.sel = 0;
    this._accusing = false; // confirmation pending
    this._btns = [];
    this._prevDown = { w: false, s: false };
  }

  handleKey() {
    const n = this._btns.length;
    if (!n) return;
    const wDown = Input.down('KeyW') || Input.down('ArrowUp');
    const sDown = Input.down('KeyS') || Input.down('ArrowDown');
    const ePress = Input.press('KeyE') || Input.press('Space');
    if (wDown && !this._prevDown.w) { this.sel = (this.sel - 1 + n) % n; beepSelect(); }
    if (sDown && !this._prevDown.s) { this.sel = (this.sel + 1) % n; beepSelect(); }
    if (ePress) { this._btns[this.sel]?.fn(); beepSelect(); }
    this._prevDown = { w: wDown, s: sDown };
  }

  draw(ctx, w, h) {
    const cur = this.npc.tree[this.node];

    // dim world
    ctx.fillStyle = 'rgba(0,0,0,0.82)';
    ctx.fillRect(0, 0, w, h);

    const bw = Math.min(580, w - 32);
    const bx = (w - bw) / 2;
    const by = Math.round(h * 0.38);

    // dialog panel
    ctx.fillStyle = '#0c0c0c';
    ctx.fillRect(bx, by, bw, h - by - 8);
    ctx.strokeStyle = '#2a2a2a';
    ctx.lineWidth = 1;
    ctx.strokeRect(bx, by, bw, h - by - 8);

    // NPC name header bar
    ctx.fillStyle = '#181818';
    ctx.fillRect(bx, by, bw, 24);
    ctx.fillStyle = '#999';
    ctx.font = 'bold 11px monospace';
    ctx.textAlign = 'left';
    ctx.fillText(this.npc.name, bx + 10, by + 15);

    // NPC speech text (wrapped)
    ctx.font = '13px monospace';
    ctx.fillStyle = '#e0e0e0';
    const lines = _wrap(ctx, cur.t, bw - 22);
    for (let i = 0; i < lines.length; i++) ctx.fillText(lines[i], bx + 11, by + 44 + i * 18);

    // build option list: choices + accuse + leave
    const opts = cur.o.map((o) => ({
      label: o.t,
      fn: () => {
        if (o.n === 'END') { this.onClose(); }
        else { this.node = o.n; this.sel = 0; }
      },
    }));
    opts.push({ label: 'Accuse ' + this.npc.name.split(' ')[0], fn: () => { this._accusing = true; this.sel = 1; }, red: true });
    opts.push({ label: 'Leave', fn: () => this.onClose() });

    const btnH = 27, gap = 3;
    let oy = by + 44 + lines.length * 18 + 14;

    // clamp sel in case tree changed
    if (this.sel >= opts.length) this.sel = 0;

    // accusation confirmation overlay
    if (this._accusing) {
      ctx.fillStyle = 'rgba(0,0,0,0.7)';
      ctx.fillRect(0, 0, w, h);
      const cw = Math.min(400, w - 40), ch = 120;
      const cx2 = (w - cw) / 2, cy2 = (h - ch) / 2;
      ctx.fillStyle = '#120808'; ctx.fillRect(cx2, cy2, cw, ch);
      ctx.strokeStyle = '#883030'; ctx.lineWidth = 1.5; ctx.strokeRect(cx2, cy2, cw, ch);
      ctx.fillStyle = '#cc4444'; ctx.font = 'bold 13px monospace'; ctx.textAlign = 'center';
      ctx.fillText('Accuse ' + this.npc.name + '?', w / 2, cy2 + 30);
      const confirmBtns = [
        { label: 'Yes — it was them', fn: () => this.onAccuse(this.npc), red: true },
        { label: 'No — cancel', fn: () => { this._accusing = false; this.sel = 0; } },
      ];
      this._btns = [];
      const bh2 = 30, gap2 = 4;
      let oy2 = cy2 + 50;
      for (let ci = 0; ci < confirmBtns.length; ci++) {
        const cb = confirmBtns[ci];
        const active2 = ci === this.sel;
        ctx.fillStyle = cb.red ? (active2 ? '#2a0c0c' : '#180808') : (active2 ? '#1c1c1c' : '#0f0f0f');
        ctx.fillRect(cx2, oy2, cw, bh2);
        ctx.strokeStyle = active2 ? (cb.red ? '#883030' : '#555') : '#333'; ctx.lineWidth = 1;
        ctx.strokeRect(cx2, oy2, cw, bh2);
        ctx.fillStyle = cb.red ? '#cc4444' : (active2 ? '#fff' : '#777');
        ctx.font = (active2 ? 'bold ' : '') + '12px monospace'; ctx.textAlign = 'center';
        ctx.fillText((active2 ? '▶ ' : '  ') + cb.label, w / 2, oy2 + 20);
        this._btns.push({ x: cx2, y: oy2, w: cw, h: bh2, fn: cb.fn });
        oy2 += bh2 + gap2;
      }
      return;
    }
    // build buttons list
    this._btns = [];
    for (let oi = 0; oi < opts.length; oi++) {
      const opt = opts[oi];
      const active = oi === this.sel;
      ctx.fillStyle = opt.red ? (active ? '#2a0c0c' : '#180808') : (active ? '#1c1c1c' : '#0f0f0f');
      ctx.fillRect(bx, oy, bw, btnH);
      ctx.strokeStyle = opt.red ? (active ? '#883030' : '#3a1414') : (active ? '#555' : '#222');
      ctx.lineWidth = active ? 1.5 : 1;
      ctx.strokeRect(bx, oy, bw, btnH);
      ctx.fillStyle = opt.red ? '#b84040' : (active ? '#fff' : '#777');
      ctx.font = (active ? 'bold ' : '') + '12px monospace';
      ctx.textAlign = 'left';
      ctx.fillText((active ? '▶ ' : '  ') + opt.label, bx + 10, oy + 18);
      this._btns.push({ x: bx, y: oy, w: bw, h: btnH, fn: opt.fn });
      oy += btnH + gap;
    }
  }
}

function _wrap(ctx, text, maxW) {
  const words = text.split(' ');
  const lines = [];
  let line = '';
  for (const word of words) {
    const test = line ? line + ' ' + word : word;
    if (ctx.measureText(test).width > maxW && line) { lines.push(line); line = word; }
    else line = test;
  }
  if (line) lines.push(line);
  return lines;
}
