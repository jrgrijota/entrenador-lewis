// Entrenador de Lewis y geometría · el corrector
// Corrige la ESTRUCTURA, no el dibujo: qué átomo se une con cuál (el esqueleto
// viene dado), el orden de cada enlace y los pares libres de cada átomo.
// Las estructuras buenas no se escriben a mano: se buscan todas las que reparten
// bien los electrones (H con 2, los demás con 8; B, Be y el central de los de
// octeto expandido según la molécula) y se quedan las de menos cargas formales.
// Así cualquier forma resonante vale. En SO2, SO3, SO4²⁻, PO4³⁻ y H2SO4 valen las
// dos maneras (octeto con cargas formales y octeto expandido), con nota.
(function () {
  'use strict';
  var VAL = { H: 1, Be: 2, B: 3, C: 4, Si: 4, N: 5, P: 5, O: 6, S: 6, F: 7, Cl: 7, Br: 7, I: 7, Xe: 8 };
  // Electronegatividad de Pauling
  var EN = { H: 2.20, Be: 1.57, B: 2.04, C: 2.55, Si: 1.90, N: 3.04, P: 2.19, O: 3.44, S: 2.58, F: 3.98, Cl: 3.16, Br: 2.96, I: 2.66, Xe: 2.60 };
  var PER = { H: 1, Be: 2, B: 2, C: 2, N: 2, O: 2, F: 2, Si: 3, P: 3, S: 3, Cl: 3, Br: 4, I: 5, Xe: 5 };
  var NOMBRE = { H: 'hidrógeno', Be: 'berilio', B: 'boro', C: 'carbono', Si: 'silicio', N: 'nitrógeno', P: 'fósforo', O: 'oxígeno', S: 'azufre', F: 'flúor', Cl: 'cloro', Br: 'bromo', I: 'yodo', Xe: 'xenón' };
  // Formas RPECV: [regiones][pares libres del central]
  var RPECV = { 2: { 0: 'lineal' }, 3: { 0: 'trigonal', 1: 'angular' }, 4: { 0: 'tetraedrica', 1: 'piramidal', 2: 'angular' },
    5: { 0: 'bipiramide', 1: 'balancin', 2: 'formaT', 3: 'lineal' }, 6: { 0: 'octaedrica', 1: 'piramideC', 2: 'planoC' } };
  var IDEAL = { 2: 180, 3: 120, 4: 109.5 };
  var RAD = Math.PI / 180;

  function dif(a, b) { var d = Math.abs(((a - b) % 360 + 360) % 360); return d > 180 ? 360 - d : d; }
  function num(x) { return String(x).replace('.', ','); }

  // ---------- Preparar una molécula (se hace una vez) ----------
  function preparar(m) {
    if (m.listo) return m;
    var s = m.at.split(' '), n = s.length, i;
    m.s = s; m.q = m.q || 0;
    // Enlaces (el esqueleto)
    if (!m.en) { m.en = []; if (m.c != null) { for (i = 1; i < n; i++) m.en.push([0, i]); } else m.en.push([0, 1]); }
    // Posiciones del dibujo plano (unidad = un enlace)
    if (!m.pos) {
      m.pos = [];
      if (m.c == null) { m.pos = [[-.5, 0], [.5, 0]]; }
      else {
        var k = n - 1, a2 = m.a2 || { 1: [0], 2: [180, 0], 3: [180, 0, 90], 4: [180, 0, -90, 90], 5: [-90, -18, 54, 126, 198], 6: [-90, -30, 30, 90, 150, 210] }[k];
        m.pos.push([0, 0]);
        for (i = 0; i < k; i++) m.pos.push([Math.cos(a2[i] * RAD), Math.sin(a2[i] * RAD)]);
      }
    }
    m.anillo = n - 1 >= 5 && m.c != null;
    // Vecinos de cada átomo: [vecino, índice del enlace]
    m.vec = s.map(function () { return []; });
    m.en.forEach(function (e, j) { m.vec[e[0]].push([e[1], j]); m.vec[e[1]].push([e[0], j]); });
    // Electrones de valencia
    m.V = s.reduce(function (t, x) { return t + VAL[x]; }, 0) - m.q;
    var grupos = [], visto = {};
    s.forEach(function (x) { if (!visto[x]) { visto[x] = { s: x, n: 0 }; grupos.push(visto[x]); } visto[x].n++; });
    m.calc = grupos.map(function (g) { return g.s + '\u00a0' + VAL[g.s] + (g.n > 1 ? '\u00a0·\u00a0' + g.n : ''); }).join(' + ') + (m.q < 0 ? ' + ' + (-m.q) : m.q > 0 ? ' − ' + m.q : '');
    // Electrones que puede tener cada átomo
    m.permit = s.map(function (x, k) {
      if (x === 'H') return [2];
      var central = k === m.c;
      if (x === 'B' && m.fam === 'inc') return [6, 8];
      if (x === 'Be' && m.fam === 'inc') return [4, 6, 8];
      if (central && PER[x] >= 3 && (m.exp || m.ambas)) return [8, 10, 12];
      return [8];
    });
    // Todas las estructuras posibles y las buenas
    var val = enumerar(m);
    m.validas = val;
    var oct = val.filter(function (e) { return e.cnt.every(function (c) { return c <= 8; }); });
    var exp = val.filter(function (e) { return e.cnt.some(function (c) { return c > 8; }); });
    m.formas = m.ambas ? mejores(oct).concat(mejores(exp)) : mejores(val);
    m.formasOct = m.ambas ? mejores(oct) : null;
    m.formasExp = m.ambas ? mejores(exp) : null;
    // Huecos para los pares libres
    var lpmax = s.map(function (x, k) { return Math.max.apply(null, m.formas.map(function (f) { return f.p[k]; })); });
    m.huecos = s.map(function (x, k) { return huecos(m, k, lpmax[k]); });
    // Geometría del central (o del átomo «sobre»)
    m.sobre = m.c != null ? m.c : m.sobre != null ? m.sobre : null;
    if (m.sobre != null) {
      var f0 = m.formas[0], sig = m.vec[m.sobre].length, lp = f0.p[m.sobre];
      m.reg = sig + lp; m.lpC = lp; m.sig = sig;
      m.formaCalc = (RPECV[m.reg] || {})[lp];
      m.ideal = IDEAL[m.reg] || null;
    } else { m.formaCalc = 'lineal'; }
    m.listo = true;
    return m;
  }

  // Recorre los órdenes de enlace (1-3) y, para cada átomo, sus cuentas permitidas
  function enumerar(m) {
    var s = m.s, n = s.length, ne = m.en.length, res = [];
    var ord = new Array(ne).fill(1);
    function porOrdenes() {
      var bs = new Array(n).fill(0);
      m.en.forEach(function (e, j) { bs[e[0]] += ord[j]; bs[e[1]] += ord[j]; });
      for (var k = 0; k < n; k++) if (s[k] === 'H' && bs[k] !== 1) return;
      var p = new Array(n), cnt = new Array(n);
      (function rec(k, tot) {
        if (k === n) {
          if (tot === m.V) res.push(ficha(m, ord.slice(), p.slice(), cnt.slice(), bs));
          return;
        }
        m.permit[k].forEach(function (t) {
          var lp = (t - 2 * bs[k]) / 2;
          if (lp < 0 || lp !== Math.floor(lp) || lp > 4) return;
          p[k] = lp; cnt[k] = t;
          rec(k + 1, tot + 2 * lp);
        });
      })(0, 2 * ord.reduce(function (a, b) { return a + b; }, 0));
    }
    (function rec(j) {
      if (j === ne) return porOrdenes();
      for (var o = 1; o <= 3; o++) { ord[j] = o; rec(j + 1); }
    })(0);
    return res;
  }
  function ficha(m, o, p, cnt, bs) {
    var fc = m.s.map(function (x, k) { return VAL[x] - 2 * p[k] - bs[k]; });
    var sc = fc.reduce(function (t, x) { return t + Math.abs(x); }, 0);
    var pen = fc.reduce(function (t, x, k) { return t + x * EN[m.s[k]]; }, 0);
    return { o: o, p: p, cnt: cnt, fc: fc, sc: sc, pen: pen };
  }
  function mejores(l) {
    if (!l.length) return [];
    var min = Math.min.apply(null, l.map(function (e) { return e.sc; }));
    var a = l.filter(function (e) { return e.sc === min; });
    var mp = Math.min.apply(null, a.map(function (e) { return e.pen; }));
    return a.filter(function (e) { return e.pen < mp + 1e-6; });
  }

  // Huecos (ángulos, en grados) alrededor de un átomo donde caben pares libres
  function huecos(m, k, lpmax) {
    if (m.s[k] === 'H') return [];
    var P = m.pos, dirs = m.vec[k].map(function (v) { var a = P[v[0]], b = P[k]; return Math.atan2(a[1] - b[1], a[0] - b[0]) / RAD; });
    if (dirs.length === 1) {
      var b = dirs[0], ab = m.anillo ? 65 : 90;
      return [b + 180, b + 180 - ab, b + 180 + ab].map(function (x) { return (x + 360) % 360; });
    }
    var cand = [270, 90, 0, 180, 315, 45, 135, 225], h = [];
    function lejos(a, lista, d) { return lista.every(function (x) { return dif(a, x) >= d; }); }
    cand.forEach(function (a) { if (lejos(a, dirs, 50) && lejos(a, h, 80)) h.push(a); });
    if (h.length < lpmax) cand.forEach(function (a) { if (h.length <= lpmax && h.indexOf(a) < 0 && lejos(a, dirs, 38) && lejos(a, h, 40)) h.push(a); });
    return h;
  }

  // ---------- Cuentas de una estructura del alumno ----------
  // est: { o: [orden de cada enlace], p: [pares libres de cada átomo] }
  function cuentas(m, est) {
    var bs = m.s.map(function () { return 0; });
    m.en.forEach(function (e, j) { bs[e[0]] += est.o[j]; bs[e[1]] += est.o[j]; });
    var cnt = m.s.map(function (x, k) { return 2 * bs[k] + 2 * est.p[k]; });
    var fc = m.s.map(function (x, k) { return VAL[x] - 2 * est.p[k] - bs[k]; });
    var coloc = 2 * est.o.reduce(function (a, b) { return a + b; }, 0) + 2 * est.p.reduce(function (a, b) { return a + b; }, 0);
    return { bs: bs, cnt: cnt, fc: fc, coloc: coloc };
  }
  function igual(a, b) { for (var i = 0; i < a.length; i++) if (a[i] !== b[i]) return false; return true; }
  function esBuena(m, est) { return m.formas.some(function (f) { return igual(f.o, est.o) && igual(f.p, est.p); }); }
  // Estado de cada átomo para la cuenta que se ve en Practicar: ok, bad o neutro (los de regla especial)
  function estadoAtomo(m, k, c) {
    var pm = m.permit[k];
    if (pm.length > 1) return c.cnt[k] > pm[pm.length - 1] || c.cnt[k] < pm[0] ? 'bad' : '';
    return c.cnt[k] === pm[0] ? 'ok' : 'bad';
  }

  function nom(m, k) { return NOMBRE[m.s[k]]; }
  function art(m, k) { return 'el <b>' + m.s[k] + '</b>'; }
  function listaFC(m, fc) {
    // «−1 en dos O», «+1 en el S»: agrupa por carga y elemento
    var g = {}, orden = [];
    var dup = function (k) { return m.c != null && m.s[k] === m.s[m.c] && m.s.filter(function (y) { return y === m.s[k]; }).length > 1; };
    fc.forEach(function (x, k) { if (!x) return; var c = x + '|' + m.s[k] + '|' + (k === m.c); if (!g[c]) { g[c] = { x: x, k: k, n: 0 }; orden.push(c); } g[c].n++; });
    var NUM = ['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'];
    return orden.map(function (c) { var e = g[c], el = '<b>' + m.s[e.k] + '</b>';
      var donde = dup(e.k) ? (e.k === m.c ? 'el ' + el + ' central' : (e.n > 1 ? NUM[e.n] + ' ' + el : 'un ' + el) + ' de fuera') : e.n > 1 ? NUM[e.n] + ' ' + el : art(m, e.k);
      return (e.x > 0 ? '+' : '−') + Math.abs(e.x) + ' en ' + donde; }).join(', ');
  }
  function nombreOrden(o) { return o === 1 ? 'sencillo' : o === 2 ? 'doble' : 'triple'; }

  // ---------- Corregir ----------
  // Devuelve { r: ok|amb|bad, tit, linea, nota, malos: [átomos], pista: { de: átomo con par, enlace } }
  function corregir(m, est) {
    var c = cuentas(m, est), malos = [], i;
    var V = m.V;
    // 1. El H solo puede tener un enlace sencillo
    for (i = 0; i < m.s.length; i++) if (m.s[i] === 'H' && c.cnt[i] !== 2) {
      return { r: 'bad', malos: [i], tit: 'El H solo puede tener 2 electrones', linea: 'El hidrógeno se completa con <b>un enlace sencillo</b> y ningún par libre: su única capa admite 2 electrones.' };
    }
    // 2. ¿Cuántos ha colocado?
    var faltan = m.s.map(function (x, k) { return c.cnt[k] < m.permit[k][0] ? k : -1; }).filter(function (k) { return k >= 0; });
    var sobran = m.s.map(function (x, k) { var pm = m.permit[k]; return c.cnt[k] > pm[pm.length - 1] ? k : -1; }).filter(function (k) { return k >= 0; });
    if (c.coloc > V) {
      return { r: 'bad', malos: sobran, tit: 'Sobran electrones', linea: 'Has colocado <b>' + c.coloc + '</b>, pero ' + (m.q ? 'el ion' : 'la molécula') + ' solo tiene <b>' + V + '</b> electrones de valencia (' + m.calc + '). Quita ' + ((c.coloc - V) / 2 === 1 ? 'un par' : (c.coloc - V) / 2 + ' pares') + '.' };
    }
    if (c.coloc < V) {
      var f2 = (V - c.coloc) / 2;
      var donde = faltan.filter(function (k) { return m.vec[k].length === 1; });
      return { r: 'bad', malos: faltan, tit: 'Faltan electrones por colocar', linea: 'Llevas <b>' + c.coloc + '</b> de <b>' + V + '</b>: te ' + (f2 === 1 ? 'queda un par' : 'quedan ' + f2 + ' pares') + '. ' +
        (donde.length ? '<span class="pista-l"><b>Pista:</b> primero completa los átomos de fuera hasta 8 con pares libres.</span>' : '<span class="pista-l"><b>Pista:</b> los que sobran van como pares libres; empieza por los átomos que no llegan a 8.</span>') };
    }
    // 3. Todos colocados: ¿alguno se pasa?
    if (sobran.length) {
      var k = sobran[0], per = PER[m.s[k]];
      return { r: 'bad', malos: sobran, tit: 'Al ' + nom(m, k) + ' le sobran electrones', linea: 'Alrededor de ' + art(m, k) + ' hay <b>' + c.cnt[k] + '</b>. ' +
        (per === 2 ? 'Los átomos del periodo 2 (C, N, O, F) <b>nunca pasan de 8</b>: solo tienen cuatro orbitales en su capa.' : 'Aquí se queda en <b>' + m.permit[k][m.permit[k].length - 1] + '</b>.') + ' Mueve electrones a los que no llegan.' };
    }
    // 4. ¿Alguno no llega?
    if (faltan.length) {
      var kk = faltan.sort(function (a, b) { return m.vec[b].length - m.vec[a].length; })[0];
      var nv = m.vec[kk].length, txt = describirEnlaces(m, est, kk);
      var pista = null;
      // Un vecino con par libre que pueda pasar al enlace
      var bueno = m.formas[0];
      m.vec[kk].forEach(function (v) { if (!pista && est.p[v[0]] > 0 && m.s[v[0]] !== 'H' && bueno.o[v[1]] > est.o[v[1]]) pista = { de: v[0], enlace: v[1] }; });
      if (!pista) m.vec[kk].forEach(function (v) { if (!pista && est.p[v[0]] > 0 && m.s[v[0]] !== 'H') pista = { de: v[0], enlace: v[1] }; });
      return { r: 'bad', malos: faltan, pista: pista,
        tit: 'Todavía no: al ' + nom(m, kk) + ' le faltan electrones',
        linea: 'Has colocado los ' + V + ', pero alrededor de ' + art(m, kk) + ' solo hay <b>' + c.cnt[kk] + '</b>' + (txt ? ' (' + txt + ')' : '') + ' y necesita <b>' + m.permit[kk][0] + '</b>. ' +
          (pista && nv > 1 ? '<span class="pista-l"><b>Pista:</b> cuando el central no llega a 8, convierte un par libre de un vecino en un enlace más.</span>' : pista ? '<span class="pista-l"><b>Pista:</b> comparte más: convierte un par libre en un enlace doble o triple.</span>' : '<span class="pista-l"><b>Pista:</b> mueve pares libres hasta que cada átomo tenga los suyos.</span>') };
    }
    // 5. Reparto correcto: ¿es la mejor?
    if (esBuena(m, est)) return { r: 'ok', tit: '¡Eso es!', linea: textoBien(m, est, c), nota: notaBien(m, est) };
    var B = m.formas[0];
    // Octeto incompleto completado a la fuerza (B=F)
    for (i = 0; i < m.s.length; i++) if (m.permit[i].length > 1 && m.permit[i][0] < 8 && c.cnt[i] > m.permit[i][0] && m.fam === 'inc') {
      var hal = c.fc.map(function (x, k) { return x > 0 ? k : -1; }).filter(function (k) { return k >= 0; })[0];
      return { r: 'amb', malos: [i], tit: 'Casi: completa el octeto, pero no es la buena',
        linea: 'Así ' + art(m, i) + ' llega a 8, pero deja una carga formal <b>+1</b> sobre ' + (hal != null ? art(m, hal) : 'un vecino') + ', ' + (hal != null && m.s[hal] === 'F' ? 'el elemento más electronegativo' : 'que no comparte un par de buena gana') + '. La estructura buena deja ' + art(m, i) + ' con <b>' + m.permit[i][0] + '</b> electrones: es una excepción al octeto.' };
    }
    return { r: 'amb', malos: [], tit: 'Casi: todos tienen los suyos, pero hay una forma mejor',
      linea: 'Tu estructura deja cargas formales (' + listaFC(m, c.fc) + '). ' + (B.sc === 0 ? 'Se puede repartir sin ninguna: ' : 'Se pueden repartir mejor: ') + 'prueba a cambiar qué enlaces son dobles o triples.' };
  }
  function describirEnlaces(m, est, k) {
    var l = m.vec[k].map(function (v) { return est.o[v[1]]; });
    if (!l.length) return '';
    var n1 = l.filter(function (x) { return x === 1; }).length;
    if (n1 === l.length) return l.length === 1 ? 'un enlace sencillo' : (['', '', 'dos', 'tres', 'cuatro', 'cinco', 'seis'][l.length]) + ' enlaces sencillos';
    return l.map(function (o) { return 'un ' + nombreOrden(o); }).join(', ').replace(/, ([^,]*)$/, ' y $1');
  }
  function textoBien(m, est, c) {
    var V = m.V, t = 'Los <b>' + V + '</b> electrones bien repartidos: ';
    var k = m.sobre != null ? m.sobre : m.c;
    if (k != null) t += art(m, k) + ' con ' + c.cnt[k] + (m.permit[k].length > 1 && c.cnt[k] !== 8 ? ' (' + (c.cnt[k] < 8 ? 'octeto incompleto' : 'octeto expandido') + ')' : '') + ' y los demás completos.';
    else t += 'cada átomo completo.';
    var fc = listaFC(m, c.fc);
    if (fc) t += ' Cargas formales: ' + fc + '.';
    return t;
  }
  function notaBien(m, est) {
    var otras = m.formas.filter(function (f) { return !(igual(f.o, est.o) && igual(f.p, est.p)); });
    if (m.ambas) {
      var esExp = cuentas(m, est).cnt.some(function (x) { return x > 8; });
      return esExp ? 'También vale la forma con octeto y cargas formales: los cálculos actuales dicen que describe mejor el enlace. Muchos libros usan esta, con dobles enlaces, para no poner cargas.'
        : 'También vale la forma con dobles enlaces (el ' + m.s[m.c] + ' pasa de 8). Los cálculos actuales prefieren la tuya: el ' + m.s[m.c] + ' no usa orbitales d.';
    }
    if (otras.length) return 'Hay ' + m.formas.length + ' formas resonantes y cualquiera vale: la molécula real es una mezcla de todas, con los enlaces iguales.';
    return m.nota || '';
  }

  // Comprobar el recuento de electrones
  function corregirElectrones(m, v) {
    v = parseInt(String(v).replace(/\s/g, ''), 10);
    if (isNaN(v)) return null;
    if (v === m.V) return { r: 'ok', tit: '¡Eso es! ' + m.V + ' electrones', linea: m.calc + '\u00a0= <b>' + m.V + '</b>' + (m.q ? ' (' + (m.q < 0 ? 'el ion tiene ' + (-m.q) + (m.q === -1 ? ' electrón de más' : ' electrones de más') : 'al ion le ' + (m.q === 1 ? 'falta un electrón' : 'faltan ' + m.q + ' electrones')) + ')' : '') + '.' };
    var sinQ = m.V + m.q;
    var linea = m.calc + '\u00a0= <b>' + m.V + '</b>.';
    if (m.q && v === sinQ) linea = 'Has contado los átomos, pero no la carga: ' + (m.q < 0 ? 'un anión tiene electrones de más, se <b>suman</b>' : 'un catión ha perdido electrones, se <b>restan</b>') + '. ' + linea;
    else if (m.q && v === m.V + 2 * m.q) linea = 'Cuidado con el signo: ' + (m.q < 0 ? 'en un anión los electrones de más se <b>suman</b>' : 'en un catión se <b>restan</b>') + '. ' + linea;
    else linea = 'Suma los electrones de la última capa de cada átomo (su grupo: 1, 2 o el grupo − 10): ' + linea;
    return { r: 'bad', tit: 'No: son ' + m.V, linea: linea };
  }

  // Elegir el átomo central
  function corregirCentral(m, k) {
    if (k === m.c) return { r: 'ok', tit: 'Central: ' + m.s[k], linea: (m.trampa ? 'Aunque la fórmula empiece por H, ' : '') + 'el central es ' + art(m, k) + (m.s.filter(function (x) { return x !== 'H'; }).length > 2 ? ', el menos electronegativo de los que no son H.' : '.') };
    if (m.s[k] === 'H') return { r: 'bad', tit: 'El H nunca va en medio', linea: 'El H solo forma <b>un enlace</b>: no puede unir a dos átomos. Busca otro.' };
    if (m.s[k] === 'F') return { r: 'bad', tit: 'El F nunca va en medio', linea: 'El flúor, como el H, solo forma un enlace. El central es el menos electronegativo (sin contar el H).' };
    return { r: 'bad', tit: 'Ese no', linea: 'El central suele ser el <b>menos electronegativo</b>, sin contar el H: ' + art(m, m.c) + (EN[m.s[m.c]] < EN[m.s[k]] ? ' (' + num(EN[m.s[m.c]]) + ', frente a ' + num(EN[m.s[k]]) + ' del ' + m.s[k] + ')' : '') + '.' };
  }

  // Pasos del método, para «Ver por qué»
  function metodo(m) {
    var L = [], V = m.V, nb = m.en.length;
    L.push('<b>Cuenta los electrones de valencia:</b> ' + m.calc + '\u00a0= <b>' + V + '</b>.');
    if (m.c != null && m.s.length > 2) L.push('<b>Elige el central:</b> ' + art(m, m.c) + ', el menos electronegativo; el H nunca va en medio.');
    var usados = 2 * nb, quedan = V - usados;
    L.push('<b>Une los átomos</b> con enlaces sencillos: ' + nb + ' · 2 = ' + usados + '. Quedan <b>' + quedan + '</b>.');
    var fuera = 0;
    m.s.forEach(function (x, k) { if (x !== 'H' && m.vec[k].length === 1) fuera += 6; });
    if (m.cs) fuera = 0;
    if (fuera && fuera <= quedan) {
      L.push('<b>Completa los de fuera</b> hasta 8 con pares libres: ' + fuera + '. Quedan <b>' + (quedan - fuera) + '</b>' + (quedan - fuera ? ', que van al central como pares libres.' : '.'));
    } else if (fuera) L.push('<b>Completa los de fuera</b> con los pares que quedan.');
    else L.push('<b>Reparte los que quedan</b> como pares libres hasta completar cada átomo.');
    var B = m.formas[0];
    if (B.o.some(function (o) { return o > 1; })) L.push('<b>Si alguno no llega a 8</b>, convierte pares libres de sus vecinos en enlaces dobles o triples.');
    if (m.fam === 'inc') L.push('<b>Excepción:</b> el ' + m.s[m.c] + ' se queda con ' + B.cnt[m.c] + ': forzar el octeto deja una carga formal positiva en un átomo muy electronegativo.');
    if (m.exp) L.push('<b>Octeto expandido:</b> el ' + m.s[m.c] + ' es del periodo ' + PER[m.s[m.c]] + ' y aquí rodea a ' + B.cnt[m.c] + ' electrones.');
    return L;
  }

  function formaDe(id) { for (var i = 0; i < window.FORMAS.length; i++) if (window.FORMAS[i].id === id) return window.FORMAS[i]; return null; }

  window.MOTOR = { VAL: VAL, EN: EN, PER: PER, NOMBRE: NOMBRE, RPECV: RPECV, IDEAL: IDEAL, preparar: preparar, cuentas: cuentas, corregir: corregir,
    corregirElectrones: corregirElectrones, corregirCentral: corregirCentral, estadoAtomo: estadoAtomo, esBuena: esBuena, metodo: metodo,
    formaDe: formaDe, num: num, dif: dif, nombreOrden: nombreOrden };
})();
