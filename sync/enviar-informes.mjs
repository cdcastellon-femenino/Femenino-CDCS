/*
 * Envío automático de los informes condicionales de la cantera.
 * Lo ejecuta GitHub Actions cada 10 minutos (.github/workflows/enviar-informes.yml).
 * Busca en Firestore los informes con estado «pendiente» (el entrenador pulsó «Enviar a la familia»),
 * genera el PDF y lo manda por correo SOLO a los correos de la familia guardados en la ficha de la jugadora.
 * También envía los avisos de Dinámicas (colección din_avisos): cuando un equipo pide jugadoras o entrenadores
 * a otro, o responde a una solicitud, se avisa por correo al equipo correspondiente y a coordinación.
 * Los correos de cada equipo están en din_config/avisos (solo los ve la administradora). En el registro de
 * GitHub Actions, que es público, no se escriben nombres ni correos.
 * Secretos de GitHub: FIREBASE_SA (cuenta de servicio), GMAIL_USER y GMAIL_APP_PASSWORD (cuenta del club).
 */
import admin from 'firebase-admin';
import nodemailer from 'nodemailer';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { generarPDF, cerrar } from './informe-pdf.mjs';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const ESCUDO = path.join(DIR, '..', 'escudo.png');
const correoOk = c => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(String(c || '').trim());
const archivo = s => String(s).normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w .-]+/g, '').replace(/\s+/g, ' ').trim();

if (!process.env.FIREBASE_SA) { console.error('Falta el secreto FIREBASE_SA'); process.exit(1); }
const cred = JSON.parse(process.env.FIREBASE_SA);
admin.initializeApp({ credential: admin.credential.cert(cred), projectId: cred.project_id });
const fdb = admin.firestore();

const pend = await fdb.collection('cantera_informes').where('estado', '==', 'pendiente').get();
const avP = await fdb.collection('din_avisos').where('estado', '==', 'pendiente').limit(100).get();
const MANUAL = process.env.GITHUB_EVENT_NAME === 'workflow_dispatch';
if (pend.empty && avP.empty && !MANUAL) { console.log('No hay informes ni avisos de Dinámicas pendientes de enviar.'); process.exit(0); }
console.log(`${pend.size} informe(s) y ${avP.size} aviso(s) de Dinámicas pendiente(s).`);

const USER = String(process.env.GMAIL_USER || '').trim(), PASS = process.env.GMAIL_APP_PASSWORD;
if (!USER || !PASS) { console.log('Falta configurar la cuenta de correo (secretos GMAIL_USER y GMAIL_APP_PASSWORD): los informes siguen en cola.'); process.exit(0); }
const tr = nodemailer.createTransport({ service: 'gmail', auth: { user: USER, pass: PASS.replace(/\s+/g, '') } });
try { await tr.verify(); console.log('Cuenta de Gmail conectada correctamente.'); } catch (e) { console.error('No se pudo entrar en la cuenta de Gmail:', e.message); process.exit(1); }

// Ejecución a mano sin informes pendientes: correo de prueba a la propia cuenta del club, con un PDF de ejemplo
if (pend.empty && avP.empty && MANUAL) {
  const { default: vm } = await import('node:vm'); const { default: fs } = await import('node:fs');
  const ctx = { window: {} }; vm.createContext(ctx); vm.runInContext(fs.readFileSync(path.join(DIR, '..', 'cantera-plantilla.js'), 'utf8'), ctx);
  const pl = ctx.window.CANTERA_PLANTILLA, valores = { fin_entr: 'Entrenador de ejemplo', g_com: 'Esto es un informe de prueba con datos inventados.' }; let k = 0;
  for (const sec of pl.secciones) for (const f of sec.f) { k++; if (f.t === 'escala5') valores[f.id] = 2 + (k % 4); else if (f.t === 'opciones') valores[f.id] = f.o[k % f.o.length]; }
  const pdf = await generarPDF({ plantilla: pl, valores, anteriores: {}, ficha: { nombre: 'Jugadora de prueba', equipo: 'Cantera', edad: '12 años', posicion: 'Centrocampista' }, categoria: '', periodoNombre: pl.periodos[0], temporada: 'prueba' }, ESCUDO);
  await tr.sendMail({ from: { name: 'CD Castellón Femenino', address: USER }, to: USER, subject: 'Prueba de envío de informes · CD Castellón Femenino', text: 'Si recibes este correo, el envío automático de informes de la cantera funciona. Se adjunta un informe de ejemplo con datos inventados.', attachments: [{ filename: 'Informe de prueba.pdf', content: pdf, contentType: 'application/pdf' }] });
  await cerrar(); console.log('Correo de prueba enviado a la cuenta del club.'); process.exit(0);
}

