/* Cantera Femenina · plantilla recomendada del informe condicional.
 * Versión corta: el mismo informe para todas las categorías, con un desplegable por pregunta,
 * para rellenarlo en menos de 5 minutos por jugadora.
 * La administradora la puede cambiar entera desde la web (apartado «Plantilla del informe»),
 * y lo que se guarda en Firebase es lo que manda.
 *
 * Tipos de campo:
 *   auto     dato de la ficha de la jugadora (fuente: nombre, fechaNac, edad, equipo, dorsal, posicion, pierna)
 *   grafica  gráfica de anillos de progreso que se dibuja sola con la media de las valoraciones de 1 a 5 de cada apartado
 *            (secs: apartados que entran; vacío = todos). eje: nombre corto del apartado en la gráfica
 *   escala5  desplegable de 1 a 5 · nota10  desplegable de nota de 0 a 10 · opciones  desplegable con opciones
 *   test     resultado de un test físico (número), con unidad y sentido («mayor» o «menor» es mejor);
 *            muestra el resultado anterior de la jugadora y la variación
 *   texto, parrafo, numero, fecha, sino: también disponibles
 * grupo: bloque al que pertenece el apartado (En el campo, En el gimnasio · Cubofit…); sale encima del título
 * cats: categorías en las que aparece el campo (vacío = todas)
 */
