/*
 * Sincronización automática Google Forms → Firestore.
 * La ejecuta GitHub Actions cada 30 minutos (.github/workflows/sync-forms.yml).
 * Hace lo mismo que el botón «Sincronizar ahora» de la web (función sincronizar() de index.html):
 *   WELLNES → fw, RPE → fr, MINUTOS FSB / CARGAS FSB / TESTS → fx, y cfg/main.lastSync.
 * Credenciales: secreto de GitHub FIREBASE_SA (clave JSON de la cuenta de servicio de Firebase).
 * No guarda ningún dato en el repositorio: lee la hoja y escribe directamente en Firestore.
 */
import admin from 'firebase-admin';
import { GoogleAuth } from 'google-auth-library';

const SHEET_B = '1FiEBkA0NA_oWCEkdVCKnpibPJaaY6gX1qBR6Q4d22zE';
const raw = process.env.FIREBASE_SA;
if (!raw) { console.error('Falta el secreto FIREBASE_SA'); process.exit(1); }
const cred = JSON.parse(raw);

admin.initializeApp({ credential: admin.credential.cert(cred), projectId: cred.project_id });
const fdb = admin.firestore();
const auth = new GoogleAuth({ credentials: cred, scopes: ['https://www.googleapis.com/auth/spreadsheets.readonly'] });

const enc = o => ({ j: JSON.stringify(o), mod: new Date().toISOString() });
const dec = d => { if (d && typeof d.j === 'string') { try { return JSON.parse(d.j); } catch (e) {} } return d; };
const pad = n => String(n).padStart(2, '0');
const num = x => { if (x == null || String(x).trim() === '') return null; const n = +String(x).replace(',', '.'); return isNaN(n) ? null : n; };
const si = x => /^s[ií]/i.test(String(x || '').trim());
function fTemp(t) {
  const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})(?:\/(\d{2,4}))?/); if (!m) return null;
  const mo = +m[2]; let y;
  if (m[3]) y = +m[3] < 100 ? 2000 + +m[3] : +m[3];
  else { const d = new Date(); const st = d.getMonth() + 1 >= 7 ? d.getFullYear() : d.getFullYear() - 1; y = mo >= 7 ? st : st + 1; }
  return y + '-' + pad(mo) + '-' + pad(+m[1]);
}
// Si la fecha elegida tiene un año imposible (p. ej. 0026), se usa la marca temporal de la respuesta
function fISO(t) { const m = String(t || '').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/); return m && +m[3] >= 2000 && +m[3] < 2100 ? m[3] + '-' + pad(+m[2]) + '-' + pad(+m[1]) : null; }
function agrupar(rows, map) {
  const g = {};
  for (const r of rows) { if (!r || !r[2] || !String(r[2]).trim()) continue; const f = fISO(r[1]) || fISO(r[0]); if (!f) continue; (g[f] = g[f] || []).push(map(r)); }
  return g;
}

// Errores pasajeros de Google (servicio no disponible, demasiadas peticiones…): se reintenta
const pasajero = e => { const c = (e && e.response && e.response.status) || (e && e.code); return [429, 500, 502, 503, 504].includes(+c) || /ECONNRESET|ETIMEDOUT|EAI_AGAIN|socket hang up/i.test(String(e && e.message)); };
const espera = ms => new Promise(r => setTimeout(r, ms));
async function getVals(sheet, range) {
  const client = await auth.getClient();
  const url = 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(sheet) + '/values/' + encodeURIComponent(range) + '?valueRenderOption=FORMATTED_VALUE';
  for (let i = 0; ; i++) {
    try { const r = await client.request({ url }); return r.data.values || []; }
    catch (e) { if (i < 4 && pasajero(e)) { await espera([5, 15, 30, 60][i] * 1000); continue; } throw e; }
  }
}

async function leerCol(col) {
  const s = await fdb.collection(col).get(); const o = {};
  s.forEach(d => { o[d.id] = dec(d.data()); });
  return o;
}

