#!/usr/bin/env node
/**
 * Пакування під js13k:
 *   dist/b.js --(roadroller)--> одноядерний <script> --> dist/index.html --> dist/game.zip
 * Опції: --raw (без roadroller), --report (лише розміри вже зібраного)
 */
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const LIMIT = 13312; // 13 KiB
const root = path.join(__dirname, '..');
const dist = path.join(root, 'dist');
const raw = process.argv.includes('--raw');
const kb = (n) => (n / 1024).toFixed(2) + ' KiB';

const sh = (cmd) => { try { execSync(cmd, { stdio: 'ignore' }); return true; } catch { return false; } };
const has = (bin) => sh(`command -v ${bin}`);

(async () => {
  if (!process.argv.includes('--report')) {
    let js = fs.readFileSync(path.join(dist, 'b.js'), 'utf8').trim();
    if (js.endsWith(';')) js = js.slice(0, -1);
    const before = Buffer.byteLength(js);

    let payload;
    if (raw) {
      payload = `<script>${js}</script>`;
    } else {
      // index.cjs роудроллера тягне застарілий esm-лоадер, зламаний на Node >=20 —
      // тому вантажимо ESM-збірку напряму
      const rr = path.join(root, 'node_modules/roadroller/index.mjs');
      const { Packer } = await import('file://' + rr);
      const packer = new Packer([{ data: js, type: 'js', action: 'eval' }], {});
      await packer.optimize(2);
      const { firstLine, secondLine } = packer.makeDecoder();
      payload = `<script>${firstLine}\n${secondLine}</script>`;
      console.log(`roadroller: ${kb(before)} -> ${kb(Buffer.byteLength(payload))}`);
    }

    const css = fs.readFileSync(path.join(root, 'src/style.css'), 'utf8')
      .replace(/\s*([{}:;,])\s*/g, '$1').replace(/\n/g, '').trim();

    const html =
      `<!doctype html><html lang=en><meta charset=utf-8><title>J13</title>` +
      `<style>${css}</style><body><canvas id=c></canvas>${payload}`;

    fs.writeFileSync(path.join(dist, 'index.html'), html);

    // zip
    const zip = path.join(dist, 'game.zip');
    fs.rmSync(zip, { force: true });
    execSync(`cd ${JSON.stringify(dist)} && zip -q -9 -X game.zip index.html`);
    if (has('advzip')) sh(`advzip -z -4 -i 1000 ${JSON.stringify(zip)}`);
    else if (has('ect')) sh(`ect -9 -zip ${JSON.stringify(zip)}`);
  }

  const size = fs.statSync(path.join(dist, 'game.zip')).size;
  const pct = ((size / LIMIT) * 100).toFixed(1);
  console.log(`html : ${kb(fs.statSync(path.join(dist, 'index.html')).size)}`);
  console.log(`zip  : ${size} B (${kb(size)}) — ${pct}% від 13312 B`);
  console.log(size <= LIMIT ? `✓ влазить, запас ${LIMIT - size} B` : `✗ перебір на ${size - LIMIT} B`);
})();
