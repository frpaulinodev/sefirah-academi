// Profesor Klein Moretti: tutor socrático. Nunca da la respuesta: devuelve una pregunta que acerca a ella.
// Textos originales de FRPROGRAMITY; el nombre homenajea al personaje de la novela (proyecto no oficial).

export const KLEIN_POR_TEMA: Record<string, string[]> = {
  'mate.derivadas': ['Si sustituyes directamente y obtienes 0/0, ¿qué te está pidiendo el límite que hagas con la expresión?', '¿Qué representa la derivada del costo total en términos económicos?', '¿La condición de primer orden te basta, o necesitas mirar la segunda derivada para saber si es máximo?'],
  'mate.parciales': ['Al derivar respecto a x, ¿qué papel juega y?', '¿Qué cambia entre la derivada parcial y la elasticidad? ¿Qué multiplicas para pasar de una a otra?'],
  'mate.optimizacion': ['¿Qué condición debe cumplirse entre las derivadas de la función objetivo y las de la restricción?', 'Si divides las dos primeras condiciones entre sí, ¿qué desaparece?', '¿Qué te dice el signo del hessiano sobre la forma de la función?'],
  'mate.algebra': ['¿Qué operación entre las dos ecuaciones elimina una incógnita de inmediato?', 'Antes de invertir una matriz, ¿qué número tienes que revisar?'],
  'micro.mercado': ['¿Qué significa que el mercado esté en equilibrio, en términos de cantidades?', 'Si el vendedor recibe P − t, ¿cómo se escribe ahora la oferta en función del precio que paga el comprador?', '¿El área que buscas está por encima o por debajo del precio? ¿Qué figura forma?'],
  'micro.consumidor': ['En el óptimo, ¿qué deben igualar la pendiente de la curva de indiferencia y la de la restricción?', 'Si el ingreso sube y la cantidad baja, ¿qué signo tiene la reacción al ingreso?', '¿Qué fracción del ingreso gasta un consumidor Cobb-Douglas en cada bien?'],
  'micro.firma': ['¿Cuál es el ingreso marginal de una firma que no puede influir en el precio?', 'Para un monopolista, ¿el ingreso marginal es mayor o menor que el precio? ¿Por qué?'],
  'micro.bienestar': ['¿Quién paga el costo que la firma no incluye en sus cuentas?', 'Compara la cantidad con y sin la distorsión: ¿qué triángulo queda entre ambas?'],
  'macro.cuentas': ['¿Qué mide el PIB nominal que el real no mide?', '¿Quién está en el denominador de la tasa de desempleo: toda la población o solo una parte?'],
  'macro.islm': ['De cada peso adicional de ingreso, ¿cuánto se vuelve a gastar? ¿Y luego cuánto de eso?', '¿Qué curva se desplaza con la política fiscal y cuál con la monetaria?', 'Si sube la tasa de interés, ¿qué le pasa a la inversión privada?'],
  'macro.abierta': ['Con movilidad perfecta de capitales, ¿puede la tasa interna alejarse de la internacional?', 'Si la moneda se aprecia, ¿qué les pasa a las exportaciones netas?'],
  'macro.oada': ['¿El choque mueve la demanda o los costos de producir?', '¿Qué pasa a largo plazo cuando las expectativas se ajustan a los precios observados?', 'Si el crecimiento es g% anual, ¿cuántas veces cabe g en 70?'],
  'econo.prob': ['¿Qué proporción del área de la normal queda a la izquierda del valor crítico del 95%?', 'Para el estadístico t, ¿qué divides entre qué?'],
  'econo.mco': ['¿Cómo se relacionan la covarianza y la varianza con la pendiente de la recta?', 'Si ambas variables están en logaritmos, ¿en qué unidades se mide el cambio?', '¿Qué parte de la variación total explica el modelo?'],
  'econo.problemas': ['¿Qué supuesto de MCO falla cuando una variable omitida se correlaciona con un regresor?', 'Si la varianza del error cambia con x, ¿qué deja de ser confiable: los coeficientes o sus errores estándar?'],
  'econo.panel': ['¿Qué supone efectos aleatorios sobre el efecto individual que efectos fijos no necesita suponer?', 'Si dos series tienen tendencia, ¿su correlación prueba que una causa la otra?'],
  'colombia.banrep': ['¿Qué entidad produce el dato y cuál lo usa para decidir?', 'Si la inflación supera la meta, ¿qué haría un banco central con su tasa? ¿Por qué canal funciona?'],
  'colombia.fiscal': ['Si el dólar cuesta más pesos, ¿lo que vende Colombia afuera queda más caro o más barato para el comprador extranjero?', '¿Qué encuesta pregunta a los hogares si trabajan o buscan trabajo?'],
  'colombia.pensamiento': ['¿Esta escuela confía en que el mercado se ajuste solo o propone que el Estado actúe?', '¿Qué autor asocias con el orden que surge de los intereses individuales?'],
  'colombia.historia': ['¿Qué cambió en los aranceles a comienzos de los noventa?', '¿Qué producto marcó el ciclo exportador colombiano durante casi todo el siglo XX?'],
  'internacional.comercio': ['¿La ventaja comparativa se decide por quién produce más rápido o por quién renuncia a menos?', 'Con el arancel, ¿cuántas unidades siguen entrando y cuánto paga cada una?'],
  'internacional.publica': ['¿Si yo uso el bien, queda menos para ti? ¿Puedo impedir que lo uses?', '¿Qué número debería igualar el impuesto para que la firma vea el costo social?'],
  'internacional.investigacion': ['¿Tu diseño compara contra qué habría pasado sin la política?', '¿Quién produce el dato original? Esa es tu fuente primaria.'],
};

