/* Cantera Femenina · plantilla recomendada del informe condicional.
 * Versión corta: el mismo informe para todas las categorías, con un desplegable por pregunta,
 * para rellenarlo en menos de 5 minutos por jugadora.
 * La administradora la puede cambiar entera desde la web (apartado «Plantilla del informe»),
 * y lo que se guarda en Firebase es lo que manda.
 *
 * Tipos de campo:
 *   auto     dato de la ficha de la jugadora (fuente: nombre, fechaNac, edad, equipo, dorsal, posicion, pierna)
 *   escala5  desplegable de 1 a 5 · nota10  desplegable de nota de 0 a 10 · opciones  desplegable con opciones
 *   test     resultado de un test físico (número), con unidad y sentido («mayor» o «menor» es mejor);
 *            muestra el resultado anterior de la jugadora y la variación
 *   texto, parrafo, numero, fecha, sino: también disponibles
 * cats: categorías en las que aparece el campo (vacío = todas)
 */
window.CANTERA_PLANTILLA = (function () {
  function f(id, l, t, x) { var o = { id: id, l: l, t: t }; for (var k in x || {}) o[k] = x[k]; return o; }
  function e5(id, l, a) { return f(id, l, 'escala5', a ? { a: a } : null); }
  var ASPECTOS = ['Resistencia', 'Velocidad', 'Agilidad y cambios de dirección', 'Fuerza', 'Potencia y salto', 'Flexibilidad y movilidad', 'Coordinación', 'Equilibrio', 'Técnica de carrera', 'Control del cuerpo en saltos y frenadas', 'Actitud y esfuerzo', 'Descanso y alimentación'];
  return {
    version: 1,
    escala: ['Muy por mejorar', 'Por mejorar', 'Adecuado', 'Bueno', 'Excelente'],
    periodos: ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre'],
    correo: {
      asunto: 'Informe condicional de {jugadora} · {periodo} · CD Castellón Femenino',
      cuerpo: 'Hola, familia de {nombre}:\n\nOs adjuntamos el informe condicional de {jugadora} ({equipo}) del {periodo} de la temporada {temporada}.\n\nEn él encontraréis la valoración de su condición física, su salud y hábitos, su actitud y una recomendación para seguir mejorando.\n\nPara cualquier duda, podéis hablar con su entrenador o entrenadora.\n\nUn saludo,\nÁrea de Preparación Física · CD Castellón Femenino'
    },
    secciones: [
      { id: 'ficha', t: 'Datos de la jugadora', d: 'Se rellenan solos con la ficha.', f: [
        f('nombre', 'Nombre y apellidos', 'auto', { src: 'nombre' }),
        f('equipo', 'Equipo', 'auto', { src: 'equipo' }),
        f('edad', 'Edad', 'auto', { src: 'edad' }),
        f('pos', 'Posición', 'auto', { src: 'posicion' })
      ] },
      { id: 'asis', t: 'Asistencia y compromiso', f: [
        f('asis', 'Asistencia a los entrenamientos', 'opciones', { o: ['Más del 90 %', 'Entre el 75 y el 90 %', 'Entre el 50 y el 75 %', 'Menos del 50 %'] }),
        e5('puntual', 'Puntualidad'),
        e5('actitud_ent', 'Actitud en los entrenamientos')
      ] },
      { id: 'tests', t: 'Tests físicos', d: 'Opcional: solo si se han hecho los tests. Se compara con el resultado anterior.', f: [
        f('t_v20', 'Velocidad 20 m', 'test', { u: 's', s: 'menor' }),
        f('t_505', 'Agilidad 5-0-5', 'test', { u: 's', s: 'menor' }),
        f('t_sh', 'Salto horizontal a pies juntos', 'test', { u: 'cm', s: 'mayor' }),
        f('t_flex', 'Flexibilidad (sit and reach)', 'test', { u: 'cm', s: 'mayor' })
      ] },
      { id: 'cap', t: 'Capacidades condicionales', f: [
        e5('c_res', 'Resistencia', 'Aguantar el esfuerzo durante el entrenamiento y el partido.'),
        e5('c_vel', 'Velocidad', 'Arrancar y correr rápido.'),
        e5('c_agil', 'Agilidad y cambios de dirección'),
        e5('c_fuerza', 'Fuerza'),
        e5('c_pot', 'Potencia y salto'),
        e5('c_flex', 'Flexibilidad y movilidad'),
        e5('c_coord', 'Coordinación'),
        e5('c_eq', 'Equilibrio')
      ] },
      { id: 'mov', t: 'Calidad del movimiento', f: [
        e5('m_carrera', 'Técnica de carrera'),
        e5('m_salto', 'Control del cuerpo al saltar y aterrizar', 'Que la rodilla no se vaya hacia dentro.'),
        e5('m_frenado', 'Frenado y desaceleración')
      ] },
      { id: 'salud', t: 'Salud y prevención', f: [
        f('s_estado', 'Estado actual', 'opciones', { o: ['Disponible sin limitaciones', 'Disponible con precauciones', 'En readaptación', 'De baja'] }),
        f('s_lesion', 'Lesiones en este periodo', 'opciones', { o: ['Ninguna', 'Solo molestias leves', 'Lesión leve (menos de 1 semana)', 'Lesión moderada (de 1 a 4 semanas)', 'Lesión importante (más de 4 semanas)'] }),
        e5('s_prev', 'Trabajo de prevención (calentamiento y ejercicios preventivos)')
      ] },
      { id: 'hab', t: 'Hábitos', f: [
        e5('h_sueno', 'Descanso y sueño'),
        e5('h_alim', 'Alimentación e hidratación')
      ] },
      { id: 'psi', t: 'Actitud', f: [
        e5('p_esfuerzo', 'Motivación y esfuerzo'),
        e5('p_conc', 'Concentración'),
        e5('p_compa', 'Compañerismo')
      ] },
      { id: 'global', t: 'Valoración global', f: [
        f('g_nota', 'Nota global de la condición física', 'nota10'),
        f('g_evol', 'Evolución respecto al periodo anterior', 'opciones', { o: ['Gran mejora', 'Mejora', 'Se mantiene', 'Ligero retroceso', 'Retroceso', 'Primer informe'] }),
        f('g_fuerte', 'Su punto fuerte', 'opciones', { o: ASPECTOS }),
        f('g_mejorar', 'Lo que más debe mejorar', 'opciones', { o: ASPECTOS }),
        f('g_casa', 'Recomendación para casa', 'opciones', { o: ['Seguir con su rutina actual', 'Fuerza y zona media (core), 2 días por semana', 'Flexibilidad y movilidad, 10 minutos al día', 'Coordinación y equilibrio, 2 días por semana', 'Actividad física aeróbica complementaria (correr, bici, natación)', 'Mejorar el descanso y la alimentación', 'Seguir los ejercicios de readaptación pautados'] })
      ] },
      { id: 'fin', t: 'Observaciones', f: [
        f('fin_msg', 'Comentario para la familia (opcional)', 'parrafo'),
        f('fin_entr', 'Entrenador o entrenadora', 'texto')
      ] }
    ]
  };
})();
