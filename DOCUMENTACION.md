# Castellón Femenino · Documentación técnica de la base de datos y su integración con la web

Última actualización: 23/12/2026

Este documento explica cómo está montada la plataforma **Castellón Femenino** (Femenino A, Femenino B y los informes condicionales de la cantera): dónde vive la web, dónde se guardan los datos, cómo se conectan, cómo se protege el acceso y qué queda pendiente.

---

## 1. Resumen

| Pieza | Dónde está | Para qué sirve |
|---|---|---|
| Web (código) | GitHub: `cdcastellon-femenino/Femenino-CDCS` | Contiene la aplicación (HTML, CSS y JavaScript) |
| Publicación de la web | GitHub Pages: https://cdcastellon-femenino.github.io/Femenino-CDCS/ | Sirve la web a quien la abra |
| Base de datos | Firebase, proyecto `femeninocdcs-4e603` → Cloud Firestore | Guarda jugadoras, lesiones, wellness, RPE, GPS, fuerza, rivales, etc. |
| Archivos (PDF y fotos) | Dentro de Firestore, en la colección `blobs` | PDF de preventivos, sesiones de fuerza, fotos de readaptación |
| Inicio de sesión | Firebase Authentication con Google | Solo entran las cuentas autorizadas |
| Formularios de wellness y RPE | Google Sheets (respuestas de Google Forms) | La web los lee con la cuenta de Google de quien ha iniciado sesión |

En GitHub solo está el **código**. **Los datos de las jugadoras no están en GitHub**: viven en Firebase y solo los pueden leer las cuentas autorizadas.

```
 Navegador (Safari / Chrome)
        │  1. abre la web
        ▼
 GitHub Pages ──► index.html + firebase-config.js + firebase-adapter.js + escudo.png
        │
        │  2. inicio de sesión con Google
        ▼
 Firebase Authentication ──► devuelve la identidad (correo) y un permiso de lectura de Google Sheets
        │
        │  3. lectura y escritura de datos (solo si el correo está autorizado)
        ▼
 Cloud Firestore (proyecto femeninocdcs-4e603)
        │
        │  4. sincronización de formularios (botón «Sincronizar ahora»)
        ▼
 Google Sheets API ──► hoja de respuestas de wellness / RPE / minutos / cargas / tests
```

---

## 2. Archivos del repositorio

| Archivo | Contenido |
|---|---|
| `index.html` | Toda la aplicación: secciones de Salud y Rendimiento, Desarrollo individual, Estadísticas propias y rivales, selector Femenino A / B |
| `escudo.png` | Escudo del club |
| `firebase-config.js` | Datos públicos del proyecto de Firebase (`apiKey`, `projectId`, etc.). **No son secretos**: identifican el proyecto, pero no dan acceso a los datos; el acceso lo controlan las reglas de seguridad |
| `firebase-adapter.js` | Capa que conecta la web con Firebase (ver apartado 4) |
| `cantera.html` | Cantera: informes condicionales de los ocho equipos (apartado 4 ter) |
| `cantera-plantilla.js` | Plantilla recomendada del informe |
| `informe-render.js` | Diseño del informe (vista previa y PDF) |
| `sync/enviar-informes.mjs`, `sync/informe-pdf.mjs` | Envío automático de los informes por correo y generación del PDF con Chrome |
| `.github/workflows/enviar-informes.yml` | Tarea programada que envía los informes (programada cada 10 minutos; en la práctica cada 20-40) |
| `firestore.rules` | Copia de referencia de las reglas de seguridad de Firestore. **Las reglas que se aplican son las publicadas en la consola de Firebase**; este archivo hay que mantenerlo igual a mano |
| `README.md` | Descripción general del proyecto |
| `.gitignore` | Impide subir la carpeta `datos/` (copias de seguridad con datos de jugadoras) y `node_modules/` |
| `sync/sync-forms.mjs`, `sync/package.json` | Programa de la sincronización automática de Google Forms (apartado 4.6) |
| `.github/workflows/sync-forms.yml` | Tarea programada de GitHub Actions que ejecuta la sincronización cada 30 minutos |

---

## 3. Configuración de Firebase

### 3.1 Proyecto
- Nombre: **FemeninoCdcs** · ID: `femeninocdcs-4e603`
- Plan: **Spark (gratuito)**. No hay tarjeta asociada, así que no puede generar cargos.
- Google Analytics: **desactivado** (no se recoge analítica de uso).

### 3.2 Cloud Firestore
- Base de datos `(default)`, edición Standard, creada en **modo producción** (todo cerrado salvo lo que permitan las reglas).
- Ubicación elegida al crearla: europe-west1 (Bélgica). **Pendiente de confirmar** en Firestore → pestaña Configuración (ver apartado 9).
- Copias de seguridad automáticas: **no activadas** (requieren el plan de pago Blaze).

### 3.3 Authentication
- Proveedor activado: **Google**.
- Dominio autorizado añadido: `cdcastellon-femenino.github.io` (sin él, Google rechaza el inicio de sesión desde la web).

### 3.4 App web registrada
- Alias `web`, sin Firebase Hosting (la web se publica con GitHub Pages).
- De aquí sale el bloque `firebaseConfig` copiado en `firebase-config.js`.

### 3.5 Google Sheets API
- Habilitada en Google Cloud para el mismo proyecto (femeninocdcs-4e603) el 23/12/2026, para que la web y la sincronización automática puedan leer la hoja de respuestas de los formularios. Sin ella, la sincronización da el error «Google Sheets API has not been used in project … or it is disabled».

---

## 4. Cómo se integra la base de datos con la web

### 4.1 Idea general
La aplicación (`index.html`) se construyó primero dentro de Claude, donde la plataforma le da tres servicios a través de `window.claude.use(...)`:

- `db` → base de datos
- `assets` → subida de archivos
- `mcp` → lectura de Google Sheets

