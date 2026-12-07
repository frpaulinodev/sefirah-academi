// Respaldo: exporta e importa el estado completo con validación estricta de estructura.
// Todo lo importado se reconstruye campo por campo: se descartan claves desconocidas, prototipos
// (__proto__, constructor, prototype), tipos incorrectos, textos demasiado largos y números no finitos.

export const FORMATO = 'sefirah-respaldo';
export const VERSION_RESPALDO = 1;
const R_PROHIBIDAS = new Set(['__proto__', 'constructor', 'prototype']);
const R_LIM = { texto: 20000, corto: 300, rLista: 2000, firma: 600000 };

type Obj = Record<string, unknown>;
const rEsObj = (v: unknown): v is Obj => typeof v === 'object' && v !== null && !Array.isArray(v);
const rNum = (v: unknown, min = -1e15, max = 1e15): number | undefined => (typeof v === 'number' && Number.isFinite(v) && v >= min && v <= max ? v : undefined);
const rTxt = (v: unknown, max = R_LIM.corto): string | undefined => (typeof v === 'string' ? v.slice(0, max) : undefined);
const rClaveOk = (k: string): boolean => !R_PROHIBIDAS.has(k) && k.length <= 120;
const rFechaOk = (v: unknown): string | undefined => (typeof v === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(v) ? v : undefined);

function rMapa<T>(v: unknown, val: (x: unknown) => T | undefined, max = R_LIM.rLista): Record<string, T> {
  const out: Record<string, T> = {};
  if (!rEsObj(v)) return out;
  for (const k of Object.keys(v).slice(0, max)) { if (!rClaveOk(k)) continue; const r = val(v[k]); if (r !== undefined) out[k] = r; }
  return out;
}
function rLista<T>(v: unknown, val: (x: unknown) => T | undefined, max = R_LIM.rLista): T[] {
  return Array.isArray(v) ? v.slice(0, max).map(val).filter((x): x is T => x !== undefined) : [];
}

const vCtl = (v: unknown) => (rEsObj(v) ? { valor: rNum(v.valor, 0, 100) ?? 0, desde: rNum(v.desde, 0) ?? 0, racha: rNum(v.racha, 0, 1000) ?? 0 } : undefined);
const vSrs = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const estado = v.estado === 'aprendiendo' || v.estado === 'repaso' || v.estado === 'reaprendiendo' ? v.estado : undefined;
  const s = rNum(v.s, 0.01, 100000); const d = rNum(v.d, 1, 10); const due = rNum(v.due, 0); const last = rNum(v.last, 0);
  if (!estado || s === undefined || d === undefined || due === undefined || last === undefined) return undefined;
  return { estado, s, d, due, last, reps: rNum(v.reps, 0, 1e6) ?? 0, lapses: rNum(v.lapses, 0, 1e6) ?? 0 };
};
const vAttempt = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const qid = rTxt(v.qid, 60); const materia = rTxt(v.materia, 60); const tema = rTxt(v.tema, 60);
  if (!qid || !materia || !tema || typeof v.ok !== 'boolean') return undefined;
  return { qid, materia, tema, integra: v.integra === true, ok: v.ok, at: rNum(v.at, 0) ?? 0 };
};
const R_TIPOS_NOTA = ['apunte', 'lectura', 'bibliografia', 'nota'];
const vNota = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const id = rTxt(v.id, 60); if (!id) return undefined;
  const f = rEsObj(v.fuente) ? v.fuente : {};
  return {
    id, tipo: R_TIPOS_NOTA.includes(v.tipo as string) ? (v.tipo as string) : 'nota',
    titulo: rTxt(v.titulo, 200) ?? 'Sin título', materia: rTxt(v.materia, 60) ?? '', tema: rTxt(v.tema, 60) ?? '',
    contenido: rTxt(v.contenido, R_LIM.texto) ?? '', etiquetas: rLista(v.etiquetas, (x) => rTxt(x, 40), 20),
    fuente: { autor: rTxt(f.autor, 200) ?? '', anio: rTxt(f.anio, 10) ?? '', titulo: rTxt(f.titulo, 300) ?? '', editorial: rTxt(f.editorial, 200) ?? '', url: /^https?:\/\//i.test(String(f.url ?? '')) ? rTxt(f.url, 500) ?? '' : '' },
    creada: rNum(v.creada, 0) ?? 0, editada: rNum(v.editada, 0) ?? 0, fijada: v.fijada === true,
  };
};
const vInv = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const id = rTxt(v.id, 60); const plantilla = rTxt(v.plantilla, 60); if (!id || !plantilla) return undefined;
  return { id, plantilla, titulo: rTxt(v.titulo, 200) ?? 'Investigación', materia: rTxt(v.materia, 60) ?? '', secciones: rMapa(v.secciones, (x) => rTxt(x, R_LIM.texto), 40), creada: rNum(v.creada, 0) ?? 0, editada: rNum(v.editada, 0) ?? 0 };
};
const vHist = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const semestre = rNum(v.semestre, 1, 12); if (semestre === undefined) return undefined;
  return { semestre, fecha: rNum(v.fecha, 0) ?? 0, seq: rNum(v.seq, 1, 9) ?? 9, materias: rMapa(v.materias, (x) => rNum(x, 0, 100), 40), nota: rTxt(v.nota, 500) ?? '' };
};

