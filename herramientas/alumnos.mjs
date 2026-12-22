// Prueba con alumnos simulados (escritorio y móvil). Uso: servir la carpeta en http://localhost:8777/ y
// node herramientas/alumnos.mjs   → tabla alumno / qué hace / qué pasa, y errores de consola.
import { createRequire } from 'node:module';
const { chromium } = createRequire(import.meta.url)('playwright');
const URL0 = process.env.URL || 'http://localhost:8777/';
const COMUN = process.env.COMUN || '/home/user/simulacion-comun/';
const b = await chromium.launch();
const filas = [];
async function pagina(movil, q = '') {
  const ctx = await b.newContext(movil ? { viewport: { width: 390, height: 844 }, isMobile: true, hasTouch: true } : { viewport: { width: 1366, height: 768 } });
  const p = await ctx.newPage();
  p.errores = [];
  p.on('pageerror', e => p.errores.push(e.message));
  p.on('console', m => { if (m.type() === 'error' && !/ERR_FAILED|TUNNEL|ERR_INTERNET/.test(m.text())) p.errores.push(m.text()); });
  await p.route('https://gc.zgo.at/**', r => r.abort());
  await p.route('https://simulaciencia.es/simulacion-comun/**', r => r.fulfill({ path: COMUN + r.request().url().split('/simulacion-comun/')[1] }));
  await p.goto(URL0 + q); await p.waitForTimeout(500);
  return p;
}
const sl = (p, ms) => p.waitForTimeout(ms);
const est = p => p.evaluate(() => { const e = APP.ej(), s = e.pasos[e.i]; return { id: e.m.id, t: s && s.t, st: s && s.st, i: e.i, n: e.pasos.length, sub: e.sub, esp: e.esperando, c: e.m.c, V: e.m.V, forma: e.m.forma, polar: e.m.polar, hib: e.m.hib, ang: e.m.ang, ideal: e.m.ideal, reg: e.m.reg, banda: document.getElementById('banda').className.replace('banda', '').trim(), btxt: document.getElementById('banda').textContent.slice(0, 110) }; });
const tocar = async (p, sel) => { const l = await p.$$(sel); if (!l.length) return false; await l[Math.floor(Math.random() * l.length)].click({ force: true }); return true; };
// Responde el paso actual: bien (true), mal (false) o «No lo sé» ('nose')
async function responder(p, modo) {
  const s = await est(p);
  if (!s.t || s.st) return s;
  if (s.esp) { await sl(p, 1400); return s; }
  if (s.t === 'e') { if (modo === 'nose') await p.click('#btn-nose'); else { await p.fill('#entrada', String(modo ? s.V : s.V + 1)); await p.click('#btn-principal'); } await sl(p, 700); }
  else if (s.t === 'c') { const k = modo ? s.c : await p.evaluate(c => [...document.querySelectorAll('.suelto')].map(g => +g.dataset.k).find(k => k !== c), s.c); await p.click('.suelto[data-k="' + k + '"]'); await sl(p, 1100); }
  else if (s.t === 'l') {
    if (modo === 'nose') await p.click('#btn-nose');
    else { if (modo) await p.evaluate(() => { const e = APP.ej(), x = LEWIS.solucion(e.m); e.est.o = x.o; e.est.h = x.h; }); await p.click('#btn-principal'); }
    await sl(p, 350);
  } else {
    if (!(await p.$$('#opciones .opc:not(:disabled)')).length) { await sl(p, 500); return s; }
    let k = 0;
    if (s.t === 'g') k = s.sub === 'reg' ? await p.evaluate(r => [...document.querySelectorAll('#opciones .opc')].findIndex(b => b.textContent.trim().startsWith(String(r))), s.reg) : await p.evaluate(f => [...document.querySelectorAll('#opciones .opc')].findIndex(b => b.dataset.f === f), s.forma);
    else if (s.t === 'a') { const d = s.ang[0] - s.ideal; k = Math.abs(d) < 1 ? 1 : d > 0 ? 0 : 2; }
    else if (s.t === 'p') k = s.polar ? 0 : 1;
    else if (s.t === 'h') k = ['sp', 'sp2', 'sp3'].indexOf(s.hib);
    const ops = await p.$$('#opciones .opc');
    if (!modo) k = (k + 1) % ops.length;
    await ops[k].click(); await sl(p, 350);
  }
  return est(p);
}
async function seguir(p) { const v = await p.evaluate(() => !document.getElementById('btn-principal').hidden); if (v) { await p.click('#btn-principal'); await sl(p, 300); } }
// Hace un ejercicio entero: devuelve los estados de sus pasos
async function ejercicio(p, modo) {
  for (let g = 0; g < 30; g++) {
    const s = await est(p);
    if (s.st && s.i >= s.n - 1) break;
    if (s.st) { await seguir(p); continue; }
    await responder(p, typeof modo === 'function' ? modo(s) : modo);
  }
  return p.evaluate(() => APP.ej().pasos.map(x => x.t + ':' + (x.st || '-')).join(' '));
}
function fila(alumno, hace, pasa, p) { filas.push([alumno, hace, pasa + (p && p.errores.length ? ' · ERRORES: ' + [...new Set(p.errores)].join(' | ') : '')]); }