Para no reescribir la aplicación, `firebase-adapter.js` **ofrece esos mismos tres servicios pero usando Firebase**. Así el mismo `index.html` funciona igual dentro de Claude y en GitHub Pages:

- Si la web se abre dentro de Claude, existe `window.claude` y el adaptador no hace nada.
- Si se abre en GitHub Pages, no existe `window.claude`; el adaptador lo crea y lo conecta a Firebase.

En `index.html` se cargan, antes que el resto del código:

```html
<script src="firebase-config.js?v=7"></script>
<script src="firebase-adapter.js?v=7"></script>
```

El `?v=7` sirve para obligar a los navegadores a descargar la versión nueva cuando se cambian estos archivos (hay que subir el número en cada cambio, ver apartado 8).

El SDK de Firebase (versión 10.12.2) se descarga desde `https://www.gstatic.com/firebasejs/` al abrir la página; no hay que instalar nada.

### 4.2 Secuencia de arranque
1. Se muestra una pantalla de acceso con el escudo y el mensaje de la etapa en curso («Descargando Firebase…», «Comprobando la sesión…», «Conectando con la base de datos…»).
2. Si no hay sesión, aparece el botón **Iniciar sesión con Google**.
3. Al iniciar sesión, Google pide además permiso de **solo lectura de hojas de cálculo** (`spreadsheets.readonly`).
4. El adaptador comprueba que la cuenta tiene permiso leyendo el documento `cfg/main`. Si las reglas lo rechazan, muestra «La cuenta … no tiene permiso para entrar». Si falla por otro motivo (sin conexión, Firestore no disponible), muestra «No se pudo conectar con la base de datos» y el botón **Reintentar**.
5. Si tiene permiso, se oculta la pantalla de acceso y la aplicación se suscribe en tiempo real a todas sus colecciones. Arriba aparece **«Datos sincronizados»**.
6. Abajo a la derecha quedan los botones **Exportar copia de seguridad**, **Cerrar sesión** y, según el tipo de acceso, **Cambiar contraseña** (usuario y contraseña) o, cuando haga falta, **Renovar acceso a Google Sheets** (cuenta de Google).

Si una etapa tarda más de 25 segundos, se muestra en qué etapa se ha quedado y los botones **Reintentar** y **Cerrar sesión**. El reloj empieza de nuevo en cada etapa, también en las que van después de iniciar sesión.

### 4.2 bis Copias de seguridad (botón «Exportar copia de seguridad»)
- Descarga un archivo `copia-castellon-femenino-AAAA-MM-DD-HHMM.json` con **todas** las colecciones del Femenino A y del Femenino B y todos los archivos (PDF y fotos) de `blobs`.
- Tiene el mismo formato que lee el importador, así que para restaurar basta con abrir la web con `?importar` y elegir ese archivo. Restaurar sobrescribe los registros con el mismo identificador; no borra los que se hayan creado después de la copia.
- El archivo contiene datos de salud: se guarda en la carpeta `datos/` (excluida de GitHub) o en otro lugar privado, nunca en el repositorio.
- Cada copia hace unas 500 lecturas de Firestore con el volumen actual, muy por debajo del límite diario del plan gratuito (50.000).

### 4.3 Base de datos (servicio `db`)
- `db.collection(nombre).onSnapshot(...)`: escucha en tiempo real. Si otra persona cambia un dato, se ve al momento sin recargar.
- `db.doc('coleccion/id').set(objeto)`: guarda o actualiza.
- `db.doc('coleccion/id').delete()`: borra.

**Formato de cada documento en Firestore**: cada registro se guarda como texto JSON en un único campo:

```
{ j: "<el registro completo en JSON>", mod: "<fecha de la última modificación>" }
```

Se hace así porque Firestore no admite algunos tipos de datos que usa la aplicación (por ejemplo, listas dentro de listas en los datos de GPS y de la federación). Guardándolo como texto se conserva exactamente igual que en la versión original.

Límite a tener en cuenta: **cada documento puede ocupar como máximo 1 MB**. Hoy el más grande (datos de la liga y plantillas rivales) está muy por debajo, pero conviene vigilarlo si se añaden muchas temporadas en un mismo documento.

### 4.4 Archivos (servicio `assets`)
Los PDF y fotos se guardan **dentro de Firestore** (no en Firebase Storage, que en proyectos nuevos exige el plan de pago):

- `blobs/{id}` → datos del archivo: `{ n: número de trozos, nombre, tipo, size }`
- `blobs/{id}/c/0`, `blobs/{id}/c/1`, … → el contenido en base64, en trozos de 700.000 caracteres

Límite: 8 MB por archivo (las fotos se comprimen a JPEG antes de subirse).

La aplicación pide los archivos con rutas del tipo `/_blob/{id}`. El adaptador intercepta esas rutas (tanto en `fetch` como en imágenes y enlaces), reconstruye el archivo desde Firestore y lo muestra.

### 4.5 Google Sheets (servicio `mcp`)
- La sincronización de wellness, RPE, minutos, cargas y tests lee la hoja de respuestas mediante la **API de Google Sheets**, con el permiso que la persona dio al iniciar sesión.
- La persona que sincroniza tiene que tener acceso a esa hoja en Google Drive.
- Ese permiso de Google **dura una hora**. Cuando caduca, aparece el botón **Renovar acceso a Google Sheets** (abajo a la derecha); al pulsarlo se vuelve a conceder y ya se puede sincronizar.
- El Femenino B usa la hoja ya configurada. El Femenino A tiene el botón **Conectar hoja de Google** para pegar el enlace de su hoja cuando exista.
- Este botón solo lo tiene la administradora. Las cuentas de equipo no lo ven: en su lugar aparece «Se actualiza sola cada 30 minutos» (apartado 4.6).