const relleno = (t, m) => String(t || '').replace(/\{(\w+)\}/g, (x, k) => m[k] != null ? m[k] : x);
let fallos = 0;
for (const d of pend.docs) {
  const inf = d.data(), ref = d.ref;
  const marca = async (estado, envio) => ref.update({ estado, envio, mod: admin.firestore.FieldValue.serverTimestamp() });
  try {
    // volver a comprobar que sigue pendiente (puede haberse cancelado)
    const ok = await fdb.runTransaction(async t => { const s = await t.get(ref); if (!s.exists || s.data().estado !== 'pendiente') return false; t.update(ref, { estado: 'enviando' }); return true; });
    if (!ok) continue;
    const js = await fdb.collection('cantera_jugadoras').doc(String(inf.jid)).get();
    if (!js.exists) throw new Error('La jugadora ya no existe en la web.');
    const j = js.data();
    if (j.equipo !== inf.equipo) throw new Error('La jugadora no pertenece a este equipo.');
    const para = [...new Set([j.tutor1Correo, j.tutor2Correo].filter(correoOk).map(c => c.trim().toLowerCase()))];
    if (!para.length) throw new Error('La jugadora no tiene ningún correo de la familia válido.');
    if (!inf.plantilla) throw new Error('Falta la plantilla del informe: vuelve a pulsar «Enviar a la familia».');
    const pdf = await generarPDF(inf, ESCUDO);
    const pl = inf.plantilla, ficha = inf.ficha || {};
    if (inf.periodoNombre === 'Tercer trimestre') inf.periodoNombre = 'Informe final';
    const m = { jugadora: ficha.nombre || inf.jugadora || '', nombre: j.nombre || '', equipo: ficha.equipo || '', periodo: inf.periodoNombre || '', temporada: inf.temporada || '' };
    const asunto = relleno(pl.correo && pl.correo.asunto || 'Informe condicional de {jugadora}', m);
    const cuerpo = relleno(pl.correo && pl.correo.cuerpo || 'Os adjuntamos el informe condicional de {jugadora}.', m);
    // Aviso fijo al final de todos los correos (no se puede quitar desde la plantilla)
    const AVISO = 'IMPORTANTE: por favor, no respondáis a este correo electrónico bajo ningún concepto.';
    const info = await tr.sendMail({
      from: { name: 'CD Castellón Femenino', address: USER },
      to: para, subject: asunto, text: cuerpo + '\n\n---\n' + AVISO,
      html: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">' + cuerpo.split('\n').map(l => l.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join('<br>') + '<hr style="border:0;border-top:1px solid #ccc;margin:22px 0 10px"><p style="font-size:13px;color:#444;margin:0"><b>' + AVISO + '</b></p></div>',
      attachments: [{ filename: archivo(`Informe condicional - ${m.jugadora} - ${m.periodo} ${m.temporada.replace('/', '-')}`) + '.pdf', content: pdf, contentType: 'application/pdf' }]
    });
    await marca('enviado', { para, enviadoEn: admin.firestore.FieldValue.serverTimestamp(), id: info.messageId || '' });
    console.log(`Informe enviado: ${inf.equipo} · ${m.periodo} → ${para.length} destinatario(s)`);
  } catch (e) {
    fallos++; console.error(`Error con un informe de ${inf.equipo} (${d.id}): ${e.message}`);
    try { await marca('error', { error: String(e.message || e).slice(0, 300), fecha: admin.firestore.FieldValue.serverTimestamp() }); } catch (x) {}
  }
}

/* ---------- Avisos de Dinámicas ---------- */
if (!avP.empty) {
  const cfgD = await fdb.collection('din_config').doc('avisos').get();
  const cfg = cfgD.exists ? cfgD.data() : {};
  const lista = v => (Array.isArray(v) ? v : String(v || '').split(/[,;\s]+/)).map(c => String(c).trim().toLowerCase()).filter(correoOk);
  const coord = lista(cfg.coordinacion);
  const AVISO = 'IMPORTANTE: por favor, no respondáis a este correo electrónico bajo ningún concepto.';
  const escH = t => String(t).replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]));
  for (const d of avP.docs) {
    const a = d.data(), ref = d.ref;
    try {
      const ok = await fdb.runTransaction(async t => { const x = await t.get(ref); if (!x.exists || x.data().estado !== 'pendiente') return false; t.update(ref, { estado: 'enviando' }); return true; });
      if (!ok) continue;
      const eqs = (a.para || []).map(String);
      const to = [...new Set(eqs.flatMap(e => lista((cfg.equipos || {})[e])))];
      const cc = coord.filter(c => !to.includes(c));
      if (!to.length && !cc.length) { await ref.update({ estado: 'sin_correo', mod: admin.firestore.FieldValue.serverTimestamp() }); console.log(`Aviso de Dinámicas sin correos configurados (${eqs.join(', ')}).`); continue; }
      const texto = String(a.texto || '') + (a.enlace ? '\n\nVer en Dinámicas: ' + a.enlace : '');
      await tr.sendMail({
        from: { name: 'CD Castellón Femenino · Dinámicas', address: USER },
        to: to.length ? to : cc, cc: to.length && cc.length ? cc : undefined,
        subject: String(a.asunto || 'Aviso de Dinámicas'),
        text: texto + '\n\n---\n' + AVISO,
        html: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">' + escH(a.texto || '').split('\n').join('<br>') +
          (a.enlace ? '<p style="margin:18px 0"><a href="' + escH(a.enlace) + '" style="background:#111;color:#fff;padding:10px 16px;border-radius:8px;text-decoration:none;font-weight:bold">Abrir en Dinámicas</a></p>' : '') +
          '<hr style="border:0;border-top:1px solid #ccc;margin:22px 0 10px"><p style="font-size:13px;color:#444;margin:0"><b>' + AVISO + '</b></p></div>'
      });
      await ref.update({ estado: 'enviado', enviadoEn: admin.firestore.FieldValue.serverTimestamp(), destinatarios: to.length + cc.length });
      console.log(`Aviso de Dinámicas enviado (${eqs.join(', ') || 'coordinación'}) → ${to.length + cc.length} destinatario(s)`);
    } catch (e) {
      fallos++; console.error(`Error con un aviso de Dinámicas (${d.id}): ${e.message}`);
      try { await ref.update({ estado: 'error', error: String(e.message || e).slice(0, 300) }); } catch (x) {}
    }
  }
}
await cerrar();
process.exit(fallos ? 1 : 0);
