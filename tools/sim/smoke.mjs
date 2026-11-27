// Hızlı motor testi: birkaç ülke ve mod için 24 ay oynatır, hata ve tutarsızlık arar.
import { loadEngine, regIdx } from './engine.mjs';
let fails = 0;
for (const [cx, mode, diff, who] of [['c', 'bal', 1, 'Turkey'], ['c', 'real', 1, 'Greece'], ['s', 'bal', 1, 'Brazil'], ['c', 'real', 2, 'Germany']]) {
  const G = loadEngine({ seed: 7 });
  G.resetProd();
  const id = regIdx(G, who);
  G.newGame(id, { size: 200, diff, mode, cx });
  G.__G.RND = G.Math.random;
  for (let m = 0; m < 24 && !G.__G.S.over; m++) G.endMonth();
  const S = G.__G.S, P = S.nat[S.player], e = G.econ(P);
  const bad = !isFinite(P.treasury) || !isFinite(e.net) || S.nat.some(n => n.alive && !isFinite(n.treasury));
  if (bad) fails++;
  console.log(`${cx}/${mode}/d${diff} ${who.padEnd(8)} ay ${S.month} hazine ${(P.treasury / 1e9).toFixed(1)}B net/gelir ${(e.net / e.revenue).toFixed(2)} ordu ${Math.round(P.army / 1e3)}K ${S.over ? 'BİTTİ:' + S.over.k : ''} ${bad ? 'HATA: NaN' : ''}`);
}
if (fails) process.exit(1);
