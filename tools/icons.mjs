#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const dir = path.join(ROOT, 'src/assets/icons');
const files = fs.readdirSync(dir).filter(f => /\.(png|svg|webp)$/i.test(f)).sort();
let css = '.nico{display:block;width:24px;height:24px;background:center/contain no-repeat}\n';
for (const f of files) {
  const ext = path.extname(f).slice(1).toLowerCase(), mime = ext === 'svg' ? 'image/svg+xml' : 'image/' + ext;
  css += `.nico-${path.basename(f, path.extname(f))}{background-image:url(data:${mime};base64,${fs.readFileSync(path.join(dir, f)).toString('base64')})}\n`;
}
css += '@media(max-width:380px){.nico{width:22px;height:22px}}\n';
fs.writeFileSync(path.join(ROOT, 'src/styles/icons.css'), css);
console.log(`src/styles/icons.css: ${files.length} ikon`);
