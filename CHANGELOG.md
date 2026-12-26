# Registro de cambios · Castellón Femenino

Todos los cambios de la plataforma, del más reciente al más antiguo. El detalle técnico está en [DOCUMENTACION.md](DOCUMENTACION.md).

## 26/12/2026

- **Femenino A conectado a su hoja de Google Forms.** La hoja del A llama a la pestaña «WELLNESS» (con dos eses) y en la RPE tiene una columna de peso antes de las notas. La sincronización (automática y botón de la web) ahora busca las pestañas por nombre aproximado y la columna de notas por su título, así que funciona con las dos hojas. Primera sincronización del A: 174 días.
- **Cantera · listas de jugadoras de los 9 equipos completas.** Preparados los Excel que faltaban (Juvenil A, Cadete A y Alevín B); el Femenino C lo tenía la administradora. Los Excel están solo en `datos/cantera/` del portátil, fuera de este repositorio público.
- **Pantalla de entrada siempre en claro:** el recuadro de la contraseña es siempre blanco con los puntos en negro (y el desplegable de equipo igual), aunque el móvil o el ordenador estén en modo oscuro.
- **Corregido (18:15):** desde el cambio de las 15:50 no se podía entrar en Femenino A ni Femenino B. El desplegable de equipo de la cantera, aunque oculto, estaba marcado como obligatorio y el navegador bloqueaba el botón «Entrar» sin avisar. Ahora solo se exige el equipo al entrar en Cantera. Probadas las tres entradas.
- **Cantera · «Informe final»** en lugar de «Tercer trimestre» en todos los equipos (también si la plantilla guardada todavía decía «Tercer trimestre»). En el PDF el título queda «INFORME FINAL».
- **Envío de informes:** la web ya no promete «como máximo 10 minutos». GitHub ejecuta la tarea cada 20-40 minutos aunque esté programada cada 10, así que ahora dice «normalmente en menos de media hora». Programación movida a minutos con menos carga.
- **Pantalla de entrada:** al elegir Femenino A o B ya no aparece el desplegable de equipo (solo la contraseña). Al elegir Cantera, el desplegable empieza en «(Selecciona equipo)» y no deja entrar sin elegir uno.
- **Cantera · listas de jugadoras preparadas** para importar en la web (Infantil A, Infantil B, Cadete B, Benjamín y Alevín A), en el formato de «Importar desde Excel». Por tratarse de datos de menores, los Excel **no se suben a este repositorio público**: están en la carpeta `datos/cantera/` del portátil (excluida con `.gitignore`). Pendientes: Femenino C, Juvenil A, Cadete A y Alevín B.
- **Cantera · nuevo apartado «Comentarios del cuerpo técnico»**, justo debajo de la valoración global: texto libre y opcional para cualquier otro aspecto. Las recomendaciones generales siguen destacadas en negro.
- **14:26 · Envío de informes activado.** Secretos `GMAIL_USER` y `GMAIL_APP_PASSWORD` guardados en GitHub; la cuenta de Gmail del club se conecta bien y se ha enviado un correo de prueba con un PDF de ejemplo a la propia cuenta. Al lanzar a mano «Enviar informes de la cantera» sin informes pendientes, se manda ese correo de prueba.
- **Cuenta de Gmail del club creada** para enviar los informes. El remitente de los correos pasa a ser «CD Castellón Femenino» (sin «Preparación Física»), también en la firma del texto del correo.
- **Cantera · nuevo equipo Femenino C** (usuario `femeninoc`): aparece en la pantalla de entrada, en los botones de la administradora, en el resumen y en el control de acceso. Hay que publicar de nuevo `firestore.rules` y crear el usuario en Firebase.
- **Cantera · corregido:** las cuentas de equipo veían los botones para cambiar a otros equipos (y el título cambiaba, aunque no veían sus datos). Ahora cada entrenador solo ve el nombre de su equipo; los botones de equipo solo aparecen con la cuenta de la administradora.

## 25/12/2026

- **Sincronización más resistente.** A las 23:26 la sincronización falló porque Google Sheets no estaba disponible unos segundos (error 503). Ahora, ante errores pasajeros de Google, se reintenta hasta 4 veces (a los 5, 15, 30 y 60 segundos); si aun así no responde, no se marca como error y se recoge en la siguiente ejecución.
- **Sincronización de Google Forms más frecuente.** GitHub solo la estaba ejecutando una vez por hora (y nada entre la 1:00 y las 8:00) aunque estaba programada cada 30 minutos. Ahora se programa cada 15 minutos en minutos con menos carga, y una vez de madrugada.

## 24/12/2026

