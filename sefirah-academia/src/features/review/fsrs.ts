// Repaso espaciado con FSRS (implementación propia basada en FSRS-4.5, pesos por defecto).
// Retención deseada 90%: con esa meta, el intervalo en días coincide con la estabilidad.
// Se puede reemplazar por la librería ts-fsrs sin tocar el resto de la app: la interfaz es `programar` y `previsualizar`.

export type Calificacion = 1 | 2 | 3 | 4; // Otra vez · Difícil · Bien · Fácil
export type EstadoCarta = 'aprendiendo' | 'repaso' | 'reaprendiendo';

export interface CartaSRS {
  estado: EstadoCarta;
  s: number; // estabilidad (días)
  d: number; // dificultad 1–10
  due: number; // próxima fecha (ms)
  last: number; // último repaso (ms)
  reps: number;
  lapses: number;
}

export const W = [0.4872, 1.4003, 3.7145, 13.8206, 5.1618, 1.2298, 0.8975, 0.031, 1.6474, 0.1367, 1.0461, 2.1072, 0.0793, 0.3246, 1.587, 0.2272, 2.8755];
export const DECAY = -0.5;
export const FACTOR = 19 / 81;
export const RETENCION = 0.9;
export const MAX_DIAS = 365;
export const DIA = 86400000;
export const REAPRENDER_MS = 10 * 60000;

const clampF = (x: number, a: number, b: number): number => Math.min(b, Math.max(a, x));

export const retenibilidad = (dias: number, s: number): number => Math.pow(1 + (FACTOR * dias) / s, DECAY);
export const intervaloDias = (s: number): number =>
  clampF(Math.round((s / FACTOR) * (Math.pow(RETENCION, 1 / DECAY) - 1)), 1, MAX_DIAS);

const d0 = (g: Calificacion): number => clampF(W[4] - (g - 3) * W[5], 1, 10);
const siguienteD = (d: number, g: Calificacion): number => clampF(W[7] * d0(4) + (1 - W[7]) * (d - W[6] * (g - 3)), 1, 10);

function sRecuerdo(d: number, s: number, r: number, g: Calificacion): number {
  const dificil = g === 2 ? W[15] : 1;
  const facil = g === 4 ? W[16] : 1;
  return s * (Math.exp(W[8]) * (11 - d) * Math.pow(s, -W[9]) * (Math.exp(W[10] * (1 - r)) - 1) * dificil * facil + 1);
}
function sOlvido(d: number, s: number, r: number): number {
  return Math.min(s, W[11] * Math.pow(d, -W[12]) * (Math.pow(s + 1, W[13]) - 1) * Math.exp(W[14] * (1 - r)));
}

/** Aplica una calificación. `carta` null = carta nueva. */
export function programar(carta: CartaSRS | null, g: Calificacion, ahora: number): CartaSRS {
  if (!carta) {
    const s = W[g - 1];
    const due = g === 1 ? ahora + REAPRENDER_MS : ahora + intervaloDias(s) * DIA;
    return { estado: g === 1 ? 'aprendiendo' : 'repaso', s, d: d0(g), due, last: ahora, reps: 1, lapses: 0 };
  }
  const dias = Math.max(0, (ahora - carta.last) / DIA);
  const r = retenibilidad(dias, carta.s);
  const d = siguienteD(carta.d, g);
  if (g === 1) {
    const s = Math.max(0.1, sOlvido(carta.d, carta.s, r));
    return { estado: 'reaprendiendo', s, d, due: ahora + REAPRENDER_MS, last: ahora, reps: carta.reps + 1, lapses: carta.lapses + 1 };
  }
  const s = sRecuerdo(carta.d, carta.s, r, g);
  return { estado: 'repaso', s, d, due: ahora + intervaloDias(s) * DIA, last: ahora, reps: carta.reps + 1, lapses: carta.lapses };
}

/** Intervalo (ms) que daría cada botón, para mostrarlo antes de calificar. Siempre Difícil ≤ Bien ≤ Fácil. */
export function previsualizar(carta: CartaSRS | null, ahora: number): Record<Calificacion, number> {
  const out = {} as Record<Calificacion, number>;
  for (const g of [1, 2, 3, 4] as Calificacion[]) out[g] = programar(carta, g, ahora).due - ahora;
  out[3] = Math.max(out[3], out[2]);
  out[4] = Math.max(out[4], out[3] + (out[3] >= DIA ? DIA : 0));
  return out;
}

export const vence = (c: CartaSRS, ahora: number): boolean => c.due <= ahora;

/** Calificación automática para preguntas del banco: error → Otra vez; acierto con pasos revelados → Difícil; acierto → Bien. */
export const calificacionDeRespuesta = (ok: boolean, pasosRevelados: number): Calificacion => (!ok ? 1 : pasosRevelados > 0 ? 2 : 3);

export function textoIntervalo(ms: number): string {
  if (ms < 3600000) return `${Math.max(1, Math.round(ms / 60000))} min`;
  if (ms < DIA) return `${Math.round(ms / 3600000)} h`;
  const d = Math.round(ms / DIA);
  if (d < 30) return `${d} d`;
  if (d < 365) return `${Math.round(d / 30)} mes`;
  return `${(d / 365).toFixed(1)} años`;
}
