// Plantillas guiadas de investigación sobre economía colombiana. Cada sección trae una guía y un ejemplo de redacción.
// Las fuentes son entidades oficiales; las cifras siempre se consultan actualizadas en sus sitios.

export interface Seccion { key: string; titulo: string; guia: string }
export interface Plantilla { id: string; nombre: string; descripcion: string; materia: string; indicadores: { nombre: string; fuente: string }[]; preguntas: string[]; secciones: Seccion[] }

const PLANTILLA_BASE = (extra: { pregunta: string; hipotesis: string; datos: string; metodo: string }): Seccion[] => [
  { key: 'pregunta', titulo: 'Pregunta de investigación', guia: extra.pregunta },
  { key: 'justificacion', titulo: 'Justificación', guia: '¿Por qué importa para Colombia hoy? ¿A quién afecta? Dos o tres frases con un dato que lo respalde.' },
  { key: 'hipotesis', titulo: 'Hipótesis', guia: extra.hipotesis },
  { key: 'marco', titulo: 'Marco teórico', guia: '¿Qué modelo o escuela explica el fenómeno? Nombra el modelo del curso que usarás (IS-LM, Phillips, Mundell-Fleming, Mincer…).' },
  { key: 'datos', titulo: 'Datos e indicadores', guia: extra.datos },
  { key: 'periodo', titulo: 'Periodo y unidad de análisis', guia: 'Define años, frecuencia (mensual, trimestral, anual) y si es nacional, departamental o por ciudades.' },
  { key: 'metodo', titulo: 'Metodología', guia: extra.metodo },
  { key: 'hallazgos', titulo: 'Hallazgos', guia: 'Describe qué muestran los datos: tendencia, quiebres, comparación con la meta o con otros países. Cada afirmación con su fuente.' },
  { key: 'conclusiones', titulo: 'Conclusiones y recomendaciones', guia: 'Responde la pregunta en dos o tres frases. ¿Qué política recomendarías y qué limitaciones tiene tu análisis?' },
  { key: 'bibliografia', titulo: 'Bibliografía', guia: 'Fuentes en formato APA: autor (año). Título. Editorial o entidad. URL. Puedes traerlas desde tus fichas del Grimorio.' },
];

