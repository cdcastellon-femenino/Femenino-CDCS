/* Cantera Femenina · diseño del informe condicional (A4 apaisado, 1123 × 794 px).
 * Lo usan la vista previa de cantera.html y el envío automático (sync/informe-pdf.mjs, con Chrome),
 * así que la familia recibe exactamente lo que se ve en la vista previa.
 * Funciona con cualquier plantilla: cada apartado es una tarjeta; las valoraciones de 1 a 5 se dibujan
 * como barras, los tests como fichas con la variación, y la «gráfica» como anillos de progreso con la media de cada apartado.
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

  // Anillos de progreso: un arco por apartado (3/4 de vuelta = 5), del exterior al interior
  function anillos(ejes, vals, W, H) {
    var k = ejes.length, cx = W * 0.62, cy = H / 2 + 4, gros = Math.min(15, (Math.min(W * 0.36, H / 2 - 8) - 22) / k - 4), paso = gros + 4.5, R0 = Math.min(W * 0.36, H / 2 - 8);
    var arco = function (r, fr) { var a0 = -Math.PI / 2, a1 = a0 + 1.5 * Math.PI * Math.max(0.001, fr); var x0 = cx + r * Math.cos(a0), y0 = cy + r * Math.sin(a0), x1 = cx + r * Math.cos(a1), y1 = cy + r * Math.sin(a1); return 'M' + x0 + ' ' + y0 + ' A' + r + ' ' + r + ' 0 ' + (a1 - a0 > Math.PI ? 1 : 0) + ' 1 ' + x1 + ' ' + y1; };
    var tonos = ['#d4a72c', '#111111', '#b8891a', '#3a3a3a', '#e3bf55', '#5c5c5c', '#9c7412', '#7a7a7a'];
    var max = Math.max.apply(null, vals);
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '">';
    ejes.forEach(function (e, i) {
      var r = R0 - i * paso, v = vals[i], col = v === max ? '#d4a72c' : tonos[(i % 2) ? 1 : 3];
      s += '<path d="' + arco(r, 1) + '" fill="none" stroke="#efefef" stroke-width="' + gros + '" stroke-linecap="round"/>' +
        '<path d="' + arco(r, v / 5) + '" fill="none" stroke="' + col + '" stroke-width="' + gros + '" stroke-linecap="round"/>' +
        '<text x="' + (cx - 10) + '" y="' + (cy - r + 3.5) + '" font-size="10" fill="' + NEGRO + '" text-anchor="end">' + esc(e) + ' <tspan fill="' + GRIS + '">' + n2(Math.round(v * 10) / 10) + '</tspan></text>';
    });
    var ri = R0 - k * paso;
    if (ri > 18) s += '<circle cx="' + cx + '" cy="' + cy + '" r="' + (ri - 4) + '" fill="#fbf6e6"/><text x="' + cx + '" y="' + (cy + 4) + '" font-size="' + Math.min(11, ri / 2.6) + '" font-weight="700" fill="' + ORO + '" text-anchor="middle" letter-spacing=".08em">PERFIL</text>';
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
    '.icn .tj{border:1px solid #e2e2e2;border-top:3px solid ' + ORO + ';padding:9px 12px 10px}' +
    '.icn .tj h2{font-family:Comfortaa,Arial,sans-serif;font-size:12px;font-weight:700;letter-spacing:.06em;text-transform:uppercase;margin:0 0 7px}' +
    '.icn .op{display:flex;justify-content:space-between;gap:10px;padding:3px 0;border-bottom:1px dotted #ddd}.icn .op:last-child{border-bottom:0}.icn .op span{color:' + GRIS + '}.icn .op b{font-weight:600;text-align:right}' +
    '.icn .tests{display:grid;grid-template-columns:1fr 1fr;gap:7px}.icn .ts{background:#f6f6f6;padding:6px 8px}.icn .ts span{display:block;color:' + GRIS + ';font-size:10px}' +
    '.icn .ts b{font-size:17px;font-weight:700}.icn .ts small{color:' + GRIS + ';margin-left:3px}.icn .ts i,.icn .ts em{display:block;font-style:normal;font-size:9.5px}' +
    '.icn i.mj{color:' + VERDE + ';font-style:normal;font-weight:600}.icn i.pe{color:' + ROJO + ';font-style:normal;font-weight:600}.icn i.ig{color:' + GRIS + ';font-style:normal}' +
    '.icn .tx{border-left:3px solid ' + ORO + ';padding:2px 0 2px 9px;margin:4px 0;white-space:pre-wrap}.icn .tx span{display:block;color:' + GRIS + ';font-size:10px}' +
    '.icn .dest{background:#000;color:#fff;border-top-color:' + ORO + '}.icn .dest h2{color:' + ORO + '}.icn .dest .op span{color:#bbb}.icn .dest .op{border-color:#333}' +
    '.icn .bf{display:grid;grid-template-columns:44% 1fr 92px;gap:8px;align-items:center;padding:2.5px 0}.icn .bf span{line-height:1.15}.icn .bt{height:11px;background:#efefef;border-radius:2px;overflow:hidden}.icn .bt div{height:100%;border-radius:2px}.icn .bf em{font-style:normal;color:' + GRIS + ';font-size:9.5px}' +
    '.icn .dest .tx.sol{border-left:0;padding:0;font-size:12.5px;line-height:1.45}' +
    '.icn .gr{display:inline-block;font-size:8.5px;letter-spacing:.12em;font-weight:700;color:' + ORO + ';margin-bottom:2px}.icn .gym{border-top-color:#000;background:#fcfaf3}.icn .gym .gr{background:#000;color:' + ORO + ';padding:1px 6px}.icn .dest .gr{color:#bbb}' +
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
      else if (f.t === 'grafica') { var it = grafica(pl, f, val, d.cat); if (it.length >= 3) partes.push(anillos(it.map(function (i) { return i[0]; }), it.map(function (i) { return i[1]; }), d.ancho - 26, 250)); }
      else if (f.t === 'auto') { if (d.ficha[f.src]) partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(d.ficha[f.src]) + '</b></div>'); }
      else if (!lleno(v)) { if (f.t === 'sino' && val[f.id + '__d']) partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(val[f.id + '__d']) + '</b></div>'); }
      else if (f.t === 'parrafo') partes.push(s.f.length === 1 ? '<div class="tx sol">' + esc(v) + '</div>' : '<div class="tx"><span>' + esc(f.l) + '</span>' + esc(v) + '</div>');
      else if (f.t === 'nota10') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b style="font-size:16px">' + esc(n2(v)) + ' / 10</b></div>');
      else if (f.t === 'sino') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + (v === 'si' ? 'Sí' : 'No') + (val[f.id + '__d'] ? ' · ' + esc(val[f.id + '__d']) : '') + '</b></div>');
      else if (f.t === 'fecha') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(fmtF(v)) + '</b></div>');
      else if (f.t === 'numero') partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(n2(v) + ' ' + (f.u || '')) + '</b></div>');
      else if (s.f.length === 1 && f.t === 'opciones') partes.push('<div class="big">' + esc(v) + '</div>');
      else partes.push('<div class="op"><span>' + esc(f.l) + '</span><b>' + esc(v) + '</b></div>');
    });
    volcar(); volcarT();
    if (!partes.length) return null;
    var alto = (s.grupo ? 54 : 40) + partes.reduce(function (t, p) { var h = /<svg[^>]*height="(\d+)/.exec(p); return t + (h ? +h[1] + 6 : /class="br"/.test(p) ? (p.match(/class="bf"/g) || []).length * 21 : /class="tests"/.test(p) ? Math.ceil((p.match(/class="ts"/g) || []).length / 2) * 58 : /class="tx"/.test(p) ? 22 + Math.ceil(p.length / 70) * 14 : /class="big"/.test(p) ? 40 : 22); }, 0);
    var destacada = s.destacar != null ? !!s.destacar : (s.f.length === 1 && s.f[0].t === 'opciones');
    var gym = /cubofit|gimnas/i.test(s.grupo || '');
    return { html: '<div class="tj' + (destacada ? ' dest' : '') + (gym ? ' gym' : '') + '">' + (s.grupo ? '<small class="gr">' + esc(String(s.grupo).toUpperCase()) + '</small>' : '') + '<h2>' + esc(s.t) + '</h2>' + partes.join('') + '</div>', alto: alto };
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
      '<div class="per">' + (/^informe/i.test(d.periodo || '') ? '' : '<span>INFORME</span>') + '<b>' + esc(String(d.periodo || '').toUpperCase()) + '</b><span style="margin-top:6px">TEMPORADA ' + esc(d.temporada || '') + '</span></div></div>' +
      '<div class="cue">' + cols.map(function (c) { return '<div class="col">' + c.join('') + '</div>'; }).join('') + '</div>' +
      '<div class="pie"><span>CD Castellón Femenino · Cantera</span><span>Escala: ' + (pl.escala || []).map(function (t, k) { return (k + 1) + ' ' + esc(t); }).join(' · ') + '</span></div>' +
      '</div>';
  }

  // Reduce el informe si no cabe en una página (794 px de alto)
  function ajustar(el) { var i = el && el.querySelector ? (el.classList && el.classList.contains('icn') ? el : el.querySelector('.icn')) : null; if (!i) return 1; i.style.zoom = ''; i.style.width = '1123px'; var h = i.scrollHeight; if (h <= 786) return 1; var k = 1; for (var t = 0; t < 6 && h > 786; t++) { k = k * 786 / h; i.style.zoom = k; i.style.width = (1123 / k) + 'px'; h = i.getBoundingClientRect().height; } return k; }

  var api = { render: render, ajustar: ajustar, CSS: CSS };
  root.InformeRender = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
