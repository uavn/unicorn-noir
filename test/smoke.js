// Перевіряє дані розслідування й те, що всі 7 локацій малюються без помилок.
import { LEVELS, LevelScene } from '../src/game/scenes.js';
import { S } from '../src/game/state.js';

let fails = 0;
const ok = (cond, msg) => { console.log((cond ? 'ok   ' : 'FAIL ') + msg); if (!cond) fails++; };

ok(LEVELS.length === 7, '7 рівнів');

for (const lv of LEVELS) {
  const tag = `L${lv.num} ${lv.title}`;
  const names = lv.npcs.map(p => p.name);

  ok(lv.npcs.length === 5, `${tag}: 5 свідків`);
  ok(lv.npcs.filter(p => p.thief).length === 1, `${tag}: рівно один злодій`);
  ok(new Set(names).size === 5, `${tag}: імена не повторюються`);

  // усі переходи в дереві ведуть у наявний вузол або в END
  for (const p of lv.npcs) {
    const keys = Object.keys(p.tree);
    ok(keys.includes('s'), `${tag}/${p.name}: є стартовий вузол`);
    const seen = new Set();
    for (const k of keys) {
      for (const o of p.tree[k].o) {
        ok(o.n === 'END' || keys.includes(o.n), `${tag}/${p.name}: перехід -> ${o.n}`);
        seen.add(o.n);
      }
      ok(p.tree[k].t.length > 0, `${tag}/${p.name}: вузол ${k} не порожній`);
    }
    for (const k of keys) if (k !== 's') ok(seen.has(k), `${tag}/${p.name}: вузол ${k} досяжний`);
  }

  // кожне ім'я, згадане в репліках, має належати комусь із присутніх на локації
  const tokens = new Set(names.flatMap(n => n.replace(/[.'"]/g, ' ').split(/\s+/)));
  const текст = lv.npcs.flatMap(p => Object.values(p.tree).flatMap(v => [v.t, ...v.o.map(o => o.t)])).join(' ');
  for (const w of new Set(текст.match(/\b[A-Z][a-z]{2,}\b/g) || [])) {
    if (!/^(Tom|Lily|Jazz|Bruce|Walter|Martha|Rosa|Hank|Vince|Chloe|Earl|Sally|Leo|Dexter|Rusty|Hugo|Mick|Sonia|Walt|Iris|Peg|Vera|Otto|Frank|Cass|Gus|Rook|Nora|Drew|Isla|Ward|Dunn|Marsh|Cole|Reeve)$/.test(w)) continue;
    ok(tokens.has(w), `${tag}: згаданий свідок "${w}" присутній на локації`);
  }
}

// звинувачення злодія повертає колір, звинувачення невинного — ні
S.n = 0;
for (let i = 0; i < 7; i++) {
  let won = 0, lost = 0;
  const sc = new LevelScene(LEVELS[i], () => won++, () => lost++);
  sc.draw({ save(){}, restore(){}, translate(){}, scale(){}, rotate(){}, beginPath(){}, moveTo(){},
            lineTo(){}, arc(){}, ellipse(){}, closePath(){}, fill(){}, stroke(){}, fillRect(){},
            strokeRect(){}, fillText(){}, measureText: () => ({ width: 10 }), setLineDash(){} }, 800, 600);
  const before = S.n;
  sc._accuse(LEVELS[i].npcs.find(p => !p.thief));
  ok(lost === 1 && S.n === before, `L${i + 1}: невинний -> програш`);
  sc._accuse(LEVELS[i].npcs.find(p => p.thief));
  ok(won === 1 && S.n === before + 1, `L${i + 1}: злодій -> колір повернуто`);
}
ok(S.n === 7, 'усі 7 кольорів зібрано за проходження');
console.log(fails ? `\n${fails} FAIL` : '\nусе гаразд');
