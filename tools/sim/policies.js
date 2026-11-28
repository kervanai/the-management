// Simülasyon oyuncu politikaları. Motor bağlamında (vm) çalışır; motorun global fonksiyonlarını kullanır.
// passive: hiçbir şey yapmaz. active: makul bir insan oyuncu gibi yatırım yapar, savunur, fırsat bulunca saldırır.
globalThis.POLICIES = {
  passive() {},
  active() {
    const P = nat(S.player); if (!P.alive) return; const e = econ(P), R = e.revenue;
    // bütçe açığı varsa vergiyi biraz artır, fazla varsa refahı artır
    if (e.net < -R * 0.05 && P.tax < 0.4) P.tax = Math.round((P.tax + 0.01) * 100) / 100;
    if (e.net > R * 0.2 && P.wel < 1.3) P.wel = Math.round((P.wel + 0.05) * 100) / 100;
    if (CX()) {
      if (P.treasury > R * 6) { let best = null; for (const i of owned(S.player).slice(0, 20)) for (const k in PROJ) { if (projCanBuild(P, i, k)) continue; const pb = pjPayback(P, i, k, e); if (pb > 0 && (!best || pb < best.pb)) best = { i, k, pb }; } if (best && best.pb < 80) buildProj(P, best.i, best.k, e); }
      if (wbOk(P) && P.edu >= 1 && P.wel >= 0.9) takeWB(P);
      if (P.treasury < 0) { const lim = bondLimit(P, e); if (lim > 0) issueBonds(P, Math.min(lim, -P.treasury + R * 2)); }
      if (P.debt > 0 && P.treasury > R * 10) repayBonds(P, P.debt);
      if ((P.ammo || 0) < 2 && P.treasury > R * 2) buyAmmo(P);
    }
    if (P.treasury > R * 8) { for (const k of ['agri', 'tour', 'exp']) if (P.inv[k] < INV_MAX && invCost(P, k) < P.treasury * 0.3) { invest(P, k); break; } }
    if (typeof simLogistics === 'function') simLogistics(P, e);
    if (typeof simBases === 'function') simBases(P, e);
    if (S.month % 2 === 0) for (const id of nbNations(S.player).slice(0, 4)) { if (!hasTA(id, S.player) && (S.dipCd['t' + id] || 0) <= S.month && taChance(id) > 0.3) { proposeTA(id); break; } }
    // tehdit varsa asker al ve seferber et
    if (knownPlans().length) { const mr = maxRecruit(P); const want = Math.min(mr, Math.floor(P.treasury / Math.max(1, recruitCost(P, 1)) * 0.3)); if (want > 0) recruit(P, want); for (const pl of knownPlans()) if (!(S.reg[pl.reg].mob > S.month) && P.treasury > mobilizeCost(P)) mobilize(pl.reg); }
    // ekipman: hazine rahatsa en ucuz ekipmanı al
    if (P.treasury > R * 10) { let best = null; for (const k in EQ) { if (P.eq[k] >= EQ_MAX || eqLock(P, k)) continue; const c = eqCost(P, k); if (!best || c < best.c) best = { k, c }; } if (best) buyEq(P, best.k); }
    // savaş: 10 ayda bir, yüksek şanslı komşuya
    if (S.month % 10 === 5 && S.month > 6 && !S.orders.length) { const av = availableTroops(); let best = null;
      for (const i of owned(S.player)) for (const j of REG[i].nb) { if (S.reg[j].o === S.player || sameBloc(S.reg[j].o, S.player) || truce(S.player, S.reg[j].o)) continue; const p = orderEstimate(j, av * 0.7, false); if (p > 0.75 && (!best || p > best.p)) best = { j, p }; }
      if (best) addOrder(best.j, av * 0.7, true); }
    for (const i of owned(S.player)) { const s = S.reg[i]; if (s.home === S.player || !CX()) continue; if (!s.pj || !s.pj.garr) { if (!projCanBuild(P, i, 'garr') && P.treasury > projCost(P, i, 'garr', e)) buildProj(P, i, 'garr', e); } else if (s.occ === 1 && !(s.integ > 0) && s.ctrl > 0.5) startInteg(i); }
    for (const id of warsOf(S.player)) { if ((P.ww || 0) > 15 && (S.dipCd['p' + id] || 0) <= S.month && !truce(S.player, id)) makePeace(id, 'white'); }
    for (const o of (S.peace || [])) acceptPeaceOffer(o.a);
    if (S.nextElection - S.month === 10 && !S.prom && CX()) makePromise('edu');
    if (S.prom && S.prom.list.includes('edu')) P.edu = Math.max(P.edu, 1.2);
  },
};
// lojistik ve üsler: makul bir oyuncu gibi (botların kurallarıyla aynı aylık sınırlar)
globalThis.simLogistics = function (P, e) {
  const R = e.revenue; if (P.treasury < R * 4) return;
  const regs = owned(S.player);
  for (const { i, f } of readyFacs(S.player, 'port', regs)) if (f.u.length < facSlots(f) && !unitWhy(P, f)) buyUnit(P, i, f);
  if (truckRoom(P) > 0 && P.treasury > R * 6) buyTrucks(P, truckRoom(P));
  const coast = regs.filter(i => REG[i].coast);
  if (coast.length && !catUsed(P, 'port')) { const ps = natFacs(S.player, 'port', regs);
    const up = ps.find(x => !facUpWhy(P, x.f) && x.f.u.length >= facSlots(x.f));
    if (up) upgradeFac(P, up.i, up.f); else { const i = coast.find(j => !facWhy(P, j, 'port')); if (i !== undefined && P.treasury > facCost(P, 'port') * 3) buildFac(P, i, 'port'); } }
  for (const { i, f } of readyFacs(S.player, 'apt', regs)) { if (unitWhy(P, f)) continue; if (f.u.length < facSlots(f)) buyUnit(P, i, f); else { const j = f.u.findIndex(u => u.lv < 4); if (j >= 0) upUnit(P, i, f, j); } }
  if (!catUsed(P, 'apt') && P.treasury > R * 12) { const as = natFacs(S.player, 'apt', regs); const up = as.find(x => !facUpWhy(P, x.f) && x.f.u.length >= facSlots(x.f)); if (up) upgradeFac(P, up.i, up.f); }
};
globalThis.simBases = function (P, e) {
  const R = e.revenue; if (P.treasury < R * 5) return; const regs = owned(S.player);
  for (const k of ['afb', 'nav']) for (const { i, f } of readyFacs(S.player, k, regs)) { if (unitWhy(P, f)) continue; if (f.u.length < facSlots(f)) buyUnit(P, i, f); else { const j = f.u.findIndex(u => u.lv < 4); if (j >= 0 && P.treasury > R * 8) upUnit(P, i, f, j); } }
  if (!natFacs(S.player, 'afb', regs).length && !facWhy(P, P.cap, 'afb')) buildFac(P, P.cap, 'afb');
};