- **Nueva pantalla de entrada** con tres botones: Femenino A, Femenino B y Cantera. En A y B solo se pide la contraseña; en Cantera se elige el equipo en un desplegable y se pone su contraseña, así cada entrenador entra solo en su equipo sin tener que recordar un nombre de usuario. La entrada con Google queda como enlace de administración. La cantera ya no tiene pantalla de acceso propia: usa esta.
- **Cantera:** se quita el apartado «Salud y prevención». 39 preguntas.
- **Cantera · nuevo apartado «Aspectos técnicos»** (bloque En el campo): control, pase, conducción, 1x1, finalización y uso de la pierna no dominante. También entra en los anillos de la valoración global. 42 preguntas.
- **Cantera · Cubofit:** «Estabilidad y zona media (core)» se cambia por «Recogida y cuidado del material en Cubofit».
- **Cantera · nuevo apartado «Interpretación del juego»** (en entrenamientos y partidos): proactiva o reactiva, valentía, calidad, si propone situaciones de juego nuevas, toma de decisiones, lectura del juego, consignas y rendimiento en partidos frente a entrenamientos. Se quita «Asistencia y compromiso» (ya lo recoge «Actitud») y Cubofit se reduce a un solo apartado de 6 preguntas. Siguen siendo 36 preguntas.
- **Cantera · «Hábitos en el campo».** Se quitan descanso y alimentación (los entrenadores no los conocen) y se valoran hábitos que se ven en las sesiones: recogida y cuidado del material, hidratación durante las sesiones, venir preparada, orden en el vestuario e instalaciones, y calentamiento y vuelta a la calma. El apartado pasa al bloque «En el campo». 36 preguntas.
- **Cantera · informe en dos partes: campo y gimnasio.** Se quitan los tests físicos y se añaden dos apartados de Cubofit: «Comportamiento y actitud en Cubofit» (5 preguntas) y «Aspectos condicionales en Cubofit» (6 preguntas). Cada apartado tiene su bloque (En el campo, Salud y hábitos, En el gimnasio · Cubofit, Valoración final), que se ve en el formulario y en el PDF; los anillos de la valoración global incluyen Cubofit. 33 preguntas con desplegable. Corregido: si el informe no cabía en una página, la última tarjeta se cortaba en el PDF.
- **Cantera · «Recomendaciones generales»** en lugar de «Recomendación para casa»: ahora es texto libre para que el entrenador escriba cualquier comentario (sigue destacado en negro en el informe). Quedan 22 preguntas con desplegable.
- **Cantera · nueva gráfica de la valoración global:** anillos de progreso concéntricos (uno por apartado, el más alto en dorado) en lugar del radar.
- **Cantera · nuevo diseño del informe**, inspirado en el modelo del club sin copiarlo: una página apaisada con cabecera negra y dorada y los apartados en tarjetas a tres columnas (barras para las valoraciones, fichas para los tests, radar en la valoración global y recomendación para casa destacada). La vista previa y el PDF que recibe la familia salen del mismo diseño (`informe-render.js`, PDF con Chrome). Corregido: si la administradora guardaba la plantilla mientras un entrenador rellenaba un informe, se perdía lo no guardado.
- **Cantera · valoración global sin nota.** Se quita la nota y los desplegables de la valoración global; ahora es una gráfica de barras automática con las valoraciones de las capacidades condicionales y la calidad del movimiento, más un comentario opcional. La recomendación para casa pasa a su propio apartado y el entrenador/a a los datos de la jugadora. Nuevo tipo de campo «Gráfica de las valoraciones» en el editor de la plantilla. Quedan 23 preguntas. Corregido: al vaciar una respuesta ya guardada, ahora se borra de verdad.
- **Cantera · informe corto con desplegables.** Se descarta el formato de una página en negro y dorado y se vuelve al diseño de apartados en página blanca, pero en versión corta: 27 preguntas, cada una con su desplegable (valoración de 1 a 5, nota, listas de opciones), más 4 tests físicos opcionales y un comentario opcional. El mismo informe para todas las categorías y para rellenar en menos de 5 minutos por jugadora. Contador de preguntas respondidas y aviso antes de enviar si falta alguna.

## 23/12/2026