// 1. Lucía acierta todo, 6 moléculas seguidas
{ const p = await pagina(false); let r = [];
  for (let i = 0; i < 6; i++) { r.push(await ejercicio(p, true)); await seguir(p); }
  const est2 = await p.evaluate(() => document.querySelectorAll('#estante .forma.dom').length);
  fila('Lucía (acierta todo)', '6 ejercicios con todos los pasos bien', `${r.filter(x => !/fallo|:-/.test(x)).length}/6 sin fallos; formas coloreadas en la estantería: ${est2}`, p); }
// 2. Marcos falla todo
{ const p = await pagina(false); const r = [];
  for (let i = 0; i < 4; i++) { const veces = {}; r.push(await ejercicio(p, s => { const k = s.i + s.t + (s.sub || ''); veces[k] = (veces[k] || 0) + 1; return veces[k] <= 2 ? false : s.t === 'l' || s.t === 'e' ? 'nose' : true; })); await seguir(p); }
  fila('Marcos (falla todo)', 'cada paso mal dos veces; luego «No lo sé» o lo bueno', `todos terminan: ${r.every(x => !/:-/.test(x))}; ejemplo «${r[0]}»`, p); }
// 3. Sara pulsa «No lo sé» en todo
{ const p = await pagina(false); await p.evaluate(() => APP.probar('co2'));
  const r = await ejercicio(p, 'nose'); const s = await est(p);
  const sol = await p.evaluate(() => !!document.querySelector('#porque:not([hidden])') || /Solución|Así se dibuja/.test(document.getElementById('banda').textContent));
  fila('Sara («No lo sé»)', 'CO₂: «No lo sé» en electrones y en el dibujo', `pasos ${r}; ve la solución: ${sol}`, p); }
// 4. Leo toca enlaces y huecos sin parar (100 toques al azar) y deshace
{ const p = await pagina(false, '?pasos=0'); await p.evaluate(() => APP.probar('so2'));
  for (let g = 0; g < 12 && (await est(p)).t !== 'l'; g++) await responder(p, true);
  for (let i = 0; i < 100; i++) await tocar(p, Math.random() < .5 ? '#dib .zona' : '#dib .zona-h');
  for (let i = 0; i < 30; i++) await p.click('#b-deshacer').catch(() => {});
  await p.click('#b-reiniciar'); await p.click('#btn-principal'); await sl(p, 300);
  const s = await est(p);
  fila('Leo (toca todo)', 'SO₂: 100 toques al azar en enlaces y huecos, 30 «Deshacer», «Empezar de nuevo» y Comprobar', `banda «${s.banda}»: ${s.btxt}`, p); }
// 5. Ana gira la molécula, quita los pares, ángulo y dipolos
{ const p = await pagina(false, '?tipos=lewis,geo,ang,polar'); await p.evaluate(() => APP.probar('nh3'));
  await ejercicio(p, true);
  const box = await (await p.$('#d3')).boundingBox();
  await p.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await p.mouse.down(); await p.mouse.move(box.x + box.width / 2 + 200, box.y + box.height / 2 + 60, { steps: 8 }); await p.mouse.up();
  const cuenta = () => p.evaluate(() => [document.querySelectorAll('#d3 .lobulo').length, document.querySelectorAll('#d3 .arco').length, document.querySelectorAll('#d3 .mu').length].join('/'));
  const v0 = await cuenta();
  await p.click('#v-quitar'); await p.click('#v-angulo'); await p.click('#v-dipolos'); await p.focus('#d3'); for (let i = 0; i < 6; i++) await p.keyboard.press('ArrowLeft');
  const v1 = await cuenta(); await p.click('#v-pares'); await p.click('#v-angulo'); await p.click('#v-dipolos'); const v2 = await cuenta();
  fila('Ana (juega con el 3D)', 'NH₃: arrastra, flechas, «Quitar los pares», Ángulo y Dipolos (apaga y enciende)', `lóbulos/arco/μ: al empezar ${v0}, apagados ${v1}, otra vez ${v2}`, p); }
// 6. Hugo hace el reto entero y luego otro
{ const p = await pagina(false); await p.click('button:has-text("Reto")'); await sl(p, 500);
  for (let i = 0; i < 10; i++) { await ejercicio(p, s => Math.random() < .8); await seguir(p); }
  const t = await p.evaluate(() => document.getElementById('enunciado').textContent);
  await p.click('#btn-principal'); await sl(p, 400);
  const t2 = await p.evaluate(() => document.getElementById('p-tipo').textContent);
  fila('Hugo (Reto)', '10 moléculas (80 % bien) y «Otro reto»', `final: «${t.slice(0, 70)}»; luego: ${t2}`, p); }