### 4.6 Sincronización automática con GitHub Actions
- **Hojas:** el Femenino B usa la hoja «FSB CONTROL CARGAS»; el **Femenino A** usa su propia hoja, conectada desde Wellness → «Conectar hoja de Google» y compartida como lector con la cuenta de servicio. Las pestañas WELLNES/WELLNESS y RPE se buscan por nombre aproximado y la columna de notas de la RPE por su título; el resto de columnas se leen por posición, así que **no hay que cambiar el orden de las preguntas** de los formularios (las nuevas, al final). Para revisar los títulos de las columnas: Actions → «Sincronizar Google Forms» → Run workflow con «diag» = 1.
Para que los datos de los formularios se actualicen sin que nadie tenga que pulsar «Sincronizar ahora»:

- **Qué hace:** cada 15 minutos (minutos 7, 22, 37 y 52), de 7:00 a 1:00 (hora de Madrid en invierno; una hora más tarde en verano), y una vez de madrugada, GitHub ejecuta `sync/sync-forms.mjs`. El programa lee la hoja de Google (pestañas WELLNES, RPE, MINUTOS FSB, CARGAS FSB y TESTS) y escribe en Firestore exactamente lo mismo que el botón de la web: `fw`, `fr`, `fx` y `cfg/main.lastSync`. Solo escribe los días que han cambiado.
- **Equipos:** sincroniza el Femenino B siempre y el Femenino A en cuanto tenga su hoja conectada (botón «Conectar hoja de Google»), en las colecciones `a_…`.
- **Credenciales:** usa la cuenta de servicio de Firebase (`firebase-adminsdk-…@femeninocdcs-4e603.iam.gserviceaccount.com`). Su clave JSON está guardada **solo** como secreto de GitHub con el nombre `FIREBASE_SA` (repositorio → Settings → Secrets and variables → Actions). No está en el código ni en ningún archivo del repositorio.
- **Acceso a la hoja:** la hoja de Google Forms está compartida con el correo de esa cuenta de servicio **como lector**. Si se deja de compartir, la sincronización falla.
- **Datos:** los datos de las jugadoras nunca pasan por el repositorio; el programa los lee de Google y los escribe directamente en Firestore. La cuenta de servicio no depende de las reglas de Firestore.
- **Errores pasajeros:** si Google no responde (errores 429 o 5xx), se reintenta hasta 4 veces; si sigue sin responder, la ejecución sale en verde con un aviso y la siguiente lo recoge. Solo se marca en rojo un error de verdad (por ejemplo, la hoja ha dejado de estar compartida).
- **Ver si funciona:** repositorio → pestaña **Actions** → «Sincronizar Google Forms». Cada ejecución sale con ✓ verde o ✗ roja; dentro se ve cuántos días se han actualizado o el error. Con **Run workflow** se lanza a mano.
- **Avisos:** GitHub retrasa e incluso se salta tareas programadas cuando tiene mucha carga (con la programación anterior, cada 30 minutos, en la práctica salía una vez por hora). Por eso se programa cada 15 minutos: en la práctica se actualiza cada 15-30 minutos. En repositorios públicos, **GitHub pausa las tareas programadas si el repositorio pasa 60 días sin cambios**; si pasa, se reactiva en Actions → «Sincronizar Google Forms» → **Enable workflow**.
- **Clave actual:** generada el 23/12/2026 a las 18:00 (la primera se borró ese mismo día como precaución). Debe existir **una sola** clave activa para esta cuenta de servicio.
- **Si hay que cambiar la clave** (por ejemplo, si se sospecha que se ha filtrado): Firebase → Configuración del proyecto → Cuentas de servicio → generar una clave nueva, sustituir el secreto `FIREBASE_SA` en GitHub y borrar la clave antigua en Google Cloud → IAM → Cuentas de servicio → Claves.

---

## 4 ter. Cantera · informes condicionales (`cantera.html`)

Apartado independiente del Femenino A y del Femenino B (que no cambian). Los entrenadores de la cantera rellenan el informe condicional de cada jugadora y se envía automáticamente en PDF **solo a la familia** (tutor 1 y tutor 2 de la ficha).

### Equipos y cuentas
| Equipo | Usuario | Correo interno en Firebase |
|---|---|---|
| Femenino C | `femeninoc` | `femeninoc@femeninocdcs-4e603.firebaseapp.com` |
| Juvenil A | `juvenila` | `juvenila@femeninocdcs-4e603.firebaseapp.com` |
| Cadete A | `cadetea` | `cadetea@femeninocdcs-4e603.firebaseapp.com` |
| Cadete B | `cadeteb` | `cadeteb@femeninocdcs-4e603.firebaseapp.com` |
| Infantil A | `infantila` | `infantila@femeninocdcs-4e603.firebaseapp.com` |
| Infantil B | `infantilb` | `infantilb@femeninocdcs-4e603.firebaseapp.com` |
| Alevín A | `alevina` | `alevina@femeninocdcs-4e603.firebaseapp.com` |
| Alevín B | `alevinb` | `alevinb@femeninocdcs-4e603.firebaseapp.com` |
| Benjamín | `benjamin` | `benjamin@femeninocdcs-4e603.firebaseapp.com` |

- Al escribir el usuario se aceptan también guiones, espacios y tildes (`Juvenil A`, `juvenil-a`, `Alevín B`…).
- Las contraseñas las crea y cambia **solo la administradora** en Firebase → Authentication → Usuarios. No están en el repositorio.
- Una cuenta de cantera que entra por la dirección principal se redirige a `cantera.html`. Una cuenta del Femenino A o B que abre `cantera.html` vuelve a la web principal.
- La administradora (cuenta de Google) ve los nueve equipos, el **Resumen** y la **Plantilla del informe**. Desde la web principal tiene el botón **«Cantera · informes»** y, desde la cantera, **«Femenino A / B»**.
- En **Control de acceso** hay interruptores para cerrar toda la cantera (`cerradoCantera`) o cada equipo (`cerrado_juvenila`, `cerrado_cadetea`…).

