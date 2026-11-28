// ---------- Ayarlar ----------
// atk: botlar arası savaş sıklığı, pThr: oyuncuya saldırı planı için gereken kazanma şansı, pRate: plan sıklığı,
// exThr: plan uygulanırken gereken asgari şans, cm: botun boştaki ordusundan sefere ayırdığı pay, prep: plan ayında yapılan ek asker alımı (ordunun payı),
// edge: botların oyuncuya karşı saldırı üstünlüğü (zorluk), spy: saldırı hazırlığının istihbaratla önceden görülme olasılığı, mob: seferberliğin savunma çarpanı
// join: saldırganın savunma paktı müttefiklerinin sefere kattığı pay, start: oyuncuya saldırı planlarının başladığı ay, build: bot altyapı/üs yatırım sıklığı
// ===================== v4.5 DENGE AYARLARI =====================
// Uzman bot simülasyonuyla kalibre edildi (docs/DENGE-ANALIZI.md). Yalnızca oyuncu ülkesine uygulanır;
// yapay zekâ ülkeleri DIFFS.ap kullanmaya devam eder.
const BAL={
  // destek hedefi kaydırması (işçi, genç ve emekli kesimlerine eklenen puan; ordu sadakati DIFFS.ap ile kalır)
  bal:{s:[12,-8,-16.5],c:[-10,-21.5,-27]},               // Dengeli mod: [Yüzeysel|Detaylı][Kolay, Orta, Zor]
  real:{s:[[3,3,12],[-6,1.5,1.5],[-18,-3,2]],           // Gerçekçi mod: [zorluk][ülke sınıfı: kolay, orta, zor]
        c:[[-11.5,0.5,6.5],[-13,-5.5,-1.5],[-22.5,-2.5,-2.5]]},
  fat:[1,0,0.5],fatCap:12,    // iktidar yıpranması: iktidardaki her yıl için destek hedefinden düşülen puan (zorluğa göre)
  sigma:5,                    // sandık sapması: oy oranı = anketteki destek ± bu kadar puan (normal dağılım, 1 standart sapma)
  conf:[44,45,45],            // ara dönem güven oylaması eşiği (zorluğa göre); her seçimden 24 ay sonra yapılır
  riot:{t:40,p:[0,0.05,0.05]},// halk ayaklanması: destek t'nin altındayken her 10 puanlık açık için aylık düşme ihtimali
};
const DIFFS=[
 {atk:0.55,pBias:0.5,pThr:0.75,pRate:0.008,exThr:0.55,cm:0.6,prep:0,join:0,start:24,edge:0.9,spy:1,mob:2,ap:4,cash:1.5,eq:0.04,risk:0.8,dir:0.7,coal:1.4,wr:-0.005,build:0.7},
 {atk:1.35,pBias:1,pThr:0.5,pRate:0.036,exThr:0.44,cm:0.72,prep:0.06,join:0.25,start:20,edge:1.3,spy:0.75,mob:1.8,ap:-2,cash:1,eq:0.17,risk:1.15,dir:1.1,coal:0.9,wr:0,build:1},
 {atk:2.1,pBias:1.8,pThr:0.42,pRate:0.08,exThr:0.36,cm:0.82,prep:0.1,join:0.4,start:9,edge:1.6,spy:0.55,mob:1.6,ap:-5,cash:0.8,eq:0.28,risk:1.3,dir:1.4,coal:0.8,wr:0.01,build:1.3},
];
const EQ={
 inf:{i:'🔫',att:.05,def:.05,mul:.5},
 tank:{i:'🛡️',att:.09,def:.04,mul:.9},
 ad:{i:'📡',att:0,def:.11,mul:.9},
 mis:{i:'🚀',att:.11,def:.03,mul:1.1},
};
const EQ_MAX=10;
let FORT_RATIO=1.6;
const SECT=0.25;let INV_STEP=0.25, INV_MAX=10;   // sektör gelir katsayısı, yatırım başına artış (%25), en fazla 10 seviye
const INV={agri:{i:'🌾'},tour:{i:'🏖️'},exp:{i:'🚢'}};
// v4.2: maliyet sektörün büyüklüğüne göre ölçeklenir; küçük sektöre yatırım ucuz, büyük sektöre pahalı (her ülkede geri ödeme benzer, 40-90 ay)
function invCost(n,k){const lv=n.inv?n.inv[k]:0,e=econ(n);const sec=k==='exp'?(e.X||0):(e.inc[k]||0);const f=clamp(sec/Math.max(1,e.revenue)/0.1,0.4,1.5);
  return Math.max(1,e.revenue*f*(CX()?0.25*(1+0.1*lv):0.5*(1+0.25*lv)));}
