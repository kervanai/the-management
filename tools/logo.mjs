#!/usr/bin/env node
// Logoyu tek dosyalık oyuna gömmek için data URI'ye çevirir: node tools/logo.mjs src/assets/logo.png
import fs from 'node:fs';
import path from 'node:path';
const f = process.argv[2];
if (!f) { console.error('kullanım: node tools/logo.mjs <logo.png|svg|webp>'); process.exit(1); }
const ext = path.extname(f).slice(1).toLowerCase(), mime = ext === 'svg' ? 'image/svg+xml' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext);
const uri = `data:${mime};base64,` + fs.readFileSync(f).toString('base64');
fs.writeFileSync('src/data/logo.js', `// Oyun logosu (açılış ekranı). Kaynak: ${f}. Yeniden üretmek için: node tools/logo.mjs ${f}\nconst LOGO_SRC='${uri}';\n`);
console.log(`src/data/logo.js güncellendi (${(uri.length / 1024).toFixed(0)} KB)`);