### Qué ve cada entrenador
1. **Informes**: elige periodo (primer trimestre, segundo trimestre o informe final) y temporada, y ve la lista de sus jugadoras con el estado del informe (Sin empezar, Borrador, Enviándose, Enviado, Error). El informe es **el mismo para todas las categorías**, con **una pregunta y un desplegable** por aspecto, para rellenarlo en **unos 5 minutos por jugadora** (39 preguntas):
   - Datos de la jugadora (salen solos de la ficha) y entrenador/a (se recuerda para las siguientes jugadoras).
   - **En el campo:**
     - **Interpretación del juego** (entrenamientos y partidos): si es proactiva o reactiva, valentía, calidad en las situaciones de juego, si propone situaciones de juego nuevas, toma de decisiones, lectura del juego y anticipación, comprensión de las consignas y si rinde más en partidos o en entrenamientos.
     - **Aspectos técnicos:** control, pase, conducción, 1x1 (regate), finalización y uso de la pierna no dominante.
     - Capacidades condicionales en el campo (resistencia, velocidad, agilidad, fuerza, potencia y salto, flexibilidad, coordinación, equilibrio).
     - Calidad del movimiento (carrera, saltos y aterrizajes, frenado).
     - Hábitos en el campo (material, hidratación, venir preparada, orden, calentamiento y vuelta a la calma).
     - Actitud (esfuerzo, concentración, compañerismo).
   - **En el gimnasio · Cubofit:** comportamiento y respeto de las normas, actitud y esfuerzo, técnica en los ejercicios, fuerza, recogida y cuidado del material, movilidad.
   - Valoración global **sin nota**: un gráfico de **anillos de progreso** que se dibuja solo con la media de cada apartado (juego, técnica, capacidades, movimiento, hábitos, actitud y Cubofit) (cada anillo es un apartado; la vuelta completa de tres cuartos equivale a 5; el más alto en dorado) (compromiso, capacidades, movimiento, prevención, hábitos y actitud) y un **comentario** opcional.
   - **Comentarios del cuerpo técnico** (texto libre, opcional: cualquier otro aspecto a destacar o tener en cuenta), justo debajo de la valoración global.
   - Recomendaciones generales (texto libre, opcional: cualquier comentario del entrenador).
   - Contador «X de 39 preguntas», guardado automático, **vista previa del PDF** e impresión.
   - **Enviar a la familia**: muestra los correos de destino y avisa si falta alguna pregunta. Se puede cancelar mientras está «Enviándose». Si se modifica un informe ya enviado, se puede volver a enviar.
2. **Jugadoras**: alta, edición y baja de las jugadoras de su equipo (nombre, apellidos, fecha de nacimiento, dorsal, posición, pierna, tutor 1 y 2 con su correo, observaciones internas). Importación desde Excel o CSV con el modelo descargable.

### Diseño del informe (PDF)
Una sola página A4 apaisada, inspirada en el modelo del club pero propia: cabecera negra con línea dorada (escudo, nombre, equipo, edad, posición, entrenador, trimestre y temporada) y debajo los apartados en tarjetas repartidas en tres columnas, cada una con su bloque encima del título (En el campo, En el gimnasio · Cubofit, Valoración final); las de Cubofit con fondo crema y etiqueta negra. Las valoraciones de 1 a 5 salen como barras (la más alta en dorado), los tests como fichas con el resultado anterior y la flecha de mejora o empeora, la valoración global como anillos de progreso y las recomendaciones generales destacadas en negro. Solo aparece lo que se ha respondido; si no cabe, se reduce para que siga en una página. El diseño está en `informe-render.js` y lo usan la vista previa de la web y el envío automático (que genera el PDF con Google Chrome, ya instalado en GitHub Actions), así que la familia recibe exactamente lo que se ve en la vista previa.

### Plantilla del informe (solo administradora)
- Punto de partida: `cantera-plantilla.js`. Lo que manda es lo guardado en Firestore (`cantera_plantilla/main`).
- Desde la web se pueden añadir, quitar, reordenar y renombrar apartados y preguntas, y poner a cada apartado su bloque; cambiar el tipo (desplegable de 1 a 5, lista de opciones, test físico, gráfica de anillos, texto…), las opciones de cada desplegable, la ayuda y en qué categorías sale cada pregunta (por defecto, en todas). También los periodos, los textos de la escala y el asunto y el texto del correo.
- Al enviar, el informe guarda una copia de la plantilla, de la ficha y de los resultados anteriores: el PDF siempre sale igual aunque después se cambie la plantilla.

### Colecciones de Firestore
| Colección | Contenido | Quién accede |
|---|---|---|
| `cantera_plantilla/main` | Plantilla del informe | Administradora (lectura y escritura); cuentas de cantera (solo lectura) |
| `cantera_jugadoras` | Fichas, con el campo `equipo` (`juvenila`, `cadetea`…) | Cada cuenta, solo las de su equipo |
| `cantera_informes` | Un documento por jugadora, temporada y periodo (`<jugadora>_<temporada>_<periodo>`), con `estado` y `valores` y, al enviarlo, `plantilla`, `ficha`, `anteriores` y `envio` | Cada cuenta, solo los de su equipo |

A diferencia del Femenino A y B, estos documentos se guardan con sus campos a la vista (no dentro de `j`), para que las reglas de seguridad puedan comprobar el equipo.