// ===================== v4.4 UZMAN BOT =====================
// İnsana yakın, akıllı bir oyuncu: her ay ekranlara bakıp makul kararlar verir.
// Öncelik sırası: (1) devlet batmasın (maaşlar ödensin) (2) seçim ve ordu sadakati (3) savunma ve diplomasi (4) büyüme (5) fırsatçı fetih.
// Botun yaptığı her şey oyuncunun arayüzden yapabildiği eylemlerdir; kural dışı hiçbir şey yapmaz.
globalThis.__simStats = null;
globalThis.POLICIES.expert = function () {
  const P = nat(S.player); if (!P.alive) return;
  const st = globalThis.__simStats || (globalThis.__simStats = {camp:0,allyTry:0,allyOk:0,gift:0,ta:0,rec:0,dis:0,eq:0,mob:0,inv:0,proj:0,bond:0,atk:0,peace:0,taxUp:0,taxDn:0,sell:0,cg:0,maxThr:0,thrSum:0,thrN:0});
  let e = econ(P); const R = Math.max(1, e.revenue);
  const cx = CX();
  const left = S.nextElection - S.month;
  const sup = support(P, e);
  // v4.5: ara dönem güven oylaması ve halk ayaklanması
  const ct = confT(), lc = ct && S.nextConf > S.month ? S.nextConf - S.month : 1e9;
  const riotT = (BAL.riot.p[S.opt.diff] || 0) > 0 ? BAL.riot.t : 0;
  const W = { w: e.work, s: e.students * 0.5, r: e.elderly * 1.3, a: e.army };
  const totW = W.w + W.s + W.r + W.a || 1;
  const step = (v, d, lo, hi) => Math.round(clamp(v + d, lo, hi) * 100) / 100;

  // ---------- 1) Hazine: maaşlar ödenmeli ----------
  const margin = e.net / R;
  if (P.treasury < R * 1.5 || margin < -0.02) {
    if (cx && P.treasury < R * (left <= 18 ? 2 : 1)) { const lim = bondLimit(P, e); if (lim > R * 0.5) { issueBonds(P, Math.min(lim, R * 3 - P.treasury)); st.bond++; } }
    if (P.treasury < 0) for (const k of RK) if (P.res[k] > 0) { sellRes(P, k, P.res[k] * 0.5); st.sell++; }
    // tehdit düşükse önce büyük ordu masrafını kıs (en az oy kaybettiren kalem)
    let thr0 = 0; for (const i of owned(S.player)) for (const j of REG[i].nb) { const o = S.reg[j].o; if (o === S.player || sameBloc(o, S.player)) continue; const A = nat(o); thr0 = Math.max(thr0, winProb(attackPower(A, A.army * 0.7) * (DIFFS[S.opt.diff].edge || 1), localDefense(i).def)); }
    const armyShare = (e.costs.army || 0) / R;
    if (margin < -0.03 && armyShare > 0.12 && thr0 < 0.3 && !knownPlans().length) { const n = Math.floor(Math.min(P.army * 0.08, P.army - e.pop * 0.003)); if (n > 0) { disband(P, n); st.dis++; e = econ(P); } }
    if (econ(P).net / R < -0.02) {
      e = econ(P);
      // önce en az oy getiren harcamayı kıs, sonra vergiyi artır
      const cuts = [['pen', 'r'], ['edu', 's'], ['wel', 'w']].filter(([k]) => P[k] > 0.85).sort((a, b) => (W[a[1]] / totW) * (P.ap[a[1]] < 50 ? 2 : 1) - (W[b[1]] / totW) * (P.ap[b[1]] < 50 ? 2 : 1));
      if (cuts.length && left > 12 && lc > 6 && sup > riotT + 8) P[cuts[0][0]] = step(P[cuts[0][0]], -0.05, 0.5, 2);
      else if (P.tax < (left <= 24 ? 0.33 : 0.38)) { P.tax = step(P.tax, 0.01, 0, 0.6); st.taxUp++; }
      else if (P.treasury < R * 3) for (const k of RK) if (P.res[k] > 0) { sellRes(P, k, P.res[k] * 0.25); st.sell++; }
      if (P.army > e.pop * 0.004 && P.treasury < R * 0.5) { const n = Math.floor(P.army * 0.05); disband(P, n); st.dis++; }
    }
    if (P.adm > 1 && margin < 0) P.adm = step(P.adm, -0.05, 0.6, 2);
  }
  e = econ(P);
  // ---------- 2) Ordu sadakati (darbe riski) ----------
  if (P.ap.a < 40 && P.pay < 1.5 && (e.net > 0 || P.ap.a < 28)) P.pay = step(P.pay, 0.05, 0.5, 2);
  if (P.ap.a < 30) for (const id of ['pri', 'gec']) { const m = MEDIA.find(x => x.id === id); if (m && mediaReady(m) && P.treasury > mediaCost(P, m) * 2) { useMedia(P, m); st.camp++; break; } }
  // ---------- 3) Seçim ----------
  const mood = Object.keys(W).filter(g => g !== 'a').sort((a, b) => (P.ap[a] - 55) * W[a] - (P.ap[b] - 55) * W[b]);
  const worst = mood[0];
  if ((e.net / R > 0.03 && P.treasury > R * 2) || ((left <= 18 || lc <= 10 || sup < riotT + 6) && e.net / R > -0.03 && P.treasury > R * 1.5) || P.treasury > R * 14) {
    // rahat bütçe: en çok oy kaybettiren kesimin harcamasını artır
    const slot = { w: 'wel', s: 'edu', r: 'pen' }[worst];
    if (P.ap[worst] < 62 && P[slot] < 1.4) P[slot] = step(P[slot], 0.05, 0.5, 2);
    else if (P[slot] < 1 && P.ap[worst] < 70) P[slot] = step(P[slot], 0.05, 0.5, 2);
    else if (P.tax > 0.26 && P.ap.w < 60) { P.tax = step(P.tax, -0.01, 0, 0.6); st.taxDn++; }
  }
  const need = Math.max(left <= 14 ? 57 : left <= 24 ? 54 : 0, lc <= 10 ? ct + 6 : 0, riotT ? riotT + 6 : 0);
  if (sup < need || P.ap.w < 25) {
    let best = null;
    for (const m of MEDIA) { if (!mediaReady(m) || m.id === 'san') continue; const c = mediaCost(P, m); if (c > P.treasury * 0.35) continue;
      let v = 0; for (const g in m.eff) v += m.eff[g] * W[g] * (P.ap[g] < 50 ? 1.5 : 1); v = v * m.t / c; if (!best || v > best.v) best = { m, v }; }
    if (best) { useMedia(P, best.m); st.camp++; }
  }
  if (cx && left === 10 && !S.prom) { const k = P.tax > 0.32 ? 'edu' : 'tax'; try { makePromise(k); } catch (er) {} }
  if (S.prom && S.prom.list) { if (S.prom.list.includes('edu')) P.edu = Math.max(P.edu, 1.2); if (S.prom.list.includes('tax') && S.prom.tax !== undefined) P.tax = Math.min(P.tax, S.prom.tax); }

  // ---------- 4) Tehdit ve savunma ----------
  const regs = owned(S.player);
  let thr = 0, weak = regs[0];
  const nbs = nbNations(S.player);
  for (const i of regs) for (const j of REG[i].nb) { const o = S.reg[j].o; if (o === S.player || sameBloc(o, S.player) || truce(o, S.player)) continue; const A = nat(o);
    const p = winProb(attackPower(A, A.army * 0.7) * (DIFFS[S.opt.diff].edge || 1), localDefense(i).def); if (p > thr) { thr = p; weak = i; } }
  st.thrSum += thr; st.thrN++; st.maxThr = Math.max(st.maxThr, thr);
  const plans = knownPlans();
  for (const pl of plans) if (!(S.reg[pl.reg].mob > S.month) && P.treasury > mobilizeCost(P) * 1.5) { mobilize(pl.reg); st.mob++; }
  if (thr > 0.35 || plans.length) {
    const mr = maxRecruit(P), unit = Math.max(1, recruitCost(P, 1));
    const want = Math.min(mr, Math.floor(P.treasury * (plans.length ? 0.35 : 0.2) / unit));
    if (want > 0 && e.net > -R * 0.05) { recruit(P, want); st.rec++; }
    if (P.treasury > R * 4) { let best = null; for (const k in EQ) { if (P.eq[k] >= EQ_MAX || eqLock(P, k) || EQ[k].def < 0.04) continue; const c = eqCost(P, k); const v = EQ[k].def / c; if (!best || v > best.v) best = { k, v, c }; }
      if (best && best.c < P.treasury * 0.4) { buyEq(P, best.k); st.eq++; } }
    if (!P.cg && regs.some(i => REG[i].coast) && P.treasury > cgCost(P) * 3) { buyCG(P); st.cg++; }
  }
  // diplomasi: güçlü bir savunma ittifakına gir, tehlikeli komşuyu yumuşat
  if (P.bloc < 0 && S.month % 3 === 0) {
    let best = null; const cands = new Set(nbs); for (const n of S.nat) if (n.alive && n.id !== S.player && n.bloc >= 0) cands.add(n.id);
    for (const id of cands) { if ((S.dipCd[id] || 0) > S.month) continue; const ch = allianceChance(id); if (ch < 0.3) continue; const T = nat(id);
      const v = ch * Math.log(2 + attackPower(T, T.army) + (T.bloc >= 0 ? blocMembers(T.bloc).reduce((a, m) => a + attackPower(nat(m), nat(m).army), 0) : 0)); if (!best || v > best.v) best = { id, v }; }
    if (best) { st.allyTry++; if (proposeAlliance(best.id)) st.allyOk++; }
  }
  if (thr > 0.3 && P.treasury > giftCost() * 4) { let tgt = null, tp = 0;
    for (const id of nbs) { if (sameBloc(id, S.player) || (S.dipCd['g' + id] || 0) > S.month || (S.op[id] || 0) > 40) continue; const A = nat(id); const p = attackPower(A, A.army); if (p > tp) { tp = p; tgt = id; } }
    if (tgt !== null) { sendGift(tgt); st.gift++; } }
  if (S.month % 2 === 0) for (const id of nbs) { if (!hasTA(id, S.player) && (S.dipCd['t' + id] || 0) <= S.month && taChance(id) > 0.35) { proposeTA(id); st.ta++; break; } }
  for (const o of (S.peace || []).slice()) { acceptPeaceOffer(o.a); st.peace++; }
  for (const id of warsOf(S.player)) if ((P.ww || 0) > 8 && (S.dipCd['p' + id] || 0) <= S.month && !truce(S.player, id)) { makePeace(id, 'white'); st.peace++; }

  // ---------- 5) Büyüme ----------
  e = econ(P);
  if (cx) {
    if (wbOk(P) && P.edu >= 1 && P.wel >= 0.9 && e.net > 0) takeWB(P);
    if (P.debt > 0 && P.treasury > R * 10) repayBonds(P, Math.min(P.debt, P.treasury - R * 8));
    if ((P.ammo || 0) < 2 && P.treasury > R * 2) buyAmmo(P);
    if (P.treasury > R * 5 && e.net > 0) { let best = null;
      for (const i of regs.slice(0, 25)) for (const k in PROJ) { if (projCanBuild(P, i, k)) continue; const pb = pjPayback(P, i, k, e); if (pb > 0 && pb < 60 && (!best || pb < best.pb)) best = { i, k, pb }; }
      if (best && projCost(P, best.i, best.k, e) < P.treasury * 0.4) { buildProj(P, best.i, best.k, e); st.proj++; } }
  }
  if (P.treasury > R * 6 && e.net > 0) { let best = null; for (const k of ['agri', 'tour', 'exp']) { if (P.inv[k] >= INV_MAX) continue; const c = invCost(P, k); if (c > P.treasury * 0.3) continue; if (!best || c < best.c) best = { k, c }; }
    if (best) { invest(P, best.k); st.inv++; } }
  if (typeof simLogistics === 'function') simLogistics(P, econ(P));
  if (typeof simBases === 'function' && thr > 0.25) simBases(P, econ(P));
  if (P.treasury > R * 12 && thr < 0.3) { let best = null; for (const k in EQ) { if (P.eq[k] >= EQ_MAX || eqLock(P, k)) continue; const c = eqCost(P, k); if (!best || c < best.c) best = { k, c }; } if (best && best.c < P.treasury * 0.25) { buyEq(P, best.k); st.eq++; } }

  // ---------- 6) Fırsatçı fetih: yalnızca güvenliyken ve çok yüksek şansla ----------
  if (S.month > 12 && S.month % 6 === 3 && thr < 0.25 && !plans.length && !S.orders.length && e.net > 0 && P.ap.a > 45 && left > 6) {
    const av = availableTroops(); let best = null;
    for (const i of regs) for (const j of REG[i].nb) { const o = S.reg[j].o; if (o === S.player || sameBloc(o, S.player) || truce(S.player, o)) continue;
      const p = orderEstimate(j, av * 0.6, false); if (p > 0.85 && (!best || p > best.p)) best = { j, p }; }
    if (best) { addOrder(best.j, av * 0.6, true); st.atk++; }
  }
  if (cx) for (const i of regs) { const s = S.reg[i]; if (s.home === S.player) continue; if ((!s.pj || !s.pj.garr) && !projCanBuild(P, i, 'garr') && P.treasury > projCost(P, i, 'garr', econ(P))) buildProj(P, i, 'garr', econ(P)); }
};
