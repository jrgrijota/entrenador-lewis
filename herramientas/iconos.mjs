// Iconos de la aplicación instalable a partir de favicon.svg: node herramientas/iconos.mjs
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
import { readFileSync } from 'fs';
const svg = readFileSync(new URL('../favicon.svg', import.meta.url), 'utf8');
const b = await chromium.launch(), p = await b.newPage();
for (const [n, t, mascara] of [['icono-192', 192], ['icono-512', 512], ['icono-apple-180', 180, true], ['icono-mascara-512', 512, true]]) {
  await p.setViewportSize({ width: t, height: t });
  const dentro = mascara ? svg.replace('<rect x="1.2" y="1.2" width="37.6" height="37.6" rx="11" fill="#1f5d8c" stroke="#071a2b" stroke-width="2.4"/>', '<rect width="40" height="40" fill="#1f5d8c"/>').replace('viewBox="0 0 40 40"', 'viewBox="-4 -4 48 48"').replace('<rect width="40"', '<rect x="-4" y="-4" width="48" height="48"') : svg;
  await p.setContent(`<style>html,body{margin:0;background:transparent}svg{width:${t}px;height:${t}px;display:block}</style>${dentro}`);
  await p.screenshot({ path: new URL(`../app/${n}.png`, import.meta.url).pathname, omitBackground: !mascara });
}
await b.close();
