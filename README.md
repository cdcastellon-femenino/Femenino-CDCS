# Castellón Femenino

Plataforma interna del CD Castellón Femenino (Femenino A y Femenino B) para el control de salud, rendimiento, desarrollo individual y estadísticas propias y de rivales, y de la cantera femenina para los informes condicionales que se envían a las familias.

> Documentación técnica de la base de datos (Firebase) y su integración con la web: [DOCUMENTACION.md](DOCUMENTACION.md)
> Registro de cambios: [CHANGELOG.md](CHANGELOG.md)

## Estructura

```
Femenino-CDCS/
├── index.html           # Femenino A y B (HTML + CSS + JavaScript en un solo archivo)
├── cantera.html         # Cantera: informes condicionales de los equipos de la cantera
├── dinamicas.html       # Dinámicas: solicitudes de jugadoras y entrenadores entre equipos de la cantera
├── cantera-plantilla.js # Plantilla recomendada del informe de la cantera
├── informe-render.js    # Diseño del informe (vista previa y PDF)
├── sync/                # Tareas automáticas (sincronización de Google Forms y envío de informes)
├── firebase-config.js   # Configuración pública del proyecto de Firebase
├── firebase-adapter.js  # Conexión de la web con Firebase (base de datos, archivos y Google Sheets)
├── firestore.rules      # Copia de referencia de las reglas de seguridad de Firestore
├── escudo.png           # Escudo del club
├── DOCUMENTACION.md     # Documentación técnica de la base de datos
├── README.md
├── .gitignore
└── datos/               # Copias de seguridad con datos de jugadoras (NO se sube a GitHub)
```

## Secciones

- **Área de Salud y Rendimiento**: panel, semáforo diario, jugadoras, lesiones, readaptación, wellness, RPE, fuerza, trabajo externo, GPS partidos, GPS entrenamientos, riesgo y carga (ACWR), preventivos, informe y tests físicos.
- **Área de Desarrollo Individual**: plan y perfil óptimo de cada jugadora.
- **Estadísticas propias**: análisis propio a partir de las actas de la FFCV.
- **Estadísticas rivales**: clasificación, calendario, once probable y scouting.

El selector **Femenino A / Femenino B** de la cabecera cambia de equipo. También se puede abrir directamente con `?eq=A` o `?eq=B` en la dirección.

## Cómo funciona

La aplicación usa tres servicios a través de `window.claude.use(...)`:

- **Base de datos** (`db`): cada equipo guarda sus datos en colecciones propias (`jugadoras`, `lesiones`, `gps`… para el B y `a_jugadoras`, `a_lesiones`, `a_gps`… para el A).
- **Google Sheets** (`mcp`): lectura de las respuestas de los formularios de wellness y RPE (pestañas WELLNES, RPE, MINUTOS FSB, CARGAS FSB y TESTS).
- **Archivos** (`assets`): fotos y PDF de sesiones.

Dentro de Claude los da la propia plataforma. En GitHub Pages (https://cdcastellon-femenino.github.io/Femenino-CDCS/) los da `firebase-adapter.js` usando Firebase: hay que entrar con un usuario y contraseña o con una cuenta de Google autorizados. Los detalles están en [DOCUMENTACION.md](DOCUMENTACION.md).

## Datos

Los datos viven en Cloud Firestore, no en GitHub. La carpeta `datos/` es solo para copias de seguridad locales (botón **Exportar copia de seguridad**, abajo a la derecha). Incluyen datos de salud de jugadoras, algunas menores de edad, por eso está excluida en `.gitignore` y **nunca debe subirse al repositorio**.