### Envío automático de los correos (GitHub Actions)
- Tarea `.github/workflows/enviar-informes.yml`, programada cada 10 minutos de 7:00 a 23:59 (hora de Madrid en invierno). GitHub retrasa las tareas programadas cuando tiene carga, así que en la práctica se ejecuta cada 20-40 minutos: un informe suele llegar en menos de media hora y, como mucho, en unos 45 minutos. Lo que se envíe por la noche sale a partir de las 7:00. Para enviarlo al momento: GitHub → Actions → «Enviar informes de la cantera» → Run workflow. Programas: `sync/enviar-informes.mjs` y `sync/informe-pdf.mjs`.
- Busca los informes con `estado = pendiente` y comprueba que la jugadora es del mismo equipo. Toma los correos de la familia **de la ficha** (el entrenador no puede escribir otro destino), genera el PDF con el escudo y lo envía desde la cuenta de Gmail del club. Después marca el informe como `enviado` (con destinatarios y fecha) o como `error` (con el motivo, que se ve en la web).
- Secretos de GitHub necesarios: `FIREBASE_SA` (ya existe), `GMAIL_USER` (dirección de la cuenta) y `GMAIL_APP_PASSWORD` (contraseña de aplicación de Google, no la contraseña normal). Mientras falten, los informes se quedan en cola sin dar error.
- Límite de Gmail: unos 500 correos al día, de sobra para la cantera.
- **Prueba:** en GitHub → Actions → «Enviar informes de la cantera» → **Run workflow**. Si no hay informes pendientes, se envía un correo de prueba con un PDF de ejemplo a la propia cuenta del club.

### Protección de datos
Los informes incluyen datos de salud de menores. El club debe tener el consentimiento de las familias para tratar esos datos y enviarlos por correo, y comprobar que los correos de las fichas son los de los tutores legales.


---

## 4 bis. Apartado «Big Data»

Desplegable del menú lateral con análisis sobre todos los datos del equipo seleccionado (funciona igual para el Femenino A y el Femenino B; cada uno ve solo sus datos):

| Sección | Qué muestra |
|---|---|
| Calidad de los datos | Registros, jugadoras cubiertas y antigüedad del último dato de cada fuente; % de respuesta a wellness y RPE y cobertura GPS por jugadora (28 días); nombres del formulario sin asignar y fichas incompletas |
| Carga y bienestar del equipo | Por semana (12 semanas): carga interna media (sRPE), cambio semanal, monotonía y strain de Foster, wellness medio, distancia y HSR medias |
| Correlaciones | Correlación de Pearson intra-jugadora entre carga, GPS, sueño, wellness, RPE y dolor (mínimo 15 pares) |
| Perfil individual | z-scores de wellness, carga y distancia de los últimos 7 días frente a las 5 semanas anteriores de cada jugadora |
| Lesiones y exposición | Incidencia por 1.000 h, días de baja, reparto por zona/tipo/mecanismo/contexto, ACWR y wellness previos a cada lesión |
| Partidos (actas FFCV) | Goles a favor y en contra por tramos de 15', rendimiento local/visitante, por sistema y aportación por jugadora |
| Exportar para BI | Descarga en CSV (Excel, Power BI, Tableau) de jugadoras, wellness, RPE, GPS, lesiones, tests, carga semanal y partidos, con diccionario de campos |

Todo se calcula en el navegador a partir de los datos ya guardados; no añade colecciones nuevas a Firestore.

## 5. Modelo de datos (colecciones)

Las colecciones del **Femenino B** no llevan prefijo. Las del **Femenino A** son las mismas con el prefijo `a_` (por ejemplo `a_jugadoras`, `a_lesiones`). El selector Femenino A / B de la cabecera decide cuáles se leen.

| Colección | Contenido |
|---|---|
| `jugadoras` | Ficha de cada jugadora: nombre, dorsal, posición, fecha de nacimiento, pierna, altura, peso, notas |
| `lesiones` | Lesiones y estado (disponible, limited, lesionada) |
| `readap` | Sesiones de readaptación, con fotos de la hoja de sesión |
| `fw` | Respuestas de wellness sincronizadas del formulario |
| `fr` | Respuestas de RPE sincronizadas del formulario |
| `fx` | Datos complementarios de la hoja (minutos, cargas planificadas, tests) |
| `fuerza` | Sesiones de fuerza: ejercicios con series, repeticiones y kilos, y PDF de la sesión |
| `ext` | Trabajo externo (tecnificación o fuerza fuera del club) con duración y RPE |
| `preventivos` | Programas preventivos individuales, con su PDF |
| `tests` | Tests físicos |
| `gps` | Datos GPS de entrenamientos y partidos |
| `dev` | Plan de desarrollo individual |
| `riv` | Datos de la FFCV: clasificación, calendario, actas, plantillas rivales, estadísticas propias |
| `scout` | Informes de scouting |
| `cfg` | Configuración (por ejemplo, última sincronización, partidos añadidos a mano, hoja del Femenino A) |
| `blobs` | Archivos (PDF y fotos), ver apartado 4.4 |

### Datos importados el 21/12/2026
Se importaron desde la copia de seguridad (`datos/importar-firebase.json`, que **no** está en GitHub):

- **Femenino B**: 28 jugadoras, 1 lesión, 29 sesiones de fuerza, 65 registros de wellness, 90 de RPE, 3 de datos complementarios, 1 de configuración, 20 preventivos, 54 registros GPS y 3 documentos de la federación.
- **Femenino A**: 19 jugadoras y 1 lesión.
- **21 archivos PDF** (20 preventivos y 1 sesión de fuerza).

En total, 314 registros y 21 archivos.

