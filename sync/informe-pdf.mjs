/*
 * Genera el PDF del informe condicional de la cantera (mismo contenido que la vista previa de cantera.html).
 * informe: documento de cantera_informes con plantilla, ficha, categoria, valores y anteriores.
 */
import PDFDocument from 'pdfkit';
import fs from 'node:fs';

const NEGRO = '#111111', GRIS = '#5c5c5c', LINEA = '#d9d9d9', VERDE = '#1d8a3a', ROJO = '#c8120d';
// Las fuentes estándar del PDF solo admiten caracteres latinos: se sustituyen los demás
const limpia = s => String(s ?? '')
  .replace(/[\u2013\u2014]/g, '-').replace(/[\u2018\u2019]/g, "'").replace(/[\u201C\u201D]/g, '"').replace(/\u2026/g, '...')
  .replace(/[^\n\r\t\x20-\x7E\u00A0-\u00FF\u20AC]/g, '');
const n2 = v => v == null || v === '' ? '' : String(v).replace('.', ',');
const num = v => { if (v == null || String(v).trim() === '') return null; const n = +String(v).replace(',', '.'); return isNaN(n) ? null : n; };
const fmtF = d => { const m = String(d || '').match(/^(\d{4})-(\d{2})-(\d{2})/); return m ? `${m[3]}/${m[2]}/${m[1]}` : String(d || ''); };

export function camposVisibles(pl, cat) {
  return (pl.secciones || []).map(s => ({ ...s, f: (s.f || []).filter(f => !f.cats || !f.cats.length || f.cats.includes(cat)) })).filter(s => s.f.length);
}
function gItems(pl, f, val) {
  const ids = f.secs && f.secs.length ? f.secs : (pl.secciones || []).filter(s => (s.f || []).some(x => x.t === 'escala5')).map(s => s.id);
  return (pl.secciones || []).filter(s => ids.includes(s.id)).flatMap(s => (s.f || []).filter(x => x.t === 'escala5' && +val[x.id] > 0).map(x => [x.l, +val[x.id]]));
}
export function variacion(f, v, ant) {
  if (v == null || !ant) return null;
  const d = v - ant.v; if (!d) return { t: 'igual', c: GRIS };
  const pc = ant.v ? Math.round(d / ant.v * 1000) / 10 : null;
  const mejor = f.s === 'mayor' ? d > 0 : f.s === 'menor' ? d < 0 : null;
  const t = (d > 0 ? '+' : '') + n2(Math.round(d * 100) / 100) + ' ' + (f.u || '') + (pc != null ? ` (${d > 0 ? '+' : ''}${n2(pc)} %)` : '');
  return mejor == null ? { t, c: GRIS } : { t: t + (mejor ? ' · mejora' : ' · empeora'), c: mejor ? VERDE : ROJO };
}

