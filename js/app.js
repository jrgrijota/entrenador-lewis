// Entrenador de Lewis y geometría · la aplicación (Practicar, Reto y Clase; la Hoja está en hoja.js)
(function () {
  'use strict';
  var MO = window.MOTOR, LW = window.LEWIS, D3 = window.M3D, MOLS = window.MOLS, FAMS = window.FAMILIAS, FORMAS = window.FORMAS;
  var $ = function (id) { return document.getElementById(id); };
  function ocultar(e, si) { if (si) e.setAttribute('hidden', ''); else e.removeAttribute('hidden'); }
  var CLAVE = 'entrenador-lewis';
  var MOVIL = function () { return window.innerWidth <= 760; };
  var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
  MOLS.forEach(MO.preparar);
  var POR_ID = {}; MOLS.forEach(function (m) { POR_ID[m.id] = m; });

  // ---------- Tipos de ejercicio ----------
  var TIPOS = [
    { id: 'lewis', n: 'Estructura de Lewis', d: 'Dibújala con enlaces y pares', p: 'ESTRUCTURA DE LEWIS' },
    { id: 'geo', n: 'Geometría', d: 'Forma de la molécula (RPECV)', p: 'GEOMETRÍA' },
    { id: 'ang', n: 'Ángulo', d: '¿Mayor o menor que…?', p: 'ÁNGULO' },
    { id: 'polar', n: '¿Es polar?', d: 'Suma de dipolos de enlace', p: '¿ES POLAR?' },
    { id: 'hib', n: 'Hibridación', d: 'sp, sp², sp³ · Bachillerato', p: 'HIBRIDACIÓN' }
  ];
  var TIPO = {}; TIPOS.forEach(function (t) { TIPO[t.id] = t; });
  var PASO_TIPO = { e: 'lewis', c: 'lewis', l: 'lewis', g: 'geo', a: 'ang', p: 'polar', h: 'hib' };
  var NOMBRE_PASO = { l: 'Lewis', g: 'Forma', a: 'Ángulo', p: '¿Es polar?', h: 'Hibridación' };

  // ---------- Estado ----------
  var cfg = { tipos: { lewis: 1, geo: 1, polar: 1 }, fam: { sen: 1, dob: 1, ion: 1 }, dativo: false, siempre: false };
  var prog = { m: {}, racha: 0, mejor: 0, rE: 0, rC: 0 };
  function guardar() { try { localStorage.setItem(CLAVE + '-cfg', JSON.stringify(cfg)); localStorage.setItem(CLAVE + '-progreso', JSON.stringify(prog)); } catch (e) { /* nada */ } }
  (function cargar() {
    try {
      var c = JSON.parse(localStorage.getItem(CLAVE + '-cfg')), p = JSON.parse(localStorage.getItem(CLAVE + '-progreso'));
      if (c && c.tipos && c.fam) cfg = Object.assign(cfg, c);
      if (p && p.m) prog = Object.assign(prog, p);
    } catch (e) { /* nada */ }
    var q = new URLSearchParams(location.search);
    if (q.get('tipos')) { var t = {}; q.get('tipos').split(',').forEach(function (x) { if (TIPO[x]) t[x] = 1; }); if (Object.keys(t).length) cfg.tipos = t; }
    if (q.get('fam')) { var f = {}; q.get('fam').split(',').forEach(function (x) { if (FAMS.some(function (y) { return y.id === x; })) f[x] = 1; }); if (Object.keys(f).length) cfg.fam = f; }
    if (q.get('dativo')) cfg.dativo = q.get('dativo') === '1';
    if (q.get('pasos')) cfg.siempre = q.get('pasos') === '1';
  })();
  function nivel(id) { return prog.m[id] || 0; }
  function dominada(id) { return nivel(id) >= 2; }

  // ---------- Modo y ejercicio ----------
  var modo = 'practicar', reto = null, clase = { equipos: [0, 0, 0, 0], n: 4, fase: 0 };
  var ej = null, recientes = [], repaso = [], cuenta = 0, vista3 = null, ultimoDib = null, porqueAbierto = false;

  function pasosDe(m, conLewis) {
    var l = [], t = cfg.tipos, varios = m.s.length > 2;
    if (t.lewis && conLewis !== false) {
      if (cfg.siempre || prog.rE < 3) l.push('e');
      if (m.c != null && varios && (cfg.siempre || prog.rC < 3 || m.trampa)) l.push('c');
      l.push('l');
    }
    if (t.geo && varios) l.push('g');
    if (t.ang && varios && m.ang && m.reg <= 4) l.push('a');
    if (t.polar && m.polar != null) l.push('p');
    if (t.hib && varios && m.hib) l.push('h');
    return l;
  }
  function candidatas() {
    return MOLS.filter(function (m) { return cfg.fam[m.fam] && pasosDe(m).filter(function (p) { return p !== 'e' && p !== 'c'; }).length; });
  }
  function azar(n) { return Math.floor(Math.random() * n); }
  function barajar(l) { l = l.slice(); for (var i = l.length - 1; i > 0; i--) { var j = azar(i + 1), t = l[i]; l[i] = l[j]; l[j] = t; } return l; }

  function siguiente() {
    var l = candidatas();
    if (!l.length) { cfg.tipos.lewis = 1; cfg.fam.sen = 1; guardar(); pintarLado(); l = candidatas(); }
    cuenta++;
    var m = null;
    for (var i = 0; i < repaso.length; i++) if (repaso[i].en <= cuenta && cfg.fam[repaso[i].m.fam]) { m = repaso[i].m; repaso.splice(i, 1); break; }
    if (!m) {
      var pesos = l.map(function (x) { return recientes.indexOf(x.id) >= 0 ? 0 : Math.pow(5 - nivel(x.id), 2); });
      var tot = pesos.reduce(function (a, b) { return a + b; }, 0);
      if (!tot) m = l[azar(l.length)];
      else { var r = Math.random() * tot; for (i = 0; i < l.length; i++) { r -= pesos[i]; if (r <= 0) { m = l[i]; break; } } if (!m) m = l[l.length - 1]; }
    }
    recientes.push(m.id); if (recientes.length > Math.min(4, l.length - 1)) recientes.shift();
    empezar(m);
  }
  function empezar(m) {
    var pasos = pasosDe(m);
    ej = { m: m, pasos: pasos.map(function (t) { return { t: t, st: '' }; }), i: 0, fallo: false, est: vacia(m), hist: [], d3: false, sub: null, terminado: false, intentos: 0 };
    if (!cfg.tipos.lewis) ej.est = LW.solucion(m);
    if (modo === 'clase') ej.pasos = [];
    ultimoDib = null;
    cerrarPorque();
    pararVista();
    mostrar();
  }
  function vacia(m) { return { o: m.en.map(function () { return 1; }), h: m.s.map(function () { return []; }) }; }
  function paso() { return ej && ej.pasos[ej.i]; }
  function estAlumno() { return LW.estDeHuecos(ej.m, ej.est); }

  // ---------- Textos ----------
  function fHTML(m) { return '<span class="f">' + m.f + '</span>'; }
  function del(m) { return (m.q ? 'del ion ' : 'del ') + fHTML(m); }
  function nomF(m) { return m.n + ', ' + fHTML(m); }
  function sobreTxt(m) { return m.sobreTxt || (m.c != null ? 'el ' + m.s[m.c] : 'cada ' + m.s[m.sobre]); }
  function deSobre(m) { var s = sobreTxt(m); return s.indexOf('el ') === 0 ? 'del ' + s.slice(3) : 'de ' + s; }
  function aSobre(m) { var s = sobreTxt(m); return s.indexOf('el ') === 0 ? 'al ' + s.slice(3) : 'a ' + s; }
  function formaN(id) { var f = MO.formaDe(id); return f ? f.n : id; }
  function hibN(h) { return h.replace('sp3', 'sp³').replace('sp2', 'sp²'); }

  // ---------- Pintar el ejercicio ----------
  function mostrar() {
    var m = ej.m, p = paso(), t = p ? p.t : null;
    $('p-tipo').textContent = t ? TIPO[PASO_TIPO[t]].p : modo === 'clase' ? 'PARA TODA LA CLASE' : 'RESUMEN';
    $('p-fam').textContent = FAMS.filter(function (f) { return f.id === m.fam; })[0].n;
    $('p-fam').hidden = modo === 'clase';
    $('p-reto').hidden = modo !== 'reto';
    if (modo === 'reto') $('p-reto').textContent = 'Reto · ' + (reto.i + 1) + ' de 10';
    if (modo !== 'reto') $('contador').textContent = modo === 'clase' ? '' : 'Ejercicio ' + cuenta;
    pintarPasos();
    var en = $('enunciado'), sobre = m.cs || m.id === 'h2so4';
    $('respuesta').hidden = t !== 'e'; $('opciones').hidden = true; $('opciones').innerHTML = '';
    $('entrada').value = ''; $('entrada').disabled = false; $('respuesta').className = 'respuesta';
    if (!ej.bandaFija) { $('banda').className = 'banda'; $('banda').innerHTML = ''; }
    ej.bandaFija = false;
    if (modo === 'clase') en.innerHTML = 'Estructura de Lewis ' + del(m) + (m.s.length > 2 && cfg.tipos.geo ? ' <span class="peq">y su forma</span>' : '');
    else if (!t) en.innerHTML = nomF(m).replace(/^./, function (c) { return c.toUpperCase(); });
    else if (t === 'e') en.innerHTML = '¿Cuántos electrones de valencia tiene ' + (m.q ? 'el ion ' : 'el ') + fHTML(m) + '?';
    else if (t === 'c') en.innerHTML = '¿Qué átomo va en el centro ' + del(m) + '?';
    else if (t === 'l') en.innerHTML = 'Dibuja la estructura de Lewis ' + del(m);
    else if (t === 'g') {
      if (ej.sub === 'reg') en.innerHTML = '<span class="peq">Vamos por partes:</span> ¿cuántas regiones de electrones rodean ' + aSobre(m) + '?';
      else if (ej.sub === 'forma') en.innerHTML = '<span class="peq">Ahora:</span> ¿qué forma tienen solo los átomos?';
      else en.innerHTML = sobre ? '¿Qué forma tienen los enlaces alrededor ' + deSobre(m) + ' ' + del(m) + '?' : '¿Qué forma tiene ' + nomF(m) + '?';
    }
    else if (t === 'a') en.innerHTML = 'El ángulo ' + m.ang[1] + ' ' + del(m) + ', ¿es mayor, igual o menor que ' + MO.num(m.ideal) + '°?';
    else if (t === 'p') en.innerHTML = '¿Es polar ' + nomF(m) + '?';
    else if (t === 'h') en.innerHTML = '¿Qué hibridación tiene ' + sobreTxt(m) + ' ' + del(m) + '?';
    en.classList.toggle('largo', en.textContent.length > 46);
    if (t === 'g' || t === 'a' || t === 'p' || t === 'h') pintarOpciones(t);
    botones();
    pintarMesa();
    if (t === 'e' && !MOVIL()) setTimeout(function () { $('entrada').focus(); }, 30);
  }
  function pintarPasos() {
    var d = $('pasos');
    if (!ej || modo === 'clase') { d.innerHTML = ''; return; }
    var lista = [], i0 = ej.i, enLewis = paso() && 'ecl'.indexOf(paso().t) >= 0;
    var m = ej.m;
    if (enLewis) {
      ej.pasos.forEach(function (p, i) {
        if ('ecl'.indexOf(p.t) < 0) return;
        var tx = p.t === 'e' ? (p.st ? 'Electrones: ' + m.V : 'Electrones') : p.t === 'c' ? (p.st ? 'Central: ' + m.s[m.c] : 'Central') : 'Enlaces y pares';
        lista.push([tx, p.st || (i === i0 ? 'ahora' : '')]);
      });
    } else {
      var lw = ej.pasos.filter(function (p) { return 'ecl'.indexOf(p.t) >= 0; });
      if (lw.length) lista.push(['Lewis', lw.some(function (p) { return p.st === 'fallo'; }) ? 'fallo' : 'hecho']);
      ej.pasos.forEach(function (p, i) { if ('ecl'.indexOf(p.t) < 0) lista.push([NOMBRE_PASO[p.t], p.st || (i === i0 ? 'ahora' : '')]); });
    }
    if (lista.length < 2) { d.innerHTML = ''; return; }
    d.innerHTML = lista.map(function (p, i) { return '<span class="paso ' + p[1] + '"><i>' + (p[1] === 'hecho' ? '✓' : p[1] === 'fallo' ? '✕' : i + 1) + '</i>' + p[0] + '</span>'; }).join('');
  }
  function botones() {
    var b = $('btn-principal'), ns = $('btn-nose'), p = paso();
    if (modo === 'clase') { b.hidden = true; ns.hidden = true; return; }
    b.hidden = false; b.disabled = false;
    ns.hidden = !p || p.st || (p.t !== 'l' && p.t !== 'e') || ej.esperando;
    if (!p || p.st || ej.esperando) {
      var ultimo = !p || ej.i >= ej.pasos.length - 1;
      b.innerHTML = (ultimo ? (modo === 'reto' && reto.i >= 9 ? 'Ver resultado' : 'Siguiente →') : 'Seguir →') + ' <span class="tecla-k">↵</span>';
      return;
    }
    if (p.t === 'c' || p.t === 'g' || p.t === 'a' || p.t === 'p' || p.t === 'h') { b.hidden = true; return; }
    b.innerHTML = 'Comprobar <span class="tecla-k">↵</span>';
  }
  function colocarBotones() {
    var am = $('acciones-m'), fp = document.querySelector('.fila-preg');
    if (MOVIL()) { if ($('btn-nose').parentNode !== am) { am.appendChild($('btn-nose')); am.appendChild($('btn-principal')); } }
    else if ($('btn-nose').parentNode !== fp) { fp.appendChild($('btn-nose')); fp.appendChild($('btn-principal')); }
    var pq = $('porque');
    if (MOVIL()) { if (pq.parentNode === $('mesa')) $('centro').insertBefore(pq, am.nextSibling); }
    else if (pq.parentNode !== $('mesa')) $('mesa').appendChild(pq);
  }

  // ---------- Opciones (geometría, ángulo, polaridad, hibridación) ----------
  var DISTR = {
    lineal: ['angular', 'trigonal', 'tetraedrica', 'formaT'], angular: ['lineal', 'tetraedrica', 'trigonal', 'piramidal'],
    trigonal: ['piramidal', 'tetraedrica', 'angular', 'formaT'], piramidal: ['trigonal', 'tetraedrica', 'angular', 'formaT'],
    tetraedrica: ['piramidal', 'trigonal', 'planoC', 'angular'], bipiramide: ['octaedrica', 'balancin', 'piramideC', 'tetraedrica'],
    balancin: ['tetraedrica', 'bipiramide', 'formaT', 'piramidal'], formaT: ['trigonal', 'balancin', 'piramidal', 'angular'],
    octaedrica: ['bipiramide', 'piramideC', 'planoC', 'tetraedrica'], piramideC: ['octaedrica', 'piramidal', 'planoC', 'balancin'],
    planoC: ['tetraedrica', 'octaedrica', 'piramideC', 'trigonal']
  };
  var BASICAS = ['lineal', 'angular', 'trigonal', 'piramidal', 'tetraedrica'];
  function formasVisibles() {
    var v = {}; MOLS.forEach(function (m) { if (cfg.fam[m.fam]) v[m.forma] = 1; });
    return FORMAS.filter(function (f) { return v[f.id]; }).map(function (f) { return f.id; });
  }
  function pintarOpciones(t) {
    var m = ej.m, o = $('opciones'), p = paso(), l = [];
    if (t === 'g' && ej.sub === 'reg') {
      for (var r = 2; r <= (m.reg > 4 || cfg.fam.exp ? 6 : 4); r++) l.push({ v: r, h: '<b class="n-reg">' + r + '</b><span>regiones</span>' });
    } else if (t === 'g') {
      if (!ej.opG) {
        var vis = formasVisibles().concat(BASICAS), d = DISTR[m.forma].filter(function (f) { return vis.indexOf(f) >= 0; }).slice(0, 3);
        BASICAS.forEach(function (f) { if (d.length < 3 && f !== m.forma && d.indexOf(f) < 0) d.push(f); });
        ej.opG = barajar(d.concat([m.forma]));
      }
      l = ej.opG.map(function (f) { return { v: f, f: f, h: '<span class="sil">' + silOpc(f, false) + '</span><span>' + formaN(f) + '</span>' }; });
    } else if (t === 'a') {
      var x = MO.num(m.ideal);
      l = [{ v: 'mayor', h: '<span>Mayor que ' + x + '°</span>' }, { v: 'igual', h: '<span>Igual: ' + x + '°</span>' }, { v: 'menor', h: '<span>Menor que ' + x + '°</span>' }];
    } else if (t === 'p') l = [{ v: true, h: '<span>Sí, es polar</span>' }, { v: false, h: '<span>No, es apolar</span>' }];
    else if (t === 'h') l = ['sp', 'sp2', 'sp3'].map(function (h) { return { v: h, h: '<span class="hib">' + hibN(h) + '</span>' }; });
    o.className = 'opciones n' + l.length + (t === 'g' && ej.sub !== 'reg' ? ' formas' : '');
    o.innerHTML = l.map(function (x, i) { return '<button type="button" class="opc" data-i="' + i + '"' + (x.f ? ' data-f="' + x.f + '"' : '') + '>' + x.h + '</button>'; }).join('');
    o.hidden = false;
    o.querySelectorAll('.opc').forEach(function (b) {
      b.onclick = function () { if (ej.esperando || (p.st && ej.sub == null)) return; elegir(t, l[+b.dataset.i].v, b); };
    });
    if (modo === 'clase') o.hidden = true;
  }
  function silOpc(f, ok) { return D3.silueta(f, { s: 40, color: ok ? '#5b7cff' : '#8fb0cb', linea: '#8fb0cb', bola: '#fff' }); }
  function pintarSilOk() { $('opciones').querySelectorAll('.opc.ok[data-f]').forEach(function (b) { var s = b.querySelector('.sil'); if (s) s.innerHTML = silOpc(b.dataset.f, true); }); }
  function marcarOpcion(btn, ok, correcta) {
    var o = $('opciones');
    o.querySelectorAll('.opc').forEach(function (b) { b.disabled = true; });
    btn.classList.add(ok ? 'ok' : 'mal');
    if (!ok && correcta != null) { var c = o.querySelector('.opc[data-v="' + correcta + '"]'); if (c) c.classList.add('ok'); }
    if (!btn.querySelector('.v')) btn.insertAdjacentHTML('beforeend', '<span class="v" aria-hidden="true">' + (ok ? '✓' : '✕') + '</span>');
  }
  function marcarCorrecta(pred) {
    $('opciones').querySelectorAll('.opc').forEach(function (b, i) { if (pred(i)) { b.classList.add('ok'); if (!b.querySelector('.v')) b.insertAdjacentHTML('beforeend', '<span class="v" aria-hidden="true">✓</span>'); } });
  }

  function elegir(t, v, btn) {
    var m = ej.m, p = paso(), res;
    if (t === 'g' && ej.sub === 'reg') {
      var okR = v === m.reg;
      marcarOpcion(btn, okR);
      if (!okR) marcarCorrecta(function (i) { return i + 2 === m.reg; });
      var desc = m.sig + (m.sig === 1 ? ' enlace' : ' enlaces') + (m.lpC ? ' y ' + m.lpC + (m.lpC === 1 ? ' par libre' : ' pares libres') : '') + (ej.est.o.some(function (o) { return o > 1; }) ? '; un enlace doble o triple cuenta como una sola región' : '');
      banda({ r: okR ? 'ok' : 'bad', tit: okR ? '¡Sí! ' + m.reg + ' regiones' : 'Son ' + m.reg, linea: desc + '. Se separan todo lo posible: mira cómo quedan en 3D.' });
      ej.sub = 'forma'; ej.bandaFija = true; ej.opG = null; ej.esperando = true;
      if (!ej.d3) levantar3d();
      var e1 = ej;
      setTimeout(function () { if (ej !== e1) return; ej.esperando = false; ej.bandaFija = true; mostrar(); }, reducido ? 0 : 1300);
      return;
    }
    if (t === 'g') {
      var ok = v === m.forma;
      var lin = '<b>' + m.reg + ' regiones</b> de electrones alrededor ' + deSobre(m) + ' (' + m.sig + (m.sig === 1 ? ' enlace' : ' enlaces') + (m.lpC ? ' y ' + m.lpC + (m.lpC === 1 ? ' par libre' : ' pares libres') : '') + ')';
      var ge = MO.RPECV[m.reg][0];
      if (m.lpC) lin += ' se separan como ' + articuloForma(ge) + ', pero la forma se nombra <b>solo por los átomos</b>.';
      else lin += ' se separan todo lo posible: ' + formaN(m.forma).toLowerCase() + '.';
      if (m.ang && m.lpC && m.reg <= 4 && cfg.tipos.ang !== 1) lin += (m.lpC === 1 ? ' El par libre empuja más: <b>' : ' Los pares libres empujan más: <b>') + MO.num(m.ang[0]) + '°</b>, menos que ' + MO.num(m.ideal) + '°.';
      if (!ok && !ej.sub && ej.m.s.length > 2 && modo !== 'reto') {
        // Fallo: vamos por partes
        ej.fallo = true; p.st = '';
        marcarOpcion(btn, false);
        banda({ r: 'bad', tit: 'Todavía no: no es ' + formaN(v).toLowerCase(), linea: 'Vamos por partes. Primero cuenta las regiones de electrones.' });
        ej.sub = 'reg'; ej.bandaFija = true; ej.esperando = true;
        var e2 = ej;
        setTimeout(function () { if (ej !== e2) return; ej.esperando = false; ej.bandaFija = true; mostrar(); }, reducido ? 0 : 1100);
        return;
      }
      if (!ok) ej.fallo = true;
      p.st = ok && !ej.sub ? 'hecho' : ok ? 'fallo' : 'fallo';
      marcarOpcion(btn, ok);
      if (!ok) marcarCorrecta(function (i) { return ej.opG[i] === m.forma; });
      res = { r: ok ? 'ok' : 'bad', tit: ok ? '¡Eso es! ' + formaN(m.forma) : 'Es ' + formaN(m.forma).toLowerCase(), linea: lin, nota: notaForma(m) };
      ej.sub = null;
    } else if (t === 'a') {
      var real = m.ang[0], dif = real - m.ideal, bueno = Math.abs(dif) < 1 ? 'igual' : dif > 0 ? 'mayor' : 'menor', okA = v === bueno;
      marcarOpcion(btn, okA);
      if (!okA) marcarCorrecta(function (i) { return ['mayor', 'igual', 'menor'][i] === bueno; });
      res = { r: okA ? 'ok' : 'bad', tit: (okA ? '¡Eso es! ' : 'No: ') + (bueno === 'igual' ? 'son ' + MO.num(real) + '°' : bueno + ', ' + MO.num(real) + '°'), linea: textoAngulo(m) };
      p.st = okA ? 'hecho' : 'fallo'; if (!okA) ej.fallo = true;
    } else if (t === 'p') {
      var okP = v === m.polar;
      marcarOpcion(btn, okP);
      if (!okP) marcarCorrecta(function (i) { return (i === 0) === m.polar; });
      res = { r: okP ? 'ok' : 'bad', tit: (okP ? '¡Eso es! ' : 'No: ') + (m.polar ? 'es polar' : 'es apolar'), linea: textoPolar(m) };
      p.st = okP ? 'hecho' : 'fallo'; if (!okP) ej.fallo = true;
    } else if (t === 'h') {
      var okH = v === m.hib;
      marcarOpcion(btn, okH);
      if (!okH) marcarCorrecta(function (i) { return ['sp', 'sp2', 'sp3'][i] === m.hib; });
      var nr = { sp: 2, sp2: 3, sp3: 4 }[m.hib];
      res = { r: okH ? 'ok' : 'bad', tit: (okH ? '¡Eso es! ' : 'No: ') + hibN(m.hib), linea: '<b>' + nr + ' regiones</b> de electrones → ' + nr + ' orbitales híbridos ' + hibN(m.hib) + ' (un s y ' + (nr - 1) + ' p) apuntando a los vértices de ' + articuloForma(MO.RPECV[nr][0]) + '.', nota: 'La hibridación describe la forma que ya tiene la molécula; no es la que la causa.' };
      p.st = okH ? 'hecho' : 'fallo'; if (!okH) ej.fallo = true;
    }
    banda(res);
    ej.esperando = true;
    if (!ej.d3) levantar3d(); else ajustarVista();
    if (ej.i >= ej.pasos.length - 1) terminar();
    pintarPasos(); botones();
    if (!MOVIL()) $('btn-principal').focus();
  }
  function articuloForma(f) { return { trigonal: 'un triángulo', tetraedrica: 'un tetraedro', bipiramide: 'una bipirámide trigonal', octaedrica: 'un octaedro', lineal: 'una línea' }[f] || formaN(f).toLowerCase(); }
  function notaForma(m) {
    if (m.reg === 5) return 'Con 5 regiones, los pares libres van siempre en el ecuador (las posiciones a 120°): ahí tienen más sitio.';
    if (m.reg === 6 && m.lpC === 2) return 'Los dos pares libres se colocan opuestos, lo más lejos posible el uno del otro.';
    if (m.exp && !m.hib) return 'Algunos libros le ponen hibridación sp³d o sp³d². Hoy se sabe que estas moléculas se explican sin orbitales d; por eso aquí no se pregunta.';
    if (m.cs) return 'Cada átomo central tiene su propia forma; la molécula entera es la suma de las dos.';
    return '';
  }
  function textoAngulo(m) {
    var real = m.ang[0], x = MO.num(real);
    if (m.angTxt) return m.angTxt;
    if (Math.abs(real - m.ideal) < 1) return m.reg === 2 ? 'Dos regiones se ponen en línea: <b>180°</b>.' : 'Sin pares libres en el central, las ' + m.reg + ' regiones son iguales y se reparten por igual: <b>' + x + '°</b>.';
    if (m.lpC) {
      var t = m.lpC === 1 ? 'El par libre empuja más que los enlaces' : 'Los dos pares libres empujan más que los enlaces';
      t += ' y cierran el ángulo: <b>' + x + '°</b>.';
      if (MO.PER[m.s[m.c]] >= 3 && m.reg === 4) t += ' En los átomos del periodo 3 se cierra todavía más.';
      if (m.lpC === 2 && m.reg === 4) t += ' Con dos pares, más que con uno (NH₃: 107°).';
      return t;
    }
    return 'Las regiones no son iguales y el ángulo se aparta del ideal: <b>' + x + '°</b>.';
  }
  function textoPolar(m) {
    var difEN = m.en.some(function (e) { return Math.abs(MO.EN[m.s[e[0]]] - MO.EN[m.s[e[1]]]) > .3; });
    if (m.polar) return (m.s.length === 2 ? 'El ' + (MO.EN[m.s[0]] > MO.EN[m.s[1]] ? m.s[0] : m.s[1]) + ' es más electronegativo y atrae más el par: el enlace es polar y la molécula también.' : 'Los dipolos de enlace <b>no se anulan</b>: por su forma, la suma no es cero (flecha amarilla).') + ' Mira «Dipolos» en 3D.';
    if (m.s.length === 2 && m.s[0] === m.s[1]) return 'Los dos átomos son iguales: atraen el par por igual y el enlace no es polar.';
    if (!difEN) return 'Los enlaces apenas son polares y, además, la forma es simétrica: se anulan.';
    return 'Los enlaces <b>sí son polares</b>, pero la forma es simétrica y sus dipolos <b>se anulan</b>: μ = 0. Enlaces polares no siempre dan una molécula polar.';
  }

  // ---------- Mesa ----------
  function tam() { var me = $('mesa'); return { W: me.clientWidth, H: me.clientHeight }; }
  function pintarMesa() {
    var m = ej.m, p = paso(), t = p ? p.t : null, me = $('mesa');
    var lewisVis = (t === 'l' && !p.st) || (t === 'l' && p.st && !ej.d3) || ((t === 'g' || t === 'a' || t === 'p' || t === 'h' || !t) && !ej.d3);
    if (MOVIL()) {
      var sy = Math.max.apply(null, m.pos.map(function (q) { return q[1]; })) - Math.min.apply(null, m.pos.map(function (q) { return q[1]; }));
      me.style.height = ej.d3 ? '360px' : (sy >= 1.5 ? '400px' : sy > .1 ? '350px' : '310px');
    } else me.style.height = '';
    $('mesa-barra').hidden = !(t === 'l' && modo !== 'clase');
    $('b-deshacer').disabled = !ej.hist.length || !!(p && p.st);
    $('b-reiniciar').disabled = !!(p && p.st);
    ocultar($('d3'), !ej.d3); $('girar').hidden = !ej.d3 || MOVIL(); $('v3d').hidden = !ej.d3;
    $('papel-mini').hidden = !ej.d3 || MOVIL() || m.s.length < 3;
    ocultar($('dib'), ej.d3);
    var pie = $('mesa-pie');
    if (modo === 'clase') {
      pie.innerHTML = clase.fase === 0 ? 'Dibujadla en papel o en la pizarra. Luego, <b>Destapar</b>.' : clase.fase === 1 ? '<b>Destapar</b> otra vez para verla en 3D.' : '';
      if (clase.fase === 0) { pintarAtomos(false); return; }
      if (clase.fase === 1) { pintarConstructor(); return; }
      return;
    }
    if (t === 'e' || t === 'c') {
      pie.innerHTML = t === 'e' && ej.verVal ? 'Los puntos son los electrones de la <b>última capa</b> de cada átomo' + (m.q ? '; súmales la <b>carga</b>' : '') : t === 'e' ? 'Suma los electrones de la <b>última capa</b> de cada átomo' + (m.q ? ' y no olvides la <b>carga</b>' : '') : 'Toca el átomo que va <b>en medio</b>';
      pintarAtomos(t === 'c');
      return;
    }
    if (lewisVis) {
      pie.innerHTML = t === 'l' && !p.st ? (MOVIL() ? 'Toca un <b>enlace</b>: — = ≡ · toca un <b>hueco</b>: pon o quita un par' : 'Toca un <b>enlace</b> para hacerlo doble o triple <span class="tecla">— = ≡</span> · toca un <b>hueco</b> para poner o quitar un par') :
        (t === 'g' ? '¿Qué forma tendrá en el espacio? Contesta y se levanta en 3D.' : '');
      pintarConstructor();
    } else pie.innerHTML = '';
  }
  // Átomos sueltos (contar electrones y elegir el central)
  function pintarAtomos(tocables) {
    var m = ej.m, svg = $('dib'), d = tam(), NS = 'http://www.w3.org/2000/svg';
    ocultar($('dib'), false); ocultar($('d3'), true);
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var orden = m.orden || m.s.map(function (x, i) { return i; }), n = orden.length;
    var R = Math.min(52, (d.W - 40) / n / 2.6, d.H * .16), paso2 = R * 2.6, x0 = d.W / 2 - (n - 1) * paso2 / 2, y = d.H / 2 - 4;
    orden.forEach(function (k, j) {
      var g = document.createElementNS(NS, 'g'); svg.appendChild(g);
      g.setAttribute('class', 'suelto' + (tocables ? ' toca' : '') + (ej.malC === k ? ' mal' : ''));
      g.style.transform = 'translate(' + (x0 + j * paso2) + 'px,' + y + 'px)';
      g.innerHTML = '<circle r="' + R + '" class="bola-s"/><text y="' + (R * .42) + '" text-anchor="middle" font-size="' + (R * (m.s[k].length > 1 ? 1.0 : 1.18)) + '" font-weight="600">' + m.s[k] + '</text>';
      g.dataset.k = k;
      var pe = paso();
      if (ej.verVal && pe && pe.t === 'e') {
        // Electrones de valencia de cada átomo, como puntos (símbolo de Lewis) y su número
        var nv = MO.VAL[m.s[k]], lados = [[0, -1], [1, 0], [0, 1], [-1, 0]], dr = R * .78, sp = Math.max(4, R * .17), h2 = '';
        for (var q = 0; q < nv; q++) { var L = lados[q % 4], dos = q >= 4, px = L[0] * dr + (L[1] ? 0 : 0), py = L[1] * dr; var off = nv > 4 && (q % 4) < nv - 4 ? (dos ? sp : -sp) : 0; h2 += '<circle class="val-e" cx="' + (px + (L[0] ? 0 : off)).toFixed(1) + '" cy="' + (py + (L[1] ? 0 : off)).toFixed(1) + '" r="' + Math.max(3, R * .09).toFixed(1) + '"/>'; }
        h2 += '<g class="val-n"><rect x="-17" y="' + (R + 8) + '" width="34" height="26" rx="13"/><text y="' + (R + 27) + '" text-anchor="middle">' + nv + '</text></g>';
        g.insertAdjacentHTML('beforeend', h2);
      }
      if (tocables) {
        g.setAttribute('tabindex', '0'); g.setAttribute('role', 'button'); g.setAttribute('aria-label', 'Poner ' + m.s[k] + ' en el centro');
        var act = function (e) { if (e) e.preventDefault(); elegirCentral(k); };
        g.addEventListener('click', act);
        g.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') act(e); });
      }
    });
    if (m.q) {
      var t = document.createElementNS(NS, 'text'); svg.appendChild(t);
      t.setAttribute('x', x0 + (n - 1) * paso2 + R + 14); t.setAttribute('y', y - R * .6); t.setAttribute('font-size', R * .9); t.setAttribute('font-weight', 600); t.setAttribute('class', 'carga-s');
      t.textContent = (Math.abs(m.q) > 1 ? Math.abs(m.q) : '') + (m.q > 0 ? '+' : '−');
    }
  }
  function elegirCentral(k) {
    var m = ej.m, p = paso();
    if (p.st || ej.esperando) return;
    var res = MO.corregirCentral(m, k);
    if (res.r === 'ok') {
      p.st = ej.intentosC ? 'fallo' : 'hecho';
      if (!ej.intentosC) prog.rC++; else prog.rC = 0;
      guardar();
      banda(res); ej.bandaFija = true;
      // Los átomos se colocan en su sitio
      var d = tam(), E = LW.encajar(m, d.W, d.H, { pad: 64, dy: 6 });
      $('dib').querySelectorAll('.suelto').forEach(function (g) { var kk = +g.dataset.k; g.classList.add('va'); g.style.transform = 'translate(' + E.xy[kk][0] + 'px,' + E.xy[kk][1] + 'px)'; });
      ej.esperando = true;
      var e0 = ej, i0 = ej.i;
      setTimeout(function () { if (ej === e0 && ej.i === i0) { ej.esperando = false; ej.i++; mostrar(); } }, reducido ? 0 : 750);
    } else {
      ej.intentosC = (ej.intentosC || 0) + 1; ej.fallo = true; ej.malC = k;
      banda(res);
      pintarAtomos(true);
      ej.malC = null;
    }
  }
  // Constructor de Lewis
  function pintarConstructor() {
    var m = ej.m, p = paso(), d = tam(), est = ej.est, enL = p && p.t === 'l' && !p.st && modo !== 'clase';
    var c = MO.cuentas(m, estAlumno()), estados = null, cuentasV = null;
    if (enL && modo === 'practicar') { estados = m.s.map(function (x, k) { var e = MO.estadoAtomo(m, k, c); return e === 'bad' && c.cnt[k] < m.permit[k][0] ? 'falta' : e; }); cuentasV = c.cnt; }
    if (enL && ej.malos) { estados = estados || m.s.map(function () { return ''; }); ej.malos.forEach(function (k) { estados[k] = 'bad'; }); }
    if (!enL) estados = m.s.map(function () { return ej.lewisMal ? '' : 'ok'; });
    var o = { W: d.W, H: d.H, pad: MOVIL() ? 22 : 64, margen: MOVIL() ? 1.05 + (m.q ? .35 : 0) : undefined, rFac: MOVIL() ? .29 : undefined, dy: MOVIL() ? 4 : 6, cuentas: cuentasV, estados: estados, tocable: enL, onEnlace: tocarEnlace, onHueco: tocarHueco, pista: enL ? ej.pista : null, cargas: !enL && cfg.tipos.lewis && esFormaBuena() ? c.fc : null, dativo: cfg.dativo, foco: enL && ej.pista ? [ej.pista.enlace] : null, maxU: 230 };
    if (porqueAbierto && !MOVIL()) { o.W = d.W - 430; }
    ultimoDib = LW.dibujar($('dib'), m, est, o);
    // Contador de electrones
    var V = m.V, col = c.coloc;
    $('ce-n').textContent = col + ' / ' + V;
    $('ce-barra').style.width = Math.min(100, 100 * col / V) + '%';
    $('ce-barra').className = col > V ? 'pasa' : col === V ? 'lleno' : '';
    var eHecho = !ej.pasos.some(function (q) { return q.t === 'e'; }) || ej.pasos.some(function (q) { return q.t === 'e' && q.st; });
    $('ce-calc').textContent = modo === 'practicar' && eHecho ? m.calc : '';
  }
  function esFormaBuena() { return MO.esBuena(ej.m, estAlumno()); }
  function tocarEnlace(j) {
    var p = paso(); if (!p || p.t !== 'l' || p.st) return;
    ej.hist.push(JSON.stringify(ej.est));
    ej.est.o[j] = ej.est.o[j] % 3 + 1;
    trasEditar();
  }
  function tocarHueco(k, i) {
    var p = paso(); if (!p || p.t !== 'l' || p.st) return;
    ej.hist.push(JSON.stringify(ej.est));
    var l = ej.est.h[k], x = l.indexOf(i);
    if (x >= 0) l.splice(x, 1); else l.push(i);
    trasEditar();
  }
  function trasEditar() {
    ej.pista = null; ej.malos = null;
    var foco = document.activeElement && document.activeElement.closest && document.activeElement.closest('#dib') ? Array.prototype.indexOf.call($('dib').querySelectorAll('[tabindex]'), document.activeElement) : -1;
    pintarMesa();
    if (foco >= 0) { var l = $('dib').querySelectorAll('[tabindex]'); if (l[foco]) l[foco].focus(); }
  }
  $('b-deshacer').onclick = function () { if (!ej || !ej.hist.length) return; ej.est = JSON.parse(ej.hist.pop()); ej.pista = null; ej.malos = null; pintarMesa(); };
  $('b-reiniciar').onclick = function () { if (!ej) return; ej.hist.push(JSON.stringify(ej.est)); ej.est = vacia(ej.m); ej.pista = null; ej.malos = null; pintarMesa(); };

  // ---------- 3D ----------
  function pararVista() { if (vista3) { vista3.parar(); vista3 = null; } }
  function levantar3d() {
    var m = ej.m, d = tam();
    pintarMesa();  // deja visible el dibujo plano para saber dónde empiezan los átomos
    if (!ultimoDib) pintarConstructor();
    var desde = ultimoDib ? ultimoDib.xy : null, R0 = ultimoDib ? ultimoDib.R * .85 : null;
    ej.d3 = true;
    pintarMesa();
    pararVista();
    var f = esFormaBuena() ? MO.cuentas(m, estAlumno()) && m.formas.filter(function (x) { return JSON.stringify(x.o) === JSON.stringify(ej.est.o); })[0] : null;
    var mod = D3.modelo(m, f || m.formas[0]);
    var planas = m.forma === 'trigonal' || m.forma === 'angular' || m.forma === 'lineal';
    var giro = D3.mejorVista(mod, planas ? .55 : .35, planas ? .3 : .32);
    vista3 = D3.vista($('d3'), mod, { ay: giro.ay, ax: giro.ax, ang: m.ang && m.c != null ? m.ang : null, dy: MOVIL() ? 0 : 8, dx: !MOVIL() && m.s.length > 2 ? 60 : 0, zoom: m.s.length > 5 ? .95 : 1 });
    ajustarVista(true);
    vista3.levantar(desde, R0, 1100);
    pintarMini();
  }
  function ajustarVista(sinPintar) {
    if (!vista3) return;
    var m = ej.m, pend = function (t) { return ej.pasos.some(function (p) { return p.t === t && !p.st; }); };
    var o = { angulo: !!(m.ang && m.c != null && !pend('a')), dipolos: !pend('p') && cfg.tipos.polar && m.polar != null };
    if (!ej.vAjust) { ej.vAjust = 1; }
    $('v-angulo').hidden = !(m.ang && m.c != null) || pend('a');
    $('v-dipolos').hidden = pend('p');
    if (ej.vAng != null) o.angulo = ej.vAng && !pend('a');
    if (ej.vDip != null) o.dipolos = ej.vDip && !pend('p');
    o.quitar = !!ej.vQuitar; o.pares = !ej.vQuitar;
    $('v-angulo').classList.toggle('on', o.angulo); $('v-angulo').setAttribute('aria-pressed', String(o.angulo));
    $('v-dipolos').classList.toggle('on', o.dipolos); $('v-dipolos').setAttribute('aria-pressed', String(o.dipolos));
    $('v-pares').classList.toggle('on', !o.quitar); $('v-pares').setAttribute('aria-checked', String(!o.quitar));
    $('v-quitar').classList.toggle('on', o.quitar); $('v-quitar').setAttribute('aria-checked', String(o.quitar));
    $('v-pares').parentNode.hidden = m.s.length < 3;
    if (sinPintar) Object.assign(vista3.st, o); else vista3.set(o);
  }
  $('v-pares').onclick = function () { ej.vQuitar = false; ajustarVista(); };
  $('v-quitar').onclick = function () { ej.vQuitar = true; ajustarVista(); };
  $('v-angulo').onclick = function () { ej.vAng = !vista3.st.angulo; ajustarVista(); };
  $('v-dipolos').onclick = function () { ej.vDip = !vista3.st.dipolos; ajustarVista(); };
  // El mismo Lewis en el papel, con sus falsos ángulos
  function pintarMini() {
    var m = ej.m; if (m.s.length < 3) return;
    LW.dibujar($('mini'), m, ej.est.o ? ej.est : LW.solucion(m), { W: 250, H: 140, anillos: false, minR: 21, maxR: 27, maxU: 74, margen: m.q ? 1.3 : .8, pad: 6, id: 'mini', dativo: cfg.dativo });
    var t = 'Tu Lewis, en el papel.';
    if (m.ang && m.c != null) {
      var ends = m.ang[1].split('–'), v = m.vec[m.c].map(function (x) { return x[0]; }), mejor = null;
      v.forEach(function (a) { v.forEach(function (b) { if (a >= b || m.s[a] !== ends[0] || m.s[b] !== ends[2]) return; var p = m.pos, a1 = Math.atan2(p[a][1], p[a][0]), a2 = Math.atan2(p[b][1], p[b][0]), d = Math.abs(a1 - a2) * 180 / Math.PI; if (d > 180) d = 360 - d; if (mejor == null || d < mejor) mejor = d; }); });
      if (mejor != null) t = Math.abs(mejor - m.ang[0]) > 3 ? 'En el papel parecen <b>' + Math.round(mejor) + '°</b>.<br>De verdad son <b>' + MO.num(m.ang[0]) + '°</b>.' : 'En el papel y de verdad: <b>' + MO.num(m.ang[0]) + '°</b>.';
    }
    $('mini-t').innerHTML = t;
  }

  // ---------- Comprobar ----------
  function banda(res) {
    var b = $('banda'), ic = { ok: '✓', amb: '!', bad: '✕', pista: 'i' }[res.r];
    b.className = 'banda ' + res.r;
    b.innerHTML = '<span class="ic" aria-hidden="true">' + ic + '</span><span class="txt"><span class="tit">' + res.tit + '</span><span class="linea">' + res.linea + '</span>' + (res.nota ? '<span class="nota">' + res.nota + '</span>' : '') + '</span>' +
      (res.ver ? '<button type="button" class="btn ver" id="btn-ver">Ver por qué</button>' : '');
    if (res.ver) $('btn-ver').onclick = function () { abrirPorque(); };
    pintarSilOk();
  }
  function comprobar(noLoSe) {
    var p = paso(), m = ej.m;
    if (!p || p.st) return;
    if (p.t === 'e') {
      var res = noLoSe ? { r: 'bad', tit: 'Son ' + m.V, linea: m.calc + '\u00a0= <b>' + m.V + '</b>.' } : MO.corregirElectrones(m, $('entrada').value);
      if (!res) { $('entrada').focus(); return; }
      p.st = res.r === 'ok' ? 'hecho' : 'fallo';
      if (res.r === 'ok') prog.rE++; else { prog.rE = 0; ej.fallo = true; ej.verVal = true; pintarMesa(); }
      guardar();
      $('respuesta').classList.add(res.r); $('entrada').disabled = true;
      banda(res);
      ej.esperando = true;
      if (res.r === 'ok') { ej.bandaFija = true; var e0 = ej, i0 = ej.i; setTimeout(function () { if (ej === e0 && ej.i === i0) { ej.esperando = false; ej.i++; mostrar(); } }, reducido ? 0 : 700); }
      pintarPasos(); botones();
      return;
    }
    if (p.t === 'l') {
      ej.intentos++;
      if (noLoSe) {
        ej.est = LW.solucion(m); ej.fallo = true; p.st = 'fallo'; ej.lewisMal = true;
        banda({ r: 'bad', tit: 'Así se dibuja', linea: 'Mírala bien: volverá a salir dentro de unos ejercicios.', ver: true });
      } else {
        var r = MO.corregir(m, estAlumno());
        if (r.r === 'ok') {
          p.st = ej.intentos === 1 ? 'hecho' : 'fallo';
          if (ej.intentos > 1) ej.fallo = true;
          banda(r);
        } else {
          ej.fallo = true; ej.malos = r.malos; ej.pista = modo === 'practicar' ? r.pista : null;
          r.ver = true;
          banda(r);
          pintarMesa();
          return;
        }
      }
      ej.esperando = true;
      if (ej.i >= ej.pasos.length - 1) terminar();
      pintarMesa(); pintarPasos(); botones();
      if (porqueAbierto) abrirPorque();
      if (!MOVIL()) $('btn-principal').focus();
    }
  }
  function avanzar() {
    if (!ej) return;
    var p = paso();
    if (ej.terminado) { if (modo === 'reto') { reto.i++; if (reto.i >= 10) return finReto(); } siguiente(); return; }
    if (p && (p.st || ej.esperando)) { ej.esperando = false; ej.i++; ej.opG = null; cerrarPorque(); mostrar(); if (ej.d3) ajustarVista(); return; }
    comprobar();
  }
  // Fin de la cadena: progreso, racha y estantería
  function terminar() {
    if (ej.terminado) return;
    ej.terminado = true;
    var m = ej.m, antes = formasDominadas();
    if (!ej.fallo) { prog.m[m.id] = Math.min(4, nivel(m.id) + 1); prog.racha++; prog.mejor = Math.max(prog.mejor, prog.racha); }
    else { prog.m[m.id] = Math.max(0, nivel(m.id) - 1); prog.racha = 0; repaso.push({ m: m, en: cuenta + 3 + azar(3) }); }
    if (reto) { if (!ej.fallo) reto.aciertos++; else reto.fallos.push(m); }
    guardar(); pintarRacha(); pintarEstante();
    var nueva = formasDominadas().filter(function (f) { return antes.indexOf(f) < 0; })[0];
    if (nueva && modo !== 'clase') {
      $('banda').insertAdjacentHTML('beforeend', '<span class="festejo">' + D3.silueta(nueva, { s: 30, color: '#5b7cff' }) + 'Nueva forma: ' + formaN(nueva) + '</span>');
      var pe = document.querySelector('.forma[data-f="' + nueva + '"]'); if (pe && !reducido) { pe.classList.add('destello'); setTimeout(function () { pe.classList.remove('destello'); }, 1200); }
    }
  }
  $('btn-principal').onclick = function () { avanzar(); };
  $('btn-nose').onclick = function () { comprobar(true); };
  $('entrada').addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); avanzar(); } });
  document.addEventListener('keydown', function (e) {
    if (e.key !== 'Enter' || !ej || modo === 'clase' || modo === 'hoja' || document.querySelector('dialog[open]')) return;
    var t = e.target;
    if (t === $('btn-principal') || t === $('entrada') || (t.closest && (t.closest('#dib') || t.closest('.lado') || t.closest('header') || t.closest('.opciones') || t.closest('.v3d-controles') || t.closest('.porque') || t.closest('.mesa-barra')))) return;
    var p = paso();
    if (p && !p.st && !ej.esperando && p.t !== 'l' && p.t !== 'e') return;
    e.preventDefault(); avanzar();
  });

  // ---------- Ver por qué ----------
  function abrirPorque() {
    var m = ej.m, pq = $('porque'), p = paso(), hecho = ej.pasos.some(function (q) { return q.t === 'l' && q.st; }) || !cfg.tipos.lewis;
    var L = MO.metodo(m), h = '<div class="pq-cab"><b>Cómo se dibuja ' + fHTML(m) + '</b><button type="button" class="icono-btn" id="pq-x" aria-label="Cerrar">✕</button></div><ol class="pq-pasos">' + L.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ol>';
    if (hecho) {
      var grupos = m.ambas ? [['Con octeto y cargas formales', m.formasOct], ['Con octeto expandido', m.formasExp]] : [[m.formas.length > 1 ? 'Formas resonantes (cualquiera vale)' : 'La estructura', m.formas]];
      grupos.forEach(function (g) {
        var fs = g[1].slice(0, 4);
        h += '<p class="pq-sub">' + g[0] + (g[1].length > 4 ? ' · y ' + (g[1].length - 4) + ' más' : '') + '</p><div class="pq-sols">' + fs.map(function (f, i) {
          var W = m.s.length > 5 ? 170 : 150, H = m.s.length > 3 ? 120 : 86;
          return (i ? '<span class="res-flecha" aria-hidden="true">↔</span>' : '') + LW.aTexto(m, f, W, H, { maxR: 16, maxU: 56, pad: 4, cargas: f.fc, id: 'pq' + i, dativo: cfg.dativo });
        }).join('') + '</div>';
      });
      var n = notaFinal(m); if (n) h += '<p class="pq-nota">' + n + '</p>';
      var hb = { ch4: 'CH4', nh3: 'NH3', h2o: 'H2O', bf3: 'BF3', c2h4: 'C2H4', c2h2: 'C2H2', co2: 'CO2', hcn: 'HCN' }[m.id];
      if (hb) h += '<p class="pq-nota"><a class="pq-enlace" href="https://simulaciencia.es/simulacion-orbitales/?vista=hib&amp;paso=molecula&amp;mol=' + hb + '&amp;hv=orb&amp;desde=lewis" target="_blank" rel="noopener">Verla con orbitales híbridos ↗</a></p>';
    } else h += '<p class="pq-nota">Cuando la tengas (o con «No lo sé»), aquí verás la solución.</p>';
    pq.innerHTML = h; pq.hidden = false; porqueAbierto = true;
    $('pq-x').onclick = cerrarPorque;
    colocarBotones();
    if (!ej.d3) pintarMesa();
    if (MOVIL()) pq.scrollIntoView({ behavior: reducido ? 'auto' : 'smooth', block: 'nearest' });
  }
  function notaFinal(m) {
    if (m.ambas) return 'Muchos libros dibujan el ' + m.s[m.c] + ' con dobles enlaces (más de 8 electrones) para no poner cargas formales. Los cálculos actuales dicen que el ' + m.s[m.c] + ' no usa orbitales d y que la forma con octeto y cargas describe mejor el enlace. Las dos valen aquí.';
    if (m.fam === 'inc') return 'El ' + m.s[m.c] + ' se queda con ' + m.formas[0].cnt[m.c] + ' electrones: es la estructura con menos cargas formales.' + (m.nota ? ' ' + m.nota : '');
    if (m.exp && !m.hib && m.reg >= 5) return 'Algunos libros le ponen hibridación ' + (m.reg === 5 ? 'sp³d' : 'sp³d²') + '. Hoy se sabe que estas moléculas se explican sin orbitales d; por eso aquí no se pregunta.';
    if (m.formas.length > 1) return 'La molécula real no salta de una forma a otra: es una mezcla de todas, con los enlaces iguales.';
    if (m.dativo != null) return 'Uno de los enlaces N–H u O–H lo forman dos electrones del mismo átomo (enlace dativo o covalente coordinado). Una vez formado, es igual que los demás.';
    return m.nota || '';
  }
  function cerrarPorque() { var pq = $('porque'); if (!porqueAbierto) return; pq.hidden = true; pq.innerHTML = ''; porqueAbierto = false; if (ej && !ej.d3) pintarMesa(); }

  // ---------- Estantería, tipos y familias ----------
  function formasDominadas() { var d = {}; MOLS.forEach(function (m) { if (dominada(m.id)) d[m.forma] = 1; }); return Object.keys(d); }
  function pintarEstante() {
    var vis = formasVisibles(), dom = formasDominadas();
    var COL = { lineal: '#55dcff', angular: '#ff6b6b', trigonal: '#ffd84a', piramidal: '#5b7cff', tetraedrica: '#86d94f', bipiramide: '#ff9f43', balancin: '#a97cff', formaT: '#ff7ac6', octaedrica: '#2fd39a', piramideC: '#ffb4a0', planoC: '#b5ec7a' };
    $('estante').innerHTML = vis.map(function (f) {
      var on = dom.indexOf(f) >= 0, F = MO.formaDe(f);
      return '<div class="forma' + (on ? ' dom' : '') + '" data-f="' + f + '" title="' + F.n + (on ? ': dominada' : '') + '"><span class="peana">' + D3.silueta(f, { s: 40, color: on ? COL[f] : null }) + '</span>' + (F.c || F.n) + '</div>';
    }).join('');
  }
  function pintarLado() {
    $('tipos').innerHTML = TIPOS.map(function (t) {
      var on = !!cfg.tipos[t.id];
      return '<button type="button" class="familia' + (on ? '' : ' off') + '" data-t="' + t.id + '" role="checkbox" aria-checked="' + on + '"><span class="check" aria-hidden="true">✓</span><span class="nombre">' + t.n + '<small>' + t.d + '</small></span></button>';
    }).join('');
    $('tipos').querySelectorAll('.familia').forEach(function (b) {
      b.onclick = function () {
        var t = b.dataset.t;
        if (cfg.tipos[t]) { if (Object.keys(cfg.tipos).filter(function (k) { return cfg.tipos[k]; }).length === 1) return; delete cfg.tipos[t]; } else cfg.tipos[t] = 1;
        guardar(); pintarLado();
        if (modo === 'practicar' && ej && ej.i === 0 && !ej.pasos[0].st) siguiente();
        if (modo === 'hoja' && window.HOJA) window.HOJA.pintar();
      };
    });
    $('familias').innerHTML = FAMS.map(function (f) {
      var on = !!cfg.fam[f.id], n = MOLS.filter(function (m) { return m.fam === f.id; }).length;
      return '<button type="button" class="familia' + (on ? '' : ' off') + '" data-f="' + f.id + '" role="checkbox" aria-checked="' + on + '"><span class="check" aria-hidden="true">✓</span><span class="nombre">' + f.n + '</span><span class="n-fam">' + n + '</span></button>';
    }).join('');
    $('familias').querySelectorAll('.familia').forEach(function (b) {
      b.onclick = function () {
        var f = b.dataset.f;
        if (cfg.fam[f]) { if (Object.keys(cfg.fam).filter(function (k) { return cfg.fam[k]; }).length === 1) return; delete cfg.fam[f]; } else cfg.fam[f] = 1;
        guardar(); pintarLado(); pintarEstante();
        if (modo === 'hoja') { if (window.HOJA) window.HOJA.pintar(); }
        else if (modo === 'practicar' && ej && ej.i === 0 && !ej.pasos[0].st) siguiente();
      };
    });
  }
  function pintarRacha() { $('racha').textContent = prog.racha; $('mejor').textContent = prog.mejor; $('racha-chip-n').textContent = prog.racha; }

  // ---------- Reto ----------
  var relojR = null;
  function empezarReto() { reto = { i: 0, aciertos: 0, fallos: [], t0: Date.now() }; cuenta = 0; siguiente(); clearInterval(relojR); relojR = setInterval(function () { if (!reto || modo !== 'reto') return clearInterval(relojR); $('contador').textContent = tiempo(Date.now() - reto.t0); }, 500); }
  function tiempo(ms) { var s = Math.round(ms / 1000); return Math.floor(s / 60) + ':' + ('0' + s % 60).slice(-2); }
  function finReto() {
    clearInterval(relojR);
    var t = Date.now() - reto.t0, a = reto.aciertos, rec = prog.reto, nuevo = !rec || a > rec.a || (a === rec.a && t < rec.t);
    if (nuevo) { prog.reto = { a: a, t: t }; guardar(); }
    pararVista(); cerrarPorque();
    var fallos = reto.fallos.filter(function (m, i, l) { return l.indexOf(m) === i; });
    ej = { m: ej.m, pasos: [], i: 0, terminado: true, fin: true, est: vacia(ej.m), hist: [] };
    $('p-tipo').textContent = 'RETO TERMINADO'; $('p-reto').hidden = true; $('p-fam').hidden = true; $('contador').textContent = ''; $('pasos').innerHTML = '';
    $('enunciado').innerHTML = a + ' de 10 <span class="peq">en ' + tiempo(t) + '</span>';
    $('respuesta').hidden = true; $('opciones').hidden = true; $('btn-nose').hidden = true;
    var b = $('banda');
    b.className = 'banda ' + (a >= 8 ? 'ok' : a >= 5 ? 'amb' : 'bad');
    b.innerHTML = '<span class="ic" aria-hidden="true">' + (a >= 8 ? '★' : a >= 5 ? '!' : '↺') + '</span><span class="txt"><span class="tit">' + (a === 10 ? '¡Perfecto!' : a >= 8 ? '¡Muy bien!' : a >= 5 ? 'Vas bien' : 'Sigue practicando') + '</span>' +
      (fallos.length ? '<span class="linea">Repasa: ' + fallos.map(function (m) { return '<b>' + m.f + '</b>'; }).join(' · ') + '</span>' : '<span class="linea">Sin un solo fallo.</span>') +
      '<span class="nota">' + (nuevo ? (rec ? '<b>¡Nuevo récord!</b> Antes: ' + rec.a + ' de 10 en ' + tiempo(rec.t) + '.' : 'Tu primer reto: ya tienes marca que batir.') : 'Tu mejor reto: ' + rec.a + ' de 10 en ' + tiempo(rec.t) + '. Cuentan primero los aciertos; a igualdad, el tiempo.') + '</span></span>';
    $('btn-principal').hidden = false; $('btn-principal').innerHTML = 'Otro reto';
    ej.terminado = false; ej.otroReto = true;
    $('mesa-barra').hidden = true; ocultar($('d3'), true); $('v3d').hidden = true; $('girar').hidden = true; $('papel-mini').hidden = true;
    var svg = $('dib'); ocultar(svg, false); while (svg.firstChild) svg.removeChild(svg.firstChild);
    $('mesa-pie').innerHTML = 'Cuenta como acierto cada molécula con todos sus pasos bien a la primera.';
  }

  // ---------- Clase ----------
  function pintarEquipos() {
    var eq = $('equipos'), colores = ['#ff6b6b', '#58b9ff', '#86d94f', '#ffd84a', '#a97cff', '#ff9f43'];
    eq.innerHTML = clase.equipos.slice(0, clase.n).map(function (p, i) {
      return '<div class="equipo" style="--ec:' + colores[i] + '"><span class="n">Equipo ' + (i + 1) + '</span><b class="p">' + p + '</b><button type="button" class="mas" data-i="' + i + '" aria-label="Un punto al equipo ' + (i + 1) + '">+1</button><button type="button" class="menos" data-i="' + i + '" aria-label="Quitar un punto al equipo ' + (i + 1) + '">−</button></div>';
    }).join('');
    eq.querySelectorAll('.mas').forEach(function (b) { b.onclick = function () { clase.equipos[+b.dataset.i]++; pintarEquipos(); }; });
    eq.querySelectorAll('.menos').forEach(function (b) { b.onclick = function () { var i = +b.dataset.i; clase.equipos[i] = Math.max(0, clase.equipos[i] - 1); pintarEquipos(); }; });
    $('eq-n').textContent = clase.n;
    ajustarBarra();
  }
  function ajustarBarra() {
    var bc = $('barra-clase'); if (bc.hidden) return;
    document.body.classList.remove('clase-2f');
    var libre = bc.clientWidth - bc.querySelector('.reloj').offsetWidth - bc.querySelector('.num-equipos').offsetWidth - bc.querySelector('.controles-profe').offsetWidth - 48;
    document.body.classList.toggle('clase-2f', libre / clase.n < 128);
  }
  window.addEventListener('resize', function () { if (modo === 'clase') ajustarBarra(); });
  $('eq-menos').onclick = function () { clase.n = Math.max(2, clase.n - 1); pintarEquipos(); };
  $('eq-mas').onclick = function () { clase.n = Math.min(6, clase.n + 1); while (clase.equipos.length < clase.n) clase.equipos.push(0); pintarEquipos(); };
  function destaparTxt() { $('c-destapar').textContent = clase.fase === 0 ? 'Destapar' : clase.fase === 1 ? 'Ver en 3D' : 'Destapar'; $('c-destapar').disabled = clase.fase >= 2; }
  $('c-destapar').onclick = function () {
    if (!ej || clase.fase >= 2) return;
    var m = ej.m;
    pararReloj();
    clase.fase++;
    if (clase.fase === 1) {
      ej.est = LW.solucion(m);
      var l = [];
      if (m.s.length > 2) l.push('<b>' + formaN(m.forma) + '</b>' + (m.sobreTxt ? ' alrededor de ' + m.sobreTxt : ''));
      if (m.ang && m.c != null && m.reg <= 4) l.push('ángulo ' + m.ang[1] + ': <b>' + MO.num(m.ang[0]) + '°</b>');
      if (m.polar != null) l.push(m.polar ? '<b>polar</b>' : '<b>apolar</b>');
      if (cfg.tipos.hib && m.hib) l.push(hibN(m.hib));
      banda({ r: 'ok', tit: 'Solución', linea: (l.length ? l.join(' · ') : 'Mirad los pares libres de cada átomo') + '.', nota: m.formas.length > 1 && !m.ambas ? 'Tiene ' + m.formas.length + ' formas resonantes: cualquiera vale.' : m.ambas ? 'También vale con octeto expandido (dobles enlaces).' : '' });
      pintarMesa();
    } else {
      $('mesa-pie').innerHTML = '';
      levantar3d();
      vista3.set({ auto: !reducido, angulo: !!(m.ang && m.c != null && m.reg <= 4), dipolos: false });
      ej.vAng = !!(m.ang && m.c != null); ej.pasos = []; ajustarVista();
    }
    destaparTxt();
  };
  $('c-siguiente').onclick = function () { clase.fase = 0; pararReloj(); siguiente(); destaparTxt(); };
  var relojC = null, TOTAL = 60, resto = TOTAL;
  function pintarReloj(txt) { $('c-seg').textContent = Math.ceil(resto); $('c-arco').style.strokeDashoffset = (238.8 * (1 - resto / TOTAL)).toFixed(1); $('c-estado').textContent = txt; }
  function pararReloj() { clearInterval(relojC); relojC = null; resto = TOTAL; $('c-reloj').classList.remove('corre', 'fin', 'pausa'); pintarReloj('Toca para empezar'); }
  $('c-reloj').onclick = function () {
    var r = $('c-reloj');
    if (relojC) { clearInterval(relojC); relojC = null; r.classList.remove('corre'); r.classList.add('pausa'); pintarReloj('En pausa · toca para seguir'); return; }
    if (resto <= 0) pararReloj();
    r.classList.remove('pausa', 'fin'); r.classList.add('corre');
    var t0 = Date.now(), desde = resto;
    pintarReloj('Toca para pausar');
    relojC = setInterval(function () {
      resto = Math.max(0, desde - (Date.now() - t0) / 1000);
      pintarReloj('Toca para pausar');
      if (resto <= 0) { clearInterval(relojC); relojC = null; r.classList.remove('corre'); r.classList.add('fin'); pintarReloj('¡Tiempo! · toca para repetir'); }
    }, 100);
  };
  $('c-reiniciar').onclick = function () {
    var b = $('c-reiniciar');
    if (b.dataset.seguro !== '1') { b.dataset.seguro = '1'; b.textContent = '¿Seguro?'; setTimeout(function () { b.dataset.seguro = ''; b.textContent = 'Puntos a 0'; }, 3000); return; }
    b.dataset.seguro = ''; b.textContent = 'Puntos a 0';
    clase.equipos = clase.equipos.map(function () { return 0; }); pintarEquipos();
  };

  // ---------- Cambiar de modo ----------
  function ponerModo(m) {
    if (MOVIL() && (m === 'clase' || m === 'hoja')) m = 'practicar';
    modo = m;
    document.querySelectorAll('.pestanas button').forEach(function (b) { var on = b.dataset.m === m; b.classList.toggle('on', on); b.setAttribute('aria-pressed', String(on)); });
    document.body.classList.toggle('en-clase', m === 'clase');
    document.body.classList.toggle('en-hoja', m === 'hoja');
    document.body.classList.toggle('en-reto', m === 'reto');
    if (m !== 'clase') document.body.classList.remove('clase-2f');
    $('barra-clase').hidden = m !== 'clase';
    $('hoja-vista').hidden = m !== 'hoja';
    $('tarjeta').hidden = m === 'hoja'; $('mesa').hidden = m === 'hoja'; $('acciones-m').hidden = m === 'hoja';
    clearInterval(relojR); reto = null; pararVista(); cerrarPorque();
    if (m === 'hoja') { ej = null; if (window.HOJA) window.HOJA.pintar(); return; }
    if (m === 'reto') empezarReto();
    else { if (m === 'clase') { clase.fase = 0; pintarEquipos(); destaparTxt(); } cuenta = 0; siguiente(); }
  }
  document.querySelectorAll('.pestanas button').forEach(function (b) { b.onclick = function () { ponerModo(b.dataset.m); }; });
  // «Otro reto» tras el resultado
  var avanzarBase = avanzar;
  avanzar = function () { if (ej && ej.otroReto) { ej.otroReto = false; empezarReto(); return; } avanzarBase(); };

  // ---------- Ajustes ----------
  function enlaceClase() {
    var u = location.origin + location.pathname, q = [];
    q.push('tipos=' + TIPOS.filter(function (t) { return cfg.tipos[t.id]; }).map(function (t) { return t.id; }).join(','));
    q.push('fam=' + FAMS.filter(function (f) { return cfg.fam[f.id]; }).map(function (f) { return f.id; }).join(','));
    if (cfg.dativo) q.push('dativo=1');
    if (cfg.siempre) q.push('pasos=1');
    if (modo === 'reto' || modo === 'clase') q.push('modo=' + modo);
    return u + '?' + q.join('&');
  }
  window.ENLACE_CLASE = enlaceClase;
  $('btn-ajustes').onclick = function () { $('aj-dativo').checked = cfg.dativo; $('aj-pasos').checked = cfg.siempre; $('aj-enlace').value = enlaceClase(); $('ajustes').showModal(); };
  $('aj-dativo').onchange = function () { cfg.dativo = $('aj-dativo').checked; guardar(); $('aj-enlace').value = enlaceClase(); if (ej && !ej.d3 && modo !== 'hoja') pintarMesa(); if (modo === 'hoja' && window.HOJA) window.HOJA.pintar(); };
  $('aj-pasos').onchange = function () { cfg.siempre = $('aj-pasos').checked; guardar(); $('aj-enlace').value = enlaceClase(); };
  $('aj-copiar').onclick = function () { var v = $('aj-enlace').value; if (navigator.clipboard) navigator.clipboard.writeText(v); $('aj-copiar').textContent = '¡Copiado!'; setTimeout(function () { $('aj-copiar').textContent = 'Copiar'; }, 1800); };
  $('aj-borrar').onclick = function () {
    if ($('aj-borrar').dataset.seguro !== '1') { $('aj-borrar').dataset.seguro = '1'; $('aj-borrar').textContent = 'Pulsa otra vez para borrarlo'; return; }
    prog = { m: {}, racha: 0, mejor: 0, rE: 0, rC: 0 }; guardar(); $('aj-borrar').dataset.seguro = ''; $('aj-borrar').textContent = 'Borrado'; pintarRacha(); pintarEstante();
  };

  // ---------- Tamaño ----------
  var tRes = null;
  window.addEventListener('resize', function () {
    clearTimeout(tRes);
    tRes = setTimeout(function () { colocarBotones(); if (!ej || modo === 'hoja') return; if (ej.d3 && vista3) vista3.pintar(); else if (!ej.fin) pintarMesa(); }, 120);
  });

  // API para la hoja y las pruebas
  window.APP = { cfg: cfg, familias: function () { return FAMS.filter(function (f) { return cfg.fam[f.id]; }); }, moleculas: function () { return MOLS.filter(function (m) { return cfg.fam[m.fam]; }); }, ej: function () { return ej; }, formaN: formaN, hibN: hibN,
    probar: function (id) { if (POR_ID[id]) { cuenta++; empezar(POR_ID[id]); } } };

  // ---------- Arranque ----------
  pintarLado(); pintarEstante(); pintarRacha(); colocarBotones();
  var m0 = new URLSearchParams(location.search).get('modo');
  ponerModo(['reto', 'clase', 'hoja'].indexOf(m0) >= 0 ? m0 : 'practicar');
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(function () { if (ej && !ej.d3 && modo !== 'hoja') pintarMesa(); });
})();
