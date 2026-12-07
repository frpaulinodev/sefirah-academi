// Sefirah · Academia de Economía — modelos de dominio (TS puro, sin React)
// © 2026 FRPROGRAMITY · by FR

export type AreaId =
  | 'cuantitativo'
  | 'micro'
  | 'macro'
  | 'econometria'
  | 'contexto'
  | 'integracion';

export type Dificultad = 1 | 2 | 3;
/** En qué evaluación puede salir la pregunta. */
export type Evaluacion = 'parcial' | 'final' | 'ambas';
/** mcq: selección múltiple · pasos: problema numérico paso a paso · caso: análisis de caso (selección) */
export type TipoPregunta = 'mcq' | 'pasos' | 'caso';

export interface Area {
  id: AreaId;
  nombre: string;
  descripcion: string;
}

export interface Tema {
  id: string;
  nombre: string;
  /** Corte (parcial) donde se evalúa por defecto. El examen final cubre todos. */
  corte: number;
  subtemas?: string[];
}

export interface Materia {
  id: string;
  nombre: string;
  area: AreaId;
  temas: Tema[];
}

/** Esquema de cortes de una materia. El último corte es siempre el Examen Final. */
export interface EsquemaCortes {
  pesos: number[]; // porcentajes que suman 100, p. ej. [30, 30, 40]
}

export const ESQUEMA_POR_DEFECTO: EsquemaCortes = { pesos: [30, 30, 40] };

export interface Question {
  id: string;
  area: AreaId;
  materia: string;
  tema: string;
  subtema?: string;
  dificultad: Dificultad;
  evaluacion: Evaluacion;
  tipo: TipoPregunta;
  /** Temas que conecta la pregunta. Si existe y no está vacío, es integradora (Examen Final). */
  integra?: string[];
  contexto?: string;
  /** Enunciado con LaTeX inline entre $...$ */
  enunciado: string;
  /** Solo para mcq y caso. `respuesta` es el índice de la opción correcta. */
  opciones?: string[];
  /** Índice de la opción correcta (mcq/caso) o valor numérico (pasos). */
  respuesta: number;
  tolerancia?: number;
  unidad?: string;
  /** Resolución paso a paso ("Adivinación del error"). */
  pasos: string[];
}

export interface Evaluation {
  id: string; // `${materia}-p1` … `${materia}-final`
  materia: string;
  tipo: 'parcial' | 'final';
  corte: number;
  peso: number;
  fecha: string; // YYYY-MM-DD (fecha local)
  temas: string[];
}

export interface Attempt {
  qid: string;
  materia: string;
  tema: string;
  integra: boolean;
  ok: boolean;
  at: number;
}

/** Dominio por tema, 0–100. Clave: `${materia}.${tema}` */
export type Mastery = Record<string, number>;

export const masteryKey = (materia: string, tema: string): string => `${materia}.${tema}`;

export const esIntegradora = (q: Pick<Question, 'integra'>): boolean =>
  Array.isArray(q.integra) && q.integra.length > 0;
