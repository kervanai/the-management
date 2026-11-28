// batch.mjs çıktılarını özetler: node tools/sim/analyze.mjs <çıktı1.jsonl> [çıktı2.jsonl ...] [--cap=96] [--json=özet.json]
// Her oyun 96. ayda kesilmiş sayılır (daha uzun koşmuş oyunlar 96. ayda "ayakta" kabul edilir).
import fs from 'node:fs';
const args = process.argv.slice(2);
const CAP = +((args.find(a => a.startsWith('--cap=')) || '--cap=96').slice(6));
const JSON_OUT = (args.find(a => a.startsWith('--json=')) || '').slice(7);
const files = args.filter(a => !a.startsWith('--'));

const rows = [];
for (const f of files) for (const l of fs.readFileSync(f, 'utf8').split('\n')) if (l.trim()) rows.push(JSON.parse(l));
// --per=100 --jobs=a.json,b.json: her mod için hedef sayıda oyun (Gerçekçi: kolay ülke 34, orta 33, zor 33), iş listesi sırasıyla
const PER = +((args.find(a => a.startsWith('--per=')) || '--per=0').slice(6));
const JOBS = (args.find(a => a.startsWith('--jobs=')) || '').slice(7);
if (PER) {
  const order = new Map(); if (JOBS) JOBS.split(',').flatMap(f => JSON.parse(fs.readFileSync(f, 'utf8'))).forEach((j, i) => order.set(`${j.cx}/${j.mode}/${j.diff}/${j.country ?? 'rnd'}/${j.seed}`, i));
  const tgt = r => r.mode === 'bal' ? PER : r.lab === 0 ? Math.ceil(PER / 3) : Math.floor(PER / 3);
  rows.sort((a, b) => (order.get(a.key) ?? 1e9) - (order.get(b.key) ?? 1e9));
  const cnt = {}; const keep = [];
  for (const r of rows) { const c = `${r.cx}/${r.mode}/${r.diff}/${r.mode === 'real' ? 'L' + r.lab : 'rnd'}`; cnt[c] = (cnt[c] || 0) + 1; if (cnt[c] <= tgt(r)) keep.push(r); }
  rows.length = 0; rows.push(...keep);
}
// kesme: CAP'ten sonra biten ya da CAP'i aşan oyunlar CAP'te ayakta
for (const r of rows) { r.m = Math.min(r.months, CAP); r.alive = r.end === 'alive' || r.months > CAP; r.endC = r.alive ? 'alive' : r.end; }
const CX = { s: 'Yüzeysel', c: 'Detaylı' }, MODE = { real: 'Gerçekçi', bal: 'Dengeli' }, DIFF = ['Kolay', 'Orta', 'Zor'];
const END = { alive: 'ayakta (8 yıl)', O_elect: 'seçim kaybı', O_conf: 'güven oylaması', O_revolt: 'halk ayaklanması', O_wiped: 'işgal edilip silindi', O_unpaid: 'maaş ödenemedi, darbe', O_coup: 'ordu darbesi', O_quit: 'çekildi', O_default: 'iflas' };
const avg = a => a.length ? a.reduce((x, y) => x + y, 0) / a.length : 0;
const med = a => { if (!a.length) return 0; const s = [...a].sort((x, y) => x - y); return s[Math.floor(s.length / 2)]; };
const pct = (n, d) => d ? Math.round(n / d * 100) : 0;
function summarize(list) {
  const n = list.length, alive = list.filter(r => r.alive).length;
  const ends = {}; for (const r of list) ends[r.endC] = (ends[r.endC] || 0) + 1;
  const surv = m => pct(list.filter(r => r.alive || r.m > m).length, n);
  const el1 = list.filter(r => r.m >= 48), el1ok = el1.filter(r => r.alive || r.m > 48 || (r.end !== 'O_elect')).length;
  return {
    n, win: pct(alive, n), avgM: +avg(list.map(r => r.m)).toFixed(1), medM: med(list.map(r => r.m)),
    s12: surv(12), s24: surv(24), s36: surv(36), s48: surv(48), s72: surv(72), s96: pct(alive, n),
    ends, el1: pct(el1ok, el1.length),
    elWins: +avg(list.filter(r => r.alive).map(r => r.elWins || 0)).toFixed(2),
    war: +avg(list.map(r => r.war || 0)).toFixed(2), lost: +avg(list.map(r => r.lost || 0)).toFixed(2),
    treas: +avg(list.filter(r => r.alive && r.treas != null).map(r => r.treas)).toFixed(1),
    net: +avg(list.filter(r => r.alive && r.net != null).map(r => r.net * 100)).toFixed(1),
    stats: (() => { const o = {}; for (const r of list) if (r.stats) for (const k in r.stats) if (k !== 'maxThr' && k !== 'thrSum' && k !== 'thrN') o[k] = (o[k] || 0) + r.stats[k]; for (const k in o) o[k] = +(o[k] / n).toFixed(1);
      o.thr = +avg(list.filter(r => r.stats && r.stats.thrN).map(r => r.stats.thrSum / r.stats.thrN)).toFixed(2); return o; })(),
  };
}
const out = { cap: CAP, total: rows.length, modes: [], classes: [] };
for (const cx of ['s', 'c']) for (const mode of ['real', 'bal']) for (const diff of [0, 1, 2]) {
  const list = rows.filter(r => r.cx === cx && r.mode === mode && r.diff === diff);
  if (!list.length) continue;
  out.modes.push({ cx, mode, diff, label: `${CX[cx]} · ${MODE[mode]} · ${DIFF[diff]}`, ...summarize(list) });
  if (mode === 'real') for (const c of [0, 1, 2]) { const l2 = list.filter(r => r.lab === c); if (l2.length) out.classes.push({ cx, diff, cls: c, label: `${CX[cx]} · ${DIFF[diff]} · ${['kolay', 'orta', 'zor'][c]} ülke`, countries: [...new Set(l2.map(r => r.name))].length, ...summarize(l2) }); }
}
// dengeli modda ülke büyüklüğüne göre
const balAll = rows.filter(r => r.mode === 'bal');
out.balBySize = {};
for (const r of balAll) { const k = r.regs0 > 1 ? 'çok bölgeli' : 'tek bölge'; (out.balBySize[k] = out.balBySize[k] || []).push(r); }
for (const k in out.balBySize) out.balBySize[k] = summarize(out.balBySize[k]);
// dengeli modda en çok/ en az kazanılan ülkeler (en az 3 oyun)
const byC = {}; for (const r of balAll) (byC[r.name] = byC[r.name] || []).push(r);
out.balCountries = Object.entries(byC).filter(([, l]) => l.length >= 3).map(([c, l]) => ({ c, n: l.length, win: pct(l.filter(r => r.alive).length, l.length), avgM: +avg(l.map(r => r.m)).toFixed(0) })).sort((a, b) => b.win - a.win || b.avgM - a.avgM);
// eksen özetleri
const axis = (key, vals, names) => vals.map(v => { const l = rows.filter(r => r[key] === v); return { k: names[v] ?? v, ...summarize(l) }; });
out.byCx = axis('cx', ['s', 'c'], CX); out.byMode = axis('mode', ['real', 'bal'], MODE); out.byDiff = axis('diff', [0, 1, 2], DIFF);
if (JSON_OUT) fs.writeFileSync(JSON_OUT, JSON.stringify(out, null, 1));
// konsol tablosu
const line = m => `${m.label.padEnd(30)} n=${String(m.n).padStart(3)}  kazanma %${String(m.win).padStart(3)}  ort.ay ${String(m.avgM).padStart(5)}  medyan ${String(m.medM).padStart(3)}  hayatta 12/36/48/72/96: ${[m.s12, m.s36, m.s48, m.s72, m.s96].join('/')}  ${Object.entries(m.ends).map(([k, v]) => (END[k] || k) + ':' + v).join(', ')}`;
console.log(`Toplam oyun: ${rows.length} (sınır ${CAP} ay)`);
for (const m of out.modes) console.log(line(m));
console.log('--- Gerçekçi modda ülke sınıfları');
for (const m of out.classes) console.log(line(m));
console.log('--- eksenler');
for (const m of [...out.byCx, ...out.byMode, ...out.byDiff]) console.log(line({ ...m, label: String(m.k) }));
