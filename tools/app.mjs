#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const www = path.join(ROOT, 'www');
const src = path.join(ROOT, 'dist/index.html');
if (!fs.existsSync(src)) { console.error('önce: npm run build'); process.exit(1); }

fs.rmSync(www, { recursive: true, force: true });
fs.mkdirSync(www, { recursive: true });

// uygulamada servis çalışanı ve web manifesti yok, capacitor.js ise başa eklenir
let html = fs.readFileSync(src, 'utf8');
html = html.replace(/<link rel="manifest"[^>]*>\n?/, '');
html = html.replace('<script>', '<script src="capacitor.js"></script>\n<script>');
fs.writeFileSync(path.join(www, 'index.html'), html);
fs.copyFileSync(path.join(ROOT, 'node_modules/@capacitor/core/dist/capacitor.js'), path.join(www, 'capacitor.js'));

const skip = new Set(['sw.js', 'manifest.webmanifest', 'test.wav', '.gitkeep', 'admin.html']);
const copy = (from, to) => {
  for (const e of fs.readdirSync(from, { withFileTypes: true })) {
    if (skip.has(e.name)) continue;
    const a = path.join(from, e.name), b = path.join(to, e.name);
    if (e.isDirectory()) { fs.mkdirSync(b, { recursive: true }); copy(a, b); }
    else fs.copyFileSync(a, b);
  }
};
fs.mkdirSync(path.join(www, 'public'), { recursive: true });
copy(path.join(ROOT, 'public'), path.join(www, 'public'));

let n = 0, size = 0;
const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => { const p = path.join(d, e.name); if (e.isDirectory()) walk(p); else { n++; size += fs.statSync(p).size; } });
walk(www);
console.log(`www/  ${n} dosya, ${(size / 1048576).toFixed(1)} MB`);
