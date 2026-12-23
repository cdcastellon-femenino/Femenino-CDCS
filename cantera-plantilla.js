/* Cantera Femenina · plantilla recomendada del informe.
 * Mismo informe para todas las categorías, pensado para rellenarse en menos de 5 minutos por jugadora.
 * La administradora la puede cambiar desde la web (apartado «Plantilla del informe»);
 * lo que se guarda en Firebase (cantera_plantilla/main) es lo que manda.
 *
 * capacidades, condicional, actitudinales: aspectos que se valoran de 1 a 5 (gráficos de barras)
 * estructuras: 6 apartados con un desplegable de 5 frases, de menos (1) a más (5);
 *              el número de la frase elegida alimenta el gráfico de radar (eje)
 * zonas: el entrenador marca en el campo las zonas donde actúa la jugadora
 */
window.CANTERA_PLANTILLA = {
  formato: 2,
  version: 1,
  periodos: ['Primer trimestre', 'Segundo trimestre', 'Tercer trimestre'],
  capacidades: ['Duelos', 'Interceptar', 'Pase', '1x1', 'Conducción', 'Control', 'Finalización'],
  condicional: ['Resistencia', 'Velocidad', 'Fuerza', 'Flexibilidad', 'Equilibrio', 'Coordinación', 'Aprendizaje motor'],
  actitudinales: ['Honorabilidad', 'Con impulso', 'Humildad', 'Trabajo duro', 'Colaboración'],
  estructuras: [
    { id: 'rm', t: 'Intenciones en recuperación', eje: 'RM', frases: [
      'Le cuesta implicarse en la recuperación del balón',
      'Participa en la recuperación solo cuando el balón está cerca',
      'Ayuda a recuperar, aunque a veces llega tarde o desordenada',
      'Presiona con intención y ayuda a sus compañeras a recuperar',
      'Siempre busca defender hacia delante, salta con agresividad y, si está alejada, trata de ayudar'
    ] },
    { id: 'pmp', t: 'Intenciones en disposición (propio)', eje: 'PM propio', frases: [
      'Le cuesta saber qué hacer cuando tiene el balón',
      'Resuelve situaciones sencillas con balón, pero se precipita a menudo',
      'Interpreta bien las situaciones propias, pero no tanto las ventajas para sus compañeras',
      'Interpreta bien sus situaciones y empieza a buscar ventajas para el equipo',
      'Lee muy bien el juego con balón y toma decisiones que benefician al equipo'
    ] },
    { id: 'pma', t: 'Intenciones en disposición (ajeno)', eje: 'PM ajeno', frases: [
      'Se queda quieta cuando el balón lo tiene una compañera',
      'Ofrece apoyos de forma ocasional',
      'Se ofrece, aunque no siempre en el espacio adecuado',
      'Suele generar ventajas a sus compañeras, por estar bien ubicada o por sus trayectorias',
      'Genera ventajas constantemente con sus apoyos, desmarques y trayectorias'
    ] },
    { id: 'emo', t: 'Emotivo-volitiva', eje: 'EMO', frases: [
      'Le cuesta mantener la motivación en entrenamientos y partidos',
      'Su motivación depende mucho de cómo vaya la tarea o el partido',
      'Suele estar motivada, aunque con altibajos',
      'Está motivada y mantiene un buen nivel en la mayoría de sesiones',
      'Está motivada y actúa a un alto nivel durante partidos y entrenamientos'
    ] },
    { id: 'exc', t: 'Expresivo-creativa', eje: 'EXC', frases: [
      'Repite siempre las mismas soluciones',
      'Empieza a probar alguna solución distinta',
      'Prueba algunas soluciones nuevas en diferentes situaciones de juego',
      'Busca soluciones creativas con frecuencia',
      'Es muy creativa y sorprende con soluciones originales y eficaces'
    ] },
    { id: 'men', t: 'Mental', eje: 'MEN', frases: [
      'Se bloquea con facilidad ante los errores',
      'Le cuesta recuperarse tras un error o una situación difícil',
      'Intenta dar lo mejor de sí, aunque a veces pierde la concentración',
      'Mantiene la concentración y se recupera bien de los errores',
      'Siempre intenta dar lo mejor de sí y mantiene la calma en las situaciones difíciles'
    ] }
  ],
  correo: {
    asunto: 'Informe {periodo} de {jugadora} · CD Castellón Femenino',
    cuerpo: 'Hola, familia de {nombre}:\n\nOs adjuntamos el informe del {periodo} de {jugadora} ({equipo}), temporada {temporada}.\n\nEn él encontraréis la valoración de sus capacidades, su aspecto condicional, sus actitudes, las zonas del campo donde más actúa y sus intenciones en el juego.\n\nPara cualquier duda, podéis hablar con su entrenador o entrenadora.\n\nUn saludo,\nCD Castellón Femenino'
  }
};