export const KLEIN_GENERAL = [
  '¿Qué te piden exactamente? Subraya la variable que debes encontrar.',
  'Escribe primero la fórmula del concepto antes de reemplazar números.',
  '¿Tu resultado tiene sentido económico? Revisa el signo y la magnitud.',
];

export const KLEIN_TRAS_ERROR = [
  'Equivocarse aquí no es fracasar: es encontrar dónde estaba la niebla. Lee el primer paso y dime en qué momento te separaste.',
  'Antes de mirar la solución completa, ¿en qué paso crees que estuvo el desvío?',
  'El error más útil es el que puedes nombrar. ¿Fue de concepto, de fórmula o de cálculo?',
];

/** Pista socrática: rota entre las del tema y las generales según el número de pistas pedidas. */
export function pistaKlein(materia: string, tema: string, indice: number): string {
  const propias = KLEIN_POR_TEMA[`${materia}.${tema}`] ?? [];
  const todas = [...propias, ...KLEIN_GENERAL];
  return todas[((indice % todas.length) + todas.length) % todas.length];
}

/** Frases para los cinco años de carrera (dos semestres por año). */
export const FRASES_POR_ANIO: Record<number, string[]> = {
  1: ['Primer año: nadie nace sabiendo derivar. Cada ejercicio de hoy es un cimiento que sostendrá los modelos de mañana.', 'Microeconomía I parece un idioma nuevo. Lo es. En unos meses lo hablarás sin pensarlo.', 'Los primeros parciales no definen tu carrera; tu forma de levantarte después de ellos, sí.', 'Hoy aprendes por qué sube un precio. Dentro de cinco años lo explicarás mejor que el noticiero.'],
  2: ['Segundo año: la matemática deja de ser un obstáculo y empieza a ser tu herramienta.', 'IS-LM, Lagrange, elasticidades: ya no estás memorizando, estás entendiendo.', 'Si un tema se resiste, no es que no puedas; es que todavía no lo has visto desde el ángulo correcto.', 'La mitad del camino no se ve desde la entrada. Ya recorriste más de lo que crees.'],
  3: ['Tercer año: econometría te enseña a dudar con método. Esa duda es tu nuevo superpoder.', 'Los datos del DANE y del Banco de la República ya no son cifras: son preguntas esperando respuesta.', 'Cuando un modelo no cuadre, no te frustres: pregúntale qué supuesto está fallando.', 'Lo difícil de hoy será la base que otros te pedirán explicar.'],
  4: ['Cuarto año: ya piensas como economista. Ahora toca escribir como una.', 'Cada investigación que terminas es una prueba de que puedes con la siguiente.', 'Las electivas son tu brújula: síguelas hacia lo que de verdad te apasiona.', 'Falta poco. No para terminar, sino para empezar a decidir con tu propio criterio.'],
  5: ['Quinto año: la tesis no es un muro, es tu primera obra. Escríbela un párrafo a la vez.', 'Mira atrás: la estudiante de primer semestre estaría orgullosa de lo que hoy entiendes.', 'El país necesita economistas que expliquen con claridad. Ya eres una de ellas.', 'Último tramo: descansa cuando lo necesites, pero no sueltes el hilo. Estás muy cerca.'],
};

export const anioDeSemestre = (semestre: number): number => Math.min(5, Math.max(1, Math.ceil(semestre / 2)));

/** Frase del día: cambia cada día y depende del año de carrera. */
export function fraseDelDia(semestre: number, diaDelAnio: number): string {
  const lista = FRASES_POR_ANIO[anioDeSemestre(semestre)];
  return lista[((diaDelAnio % lista.length) + lista.length) % lista.length];
}