export const PLANTILLAS: Plantilla[] = [
  {
    id: 'laboral', nombre: 'Mercado laboral', materia: 'colombia',
    descripcion: 'Desempleo, informalidad y participación laboral por ciudades, sexo o edad.',
    indicadores: [{ nombre: 'Tasa de desempleo (TD)', fuente: 'DANE — GEIH' }, { nombre: 'Tasa global de participación (TGP)', fuente: 'DANE — GEIH' }, { nombre: 'Proporción de informalidad', fuente: 'DANE — GEIH' }, { nombre: 'Salario mínimo legal', fuente: 'Ministerio del Trabajo' }],
    preguntas: ['¿Cómo cambió el desempleo juvenil en las 13 principales ciudades después de 2020?', '¿Qué relación hay entre informalidad y nivel educativo en Colombia?', '¿Cómo afectan los aumentos del salario mínimo al empleo formal?'],
    secciones: PLANTILLA_BASE({ pregunta: 'Delimita población, lugar y periodo. Ej.: «¿Cómo evolucionó la brecha de desempleo entre hombres y mujeres en Colombia entre 2015 y 2024?»', hipotesis: 'Afirmación comprobable con signo esperado. Ej.: «La brecha se amplió tras la pandemia y no ha vuelto a su nivel previo».', datos: 'Series de la GEIH: TD, TGP, ocupados e informalidad. Indica si usas datos mensuales, trimestrales móviles o anuales.', metodo: 'Análisis descriptivo de series, comparación antes/después o regresión (ecuación de Mincer: ln salario sobre educación y experiencia).' }),
  },
  {
    id: 'inflacion', nombre: 'Inflación y política monetaria', materia: 'colombia',
    descripcion: 'Inflación frente a la meta del 3%, tasa de política del Banco de la República y expectativas.',
    indicadores: [{ nombre: 'Variación anual del IPC', fuente: 'DANE' }, { nombre: 'Tasa de política monetaria', fuente: 'Banco de la República' }, { nombre: 'Expectativas de inflación', fuente: 'Banco de la República — encuesta mensual' }, { nombre: 'Inflación sin alimentos ni regulados', fuente: 'Banco de la República' }],
    preguntas: ['¿Con qué rezago responde la inflación a los cambios en la tasa de política?', '¿Qué peso tuvieron los alimentos en el repunte inflacionario reciente?', '¿Se mantuvieron ancladas las expectativas de inflación?'],
    secciones: PLANTILLA_BASE({ pregunta: 'Ej.: «¿Qué tan efectiva fue el alza de tasas del Banco de la República para reducir la inflación en el periodo X–Y?»', hipotesis: 'Ej.: «La inflación básica cayó con un rezago de 6 a 9 meses después del alza de tasas».', datos: 'IPC mensual (DANE), tasa de política y expectativas (Banco de la República). Diferencia inflación total y básica.', metodo: 'Gráfico de series con la meta, cálculo de rezagos, o regresión de la inflación sobre la tasa rezagada. Conecta con la curva de Phillips con expectativas.' }),
  },
  {
    id: 'externo', nombre: 'Sector externo y tasa de cambio', materia: 'colombia',
    descripcion: 'Exportaciones, balanza de pagos, TRM y dependencia del petróleo.',
    indicadores: [{ nombre: 'Tasa Representativa del Mercado (TRM)', fuente: 'Banco de la República / Superfinanciera' }, { nombre: 'Exportaciones e importaciones', fuente: 'DANE — comercio exterior' }, { nombre: 'Cuenta corriente', fuente: 'Banco de la República — balanza de pagos' }, { nombre: 'Precio del petróleo Brent', fuente: 'Fuentes internacionales de mercado' }],
    preguntas: ['¿Cómo se relaciona el precio del petróleo con la TRM?', '¿Qué efecto tuvo la depreciación del peso sobre las exportaciones no minero-energéticas?', '¿Cómo se financia el déficit de cuenta corriente?'],
    secciones: PLANTILLA_BASE({ pregunta: 'Ej.: «¿Qué tanto explica el precio del petróleo las variaciones de la TRM entre 2014 y 2024?»', hipotesis: 'Ej.: «Una caída del precio del petróleo deprecia el peso por menor entrada de divisas».', datos: 'TRM diaria o mensual, exportaciones por tipo de producto (DANE), cuenta corriente (BanRep).', metodo: 'Correlación y regresión en logaritmos (elasticidad), con cuidado de no caer en regresión espuria: revisa estacionariedad. Conecta con Mundell-Fleming.' }),
  },
  {
    id: 'desigualdad', nombre: 'Desigualdad y pobreza', materia: 'colombia',
    descripcion: 'Pobreza monetaria y multidimensional, coeficiente de Gini y brechas regionales.',
    indicadores: [{ nombre: 'Pobreza monetaria y extrema', fuente: 'DANE' }, { nombre: 'Índice de Pobreza Multidimensional (IPM)', fuente: 'DANE' }, { nombre: 'Coeficiente de Gini', fuente: 'DANE' }, { nombre: 'Transferencias sociales', fuente: 'Prosperidad Social / DNP' }],
    preguntas: ['¿Cómo cambió la pobreza multidimensional entre zonas urbanas y rurales?', '¿Qué efecto tienen las transferencias monetarias sobre el Gini?', '¿Qué departamentos concentran la pobreza extrema y por qué?'],
    secciones: PLANTILLA_BASE({ pregunta: 'Ej.: «¿Por qué la pobreza multidimensional rural es mayor que la urbana en Colombia y cómo ha evolucionado?»', hipotesis: 'Ej.: «La brecha urbano-rural se explica sobre todo por educación y acceso a servicios».', datos: 'Pobreza monetaria, IPM y Gini del DANE, por departamento y zona. Explica la diferencia entre pobreza monetaria y multidimensional.', metodo: 'Comparación entre regiones y en el tiempo; curva de Lorenz y Gini; descomposición por dimensiones del IPM.' }),
  },
  {
    id: 'fiscal', nombre: 'Política fiscal', materia: 'colombia',
    descripcion: 'Déficit, deuda pública, regla fiscal y reformas tributarias.',
    indicadores: [{ nombre: 'Balance fiscal del Gobierno Nacional Central', fuente: 'Ministerio de Hacienda' }, { nombre: 'Deuda pública (% del PIB)', fuente: 'Ministerio de Hacienda — Marco Fiscal de Mediano Plazo' }, { nombre: 'Recaudo tributario', fuente: 'DIAN' }, { nombre: 'Concepto del Comité Autónomo de la Regla Fiscal', fuente: 'CARF' }],
    preguntas: ['¿Qué tan sostenible es la deuda pública colombiana bajo distintos escenarios de crecimiento?', '¿Cuál fue el efecto recaudatorio de la última reforma tributaria?', '¿Cómo funciona la regla fiscal y qué pasa cuando se suspende?'],
    secciones: PLANTILLA_BASE({ pregunta: 'Ej.: «¿Cómo cambió la trayectoria de la deuda pública como % del PIB después de 2020 y qué dice la regla fiscal?»', hipotesis: 'Ej.: «Sin superávit primario, la deuda sigue creciendo si la tasa de interés real supera el crecimiento».', datos: 'Marco Fiscal de Mediano Plazo (MinHacienda), recaudo (DIAN), informes del CARF.', metodo: 'Dinámica de la deuda: Δd = (r − g)·d − superávit primario. Escenarios con distintos r y g. Conecta con multiplicadores fiscales e IS-LM.' }),
  },
];

/** Porcentaje de secciones con al menos 40 caracteres escritos. */
export function avanceInvestigacion(secciones: Record<string, string>, plantilla: Plantilla): number {
  const total = plantilla.secciones.length;
  if (total === 0) return 0;
  const llenas = plantilla.secciones.filter((s) => (secciones[s.key] ?? '').trim().length >= 40).length;
  return Math.round((100 * llenas) / total);
}

/** Resumen para estudiar: la primera oración de cada sección escrita. */
export function resumenInvestigacion(secciones: Record<string, string>, plantilla: Plantilla): { titulo: string; idea: string }[] {
  return plantilla.secciones
    .map((s) => ({ titulo: s.titulo, texto: (secciones[s.key] ?? '').trim() }))
    .filter((x) => x.texto.length > 0 && x.titulo !== 'Bibliografía')
    .map((x) => ({ titulo: x.titulo, idea: (x.texto.match(/^[^.!?\n]+[.!?]?/) ?? [x.texto])[0].slice(0, 280) }));
}

/** Referencia en formato APA 7 simplificado. */
export function apa(f: { autor: string; anio: string; titulo: string; editorial: string; url: string }): string {
  const partes = [f.autor.trim() || 'Autor desconocido', `(${f.anio.trim() || 's. f.'}).`, f.titulo.trim() ? `${f.titulo.trim()}.` : '', f.editorial.trim() ? `${f.editorial.trim()}.` : '', /^https?:\/\//i.test(f.url.trim()) ? f.url.trim() : ''];
  return partes.filter(Boolean).join(' ').replace(/\s+/g, ' ');
}
