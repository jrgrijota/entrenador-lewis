// Entrenador de Lewis y geometría · dibujo de la estructura de Lewis (SVG)
// El mismo dibujo sirve para el constructor (enlaces y huecos que se tocan),
// para la solución, para el «por qué» y para la hoja imprimible.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180;
  var TINTA = '#13304a';
  function el(tag, at, padre) { var e = document.createElementNS(NS, tag); for (var k in at) if (at[k] != null) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; }
  function txt(tag, at, padre, t) { var e = el(tag, at, padre); e.textContent = t; return e; }

  // Encaje: unidad (px por enlace) y radio de los átomos para que quepa en W por H
  function encajar(m, W, H, o) {
    var xs = m.pos.map(function (p) { return p[0]; }), ys = m.pos.map(function (p) { return p[1]; });
    var x0 = Math.min.apply(null, xs), x1 = Math.max.apply(null, xs), y0 = Math.min.apply(null, ys), y1 = Math.max.apply(null, ys);
    var margen = o.margen != null ? o.margen : 1.25 + (m.q ? .3 : 0);
    var U = Math.min(o.maxU || 230, (W - 2 * (o.pad || 10)) / (x1 - x0 + margen), (H - 2 * (o.pad || 10)) / (y1 - y0 + margen));
    var cx = W / 2 - (x0 + x1) / 2 * U + (o.dx || 0), cy = H / 2 - (y0 + y1) / 2 * U + (o.dy || 0);
    var R = Math.max(o.minR || 12, Math.min(o.maxR || 56, U * (o.rFac || .25)));
    return { U: U, R: R, xy: m.pos.map(function (p) { return [cx + p[0] * U, cy + p[1] * U]; }), caja: [cx + x0 * U, cy + y0 * U, cx + x1 * U, cy + y1 * U] };
  }

  // Huecos con par: de una cuenta de pares a qué huecos se llenan (el primero, el de fuera)
  function repartir(m, p) { return m.huecos.map(function (h, k) { var r = []; for (var i = 0; i < Math.min(p[k], h.length); i++) r.push(i); return r; }); }

  // o: { W, H, cuentas, tocable, estados: [ok|bad|''], pista, cargas, dativo, anillos, onEnlace(j), onHueco(k, i), foco }
  // est: { o: [órdenes], h: [[huecos con par] por átomo] }
  function dibujar(svg, m, est, o) {
    o = o || {};
    while (svg.firstChild) svg.removeChild(svg.firstChild);
    var W = o.W, H = o.H, E = encajar(m, W, H, o), U = E.U, R = E.R, P = E.xy;
    var fs = R * 1.25, dot = Math.max(2.2, R * .105), sep = Math.max(5, R * .2), lw = Math.max(2.2, R * .09), lsep = Math.max(5, R * .2);
    var defs = el('defs', {}, svg);
    var mk = el('marker', { id: 'flecha-dat' + (o.id || ''), viewBox: '0 0 10 10', refX: 7, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: TINTA }, mk);
    var mk2 = el('marker', { id: 'flecha-pista' + (o.id || ''), viewBox: '0 0 10 10', refX: 6, refY: 5, markerWidth: 6, markerHeight: 6, orient: 'auto' }, defs);
    el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#2b78c2' }, mk2);
    var g = el('g', { class: 'lw' }, svg);
    var estados = o.estados || [];
    // Anillos de cada átomo (punteados, con el color de su cuenta)
    if (o.anillos !== false) m.s.forEach(function (s, k) {
      var st = estados[k], col = st === 'bad' ? '#ff6b6b' : st === 'ok' ? '#2fd39a' : '#9fbfd9';
      el('circle', { cx: P[k][0], cy: P[k][1], r: R, fill: st === 'bad' ? 'rgba(255,107,107,.08)' : st === 'ok' ? 'rgba(47,211,154,.07)' : 'none', stroke: col, 'stroke-width': Math.max(1.5, R * .055), 'stroke-dasharray': (R * .06).toFixed(1) + ' ' + (R * .14).toFixed(1), 'stroke-linecap': 'round', class: 'anillo' }, g);
    });
    // Enlaces
    m.en.forEach(function (e, j) {
      var A = P[e[0]], B = P[e[1]], dx = B[0] - A[0], dy = B[1] - A[1], d = Math.hypot(dx, dy), ux = dx / d, uy = dy / d, px = -uy, py = ux;
      var a0 = R * .72, x1 = A[0] + ux * a0, y1 = A[1] + uy * a0, x2 = B[0] - ux * a0, y2 = B[1] - uy * a0;
      var gb = el('g', { class: 'enlace' + (o.tocable ? ' toca' : '') }, g);
      if (o.tocable) {
        var mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ln = Math.hypot(x2 - x1, y2 - y1) + 14, an = Math.atan2(dy, dx) / RAD, alto = Math.max(34, R * .8);
        var foco = o.foco && o.foco.indexOf(j) >= 0;
        el('rect', { x: mx - ln / 2, y: my - alto / 2, width: ln, height: alto, rx: alto / 2, class: 'zona' + (foco ? ' foco' : ''), transform: 'rotate(' + an.toFixed(2) + ' ' + mx.toFixed(1) + ' ' + my.toFixed(1) + ')' }, gb);
        gb.setAttribute('tabindex', '0'); gb.setAttribute('role', 'button');
        gb.setAttribute('aria-label', 'Enlace ' + m.s[e[0]] + '–' + m.s[e[1]] + ', ' + window.MOTOR.nombreOrden(est.o[j]) + '. Toca para cambiarlo');
        var act = function (ev) { if (ev) ev.preventDefault(); o.onEnlace(j); };
        gb.addEventListener('click', act);
        gb.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') act(ev); });
      }
      var n = est.o[j];
      var dat = o.dativo && !o.tocable && m.dativo === e[1] && n === 1;
      for (var i = 0; i < n; i++) {
        var off = (i - (n - 1) / 2) * lsep;
        el('line', { x1: x1 + px * off, y1: y1 + py * off, x2: x2 + px * off, y2: y2 + py * off, stroke: TINTA, 'stroke-width': lw, 'stroke-linecap': 'round', 'marker-end': dat ? 'url(#flecha-dat' + (o.id || '') + ')' : null }, gb);
      }
    });
    // Átomos, huecos y pares
    m.s.forEach(function (s, k) {
      var A = P[k], h = m.huecos[k], llenos = est.h[k] || [];
      h.forEach(function (ang, i) {
        var v = [Math.cos(ang * RAD), Math.sin(ang * RAD)], cx = A[0] + v[0] * R * .8, cy = A[1] + v[1] * R * .8;
        var lleno = llenos.indexOf(i) >= 0;
        var gh = el('g', { class: 'hueco' + (lleno ? ' lleno' : '') + (o.tocable ? ' toca' : '') }, g);
        if (o.tocable) {
          el('circle', { cx: cx, cy: cy, r: Math.max(17, R * .36), class: 'zona-h' }, gh);
          if (!lleno) el('rect', { x: cx - sep * 1.6, y: cy - R * .17, width: sep * 3.2, height: R * .34, rx: R * .17, class: 'vacio', transform: 'rotate(' + (ang + 90).toFixed(1) + ' ' + cx.toFixed(1) + ' ' + cy.toFixed(1) + ')' }, gh);
          gh.setAttribute('tabindex', '0'); gh.setAttribute('role', 'button');
          gh.setAttribute('aria-label', (lleno ? 'Par libre de ' : 'Hueco para un par en ') + s + '. Toca para ' + (lleno ? 'quitarlo' : 'ponerlo'));
          var act = function (ev) { if (ev) ev.preventDefault(); o.onHueco(k, i); };
          gh.addEventListener('click', act);
          gh.addEventListener('keydown', function (ev) { if (ev.key === 'Enter' || ev.key === ' ') act(ev); });
        }
        if (lleno) { var pxp = -v[1], pyp = v[0]; [-1, 1].forEach(function (q) { el('circle', { cx: cx + pxp * sep * q / 1.6, cy: cy + pyp * sep * q / 1.6, r: dot, fill: TINTA }, gh); }); }
      });
      txt('text', { x: A[0], y: A[1] + fs * .35, 'text-anchor': 'middle', 'font-size': fs * (s.length > 1 ? .86 : 1), 'font-weight': 600, fill: TINTA, class: 'simbolo' }, g, s);
      // Cuenta de electrones del átomo (Practicar)
      if (o.cuentas && o.cuentas[k] != null) {
        var c = o.cuentas[k], pm = m.permit[k], st = estados[k];
        var t = (st === 'bad' || st === 'falta') && pm.length === 1 && c < pm[0] ? c + '/' + pm[0] : String(c);
        var bw = Math.max(28, 9 + t.length * 9.5), bx = A[0] + R * .74, by = A[1] - R * .9;
        var gc = el('g', { class: 'cuenta' }, g);
        el('rect', { x: bx - bw / 2, y: by - 14, width: bw, height: 28, rx: 14, fill: st === 'bad' ? '#ff6b6b' : st === 'ok' ? '#2fd39a' : st === 'falta' ? '#7f9bb5' : '#5b9bd5', stroke: '#fff', 'stroke-width': 2.5 }, gc);
        txt('text', { x: bx, y: by + 6, 'text-anchor': 'middle', 'font-size': 17, 'font-weight': 700, fill: st === 'ok' ? '#0c5a3f' : '#fff' }, gc, t);
      }
      // Carga formal (soluciones)
      if (o.cargas && o.cargas[k]) {
        var fcv = o.cargas[k], fx = A[0] - R * .92, fy = A[1] - R * .92, rr = Math.max(10, R * .3);
        el('circle', { cx: fx, cy: fy, r: rr, fill: fcv > 0 ? '#fff1ef' : '#eef6ff', stroke: fcv > 0 ? '#c0392b' : '#2b78c2', 'stroke-width': 2 }, g);
        txt('text', { x: fx, y: fy + rr * .42, 'text-anchor': 'middle', 'font-size': rr * 1.15, 'font-weight': 700, fill: fcv > 0 ? '#c0392b' : '#2b78c2' }, g, (Math.abs(fcv) > 1 ? Math.abs(fcv) : '') + (fcv > 0 ? '+' : '−'));
      }
    });
    // Corchetes y carga del ion
    if (m.q) {
      var c0 = E.caja, mg = R * 1.45, X0 = c0[0] - mg, X1 = c0[2] + mg, Y0 = c0[1] - mg, Y1 = c0[3] + mg, t2 = R * .3;
      ['M' + (X0 + t2) + ',' + Y0 + ' H' + X0 + ' V' + Y1 + ' H' + (X0 + t2), 'M' + (X1 - t2) + ',' + Y0 + ' H' + X1 + ' V' + Y1 + ' H' + (X1 - t2)].forEach(function (d) {
        el('path', { d: d, fill: 'none', stroke: TINTA, 'stroke-width': lw, 'stroke-linejoin': 'round' }, g);
      });
      txt('text', { x: X1 + R * .2, y: Y0 + fs * .45, 'font-size': fs * .62, 'font-weight': 600, fill: TINTA }, g, (Math.abs(m.q) > 1 ? Math.abs(m.q) : '') + (m.q > 0 ? '+' : '−'));
    }
    // Pista: «este par, al enlace»
    if (o.pista) {
      var pz = o.pista, A2 = P[pz.de], e2 = m.en[pz.enlace], B2 = P[e2[0] === pz.de ? e2[1] : e2[0]];
      var hs = m.huecos[pz.de], ll = est.h[pz.de] || [], hi = ll.length ? ll[0] : 0;
      // El par lleno más cercano al enlace, por el lado de arriba si se puede
      var ab = Math.atan2(B2[1] - A2[1], B2[0] - A2[0]) / RAD, mejor = null;
      ll.forEach(function (i) { var d = window.MOTOR.dif(hs[i], ab) + (Math.sin(hs[i] * RAD) > .3 ? 1 : 0); if (d > 20 && (mejor == null || d < window.MOTOR.dif(hs[mejor], ab) + (Math.sin(hs[mejor] * RAD) > .3 ? 1 : 0))) mejor = i; });
      if (mejor != null) hi = mejor;
      var va = [Math.cos(hs[hi] * RAD), Math.sin(hs[hi] * RAD)], sx = A2[0] + va[0] * R * 1.25, sy = A2[1] + va[1] * R * 1.25;
      var mx2 = (A2[0] + B2[0]) / 2, my2 = (A2[1] + B2[1]) / 2, ux2 = (B2[0] - A2[0]), uy2 = (B2[1] - A2[1]), dd = Math.hypot(ux2, uy2);
      var nx = -uy2 / dd, ny = ux2 / dd; if (nx * va[0] + ny * va[1] < 0) { nx = -nx; ny = -ny; }
      var ex = mx2 + nx * R * .55, ey = my2 + ny * R * .55;
      var c1x = sx + va[0] * R * 1.3, c1y = sy + va[1] * R * 1.3, c2x = ex + nx * R * 1.6, c2y = ey + ny * R * 1.6;
      var gp = el('g', { class: 'pista' }, g);
      el('path', { d: 'M' + sx + ',' + sy + ' C' + c1x + ',' + c1y + ' ' + c2x + ',' + c2y + ' ' + ex + ',' + ey, fill: 'none', stroke: '#2b78c2', 'stroke-width': 3.5, 'stroke-dasharray': '8 6', 'marker-end': 'url(#flecha-pista' + (o.id || '') + ')' }, gp);
      var lx = (c1x + c2x) / 2, ly = Math.min(c1y, c2y) - 12;
      if (ny > 0) ly = Math.max(c1y, c2y) + 24;
      txt('text', { x: lx, y: ly, 'text-anchor': 'middle', 'font-size': Math.max(15, Math.min(18, R * .34)), 'font-weight': 600, fill: '#2b78c2' }, gp, 'este par, al enlace');
    }
    return { xy: P, U: U, R: R };
  }

  // Estructura buena con pares en sus huecos (para soluciones)
  function solucion(m, f) { f = f || m.formas[0]; return { o: f.o.slice(), h: repartir(m, f.p) }; }
  function estDeHuecos(m, est) { return { o: est.o, p: est.h.map(function (l) { return l.length; }) }; }

  // SVG en texto (para la hoja y el «por qué»): se dibuja en un svg suelto
  function aTexto(m, f, W, H, o) {
    var svg = document.createElementNS(NS, 'svg');
    svg.setAttribute('viewBox', '0 0 ' + W + ' ' + H); svg.setAttribute('width', W); svg.setAttribute('height', H);
    o = Object.assign({ W: W, H: H, anillos: false, maxR: 40 }, o || {});
    dibujar(svg, m, solucion(m, f), o);
    return svg.outerHTML;
  }

  window.LEWIS = { dibujar: dibujar, solucion: solucion, repartir: repartir, estDeHuecos: estDeHuecos, aTexto: aTexto, encajar: encajar };
})();
