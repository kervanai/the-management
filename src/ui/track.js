// supabase projesi: Settings > API. url ve publishable (anon) anahtar buraya
const BACKEND={url:'https://orrjcurlafhzvljxwmst.supabase.co',key:'sb_publishable_rtMSM_41tfU_Hsvg5-9JIw_og8Lu0O1'};
const TQ_KEY='tm-q',UID_KEY='tm-uid';

const TZ_CC={'Europe/Istanbul':'TR','Asia/Istanbul':'TR','Europe/Berlin':'DE','Europe/London':'GB','Europe/Paris':'FR','Europe/Madrid':'ES','Europe/Rome':'IT',
  'Europe/Amsterdam':'NL','Europe/Brussels':'BE','Europe/Vienna':'AT','Europe/Zurich':'CH','Europe/Stockholm':'SE','Europe/Oslo':'NO','Europe/Copenhagen':'DK',
  'Europe/Helsinki':'FI','Europe/Warsaw':'PL','Europe/Prague':'CZ','Europe/Budapest':'HU','Europe/Bucharest':'RO','Europe/Sofia':'BG','Europe/Athens':'GR',
  'Europe/Lisbon':'PT','Europe/Dublin':'IE','Europe/Kiev':'UA','Europe/Kyiv':'UA','Europe/Moscow':'RU','Europe/Minsk':'BY','Europe/Belgrade':'RS',
  'Europe/Sarajevo':'BA','Europe/Skopje':'MK','Europe/Tirane':'AL','Europe/Zagreb':'HR','Europe/Chisinau':'MD','Asia/Nicosia':'CY','Europe/Nicosia':'CY','Asia/Famagusta':'CY',
  'Asia/Baku':'AZ','Asia/Tbilisi':'GE','Asia/Yerevan':'AM','Asia/Tehran':'IR','Asia/Baghdad':'IQ','Asia/Riyadh':'SA','Asia/Dubai':'AE','Asia/Qatar':'QA',
  'Asia/Kuwait':'KW','Asia/Amman':'JO','Asia/Beirut':'LB','Asia/Damascus':'SY','Asia/Jerusalem':'IL','Asia/Gaza':'PS','Asia/Hebron':'PS','Africa/Cairo':'EG',
  'Africa/Casablanca':'MA','Africa/Algiers':'DZ','Africa/Tunis':'TN','Africa/Tripoli':'LY','Africa/Lagos':'NG','Africa/Johannesburg':'ZA','Africa/Nairobi':'KE',
  'Asia/Karachi':'PK','Asia/Kabul':'AF','Asia/Kolkata':'IN','Asia/Calcutta':'IN','Asia/Dhaka':'BD','Asia/Shanghai':'CN','Asia/Hong_Kong':'HK','Asia/Taipei':'TW',
  'Asia/Tokyo':'JP','Asia/Seoul':'KR','Asia/Singapore':'SG','Asia/Jakarta':'ID','Asia/Manila':'PH','Asia/Bangkok':'TH','Asia/Ho_Chi_Minh':'VN','Asia/Saigon':'VN',
  'Asia/Kuala_Lumpur':'MY','Asia/Almaty':'KZ','Asia/Tashkent':'UZ','Asia/Bishkek':'KG','Asia/Ashgabat':'TM','Asia/Dushanbe':'TJ','Australia/Sydney':'AU',
  'Australia/Melbourne':'AU','Australia/Perth':'AU','Australia/Brisbane':'AU','Pacific/Auckland':'NZ','America/Sao_Paulo':'BR','America/Argentina/Buenos_Aires':'AR',
  'America/Mexico_City':'MX','America/Bogota':'CO','America/Lima':'PE','America/Santiago':'CL','America/Caracas':'VE','America/Toronto':'CA','America/Vancouver':'CA',
  'America/New_York':'US','America/Chicago':'US','America/Denver':'US','America/Los_Angeles':'US','America/Phoenix':'US','America/Anchorage':'US','Pacific/Honolulu':'US'};

