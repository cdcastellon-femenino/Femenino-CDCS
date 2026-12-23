/* Cantera Femenina · plantilla recomendada del informe condicional.
 * Es la plantilla de partida: la administradora la puede cambiar entera desde la web
 * (apartado «Plantilla del informe»), y lo que se guarda en Firebase es lo que manda.
 *
 * Tipos de campo:
 *   auto     dato de la ficha de la jugadora (fuente: nombre, fechaNac, edad, equipo, dorsal, posicion, pierna)
 *   texto    una línea · parrafo  varias líneas · numero  número con unidad · fecha
 *   escala5  valoración de 1 a 5 · nota10  nota de 0 a 10 · opciones  lista de opciones · sino  sí/no con detalle
 *   test     resultado de un test físico, con unidad y sentido («mayor» o «menor» es mejor);
 *            muestra el resultado anterior de la jugadora y la variación
 * cats: categorías en las que aparece el campo (vacío = todas)
 */
window.CANTERA_PLANTILLA = (function () {
  var C = { juv: 'Juvenil', cad: 'Cadete', inf: 'Infantil', ale: 'Alevín', ben: 'Benjamín' };
  var MAY = [C.juv, C.cad], MED = [C.juv, C.cad, C.inf], PEQ = [C.inf, C.ale, C.ben], PEQ2 = [C.ale, C.ben];
  function f(id, l, t, x) { var o = { id: id, l: l, t: t }; for (var k in x || {}) o[k] = x[k]; return o; }
  function e5(id, l, a) { return f(id, l, 'escala5', a ? { a: a } : null); }
  return {
    version: 1,
    escala: ['En desarrollo inicial', 'En desarrollo', 'Adecuado', 'Bueno', 'Excelente'],
    periodos: ['Evaluación inicial (septiembre-octubre)', '1ª evaluación (diciembre)', '2ª evaluación (marzo-abril)', 'Evaluación final (junio)', 'Informe extraordinario'],
    correo: {
      asunto: 'Informe condicional de {jugadora} · {periodo} · CD Castellón Femenino',
      cuerpo: 'Hola, familia de {nombre}:\n\nOs adjuntamos el informe condicional de {jugadora} ({equipo}) correspondiente a «{periodo}» de la temporada {temporada}.\n\nEn él encontraréis los resultados de los tests físicos, la valoración de sus capacidades, sus hábitos de salud y recuperación y los objetivos y el plan de trabajo para el próximo periodo.\n\nPara cualquier duda, podéis hablar con su entrenador o entrenadora.\n\nUn saludo,\nÁrea de Preparación Física · CD Castellón Femenino'
    },
    secciones: [
      { id: 'ficha', t: 'Datos de la jugadora', d: 'Los datos de la ficha se rellenan solos.', f: [
        f('nombre', 'Nombre y apellidos', 'auto', { src: 'nombre' }),
        f('fnac', 'Fecha de nacimiento', 'auto', { src: 'fechaNac' }),
        f('edad', 'Edad', 'auto', { src: 'edad' }),
        f('equipo', 'Equipo', 'auto', { src: 'equipo' }),
        f('dorsal', 'Dorsal', 'auto', { src: 'dorsal' }),
        f('pos', 'Posición', 'auto', { src: 'posicion' }),
        f('pierna', 'Pierna dominante', 'auto', { src: 'pierna' }),
        f('altura', 'Altura', 'test', { u: 'cm', s: 'neutro' }),
        f('peso', 'Peso', 'test', { u: 'kg', s: 'neutro' }),
        f('envergadura', 'Envergadura', 'numero', { u: 'cm', cats: MED }),
        f('talla_sent', 'Talla sentada', 'numero', { u: 'cm', cats: MED, a: 'Sirve para estimar el momento del estirón.' }),
        f('madurez', 'Momento de crecimiento', 'opciones', { o: ['Antes del estirón', 'En pleno estirón', 'Después del estirón', 'Sin valorar'], a: 'Estimación del momento madurativo (pico de crecimiento). En pleno estirón conviene vigilar las cargas y los dolores de crecimiento.' }),
        f('crec_obs', 'Observaciones sobre el crecimiento', 'parrafo', { a: 'Dolores de crecimiento, cambios rápidos de altura, torpeza temporal, etc.' })
      ] },
      { id: 'asis', t: 'Asistencia y participación', f: [
        f('asis_pct', 'Asistencia a los entrenamientos', 'numero', { u: '%' }),
        f('asis_ses', 'Sesiones realizadas en el periodo', 'numero', { u: 'sesiones' }),
        f('asis_conv', 'Partidos convocada', 'numero', { u: 'partidos' }),
        f('asis_jug', 'Partidos jugados', 'numero', { u: 'partidos' }),
        f('asis_min', 'Minutos jugados', 'numero', { u: 'min' }),
        f('asis_fj', 'Faltas sin justificar', 'numero', { u: 'sesiones' }),
        e5('puntual', 'Puntualidad'),
        e5('actitud_ent', 'Actitud en los entrenamientos'),
        e5('compromiso_fis', 'Compromiso con el trabajo físico'),
        f('asis_com', 'Comentario sobre la asistencia', 'parrafo')
      ] },
      { id: 'tests', t: 'Tests físicos', d: 'Solo se incluyen en el informe los tests realizados. Se compara con el último resultado de la jugadora.', f: [
        f('t_v10', 'Velocidad 10 m', 'test', { u: 's', s: 'menor', a: 'Aceleración.' }),
        f('t_v20', 'Velocidad 20 m', 'test', { u: 's', s: 'menor', cats: [C.inf, C.ale, C.ben] }),
        f('t_v30', 'Velocidad 30 m', 'test', { u: 's', s: 'menor', cats: MED, a: 'Velocidad máxima.' }),
        f('t_v30b', 'Velocidad 30 m con balón', 'test', { u: 's', s: 'menor', cats: MED }),
        f('t_505', 'Agilidad 5-0-5 (mejor de los dos lados)', 'test', { u: 's', s: 'menor', a: 'Cambio de dirección de 180º.' }),
        f('t_505asim', 'Diferencia 5-0-5 entre lados', 'test', { u: 's', s: 'menor', cats: MED }),
        f('t_illinois', 'Agilidad Illinois', 'test', { u: 's', s: 'menor', cats: PEQ }),
        f('t_slalom', 'Slalom con balón', 'test', { u: 's', s: 'menor', cats: PEQ2 }),
        f('t_cmj', 'Salto vertical (CMJ)', 'test', { u: 'cm', s: 'mayor', a: 'Fuerza explosiva del tren inferior.' }),
        f('t_abk', 'Salto Abalakov (con brazos)', 'test', { u: 'cm', s: 'mayor', cats: MAY }),
        f('t_sj', 'Squat Jump (SJ)', 'test', { u: 'cm', s: 'mayor', cats: MAY }),
        f('t_sh', 'Salto horizontal a pies juntos', 'test', { u: 'cm', s: 'mayor' }),
        f('t_suD', 'Salto horizontal a una pierna · derecha', 'test', { u: 'cm', s: 'mayor', cats: MED }),
        f('t_suI', 'Salto horizontal a una pierna · izquierda', 'test', { u: 'cm', s: 'mayor', cats: MED }),
        f('t_med', 'Lanzamiento de balón medicinal', 'test', { u: 'm', s: 'mayor', cats: MED, a: 'Fuerza explosiva del tren superior y del tronco.' }),
        f('t_navette', 'Course Navette (resistencia)', 'test', { u: 'períodos', s: 'mayor', cats: PEQ }),
        f('t_yoyo', 'Yo-Yo Intermittent Recovery 1', 'test', { u: 'm', s: 'mayor', cats: MAY }),
        f('t_3015', '30-15 Intermittent Fitness Test (VIFT)', 'test', { u: 'km/h', s: 'mayor', cats: MAY }),
        f('t_rsa', 'Repetición de sprints (RSA · media)', 'test', { u: 's', s: 'menor', cats: MAY }),
        f('t_rsadec', 'Pérdida de velocidad en el RSA', 'test', { u: '%', s: 'menor', cats: MAY }),
        f('t_sitreach', 'Flexibilidad (sit and reach)', 'test', { u: 'cm', s: 'mayor' }),
        f('t_tobillo', 'Movilidad de tobillo (lunge test · media)', 'test', { u: 'cm', s: 'mayor', cats: MED }),
        f('t_plancha', 'Plancha frontal', 'test', { u: 's', s: 'mayor' }),
        f('t_planchaL', 'Plancha lateral (media de los dos lados)', 'test', { u: 's', s: 'mayor' }),
        f('t_flex', 'Flexiones de brazos', 'test', { u: 'repeticiones', s: 'mayor' }),
        f('t_abd', 'Abdominales en 30 s', 'test', { u: 'repeticiones', s: 'mayor', cats: PEQ }),
        f('t_sent', 'Sentadilla isométrica en pared', 'test', { u: 's', s: 'mayor', cats: MED }),
        f('t_nordic', 'Nórdico (ángulo de rotura)', 'test', { u: 'º', s: 'menor', cats: MAY, a: 'Fuerza excéntrica de isquiotibiales: cuanto menor el ángulo, más fuerza.' }),
        f('t_ybal', 'Equilibrio Y-Balance (índice compuesto)', 'test', { u: '%', s: 'mayor', cats: MED }),
        f('t_flamenco', 'Equilibrio flamenco (caídas en 1 minuto)', 'test', { u: 'caídas', s: 'menor', cats: PEQ2 }),
        f('t_asim', 'Asimetrías detectadas', 'parrafo', { a: 'Diferencias importantes entre pierna derecha e izquierda (más del 10-15 %).' }),
        f('t_com', 'Comentario sobre los tests', 'parrafo')
      ] },
      { id: 'cap', t: 'Valoración de las capacidades condicionales', d: 'Escala de 1 a 5.', f: [
        e5('c_aer', 'Resistencia aeróbica', 'Mantener un esfuerzo continuo durante el partido.'),
        e5('c_rsa', 'Capacidad de repetir esfuerzos intensos'),
        e5('c_reac', 'Velocidad de reacción'),
        e5('c_acel', 'Aceleración'),
        e5('c_vmax', 'Velocidad máxima'),
        e5('c_agil', 'Agilidad y cambios de dirección'),
        e5('c_ftren', 'Fuerza del tren inferior'),
        e5('c_fsup', 'Fuerza del tren superior'),
        e5('c_core', 'Fuerza del core (zona media)'),
        e5('c_pot', 'Potencia y salto'),
        e5('c_flex', 'Flexibilidad y movilidad'),
        e5('c_coord', 'Coordinación'),
        e5('c_eq', 'Equilibrio y estabilidad'),
        e5('c_duelo', 'Fuerza en el duelo y el contacto', null),
        f('c_com', 'Comentario sobre las capacidades', 'parrafo')
      ] },
      { id: 'mov', t: 'Calidad del movimiento', d: 'Cómo se mueve: base para rendir y para prevenir lesiones.', f: [
        e5('m_carrera', 'Técnica de carrera'),
        e5('m_salto', 'Técnica de salto y aterrizaje'),
        e5('m_frenado', 'Frenado y desaceleración'),
        e5('m_rodilla', 'Control de la rodilla en apoyos y aterrizajes', 'Que la rodilla no se vaya hacia dentro (valgo).'),
        e5('m_sentadilla', 'Técnica de sentadilla'),
        e5('m_bisagra', 'Técnica de bisagra de cadera (peso muerto)', null),
        e5('m_zancada', 'Técnica de zancada'),
        e5('m_postura', 'Postura'),
        f('m_com', 'Comentario sobre la calidad del movimiento', 'parrafo')
      ] },
      { id: 'salud', t: 'Salud, lesiones y prevención', f: [
        f('s_estado', 'Estado actual', 'opciones', { o: ['Disponible sin limitaciones', 'Disponible con precauciones', 'En readaptación', 'De baja'] }),
        f('s_lesion', '¿Ha tenido alguna lesión en este periodo?', 'sino', { a: 'Si la respuesta es sí, describe la lesión.' }),
        f('s_zona', 'Zona afectada', 'texto'),
        f('s_dias', 'Días sin entrenar por lesión o molestias', 'numero', { u: 'días' }),
        f('s_molestias', 'Molestias recurrentes o aspectos a vigilar', 'parrafo'),
        e5('s_prev', 'Cumplimiento del programa de prevención'),
        e5('s_calent', 'Calidad del calentamiento'),
        f('s_recom', 'Recomendaciones de prevención', 'parrafo'),
        f('s_deriv', '¿Se recomienda valoración por fisioterapia o un médico?', 'sino')
      ] },
      { id: 'hab', t: 'Hábitos y recuperación', f: [
        e5('h_sueno', 'Descanso y sueño'),
        e5('h_alim', 'Alimentación'),
        e5('h_hidr', 'Hidratación'),
        e5('h_desay', 'Desayuno y comida antes de entrenar'),
        e5('h_vuelta', 'Vuelta a la calma y estiramientos'),
        e5('h_org', 'Organización entre estudios y deporte'),
        e5('h_pantallas', 'Uso de pantallas antes de dormir'),
        f('h_otras', 'Otras actividades deportivas que practica', 'texto'),
        f('h_recom', 'Recomendaciones de hábitos', 'parrafo')
      ] },
      { id: 'psi', t: 'Actitud y aspectos psicológicos', f: [
        e5('p_motiv', 'Motivación'),
        e5('p_esfuerzo', 'Esfuerzo e intensidad'),
        e5('p_fatiga', 'Tolerancia a la fatiga'),
        e5('p_conc', 'Concentración'),
        e5('p_auton', 'Autonomía en el trabajo'),
        e5('p_correc', 'Respuesta a las correcciones'),
        e5('p_compa', 'Compañerismo'),
        e5('p_frustr', 'Gestión de la frustración'),
        e5('p_conf', 'Confianza'),
        e5('p_liderazgo', 'Liderazgo'),
        f('p_com', 'Comentario', 'parrafo')
      ] },
      { id: 'global', t: 'Valoración global', f: [
        f('g_nota', 'Nota global de la condición física', 'nota10'),
        f('g_evol', 'Evolución respecto al periodo anterior', 'opciones', { o: ['Gran mejora', 'Mejora', 'Se mantiene', 'Ligero retroceso', 'Retroceso', 'Primer informe'] }),
        f('g_fuertes', 'Puntos fuertes', 'parrafo'),
        f('g_mejorar', 'Aspectos a mejorar', 'parrafo'),
        f('g_rol', 'Aportación física al juego del equipo', 'parrafo', { cats: MED })
      ] },
      { id: 'plan', t: 'Objetivos y plan de trabajo', f: [
        f('o_obj', 'Objetivos para el próximo periodo', 'parrafo'),
        f('o_casa', 'Plan de trabajo en casa', 'parrafo', { a: 'Ejercicios, series, repeticiones y descansos.' }),
        f('o_frec', 'Frecuencia recomendada', 'opciones', { o: ['1 día por semana', '2 días por semana', '3 días por semana', 'Todos los días (10-15 minutos)'] }),
        f('o_dur', 'Duración aproximada de cada sesión', 'texto'),
        f('o_material', 'Material necesario', 'texto'),
        f('o_familia', 'Recomendaciones para la familia', 'parrafo'),
        f('o_prox', 'Fecha de la próxima evaluación', 'fecha')
      ] },
      { id: 'fin', t: 'Observaciones finales', f: [
        f('fin_msg', 'Mensaje para la familia', 'parrafo'),
        f('fin_entr', 'Entrenador o entrenadora', 'texto'),
        f('fin_pf', 'Preparador o preparadora física', 'texto')
      ] }
    ]
  };
})();
