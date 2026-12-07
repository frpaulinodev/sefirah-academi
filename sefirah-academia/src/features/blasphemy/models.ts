// Modelos económicos de las gráficas interactivas (Cartas de Blasfemia). Funciones puras y probadas.

export interface Mercado { a: number; b: number; c: number; d: number; t: number }
/** Qd = a − bP · Qs = c + d(P − t), con impuesto t por unidad cobrado al vendedor. */
export function mercado({ a, b, c, d, t }: Mercado) {
  const P0 = (a - c) / (b + d);
  const Q0 = a - b * P0;
  const P = (a - c + d * t) / (b + d); // precio que paga el consumidor
  const Q = Math.max(0, a - b * P);
  const Ps = P - t; // precio que recibe el vendedor
  const Pmax = a / b;
  const EC = 0.5 * Q * (Pmax - P);
  // Excedente del productor: área entre Ps y la oferta P = (q − c)/d, de 0 a Q
  const EP = Ps * Q - (Q * Q / 2 - c * Q) / d;
  const recaudo = t * Q;
  const PIE = 0.5 * t * (Q0 - Q);
  return { P0, Q0, P, Q, Ps, Pmax, EC, EP, recaudo, PIE };
}

export interface Consumidor { alfa: number; M: number; px: number; py: number }
/** U = x^α · y^(1−α) con restricción px·x + py·y = M */
export function consumidor({ alfa, M, px, py }: Consumidor) {
  const x = (alfa * M) / px;
  const y = ((1 - alfa) * M) / py;
  const U = Math.pow(x, alfa) * Math.pow(y, 1 - alfa);
  const indiferencia = (u: number, xx: number): number => Math.pow(u / Math.pow(xx, alfa), 1 / (1 - alfa));
  return { x, y, U, TMS: px / py, indiferencia };
}

export interface ISLM { C0: number; c: number; T: number; I0: number; b: number; G: number; M: number; P: number; k: number; h: number }
export const ISLM_BASE: ISLM = { C0: 100, c: 0.75, T: 200, I0: 200, b: 25, G: 200, M: 400, P: 1, k: 0.5, h: 100 };
/** IS: i = (A − (1−c)Y)/b · LM: i = (kY − M/P)/h */
export function islm(p: ISLM) {
  const A = p.C0 - p.c * p.T + p.I0 + p.G;
  const iIS = (Y: number): number => (A - (1 - p.c) * Y) / p.b;
  const iLM = (Y: number): number => (p.k * Y - p.M / p.P) / p.h;
  const Y = (p.h * A + (p.b * p.M) / p.P) / (p.h * (1 - p.c) + p.b * p.k);
  return { A, Y, i: iLM(Y), iIS, iLM, multiplicador: 1 / (1 - p.c) };
}

export interface OADA { a: number; b: number; Pe: number; k: number; Yn: number; s: number }
export const OADA_BASE: OADA = { a: 150, b: 0.5, Pe: 100, k: 0.5, Yn: 100, s: 0 };
/** DA: P = a − bY · OA corto plazo: P = Pe + s + k(Y − Yn) · OA largo plazo: Y = Yn */
export function oada(p: OADA) {
  const Y = (p.a - p.Pe - p.s + p.k * p.Yn) / (p.b + p.k);
  const P = p.a - p.b * Y;
  return { Y, P, brecha: Y - p.Yn, da: (y: number) => p.a - p.b * y, oacp: (y: number) => p.Pe + p.s + p.k * (y - p.Yn) };
}

export interface Phillips { pe: number; beta: number; un: number }
/** π = πe − β(u − un) */
export const phillips = (p: Phillips) => (u: number): number => p.pe - p.beta * (u - p.un);

export interface Monopolio { a: number; b: number; c: number }
/** Demanda P = a − bQ, costo marginal constante c. */
export function monopolio({ a, b, c }: Monopolio) {
  const Qm = (a - c) / (2 * b);
  const Pm = (a + c) / 2;
  const Qc = (a - c) / b;
  const PIE = 0.5 * (Qc - Qm) * (Pm - c);
  const lerner = (Pm - c) / Pm;
  return { Qm, Pm, Qc, Pc: c, PIE, lerner, beneficio: (Pm - c) * Qm };
}

export interface MundellFleming {
  regimen: 'flexible' | 'fijo';
  C0: number; c: number; T: number; I0: number; b: number; G: number; NX0: number; n: number;
  M: number; P: number; k: number; h: number; iStar: number; eFijo: number;
}
export const MF_BASE: MundellFleming = { regimen: 'flexible', C0: 100, c: 0.75, T: 200, I0: 200, b: 25, G: 200, NX0: 100, n: 1, M: 400, P: 1, k: 0.5, h: 100, iStar: 2, eFijo: 100 };
/**
 * Economía pequeña con movilidad perfecta de capitales (i = i*). e: tipo de cambio como índice,
 * subir e = apreciación (las exportaciones netas caen: NX = NX0 − n·e).
 * IS*: e = (A − (1−c)Y)/n · LM*: Y = (M/P + h·i*)/k (vertical).
 */
export function mundellFleming(p: MundellFleming) {
  const A = p.C0 - p.c * p.T + p.I0 - p.b * p.iStar + p.G + p.NX0;
  const eIS = (Y: number): number => (A - (1 - p.c) * Y) / p.n;
  const yLM = (M: number): number => (M / p.P + p.h * p.iStar) / p.k;
  if (p.regimen === 'flexible') {
    const Y = yLM(p.M);
    return { Y, e: eIS(Y), M: p.M, eIS, yLM: Y };
  }
  const Y = (A - p.n * p.eFijo) / (1 - p.c);
  const M = p.P * (p.k * Y - p.h * p.iStar); // el banco central ajusta la oferta monetaria para sostener e
  return { Y, e: p.eFijo, M, eIS, yLM: Y };
}
