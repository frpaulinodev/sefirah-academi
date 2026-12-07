// Secuencias Beyonder, Pérdida de Control y esquema de evaluaciones por cortes.
import type { EsquemaCortes, Evaluation, Materia } from '../../domain/models.js';

// Índice = número de Secuencia (9 → 1). Nombres propios de Sefirah, no tomados de la novela.
export const SECUENCIAS: string[] = [
  '',
  'Soberano del Mercado',
  'Señor de los Ciclos',
  'Oráculo Monetario',
  'Arquitecto de Políticas',
  'Guardián del Equilibrio',
  'Econometrista de la Niebla',
  'Analista Arcano',
  'Contable de las Sombras',
  'Vidente del Mercado',
];

export const UMBRAL_ASCENSO = 0.8;

/** Un parcial aprobado sube 1 Secuencia; el Examen Final, 2. Nunca por encima de la Secuencia 1. */
export function ascender(secuencia: number, tipo: 'parcial' | 'final'): number {
  return Math.max(1, secuencia - (tipo === 'final' ? 2 : 1));
}

export const CONTROL = {
  ERROR: 12,
  ERROR_RACHA: 20, // desde el 3.er error seguido
  RACHA: 3,
  ACIERTO: 8,
  DECAE_POR_MIN: 2,
  AVISO: 50,
  RIESGO: 75,
  PAUSA: 90,
  PAUSA_MIN: 5,
  ALIVIO_TRAS_PAUSA: 30,
} as const;

export interface EstadoControl {
  valor: number;
  desde: number; // marca de tiempo del último cambio
  racha: number; // errores seguidos
}

export function controlActual(e: EstadoControl, ahora: number): number {
  const minutos = Math.floor(Math.max(0, ahora - e.desde) / 60000);
  return Math.max(0, Math.min(100, e.valor - CONTROL.DECAE_POR_MIN * minutos));
}

export function registrarRespuesta(e: EstadoControl, ok: boolean, ahora: number): EstadoControl {
  const base = controlActual(e, ahora);
  if (ok) return { valor: Math.max(0, base - CONTROL.ACIERTO), desde: ahora, racha: 0 };
  const racha = e.racha + 1;
  const sube = racha >= CONTROL.RACHA ? CONTROL.ERROR_RACHA : CONTROL.ERROR;
  return { valor: Math.min(100, base + sube), desde: ahora, racha };
}

export type NivelControl = 'estable' | 'niebla' | 'riesgo' | 'limite';
export function nivelControl(v: number): NivelControl {
  if (v >= CONTROL.PAUSA) return 'limite';
  if (v >= CONTROL.RIESGO) return 'riesgo';
  if (v >= CONTROL.AVISO) return 'niebla';
  return 'estable';
}

/** Valida un esquema: 2 a 4 cortes, enteros positivos que suman 100. */
export function esquemaValido(es: EsquemaCortes): boolean {
  return es.pesos.length >= 2 && es.pesos.length <= 4 &&
    es.pesos.every((p) => Number.isInteger(p) && p > 0) &&
    es.pesos.reduce((a, b) => a + b, 0) === 100;
}

/**
 * Evaluaciones de una materia a partir de su esquema: cortes 1..N-1 son parciales y el corte N es el
 * Examen Final, que cubre todos los temas. `corteDeTema` permite reasignar temas; si un tema apunta a
 * un corte que ya no existe, cae en el último parcial.
 */
export function evaluacionesDe(
  m: Materia,
  esquema: EsquemaCortes,
  fechas: Record<string, string>,
  corteDeTema: Record<string, number> = {},
): Evaluation[] {
  const n = esquema.pesos.length;
  const parciales = n - 1;
  const corteDe = (temaId: string, porDefecto: number): number =>
    Math.min(Math.max(1, corteDeTema[`${m.id}.${temaId}`] ?? porDefecto), parciales);
  const evs: Evaluation[] = [];
  for (let c = 1; c <= parciales; c++) {
    const id = `${m.id}-p${c}`;
    evs.push({
      id, materia: m.id, tipo: 'parcial', corte: c, peso: esquema.pesos[c - 1], fecha: fechas[id] ?? '',
      temas: m.temas.filter((t) => corteDe(t.id, t.corte) === c).map((t) => t.id),
    });
  }
  const idFinal = `${m.id}-final`;
  evs.push({
    id: idFinal, materia: m.id, tipo: 'final', corte: n, peso: esquema.pesos[n - 1], fecha: fechas[idFinal] ?? '',
    temas: m.temas.map((t) => t.id),
  });
  return evs;
}
