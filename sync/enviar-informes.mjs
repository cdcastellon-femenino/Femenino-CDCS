/*
 * Envío automático de los informes condicionales de la cantera.
 * Lo ejecuta GitHub Actions cada 10 minutos (.github/workflows/enviar-informes.yml).
 * Busca en Firestore los informes con estado «pendiente» (el entrenador pulsó «Enviar a la familia»),
 * genera el PDF y lo manda por correo SOLO a los correos de la familia guardados en la ficha de la jugadora.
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
if (pend.empty) { console.log('No hay informes pendientes de enviar.'); process.exit(0); }
console.log(`${pend.size} informe(s) pendiente(s).`);

const USER = process.env.GMAIL_USER, PASS = process.env.GMAIL_APP_PASSWORD;
if (!USER || !PASS) { console.log('Falta configurar la cuenta de correo (secretos GMAIL_USER y GMAIL_APP_PASSWORD): los informes siguen en cola.'); process.exit(0); }
const tr = nodemailer.createTransport({ service: 'gmail', auth: { user: USER, pass: PASS.replace(/\s+/g, '') } });
try { await tr.verify(); } catch (e) { console.error('No se pudo entrar en la cuenta de Gmail:', e.message); process.exit(1); }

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
    const m = { jugadora: ficha.nombre || inf.jugadora || '', nombre: j.nombre || '', equipo: ficha.equipo || '', periodo: inf.periodoNombre || '', temporada: inf.temporada || '' };
    const asunto = relleno(pl.correo && pl.correo.asunto || 'Informe condicional de {jugadora}', m);
    const cuerpo = relleno(pl.correo && pl.correo.cuerpo || 'Os adjuntamos el informe condicional de {jugadora}.', m);
    const info = await tr.sendMail({
      from: { name: 'CD Castellón Femenino · Preparación Física', address: USER },
      to: para, subject: asunto, text: cuerpo,
      html: '<div style="font-family:Arial,sans-serif;font-size:15px;line-height:1.5;color:#111">' + cuerpo.split('\n').map(l => l.replace(/[&<>]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;' }[c]))).join('<br>') + '</div>',
      attachments: [{ filename: archivo(`Informe condicional - ${m.jugadora} - ${m.periodo} ${m.temporada.replace('/', '-')}`) + '.pdf', content: pdf, contentType: 'application/pdf' }]
    });
    await marca('enviado', { para, enviadoEn: admin.firestore.FieldValue.serverTimestamp(), id: info.messageId || '' });
    console.log(`Enviado: ${inf.equipo} · ${m.jugadora} · ${m.periodo} → ${para.length} destinatario(s)`);
  } catch (e) {
    fallos++; console.error(`Error con ${inf.equipo} · ${inf.jugadora || d.id}: ${e.message}`);
    try { await marca('error', { error: String(e.message || e).slice(0, 300), fecha: admin.firestore.FieldValue.serverTimestamp() }); } catch (x) {}
  }
}
await cerrar();
process.exit(fallos ? 1 : 0);
