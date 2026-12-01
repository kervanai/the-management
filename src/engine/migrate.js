const MERGE42={len:200,drop:146,into:170};
function mapId42(i){if(typeof i!=='number'||i<0)return i;if(i===MERGE42.drop)return MERGE42.into-1;return i>MERGE42.drop?i-1:i;}
function needsMerge42(st){return st&&st.reg&&st.reg.length===MERGE42.len&&REG.length===MERGE42.len-1;}
function mergeProd42(prod){if(!prod||prod.length!==MERGE42.len)return prod;const a=prod[MERGE42.drop],b=prod[MERGE42.into];
  const out=prod.filter((_,i)=>i!==MERGE42.drop);const nb=out[MERGE42.into-1]={...b};for(const k in a)nb[k]=(nb[k]||0)+(a[k]||0);return out;}
function migrate42(st){
  const D=MERGE42.drop,I=MERGE42.into,NI=I-1,m=mapId42;
  const remapKeys=(o,pre)=>{if(!o)return o;const r={};for(const k in o){const mm=/^([a-zA-Z]*)(\d+)$/.exec(k);if(!mm){r[k]=o[k];continue;}
    const nk=mm[1]+m(+mm[2]);if(r[nk]===undefined||+mm[2]!==D)r[nk]=o[k];}return r;};
  const pairKeys=(o,sep)=>{if(!o)return o;const r={};for(const k in o){const [a,b]=k.split(sep).map(Number);const A=m(a),B=m(b);if(A===B)continue;
    const nk=sep==='-'?(A<B?A+'-'+B:B+'-'+A):A+sep+B;r[nk]=Math.max(r[nk]||0,o[k]);}return r;};
  const rd=st.reg[D],ri=st.reg[I],pl=st.player;
  const owner=(rd.o===pl||ri.o===pl)?pl:(rd.pop>ri.pop?rd.o:ri.o);
  const merged=Object.assign({},ri,{pop:(ri.pop||0)+(rd.pop||0),o:owner,dep:(ri.dep||0)+(rd.dep||0)});
  if(rd.pj){merged.pj=Object.assign({},rd.pj,ri.pj||{});}
  if(merged.port===undefined&&rd.port!==undefined){merged.port=rd.port;merged.pl=rd.pl;}
  st.reg[I]=merged;st.reg.splice(D,1);
  for(const s of st.reg){s.o=m(s.o);s.home=m(s.home);}
  const nd=st.nat[D],ni=st.nat[I];let keep=ni;
  if(nd.alive&&(!ni.alive||pl===D)){keep=nd;if(ni.alive){for(const k in keep.res)keep.res[k]+=(ni.res[k]||0);keep.treasury+=ni.treasury;keep.army+=ni.army;}}
  else if(nd.alive&&ni.alive){for(const k in keep.res)keep.res[k]+=(nd.res[k]||0);keep.treasury+=nd.treasury;keep.army+=nd.army;}
  st.nat[I]=keep;st.nat.splice(D,1);
  st.nat.forEach((n,i)=>{n.id=i;n.cap=m(n.cap);if(n.sat>=0)n.sat=m(n.sat);if(n.colony>=0)n.colony=m(n.colony);});
  if(!st.reg.some(s=>s.o===NI)&&st.nat[NI].alive){st.nat[NI].alive=false;}
  if(st.nat[NI].alive&&st.reg[st.nat[NI].cap].o!==NI){const own=st.reg.map((s,i)=>i).filter(i=>st.reg[i].o===NI);if(own.length)st.nat[NI].cap=own[0];}
  st.player=m(st.player);
  for(const k of ['op','aidCd','hit','trib','colT','strain','coldBy','blk','dipCd'])st[k]=remapKeys(st[k]);
  if(st.dir&&st.dir.aid)st.dir.aid=remapKeys(st.dir.aid);
  for(const k of ['war','truce','ta'])st[k]=pairKeys(st[k],'-');
  st.emb=pairKeys(st.emb,'>');
  st.plans=(st.plans||[]).map(p=>({...p,a:m(p.a),reg:m(p.reg)})).filter(p=>p.a!==st.player);
  st.orders=(st.orders||[]).map(o=>({...o,reg:m(o.reg)}));
  st.peace=(st.peace||[]).map(o=>({...o,a:m(o.a)}));
  st.reqLog=(st.reqLog||[]).map(o=>({...o,a:m(o.a)}));
  st.aidQ=(st.aidQ||[]).map(o=>({...o,a:m(o.a)}));
  if(st.top)st.top=[...new Set(st.top.map(m))];
  for(const b of st.blocs||[]){if(b.L!==undefined)b.L=m(b.L);if(b.tgt!==undefined)b.tgt=m(b.tgt);}
  for(const l of st.log||[])if(l.p)for(const k in l.p)if((k[0]==='n'||k[0]==='r')&&typeof l.p[k]==='number')l.p[k]=m(l.p[k]);
  st.mergedV42=true;
  return st;
}
function migrateFac42(){
  if(S.fac42)return;S.fac42=true;
  for(let i=0;i<S.reg.length;i++){const s=S.reg[i];s.fac=s.fac||[];
    if(s.port!==undefined){s.fac.push({k:'port',lv:Math.min(5,(s.pl||1)+(s.plN?1:0)),b:s.port,u:[],um:-1,iv:0});}
    delete s.port;delete s.pl;delete s.plN;
    if(s.pj&&s.pj.base){s.fac.push({k:'lnd',lv:2,b:s.pj.base.m,u:[],um:-1,iv:s.pj.base.c||0});delete s.pj.base;}}
  for(const n of S.nat){
    n.act=n.act||{};n.trk=n.trk||0;
    if(n.fleet>0){let left=n.fleet;for(const {f} of natFacs(n.id,'port'))while(left>0&&f.u.length<facSlots(f)){f.u.push({v:null});left--;}}
    delete n.fleet;
    const L=(n.eq&&n.eq.air)||0;if(n.eq)delete n.eq.air;
    if(!n.alive)continue;
    if(!natFacs(n.id,'lnd').length)facsOf(n.cap).push({k:'lnd',lv:1,b:-1,u:[],um:-1,iv:0});
    if(L>0){
      const f={k:'afb',lv:clamp(Math.ceil(L/2),1,5),b:-1,u:[],um:-1,iv:0,n:Math.round(6*L*VEH.jet.old)};fitLv(f);facsOf(n.cap).push(f);}
    if(n.alive&&n._X===undefined){const e=econ(n);n._X=tradeBase(e.X,e.base);}
  }
}
function migratePwr42(){
  if(S.pwr42)return;S.pwr42=true;const map={solar:['sol',3],hydro:['hyd',2],nuke:['nuc',2]};
  for(let i=0;i<S.reg.length;i++){const s=S.reg[i];if(!s.pj)continue;
    for(const k in map)if(s.pj[k]){const [fk,lv]=map[k];facsOf(i).push({k:fk,lv,b:s.pj[k].m,u:[],um:-1,iv:s.pj[k].c||0});delete s.pj[k];}}
}
// 4.7: gemi, ucak ve tank artik adetle tutulur; eski tank donanimi kara ussundeki tanklara doner
function migrateVeh47(){
  if(S.veh47)return;S.veh47=true;
  for(const s of S.reg)for(const f of (s.fac||[])){if(!FAC_VEH[f.k])continue;
    if(f.n===undefined){let sc=0;for(const u of (f.u||[]))sc+=1+0.5*((u.lv||1)-1);f.n=Math.round(sc*VEH[FAC_VEH[f.k]].old);}
    f.u=[];fitLv(f);}
  for(const n of S.nat){if(!n.alive||!n.eq)continue;const L=n.eq.tank||0;n.eq.tank=0;if(L>0)placeTanks(n,Math.round(L*0.09/TANK_ATT*n.army/TANK_PER));}
  const P=nat(S.player);if(P&&P.alive){P.crew={war:0,jet:0};
    for(const k of ['war','jet'])P.crew[k]=Math.min(crewNeed(P,k),Math.floor(P.army*(k==='war'?0.2:0.1)));}
  S.orders=(S.orders||[]).filter(o=>ordMode(o)==='land');
}