// 7. Profe en Clase: 4 equipos, reloj, destapar, 3D, siguiente
{ const p = await pagina(false); await p.click('button:has-text("Clase")'); await sl(p, 500);
  await p.click('#c-reloj').catch(() => {}); await sl(p, 1200);
  await p.click('#c-destapar'); await sl(p, 500); await p.click('#c-destapar'); await sl(p, 1500);
  const v = await p.evaluate(() => ({ d3: !document.getElementById('d3').hasAttribute('hidden'), bolas: document.querySelectorAll('#d3 circle').length }));
  for (let i = 0; i < 3; i++) await p.click('#equipos .mas >> nth=1');
  await p.click('#c-siguiente'); await sl(p, 500);
  const pts = await p.evaluate(() => document.querySelectorAll('#equipos .equipo')[1].textContent);
  fila('Profe (Clase)', 'reloj, Destapar, Ver en 3D, +3 al equipo 2, Siguiente', `3D visible ${v.d3} (${v.bolas} círculos); equipo 2: «${pts.trim().slice(0, 20)}»`, p); }
// 8. Profe en Hoja: 16 moléculas, solo Lewis, imprimir sin que salte nada
{ const p = await pagina(false); await p.click('button:has-text("Hoja")'); await sl(p, 700);
  await p.click('#h-mas'); await p.click('#h-mas'); await sl(p, 500);
  const n = await p.evaluate(() => document.querySelectorAll('.a4').length);
  fila('Profe (Hoja)', '16 moléculas, modelos A y B, soluciones', `${n} páginas A4 en la vista`, p); }
// 9. Iones y dos centros con las familias puestas por enlace
{ const p = await pagina(false, '?fam=ion,dos&tipos=lewis,geo,polar'); const r = [];
  for (let i = 0; i < 5; i++) { r.push((await est(p)).id + ' ' + await ejercicio(p, true)); await seguir(p); }
  fila('Enlace del profe (iones y dos centros)', '?fam=ion,dos: 5 ejercicios bien', r.join(' / '), p); }
// 10. Nadia en el móvil: todo bien, en dos toques
{ const p = await pagina(true); const r = [];
  for (let i = 0; i < 4; i++) { r.push(await ejercicio(p, true)); await seguir(p); }
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  fila('Nadia (móvil, bien)', '4 ejercicios en 390 px', `sin pasos colgados: ${r.every(x => !/:-/.test(x))}; ancho de página ${ancho}px`, p); }
// 11. Iker en el móvil: falla, abre el porqué y toca al azar
{ const p = await pagina(true); await p.evaluate(() => APP.probar('hcn'));
  await ejercicio(p, s => s.t === 'l' ? false : true);
  const ver = await p.$('#btn-ver'); if (ver) await ver.click();
  for (let i = 0; i < 40; i++) await tocar(p, '#dib .zona-h, #dib .zona');
  const pq = await p.evaluate(() => !document.getElementById('porque').hidden);
  const ancho = await p.evaluate(() => document.documentElement.scrollWidth);
  fila('Iker (móvil, falla)', 'HCN: Lewis sin tocar, «Ver por qué», 40 toques', `porqué abierto: ${pq}; ancho ${ancho}px`, p); }
// 12. Teclado solo (Tab, Intro, espacio)
{ const p = await pagina(false); await p.evaluate(() => APP.probar('h2o'));
  await p.fill('#entrada', '8'); await p.keyboard.press('Enter'); await sl(p, 700);
  await p.focus('.suelto[data-k="0"]'); await p.keyboard.press('Enter'); await sl(p, 1100);
  for (let i = 0; i < 6; i++) { await p.keyboard.press('Tab'); await p.keyboard.press('Space'); }
  await p.keyboard.press('Enter'); await sl(p, 300);
  const s = await est(p);
  fila('Teclado', 'H₂O: Intro, Tab y espacio en los huecos, Intro', `banda «${s.banda}»: ${s.btxt.slice(0, 60)}`, p); }
// 13. Cambios locos de pestaña a mitad de ejercicio y recarga
{ const p = await pagina(false); await responder(p, true);
  for (const t of ['Reto', 'Clase', 'Hoja', 'Practicar', 'Reto', 'Practicar']) { await p.click('button:has-text("' + t + '")'); await sl(p, 250); }
  await p.reload(); await sl(p, 600);
  const s = await est(p);
  fila('Pestañas locas', 'cambia 6 veces de modo a mitad de ejercicio y recarga', `vuelve a un ejercicio de tipo ${s.t}`, p); }
// 14. Todas las familias y tipos: 8 ejercicios con un 70 % de aciertos
{ const p = await pagina(false, '?fam=sen,dob,ion,res,inc,exp,dos&tipos=lewis,geo,ang,polar,hib'); const r = [];
  for (let i = 0; i < 8; i++) { r.push((await est(p)).id); await ejercicio(p, () => Math.random() < .7); await seguir(p); }
  fila('Todo marcado', '8 ejercicios con un 70 % de aciertos', r.join(', '), p); }

console.log('| Alumno | Qué hace | Qué pasa |\n|---|---|---|');
for (const f of filas) console.log('| ' + f.join(' | ') + ' |');
await b.close();
