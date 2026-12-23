/*
 * Genera el PDF del informe de la cantera con Chrome, a partir del mismo dibujo que la vista previa
 * de la web (informe-render.js): una página A4 apaisada con fondo negro.
 * informe: documento de cantera_informes con plantilla, ficha y valores.
 */
import fs from 'node:fs';
import path from 'node:path';
import { createRequire } from 'node:module';
import { fileURLToPath } from 'node:url';
import puppeteer from 'puppeteer-core';

const DIR = path.dirname(fileURLToPath(import.meta.url));
const Render = createRequire(import.meta.url)(path.join(DIR, '..', 'informe-render.js'));
const CHROME = process.env.CHROME_PATH || ['/usr/bin/google-chrome', '/usr/bin/google-chrome-stable', '/usr/bin/chromium-browser', '/usr/bin/chromium'].find(p => fs.existsSync(p));

let navegador = null;
async function chrome() { if (!navegador) navegador = await puppeteer.launch({ executablePath: CHROME, args: ['--no-sandbox', '--font-render-hinting=none'] }); return navegador; }
export async function cerrar() { if (navegador) { await navegador.close(); navegador = null; } }

export function htmlInforme(inf, escudoPath) {
  const ficha = inf.ficha || {}, v = inf.valores || {};
  const escudo = fs.existsSync(escudoPath) ? 'data:image/png;base64,' + fs.readFileSync(escudoPath).toString('base64') : '';
  const cuerpo = Render.render({ pl: inf.plantilla || {}, v, nombre: ficha.nombre || inf.jugadora || '', equipo: ficha.equipo || '', periodo: inf.periodoNombre || '', temporada: inf.temporada || '', entrenador: v.entrenador || '', escudo });
  return `<!DOCTYPE html><html lang="es"><head><meta charset="utf-8"><link href="https://fonts.googleapis.com/css2?family=Comfortaa:wght@400;700&display=swap" rel="stylesheet"><style>@page{size:297mm 210mm;margin:0}html,body{margin:0;background:#000}${Render.CSS}</style></head><body>${cuerpo}</body></html>`;
}

export async function generarPDF(inf, escudoPath) {
  const b = await chrome(), page = await b.newPage();
  try {
    await page.setViewport({ width: 1123, height: 794 });
    await page.setContent(htmlInforme(inf, escudoPath), { waitUntil: 'networkidle0', timeout: 30000 }).catch(() => {});
    await page.evaluate(() => document.fonts && document.fonts.ready);
    return Buffer.from(await page.pdf({ width: '297mm', height: '210mm', printBackground: true, pageRanges: '1', margin: { top: 0, right: 0, bottom: 0, left: 0 } }));
  } finally { await page.close(); }
}
