// Oyun motorunu tarayıcı olmadan (Node vm) yükler. Arayüz dosyaları yüklenmez.
// Kullanım: const G = loadEngine(); G.newGame(id,{...}); G.endMonth(); ...
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { fileURLToPath } from 'node:url';

export const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../..');
const man = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/manifest.json'), 'utf8'));
export const ENGINE_FILES = man.js.filter(p => /^src\/(data|i18n|engine)\//.test(p));

export function loadEngine({ seed } = {}) {
  const ctx = { console, Math: Object.create(Math), JSON, Date, setTimeout, clearTimeout };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.document = { createElement: () => ({ getContext: () => null }) };
  ctx.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  vm.createContext(ctx);
  let src = ENGINE_FILES.map(p => fs.readFileSync(path.join(ROOT, p), 'utf8')).join('\n;\n');
  // let/const bildirimleri bağlam nesnesinde görünmez: dışarıya erişim için küçük bir köprü
  src += `\n;buildStatic(MAP);globalThis.PROJ=PROJ;globalThis.PWR_K=PWR_K;globalThis.UNIT=UNIT;globalThis.__G={get S(){return S},set S(v){S=v},get REG(){return REG},get RND(){return RND},set RND(f){RND=f},DIFFS,EQ,RES,RK,PROJ,
    get LANG(){return LANG},set LANG(v){LANG=v},get INV_STEP(){return INV_STEP}};`;
  vm.runInContext(src, ctx, { filename: 'engine-bundle.js' });
  ctx.__PROD0 = ctx.__G.REG.map(r => ({ ...r.prod }));
  ctx.resetProd = () => ctx.__G.REG.forEach((r, i) => (r.prod = { ...ctx.__PROD0[i] }));
  if (seed !== undefined) ctx.Math.random = mulberry(seed);
  return ctx;
}
export function mulberry(a) { return function () { a |= 0; a = a + 0x6D2B79F5 | 0; let t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
export function regIdx(G, en) { return G.__G.REG.findIndex(r => r.en === en); }

// Hızlı yükleyici: motor + politikalar tek bir fonksiyon kapsamında çalışır (vm global erişimi yavaş olduğu için).
// Oyun kuralları aynıdır; yalnızca simülasyon için kullanılır.
export function loadEngineFast({ seed, extra = '' } = {}) {
  const M = Object.create(Math); if (seed !== undefined) M.random = mulberry(seed);
  const ctx = { console, JSON, Date, setTimeout, clearTimeout, __M: M };
  ctx.window = ctx; ctx.globalThis = ctx;
  ctx.document = { createElement: () => ({ getContext: () => null }) };
  ctx.localStorage = { getItem: () => null, setItem() {}, removeItem() {} };
  vm.createContext(ctx);
  const src = ENGINE_FILES.map(p => fs.readFileSync(path.join(ROOT, p), 'utf8')).join('\n;\n');
  const wrapped = `(function(){const Math=__M;\n${src}\n;buildStatic(MAP);\n${extra}\n;
    const __PROD0=REG.map(r=>({...r.prod}));
    // Hızlandırma (yalnızca simülasyon): owned() sonucu, herhangi bir bölgenin sahibi değişene kadar önbellekte tutulur.
    let __ov=0,__ocv=-1,__hooked=false;const __oc=new Map();const __ownedOrig=owned;
    owned=function(id){if(!__hooked)return __ownedOrig(id);if(__ocv!==__ov){__oc.clear();__ocv=__ov;}let a=__oc.get(id);if(!a){a=__ownedOrig(id);__oc.set(id,a);}return a.slice();};
    function __hook(){__hooked=true;__ov++;for(const s of S.reg){let v=s.o;Object.defineProperty(s,'o',{get(){return v},set(x){if(x!==v){v=x;__ov++;}},enumerable:true,configurable:true});}}
    return {newGame(a,b){const r=newGame(a,b);if(globalThis.__FAST)__hook();return r;},endMonth,realDifficulty,owned,econ,support,nat,resetProd(){REG.forEach((r,i)=>r.prod={...__PROD0[i]});},
      get S(){return S},get REG(){return REG},get RND(){return RND},set RND(f){RND=f},Math,
      get POLICIES(){return globalThis.POLICIES},eval:(c)=>eval(c)};})()`;
  return vm.runInContext(wrapped, ctx, { filename: 'engine-fast.js' });
}
