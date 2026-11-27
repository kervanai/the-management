// analyze.mjs özetinden (--json) Markdown tabloları üretir: node tools/sim/report.mjs özet.json > tablolar.md
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const END = { alive: 'Ayakta', O_elect: 'Seçim kaybı', O_wiped: 'İşgal', O_unpaid: 'Maaş/darbe', O_coup: 'Darbe', O_default: 'İflas' };
const fmt = x => String(x).replace('.', ',');
const out = [];
const endCols = ['O_elect', 'O_wiped', 'O_unpaid', 'O_coup'];
const endCell = (m, k) => { const v = m.ends[k] || 0; return v ? `${v} (%${Math.round(v / m.n * 100)})` : '–'; };
out.push(`### Mod mod sonuçlar (${S.total} oyun, her oyun en fazla ${S.cap} ay)\n`);
out.push('| Oyun tarzı · Mod · Zorluk | Oyun | 8 yılı tamamlayan | Ortalama ilerleme (ay) | Medyan (ay) | Seçim kaybı | İşgal | Maaş/darbe |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|');
for (const m of S.modes) out.push(`| ${m.label} | ${m.n} | **%${m.win}** | ${fmt(m.avgM)} | ${m.medM} | ${endCell(m, 'O_elect')} | ${endCell(m, 'O_wiped')} | ${endCell(m, 'O_unpaid')} |`);
out.push('\n### Yıllara göre ayakta kalma (%)\n');
out.push('| Oyun tarzı · Mod · Zorluk | 1. yıl | 2. yıl | 4. yıl (1. seçim) | 6. yıl | 8. yıl (2. seçim) |');
out.push('|---|---:|---:|---:|---:|---:|');
for (const m of S.modes) out.push(`| ${m.label} | ${m.s12} | ${m.s24} | ${m.s48} | ${m.s72} | ${m.s96} |`);
out.push('\n### Gerçekçi modda ülke zorluğuna göre (her biri 100 oyun)\n');
out.push('| Oyun tarzı · Zorluk | Türkiye (kolay ülke) | İran (orta ülke) | Rusya (zor ülke) |');
out.push('|---|---:|---:|---:|');
for (const cx of ['s', 'c']) for (const diff of [0, 1, 2]) {
  const c = k => S.countries.find(x => x.cx === cx && x.diff === diff && x.country === k);
  const cell = x => x ? `%${x.win} · ort. ${Math.round(x.avgM)} ay` : '–';
  out.push(`| ${cx === 's' ? 'Yüzeysel' : 'Detaylı'} · ${['Kolay', 'Orta', 'Zor'][diff]} | ${cell(c('Turkey'))} | ${cell(c('Iran'))} | ${cell(c('Russia'))} |`);
}
out.push('\n### Eksenler\n');
out.push('| Grup | Oyun | 8 yılı tamamlayan | Ortalama ay | Seçim kaybı | İşgal |');
out.push('|---|---:|---:|---:|---:|---:|');
for (const m of [...S.byCx, ...S.byMode, ...S.byDiff]) out.push(`| ${m.k} | ${m.n} | %${m.win} | ${fmt(m.avgM)} | ${endCell(m, 'O_elect')} | ${endCell(m, 'O_wiped')} |`);
out.push('\n### Dengeli modda ülke büyüklüğü\n');
out.push('| Başlangıç | Oyun | 8 yılı tamamlayan | Ortalama ay | İşgal |');
out.push('|---|---:|---:|---:|---:|');
for (const [k, m] of Object.entries(S.balBySize)) out.push(`| ${k} | ${m.n} | %${m.win} | ${fmt(m.avgM)} | ${endCell(m, 'O_wiped')} |`);
out.push('\n### Botun ortalama hamleleri (oyun başına)\n');
out.push('| Oyun tarzı · Mod · Zorluk | Kampanya | İttifak denemesi / başarı | Hediye | Ticaret ant. | Asker alımı | Terhis | Ekipman | Yatırım | Proje | Tahvil | Fetih emri | Ort. tehdit |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const m of S.modes) { const s = m.stats; out.push(`| ${m.label} | ${fmt(s.camp)} | ${fmt(s.allyTry)} / ${fmt(s.allyOk)} | ${fmt(s.gift)} | ${fmt(s.ta)} | ${fmt(s.rec)} | ${fmt(s.dis)} | ${fmt(s.eq)} | ${fmt(s.inv)} | ${fmt(s.proj)} | ${fmt(s.bond)} | ${fmt(s.atk)} | ${fmt(s.thr)} |`); }
console.log(out.join('\n'));
