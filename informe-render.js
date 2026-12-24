/* Cantera Femenina · diseño del informe condicional (A4 apaisado, 1123 × 794 px).
 * Lo usan la vista previa de cantera.html y el envío automático (sync/informe-pdf.mjs, con Chrome),
 * así que la familia recibe exactamente lo que se ve en la vista previa.
 * Funciona con cualquier plantilla: cada apartado es una tarjeta; las valoraciones de 1 a 5 se dibujan
 * como barras, los tests como fichas con la variación, y la «gráfica» como radar de la media de cada apartado.
 *
 * InformeRender.render({ pl, val, ant, ficha, cat, periodo, temporada, escudo })
 * InformeRender.ajustar(elemento) reduce el informe para que quepa en una página.
 */
(function (root) {
  var ORO = '#d4a72c', NEGRO = '#111111', GRIS = '#6b6b6b', VERDE = '#1d8a3a', ROJO = '#c8120d';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n2(v) { return v == null || v === '' ? '' : String(v).replace('.', ','); }
  function num(v) { if (v == null || String(v).trim() === '') return null; var x = +String(v).replace(',', '.'); return isNaN(x) ? null : x; }
  function fmtF(d) { var m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? m[3] + '/' + m[2] + '/' + m[1] : String(d || ''); }
  function visibles(pl, cat) { return (pl.secciones || []).map(function (s) { return Object.assign({}, s, { f: (s.f || []).filter(function (f) { return !f.cats || !f.cats.length || f.cats.indexOf(cat) >= 0; }) }); }).filter(function (s) { return s.f.length; }); }
  function lleno(v) { return v != null && v !== ''; }

  function barras(items, escala) {
    var max = Math.max.apply(null, items.map(function (i) { return i[1]; }));
    return '<div class="br">' + items.map(function (it) {
      var v = it[1];
      return '<div class="bf"><span>' + esc(it[0]) + '</span><div class="bt"><div style="width:' + (v * 20) + '%;background:' + (v === max ? ORO : NEGRO) + '"></div></div><em>' + v + ' · ' + esc((escala || [])[v - 1] || '') + '</em></div>';
    }).join('') + '</div>';
  }

  function radar(ejes, vals, W, H) {
    var k = ejes.length, cx = W / 2, cy = H / 2 + 2, R = Math.min(W / 2 - 84, H / 2 - 28);
    var p = function (i, r) { var a = -Math.PI / 2 + 2 * Math.PI * i / k; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
    for (var g = 1; g <= 5; g++) { var pts = []; for (var i = 0; i < k; i++) pts.push(p(i, R * g / 5).join(',')); s += '<polygon points="' + pts.join(' ') + '" fill="' + (g === 5 ? '#fbf6e6' : 'none') + '" stroke="#dcdcdc"/>'; }
    for (var j = 0; j < k; j++) { var e = p(j, R), q = p(j, R + 12), anc = Math.abs(q[0] - cx) < 8 ? 'middle' : q[0] > cx ? 'start' : 'end';
      s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="#dcdcdc"/><text x="' + q[0] + '" y="' + (q[1] + (q[1] > cy ? 9 : q[1] < cy - R * 0.9 ? -2 : 4)) + '" font-size="9.5" fill="' + NEGRO + '" text-anchor="' + anc + '">' + esc(ejes[j]) + ' · ' + n2(Math.round(vals[j] * 10) / 10) + '</text>'; }
    var vp = vals.map(function (v, m) { return p(m, R * v / 5).join(','); });
    s += '<polygon points="' + vp.join(' ') + '" fill="rgba(212,167,44,.35)" stroke="' + ORO + '" stroke-width="2"/>';
    vals.forEach(function (v, m) { var c = p(m, R * v / 5); s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="2.8" fill="' + NEGRO + '"/>'; });
    return s + '</svg>';
  }

  function variacion(f, v, a) {
    if (v == null || !a) return '';
    var d = v - a.v; if (!d) return '<i class="ig">= igual que antes</i>';
    var mejor = f.s === 'mayor' ? d > 0 : f.s === 'menor' ? d < 0 : null;
    var t = (d > 0 ? '▲ +' : '▼ ') + n2(Math.round(d * 100) / 100) + ' ' + (f.u || '');
    return '<i class="' + (mejor == null ? 'ig' : mejor ? 'mj' : 'pe') + '">' + t + (mejor == null ? '' : mejor ? ' · mejora' : ' · empeora') + '</i>';
  }

  var CSS = '.icn{width:1123px;min-height:794px;background:#fff;color:' + NEGRO + ';font-family:Barlow,"Helvetica Neue",Arial,sans-serif;font-size:11px;line-height:1.35;box-sizing:border-box;transform-origin:0 0}' +
    '.icn *{box-sizing:border-box}.icn svg{display:block;max-width:100%}.icn svg text{font-family:Barlow,"Helvetica Neue",Arial,sans-serif}' +
    '.icn .cab{background:#000;color:#fff;display:flex;align-items:center;gap:24px;padding:16px 30px;border-bottom:4px solid ' + ORO + '}' +
    '.icn .cab img{height:92px;width:auto}.icn .cab .q{flex:1}' +
    '.icn .cab small{display:block;color:' + ORO + ';letter-spacing:.14em;font-size:10px;font-weight:600}' +
    '.icn .cab h1{font-family:Comfortaa,"Avenir Next",Arial,sans-serif;font-weight:700;font-size:30px;margin:3px 0 6px;line-height:1.05}' +
    '.icn .cab .meta{display:flex;flex-wrap:wrap;gap:4px 22px;font-size:11.5px;color:#ddd}.icn .cab .meta b{color:#fff;font-weight:600}' +
    '.icn .cab .per{text-align:right;border-left:2px solid ' + ORO + ';padding-left:22px}' +
    '.icn .cab .per span{display:block;font-size:10px;letter-spacing:.14em;color:' + ORO + '}.icn .cab .per b{display:block;font-family:Comfortaa,Arial,sans-serif;font-size:21px;font-weight:700;line-height:1.1;margin-top:3px}' +
    '.icn .cue{display:flex;gap:16px;padding:16px 26px 12px}.icn .col{flex:1;min-width:0;display:flex;flex-direction:column;gap:12px}' +
    '.icn .tj{border:1px solid #e2e2e2;border-top:3px solid ' + ORO + ';padding:9px 12px 10px;break-inside:avoid}' +
    '.icn .tj h2{font-family:Comfortaa,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:0 0 7px}' +
    '.icn .op{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dotted #ddd}.icn .op:last-child{border-bottom:0}.icn .op span{color:' + GRIS + '}.icn .op b{font-weight:600;text-align:right}' +
    '.icn .tests{display:grid;grid-template-columns:1fr 1fr;gap:7px}.icn .ts{background:#f6f6f6;padding:6px 8px}.icn .ts span{display:block;color:' + GRIS + ';font-size:10px}' +
    '.icn .ts b{font-size:17px;font-weight:700}.icn .ts small{color:' + GRIS + ';margin-left:3px}.icn .ts i,.icn .ts em{display:block;font-style:normal;font-size:9.5px}' +
    '.icn i.mj{color:' + VERDE + ';font-style:normal;font-weight:600}.icn i.pe{color:' + ROJO + ';font-style:normal;font-weight:600}.icn i.ig{color:' + GRIS + ';font-style:normal}' +
    '.icn .tx{border-left:3px solid ' + ORO + ';padding:2px 0 2px 9px;margin:4px 0;white-space:pre-wrap}.icn .tx span{display:block;color:' + GRIS + ';font-size:10px}' +
    '.icn .dest{background:#000;color:#fff;border-top-color:' + ORO + '}.icn .dest h2{color:' + ORO + '}.icn .dest .op span{color:#bbb}.icn .dest .op{border-color:#333}' +
    '.icn .bf{display:grid;grid-template-columns:44% 1fr 92px;gap:8px;align-items:center;padding:2.5px 0}.icn .bf span{line-height:1.15}.icn .bt{height:11px;background:#efefef;border-radius:2px;overflow:hidden}.icn .bt div{height:100%;border-radius:2px}.icn .bf em{font-style:normal;color:' + GRIS + ';font-size:9.5px}' +
    '.icn .big{font-size:15px;font-weight:600;line-height:1.3}' +
    '.icn .pie{display:flex;justify-content:space-between;padding:0 26px 12px;color:' + GRIS + ';font-size:9.5px}';

  function tarjeta(s, d) {
    var pl = d.pl, val = d.val || {}, ant = d.ant || {}, partes = [], esc5 = [];
    function volcar() { if (esc5.length) { partes.push(barras(esc5, pl.escala)); esc5 = []; } }
    var tests = [];
    function volcarT() { if (tests.length) { partes.push('<div class="tests">' + tests.join('') + '</div>'); tests = []; } }
    s.f.forEach(function (f) {
      var v = val[f.id];
      if (f.t !== 'escala5') volcar();
      if (f.t !== 'test') volcarT();
      if (f.t === 'escala5') { if (+v > 0) esc5.push([f.l, +v]); }
      else if (f.t === 'test') { var x = num(v); if (x != null) { var a = ant[f.id]; tests.push('<div class="ts"><span>' + esc(f.l) + '</span><b>' + esc(n2(x)) + '</b><small>' + esc(f.u || '') + '</small>' + (a ? '<em style="color:' + GRIS + '">Antes: ' + esc(n2(a.v)) + ' ' + esc(f.u || '') + '</em>' + variacion(f, x, a) : '') + '</div>'); } }
      else if (f.t === 'grafica') { var it = grafica(pl, f, val, d.cat); if (it.length >= 3) partes.push(radar(it.map(function (i) { return i[0]; }), it.map(function (i) { return i[1]; }), d.ancho - 26, 240)); }
      else if (f.t === 'auto') { if (d.ficha[f.src]) partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(d.ficha[f.src]) + '</b></div>'); }
      else if (!lleno(v)) { if (f.t === 'sino' && val[f.id + '__d']) partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(val[f.id + '__d']) + '</b></div>'); }
      else if (f.t === 'parrafo') partes.push('<div class="tx"><span>' + esc(f.l) + '</span>' + esc(v) + '</div>');
      else if (f.t === 'nota10') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b style="font-size:16px">' + esc(n2(v)) + ' / 10</b></div>');
      else if (f.t === 'sino') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + (v === 'si' ? 'Sí' : 'No') + (val[f.id + '__d'] ? ' · ' + esc(val[f.id + '__d']) : '') + '</b></div>');
      else if (f.t === 'fecha') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(fmtF(v)) + '</b></div>');
      else if (f.t === 'numero') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(n2(v) + ' ' + (f.u || '')) + '</b></div>');
      else if (s.f.length === 1 && f.t === 'opciones') partes.push('<div class="big">' + esc(v) + '</div>');
      else partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(v) + '</b></div>');
    });
    volcar(); volcarT();
    if (!partes.length) return null;
    var alto = 40 + partes.reduce(function (t, p) { var h = /<svg[^>]*height="(\d+)/.exec(p); return t + (h ? +h[1] + 6 : /class="br"/.test(p) ? (p.match(/class="bf"/g) || []).length * 21 : /class="tests"/.test(p) ? Math.ceil((p.match(/class="ts"/g) || []).length / 2) * 58 : /class="tx"/.test(p) ? 22 + Math.ceil(p.length / 70) * 14 : /class="big"/.test(p) ? 40 : 22); }, 0);
    var destacada = s.f.length === 1 && s.f[0].t === 'opciones';
    return { html: '<div class="tj' + (destacada ? ' dest' : '') + '"><h2>' + esc(s.t) + '</h2>' + partes.join('') + '</div>', alto: alto };
  }

  function grafica(pl, f, val, cat) {
    var ids = f.secs && f.secs.length ? f.secs : null;
    return visibles(pl, cat).filter(function (s) { return ids ? ids.indexOf(s.id) >= 0 : true; }).map(function (s) {
      var vs = s.f.filter(function (x) { return x.t === 'escala5' && +val[x.id] > 0; }).map(function (x) { return +val[x.id]; });
      return vs.length ? [s.eje || s.t, vs.reduce(function (a, b) { return a + b; }, 0) / vs.length] : null;
    }).filter(Boolean);
  }

  function render(d) {
    var pl = d.pl || {}, ficha = d.ficha || {}, val = d.val || {};
    var secs = visibles(pl, d.cat);
    // los apartados que solo tienen datos de la ficha o texto corto van a la cabecera
    var meta = [], cuerpo = [];
    secs.forEach(function (s) {
      if (s.f.every(function (f) { return f.t === 'auto' || f.t === 'texto'; })) s.f.forEach(function (f) { var x = f.t === 'auto' ? ficha[f.src] : val[f.id]; if (lleno(x) && f.src !== 'nombre') meta.push('<span>' + esc(f.l) + ': <b>' + esc(x) + '</b></span>'); });
      else cuerpo.push(s);
    });
    var NC = 3, ancho = (1123 - 52 - 16 * (NC - 1)) / NC;
    var tjs = cuerpo.map(function (s) { return tarjeta(s, { pl: pl, val: val, ant: d.ant, ficha: ficha, cat: d.cat, ancho: ancho }); }).filter(Boolean);
    // reparto en columnas: cada tarjeta va a la columna más baja, respetando el orden de lectura
    var cols = [], alt = []; for (var c = 0; c < NC; c++) { cols.push([]); alt.push(0); }
    var total = tjs.reduce(function (t, x) { return t + x.alto + 12; }, 0), objetivo = total / NC, ci = 0;
    tjs.forEach(function (t) { if (ci < NC - 1 && alt[ci] > 0 && alt[ci] + t.alto / 2 > objetivo) ci++; cols[ci].push(t.html); alt[ci] += t.alto + 12; });
    return '<div class="icn">' +
      '<div class="cab"><img src="' + esc(d.escudo || 'escudo.png') + '" alt=""><div class="q"><small>CD CASTELLÓN FEMENINO · CANTERA · INFORME CONDICIONAL</small><h1>' + esc(ficha.nombre || '') + '</h1><div class="meta">' + meta.join('') + '</div></div>' +
      '<div class="per"><span>INFORME</span><b>' + esc(String(d.periodo || '').toUpperCase()) + '</b><span style="margin-top:6px">TEMPORADA ' + esc(d.temporada || '') + '</span></div></div>' +
      '<div class="cue">' + cols.map(function (c) { return '<div class="col">' + c.join('') + '</div>'; }).join('') + '</div>' +
      '<div class="pie"><span>CD Castellón Femenino · Área de Preparación Física</span><span>Escala: ' + (pl.escala || []).map(function (t, k) { return (k + 1) + ' ' + esc(t); }).join(' · ') + '</span></div>' +
      '</div>';
  }

  // Reduce el informe si no cabe en una página (794 px de alto)
  function ajustar(el) { var i = el && el.querySelector ? (el.classList && el.classList.contains('icn') ? el : el.querySelector('.icn')) : null; if (!i) return 1; i.style.transform = ''; i.style.width = '1123px'; var h = i.scrollHeight; if (h <= 794) return 1; var k = 794 / h; i.style.width = (1123 / k) + 'px'; i.style.transform = 'scale(' + k + ')'; i.style.height = (794 / k) + 'px'; return k; }

  var api = { render: render, ajustar: ajustar, CSS: CSS };
  root.InformeRender = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
