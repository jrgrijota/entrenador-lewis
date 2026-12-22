// Pruebas del corrector y de los datos: node herramientas/probar-motor.js
'use strict';
globalThis.window = globalThis;
require('../js/moleculas.js');
require('../js/motor.js');
const M = globalThis.MOTOR, MOLS = globalThis.MOLS;
let mal = 0, n = 0;
function ok(c, txt) { n++; if (!c) { mal++; console.log('FALLO', txt); } }
const por = {};
MOLS.forEach(m => { M.preparar(m); por[m.id] = m; });
const est = (m, o, p) => ({ o: o.slice(), p: p.slice() });

// 1. Datos: forma calculada = forma declarada, huecos suficientes, al menos una estructura válida
for (const m of MOLS) {
  ok(m.formaCalc === m.forma, m.id + ': forma ' + m.formaCalc + ' ≠ ' + m.forma);
  ok(m.formas.length > 0, m.id + ': sin estructura aceptada');
  m.formas.forEach(f => f.p.forEach((x, k) => ok(x <= m.huecos[k].length, m.id + ': faltan huecos en ' + m.s[k])));
  // la estructura aceptada se da por buena
  const f = m.formas[0], r = M.corregir(m, est(m, f.o, f.p));
  ok(r.r === 'ok', m.id + ': su propia solución sale ' + r.r);
  ok(M.corregirElectrones(m, m.V).r === 'ok', m.id + ': electrones');
  ok(M.corregirElectrones(m, m.V + 2).r !== 'ok', m.id + ': electrones de más');
  if (m.c != null) ok(M.corregirCentral(m, m.c).r === 'ok', m.id + ': central');
  // Sin ningún par libre ni enlace múltiple (si hacen falta): no puede salir bien
  const vacio = est(m, m.en.map(() => 1), m.s.map(() => 0));
  if (m.V !== 2 * m.en.length) ok(M.corregir(m, vacio).r === 'bad', m.id + ': esqueleto vacío no sale mal');
}

// 2. Electrones de valencia de la mesa
const V = { nh4: 8, oh: 8, co3: 24, no3: 24, so4: 32, h2o: 8, co2: 16, ch4: 8, pcl5: 40, sf6: 48, xef4: 36, i3: 22, h2so4: 32, bf3: 24, o3: 18 };
for (const id in V) ok(por[id] && por[id].V === V[id], id + ': V = ' + (por[id] && por[id].V) + ', esperado ' + V[id]);

// 3. Resonancia: todas las formas valen
const RES = { o3: 2, no3: 3, co3: 3, so2: 3, so3: 4, so4: 7, po4: 5, h2so4: 2 };
for (const id in RES) {
  ok(por[id].formas.length === RES[id], id + ': ' + por[id].formas.length + ' formas, esperadas ' + RES[id]);
  por[id].formas.forEach(f => ok(M.corregir(por[id], est(por[id], f.o, f.p)).r === 'ok', id + ': forma resonante no sale verde'));
}

// 4. Casos de la mesa
// CO2 con enlaces sencillos y C con 4 → «Todavía no» con pista
{ const m = por.co2; const r = M.corregir(m, est(m, [1, 1], [0, 3, 3]));
  ok(r.r === 'bad', 'CO2 sencillo debería ser bad'); }
// BF3: B con 6 correcto; B=F ámbar
{ const m = por.bf3; const b = m.s.indexOf('B'), o1 = m.en.map(() => 1), p1 = m.s.map((s, k) => k === b ? 0 : 3);
  ok(M.corregir(m, est(m, o1, p1)).r === 'ok', 'BF3 con 6 en el B');
  const o2 = o1.slice(); o2[0] = 2; const f = m.en[0][0] === b ? m.en[0][1] : m.en[0][0]; const p2 = p1.slice(); p2[f] = 2;
  ok(M.corregir(m, est(m, o2, p2)).r === 'amb', 'BF3 con B=F debería ser ámbar'); }
// SO4 2− con octeto en el S también vale
{ const m = por.so4; ok(m.formas.some(f => f.o.every(x => x === 1)), 'SO4 2−: falta la forma con octeto'); }
// CO: C≡O con cargas −1/+1
{ const m = por.co; ok(m.formas[0].o[0] === 3, 'CO triple'); }
// H con dos enlaces → bad
{ const m = por.h2o; const o = m.en.map(() => 2); ok(M.corregir(m, est(m, o, m.s.map(() => 0))).r === 'bad', 'H con doble enlace'); }
// Central: H y F nunca
{ ok(M.corregirCentral(por.hocl, por.hocl.s.indexOf('H')).r === 'bad', 'HOCl: H central');
  ok(M.corregirCentral(por.hcn, por.hcn.s.indexOf('N')).r === 'bad', 'HCN: N central'); }

// 5. Polaridad y forma de casos clave
const POL = { co2: false, h2o: true, ccl4: false, ch2cl2: true, bf3: false, nh3: true, sf4: true, xef4: false, pcl5: false, so2: true, so3: false };
for (const id in POL) ok(por[id].polar === POL[id], id + ': polar ' + por[id].polar);
const FORMA = { h2o: 'angular', nh3: 'piramidal', ch4: 'tetraedrica', co2: 'lineal', bf3: 'trigonal', sf4: 'balancin', clf3: 'formaT', xef4: 'planoC', brf5: 'piramideC', pcl5: 'bipiramide', sf6: 'octaedrica', i3: 'lineal' };
for (const id in FORMA) ok(por[id].forma === FORMA[id], id + ': forma ' + por[id].forma + ', esperada ' + FORMA[id]);

console.log(mal ? mal + ' fallos de ' + n : 'OK: ' + n + ' comprobaciones, ' + MOLS.length + ' moléculas');
process.exit(mal ? 1 : 0);
