// analyze.mjs özetinden (--json) Markdown tabloları üretir: node tools/sim/report.mjs özet.json [hedefler.json] > tablolar.md
// hedefler.json verilirse her hücrenin yanına hedef aralığı yazılır (docs/sim/hedefler-v45.json).
import fs from 'node:fs';
const S = JSON.parse(fs.readFileSync(process.argv[2], 'utf8'));
const T = process.argv[3] ? JSON.parse(fs.readFileSync(process.argv[3], 'utf8')) : null;
const fmt = x => String(x).replace('.', ',');
const out = [];
const endCell = (m, k) => { const v = m.ends[k] || 0; return v ? `${v} (%${Math.round(v / m.n * 100)})` : '–'; };
const rng = r => r ? (r[0] === r[1] ? `${r[0]}` : `${r[0]}–${r[1]}`) : '';
const inR = (v, r) => { if (!r) return true; const tol = r[0] === r[1] && r[0] < 100 ? 2 : 0.5; return v >= r[0] - tol && v <= r[1] + tol; };
const tc = (v, r) => r ? `${inR(v, r) ? '' : '⚠ '}**${fmt(v)}** (${rng(r)})` : `${fmt(v)}`;
const key = m => `${m.cx}/${m.mode}/${m.diff}`;
out.push(`### Mod mod sonuçlar (${S.total} oyun, her oyun en fazla ${S.cap} ay)\n`);
out.push('| Oyun tarzı · Mod · Zorluk | Oyun | 8 yılı tamamlayan | Ortalama ilerleme (ay) | Seçim kaybı | Güven oylaması | Halk ayaklanması | İşgal | Darbe / maaş |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const m of S.modes) out.push(`| ${m.label} | ${m.n} | **%${m.win}** | ${fmt(m.avgM)} | ${endCell(m, 'O_elect')} | ${endCell(m, 'O_conf')} | ${endCell(m, 'O_revolt')} | ${endCell(m, 'O_wiped')} | ${(m.ends.O_coup || 0) + (m.ends.O_unpaid || 0) || '–'} |`);
out.push(`\n### Yıllara göre ayakta kalma (%)${T ? ': sonuç (hedef)' : ''}\n`);
out.push('| Oyun tarzı · Mod · Zorluk | 1. yıl | 2–3. yıl | 4. yıl (1. seçim) | 6. yıl | 8. yıl (2. seçim) |');
out.push('|---|---:|---:|---:|---:|---:|');
for (const m of S.modes) { const t = T && T.surv[key(m)]; out.push(`| ${m.label} | ${tc(m.s12, t && t[0])} | ${tc(m.s36, t && t[1])} | ${tc(m.s48, t && t[2])} | ${tc(m.s72, t && t[3])} | ${tc(m.s96, t && t[4])} |`); }
out.push(`\n### Gerçekçi modda ülke sınıfına göre: 8 yılı tamamlayan · ortalama ay${T ? ' (hedef)' : ''}\n`);
out.push('| Oyun tarzı · Zorluk | Kolay ülke | Orta ülke | Zor ülke |');
out.push('|---|---:|---:|---:|');
for (const cx of ['s', 'c']) for (const diff of [0, 1, 2]) {
  const cell = c => { const x = S.classes.find(y => y.cx === cx && y.diff === diff && y.cls === c); if (!x) return '–';
    const t = T && T.cls[`${cx}/${diff}/${c}`];
    return t ? `${inR(x.win, t.win) ? '' : '⚠ '}**%${x.win}** (%${rng(t.win)}) · ${Math.round(x.avgM)} ay (${rng(t.avgM)})` : `%${x.win} · ort. ${Math.round(x.avgM)} ay`; };
  out.push(`| ${cx === 's' ? 'Yüzeysel' : 'Detaylı'} · ${['Kolay', 'Orta', 'Zor'][diff]} | ${cell(0)} | ${cell(1)} | ${cell(2)} |`);
}
out.push('\n### Eksenler\n');
out.push('| Grup | Oyun | 8 yılı tamamlayan | Ortalama ay | Seçim kaybı | Güven oylaması | Halk ayaklanması | İşgal |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|');
for (const m of [...S.byCx, ...S.byMode, ...S.byDiff]) out.push(`| ${m.k} | ${m.n} | %${m.win} | ${fmt(m.avgM)} | ${endCell(m, 'O_elect')} | ${endCell(m, 'O_conf')} | ${endCell(m, 'O_revolt')} | ${endCell(m, 'O_wiped')} |`);
out.push('\n### Botun ortalama hamleleri (oyun başına)\n');
out.push('| Oyun tarzı · Mod · Zorluk | Kampanya | İttifak denemesi / başarı | Hediye | Ticaret ant. | Asker alımı | Terhis | Ekipman | Yatırım | Proje | Tahvil | Fetih emri | Ort. tehdit |');
out.push('|---|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|---:|');
for (const m of S.modes) { const s = m.stats; out.push(`| ${m.label} | ${fmt(s.camp)} | ${fmt(s.allyTry)} / ${fmt(s.allyOk)} | ${fmt(s.gift)} | ${fmt(s.ta)} | ${fmt(s.rec)} | ${fmt(s.dis)} | ${fmt(s.eq)} | ${fmt(s.inv)} | ${fmt(s.proj)} | ${fmt(s.bond)} | ${fmt(s.atk)} | ${fmt(s.thr)} |`); }
console.log(out.join('\n'));
