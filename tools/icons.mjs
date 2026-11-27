#!/usr/bin/env node
// Menü ikonlarını tek dosyalık oyuna gömmek için CSS'e çevirir.
// src/assets/icons/<ad>.png  >  src/styles/icons.css içinde .nico-<ad> sınıfı. Kullanım: node tools/icons.mjs
// Yeni ikon: 96x96, şeffaf arka planlı PNG'yi src/assets/icons/ altına koy, bu betiği ve npm run build'i çalıştır,
// src/body.html içinde ilgili menü düğmesinde <span class="nico nico-<ad>"></span> kullan.
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'src/assets/icons');
const files = fs.readdirSync(dir).filter(f => /\.(png|svg|webp)$/i.test(f)).sort();
let css = '/* Otomatik üretildi: node tools/icons.mjs (kaynak: src/assets/icons/) */\n.nico{display:block;width:24px;height:24px;background:center/contain no-repeat}\n';
for (const f of files) {
  const ext = path.extname(f).slice(1).toLowerCase(), mime = ext === 'svg' ? 'image/svg+xml' : 'image/' + ext;
  css += `.nico-${path.basename(f, path.extname(f))}{background-image:url(data:${mime};base64,${fs.readFileSync(path.join(dir, f)).toString('base64')})}\n`;
}
css += '@media(max-width:380px){.nico{width:22px;height:22px}}\n';
fs.writeFileSync(path.join(ROOT, 'src/styles/icons.css'), css);
console.log(`src/styles/icons.css: ${files.length} ikon`);