// ip kullanilmaz: once saat dilimi, olmazsa dil ayarindaki bolge
function devCountry(){
  let z='';try{z=Intl.DateTimeFormat().resolvedOptions().timeZone||'';}catch(e){}
  if(TZ_CC[z])return TZ_CC[z];
  for(const l of (navigator.languages||[navigator.language||''])){const m=/[-_]([A-Za-z]{2})$/.exec(l||'');if(m)return m[1].toUpperCase();}
  return null;
}
function platName(){try{return CAP&&CAP.getPlatform?CAP.getPlatform():'web';}catch(e){return 'web';}}
function newUid(){if(crypto.randomUUID)return crypto.randomUUID();
  const b=crypto.getRandomValues(new Uint8Array(16));b[6]=b[6]&15|64;b[8]=b[8]&63|128;
  const h=[...b].map(x=>x.toString(16).padStart(2,'0')).join('');return `${h.slice(0,8)}-${h.slice(8,12)}-${h.slice(12,16)}-${h.slice(16,20)}-${h.slice(20)}`;}

const Track={
  id:null,busy:false,timer:0,
  ready(){return !!(BACKEND.url&&BACKEND.key);},
  on(){return this.ready()&&SET.stats!==false;},
  uid(){if(this.id)return this.id;let v=null;try{v=localStorage.getItem(UID_KEY);}catch(e){}
    if(!v){v=newUid();try{localStorage.setItem(UID_KEY,v);}catch(e){}this.fresh=true;}
    return this.id=v;},
  base(){return {uid:this.uid(),cc:devCountry(),plat:platName(),ver:String(VERSION).slice(0,16),lang:String(LANG||'').slice(0,5)};},
  q(){try{return JSON.parse(localStorage.getItem(TQ_KEY))||[];}catch(e){return [];}},
  setQ(a){try{localStorage.setItem(TQ_KEY,JSON.stringify(a.slice(-300)));}catch(e){}},
  push(table,row){const a=this.q();a.push({t:table,r:row});this.setQ(a);},
  ev(kind,data){if(!this.on())return;this.push('events',{...this.base(),kind,data:data||{},at:new Date().toISOString()});this.soon();},
  feedback(kind,msg,email,state){if(!this.ready())return false;
    this.push('feedback',{...this.base(),kind,msg,email:email||null,state:state||null,at:new Date().toISOString()});this.flush();return true;},
  soon(){clearTimeout(this.timer);this.timer=setTimeout(()=>this.flush(),4000);},
  async post(table,rows){
    const h={'Content-Type':'application/json',apikey:BACKEND.key,Prefer:'return=minimal'};
    if(BACKEND.key.startsWith('eyJ'))h.Authorization='Bearer '+BACKEND.key;
    const r=await fetch(`${BACKEND.url}/rest/v1/${table}`,{method:'POST',headers:h,body:JSON.stringify(rows)});
    // 4xx: satir hatali, kuyrugu tikamasin diye atilir
    if(r.status>=500||r.status===429)throw new Error('http '+r.status);
  },
  async flush(){
    if(!this.ready()||this.busy||navigator.onLine===false)return false;
    const a=this.q();if(!a.length)return true;
    this.busy=true;const batch=a.slice(0,50);let ok=false;
    try{
      for(const tb of ['events','feedback']){const rows=batch.filter(x=>x.t===tb).map(x=>x.r);if(rows.length)await this.post(tb,rows);}
      this.setQ(this.q().slice(batch.length));ok=true;
    }catch(e){}
    this.busy=false;
    if(ok&&this.q().length)setTimeout(()=>this.flush(),1500);
    return ok;
  },
  start(){
    this.uid();
    if(this.fresh)this.ev('install',{});
    this.ev('session',{adFree:!!(typeof Money!=='undefined'&&Money.adFree)});
    addEventListener('online',()=>this.flush());
    document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')this.flush();});
    setInterval(()=>this.flush(),120e3);
  },
};

function gameInfo(){
  if(!S)return {};const o=S.opt||{},r=REG[S.nat[S.player].cap]||{};
  return {nat:r.en,iso:r.iso,diff:o.diff,mode:o.mode||'bal',cx:o.cx||'c',size:o.size};
}
function statsRow(){
  if(!Track.ready())return '';
  return `<div class="switch nightRow"><span class="swl"><b>${t('statsT')}</b><small>${t('statsD')}</small></span><button class="toggle ${SET.stats!==false?'on':''}" id="statsT"></button></div>`;
}
function bindStats(){if($('#statsT'))$('#statsT').onclick=()=>{SET.stats=SET.stats===false;saveSet();$('#statsT').classList.toggle('on',SET.stats!==false);if(SET.stats===false)Track.setQ(Track.q().filter(x=>x.t!=='events'));};}
