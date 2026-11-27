// Çevirileri doğrular ve src/i18n/lang/<dil>.js dosyalarını üretir.
// Kaynak: tools/i18n/<dil>/N.txt (satır: anahtar|değer). Kullanım: node tools/i18n/import.mjs [dil ...]
import fs from 'node:fs';
import path from 'node:path';
import { ROOT } from '../sim/engine.mjs';
import { enSource } from './export.mjs';
import { XLANGS } from './langs.mjs';
const en = enSource();
const ph = s => (String(s).match(/\{\w+\}/g) || []).sort().join(',');
const tags = s => (String(s).match(/<\/?[a-z]+/gi) || []).map(x => x.toLowerCase()).sort().join(',');
const langs = process.argv.slice(2).length ? process.argv.slice(2) : XLANGS;
let bad = 0;
for (const L of langs) {
  const dir = path.join(ROOT, 'tools/i18n', L);
  if (!fs.existsSync(dir)) { console.log(L, 'klasör yok'); continue; }
  const out = {}; const errs = [];
  for (const f of fs.readdirSync(dir).filter(f => f.endsWith('.txt')).sort()) {
    for (const raw of fs.readFileSync(path.join(dir, f), 'utf8').split('\n')) {
      const l = raw.replace(/\r$/, ''); if (!l.trim()) continue;
      const i = l.indexOf('|'); if (i < 0) { errs.push(`${f}: ayraç yok: ${l.slice(0, 60)}`); continue; }
      const k = l.slice(0, i), v = l.slice(i + 1);
      if (!(k in en)) { errs.push(`${f}: bilinmeyen anahtar ${k}`); continue; }
      let val = v;
      if (typeof en[k] !== 'string') { try { val = JSON.parse(v); } catch (e) { errs.push(`${f}: JSON hatası ${k}`); continue; } }
      const a = JSON.stringify(en[k]), b = JSON.stringify(val);
      if (ph(a) !== ph(b)) errs.push(`${k}: yer tutucu farklı ${ph(a)} ≠ ${ph(b)}`);
      if (tags(a) !== tags(b)) errs.push(`${k}: HTML etiketleri farklı`);
      if (Array.isArray(en[k]) && (!Array.isArray(val) || val.length !== en[k].length)) errs.push(`${k}: dizi uzunluğu farklı`);
      if (en[k] && typeof en[k] === 'object' && !Array.isArray(en[k]) && Object.keys(en[k]).join() !== Object.keys(val).join()) errs.push(`${k}: nesne anahtarları farklı`);
      out[k] = val;
    }
  }
  const missing = Object.keys(en).filter(k => !(k in out));
  console.log(`${L}: ${Object.keys(out).length}/${Object.keys(en).length} anahtar, ${missing.length} eksik, ${errs.length} hata`);
  if (missing.length && missing.length < 15) console.log('  eksik:', missing.join(', '));
  errs.slice(0, 20).forEach(e => console.log('  ' + e));
  bad += errs.length;
  fs.mkdirSync(path.join(ROOT, 'src/i18n/lang'), { recursive: true });
  fs.writeFileSync(path.join(ROOT, 'src/i18n/lang', L + '.js'),
    `// OTOMATİK ÜRETİLDİ: node tools/i18n/import.mjs ${L}. Kaynak: tools/i18n/${L}/*.txt\n// Eksik anahtarlar İngilizceye düşer.\nSTR.${L}=${JSON.stringify(out)};\n`);
}
process.exitCode = bad ? 1 : 0;
