#!/usr/bin/env node
// The Management - derleme aracı (bağımlılık yok)
//  node tools/build.mjs          -> index.html'i manifest'e göre günceller ve dist/ altında tek dosyalık oyunu üretir
//  node tools/build.mjs --check  -> yalnızca index.html'in manifest ile uyumlu olup olmadığını kontrol eder
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const rd = p => fs.readFileSync(path.join(ROOT, p), 'utf8');
const man = JSON.parse(rd('src/manifest.json'));
const pkg = JSON.parse(rd('package.json'));
const body = rd('src/body.html').trimEnd();

const block = (html, name, inner) => {
  const re = new RegExp(`(<!-- ${name}:start -->)[\\s\\S]*?(<!-- ${name}:end -->)`);
  if (!re.test(html)) throw new Error(`index.html içinde ${name} işaretleri yok`);
  return html.replace(re, `$1\n${inner}\n$2`);
};

// 1) geliştirme sayfası: ayrı dosyaları sırayla yükler (file:// ile de çalışır)
let dev = rd('index.html');
dev = block(dev, 'styles', man.css.map(p => `<link rel="stylesheet" href="${p}">`).join('\n'));
dev = block(dev, 'body', body);
dev = block(dev, 'scripts', man.js.map(p => `<script src="${p}"></script>`).join('\n'));
if (process.argv.includes('--check')) {
  if (dev !== rd('index.html')) { console.error('index.html güncel değil: node tools/build.mjs çalıştırın'); process.exit(1); }
  console.log('index.html güncel'); process.exit(0);
}
fs.writeFileSync(path.join(ROOT, 'index.html'), dev);

// 2) tek dosya: bütün CSS ve JS satır içine alınır
const css = man.css.map(p => `/* ${p} */\n` + rd(p)).join('\n');
const js = man.js.map(p => (p.startsWith('src/data/') ? `// ${p}\n` : `// ===== ${p} =====\n`) + rd(p)).join('\n');
const stamp = `<!-- The Management v${pkg.version} · ${new Date().toISOString().slice(0, 10)} · tek dosyalık sürüm, kaynak: src/ -->`;
let one = rd('index.html');
one = one.replace(/<!-- styles:start -->[\s\S]*?<!-- styles:end -->/, `<style>\n${css}\n</style>`);
one = one.replace(/<!-- body:start -->\n([\s\S]*?)\n<!-- body:end -->/, '$1');
one = one.replace(/<!-- scripts:start -->[\s\S]*?<!-- scripts:end -->/, () => `<script>\n${js}\n</script>`);
one = one.replace('<!DOCTYPE html>', '<!DOCTYPE html>\n' + stamp);
// tek dosya kendi klasöründeki public/ dosyalarına bakar (GitHub Pages ve dist/ içinde aynı düzen)
const out = path.join(ROOT, 'dist');
fs.mkdirSync(out, { recursive: true });
fs.writeFileSync(path.join(out, 'index.html'), one);
// tek başına paylaşılan dosya: müzik dosyaları data URI olarak gömülür (yanında public/ klasörü olmadan da çalar)
const standalone = one.replace(/src:'(public\/music\/[^']+\.mp3)'/g, (m, f) =>
  fs.existsSync(path.join(ROOT, f)) ? `src:'data:audio/mpeg;base64,${fs.readFileSync(path.join(ROOT, f)).toString('base64')}'` : m);
fs.writeFileSync(path.join(out, 'The_Management.html'), standalone);
// PWA dosyaları
const copy = (src, dst) => { fs.mkdirSync(path.dirname(dst), { recursive: true }); fs.copyFileSync(src, dst); };
const walk = d => fs.readdirSync(d, { withFileTypes: true }).flatMap(e => e.isDirectory() ? walk(path.join(d, e.name)) : [path.join(d, e.name)]);
if (fs.existsSync(path.join(ROOT, 'public')))
  for (const f of walk(path.join(ROOT, 'public'))) copy(f, path.join(out, path.relative(ROOT, f)));
if (fs.existsSync(path.join(ROOT, 'public/sw.js'))) {
  // servis çalışanı dist kökünden yayınlanmalı (kapsam = site kökü)
  const sw = rd('public/sw.js').replace('__VERSION__', pkg.version + '-' + Date.now().toString(36));
  fs.writeFileSync(path.join(out, 'sw.js'), sw);
}
console.log(`dist/index.html  ${(one.length / 1024).toFixed(0)} KB  (${man.js.length} js, ${man.css.length} css) · The_Management.html ${(standalone.length / 1024).toFixed(0)} KB`);
