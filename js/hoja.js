// Entrenador de Lewis y geometría · Hoja imprimible
// Huecos para dibujar el Lewis y, si se quiere, líneas para la forma, la polaridad
// y la hibridación. Mismo código → misma hoja con las familias marcadas. A y B
// con moléculas distintas si hay bastantes. Soluciones aparte, con los dibujos.
(function () {
  'use strict';
  var $ = function (id) { return document.getElementById(id); };
  var A = window.APP, LW = window.LEWIS, MO = window.MOTOR;
  var LETRAS = 'ABCDEFGHJKLMNPQRSTUVWXYZ';
  var op = { n: 8, ab: true, sol: true, codigo: '', sec: 'todo' };
  var SECS = [['todo', 'Lewis, forma y más'], ['lewis', 'Solo Lewis']];
  (function () {
    var q = new URLSearchParams(location.search);
    if (q.get('n')) op.n = Math.max(4, Math.min(16, Math.round(+q.get('n') / 4) * 4 || 8));
    if (['todo', 'lewis'].indexOf(q.get('sec')) >= 0) op.sec = q.get('sec');
    if (/^[A-Z]{4}$/i.test(q.get('codigo') || '')) op.codigo = q.get('codigo').toUpperCase();
  })();
  function nuevoCodigo() { var s = ''; for (var i = 0; i < 4; i++) s += LETRAS[Math.floor(Math.random() * LETRAS.length)]; return s; }
  if (!op.codigo) op.codigo = nuevoCodigo();
  function azar(semilla) { // mulberry32
    var h = 1779033703; for (var i = 0; i < semilla.length; i++) { h = Math.imul(h ^ semilla.charCodeAt(i), 3432918353); h = h << 13 | h >>> 19; }
    var a = h >>> 0;
    return function () { a |= 0; a = a + 0x6D2B79F5 | 0; var t = Math.imul(a ^ a >>> 15, 1 | a); t = t + Math.imul(t ^ t >>> 7, 61 | t) ^ t; return ((t ^ t >>> 14) >>> 0) / 4294967296; };
  }
  function barajar(l, r) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = Math.floor(r() * (i + 1)), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  function pool() { return A.moleculas(); }
  function modelos() {
    var el = pool(), r = azar(op.codigo + ':' + el.map(function (m) { return m.id; }).join('.') + ':' + op.n), lista = barajar(el, r), res = [];
    for (var k = 0; k < (op.ab ? 2 : 1); k++) {
      var desde = lista.length >= 2 * op.n ? k * op.n : 0, base = desde ? lista.slice(desde) : barajar(el, r);
      res.push({ letra: 'AB'[k], l: base.slice(0, Math.min(op.n, base.length)) });
    }
    return res;
  }
  function preguntas(m) {
    var t = A.cfg.tipos, l = [];
    if (op.sec === 'lewis') return l;
    if (m.s.length > 2 && t.geo) l.push(['Forma', 'larga']);
    if (t.ang && m.ang && m.s.length > 2 && m.reg <= 4) l.push(['Ángulo ' + m.ang[1] + ' (¿>, = o < ' + MO.num(m.ideal) + '°?)', 'corta']);
    if (t.polar && m.polar != null) l.push(['¿Polar?', 'corta']);
    if (t.hib && m.hib && m.s.length > 2) l.push(['Hibridación ' + (m.sobreTxt ? 'de ' + m.sobreTxt.replace(/^el /, '') : 'del ' + m.s[m.c]), 'corta']);
    return l;
  }
  function cabecera(mo, tit) {
    return '<div class="a4-cab"><div><b>' + tit + '</b><span>Entrenador de Lewis y geometría · simulaciencia.es</span></div><div class="a4-cod">' + (op.ab ? 'Modelo ' + mo.letra + ' · ' : '') + 'código ' + op.codigo + '</div></div>';
  }
  function pagina(mo) {
    var conPreg = op.sec !== 'lewis';
    var h = '<div class="a4">' + cabecera(mo, 'Estructuras de Lewis' + (conPreg ? ' y geometría' : '')) + '<div class="a4-alumno"><span>Nombre:</span><span>Curso:</span><span>Fecha:</span></div>';
    h += '<p class="a4-instr">Dibuja la estructura de Lewis de cada molécula o ion: todos los pares libres y, en los iones, los corchetes con su carga.' + (conPreg ? ' Después contesta lo que se pide debajo.' : '') + '</p>';
    var tc = A.cfg.tipos, muchas = conPreg && (tc.ang || tc.hib);
    h += '<ol class="a4-mols' + (conPreg ? '' : ' solo') + (muchas ? ' muchas' : '') + '">' + mo.l.map(function (m, i) {
      var pr = preguntas(m);
      return '<li><div class="a4-mol"><span class="n">' + (i + 1) + '.</span><b>' + m.f + '</b><span class="ve">e⁻ de valencia: <i></i></span></div><div class="a4-dib"></div>' +
        (pr.length ? '<div class="a4-preg">' + pr.map(function (p) { return '<span class="' + p[1] + '">' + p[0] + ': <i></i></span>'; }).join('') + '</div>' : '') + '</li>';
    }).join('') + '</ol>';
    return h + '</div>';
  }
  function solucionTxt(m) {
    var l = ['<b>' + m.V + ' e⁻</b>'];
    if (op.sec !== 'lewis') {
      var t = A.cfg.tipos;
      if (m.s.length > 2 && t.geo) l.push(A.formaN(m.forma).toLowerCase() + (m.sobreTxt ? ' (' + m.sobreTxt.replace(/^el /, '') + ')' : ''));
      if (t.ang && m.ang && m.s.length > 2 && m.reg <= 4) l.push(MO.num(m.ang[0]) + '°');
      if (t.polar && m.polar != null) l.push(m.polar ? 'polar' : 'apolar');
      if (t.hib && m.hib && m.s.length > 2) l.push(A.hibN(m.hib));
    }
    var extra = m.formas.length > 1 && !m.ambas ? 'cualquier forma resonante vale' : m.ambas ? 'vale también con octeto expandido' : m.fam === 'inc' ? 'octeto incompleto' : '';
    return l.join(' · ') + (extra ? '<br><small>' + extra + '</small>' : '');
  }
  function soluciones(ms) {
    var todas = [];
    ms.forEach(function (mo) { mo.l.forEach(function (m, i) { todas.push({ mo: mo, m: m, i: i }); }); });
    var porPag = 12, pags = [];
    for (var k = 0; k < todas.length; k += porPag) pags.push(todas.slice(k, k + porPag));
    return pags.map(function (pg, ip) {
      var h = '<div class="a4 sol">' + cabecera(ms[0], 'Soluciones' + (pags.length > 1 ? ' (' + (ip + 1) + ' de ' + pags.length + ')' : '')) + '<div class="sol-rej">', letra = null;
      pg.forEach(function (x) {
        if (op.ab && x.mo.letra !== letra) { letra = x.mo.letra; h += '<h3 class="sol-h">Modelo ' + letra + '</h3>'; }
        var m = x.m, f = m.ambas ? m.formasOct[0] : m.formas[0];
        h += '<div class="sol-c"><div class="sol-t"><span class="n">' + (x.i + 1) + '.</span><b>' + m.f + '</b></div>' + LW.aTexto(m, f, 230, m.s.length > 3 || m.q ? 120 : 84, { maxR: 17, maxU: 58, pad: 4, cargas: f.fc, id: 'h' + x.mo.letra + x.i, dativo: A.cfg.dativo }) + '<div class="sol-r">' + solucionTxt(m) + '</div></div>';
      });
      return h + '</div>' + (ip === pags.length - 1 ? '<p class="nota-sol">Corregid la estructura, no el dibujo: da igual dónde estén los pares, cuenta cuántos tiene cada átomo. Las cargas formales (en círculo) no hace falta pedirlas.</p>' : '') + '</div>';
    }).join('');
  }

  function pintar() {
    $('h-n').textContent = op.n;
    $('h-reparto').textContent = op.n + ' moléculas · ' + (op.n / 8 > 1 ? op.n / 8 + ' páginas' : 'una página') + ' por modelo';
    $('h-seg').innerHTML = SECS.map(function (x) { return '<button type="button" role="radio" aria-checked="' + (op.sec === x[0]) + '" data-s="' + x[0] + '"' + (op.sec === x[0] ? ' class="on"' : '') + '>' + x[1] + '</button>'; }).join('');
    $('h-seg').querySelectorAll('button').forEach(function (b) { b.onclick = function () { op.sec = b.dataset.s; pintar(); }; });
    $('h-codigo').value = op.codigo;
    [['h-ab', 'ab'], ['h-sol', 'sol']].forEach(function (x) { $(x[0]).setAttribute('aria-checked', String(op[x[1]])); });
    var ms = modelos(), h = '';
    ms.forEach(function (mo) { for (var k = 0; k < mo.l.length; k += 8) h += pagina({ letra: mo.letra, l: mo.l.slice(k, k + 8) }); });
    if (op.sol) h += soluciones(ms);
    var n = pool().length, aviso = n < op.n ? '<p class="hoja-aviso">Con ' + n + ' moléculas en las familias marcadas no da para ' + op.n + ' distintas: la hoja tiene menos' + (op.ab ? ' y A y B repiten' : '') + '.</p>' : (op.ab && n < 2 * op.n ? '<p class="hoja-aviso">A y B comparten algunas moléculas (en orden distinto): marca más familias para que no se repitan.</p>' : '');
    $('h-paginas').innerHTML = aviso + h;
    // Numeración seguida entre las páginas de un mismo modelo
    var k2 = 0, prev = null;
    $('h-paginas').querySelectorAll('.a4:not(.sol)').forEach(function (pg) {
      var cod = pg.querySelector('.a4-cod').textContent;
      if (cod !== prev) { k2 = 0; prev = cod; }
      pg.querySelectorAll('.a4-mol .n').forEach(function (s) { s.textContent = (++k2) + '.'; });
    });
  }
  $('h-menos').onclick = function () { op.n = Math.max(4, op.n - 4); pintar(); };
  $('h-mas').onclick = function () { op.n = Math.min(16, op.n + 4); pintar(); };
  [['h-ab', 'ab'], ['h-sol', 'sol']].forEach(function (x) { $(x[0]).onclick = function () { op[x[1]] = !op[x[1]]; pintar(); }; });
  $('h-dado').onclick = function () { op.codigo = nuevoCodigo(); pintar(); };
  $('h-codigo').oninput = function () { var v = $('h-codigo').value.toUpperCase().replace(/[^A-Z]/g, ''); if (v.length === 4) { op.codigo = v; pintar(); } };
  $('h-imprimir').onclick = function () { window.print(); };
  $('h-enlace').onclick = function () {
    var u = window.ENLACE_CLASE().replace(/&modo=\w+/, '') + '&modo=hoja&codigo=' + op.codigo + '&n=' + op.n + (op.sec !== 'todo' ? '&sec=' + op.sec : '');
    if (navigator.clipboard) navigator.clipboard.writeText(u);
    $('h-enlace').textContent = '¡Copiado!'; setTimeout(function () { $('h-enlace').textContent = 'Copiar enlace'; }, 1800);
  };
  window.HOJA = { pintar: pintar };
  if (document.body.classList.contains('en-hoja')) pintar();
})();