- **Cantera · nuevo formato del informe**, igual que el modelo del club: una página apaisada en negro y dorado con competencias (capacidades y aspecto condicional), zonas de actuación en el campo, actitudinales, las seis estructuras e intenciones con su frase y gráfico de radar. El mismo informe para todas las categorías y rápido de rellenar (25 respuestas: botones del 1 al 5, desplegables de frases, zonas del campo y observaciones opcionales; menos de 5 minutos por jugadora). La vista previa y el PDF que recibe la familia salen del mismo dibujo (`informe-render.js`). Sustituye al formato largo anterior.
- **Cantera · informes condicionales** (`cantera.html`). Apartado nuevo, separado del Femenino A y B, para Juvenil A, Cadete A, Cadete B, Infantil A, Infantil B, Alevín A, Alevín B y Benjamín: una cuenta por equipo; fichas de jugadoras con los correos de la familia (alta a mano o desde Excel); informe con 11 apartados y más de 120 campos adaptados a cada categoría (tests físicos con comparación con el anterior, capacidades, calidad del movimiento, salud y prevención, hábitos, actitud, valoración global y plan de trabajo); vista previa e impresión; envío automático del PDF con el escudo solo a la familia cada 10 minutos (GitHub Actions + Gmail del club). La administradora tiene además el resumen de toda la cantera y el editor de la plantilla (apartados, campos, periodos, escala y texto del correo). Control de acceso ampliado a la cantera. Pendiente de puesta en marcha (DOCUMENTACION.md, apartado 4 ter).
- **18:04 · Clave de la cuenta de servicio cambiada.** Se generó una clave nueva, se guardó en el secreto `FIREBASE_SA` de GitHub y se borró la anterior en Google Cloud. Sincronización comprobada de nuevo con la clave nueva (18:01 y 18:04, correctas).
- **17:51 · Sincronización automática activada** y probada: primera ejecución correcta en GitHub Actions.
- **Sincronización automática de Google Forms.** Tarea programada de GitHub Actions que cada 30 minutos lee la hoja de respuestas y actualiza wellness, RPE, minutos, cargas y tests en Firebase, sin que nadie tenga que pulsar nada. Las cuentas de equipo ya no ven el botón «Sincronizar ahora», sino «Se actualiza sola cada 30 minutos». Detalle en DOCUMENTACION.md, apartado 4.6.
- **API de Google Sheets activada** en el proyecto de Firebase: la sincronización desde la web vuelve a funcionar.

## 22/12/2026

- **15:33 · Repositorio traspasado a la organización `cdcastellon-femenino`.** La web pasa a https://cdcastellon-femenino.github.io/Femenino-CDCS/ (la dirección anterior deja de funcionar). Dominio nuevo autorizado en Firebase.
- **15:08 · Contraseñas solo para la administradora.** Las cuentas de equipo ya no tienen el botón «Cambiar contraseña»; las contraseñas se cambian solo en Firebase → Authentication → Usuarios.
- **14:49 · Panel «Control de acceso».** Botón solo para la cuenta de Google de la administradora con tres interruptores (cerrar Femenino A, cerrar Femenino B, cerrar todo) que se aplican al momento, y registro de los últimos 40 accesos de las cuentas de equipo (cuenta, fecha y dispositivo). Reglas de Firestore actualizadas y publicadas (15:04).
- **14:40 · Icono con el escudo.** La pestaña, los favoritos, la pestaña fijada, el Dock del Mac y la pantalla de inicio del móvil muestran el escudo del CD Castellón.
- **14:35 · Apartado «Big Data».** Siete secciones para el Femenino A y el B: calidad de los datos, carga y bienestar del equipo (sRPE, monotonía, strain), correlaciones intra-jugadora, perfil individual con z-scores, lesiones y exposición (incidencia por 1.000 h), partidos según actas FFCV (goles por tramos, local/visitante, sistemas, aportación por jugadora) y exportación a CSV para Excel/Power BI.
- **13:52 · Cuentas de equipo definitivas.** Usuarios `femeninoa` y `femeninob` (también se acepta `femenino-a` / `femenino-b`).
- **13:21 · Cuentas de equipo.** Cada cuenta ve solo su equipo; el selector A/B se oculta y las reglas de Firestore imponen la separación en el servidor. Sin exportar, importar ni sincronizar Google Forms.
- **13:16 · Datos de la federación hasta la jornada 13** (Levante D 1–1 Castellón B): clasificación, goleadoras, calendario J14–J30, plantillas y estadísticas de los 16 equipos y estadísticas propias, comprobados con la tabla oficial de goleadoras (20/20).
- Carpeta local `Documentos/castellon-femenino` sincronizada con el repositorio tras cada cambio.

## 21/12/2026

- **19:04 · Copia de seguridad.** Botón «Exportar copia de seguridad» y mensajes de error más claros al entrar (aportación de otra colaboradora del repositorio).
- **18:46 · Acceso con usuario y contraseña** además de «Entrar con Google».
- **18:34 · Documentación técnica** de la base de datos y su integración con la web.
- **17:40–18:26 · Correcciones de puesta en marcha:** conflicto con la ventana de inicio de sesión de Google, pantalla de carga que no se ocultaba, conexión compatible con Safari y forzado de la versión nueva de los scripts.
- **16:42–17:18 · Conexión con Firebase.** Base de datos Firestore, inicio de sesión con Google, archivos (PDF y fotos) dentro de Firestore y lectura de Google Sheets. Importación de los datos del Femenino A y B y de 21 PDF.
- **16:06 · Primera versión en GitHub** de la plataforma Castellón Femenino (Femenino A y B), publicada con GitHub Pages.
