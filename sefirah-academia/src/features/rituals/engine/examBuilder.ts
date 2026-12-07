// Arma quizzes y simulacros cronometrados de Parcial y Examen Final.
import type { Dificultad, Evaluacion, Evaluation, Question, TipoPregunta, AreaId } from '../../../domain/models.js';
import { esIntegradora } from '../../../domain/models.js';

export const PROPORCION_INTEGR_FINAL = 0.3;
export const MINUTOS_POR_PREGUNTA = 6; // 10 preguntas ≈ 60 min · 20 preguntas ≈ 120 min
export const MIN_SIMULACRO = 5;

export type Rng = () => number;

export interface Simulacro {
  preguntas: Question[];
  integradoras: number;
  objetivoIntegr: number;
  cumpleMinimo: boolean;
  /** true si se entregaron menos preguntas de las pedidas para proteger el 30% integrador */
  recortado?: boolean;
  minutos: number;
}

export interface Filtros {
  area?: AreaId;
  materia?: string;
  tema?: string;
  dificultad?: Dificultad;
  evaluacion?: 'parcial' | 'final';
  tipo?: TipoPregunta;
  soloIntegradoras?: boolean;
}

export function barajar<T>(xs: T[], rng: Rng = Math.random): T[] {
  const a = [...xs];
  for (let i = a.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    [a[i], a[j]] = [a[j], a[i]];
  }
  return a;
}

const entraEn = (ev: Evaluacion, objetivo: 'parcial' | 'final'): boolean => ev === 'ambas' || ev === objetivo;

/** Reparte la selección entre temas por turnos para no cargar el simulacro hacia un solo tema. */
export function porTurnos(qs: Question[], n: number, rng: Rng = Math.random): Question[] {
  const grupos = new Map<string, Question[]>();
  for (const q of barajar(qs, rng)) {
    const g = grupos.get(q.tema) ?? [];
    g.push(q);
    grupos.set(q.tema, g);
  }
  const colas = barajar([...grupos.values()], rng);
  const salida: Question[] = [];
  while (salida.length < n && colas.some((c) => c.length > 0)) {
    for (const c of colas) {
      if (salida.length >= n) break;
      const q = c.shift();
      if (q) salida.push(q);
    }
  }
  return salida;
}

export function filtrar(banco: Question[], f: Filtros): Question[] {
  return banco.filter((q) =>
    (!f.area || q.area === f.area) &&
    (!f.materia || q.materia === f.materia) &&
    (!f.tema || q.tema === f.tema || (q.integra ?? []).includes(f.tema)) &&
    (!f.dificultad || q.dificultad === f.dificultad) &&
    (!f.evaluacion || entraEn(q.evaluacion, f.evaluacion)) &&
    (!f.tipo || q.tipo === f.tipo) &&
    (!f.soloIntegradoras || esIntegradora(q)));
}

export function buildQuiz(banco: Question[], f: Filtros, n: number, rng: Rng = Math.random): Question[] {
  return porTurnos(filtrar(banco, f), n, rng);
}

export function buildSimulacroParcial(banco: Question[], ev: Evaluation, n = 10, rng: Rng = Math.random): Simulacro {
  const pool = banco.filter((q) => q.materia === ev.materia && ev.temas.includes(q.tema) && entraEn(q.evaluacion, 'parcial') && !esIntegradora(q));
  const preguntas = porTurnos(pool, Math.min(n, pool.length), rng);
  return { preguntas, integradoras: 0, objetivoIntegr: 0, cumpleMinimo: true, minutos: preguntas.length * MINUTOS_POR_PREGUNTA };
}

/**
 * Simulacro de Examen Final: prioriza preguntas con `integra` hasta cubrir al menos el 30%
 * (redondeando hacia arriba), luego completa con preguntas por temas repartidas por turnos.
 * Si el banco no alcanza el 30%, usa todas las integradoras y lo reporta con `cumpleMinimo: false`.
 */
export function buildSimulacroFinal(banco: Question[], ev: Evaluation, n = 20, rng: Rng = Math.random): Simulacro {
  const temas = new Set(ev.temas);
  const pool = banco.filter((q) => q.materia === ev.materia && temas.has(q.tema) && entraEn(q.evaluacion, 'final'));
  const integr = barajar(pool.filter(esIntegradora), rng);
  // Si no hay integradoras suficientes para el 30% del tamaño pedido, se acorta el simulacro
  // (nunca por debajo de MIN_SIMULACRO) en vez de bajar la proporción.
  const maxPorProporcion = Math.floor(integr.length / PROPORCION_INTEGR_FINAL + 1e-9);
  const total = Math.min(n, pool.length, Math.max(MIN_SIMULACRO, maxPorProporcion));
  const objetivo = Math.ceil(total * PROPORCION_INTEGR_FINAL);

  const resto = pool.filter((q) => !esIntegradora(q));

  const elegidasIntegr = integr.slice(0, objetivo);
  const elegidasResto = porTurnos(resto, total - elegidasIntegr.length, rng);
  const relleno = integr.slice(objetivo, objetivo + (total - elegidasIntegr.length - elegidasResto.length));

  const preguntas = barajar([...elegidasIntegr, ...elegidasResto, ...relleno], rng);
  const integradoras = preguntas.filter(esIntegradora).length;
  return {
    preguntas,
    integradoras,
    objetivoIntegr: objetivo,
    cumpleMinimo: integradoras >= objetivo,
    recortado: preguntas.length < Math.min(n, pool.length),
    minutos: preguntas.length * MINUTOS_POR_PREGUNTA,
  };
}
