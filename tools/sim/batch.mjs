// 12 mod × N oyun simülasyonu. Kullanım: node tools/sim/batch.mjs <iş dosyası.json> <çıktı.jsonl> [politika=expert] [ay sınırı=240]
// İş dosyası: [{cx,mode,diff,country|null,seed}] — country null ise rastgele ülke (dengeli mod).
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { loadEngineFast, ROOT } from './engine.mjs';
const [, , JOBS, OUT, POL = 'expert', CAPS = '240'] = process.argv;
const CAP = +CAPS;
const jobs = JSON.parse(fs.readFileSync(JOBS, 'utf8'));
const pol = fs.readFileSync(path.join(ROOT, 'tools/sim/policies.js'), 'utf8');
const done = new Set(fs.existsSync(OUT) ? fs.readFileSync(OUT, 'utf8').trim().split('\n').filter(Boolean).map(l => JSON.parse(l).key) : []);
const out = fs.openSync(OUT, 'a');
for (const j of jobs) {
  const key = `${j.cx}/${j.mode}/${j.diff}/${j.country ?? 'rnd'}/${j.seed}`;
  if (done.has(key)) continue;
  const t0 = Date.now();
  // v4.5: j.imm = ölümsüz kayıt (seçim/güven oylaması/ayaklanma oyunu bitirmez), j.u = oyuncunun destek kaydırmasına ek puan,
  // j.bal = BAL üzerine yazılacak değerler. Her ay oylamada kullanılan destek kaydedilir.
  const hook = `;globalThis.__FAST=1;globalThis.__supM=[];{const __cp=checkPolitics;checkPolitics=function(P){globalThis.__supM.push(Math.round(support(P,econ(P))*10)/10);return __cp(P);};}
    ${j.bal ? `{const o=${JSON.stringify(j.bal)};for(const k in o)BAL[k]=o[k];}` : ''}
    ${j.u ? `{const u=${+j.u};for(const k of ['s','c']){BAL.bal[k]=BAL.bal[k].map(v=>v+u);BAL.real[k]=BAL.real[k].map(r=>r.map(v=>v+u));}}` : ''};`;
  const G = loadEngineFast({ seed: j.seed, extra: pol + hook });
  const REG = G.REG;
  let pid = j.country == null ? null : REG.findIndex(r => r.en === j.country);
  G.resetProd(); G.newGame(pid ?? 0, { size: 200, diff: j.diff, mode: j.mode, cx: j.cx });
  if (pid == null) { const alive = G.S.nat.filter(n => n.alive).map(n => n.id); pid = alive[Math.floor(G.Math.random() * alive.length)]; }
  pid = G.S.reg[pid].o;
  G.resetProd(); G.newGame(pid, { size: 200, diff: j.diff, mode: j.mode, cx: j.cx });
  const S = () => G.S, P = () => S().nat[pid];
  S().tut = false; G.RND = G.Math.random; G.eval('globalThis.__simStats=null;globalThis.__supM=[]');
  if (j.imm) S().immortal = true;
  const lab = j.mode === 'real' ? S().pcls : -1;
  const r = { key, ...j, name: REG[pid].en, lab, sup: [], regs0: G.owned(pid).length };
  let err = null;
  for (let m = 0; m < CAP && !S().over; m++) {
    try { G.POLICIES[POL](); } catch (e) { err = 'pol:' + e.message; }
    try { G.endMonth(); } catch (e) { err = 'eng:' + e.message; break; }
    if (S().month % 12 === 0 && P().alive) r.sup.push(Math.round(G.support(P())));
  }
  const p = P(), e = p.alive ? G.econ(p) : null;
  r.end = S().over ? S().over.k : 'alive'; r.months = S().month;
  r.regs = G.owned(pid).length; r.treas = e ? +(p.treasury / Math.max(1, e.revenue)).toFixed(1) : null;
  r.net = e ? +(e.net / Math.max(1, e.revenue)).toFixed(3) : null; r.debt = e ? +((p.debt || 0) / Math.max(1, e.revenue)).toFixed(1) : null;
  r.army = p.army; r.loy = p.ap ? Math.round(p.ap.a) : null; r.infl = +(p.infl || 0).toFixed(3);
  r.war = S().log.filter(l => l.k === 'L_conquer').length; r.lost = S().log.filter(l => l.k === 'L_invaded').length;
  r.elWins = S().log.filter(l => l.k === 'L_elWin').length;
  r.stats = G.eval('globalThis.__simStats');
  if (j.imm) r.supM = G.eval('globalThis.__supM');
  r.confWins = S().log.filter(l => l.k === 'L_confWin').length;
  r.err = err; r.ms = Date.now() - t0;
  fs.writeSync(out, JSON.stringify(r) + '\n');
}
