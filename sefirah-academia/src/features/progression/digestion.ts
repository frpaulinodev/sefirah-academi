// Digestión de la Poción: % de dominio de una evaluación (parcial o examen final).
//
// Reglas
// 1. Parcial: promedio del dominio de los temas requeridos.
// 2. Final: 70% dominio de TODOS los temas + 30% puntaje en preguntas integradoras.
//    - Si aún no hay integradoras respondidas, ese 30% vale 0 (máximo posible: 70%).
//    - El puntaje integrador usa las últimas 10 respuestas y exige mínimo 5 para valer completo,
//      así un solo acierto afortunado no regala el 30%.
//    - Si el banco no tiene integradoras para la materia, el 100% sale del dominio de temas.
// 3. En ambos modos: si algún tema requerido está por debajo de 70, la Digestión se topa en 99.
import type { Attempt, Evaluation, Mastery } from '../../domain/models.js';
import { masteryKey } from '../../domain/models.js';

export const UMBRAL_TEMA = 70;
export const TOPE_CON_BLOQUEO = 99;
export const PESO_TEMAS_FINAL = 0.7;
export const PESO_INTEGR_FINAL = 0.3;
export const VENTANA_INTEGR = 10;
export const MIN_INTEGR = 5;

export interface DigestionResult {
  valor: number; // 0–100 entero
  temas: number; // dominio promedio de temas (0–100)
  integradoras: number | null; // null si no aplica o no hay respondidas
  integrRespondidas: number;
  bloqueos: string[]; // ids de temas por debajo del umbral
  lista: boolean; // valor === 100
  nota?: string;
}

const clamp = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));

export function dominioTemas(materia: string, temas: string[], mastery: Mastery): { promedio: number; bloqueos: string[] } {
  if (temas.length === 0) return { promedio: 0, bloqueos: [] };
  const valores = temas.map((t) => clamp(mastery[masteryKey(materia, t)] ?? 0, 0, 100));
  const promedio = valores.reduce((a, b) => a + b, 0) / valores.length;
  const bloqueos = temas.filter((_, i) => valores[i] < UMBRAL_TEMA);
  return { promedio, bloqueos };
}

export function puntajeIntegradoras(attempts: Attempt[], materia: string): { puntaje: number | null; respondidas: number } {
  const recientes = attempts.filter((a) => a.materia === materia && a.integra).slice(-VENTANA_INTEGR);
  if (recientes.length === 0) return { puntaje: null, respondidas: 0 };
  const aciertos = recientes.filter((a) => a.ok).length;
  return { puntaje: (100 * aciertos) / Math.max(recientes.length, MIN_INTEGR), respondidas: recientes.length };
}

function cerrar(bruto: number, bloqueos: string[]): number {
  let v = clamp(bruto, 0, 100);
  if (bloqueos.length > 0) v = Math.min(v, TOPE_CON_BLOQUEO);
  return Math.floor(v + 1e-9);
}

export function digestionParcial(ev: Evaluation, mastery: Mastery): DigestionResult {
  const { promedio, bloqueos } = dominioTemas(ev.materia, ev.temas, mastery);
  const valor = cerrar(promedio, bloqueos);
  return {
    valor,
    temas: Math.floor(promedio),
    integradoras: null,
    integrRespondidas: 0,
    bloqueos,
    lista: valor === 100,
    nota: ev.temas.length === 0 ? 'Este corte no tiene temas asignados.' : undefined,
  };
}

export function digestionFinal(
  ev: Evaluation,
  mastery: Mastery,
  attempts: Attempt[],
  hayIntegradorasEnBanco: boolean,
): DigestionResult {
  const { promedio, bloqueos } = dominioTemas(ev.materia, ev.temas, mastery);
  if (!hayIntegradorasEnBanco) {
    const valor = cerrar(promedio, bloqueos);
    return {
      valor, temas: Math.floor(promedio), integradoras: null, integrRespondidas: 0, bloqueos, lista: valor === 100,
      nota: 'Esta materia aún no tiene preguntas integradoras: la Digestión sale solo del dominio de temas.',
    };
  }
  const { puntaje, respondidas } = puntajeIntegradoras(attempts, ev.materia);
  const integr = puntaje ?? 0;
  const valor = cerrar(PESO_TEMAS_FINAL * promedio + PESO_INTEGR_FINAL * integr, bloqueos);
  let nota: string | undefined;
  if (respondidas === 0) nota = 'Aún no respondes integradoras: el 30% integrador está en 0.';
  else if (respondidas < MIN_INTEGR) nota = `Llevas ${respondidas} integradoras. Con ${MIN_INTEGR} el 30% puede llegar completo.`;
  return {
    valor,
    temas: Math.floor(promedio),
    integradoras: puntaje === null ? null : Math.floor(puntaje),
    integrRespondidas: respondidas,
    bloqueos,
    lista: valor === 100,
    nota,
  };
}

/** Digestión global de la materia ponderada por el esquema de cortes. */
export function digestionMateria(resultados: { peso: number; valor: number }[]): number {
  const total = resultados.reduce((a, r) => a + r.peso, 0);
  if (total <= 0) return 0;
  return Math.floor(resultados.reduce((a, r) => a + r.peso * r.valor, 0) / total);
}

/** Dominio por tema tras una respuesta. Revelar pasos reduce lo que se gana. */
export function actualizarDominio(actual: number, ok: boolean, dificultad: number, pasosRevelados: number): number {
  if (!ok) return clamp(actual - 12, 0, 100);
  const ganancia = Math.max(4, 25 + 5 * dificultad - 8 * pasosRevelados);
  return clamp(actual + ganancia, 0, 100);
}
