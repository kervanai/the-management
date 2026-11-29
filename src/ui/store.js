// kayit dosyalari: uygulamada cihaz dosya sistemi, tarayicida IndexedDB, ikisi de yoksa localStorage
const CAP=window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform()?Capacitor:null;
const capPlugin=n=>CAP&&CAP.registerPlugin?CAP.registerPlugin(n):null;

const CRC_T=(()=>{const t=new Uint32Array(256);for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;t[n]=c;}return t;})();
function crc32(str){const b=new TextEncoder().encode(str);let c=-1;for(let i=0;i<b.length;i++)c=CRC_T[(c^b[i])&255]^(c>>>8);return ((c^-1)>>>0).toString(16).padStart(8,'0');}

function b64(bytes){let s='';for(let i=0;i<bytes.length;i+=0x8000)s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000));return btoa(s);}
function unb64(s){const r=atob(s),b=new Uint8Array(r.length);for(let i=0;i<r.length;i++)b[i]=r.charCodeAt(i);return b;}
async function streamBytes(input,stream){const out=new Response(new Blob([input]).stream().pipeThrough(stream));return new Uint8Array(await out.arrayBuffer());}
const canZip=typeof CompressionStream==='function'&&typeof DecompressionStream==='function';

// zarf: {f:'tm',v:1,ver,ts,meta,crc,z,d}  crc ham json uzerinden
async function packSave(json,meta){
  const env={f:'tm',v:1,ver:VERSION,ts:Date.now(),meta,crc:crc32(json),z:0,d:json};
  if(canZip){try{env.d=b64(await streamBytes(json,new CompressionStream('gzip')));env.z=1;}catch(e){env.d=json;env.z=0;}}
  return JSON.stringify(env);
}
async function unpackSave(text){
  let env;try{env=JSON.parse(text);}catch(e){return null;}
  if(!env||env.f!=='tm'||typeof env.d!=='string')return null;
  let json=env.d;
  if(env.z){if(!canZip)return null;try{json=new TextDecoder().decode(await streamBytes(unb64(env.d),new DecompressionStream('gzip')));}catch(e){return null;}}
  if(crc32(json)!==env.crc)return null;
  return {env,json};
}

function fsNative(){
  const F=capPlugin('Filesystem'),dir='LIBRARY',P=n=>'saves/'+n;
  return {
    kind:'device',
    async init(){try{await F.mkdir({path:'saves',directory:dir,recursive:true});}catch(e){}},
    async read(n){try{return (await F.readFile({path:P(n),directory:dir,encoding:'utf8'})).data;}catch(e){return null;}},
    async write(n,s){await F.writeFile({path:P(n),directory:dir,encoding:'utf8',data:s,recursive:true});},
    async del(n){try{await F.deleteFile({path:P(n),directory:dir});}catch(e){}},
    async move(a,b){await this.del(b);await F.rename({from:P(a),to:P(b),directory:dir,toDirectory:dir});},
    async list(){try{return (await F.readdir({path:'saves',directory:dir})).files.map(f=>typeof f==='string'?f:f.name);}catch(e){return [];}},
  };
}

function fsIdb(){
  let db=null;
  const tx=(mode,fn)=>new Promise((ok,bad)=>{const t=db.transaction('f',mode),st=t.objectStore('f');let r;try{r=fn(st);}catch(e){bad(e);return;}
    t.oncomplete=()=>ok(r&&'result' in r?r.result:undefined);t.onerror=t.onabort=()=>bad(t.error);});
  return {
    kind:'browser',
    init(){return new Promise((ok,bad)=>{const q=indexedDB.open('the-management',1);q.onupgradeneeded=()=>q.result.createObjectStore('f');q.onsuccess=()=>{db=q.result;ok();};q.onerror=()=>bad(q.error);});},
    async read(n){const v=await tx('readonly',s=>s.get(n));return v==null?null:v;},
    write(n,s){return tx('readwrite',st=>st.put(s,n));},
    del(n){return tx('readwrite',st=>st.delete(n));},
    async move(a,b){const v=await this.read(a);if(v==null)return;await tx('readwrite',st=>{st.put(v,b);st.delete(a);});},
    list(){return tx('readonly',s=>s.getAllKeys());},
  };
}

function fsLocal(){
  const K=n=>'tm-f-'+n;
  return {
    kind:'browser',
    async init(){},
    async read(n){try{return localStorage.getItem(K(n));}catch(e){return null;}},
    async write(n,s){localStorage.setItem(K(n),s);},
    async del(n){try{localStorage.removeItem(K(n));}catch(e){}},
    async move(a,b){const v=await this.read(a);if(v==null)return;await this.write(b,v);await this.del(a);},
    async list(){const o=[];for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(k.startsWith('tm-f-'))o.push(k.slice(5));}return o;},
  };
}

// iCloud (yalnizca iOS, ios/App/App/CloudSaves.swift)
const Cloud={on:false,P:null,
  async init(){if(!CAP||CAP.getPlatform()!=='ios')return;try{this.P=capPlugin('CloudSaves');this.on=!!(await this.P.status()).available;}catch(e){this.on=false;}},
  async list(){if(!this.on)return [];try{return (await this.P.list()).files||[];}catch(e){return [];}},
  async read(n){if(!this.on)return null;try{return (await this.P.read({name:n})).data;}catch(e){return null;}},
  async write(n,s){if(!this.on)return;try{await this.P.write({name:n,data:s});}catch(e){}},
  async del(n){if(!this.on)return;try{await this.P.remove({name:n});}catch(e){}},
};

const Store={fs:null,ready:null,
  init(){
    if(this.ready)return this.ready;
    this.ready=(async()=>{
      const tries=CAP?[fsNative]:[fsIdb,fsLocal];
      for(const mk of tries){try{const f=mk();await f.init();await f.list();this.fs=f;break;}catch(e){}}
      if(!this.fs){this.fs=fsLocal();}
      if(!CAP&&navigator.storage&&navigator.storage.persist){try{await navigator.storage.persist();}catch(e){}}
      await Cloud.init();
    })();
    return this.ready;
  },
};
