/* Cantera Femenina · dibujo del informe (una página A4 apaisada, 1123 × 794 px).
 * Lo usan la vista previa de cantera.html y el envío automático (sync/informe-pdf.mjs, con Chrome),
 * para que el PDF que recibe la familia sea idéntico a la vista previa.
 *
 * InformeRender.render({ pl, v, nombre, equipo, periodo, temporada, entrenador, escudo })
 *   pl: plantilla · v: valores { cap:{}, cond:{}, act:{}, est:{id:1-5}, estTxt:{id:''}, zonas:[0-11], obs:'' }
 */
(function (root) {
  var ORO = '#f2c14e', BLANCO = '#ffffff', GRIS = '#9a9a9a';
  function esc(s) { return String(s == null ? '' : s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); }
  function n(v) { v = +v; return isNaN(v) ? 0 : Math.max(0, Math.min(5, v)); }

  function barras(items, vals, W, H) {
    items = items || []; vals = vals || {};
    var L = 104, R = 12, T = 8, B = 22, aw = W - L - R, ah = H - T - B, k = items.length || 1, fila = ah / k, alto = Math.min(16, fila * 0.62);
    var max = 0; items.forEach(function (it) { max = Math.max(max, n(vals[it])); });
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><rect x="0.5" y="0.5" width="' + (W - 1) + '" height="' + (H - 1) + '" fill="none" stroke="#3a3a3a"/>';
    for (var t = 0; t <= 5; t++) { var x = L + aw * t / 5; s += '<line x1="' + x + '" y1="' + T + '" x2="' + x + '" y2="' + (T + ah) + '" stroke="#2a2a2a"/><text x="' + x + '" y="' + (H - 7) + '" fill="' + BLANCO + '" font-size="10" text-anchor="middle">' + t + '</text>'; }
    items.forEach(function (it, i) {
      var y = T + fila * i + (fila - alto) / 2, v = n(vals[it]);
      s += '<text x="' + (L - 6) + '" y="' + (y + alto / 2 + 3) + '" fill="' + BLANCO + '" font-size="' + (String(it).length > 15 ? 7.4 : 8.5) + '" text-anchor="end">' + esc(String(it).toUpperCase()) + '</text>';
      if (v > 0) s += '<rect x="' + L + '" y="' + y + '" width="' + (aw * v / 5) + '" height="' + alto + '" fill="' + (v === max ? ORO : BLANCO) + '"/>';
    });
    return s + '</svg>';
  }

  function campo(zonas, W, H) {
    var sel = {}; (zonas || []).forEach(function (z) { sel[z] = 1; });
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><rect x="0" y="0" width="' + W + '" height="' + H + '" fill="#78a75a"/>';
    for (var r = 0; r < 3; r++) for (var c = 0; c < 4; c++) if (sel[r * 4 + c]) s += '<rect x="' + (W / 4 * c) + '" y="' + (H / 3 * r) + '" width="' + (W / 4) + '" height="' + (H / 3) + '" fill="' + ORO + '"/>';
    var ln = 'stroke="#eef5e8" stroke-width="1.6" fill="none"';
    var aw = W * 0.16, ah = H * 0.56, gw = W * 0.06, gh = H * 0.26;
    s += '<rect x="1" y="1" width="' + (W - 2) + '" height="' + (H - 2) + '" ' + ln + '/><line x1="' + W / 2 + '" y1="0" x2="' + W / 2 + '" y2="' + H + '" ' + ln + '/><circle cx="' + W / 2 + '" cy="' + H / 2 + '" r="' + H * 0.15 + '" ' + ln + '/>' +
      '<rect x="1" y="' + (H - ah) / 2 + '" width="' + aw + '" height="' + ah + '" ' + ln + '/><rect x="' + (W - aw - 1) + '" y="' + (H - ah) / 2 + '" width="' + aw + '" height="' + ah + '" ' + ln + '/>' +
      '<rect x="1" y="' + (H - gh) / 2 + '" width="' + gw + '" height="' + gh + '" ' + ln + '/><rect x="' + (W - gw - 1) + '" y="' + (H - gh) / 2 + '" width="' + gw + '" height="' + gh + '" ' + ln + '/>';
    return s + '</svg>';
  }

  function radar(ejes, vals, W, H) {
    var cx = W / 2, cy = H / 2 + 4, R = Math.min(W, H) / 2 - 46, k = ejes.length || 1;
    var p = function (i, r) { var a = -Math.PI / 2 + 2 * Math.PI * i / k; return [cx + Math.cos(a) * r, cy + Math.sin(a) * r]; };
    var s = '<svg width="' + W + '" height="' + H + '" viewBox="0 0 ' + W + ' ' + H + '"><rect width="' + W + '" height="' + H + '" fill="#efefef"/>';
    for (var g = 1; g <= 5; g++) { var pts = []; for (var i = 0; i < k; i++) pts.push(p(i, R * g / 5).join(',')); s += '<polygon points="' + pts.join(' ') + '" fill="none" stroke="#c9c9c9"/>'; }
    for (var j = 0; j < k; j++) { var e = p(j, R), q = p(j, R + 22); s += '<line x1="' + cx + '" y1="' + cy + '" x2="' + e[0] + '" y2="' + e[1] + '" stroke="#c9c9c9"/><text x="' + q[0] + '" y="' + (q[1] + 4) + '" font-size="11" fill="#222" text-anchor="middle">' + esc(ejes[j]) + '</text>'; }
    for (var t = 1; t <= 5; t++) s += '<text x="' + (cx + 3) + '" y="' + (cy - R * t / 5 + 4) + '" font-size="8.5" fill="#777">' + t + '</text>';
    var vp = []; for (var m = 0; m < k; m++) vp.push(p(m, R * n(vals[m]) / 5).join(','));
    s += '<polygon points="' + vp.join(' ') + '" fill="rgba(242,193,78,.45)" stroke="#b8860b" stroke-width="2"/>';
    for (var z = 0; z < k; z++) { var c = p(z, R * n(vals[z]) / 5); s += '<circle cx="' + c[0] + '" cy="' + c[1] + '" r="3" fill="#b8860b"/>'; }
    return s + '</svg>';
  }

  var CSS = '.icf{width:1123px;height:794px;background:#000;color:#fff;font-family:Comfortaa,"Avenir Next",Arial,sans-serif;position:relative;overflow:hidden;box-sizing:border-box;padding:18px 26px 14px}' +
    '.icf *{box-sizing:border-box}.icf svg{display:block}.icf svg text{font-family:Comfortaa,Arial,sans-serif}' +
    '.icf .cab{display:flex;align-items:center;gap:26px;height:142px;border-bottom:2px solid ' + ORO + ';padding-bottom:12px}' +
    '.icf .cab img{height:126px;width:auto}.icf .nom{flex:1;text-align:right}.icf .nom h1{font-size:34px;font-weight:400;margin:0 0 14px;line-height:1.05}' +
    '.icf .nom p{margin:0;font-size:13px}.icf .nom p b{font-weight:400;margin-left:14px}' +
    '.icf .tit{border-left:2px solid ' + ORO + ';padding-left:22px;min-width:420px}.icf .tit h1{font-size:34px;font-weight:400;margin:0 0 14px;line-height:1.05;letter-spacing:.01em}' +
    '.icf .tit table{border-collapse:collapse;font-size:13px}.icf .tit td{padding:0 22px 0 0;vertical-align:top;line-height:1.3}' +
    '.icf .cue{display:flex;gap:0;height:' + (794 - 18 - 142 - 14 - 14) + 'px;padding-top:12px}.icf.conobs .cue{height:' + (794 - 18 - 142 - 14 - 14 - 58) + 'px}' +
    '.icf .izq{width:57%;padding-right:16px;border-right:2px solid ' + ORO + '}.icf .der{flex:1;min-width:0;padding-left:18px}' +
    '.icf .bar{border:1.5px solid ' + ORO + ';text-align:center;font-size:15px;line-height:1;padding:3px 0 2px;margin:0 0 6px}' +
    '.icf .sub{border:1.5px solid ' + ORO + ';border-top:0;text-align:center;font-size:12px;padding:2px 0 1px;margin-bottom:4px}' +
    '.icf .dos{display:flex;gap:12px}.icf .dos>div{flex:1}' +
    '.icf .est{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1fr);gap:9px 14px;margin-bottom:10px}' +
    '.icf .est div b{display:flex;align-items:center;justify-content:center;min-height:30px;line-height:1.1;background:#fff;color:#000;font-weight:400;font-size:9.8px;text-align:center;padding:3px 4px 2px;border:1.5px solid ' + ORO + '}' +
    '.icf .est div p{margin:4px 2px 0;font-size:9.6px;line-height:1.22;text-align:center;min-height:36px}' +
    '.icf .obs{position:absolute;left:26px;right:26px;bottom:12px;border-top:1.5px solid ' + ORO + ';padding-top:5px;font-size:10.5px;line-height:1.3;max-height:52px;overflow:hidden}' +
    '.icf .obs b{color:' + ORO + ';font-weight:400;margin-right:8px}';

  function render(d) {
    var pl = d.pl || {}, v = d.v || {};
    var nC = (pl.capacidades || []).length, nK = (pl.condicional || []).length, nA = (pl.actitudinales || []).length;
    var obs = String(v.obs || '').trim();
    var hBar = Math.max(150, Math.min(205, 30 + Math.max(nC, nK) * 23));
    var hBajo = (obs ? 246 : 300) - (hBar - 180);
    var wIzq = 1123 * 0.57 - 26 - 16, wMed = (wIzq - 12) / 2;
    var est = pl.estructuras || [];
    var ejes = est.map(function (e) { return e.eje || e.t; }), rv = est.map(function (e) { return (v.est || {})[e.id]; });
    var htmlEst = est.map(function (e, i) {
      var k = n((v.est || {})[e.id]), txt = ((v.estTxt || {})[e.id] || '').trim() || (k ? (e.frases || [])[k - 1] || '' : '');
      return '<div><b>' + (i + 1) + '. ' + esc(String(e.t).toUpperCase()) + '</b><p>' + esc(txt) + '</p></div>';
    }).join('');
    var wDer = 1123 - 26 - (1123 * 0.57) - 18;
    var filasEst = Math.ceil(est.length / 2), hRad = (794 - 18 - 142 - 14 - 14 - 12) - 30 - filasEst * 82 - (obs ? 60 : 8);
    return '<div class="icf' + (obs ? ' conobs' : '') + '">' +
      '<div class="cab"><img src="' + esc(d.escudo || 'escudo.png') + '" alt="">' +
      '<div class="nom"><h1>' + esc(d.nombre) + '</h1><p>Femenino ' + esc(d.equipo) + ' Castellón<b>EQUIPO Y CATEGORÍA</b></p></div>' +
      '<div class="tit"><h1>INFORME ' + esc(String(d.periodo || '').toUpperCase()) + '</h1><table><tr><td>TEMPORADA<br>ENTRENADOR/A</td><td>Temporada ' + esc(d.temporada) + '<br>' + esc(d.entrenador || '') + '</td></tr></table></div></div>' +
      '<div class="cue"><div class="izq"><div class="bar" style="margin:0 6% 0">COMPETENCIAS</div>' +
      '<div class="dos"><div><div class="sub">CAPACIDADES</div>' + barras(pl.capacidades, v.cap, wMed, hBar) + '</div><div><div class="sub">ASPECTO CONDICIONAL</div>' + barras(pl.condicional, v.cond, wMed, hBar) + '</div></div>' +
      '<div class="dos" style="margin-top:12px"><div><div class="bar" style="margin:0;font-size:12.5px;padding:4px 0 3px">ZONAS DE ACTUACIÓN PREFERENCIALES</div><div style="display:flex"><div class="sub" style="flex:1;border-top:1.5px solid ' + ORO + ';margin-top:-6px">CAMPO PROPIO</div><div class="sub" style="flex:1;border-top:1.5px solid ' + ORO + ';margin-top:-6px;border-left:0">CAMPO RIVAL</div></div>' + campo(v.zonas, wMed, Math.max(120, hBajo - 46)) + '</div>' +
      '<div><div class="bar" style="margin:0 18% 8px">ACTITUDINALES</div>' + barras(pl.actitudinales, v.act, wMed, Math.max(120, hBajo - 30)) + '</div></div></div>' +
      '<div class="der"><div class="bar">ESTRUCTURAS E INTENCIONES</div><div class="est">' + htmlEst + '</div>' +
      '<div style="margin:0 4%">' + radar(ejes, rv, wDer * 0.92, Math.max(150, hRad)) + '</div></div></div>' +
      (obs ? '<div class="obs"><b>OBSERVACIONES</b>' + esc(obs) + '</div>' : '') +
      '</div>';
  }
  var api = { render: render, CSS: CSS, barras: barras, campo: campo, radar: radar };
  root.InformeRender = api;
  if (typeof module !== 'undefined' && module.exports) module.exports = api;
})(typeof window !== 'undefined' ? window : globalThis);
