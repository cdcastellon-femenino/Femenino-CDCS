# Castellón Femenino

Plataforma interna del CD Castellón Femenino (Femenino A y Femenino B) para el control de salud, rendimiento, desarrollo individual y estadísticas propias y de rivales.

> Documentación técnica de la base de datos (Firebase) y su integración con la web: [DOCUMENTACION.md](DOCUMENTACION.md)

## Estructura

```
castellon-femenino/
├── index.html      # Toda la aplicación (HTML + CSS + JavaScript en un solo archivo)
├── escudo.png      # Escudo del club
├── README.md
├── .gitignore
└── datos/          # Copia de seguridad de los datos (NO se sube a GitHub)
    ├── femenino-a/
    └── femenino-b/
```

## Secciones

- **Área de Salud y Rendimiento**: panel, semáforo diario, jugadoras, lesiones, readaptación, wellness, RPE, fuerza, trabajo externo, GPS partidos, GPS entrenamientos, riesgo y carga (ACWR), preventivos, informe y tests físicos.
- **Área de Desarrollo Individual**: plan y perfil óptimo de cada jugadora.
- **Estadísticas propias**: análisis propio a partir de las actas de la FFCV.
- **Estadísticas rivales**: clasificación, calendario, once probable y scouting.

El selector **Femenino A / Femenino B** de la cabecera cambia de equipo. También se puede abrir directamente con `?eq=A` o `?eq=B` en la dirección.

## Cómo funciona

La aplicación está pensada para ejecutarse como artifact de Claude, que le da:

- **Base de datos** (`window.claude.use('db')`): cada equipo guarda sus datos en colecciones propias (`jugadoras`, `lesiones`, `gps`… para el B y `a_jugadoras`, `a_lesiones`, `a_gps`… para el A).
- **Google Sheets** (`window.claude.use('mcp')`): lectura de las respuestas de los formularios de wellness y RPE (pestañas WELLNES, RPE, MINUTOS FSB, CARGAS FSB y TESTS).
- **Archivos** (`window.claude.use('assets')`): fotos y PDF de sesiones.

Fuera de Claude (por ejemplo en GitHub Pages) la página se abre y se puede navegar, pero no guarda datos ni sincroniza con Google Sheets. Para usarla de forma independiente habría que sustituir esas tres funciones por un servicio propio (por ejemplo Firebase o Supabase para la base de datos y la API de Google Sheets).

## Datos

La carpeta `datos/` contiene una exportación en JSON de lo guardado en la plataforma a fecha 21/12/2026. Incluye datos de salud de jugadoras, algunas menores de edad, por eso está excluida en `.gitignore` y **no debe subirse a un repositorio público**.

## Subir a GitHub

```bash
cd ~/Documents/castellon-femenino   # o tu copia clonada de Femenino-CDCS
git init
git add .
git commit -m "Plataforma Castellón Femenino"
git branch -M main
git remote add origin https://github.com/meritxellnos-png/Femenino-CDCS.git
git push -u origin main
```

Se recomienda crear el repositorio como **privado**.
