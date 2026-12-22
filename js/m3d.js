// Entrenador de Lewis y geometría · la molécula en 3D (SVG, sin librerías)
// Bolas y palos con los pares libres del central como lóbulos translúcidos,
// el poliedro de las regiones de electrones, el ángulo y los dipolos de enlace.
// Se gira arrastrando (ratón o dedo) o con las flechas del teclado.
// «Levantar»: el dibujo plano de Lewis se convierte en la molécula 3D.
(function () {
  'use strict';
  var NS = 'http://www.w3.org/2000/svg', RAD = Math.PI / 180, M = window.MOTOR;
  var COLOR = { H: ['#ffffff', '#a9bccf', '#13304a'], C: ['#6b7785', '#20262e', '#fff'], N: ['#6f8cff', '#1c2f9e', '#fff'], O: ['#ff7a7a', '#b02424', '#fff'],
    F: ['#b5ec7a', '#4f8a1e', '#13304a'], Cl: ['#62d896', '#1d7a45', '#fff'], Br: ['#d0694c', '#6b2414', '#fff'], I: ['#b18cff', '#4b2a99', '#fff'],
    S: ['#ffe066', '#b38600', '#3d2a00'], P: ['#ffad5c', '#a85400', '#fff'], B: ['#ffc2ae', '#b85a3c', '#13304a'], Be: ['#d6f58f', '#6b8f1e', '#13304a'],
    Si: ['#e8bf94', '#8a5a2c', '#fff'], Xe: ['#6fe3ff', '#147a99', '#06303d'] };
  var MEDIO = { H: '#dfe8f1', C: '#4a5560', N: '#4763e6', O: '#e04646', F: '#8cc94c', Cl: '#3fb06e', Br: '#a2452b', I: '#8a64e6', S: '#f2c230', P: '#f08a2a', B: '#f09a80', Be: '#a8cf55', Si: '#c99560', Xe: '#3cc4e6' };
  function el(tag, at, padre) { var e = document.createElementNS(NS, tag); for (var k in at) if (at[k] != null) e.setAttribute(k, at[k]); if (padre) padre.appendChild(e); return e; }
  function norm(v) { var d = Math.hypot(v[0], v[1], v[2]) || 1; return [v[0] / d, v[1] / d, v[2] / d]; }
  function cruz(a, b) { return [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]]; }
  function suma(a, b, k) { k = k == null ? 1 : k; return [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k]; }
  function esc(a, k) { return [a[0] * k, a[1] * k, a[2] * k]; }
  function punto(a, b) { return a[0] * b[0] + a[1] * b[1] + a[2] * b[2]; }
  function largo(s) { return s === 'H' ? .78 : 1; }
  function radio(s) { return s === 'H' ? .2 : M.PER[s] === 2 ? .27 : .32; }

  // Direcciones de las regiones de electrones (y = abajo en pantalla, z hacia ti)
  function regiones(reg, lp, ang) {
    var s = Math.sin, c = Math.cos, t, ch, sh;
    if (reg === 2) return { lig: [[-1, 0, 0], [1, 0, 0]], lp: [] };
    if (reg === 3 && lp === 0) return { lig: [[0, -1, 0], [-.866, .5, 0], [.866, .5, 0]], lp: [] };
    if (reg === 3) { t = (ang || 118) * RAD / 2; return { lig: [[-s(t), c(t), 0], [s(t), c(t), 0]], lp: [[0, -1, 0]] }; }
    if (reg === 4 && lp === 0) {
      var r = Math.sqrt(8 / 9);
      return { lig: [[0, -1, 0], [-r, 1 / 3, 0], [r / 2, 1 / 3, -r * .866], [r / 2, 1 / 3, r * .866]], lp: [] };
    }
    if (reg === 4 && lp === 1) {
      ch = Math.sqrt((Math.cos((ang || 107) * RAD) + .5) / 1.5); sh = Math.sqrt(1 - ch * ch);
      return { lig: [0, 1, 2].map(function (k) { var f = k * 2 * Math.PI / 3 + Math.PI / 2 + Math.PI / 3; return [sh * c(f), ch, sh * s(f)]; }), lp: [[0, -1, 0]] };
    }
    if (reg === 4) { t = (ang || 104.5) * RAD / 2; var b = 57.5 * RAD; return { lig: [[-s(t), c(t), 0], [s(t), c(t), 0]], lp: [[0, -c(b), s(b)], [0, -c(b), -s(b)]] }; }
    var ax = [[0, -1, 0], [0, 1, 0]], eq = [[1, 0, 0], [-.5, 0, .866], [-.5, 0, -.866]];
    if (reg === 5 && lp === 0) return { lig: ax.concat(eq), lp: [] };
    if (reg === 5 && lp === 1) return { lig: ax.concat([eq[1], eq[2]]), lp: [eq[0]] };
    if (reg === 5 && lp === 2) return { lig: ax.concat([eq[0]]), lp: [eq[1], eq[2]] };
    if (reg === 5) return { lig: ax, lp: eq };
    var oc = [[0, -1, 0], [0, 1, 0], [1, 0, 0], [-1, 0, 0], [0, 0, 1], [0, 0, -1]];
    if (lp === 0) return { lig: oc, lp: [] };
    if (lp === 1) return { lig: oc.slice(1), lp: [oc[0]] };
    return { lig: oc.slice(2), lp: [oc[0], oc[1]] };
  }
  // Direcciones alrededor de un centro dado el eje hacia el otro centro
  function alrededor(u, tipo, fase) {
    var a = Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0], e1 = norm(cruz(u, a)), e2 = cruz(u, e1), r = [], th, n;
    if (tipo === 4) { th = 109.47 * RAD; n = 3; } else if (tipo === 3) { th = 120 * RAD; n = 2; } else { th = Math.PI; n = 1; }
    for (var k = 0; k < n; k++) { var f = fase + k * 2 * Math.PI / n; r.push(suma(esc(u, Math.cos(th)), suma(esc(e1, Math.cos(f)), e2, Math.sin(f)), Math.sin(th))); }
    return r;
  }

  // ---------- Modelo 3D de una estructura ----------
  function modelo(m, f) {
    f = f || m.formas[0];
    var n = m.s.length, at = m.s.map(function (s) { return { s: s, p: [0, 0, 0] }; }), lps = [], c = m.sobre;
    if (m.c == null && !m.cs) {
      var L0 = m.s.indexOf('H') >= 0 ? .78 : 1;
      at[0].p = [-L0 / 2, 0, 0]; at[1].p = [L0 / 2, 0, 0];
    } else if (m.c != null) {
      var vec = m.vec[m.c].map(function (v) { return v[0]; }), R = regiones(m.reg, m.lpC, m.ang ? m.ang[0] : null);
      // Reparto de las direcciones: la que más se parece a su sitio en el dibujo plano
      var libres = R.lig.slice(), asign = {};
      var pares = [];
      vec.forEach(function (k) { var d2 = [m.pos[k][0] - m.pos[m.c][0], m.pos[k][1] - m.pos[m.c][1]], dd = Math.hypot(d2[0], d2[1]) || 1; libres.forEach(function (d, i) { pares.push([k, i, (d[0] * d2[0] + d[1] * d2[1]) / dd]); }); });
      pares.sort(function (a, b) { return b[2] - a[2]; });
      var usadas = {};
      pares.forEach(function (x) { if (asign[x[0]] == null && !usadas[x[1]]) { asign[x[0]] = libres[x[1]]; usadas[x[1]] = 1; } });
      vec.forEach(function (k) { at[k].p = esc(asign[k], largo(m.s[k])); });
      R.lp.forEach(function (d) { lps.push({ a: m.c, d: d }); });
      // Átomos colgados de un vecino (los H del H2SO4)
      m.s.forEach(function (s, k) {
        if (k === m.c || vec.indexOf(k) >= 0) return;
        var padre = m.vec[k][0][0], u = norm(at[padre].p), w = norm(cruz(u, Math.abs(u[1]) < .9 ? [0, 1, 0] : [1, 0, 0]));
        if (w[2] < 0) w = esc(w, -1);
        at[k].p = suma(at[padre].p, norm(suma(esc(u, Math.cos(75 * RAD)), w, Math.sin(75 * RAD))), largo(s));
      });
    } else {
      // Dos centros sobre el eje x
      var A = m.cs[0], B = m.cs[1];
      at[A].p = [-.5, 0, 0]; at[B].p = [.5, 0, 0];
      var gauche = m.s[A] === 'O' || m.s[A] === 'N';
      [[A, B, [1, 0, 0], 0], [B, A, [-1, 0, 0], gauche ? 111 * RAD : (f.o[0] === 2 ? 0 : Math.PI / 3)]].forEach(function (x) {
        var k = x[0], otro = x[1], u = x[2], vec2 = m.vec[k].map(function (v) { return v[0]; }).filter(function (v) { return v !== otro; });
        var reg = vec2.length + 1 + f.p[k];
        var ds = alrededor(u, reg, x[3] + (f.o[0] === 2 && k === B ? Math.PI : 0));
        if (f.o[0] === 2 && k === B) ds = ds.reverse();
        vec2.forEach(function (v, i) { at[v].p = suma(at[k].p, ds[i], largo(m.s[v])); });
        for (var i = vec2.length; i < ds.length; i++) lps.push({ a: k, d: ds[i] });
      });
    }
    at.forEach(function (a) { a.r = radio(a.s); });
    return { at: at, en: m.en.map(function (e, j) { return [e[0], e[1], f.o[j]]; }), lps: lps, c: c };
  }

  // ---------- Vista que se dibuja y se gira ----------
  var uid = 0;

  // Busca un giro inicial en el que ningún átomo tape a otro ni un par libre tape al átomo
  function choque(mod, ay, ax) {
    var cen = [0, 0, 0]; mod.at.forEach(function (a) { cen = suma(cen, a.p, 1 / mod.at.length); });
    if (mod.c != null) cen = mod.at[mod.c].p;
    function r(p) {
      var x = p[0] - cen[0], y = p[1] - cen[1], z = p[2] - cen[2];
      var c = Math.cos(ay), s = Math.sin(ay), x1 = c * x + s * z, z1 = -s * x + c * z;
      c = Math.cos(ax); s = Math.sin(ax); return [x1, c * y - s * z1, s * y + c * z1];
    }
    var P = mod.at.map(function (a) { return r(a.p); }), pen = 0;
    for (var i = 0; i < P.length; i++) for (var j = i + 1; j < P.length; j++) {
      var d = Math.hypot(P[i][0] - P[j][0], P[i][1] - P[j][1]), o = (mod.at[i].r + mod.at[j].r) * .9 - d;
      if (o > 0) pen += o;
    }
    mod.lps.forEach(function (l) {
      var q = r(suma(mod.at[l.a].p, l.d, .75)), a = P[l.a], dz = (a[2] - q[2]) / .75;
      if (dz > .3) pen += (dz - .3) * .6;
    });
    return pen;
  }
  function mejorVista(mod, ay0, ax0) {
    if (choque(mod, ay0, ax0) < .02) return { ay: ay0, ax: ax0 };
    var mejor = null;
    for (var ay = 0; ay < 2 * Math.PI; ay += Math.PI / 24) for (var ax = -.7; ax <= .71; ax += .1) {
      var dA = Math.abs(((ay - ay0) % (2 * Math.PI) + 3 * Math.PI) % (2 * Math.PI) - Math.PI);
      var sc = choque(mod, ay, ax) + .04 * (dA + Math.abs(ax - ax0));
      if (!mejor || sc < mejor.sc) mejor = { sc: sc, ay: ay, ax: ax };
    }
    return mejor;
  }
  function vista(svg, mod, o) {
    var id = 'm3' + (++uid);
    var st = Object.assign({ ay: .45, ax: .32, pares: true, quitar: false, angulo: false, dipolos: false, t: 1, auto: false, etiqueta: true }, o || {});
    var W = 0, H = 0, sx = 0, sy = 0, k0 = 1;
    var ext = Math.max.apply(null, mod.at.map(function (a) { return Math.hypot(a.p[0], a.p[1], a.p[2]) + a.r; }).concat(mod.lps.map(function () { return 1.15; })));
    var cen = [0, 0, 0];
    if (mod.c == null) { mod.at.forEach(function (a) { cen = suma(cen, a.p, 1 / mod.at.length); }); }
    function rot(p) {
      var x = p[0] - cen[0], y = p[1] - cen[1], z = p[2] - cen[2];
      var c = Math.cos(st.ay), s = Math.sin(st.ay), x1 = c * x + s * z, z1 = -s * x + c * z;
      c = Math.cos(st.ax); s = Math.sin(st.ax);
      return [x1, c * y - s * z1, s * y + c * z1];
    }
    function proy(p) { var r = rot(p), k = 1 - r[2] * .1; return { x: sx + r[0] * k0 * k, y: sy + r[1] * k0 * k, z: r[2], k: k }; }
    function defs() {
      var d = el('defs', {}, svg);
      Object.keys(COLOR).forEach(function (s) {
        var g = el('radialGradient', { id: id + s, cx: '35%', cy: '30%', r: '75%' }, d);
        el('stop', { offset: '0%', 'stop-color': '#fff' }, g); el('stop', { offset: '26%', 'stop-color': COLOR[s][0] }, g); el('stop', { offset: '100%', 'stop-color': COLOR[s][1] }, g);
      });
      var lp = el('radialGradient', { id: id + 'LP', cx: '50%', cy: '35%', r: '70%' }, d);
      el('stop', { offset: '0%', 'stop-color': '#fff3b0', 'stop-opacity': .95 }, lp); el('stop', { offset: '100%', 'stop-color': '#ffc23d', 'stop-opacity': .55 }, lp);
      el('filter', { id: id + 'sombra' }, d).innerHTML = '<feGaussianBlur stdDeviation="6"/>';
      var mk = el('marker', { id: id + 'fd', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 4, markerHeight: 4, orient: 'auto' }, d);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#7b4dff' }, mk);
      var mk2 = el('marker', { id: id + 'fr', viewBox: '0 0 10 10', refX: 5, refY: 5, markerWidth: 3.2, markerHeight: 3.2, orient: 'auto' }, d);
      el('path', { d: 'M0,0 L10,5 L0,10 z', fill: '#e0a100' }, mk2);
    }
    function lerp(a, b, t) { return a + (b - a) * t; }
    function pintar() {
      W = svg.clientWidth || +svg.getAttribute('width') || 400; H = svg.clientHeight || +svg.getAttribute('height') || 300;
      while (svg.firstChild) svg.removeChild(svg.firstChild);
      defs();
      var t = st.t, ease = t < 1 ? t * t * (3 - 2 * t) : 1;
      sx = W / 2 + (st.dx || 0); sy = H / 2 + (st.dy || 0);
      k0 = Math.min(W * .9, H * .82) / (2 * ext) * (st.zoom || 1);
      var P = mod.at.map(function (a, i) {
        var q = proy(a.p);
        if (ease < 1 && st.desde) { var d = st.desde[i]; q.x = lerp(d[0], q.x, ease); q.y = lerp(d[1], q.y, ease); q.k = lerp(1, q.k, ease); }
        return q;
      });
      var cosas = [];
      // Sombra en el suelo
      if (ease > .5) el('ellipse', { cx: sx, cy: sy + ext * k0 * .95, rx: ext * k0 * .95, ry: ext * k0 * .14, fill: 'rgba(19,48,74,.15)', filter: 'url(#' + id + 'sombra)', opacity: (ease - .5) * 2 }, svg);
      var c = mod.c, centro = c != null ? P[c] : null;
      // Puntas: ligandos y pares (para poliedro y siluetas)
      var verPares = st.pares && !st.quitar && ease > .55;
      if (c != null && ease > .6 && !st.sinAristas) {
        var tips = [], vcs = [];
        mod.en.forEach(function (e) { var o2 = e[0] === c ? e[1] : e[1] === c ? e[0] : -1; if (o2 >= 0) { tips.push(P[o2]); vcs.push(norm(suma(mod.at[o2].p, mod.at[c].p, -1))); } });
        var nl = tips.length;
        if (verPares) mod.lps.forEach(function (lp) { if (lp.a === c) { tips.push(proy(suma(mod.at[c].p, lp.d, .95))); vcs.push(lp.d); } });
        if (tips.length >= 3 || (tips.length === 2 && punto(vcs[0], vcs[1]) > -.98)) {
          for (var i = 0; i < tips.length; i++) for (var j = i + 1; j < tips.length; j++) {
            if (Math.acos(Math.max(-1, Math.min(1, punto(vcs[i], vcs[j])))) / RAD > 121) continue;
            (function (a, b, ambos) {
              cosas.push({ z: 50 + (a.z + b.z) / 2, f: function () { el('line', { x1: a.x, y1: a.y, x2: b.x, y2: b.y, stroke: st.quitar ? '#2b78c2' : '#7da6c8', 'stroke-width': st.quitar ? 2.5 : 2, 'stroke-dasharray': '6 7', opacity: (ease - .6) * 2.5, class: 'arista' }, svg); } });
            })(tips[i], tips[j], i < nl && j < nl);
          }
        }
      }
      // Enlaces
      mod.en.forEach(function (e) {
        var A = P[e[0]], B = P[e[1]], sa = mod.at[e[0]].s, sb = mod.at[e[1]].s;
        cosas.push({ z: (A.z + B.z) / 2 + 1.2, f: function () {
          var dx = B.x - A.x, dy = B.y - A.y, d = Math.hypot(dx, dy) || 1, px = -dy / d, py = dx / d, n = e[2], w = Math.max(5, k0 * .13);
          var ws = n === 1 ? w : w * (n === 2 ? .62 : .5), sep = n === 1 ? 0 : ws * 1.25;
          for (var i = 0; i < n; i++) {
            var off = (i - (n - 1) / 2) * sep, ax = A.x + px * off, ay = A.y + py * off, bx = B.x + px * off, by = B.y + py * off, mx = (ax + bx) / 2, my = (ay + by) / 2;
            el('line', { x1: ax, y1: ay, x2: bx, y2: by, stroke: '#071a2b', 'stroke-width': ws + 5, 'stroke-linecap': 'round' }, svg);
            el('line', { x1: ax, y1: ay, x2: mx, y2: my, stroke: MEDIO[sa], 'stroke-width': ws, 'stroke-linecap': 'round' }, svg);
            el('line', { x1: mx, y1: my, x2: bx, y2: by, stroke: MEDIO[sb], 'stroke-width': ws, 'stroke-linecap': 'round' }, svg);
            el('line', { x1: ax - ws * .18, y1: ay - ws * .18, x2: bx - ws * .18, y2: by - ws * .18, stroke: 'rgba(255,255,255,.45)', 'stroke-width': Math.max(1.5, ws * .22), 'stroke-linecap': 'round' }, svg);
          }
        } });
      });
      // Pares libres (lóbulos)
      var liEt = -1, yEt = 1e9; if (verPares) mod.lps.forEach(function (lp, li) { var T0 = proy(suma(mod.at[lp.a].p, lp.d, .95)); if (T0.y < yEt) { yEt = T0.y; liEt = li; } });
      if (verPares) mod.lps.forEach(function (lp, li) {
        var N = P[lp.a], T = proy(suma(mod.at[lp.a].p, lp.d, .95));
        var dzl = (N.z - T.z) / .95, zl = dzl > .6 ? T.z : Math.max(N.z + (T.z - N.z) * .5, N.z + .01);
        cosas.push({ z: zl, f: function () {
          var dx = T.x - N.x, dy = T.y - N.y, d = Math.hypot(dx, dy), ux, uy, w = k0 * .34;
          if (d < k0 * .25) { // apunta hacia ti o hacia atrás: se ve como un óvalo
            el('ellipse', { cx: N.x + dx, cy: N.y + dy, rx: w * .95, ry: w * .95, fill: 'url(#' + id + 'LP)', stroke: '#e0a100', 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: (ease - .55) * 2.2, class: 'lobulo' }, svg);
            [-1, 1].forEach(function (q) { el('circle', { cx: N.x + dx + q * 11, cy: N.y + dy, r: 6.5, fill: '#13304a', stroke: '#fff', 'stroke-width': 2 }, svg); });
            return;
          }
          ux = dx / d; uy = dy / d; var px = -uy, py = ux, tip = [N.x + ux * d * 1.12, N.y + uy * d * 1.12];
          var pth = 'M' + N.x + ',' + N.y + ' C' + (N.x + px * w * .9 + ux * d * .3) + ',' + (N.y + py * w * .9 + uy * d * .3) + ' ' + (tip[0] + px * w * 1.05) + ',' + (tip[1] + py * w * 1.05) + ' ' + tip[0] + ',' + tip[1] +
            ' C' + (tip[0] - px * w * 1.05) + ',' + (tip[1] - py * w * 1.05) + ' ' + (N.x - px * w * .9 + ux * d * .3) + ',' + (N.y - py * w * .9 + uy * d * .3) + ' ' + N.x + ',' + N.y + 'Z';
          el('path', { d: pth, fill: 'url(#' + id + 'LP)', stroke: '#e0a100', 'stroke-width': 2.5, 'stroke-dasharray': '7 5', opacity: Math.min(1, (ease - .55) * 2.2), class: 'lobulo' }, svg);
          var c1 = [N.x + ux * d * .8, N.y + uy * d * .8];
          [-1, 1].forEach(function (q) { el('circle', { cx: c1[0] + px * 11 * q, cy: c1[1] + py * 11 * q, r: 6.5, fill: '#13304a', stroke: '#fff', 'stroke-width': 2 }, svg); });
          if (li === liEt && st.etiqueta && ease >= 1) { var tx = el('text', { x: tip[0] + (ux >= 0 ? 20 : -20), y: tip[1] - 2, 'text-anchor': ux >= -.2 ? 'start' : 'end', 'font-size': 17, 'font-weight': 600, fill: '#8a5a00', class: 'et-par' }, svg); tx.textContent = 'par libre'; }
        } });
      });
      // Átomos
      mod.at.forEach(function (a, i) {
        var q = P[i];
        cosas.push({ z: q.z, f: function () {
          var r = a.r * k0 * q.k, col = COLOR[a.s];
          var rr = ease < 1 && st.desdeR ? lerp(st.desdeR, r, ease) : r;
          el('circle', { cx: q.x, cy: q.y, r: rr, fill: 'url(#' + id + a.s + ')', stroke: '#071a2b', 'stroke-width': 3 }, svg);
          var t2 = el('text', { x: q.x, y: q.y + rr * .36, 'text-anchor': 'middle', 'font-size': Math.max(12, rr * (a.s.length > 1 ? .82 : 1)), 'font-weight': 600, fill: col[2] }, svg); t2.textContent = a.s;
        } });
      });
      cosas.sort(function (a, b) { return b.z - a.z; }).forEach(function (x) { x.f(); });
      if (ease >= 1 && st.angulo && st.ang) arco(P);
      if (ease >= 1 && st.dipolos) dipolos(P);
    }
    // Arco del ángulo entre dos vecinos del central
    function arco(P) {
      var c = mod.c; if (c == null) return;
      var ends = st.ang[1].split('–'), quiero = [ends[0], ends[2]];
      var vec = []; mod.en.forEach(function (e) { var o2 = e[0] === c ? e[1] : e[1] === c ? e[0] : -1; if (o2 >= 0) vec.push(o2); });
      var mejor = null, N = P[c];
      for (var i = 0; i < vec.length; i++) for (var j = 0; j < vec.length; j++) {
        if (i === j || mod.at[vec[i]].s !== quiero[0] || mod.at[vec[j]].s !== quiero[1]) continue;
        var a = P[vec[i]], b = P[vec[j]], a1 = Math.atan2(a.y - N.y, a.x - N.x), a2 = Math.atan2(b.y - N.y, b.x - N.x);
        var dl = a2 - a1; while (dl > Math.PI) dl -= 2 * Math.PI; while (dl < -Math.PI) dl += 2 * Math.PI;
        var err = Math.abs(Math.abs(dl) / RAD - st.ang[0]) + (a.z + b.z) * 8;
        if (!mejor || err < mejor.err) mejor = { err: err, a1: a1, dl: dl };
      }
      if (!mejor) return;
      var ra = k0 * .42, p1 = [N.x + ra * Math.cos(mejor.a1), N.y + ra * Math.sin(mejor.a1)], p2 = [N.x + ra * Math.cos(mejor.a1 + mejor.dl), N.y + ra * Math.sin(mejor.a1 + mejor.dl)];
      var large = Math.abs(mejor.dl) > Math.PI ? 1 : 0;
      el('path', { d: 'M' + p1 + ' A' + ra + ',' + ra + ' 0 ' + large + ' ' + (mejor.dl > 0 ? 1 : 0) + ' ' + p2, fill: 'none', stroke: '#e0a100', 'stroke-width': 4, 'stroke-linecap': 'round', class: 'arco' }, svg);
      var am = mejor.a1 + mejor.dl / 2, lx = N.x + (ra + 30) * Math.cos(am), ly = N.y + (ra + 30) * Math.sin(am);
      var tx = M.num(st.ang[0]) + '°', bw = 18 + tx.length * 12;
      el('rect', { x: lx - bw / 2, y: ly - 17, width: bw, height: 34, rx: 17, fill: '#ffd84a', stroke: '#071a2b', 'stroke-width': 2 }, svg);
      var t = el('text', { x: lx, y: ly + 7, 'text-anchor': 'middle', 'font-size': 21, 'font-weight': 700, fill: '#3d2a00' }, svg); t.textContent = tx;
    }
    // Dipolos de enlace (del menos al más electronegativo) y su suma
    function dipolos(P) {
      var tot = [0, 0, 0], g = el('g', { class: 'dipolos' }, svg);
      mod.en.forEach(function (e) {
        var a = mod.at[e[0]], b = mod.at[e[1]], d = M.EN[b.s] - M.EN[a.s];
        if (Math.abs(d) < .05) return;
        var de = d > 0 ? e[0] : e[1], a2 = d > 0 ? e[1] : e[0], v = suma(mod.at[a2].p, mod.at[de].p, -1);
        tot = suma(tot, norm(v), Math.abs(d));
        var A = P[de], B = P[a2], dx = B.x - A.x, dy = B.y - A.y, L = Math.hypot(dx, dy); if (L < 8) return;
        var ux = dx / L, uy = dy / L, px = -uy, py = ux, off = Math.max(14, k0 * .16);
        var f = Math.min(.8, .3 + Math.abs(d) * .45), s0 = .5 - f / 2, s1 = .5 + f / 2;
        var x1 = A.x + dx * s0 + px * off, y1 = A.y + dy * s0 + py * off, x2 = A.x + dx * s1 + px * off, y2 = A.y + dy * s1 + py * off;
        el('line', { x1: x1, y1: y1, x2: x2, y2: y2, stroke: '#7b4dff', 'stroke-width': 3.5, 'stroke-linecap': 'round', 'marker-end': 'url(#' + id + 'fd)' }, g);
        el('line', { x1: x1 + ux * 7 - px * 6, y1: y1 + uy * 7 - py * 6, x2: x1 + ux * 7 + px * 6, y2: y1 + uy * 7 + py * 6, stroke: '#7b4dff', 'stroke-width': 3, 'stroke-linecap': 'round' }, g);
      });
      var mag = Math.hypot(tot[0], tot[1], tot[2]);
      var cx = 0, cy = 0; P.forEach(function (q) { cx += q.x / P.length; cy += q.y / P.length; });
      if (mag < .12) {
        var t = el('text', { x: 20, y: 34, 'text-anchor': 'start', 'font-size': 18, 'font-weight': 600, fill: '#7b4dff', class: 'mu' }, g);
        t.textContent = 'Los dipolos se anulan: μ = 0';
        return;
      }
      var r0 = rot([0, 0, 0]), r1 = rot(tot), vx = (r1[0] - r0[0]), vy = (r1[1] - r0[1]), vl = Math.hypot(vx, vy) || 1;
      var Lr = k0 * Math.min(1.25, .55 + mag * .5), ex = cx + vx / vl * Lr, ey = cy + vy / vl * Lr;
      var r0c = mod.c != null ? mod.at[mod.c].r * k0 * .95 : k0 * .15; cx += vx / vl * r0c; cy += vy / vl * r0c; ex += vx / vl * r0c * .5; ey += vy / vl * r0c * .5;
      el('line', { x1: cx, y1: cy, x2: ex, y2: ey, stroke: '#071a2b', 'stroke-width': 11, 'stroke-linecap': 'round' }, g);
      el('line', { x1: cx, y1: cy, x2: ex, y2: ey, stroke: '#ffd84a', 'stroke-width': 7, 'stroke-linecap': 'round', 'marker-end': 'url(#' + id + 'fr)' }, g);
      var t2 = el('text', { x: ex + vx / vl * 26, y: ey + vy / vl * 26 + 7, 'text-anchor': 'middle', 'font-size': 22, 'font-weight': 700, fill: '#8a5a00', class: 'mu' }, g); t2.textContent = 'μ';
    }
    // Girar con el ratón, el dedo o el teclado
    var arr = null, raf = 0;
    function abajo(e) { arr = { x: e.clientX, y: e.clientY, ay: st.ay, ax: st.ax }; st.auto = false; if (svg.setPointerCapture) try { svg.setPointerCapture(e.pointerId); } catch (x) { /* nada */ } e.preventDefault(); }
    function mover(e) { if (!arr) return; st.ay = arr.ay + (e.clientX - arr.x) * .011; st.ax = Math.max(-1.4, Math.min(1.4, arr.ax + (e.clientY - arr.y) * .011)); pintar(); e.preventDefault(); }
    function arriba() { arr = null; }
    svg.addEventListener('pointerdown', abajo); svg.addEventListener('pointermove', mover);
    svg.addEventListener('pointerup', arriba); svg.addEventListener('pointercancel', arriba);
    svg.addEventListener('keydown', function (e) {
      var d = { ArrowLeft: [-.15, 0], ArrowRight: [.15, 0], ArrowUp: [0, -.15], ArrowDown: [0, .15] }[e.key];
      if (!d) return; st.ay += d[0]; st.ax = Math.max(-1.4, Math.min(1.4, st.ax + d[1])); st.auto = false; pintar(); e.preventDefault();
    });
    function bucle() {
      if (!svg.isConnected) return;
      if (st.auto) { st.ay += .006; pintar(); }
      raf = requestAnimationFrame(bucle);
    }
    raf = requestAnimationFrame(bucle);
    function levantar(desde, desdeR, ms, fin) {
      st.desde = desde; st.desdeR = desdeR; st.t = 0;
      var reducido = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;
      if (reducido || !desde) { st.t = 1; pintar(); if (fin) fin(); return; }
      var ay1 = st.ay, ax1 = st.ax, t0 = performance.now();
      (function paso(ahora) {
        if (!svg.isConnected) return;
        var t = Math.min(1, (ahora - t0) / (ms || 1100));
        st.t = t; st.ay = ay1 * t; st.ax = ax1 * t;
        pintar();
        if (t < 1) requestAnimationFrame(paso); else if (fin) fin();
      })(t0);
    }
    pintar();
    return {
      pintar: pintar, levantar: levantar,
      set: function (o2) { Object.assign(st, o2); pintar(); },
      st: st,
      parar: function () { cancelAnimationFrame(raf); svg.replaceWith(svg.cloneNode(false)); }
    };
  }

  // Suma de dipolos de enlace (para las pruebas)
  function sumaDipolos(mod) {
    var tot = [0, 0, 0];
    mod.en.forEach(function (e) { var a = mod.at[e[0]], b = mod.at[e[1]], d = M.EN[b.s] - M.EN[a.s]; tot = suma(tot, norm(suma(b.p, a.p, -1)), d); });
    return Math.hypot(tot[0], tot[1], tot[2]);
  }

  // ---------- Siluetas de la estantería y de las opciones ----------
  var REG = { lineal: [2, 0], angular: [4, 2], trigonal: [3, 0], piramidal: [4, 1], tetraedrica: [4, 0], bipiramide: [5, 0], balancin: [5, 1], formaT: [5, 2], octaedrica: [6, 0], piramideC: [6, 1], planoC: [6, 2] };
  function silueta(forma, o) {
    o = o || {};
    var s = o.s || 40, c = s / 2, L = s * .34, r = s * .11, rc = s * .15, R = REG[forma], d = regiones(R[0], R[1]);
    var ay = { trigonal: .25, angular: .0, lineal: 0, planoC: .55, octaedrica: .5, piramideC: .5 }[forma], ax = { planoC: .55, trigonal: .3, angular: 0 }[forma];
    ay = ay == null ? .45 : ay; ax = ax == null ? .28 : ax;
    function pr(v) {
      var x = v[0], y = v[1], z = v[2], cc = Math.cos(ay), ss = Math.sin(ay), x1 = cc * x + ss * z, z1 = -ss * x + cc * z;
      cc = Math.cos(ax); ss = Math.sin(ax); return [c + x1 * L, c + (cc * y - ss * z1) * L, ss * y + cc * z1];
    }
    var lig = d.lig.map(pr), lps = d.lp.map(pr), g = '';
    var col = o.color, lin = col ? (o.linea || '#cfe3f3') : (o.apagado || '#3b6a92'), bola = col ? (o.bola || '#eef7ff') : (o.bolaOff || '#2a5578');
    lps.forEach(function (p) { if (!o.sinPares) g += '<ellipse cx="' + (c + (p[0] - c) * .62).toFixed(1) + '" cy="' + (c + (p[1] - c) * .62).toFixed(1) + '" rx="' + (s * .1).toFixed(1) + '" ry="' + (s * .1).toFixed(1) + '" fill="' + (col ? 'rgba(255,216,74,.6)' : 'rgba(255,255,255,.07)') + '" stroke="' + (col ? '#e0a100' : lin) + '" stroke-width="1" stroke-dasharray="2 2"/>'; });
    var cosas = lig.map(function (p) { return { z: p[2], f: '<line x1="' + c + '" y1="' + c + '" x2="' + p[0].toFixed(1) + '" y2="' + p[1].toFixed(1) + '" stroke="' + lin + '" stroke-width="' + (s * .07).toFixed(1) + '" stroke-linecap="round"/><circle cx="' + p[0].toFixed(1) + '" cy="' + p[1].toFixed(1) + '" r="' + (r * (1 + p[2] * .12)).toFixed(1) + '" fill="' + bola + '" stroke="' + (o.borde || '#071a2b') + '" stroke-width="1.2"/>' }; });
    cosas.push({ z: 0, f: '<circle cx="' + c + '" cy="' + c + '" r="' + rc + '" fill="' + (col || bola) + '" stroke="' + (o.borde || '#071a2b') + '" stroke-width="1.3"/>' });
    cosas.sort(function (a, b) { return b.z - a.z; }).forEach(function (x) { g += x.f; });
    return '<svg width="' + s + '" height="' + s + '" viewBox="0 0 ' + s + ' ' + s + '" aria-hidden="true">' + g + '</svg>';
  }

  window.M3D = { mejorVista: mejorVista, modelo: modelo, vista: vista, silueta: silueta, sumaDipolos: sumaDipolos, regiones: regiones, REG: REG };
})();
