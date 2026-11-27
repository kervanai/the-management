// İngilizce metinleri çeviri için parçalara böler: tools/i18n/src/en.N.txt  (satır: anahtar|değer; dizi/nesne değerleri JSON)
import fs from 'node:fs';
import path from 'node:path';
import vm from 'node:vm';
import { ROOT } from '../sim/engine.mjs';
export function loadSTR() {
  const m = JSON.parse(fs.readFileSync(path.join(ROOT, 'src/manifest.json'), 'utf8'));
  const ctx = { console }; vm.createContext(ctx);
  const files = m.js.filter(f => /^src\/i18n\/(strings|i18n)/.test(f) || f === 'src/data/world2026.js');
  let src = files.map(f => fs.readFileSync(path.join(ROOT, f), 'utf8')).join('\n;\n');
  src += '\n;globalThis.__X={STR,LANGS,REAL_BLOCS};';
  vm.runInContext(src, ctx);
  return ctx.__X;
}
export function enSource() {
  const { STR, REAL_BLOCS } = loadSTR();
  const en = { ...STR.en };
  for (const B of REAL_BLOCS) en['bn:' + B.en] = B.en;
  return en;
}
export const line = (k, v) => k + '|' + (typeof v === 'string' ? v : JSON.stringify(v));
if (process.argv[1] && process.argv[1].endsWith('export.mjs')) {
  const en = enSource();
  const dir = path.join(ROOT, 'tools/i18n/src'); fs.mkdirSync(dir, { recursive: true });
  const LIM = +(process.argv[2] || 9000);
  let n = 0, buf = [], size = 0;
  const flush = () => { if (!buf.length) return; fs.writeFileSync(path.join(dir, `en.${n}.txt`), buf.join('\n') + '\n'); n++; buf = []; size = 0; };
  for (const [k, v] of Object.entries(en)) { const l = line(k, v); if (size + l.length > LIM) flush(); buf.push(l); size += l.length + 1; }
  flush();
  console.log(Object.keys(en).length, 'anahtar,', n, 'parça');
}
