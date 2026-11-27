// Ülke adlarını (TR ve EN dışındaki diller) ICU'dan üretir: src/data/names-i18n.js
// Kullanım: node tools/i18n/names.mjs
import fs from 'node:fs';
import path from 'node:path';
import { loadEngine, ROOT } from '../sim/engine.mjs';
import { XLANGS } from './langs.mjs';
// ICU'nun uzun/resmî biçimleri yerine oyunda kullanılan kısa adlar
const OV = {
  PS: { zh: '巴勒斯坦', es: 'Palestina', it: 'Palestina', ru: 'Палестина', de: 'Palästina', pt: 'Palestina', fr: 'Palestine', hi: 'फ़िलिस्तीन', ar: 'فلسطين' },
  CD: { zh: '刚果（金）', es: 'RD del Congo', it: 'RD del Congo', ru: 'ДР Конго', de: 'DR Kongo', pt: 'RD do Congo', fr: 'RD du Congo', hi: 'कांगो लोकतांत्रिक गणराज्य', ar: 'الكونغو الديمقراطية' },
  CG: { zh: '刚果（布）', es: 'Congo', it: 'Congo', ru: 'Конго', de: 'Kongo', pt: 'Congo', fr: 'Congo', hi: 'कांगो', ar: 'الكونغو' },
  US: { zh: '美国', es: 'EE. UU.', it: 'USA', ru: 'США', de: 'USA', pt: 'EUA', fr: 'États-Unis', hi: 'अमेरिका', ar: 'أمريكا' },
};
const G = loadEngine();
const REG = G.__G.REG;
const out = {};
let miss = [];
for (const l of XLANGS) {
  const dn = new Intl.DisplayNames([l], { type: 'region' });
  out[l] = {};
  for (const r of REG) {
    const iso = (r.iso || '').toUpperCase();
    let n = '';
    if (OV[iso]) n = OV[iso][l];
    else if (/^[A-Z]{2}$/.test(iso)) { try { n = dn.of(iso); } catch { n = ''; } if (n === iso) n = ''; }
    if (n) n = n.replace(/\s*[（(][^)）]*[)）]\s*$/, '').trim();
    if (!n) { if (l === 'zh') miss.push(r.en); continue; }
    out[l][r.en] = n;
  }
}
const body = `// OTOMATİK ÜRETİLDİ: node tools/i18n/names.mjs (Unicode CLDR verisi). Elle düzenlemeyin.\n// TR ve EN adları world haritasındadır; burada eksik olan ülke İngilizce adıyla gösterilir.\nconst REG_I18N=${JSON.stringify(out)};\n`;
fs.writeFileSync(path.join(ROOT, 'src/data/names-i18n.js'), body);
console.log('yazıldı', Object.keys(out).map(l => l + ':' + Object.keys(out[l]).length).join(' '), 'eksik:', miss.join(', '));