function invGain(n,k){const e=econ(n);const lv=invEff(n,k);const cur=e.inc[k==='tour'?'tour':k];const flatPart=k==='tour'?0:0;return (cur/(1+INV_STEP*lv))*INV_STEP;}
function invest(n,k){if(n.inv[k]>=INV_MAX)return 0;const c=invCost(n,k);n.treasury-=c;n.inv[k]++;if(CX())(n.invQ=n.invQ||[]).push({k,m:S.month});return c;}
// madenler: base = birim başına başlangıç fiyatı, vol = aylık oynaklık, war = savaş başına etkisi, mkt = dünya piyasa derinliği
// hepsi ton başına fiyat; hiyerarşi: altın ~ elmas > gümüş > bakır (enforceOrder ile korunur)
const RES={
 gold:{i:'🪙',u:'u_t',base:6e7,vol:0.03,drift:0.003,war:0.003,mkt:20000},
 diamond:{i:'💎',u:'u_t',base:5.5e7,vol:0.05,drift:0.002,war:-0.002,mkt:820},
 silver:{i:'🥈',u:'u_t',base:1.2e7,vol:0.045,drift:0.002,war:0.0015,mkt:20000},
 copper:{i:'🥉',u:'u_t',base:2e6,vol:0.04,drift:0.002,war:-0.002,mkt:300000},
};
function worldPrice(k){return S.px[k]*RES[k].base;}
function enforceOrder(){
  const top=Math.min(worldPrice('gold'),worldPrice('diamond'));
  if(worldPrice('silver')>0.85*top)S.px.silver=0.85*top/RES.silver.base;
  if(worldPrice('copper')>0.85*worldPrice('silver'))S.px.copper=0.85*worldPrice('silver')/RES.copper.base;
}
const RK=['gold','diamond','silver','copper'];
// v4.1: kampanyalar kısa süreli bir "hava" yaratır; kalıcı memnuniyet asıl politikalardan (bütçe kaydırıcıları) gelir
const MEDIA=[
 {id:'gaz',i:'📰',eff:{r:4,w:1},t:4,cost:.25,cd:4},
 {id:'sos',i:'📱',eff:{s:4,w:1},t:4,cost:.25,cd:4},
 {id:'tv',i:'📺',eff:{w:3,r:2},t:4,cost:.35,cd:5},
 {id:'mit',i:'📣',eff:{w:3,s:2},t:3,cost:.3,cd:6},
 {id:'ikr',i:'🎁',eff:{r:6},t:3,cost:.6,cd:8},
 {id:'bur',i:'🎓',eff:{s:5},t:6,cost:.5,cd:8},
 {id:'sen',i:'🤝',eff:{w:5},t:6,cost:.6,cd:10,clear:'grev'},
 {id:'kon',i:'🏠',eff:{w:4,r:2},t:12,cost:1.2,cd:18},
 {id:'ula',i:'🚌',eff:{s:3,r:3},t:6,cost:.5,cd:8},
 {id:'gec',i:'🎖️',eff:{a:4,w:1},t:4,cost:.3,cd:6},
 {id:'pri',i:'💵',eff:{a:6},t:3,cost:.5,cd:6},
 {id:'san',i:'🚫',eff:{w:2,r:2,s:-5},t:6,cost:.1,cd:12},
];
const GI={w:'👷',s:'🎓',r:'👴',a:'🪖'};
const BLOC_MAX=10;