async function sincronizar(eq) {
  const cn = c => eq === 'B' ? c : 'a_' + c;
  const cfgRef = fdb.collection(cn('cfg')).doc('main');
  const cfgSnap = await cfgRef.get();
  const cfg = cfgSnap.exists ? (dec(cfgSnap.data()) || {}) : {};
  const sheet = eq === 'B' ? SHEET_B : (cfg.sheet || '');
  if (!sheet) { console.log(`Femenino ${eq}: sin hoja conectada, se omite.`); return; }

  // Las pestañas se buscan por nombre aproximado (WELLNES, Wellness, Respuestas wellness…)
  const client = await auth.getClient();
  const meta = (await client.request({ url: 'https://sheets.googleapis.com/v4/spreadsheets/' + encodeURIComponent(sheet) + '?fields=sheets.properties.title' })).data;
  const titulos = (meta.sheets || []).map(x => x.properties.title);
  const busca = re => titulos.find(t => re.test(t.normalize('NFD').replace(/[\u0300-\u036f]/g, '')));
  const tW = busca(/^wellnes{1,2}$/i) || busca(/wellnes/i), tR = busca(/^rpe$/i) || busca(/rpe/i);
  if (!tW || !tR) {
    console.log(`Femenino ${eq}: pestañas de la hoja → ${titulos.map(t => '«' + t + '»').join(', ')}`);
    for (const t of titulos.slice(0, 6)) { try { const h = await getVals(sheet, `'${t.replace(/'/g, "''")}'!A1:P1`); console.log(`  «${t}» columnas: ${(h[0] || []).join(' | ')}`); } catch (e) {} }
    throw new Error(`No encuentro la pestaña ${!tW ? 'WELLNES' : 'RPE'} en la hoja (hay: ${titulos.join(', ')})`);
  }
  const q = t => `'${t.replace(/'/g, "''")}'`;
  if (process.env.DIAG) for (const t of [tW, tR]) { const h = await getVals(sheet, `${q(t)}!A1:M1`); console.log(`DIAG Femenino ${eq} «${t}»: ${(h[0] || []).map((x, i) => String.fromCharCode(65 + i) + '=' + String(x).replace(/\s+/g, ' ').slice(0, 70)).join(' | ')}`); }
  const w = await getVals(sheet, `${q(tW)}!A2:M`);
  // En la RPE, la columna de notas se busca por su título (en el A hay una columna de peso antes)
  const r0 = await getVals(sheet, `${q(tR)}!A1:J`), hr = r0[0] || [];
  let iN = hr.findIndex(h => /nota/i.test(String(h))); if (iN < 0) iN = 5;
  const r = r0.slice(1);
  const gw = agrupar(w, x => [String(x[2]).trim(), num(x[3]), num(x[4]), num(x[5]), si(x[6]), String(x[7] || '').trim(), String(x[8] || '').trim(), si(x[9]), num(x[10]), String(x[0] || '')]);
  const gr = agrupar(r, x => [String(x[2]).trim(), num(x[3]), num(x[4]), String(x[iN] || '').trim(), String(x[0] || '')]);

  let n = 0;
  for (const [col, g] of [['fw', gw], ['fr', gr]]) {
    const old = await leerCol(cn(col));
    for (const f of Object.keys(old)) if (!/^20\d\d-/.test(f) && !g[f]) { await fdb.collection(cn(col)).doc(f).delete(); console.log(`Femenino ${eq}: borrado un día con fecha imposible (${f}) en ${col}`); n++; }
    for (const f of Object.keys(g)) {
      if (old[f] && JSON.stringify(old[f].rows) === JSON.stringify(g[f])) continue;
      await fdb.collection(cn(col)).doc(f).set(enc({ id: f, fecha: f, rows: g[f], mod: new Date().toISOString() }));
      n++;
    }
  }

  if (process.env.DIAG) {
    // Comprobación (solo cifras, sin nombres: el registro de GitHub es público)
    const norm = x => String(x || '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/\s+/g, ' ').trim();
    const fw = await leerCol(cn('fw')), fr = await leerCol(cn('fr')), js = await leerCol(cn('jugadoras'));
    const mp = new Set(); Object.values(js).forEach(j => { if (j && j.nombre) mp.add(norm(j.nombre)); (j && j.alias || []).forEach(x => mp.add(x)); });
    for (const [et, filas, g, col] of [['Wellness', w, gw, fw], ['RPE', r, gr, fr]]) {
      const conDatos = filas.filter(x => x && x.some(v => String(v || '').trim())).length;
      const validas = Object.values(g).reduce((t, x) => t + x.length, 0);
      const guardadas = Object.values(col).reduce((t, d) => t + ((d && d.rows) || []).length, 0);
      const dias = Object.keys(col).sort();
      const nombres = new Set(Object.values(g).flat().map(x => norm(x[0])));
      const sinFicha = [...nombres].filter(n => !mp.has(n)).length;
      const fuera = Object.values(g).flat().filter(x => [1, 2, 3].some(i => x[i] != null && (x[i] < 0 || x[i] > 10))).length;
      console.log(`VERIF Femenino ${eq} ${et}: filas con datos en la hoja ${conDatos} · respuestas válidas ${validas} · guardadas en la web ${guardadas} · días ${dias.length} (${dias[0] || '-'} a ${dias[dias.length - 1] || '-'}) · jugadoras distintas ${nombres.size} · nombres sin ficha ${sinFicha} · valores fuera de 0-10 ${fuera} · fichas de jugadoras ${Object.keys(js).length}`);
    }
  }
  const ext = {};
  for (const [k, rg] of [['min', "'MINUTOS FSB'!A1:BZ80"], ['plan', "'CARGAS FSB'!A1:EZ3"], ['tests', 'TESTS!A1:BZ80']]) {
    try { ext[k] = await getVals(sheet, rg); } catch (e) { console.log(`Femenino ${eq}: no se pudo leer ${rg}`); }
  }
  const docs = {};
  if (ext.min && ext.min.length > 3) {
    const a = ext.min, hd = a[0] || []; let ti = hd.findIndex((x, i) => i > 0 && /total/i.test(x)); if (ti < 0) ti = hd.length; const cols = [];
    for (let c = 1; c < ti; c++) if (String(hd[c] || '').trim()) cols.push(c);
    docs.min = {
      matches: cols.map(c => ({ rival: String(hd[c]).trim(), fecha: fTemp((a[1] || [])[c]), raw: String((a[1] || [])[c] || ''), dur: num((a[2] || [])[c]) })),
      rows: a.slice(3).filter(r => r && String(r[0] || '').trim()).map(r => [String(r[0]).trim(), cols.map(c => num(r[c]))])
    };
  }
  if (ext.plan && ext.plan.length > 2) {
    const a = ext.plan, ses = [];
    for (let c = 1; c < (a[1] || []).length; c++) { const f = fTemp(a[1][c]); const lb = String((a[0] || [])[c] || '').trim(); if (!f || /media/i.test(lb)) continue; ses.push({ label: lb, fecha: f, est: String((a[2] || [])[c] || '').trim() }); }
    docs.plan = { ses };
  }
  if (ext.tests && ext.tests.length > 2) {
    const a = ext.tests, cols = [];
    for (let c = 1; c < Math.max((a[0] || []).length, (a[1] || []).length); c++) { const t = String((a[1] || [])[c] || '').trim(); if (t) cols.push({ c, test: t, fecha: fTemp((a[0] || [])[c]) }); }
    docs.tests = { cols: cols.map(x => ({ test: x.test, fecha: x.fecha })), rows: a.slice(2).filter(r => r && String(r[0] || '').trim()).map(r => [String(r[0]).trim(), cols.map(x => num(r[x.c]))]) };
  }
  const oldFx = await leerCol(cn('fx'));
  const strip = o => { const c = { ...o }; delete c.mod; return JSON.stringify(c); };
  for (const k in docs) {
    const nw = { id: k, ...docs[k] };
    if (oldFx[k] && strip(oldFx[k]) === strip(nw)) continue;
    await fdb.collection(cn('fx')).doc(k).set(enc({ ...nw, mod: new Date().toISOString() }));
    n++;
  }
  await cfgRef.set(enc({ ...cfg, id: 'main', lastSync: new Date().toISOString(), mod: new Date().toISOString() }));
  console.log(`Femenino ${eq}: ${n ? n + ' documentos nuevos o actualizados' : 'todo al día'}.`);
}

let fallo = false;
for (const eq of ['B', 'A']) {
  try { await sincronizar(eq); }
  catch (e) {
    const txt = (e.response && e.response.data && JSON.stringify(e.response.data.error)) || e.message || e;
    // Si Google sigue caído tras los reintentos, no se marca como error: la siguiente ejecución lo recoge
    if (pasajero(e)) console.log(`::warning::Femenino ${eq}: Google no responde ahora mismo, se reintentará en la próxima ejecución (${txt})`);
    else { fallo = true; console.error(`Femenino ${eq}: error →`, txt); }
  }
}
process.exit(fallo ? 1 : 0);