const PNG_RE = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
const vPizarra = (v: unknown) => {
  if (!rEsObj(v)) return undefined;
  const id = rTxt(v.id, 60); const img = typeof v.img === 'string' && v.img.length <= 1_500_000 && PNG_RE.test(v.img) ? v.img : undefined;
  if (!id || !img) return undefined;
  return { id, img, titulo: rTxt(v.titulo, 120) ?? 'Pizarra', creada: rNum(v.creada, 0) ?? 0 };
};

export interface ResultadoValidacion { ok: boolean; estado?: Obj; errores: string[]; avisos: string[] }

/** Valida un respaldo (objeto ya parseado). Devuelve un estado limpio listo para usar. */
export function validarRespaldo(entrada: unknown): ResultadoValidacion {
  const errores: string[] = []; const avisos: string[] = [];
  if (!rEsObj(entrada)) return { ok: false, errores: ['El archivo no contiene un objeto JSON.'], avisos };
  if (entrada.formato !== FORMATO) errores.push('No es un respaldo de Sefirah (falta "formato": "sefirah-respaldo").');
  if (rNum(entrada.version, 1, 99) === undefined) errores.push('Falta la versión del respaldo.');
  else if ((entrada.version as number) > VERSION_RESPALDO) errores.push('El respaldo es de una versión más nueva de la app.');
  const d = entrada.datos;
  if (!rEsObj(d)) errores.push('Falta la sección "datos".');
  if (errores.length) return { ok: false, errores, avisos };
  const s = d as Obj;
  const firma = typeof s.firma === 'string' && s.firma.length <= R_LIM.firma && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(s.firma) ? s.firma : '';
  if (s.firma && !firma) avisos.push('La firma no tenía un formato válido y se omitió.');
  const perfil = rEsObj(s.perfil) ? s.perfil : {};
  const estado: Obj = {
    v: 1,
    esquemas: rMapa(s.esquemas, (x) => { const a = rLista(x, (p) => rNum(p, 1, 98), 4); return a.length >= 2 && a.reduce((q, w) => q + w, 0) === 100 ? a : undefined; }),
    corteTema: rMapa(s.corteTema, (x) => rNum(x, 1, 3)),
    fechas: rMapa(s.fechas, rFechaOk),
    mastery: rMapa(s.mastery, (x) => rNum(x, 0, 100)),
    attempts: rLista(s.attempts, vAttempt, 400),
    seq: rNum(s.seq, 1, 9) ?? 9,
    ctl: vCtl(s.ctl) ?? { valor: 0, desde: 0, racha: 0 },
    srs: rMapa(s.srs, vSrs, 5000),
    asc: rMapa(s.asc, (x) => (x === true ? true : undefined)),
    pausaHasta: 0,
    modo: s.modo === 'final' ? 'final' : 'parcial',
    notas: rLista(s.notas, vNota, 1000),
    investigaciones: rLista(s.investigaciones, vInv, 200),
    historial: rLista(s.historial, vHist, 20),
    perfil: { nombre: rTxt(perfil.nombre, 80) ?? '', universidad: rTxt(perfil.universidad, 120) ?? '', semestre: rNum(perfil.semestre, 1, 10) ?? 1 },
    dedicatoria: rTxt(s.dedicatoria, 2000) ?? '',
    firma,
    bienvenida: s.bienvenida === true,
    ajustes: rEsObj(s.ajustes) ? { minPorPregunta: rNum(s.ajustes.minPorPregunta, 1, 20) ?? 6, movimiento: s.ajustes.movimiento !== false, metaDiaria: rNum(s.ajustes.metaDiaria, 5, 200) ?? 15, focoMin: rNum(s.ajustes.focoMin, 10, 90) ?? 25 } : { minPorPregunta: 6, movimiento: true, metaDiaria: 15, focoMin: 25 },
    dias: rMapa(s.dias, (x) => rNum(x, 0, 10000), 2000),
    leidas: rMapa(s.leidas, (x) => rNum(x, 0), 200),
    pomodoros: rMapa(s.pomodoros, (x) => rNum(x, 0, 200), 2000),
    pizarras: rLista(s.pizarras, vPizarra, 12),
  };
  return { ok: true, estado, errores, avisos };
}

export function crearRespaldo(estado: Obj, ahora: number): string {
  return JSON.stringify({ formato: FORMATO, version: VERSION_RESPALDO, exportado: new Date(ahora).toISOString(), datos: estado }, null, 2);
}

/** Parsea texto y valida. Rechaza archivos de más de 25 MB. */
export function importarRespaldo(texto: string): ResultadoValidacion {
  if (texto.length > 25_000_000) return { ok: false, errores: ['El archivo supera 25 MB.'], avisos: [] };
  let obj: unknown;
  try { obj = JSON.parse(texto); } catch (e) { return { ok: false, errores: ['El texto no es JSON válido.'], avisos: [] }; }
  return validarRespaldo(obj);
}
