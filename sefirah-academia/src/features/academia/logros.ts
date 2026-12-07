// Logros: se calculan a partir del estado guardado; no hay contadores aparte que se puedan desincronizar.

export interface EstadoLogros {
  attempts: { ok: boolean }[]; seq: number; dias: Record<string, number>; leidas: Record<string, number>;
  notas: unknown[]; investigaciones: unknown[]; pizarras: unknown[]; srs: Record<string, { due: number }>; pomodoros: Record<string, number>;
}
export interface Logro { id: string; nombre: string; descripcion: string; cumple: (s: EstadoLogros, totalLecciones: number) => boolean }

/** Días seguidos con actividad terminando hoy (o ayer, si hoy aún no hay). `hoy` en formato YYYY-MM-DD. */
export function racha(dias: Record<string, number>, hoy: string): number {
  const d = new Date(hoy + 'T12:00:00');
  const clave = (x: Date): string => `${x.getFullYear()}-${String(x.getMonth() + 1).padStart(2, '0')}-${String(x.getDate()).padStart(2, '0')}`;
  if (!dias[clave(d)]) d.setDate(d.getDate() - 1);
  let n = 0;
  while (dias[clave(d)] > 0) { n++; d.setDate(d.getDate() - 1); }
  return n;
}
const maxRacha = (dias: Record<string, number>): number => {
  const fechas = Object.keys(dias).filter((k) => dias[k] > 0).sort();
  let mejor = 0, actual = 0, prev = '';
  for (const f of fechas) {
    const esperado = prev ? new Date(new Date(prev + 'T12:00:00').getTime() + 864e5).toISOString().slice(0, 10) : '';
    actual = f === esperado ? actual + 1 : 1; mejor = Math.max(mejor, actual); prev = f;
  }
  return mejor;
};

export const LOGROS: Logro[] = [
  { id: 'primer-paso', nombre: 'Primer paso en la niebla', descripcion: 'Responde tu primera pregunta.', cumple: (s) => s.attempts.length >= 1 },
  { id: 'diez-aciertos', nombre: 'Diez certezas', descripcion: 'Acumula 10 aciertos.', cumple: (s) => s.attempts.filter((a) => a.ok).length >= 10 },
  { id: 'cien', nombre: 'Cien rituales', descripcion: 'Responde 100 preguntas.', cumple: (s) => s.attempts.length >= 100 },
  { id: 'racha-3', nombre: 'Constancia', descripcion: 'Estudia 3 días seguidos.', cumple: (s) => maxRacha(s.dias) >= 3 },
  { id: 'racha-7', nombre: 'Una semana sin soltar el hilo', descripcion: 'Estudia 7 días seguidos.', cumple: (s) => maxRacha(s.dias) >= 7 },
  { id: 'ascenso', nombre: 'Primera poción digerida', descripcion: 'Asciende a la Secuencia 8.', cumple: (s) => s.seq <= 8 },
  { id: 'secuencia-5', nombre: 'Guardián del Equilibrio', descripcion: 'Llega a la Secuencia 5.', cumple: (s) => s.seq <= 5 },
  { id: 'primera-leccion', nombre: 'Primera lección', descripcion: 'Marca una lección como entendida.', cumple: (s) => Object.keys(s.leidas).length >= 1 },
  { id: 'diez-lecciones', nombre: 'Lectora del Castillo', descripcion: 'Entiende 10 lecciones.', cumple: (s) => Object.keys(s.leidas).length >= 10 },
  { id: 'todas-lecciones', nombre: 'Biblioteca completa', descripcion: 'Entiende todas las lecciones.', cumple: (s, total) => total > 0 && Object.keys(s.leidas).length >= total },
  { id: 'escriba', nombre: 'Escriba del Grimorio', descripcion: 'Crea tu primera nota.', cumple: (s) => s.notas.length >= 1 },
  { id: 'investigadora', nombre: 'Investigadora', descripcion: 'Empieza una investigación.', cumple: (s) => s.investigaciones.length >= 1 },
  { id: 'pizarra', nombre: 'Tiza dorada', descripcion: 'Guarda tu primera pizarra.', cumple: (s) => s.pizarras.length >= 1 },
  { id: 'concentracion', nombre: 'Mente enfocada', descripcion: 'Completa 4 bloques de concentración.', cumple: (s) => Object.values(s.pomodoros).reduce((a, b) => a + b, 0) >= 4 },
];

export const logrosObtenidos = (s: EstadoLogros, totalLecciones: number): string[] => LOGROS.filter((l) => l.cumple(s, totalLecciones)).map((l) => l.id);
