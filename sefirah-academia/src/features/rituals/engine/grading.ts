// Calificación de respuestas. Acepta formato colombiano (1.200,5), decimal con punto, % y fracciones a/b.
import type { Question } from '../../../domain/models.js';

export function parseNumero(entrada: string): number | null {
  let s = String(entrada).trim().replace(/\s+/g, '').replace(/%$/, '');
  if (s === '') return null;
  if (s.includes('/')) {
    const [a, b] = s.split('/');
    const na = parseNumero(a);
    const nb = parseNumero(b);
    return na === null || nb === null || nb === 0 ? null : na / nb;
  }
  if (s.includes('.') && s.includes(',')) s = s.replace(/\./g, '').replace(',', '.');
  else if (s.includes(',')) s = s.replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(s)) s = s.replace(/\./g, '');
  const x = Number(s);
  return Number.isFinite(x) ? x : null;
}

export function toleranciaDe(q: Question): number {
  return q.tolerancia ?? Math.max(1e-6, Math.abs(q.respuesta) * 0.005);
}

export function calificar(q: Question, respuesta: number | string): boolean {
  if (q.tipo === 'pasos') {
    const x = typeof respuesta === 'number' ? respuesta : parseNumero(respuesta);
    return x !== null && Math.abs(x - q.respuesta) <= toleranciaDe(q) + 1e-12;
  }
  return Number(respuesta) === q.respuesta;
}
