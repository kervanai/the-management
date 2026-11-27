#!/usr/bin/env node
// Geliştirme sunucusu (bağımlılık yok): node tools/serve.mjs [port] [klasör]
// Varsayılan: http://localhost:5173 adresinden proje kökünü (index.html, ayrı kaynak dosyalarla) sunar.
// Telefondan denemek için aynı Wi-Fi ağında http://<bilgisayarın-IP-adresi>:5173 adresini aç.
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
import os from 'node:os';
import { fileURLToPath } from 'node:url';
const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const PORT = +(process.argv[2] || 5173), DIR = path.resolve(ROOT, process.argv[3] || '.');
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript; charset=utf-8', '.css': 'text/css; charset=utf-8', '.json': 'application/json', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
http.createServer((req, res) => {
  let p = decodeURIComponent(new URL(req.url, 'http://x').pathname);
  if (p.endsWith('/')) p += 'index.html';
  const f = path.join(DIR, p);
  if (!f.startsWith(DIR)) { res.writeHead(403); return res.end(); }
  fs.readFile(f, (err, data) => {
    if (err) { res.writeHead(404); return res.end('404'); }
    res.writeHead(200, { 'Content-Type': TYPES[path.extname(f)] || 'application/octet-stream', 'Cache-Control': 'no-store' });
    res.end(data);
  });
}).listen(PORT, () => {
  const ips = Object.values(os.networkInterfaces()).flat().filter(i => i && i.family === 'IPv4' && !i.internal).map(i => i.address);
  console.log(`The Management: http://localhost:${PORT}  (${path.relative(ROOT, DIR) || '.'})`);
  for (const ip of ips) console.log(`  telefondan: http://${ip}:${PORT}`);
});