window.CANTERA_PLANTILLA = (function () {
  function f(id, l, t, x) { var o = { id: id, l: l, t: t }; for (var k in x || {}) o[k] = x[k]; return o; }
  function e5(id, l, a) { return f(id, l, 'escala5', a ? { a: a } : null); }
  return {
    version: 1,
    escala: ['Muy por mejorar', 'Por mejorar', 'Adecuado', 'Bueno', 'Excelente'],
    periodos: ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre'],
    correo: {
      asunto: 'Informe condicional de {jugadora} · {periodo} · CD Castellón Femenino',
      cuerpo: 'Hola, familia de {nombre}:\n\nOs adjuntamos el informe condicional de {jugadora} ({equipo}) del {periodo} de la temporada {temporada}.\n\nEn él encontraréis la valoración de cómo interpreta el juego, su trabajo en el campo y en el gimnasio (Cubofit), su salud, sus hábitos en el campo, su actitud, una gráfica con su perfil y unas recomendaciones para seguir mejorando.\n\nPara cualquier duda, podéis hablar con su entrenador o entrenadora.\n\nUn saludo,\nÁrea de Preparación Física · CD Castellón Femenino'
    },
    secciones: [
      { id: 'ficha', t: 'Datos de la jugadora', d: 'Se rellenan solos con la ficha.', f: [
        f('nombre', 'Nombre y apellidos', 'auto', { src: 'nombre' }),
        f('equipo', 'Equipo', 'auto', { src: 'equipo' }),
        f('edad', 'Edad', 'auto', { src: 'edad' }),
        f('pos', 'Posición', 'auto', { src: 'posicion' }),
        f('fin_entr', 'Entrenador o entrenadora', 'texto')
      ] },
      { id: 'juego', grupo: 'En el campo', t: 'Interpretación del juego', eje: 'Juego', d: 'Cómo interpreta las situaciones de juego en los entrenamientos y en los partidos.', f: [
        f('j_pro', 'Ante el juego es…', 'opciones', { o: ['Muy proactiva: se anticipa y toma la iniciativa', 'Más proactiva que reactiva', 'Equilibrada', 'Más reactiva que proactiva', 'Reactiva: espera a que pasen las cosas'] }),
        e5('j_valentia', 'Valentía', 'Pide el balón, encara y asume riesgos sin miedo a fallar.'),
        e5('j_calidad', 'Calidad en las situaciones de juego'),
        e5('j_crea', 'Propone situaciones de juego nuevas', 'Creatividad: intenta soluciones distintas.'),
        e5('j_decide', 'Toma de decisiones', 'Elige bien cuándo pasar, conducir, regatear o tirar.'),
        e5('j_lectura', 'Lectura del juego y anticipación'),
        e5('j_consignas', 'Comprensión y aplicación de las consignas'),
        f('j_partido', 'En los partidos, respecto a los entrenamientos…', 'opciones', { o: ['Rinde más en los partidos', 'Rinde igual', 'Rinde más en los entrenamientos'] })
      ] },
      { id: 'tec', grupo: 'En el campo', t: 'Aspectos técnicos', eje: 'Técnica', f: [
        e5('t_control', 'Control'),
        e5('t_pase', 'Pase'),
        e5('t_conduccion', 'Conducción'),
        e5('t_1x1', '1x1 (regate)'),
        e5('t_finaliz', 'Finalización'),
        e5('t_noDom', 'Uso de la pierna no dominante')
      ] },
      { id: 'cap', grupo: 'En el campo', t: 'Capacidades condicionales en el campo', eje: 'Capacidades', f: [
        e5('c_res', 'Resistencia', 'Aguantar el esfuerzo durante el entrenamiento y el partido.'),
        e5('c_vel', 'Velocidad', 'Arrancar y correr rápido.'),
        e5('c_agil', 'Agilidad y cambios de dirección'),
        e5('c_fuerza', 'Fuerza'),
        e5('c_pot', 'Potencia y salto'),
        e5('c_flex', 'Flexibilidad y movilidad'),
        e5('c_coord', 'Coordinación'),
        e5('c_eq', 'Equilibrio')
      ] },
      { id: 'mov', grupo: 'En el campo', t: 'Calidad del movimiento', eje: 'Movimiento', f: [
        e5('m_carrera', 'Técnica de carrera'),
        e5('m_salto', 'Control del cuerpo al saltar y aterrizar', 'Que la rodilla no se vaya hacia dentro.'),
        e5('m_frenado', 'Frenado y desaceleración')
      ] },
      { id: 'hab', grupo: 'En el campo', t: 'Hábitos en el campo', eje: 'Hábitos', f: [
        e5('h_material', 'Recogida y cuidado del material'),
        e5('h_hidr', 'Hidratación durante las sesiones', 'Trae su botella y bebe en las pausas.'),
        e5('h_equip', 'Viene preparada (equipación completa, espinilleras, botas)'),
        e5('h_orden', 'Orden en el vestuario y las instalaciones'),
        e5('h_calent', 'Calentamiento y vuelta a la calma')
      ] },
      { id: 'psi', grupo: 'En el campo', t: 'Actitud', eje: 'Actitud', f: [
        e5('p_esfuerzo', 'Motivación y esfuerzo'),
        e5('p_conc', 'Concentración'),
        e5('p_compa', 'Compañerismo')
      ] },
      { id: 'salud', grupo: 'Salud', t: 'Salud y prevención', eje: 'Prevención', f: [
        f('s_estado', 'Estado actual', 'opciones', { o: ['Disponible sin limitaciones', 'Disponible con precauciones', 'En readaptación', 'De baja'] }),
        f('s_lesion', 'Lesiones en este periodo', 'opciones', { o: ['Ninguna', 'Solo molestias leves', 'Lesión leve (menos de 1 semana)', 'Lesión moderada (de 1 a 4 semanas)', 'Lesión importante (más de 4 semanas)'] }),
        e5('s_prev', 'Trabajo de prevención (calentamiento y ejercicios preventivos)')
      ] },
      { id: 'cubofit', grupo: 'En el gimnasio · Cubofit', t: 'Cubofit', eje: 'Cubofit', d: 'Comportamiento, actitud y aspectos condicionales en el gimnasio.', f: [
        e5('cf_comp', 'Comportamiento y respeto de las normas'),
        e5('cf_esf', 'Actitud y esfuerzo en las sesiones'),
        e5('cf_tecnica', 'Técnica en los ejercicios'),
        e5('cf_fuerza', 'Fuerza'),
        e5('cf_material', 'Recogida y cuidado del material en Cubofit'),
        e5('cf_movil', 'Movilidad')
      ] },
      { id: 'global', grupo: 'Valoración final', t: 'Valoración global', f: [
        f('g_graf', 'Perfil de la jugadora', 'grafica'),
        f('g_com', 'Comentario de la valoración global', 'parrafo', { a: 'Opcional: puntos fuertes, aspectos a mejorar y evolución.' })
      ] },
      { id: 'casa', grupo: 'Valoración final', t: 'Recomendaciones generales', f: [
        f('g_casa', 'Recomendaciones generales', 'parrafo', { a: 'Cualquier recomendación o comentario para la jugadora y su familia.' })
      ] }
    ]
  };
})();
