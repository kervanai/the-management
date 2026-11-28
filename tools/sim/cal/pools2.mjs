import { loadEngineFast } from '/home/claude/tm/tools/sim/engine.mjs';
import fs from 'node:fs';
const pools = {};
for (const cx of ['s','c']) for (const diff of [0,1,2]) {
  const G = loadEngineFast({ seed: 1 });
  G.resetProd(); G.newGame(0, { size: 200, diff, mode: 'real', cx });
  const rows = G.S.nat.filter(n => n.alive).map(n => { const e = G.econ(n); return { en: G.REG[n.id].en, pop: e.pop, lab: G.realDifficulty(n.id) }; });
  pools[cx+diff] = [rows.filter(r => r.lab === 0 && r.pop >= 5e6).map(r => r.en), rows.filter(r => r.lab === 1 && r.pop >= 5e6).map(r => r.en), rows.filter(r => r.lab === 2 && r.pop >= 2e6).map(r => r.en)];
  console.log(cx,diff,pools[cx+diff].map(a=>a.length).join('/'), cx==='s'&&diff===1?pools[cx+diff][2].join(', '):'');
}
fs.writeFileSync('/tmp/cal/pools2.json', JSON.stringify(pools));