La importación se hace abriendo la web con `?importar` al final de la dirección (https://cdcastellon-femenino.github.io/Femenino-CDCS/?importar), iniciando sesión y eligiendo el archivo. Se puede repetir sin duplicar nada: cada registro conserva su identificador y se sobrescribe.

---

## 6. Seguridad y protección de datos

### 6.1 Quién puede entrar
Las reglas de Firestore solo permiten leer y escribir a cuentas que estén **en la lista de autorizadas** (cuentas de Google con el correo verificado, o usuarios con contraseña creados por la administradora):

```
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    function autorizada() {
      return request.auth != null
        && (request.auth.token.email_verified == true
            || request.auth.token.firebase.sign_in_provider == 'password')
        && request.auth.token.email.lower() in [
          'CORREO_DE_LA_ADMINISTRADORA'
        ];
    }
    match /{document=**} {
      allow read, write: if autorizada();
    }
  }
}
```

Para dar acceso a otra persona: Firebase → Firestore → pestaña **Reglas** → añadir su correo a la lista (entre comillas simples, separado por comas) → **Publicar**. Conviene actualizar también `firestore.rules` en el repositorio.

La seguridad está en el **servidor de Google**: aunque alguien tenga el enlace de la web o vea el código en GitHub, sin una cuenta autorizada no puede leer ni un dato.

### 6.1 bis Acceso con usuario y contraseña
La pantalla de acceso (Firebase Authentication, proveedor «Correo electrónico/contraseña») tiene tres botones: **Femenino A**, **Femenino B** y **Cantera**.
- Femenino A o B: solo se pide la contraseña de ese equipo (la web usa por dentro el usuario `femeninoa` o `femeninob`).
- Cantera: se elige el **equipo** en un desplegable (Femenino C, Juvenil A, Cadete A, Cadete B, Infantil A, Infantil B, Alevín A, Alevín B, Benjamín) y se pone la contraseña de ese equipo. Cada entrenador solo entra en su equipo.
- Al elegir Femenino A o B solo aparece la contraseña. Al elegir Cantera, el desplegable empieza en «(Selecciona equipo)» y es obligatorio. La web recuerda en ese navegador la última zona elegida.
- Debajo, el enlace **«Administración: entrar con Google»** es para la administradora.
- Si alguien abre `cantera.html` sin haber entrado, vuelve a esta pantalla; al cerrar sesión en la cantera también.

- Las cuentas **solo las crea la administradora** en Firebase → Authentication → Usuarios → Agregar usuario. El registro libre está desactivado.
- Un usuario sin «@» (por ejemplo `fisio`) se guarda en Firebase como `fisio@femeninocdcs-4e603.firebaseapp.com`. En la web basta con escribir `fisio`.
- Para que pueda ver datos, ese correo completo tiene que estar también en la lista de las reglas de Firestore.
- Las contraseñas **solo las cambia la administradora**, en Firebase → Authentication → Usuarios (o borrando y volviendo a crear la cuenta). La web no muestra ninguna opción para cambiarlas.
- Firebase bloquea temporalmente los inicios de sesión tras muchos intentos fallidos.
- Los usuarios con contraseña ven todos los datos, pero la **sincronización de Google Forms** la tiene que hacer una cuenta de Google con acceso a la hoja.

### 6.1 ter Cuentas de equipo (Femenino A y Femenino B)
Para no compartir la cuenta de Google de la administradora hay dos cuentas de equipo con usuario y contraseña:

| Usuario (en la web) | Correo en Firebase | Ve |
|---|---|---|
| `femeninoa` (también vale `femenino-a`) | `femeninoa@femeninocdcs-4e603.firebaseapp.com` | Solo el Femenino A (colecciones `a_…`) y sus archivos |
| `femeninob` (también vale `femenino-b`) | `femeninob@femeninocdcs-4e603.firebaseapp.com` | Solo el Femenino B y sus archivos |

- Al entrar con una cuenta de equipo, la web abre directamente su equipo y oculta el selector Femenino A / B.
- Las reglas de Firestore imponen la misma separación en el servidor: aunque alguien manipule la web, la cuenta del A no puede leer datos del B ni al revés.
- Las cuentas de equipo no ven el botón «Exportar copia de seguridad» ni pueden importar datos, y no sincronizan Google Forms (eso lo hace la administradora).
- Las contraseñas **no** se guardan en el repositorio. Si una contraseña circula de más, la administradora la cambia en Firebase → Authentication → Usuarios.

### 6.1 quater Control de acceso (solo administradora)
Con la cuenta de Google de la administradora aparece abajo a la derecha el botón **Control de acceso**:

- Tres interruptores: **cerrar Femenino A**, **cerrar Femenino B** y **cerrar todo**. Se guardan en el documento `control/acceso` y las reglas de Firestore los aplican al momento: quien esté dentro deja de ver datos y quien intente entrar ve «El acceso está cerrado temporalmente».
- **Registro de accesos**: cada vez que entra una cuenta de equipo se guarda en `accesos` la cuenta, la fecha y el tipo de dispositivo. El panel muestra los 40 últimos.
- Las cuentas de equipo solo pueden leer `control/acceso` y añadir su propia entrada en `accesos`; no pueden cambiar los interruptores ni ver el registro.

Medidas de emergencia fuera de la web: en Firebase → Authentication → Usuarios, los tres puntos de una cuenta → **Inhabilitar cuenta** (o **Borrar cuenta**); o cambiar su contraseña.

### 6.2 Qué es público y qué no
- **Público** (repositorio y web): el código, el escudo, la configuración pública de Firebase y el identificador de la hoja de Google.
- **No público**: todos los datos de jugadoras y los PDF (en Firestore, protegidos por las reglas) y la copia de seguridad local (`datos/`, excluida por `.gitignore`).
- La hoja de Google está compartida como **Restringida**, así que conocer su identificador no da acceso a ella.

### 6.3 Pantalla «Google no ha verificado esta aplicación»
Aparece al iniciar sesión porque la app pide permiso de lectura de hojas de cálculo y no ha pasado la verificación de Google. Es esperable en una herramienta interna: se continúa con **Configuración avanzada → Ir a femeninocdcs-4e603.firebaseapp.com**.

---

## 7. Incidencias resueltas durante la puesta en marcha

| Problema | Causa | Solución |
|---|---|---|
| Error 400 `invalid_scope` al iniciar sesión | `index.html` tenía una función propia llamada `open()` que sustituía a la función del navegador que usa Google para abrir la ventana de inicio de sesión | Se renombró a `abrirDlg()` y el adaptador guarda la función original del navegador |
| La pantalla de «Cargando…» no desaparecía aunque los datos sí cargaban | El estilo de la pantalla de acceso anulaba el atributo `hidden` | Se añadió la regla CSS que la oculta de verdad |
| En Safari se quedaba en «Conectando con la base de datos…» | Safari tiene problemas con la conexión en streaming de Firestore | Se fuerza el modo *long polling* (`experimentalForceLongPolling`) |
| Safari seguía usando versiones antiguas | GitHub Pages permite a los navegadores guardar los archivos en caché unos 10 minutos | Se añadió `?v=5` a los scripts para forzar la descarga de la versión nueva |
| Sin conexión, decía «La cuenta no tiene permiso» | Cualquier error al leer `cfg/main` se trataba como falta de permiso | Solo el error `permission-denied` muestra ese mensaje; el resto muestra «No se pudo conectar» y **Reintentar** |
| Si se iniciaba sesión pasados 25 s, un atasco posterior no se avisaba | El aviso de etapa atascada era un único reloj desde que se abría la página | El reloj se reinicia en cada etapa |

---

## 8. Mantenimiento

**Cambiar algo de la web**
1. Editar los archivos del repositorio (desde GitHub o con Claude).
2. Si se cambia `firebase-adapter.js` o `firebase-config.js`, subir el número `?v=` en las dos líneas de `index.html`.
3. Guardar (commit). GitHub Pages publica el cambio en 1 o 2 minutos.

**Ver o corregir datos a mano**: Firebase → Firestore → pestaña **Datos**. Cada documento tiene el campo `j` con el registro en JSON.

**Límites del plan gratuito**: Spark tiene cuotas diarias de lecturas y escrituras y un máximo de almacenamiento; con el volumen actual (un club, pocas personas usando la web) se queda muy lejos. El consumo se puede ver en Firestore → pestaña **Uso**.

---

## 4 quater. Dinámicas (`dinamicas.html`)

Web interna para coordinar qué jugadoras de la cantera entrenan con otros equipos («Dinámica de jugadoras») y con qué entrenadores cuenta cada partido («Entrenadores»). Antes era una página aparte en Claude; desde el 27/12/2026 forma parte de esta web.

- **Entrada**: en la pantalla de inicio, botón «Dinámicas» → equipo → contraseña. Son las mismas cuentas de la cantera (`femeninoc`, `juvenila`, `cadetea`, `cadeteb`, `infantila`, `infantilb`, `alevina`, `alevinb`, `benjamin`). La administradora entra con Google (botón «Dinámicas» de la barra superior) y actúa como Coordinación.
- **Permisos** (los aplica la web): cada equipo crea solicitudes en su nombre, responde las que le piden a él y edita su plantilla y su cuerpo técnico; Coordinación puede hacerlo todo. El Filial y el Femenino A van aparte y no están en Dinámicas.
- **Datos**: colecciones `din_solicitudes`, `din_equipos`, `din_partidos` y `din_staff`, en formato `{j: JSON, mod}`.
- **Control de acceso**: los interruptores «Toda la cantera» y los de cada equipo también cierran Dinámicas.
- **Avisos por correo**: al crear o responder una solicitud, la web deja un aviso en `din_avisos` (equipo destinatario, asunto, texto y enlace). El proceso automático de envío de informes (`sync/enviar-informes.mjs`, cada 10 minutos de 7:00 a 23:00) lo manda a los correos de ese equipo y, en copia, a los de coordinación, guardados en `din_config/avisos`. Se editan en Dinámicas → Equipos (solo la administradora los ve). Las cuentas de la cantera solo pueden crear avisos, no leerlos.

## 8 bis. Cómo se actualizan los datos de la federación

La FFCV no permite consultar sus datos desde otra web, así que la actualización la hace Claude desde el navegador del Mac:

1. Se descargan de la web de la FFCV los resultados de las jornadas 1 a 30, las actas de todos los partidos jugados y la tabla de goleadoras.
2. En la propia web de la plataforma (con la sesión iniciada) se recalculan los tres documentos de la colección `riv`:
   - `riv/liga`: resultados, clasificación (calculada a partir de los resultados), calendario con fecha y campo, y las 10 máximas goleadoras.
   - `riv/plantillas`: jugadoras de cada equipo con partidos, minutos, goles, tarjetas, posición habitual, probabilidad de ser titular e historial jornada a jornada.
   - `riv/propias`: detalle de cada partido del Castellón B (once, banquillo, cambios, goles, tarjetas).
3. Antes de guardar se comprueba que el resultado es idéntico al calculado por separado y que las goleadoras coinciden con la tabla oficial.

**Femenino A (Tercera Federación, Grupo VI)**: se hace igual, con la API pública de la web de competiciones de la FFCV (`api/filtros/jornadas_fetch.php`, `api/partidos/resultados_por_grupo_jornada_data.php`, `api/partidos/ficha_partido_ajax.php` y `api/clasificaciones/clasificaciones_ajax.php`; competición 905431518, grupo 905431519). La clasificación se toma de la oficial (incluye los desempates por enfrentamiento directo) y se guarda en `a_riv/liga`, `a_riv/plantillas` y `a_riv/propias`.

Los datos de la federación son públicos, pero **se guardan solo en Firebase**, igual que el resto: el repositorio no contiene datos.

## 9. Estado: qué está hecho y qué falta

### Hecho
- [x] Repositorio en GitHub con el código, público y sin datos de jugadoras.
- [x] Web publicada con GitHub Pages.
- [x] Proyecto de Firebase creado (plan gratuito, sin Analytics).
- [x] Base de datos Firestore creada en modo producción.
- [x] Inicio de sesión con Google activado y dominio de GitHub Pages autorizado.
- [x] App web registrada y configuración pública en `firebase-config.js`.
- [x] Reglas de seguridad publicadas (acceso solo para la cuenta de Google de la administradora).
- [x] Adaptador que conecta la web con Firestore, archivos y Google Sheets.
- [x] Importación completa de los datos del Femenino A y del Femenino B, incluidos los 21 PDF.
- [x] Comprobado en el navegador: carga de los datos («Datos sincronizados», plantilla del Femenino B) y apertura de los PDF.
- [x] Corregidos los fallos de inicio de sesión, de la pantalla de carga y de la caché.
- [x] **22/12/2026 · Datos de la federación (FFCV) actualizados hasta la jornada 13** (Levante D 1–1 Castellón B): clasificación, goleadoras, calendario de las jornadas 14–30 (18 partidos con fecha o campo nuevos), plantillas y estadísticas de los 16 equipos y estadísticas propias. Comprobado con la tabla oficial de goleadoras de la FFCV (20 de 20 coinciden en goles, penaltis y partidos jugados).
- [x] 22/12/2026 · Carpeta local del portátil (`Documentos/castellon-femenino`) sincronizada con la última versión del repositorio.

### Falta por hacer
- [ ] **Confirmar que la web carga bien en Safari** después de los últimos cambios (en el navegador de la app de Claude ya funciona).
- [ ] **Confirmar la ubicación de Firestore** (Firestore → Configuración): debe ser `europe-west1` o otra región europea, por tratarse de datos de salud.
- [x] Acceso con usuario y contraseña programado en la web.
- [x] Cuentas de equipo `femenino-a` y `femenino-b` programadas en la web y en las reglas (apartado 6.1 ter).
- [ ] **Activar «Correo electrónico/contraseña» en Firebase, desactivar el registro libre, crear las cuentas `femeninoa` y `femeninob` y publicar las reglas nuevas de `firestore.rules`.**
- [x] Panel «Control de acceso» y registro de accesos (apartado 6.1 quater). Requiere publicar las reglas nuevas de `firestore.rules`.
- [ ] **Añadir los correos o usuarios del cuerpo técnico** que vayan a usar la web (reglas de Firestore y `firestore.rules`).
- [x] 23/12/2026 · Sincronización de Google Forms desde la web nueva probada (hubo que activar la API de Google Sheets en el proyecto).
- [x] 23/12/2026 · Sincronización automática cada 30 minutos programada en GitHub Actions (apartado 4.6).
- [x] 23/12/2026 · Sincronización automática activada: secreto `FIREBASE_SA` guardado en GitHub y hoja compartida con la cuenta de servicio. Primera ejecución correcta a las 17:51. Clave cambiada a las 18:04 y sincronización comprobada de nuevo.
- [x] 23/12/2026 · Cantera: informes condicionales con plantilla editable, cuentas por equipo, PDF y envío automático a las familias (apartado 4 ter).
- [x] 26/12/2026 · Cantera en marcha: reglas publicadas, 9 usuarios creados (con Femenino C), cuenta de Gmail del club con verificación en dos pasos y contraseña de aplicación guardadas como secretos; correo de prueba enviado correctamente.
- [ ] **Cantera:** importar en la web las jugadoras de cada equipo (Excel de los 8 equipos en `datos/cantera/` del portátil; el Femenino C lo tiene la administradora), añadir los correos de las familias y pasar a cada entrenador su contraseña.
- [ ] **Cantera · protección de datos:** confirmar con el club el consentimiento de las familias para enviar los informes por correo.
- [ ] **Wellness**: hay un nombre en el formulario, «T. JUEGO», sin asignar a ninguna jugadora (aviso en la sección Wellness).
- [ ] **Decidir qué versión se usa en el día a día.** La versión dentro de Claude y la de GitHub ya **no comparten datos**: lo que se registre en una no aparece en la otra. Recomendado: usar solo la de GitHub.
- [x] Botón **Exportar copia de seguridad** en la web (apartado 4.2 bis).
- [ ] **Copias de seguridad**: el plan gratuito no las hace automáticamente. Falta acordar quién descarga la copia, cada cuánto (recomendado: una vez por semana) y dónde se guarda.
- [ ] **Archivos huérfanos**: al borrar un registro con PDF o fotos, el archivo sigue en `blobs`. No molesta, pero ocupa espacio; si un día se acerca al límite del plan gratuito (1 GB) habrá que limpiarlos.
- [x] **Femenino A**: hoja de Google Forms conectada (wellness y RPE) y GPS de la temporada 2026/27 cargado hasta el 19/12/2026 (20 partidos y 63 entrenamientos).
- [x] **27/12/2026 · Femenino A: datos de la federación (Tercera Federación Femenina, Grupo VI) cargados hasta la jornada 13**: clasificación oficial, calendario de las jornadas 14–26, goleadoras, plantillas y estadísticas de los 14 equipos y estadísticas propias del Castellón A (colección `a_riv`).
- [ ] **Femenino A**: GPS de la J1, J3 y J7 si existen.

**Importar GPS con muchas sesiones en un solo archivo.** El importador de GPS reconoce una columna «Sesión», «Partido» o «Rival»: cada valor distinto se guarda como una sesión aparte. En partidos, un nombre del tipo «J2 · Mislata CF» o «Amistoso · Levante B» se separa en jornada y rival. Al reimportar, las sesiones sin nombre de esas mismas fechas se borran para que no queden duplicadas. Los Excel de la temporada están en `datos/femenino-a/` del portátil (no en GitHub).
- [ ] **Federación (FFCV)**: la actualización de clasificación, actas y rivales sigue siendo manual (la hace Claude con el navegador). Valorar automatizarla.
- [ ] **Protección de datos (RGPD)**: hay datos de salud de jugadoras, algunas menores. Revisar con el club el consentimiento de las familias, quién tiene acceso, cuánto tiempo se guardan los datos y aceptar los términos de tratamiento de datos de Google Cloud / Firebase para el proyecto.
- [ ] **Opcional**: activar la Verificación de aplicaciones (App Check) de Firebase como protección extra frente a abusos, y valorar la verificación de la app en Google para quitar el aviso «Google no ha verificado esta aplicación».
