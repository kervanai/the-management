// Denge simülasyonu: node tools/sim/run.mjs [ay=120] [koşu=6] [politika=passive|active] [senaryo filtresi]
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { loadEngine, ROOT } from './engine.mjs';

const MONTHS = +(process.argv[2] || 120), RUNS = +(process.argv[3] || 6), POL = process.argv[4] || 'passive', FILTER = process.argv[5] || '';
const SCEN = [['bal', 200, 1, 'c'], ['real', 200, 1, 'c'], ['real', 200, 2, 'c'], ['bal', 200, 0, 'c'], ['real', 200, 0, 'c'], ['bal', 200, 1, 's'], ['real', 200, 1, 's']]
  .filter(s => s.join('/').includes(FILTER));
const pol = fs.readFileSync(path.join(ROOT, 'tools/sim/policies.js'), 'utf8');
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const rows = [];
for (const [mode, size, diff, cx] of SCEN) {
  const agg = [];
  for (let run = 0; run < RUNS; run++) {
    const G = loadEngine({ seed: 1000 * run + diff * 17 + (mode === 'real' ? 3 : 0) + (cx === 's' ? 5 : 0) });
    vm.runInContext(pol, G);
    G.resetProd(); G.newGame(0, { size, diff, mode, cx });
    const alive = G.__G.S.nat.filter(n => n.alive).map(n => n.id);
    const pid = alive[Math.floor(G.Math.random() * alive.length)];
    G.resetProd(); G.newGame(pid, { size, diff, mode, cx }); G.__G.S.tut = false; G.__G.RND = G.Math.random;
    const S = () => G.__G.S, P = () => S().nat[pid];
    const e0 = G.econ(P());
    const r = { name: G.__G.REG[pid].en, net0: e0.net / e0.revenue };
    for (let m = 0; m < MONTHS && !S().over; m++) {
      G.POLICIES[POL]();
      G.endMonth();
      if (S().month === 24) { const e = G.econ(P()); r.net24 = e.net / e.revenue; }
      if (S().month === 47) r.sup47 = G.support(P());
    }
    const e = G.econ(P());
    r.end = S().over ? S().over.k : 'alive'; r.months = S().month;
    if (P().alive) r.netEnd = e.net / Math.max(1, e.revenue);
    r.regs = G.owned(pid).length;
    r.invaded = S().log.filter(l => l.k === 'L_invaded').length;
    r.repelled = S().log.filter(l => l.k === 'L_repelled').length;
    r.intel = S().log.filter(l => l.k === 'L_intel' || l.k === 'L_intelSea').length;
    agg.push(r);
  }
  const surv = agg.filter(r => r.end === 'alive').length / agg.length;
  const ends = {}; for (const r of agg) ends[r.end] = (ends[r.end] || 0) + 1;
  rows.push({ scen: `${mode}/${cx}/d${diff}`, surv: surv.toFixed(2), net0: avg(agg.map(r => r.net0)).toFixed(3), net24: avg(agg.filter(r => r.net24 != null).map(r => r.net24)).toFixed(3),
    netEnd: avg(agg.filter(r => r.netEnd != null).map(r => r.netEnd)).toFixed(3), sup47: avg(agg.filter(r => r.sup47 != null).map(r => r.sup47)).toFixed(1),
    intel: avg(agg.map(r => r.intel)).toFixed(1), invaded: avg(agg.map(r => r.invaded)).toFixed(2), repelled: avg(agg.map(r => r.repelled)).toFixed(2), regs: avg(agg.map(r => r.regs)).toFixed(1), ends: JSON.stringify(ends) });
}
console.table(rows);