export function generarPDF(inf, escudoPath) {
  return new Promise((resolve, reject) => {
    const pl = inf.plantilla || {}, ficha = inf.ficha || {}, val = inf.valores || {}, ant = inf.anteriores || {};
    const doc = new PDFDocument({ size: 'A4', margins: { top: 46, bottom: 56, left: 46, right: 46 }, bufferPages: true,
      info: { Title: limpia('Informe condicional - ' + (ficha.nombre || '')), Author: 'CD Castellón Femenino', Subject: limpia(inf.periodoNombre || '') } });
    const trozos = []; doc.on('data', c => trozos.push(c)); doc.on('end', () => resolve(Buffer.concat(trozos))); doc.on('error', reject);
    const W = doc.page.width - 92, X = 46, LBL = W * 0.44;
    const finPag = () => doc.page.height - 66;
    const sitio = h => { if (doc.y + h > finPag()) doc.addPage(); };

    // cabecera
    try { if (escudoPath && fs.existsSync(escudoPath)) doc.image(escudoPath, X, 40, { height: 62 }); } catch (e) {}
    doc.fillColor(GRIS).font('Helvetica-Bold').fontSize(9).text('CD CASTELLÓN FEMENINO · CANTERA', X + 66, 44, { characterSpacing: 0.8 });
    doc.fillColor(NEGRO).font('Helvetica-Bold').fontSize(22).text('INFORME CONDICIONAL', X + 66, 57);
    doc.font('Helvetica').fontSize(10.5).text(limpia(`${ficha.nombre || ''} · ${ficha.equipo || ''} · ${inf.periodoNombre || ''} · Temporada ${inf.temporada || ''}`), X + 66, 84, { width: W - 66 });
    doc.moveTo(X, 110).lineTo(X + W, 110).lineWidth(2.5).strokeColor(NEGRO).stroke();
    doc.y = 120;

    const fila = (l, pintar, h = 18) => {
      doc.font('Helvetica-Bold').fontSize(9.5);
      const hl = doc.heightOfString(limpia(l), { width: LBL - 8 });
      const alto = Math.max(h, hl + 8); sitio(alto);
      const y0 = doc.y;
      doc.fillColor(NEGRO).text(limpia(l), X, y0 + 4, { width: LBL - 8 });
      const yf = pintar(X + LBL, y0 + 4) || y0 + alto;
      const y1 = Math.max(y0 + alto, yf + 4);
      doc.moveTo(X, y1).lineTo(X + W, y1).lineWidth(0.5).strokeColor(LINEA).stroke();
      doc.y = y1;
    };
    const texto = (t, x, y, o = {}) => { doc.font(o.b ? 'Helvetica-Bold' : 'Helvetica').fontSize(o.s || 9.5).fillColor(o.c || NEGRO).text(limpia(t), x, y, { width: X + W - x, continued: !!o.cont }); return doc.y; };

    for (const s of camposVisibles(pl, inf.categoria)) {
      const filas = s.f.filter(f => f.t === 'grafica' ? gItems(pl, f, val).length : f.t === 'auto' ? ficha[f.src] : (val[f.id] != null && val[f.id] !== '') || (f.t === 'sino' && val[f.id + '__d']));
      if (!filas.length) continue;
      sitio(48);
      doc.moveDown(0.6);
      const yb = doc.y; doc.rect(X, yb, W, 20).fill(NEGRO);
      doc.fillColor('#ffffff').font('Helvetica-Bold').fontSize(11).text(limpia(s.t).toUpperCase(), X + 8, yb + 5.5, { width: W - 16, characterSpacing: 0.5 });
      doc.y = yb + 22;
      for (const f of filas) {
        const v = val[f.id];
        if (f.t === 'grafica') {
          const it = gItems(pl, f, val), fh = 17, L = 190, aw = W - L - 20, h = it.length * fh + 44;
          sitio(Math.min(h, 400));
          const y0 = doc.y + 4;
          doc.font('Helvetica-Bold').fontSize(9.5).fillColor(NEGRO).text(limpia(f.l), X, y0, { width: W });
          const gy = y0 + 18;
          for (let t = 1; t <= 5; t++) { const x = X + L + aw * t / 5; doc.moveTo(x, gy - 2).lineTo(x, gy + it.length * fh).lineWidth(0.5).strokeColor(LINEA).stroke(); doc.font('Helvetica').fontSize(8).fillColor(GRIS).text(String(t), x - 10, gy + it.length * fh + 3, { width: 20, align: 'center' }); }
          it.forEach(([l, v], k) => { const y = gy + k * fh;
            doc.font('Helvetica').fontSize(8.8).fillColor(NEGRO).text(limpia(l), X, y + 2, { width: L - 10, align: 'right', lineBreak: false, ellipsis: true });
            doc.rect(X + L, y, aw * v / 5, fh - 5).fill(v >= 4 ? VERDE : v === 3 ? NEGRO : ROJO); });
          const yl = gy + it.length * fh + 16;
          doc.font('Helvetica').fontSize(7.5).fillColor(GRIS).text('Verde: bueno o excelente · Negro: adecuado · Rojo: por mejorar', X + L, yl, { width: aw });
          const y1 = yl + 14; doc.moveTo(X, y1).lineTo(X + W, y1).lineWidth(0.5).strokeColor(LINEA).stroke(); doc.y = y1;
        }
        else if (f.t === 'auto') fila(f.l, (x, y) => texto(ficha[f.src], x, y));
        else if (f.t === 'parrafo') {
          doc.font('Helvetica').fontSize(9.5);
          const h = doc.heightOfString(limpia(v), { width: W }) + 24; sitio(Math.min(h, 120));
          const y0 = doc.y;
          doc.font('Helvetica-Bold').fontSize(9.5).fillColor(NEGRO).text(limpia(f.l), X, y0 + 4, { width: W });
          doc.font('Helvetica').fillColor(NEGRO).text(limpia(v), X, doc.y + 2, { width: W });
          const y1 = doc.y + 4; doc.moveTo(X, y1).lineTo(X + W, y1).lineWidth(0.5).strokeColor(LINEA).stroke(); doc.y = y1;
        }
        else if (f.t === 'escala5') fila(f.l, (x, y) => {
          const k = +v; for (let i = 0; i < 5; i++) { doc.rect(x + i * 13, y + 0.5, 10, 10).lineWidth(1).strokeColor(NEGRO); if (i < k) doc.fillAndStroke(NEGRO, NEGRO); else doc.stroke(); }
          return texto(`${k} · ${(pl.escala || [])[k - 1] || ''}`, x + 72, y);
        });
        else if (f.t === 'nota10') fila(f.l, (x, y) => { texto(n2(v), x, y - 2, { b: 1, s: 14, cont: 1 }); return texto(' / 10', x, y, { s: 9.5 }); }, 22);
        else if (f.t === 'sino') fila(f.l, (x, y) => texto((v === 'si' ? 'Sí' : v === 'no' ? 'No' : '') + (val[f.id + '__d'] ? (v ? ' · ' : '') + val[f.id + '__d'] : ''), x, y));
        else if (f.t === 'fecha') fila(f.l, (x, y) => texto(fmtF(v), x, y));
        else if (f.t === 'numero') fila(f.l, (x, y) => texto(n2(v) + ' ' + (f.u || ''), x, y));
        else if (f.t === 'test') fila(f.l, (x, y) => {
          const a = ant[f.id], va = variacion(f, num(v), a);
          let yy = texto(n2(v) + ' ' + (f.u || ''), x, y, { b: 1 });
          if (a) { yy = texto(`Anterior: ${n2(a.v)} ${f.u || ''} (${a.p || ''})`, x, yy + 1, { s: 8.5, c: GRIS }); if (va) yy = texto(va.t, x, yy + 1, { s: 8.5, b: 1, c: va.c }); }
          return yy;
        });
        else fila(f.l, (x, y) => texto(v, x, y));
      }
    }

    // pie de página
    const r = doc.bufferedPageRange();
    for (let i = 0; i < r.count; i++) {
      doc.switchToPage(r.start + i);
      const yb = doc.page.height - 40, mb = doc.page.margins.bottom; doc.page.margins.bottom = 0;
      doc.moveTo(X, yb - 6).lineTo(X + W, yb - 6).lineWidth(0.5).strokeColor(LINEA).stroke();
      doc.font('Helvetica').fontSize(8).fillColor(GRIS).text(limpia(`CD Castellón Femenino · Área de Preparación Física · ${ficha.nombre || ''}`), X, yb, { width: W * 0.75, lineBreak: false });
      doc.text(`Página ${i + 1} de ${r.count}`, X + W * 0.75, yb, { width: W * 0.25, align: 'right', lineBreak: false });
      doc.page.margins.bottom = mb;
    }
    doc.end();
  });
}
