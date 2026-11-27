// Yatırım getirisi denetimi: her yatırım türü için maliyet / aylık net kazanç = geri ödeme süresi (ay).
// Kullanım: node tools/sim/roi.mjs [mod=real] [ülkeler virgülle]
// Hedef: hepsi uzun vadede kâr etsin (geri ödeme ~20-80 ay), aralarında fark olsun, hiçbiri aşırı kârlı olmasın.
import { loadEngine, regIdx } from './engine.mjs';
const MODE = process.argv[2] || 'real';
const WHO = (process.argv[3] || 'Turkey,Greece,Brazil,Germany,Kenya,Bolivia,Indonesia,Egypt').split(',');
const rows = {};
const G0 = loadEngine({ seed: 1 }); const PROJ_KEYS = Object.keys(G0.PROJ).filter(k => ['agri', 'sea', 'inf', 'def', 'edu', 'hou'].includes(G0.PROJ[k].cat)), PWR_KEYS = [...G0.PWR_K];
const FILT = process.argv[4] ? new RegExp(process.argv[4]) : null;
function measure(who, name, apply, prep) {
  if (FILT && !FILT.test(name)) return;
  const G = loadEngine({ seed: 11 }); G.resetProd(); const id = regIdx(G, who);
  G.newGame(id, { size: 200, diff: 1, mode: MODE, cx: 'c' }); G.__G.RND = G.Math.random;
  const S = G.__G.S; for (let m = 0; m < 2; m++) G.endMonth();
  const P = S.nat[S.player]; P.treasury = Math.abs(P.treasury) + G.econ(P).revenue * 200;
  if (prep && prep(G, S, P) === false) return;
  const n0 = G.econ(P).net, t0 = P.treasury;
  const extra = apply(G, S, P);           // false: uygulanamadı; sayı: ek aylık kazanç (ör. gemi seferi)
  if (extra === false) return;
  const cost = t0 - P.treasury; if (cost <= 0) return;
  const gain = G.econ(P).net - n0 + (typeof extra === 'number' ? extra : 0);
  (rows[name] = rows[name] || {})[who] = gain > 0 ? Math.round(cost / gain) : '∞';
}
const ready = (G, S, i, k) => { for (const f of S.reg[i].fac || []) if (f.k === k) { f.b = S.month - 1; if (f.up !== undefined) { f.lv++; f.up = undefined; } } };
const cap = (G, S) => S.nat[S.player].cap;
const coast = (G, S) => G.owned(S.player).find(i => G.__G.REG[i].coast);
for (const who of WHO) {
  for (const k of ['agri', 'tour', 'exp']) measure(who, 'inv_' + k, (G, S, P) => { G.invest(P, k); if (P.invQ) P.invQ.forEach(q => q.m = S.month - 12); });
  for (const k of PROJ_KEYS) {
    measure(who, 'pj_' + k, (G, S, P) => { const i = k === 'fish' ? coast(G, S) : cap(G, S); if (i === undefined || G.projCanBuild(P, i, k)) return false; G.buildProj(P, i, k, G.econ(P)); S.reg[i].pj[k].m = S.month - 30; }); }
  measure(who, 'port_new', (G, S, P) => { const i = G.owned(S.player).find(j => G.__G.REG[j].coast && !G.facWhy(P, j, 'port')); if (i === undefined) return false; G.buildFac(P, i, 'port'); ready(G, S, i, 'port'); });
  measure(who, 'port_up', (G, S, P) => { const x = G.readyFacs(S.player, 'port')[0]; if (!x || G.facUpWhy(P, x.f)) return false; G.upgradeFac(P, x.i, x.f); x.f.lv++; x.f.up = undefined; });
  measure(who, 'ship', (G, S, P) => { const x = G.readyFacs(S.player, 'port').find(z => z.f.u.length < G.facSlots(z.f)); if (!x) return false;
    G.buyUnit(P, x.i, x.f); { const e0 = G.econ(P); P._X = G.tradeBase(e0.X, e0.base); } const d = G.shipDests(P)[0]; if (!d) return false; return d.pay * G.seaSat(P) / d.mo - G.revOf(P) * G.UNIT.ship.uk; },
    (G, S, P) => { const ps = G.readyFacs(S.player, 'port'); if (!ps.length) return false; if (!ps.some(z => z.f.u.length < G.facSlots(z.f))) ps[0].f.lv = Math.min(5, ps[0].f.lv + 1); });
  measure(who, 'truck', (G, S, P) => { if (G.truckRoom(P) < 1) return false; G.buyTrucks(P, 1); });
  measure(who, 'apt_new', (G, S, P) => { const i = G.owned(S.player).find(j => !G.facWhy(P, j, 'apt')); if (i === undefined) return false; G.buildFac(P, i, 'apt'); ready(G, S, i, 'apt'); });
  measure(who, 'cargo', (G, S, P) => { let x = G.readyFacs(S.player, 'apt').find(z => z.f.u.length < G.facSlots(z.f)); if (!x) return false; G.buyUnit(P, x.i, x.f); });
  measure(who, 'cargo_up', (G, S, P) => { const x = G.readyFacs(S.player, 'apt').find(z => z.f.u.length); if (!x) { const y = G.readyFacs(S.player, 'apt')[0]; if (!y) return false; y.f.u.push({ lv: 1 }); return false; } G.upUnit(P, x.i, x.f, 0); });
  for (const k of PWR_KEYS) measure(who, 'pwr_' + k, (G, S, P) => { const i = G.owned(S.player).find(j => !G.plantWhy(P, j, k)); if (i === undefined) return false; G.buildFac(P, i, k); ready(G, S, i, k); });
  measure(who, 'pwr_sol_up4', (G, S, P) => { const i = cap(G, S); G.buildFac(P, i, 'sol'); const f = S.reg[i].fac.find(z => z.k === 'sol'); f.b = S.month - 1; f.lv = 4; P.act = {}; const t = P.treasury; G.upgradeFac(P, i, f); f.lv++; f.up = undefined; });
}
const names = Object.keys(rows);
console.log(`Kullanım: node tools/sim/roi.mjs [real|bal] [ülkeler] [yatırım filtresi]\nGeri ödeme süresi (ay), mod=${MODE}, Karışık, Orta. ∞ = hiç kâr etmiyor. Boş = uygulanamaz.`);
console.log('yatırım'.padEnd(14) + WHO.map(w => w.slice(0, 9).padStart(10)).join(''));
for (const n of names) console.log(n.padEnd(14) + WHO.map(w => String(rows[n][w] ?? '').padStart(10)).join(''));
