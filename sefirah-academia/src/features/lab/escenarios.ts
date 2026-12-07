// Escenarios simulados del laboratorio, con números de contexto colombiano. Semilla fija = resultados reproducibles.
import { rng, normal } from './econometria.js';

export interface Datos { columnas: Record<string, number[]>; grupo?: string[]; tiempo?: number[] }

/** Salarios y educación: ln(salario) = b0 + b1·educ + e. Con `hetero`, la varianza crece con la educación. */
export function datosSalarios(o: { n: number; b0: number; b1: number; ruido: number; hetero: boolean; semilla: number }): Datos {
  const r = rng(o.semilla); const z = normal(r);
  const educ: number[] = []; const lnw: number[] = [];
  for (let i = 0; i < o.n; i++) {
    const e = Math.round(5 + r() * 15);
    const sd = o.hetero ? o.ruido * (0.2 + (e - 5) / 7.5) : o.ruido;
    educ.push(e); lnw.push(o.b0 + o.b1 * e + sd * z());
  }
  return { columnas: { 'ln_salario': lnw, 'educacion': educ } };
}

/** Multicolinealidad: experiencia correlacionada con educación con correlación ρ. */
export function datosColineales(o: { n: number; rho: number; semilla: number }): Datos {
  const r = rng(o.semilla); const z = normal(r);
  const educ: number[] = []; const exp: number[] = []; const lnw: number[] = [];
  for (let i = 0; i < o.n; i++) {
    const z1 = z(); const z2 = z();
    const e = 12 + 3 * z1; const x = 10 + 5 * (o.rho * z1 + Math.sqrt(1 - o.rho * o.rho) * z2);
    educ.push(e); exp.push(x); lnw.push(13 + 0.08 * e + 0.03 * x + 0.3 * z());
  }
  return { columnas: { 'ln_salario': lnw, 'educacion': educ, 'experiencia': exp } };
}

/** Endogeneidad: la habilidad (no observada) sube educación y salario. Instrumento: distancia a la universidad. */
export function datosEndogeneidad(o: { n: number; sesgo: number; fuerza: number; semilla: number }): Datos {
  const r = rng(o.semilla); const z = normal(r);
  const educ: number[] = []; const dist: number[] = []; const lnw: number[] = [];
  for (let i = 0; i < o.n; i++) {
    const hab = z(); const d = 2 + r() * 48;
    const e = 16 - o.fuerza * 0.12 * d + 1.5 * hab + z();
    educ.push(e); dist.push(d); lnw.push(13 + 0.08 * e + o.sesgo * hab + 0.25 * z());
  }
  return { columnas: { 'ln_salario': lnw, 'educacion': educ, 'distancia_km': dist } };
}

export const DEPARTAMENTOS = ['Antioquia', 'Atlántico', 'Bogotá D.C.', 'Bolívar', 'Boyacá', 'Caldas', 'Cauca', 'Cundinamarca', 'Huila', 'Meta', 'Nariño', 'Santander', 'Tolima', 'Valle del Cauca'];
/** Panel departamentos × años: el efecto fijo de cada departamento está correlacionado con x. */
export function datosPanel(o: { N: number; T: number; beta: number; correlacion: number; semilla: number }): Datos {
  const r = rng(o.semilla); const z = normal(r);
  const y: number[] = []; const x: number[] = []; const g: string[] = []; const t: number[] = [];
  for (let i = 0; i < o.N; i++) {
    const alfa = 2 * z();
    for (let a = 0; a < o.T; a++) {
      const xi = 5 + o.correlacion * alfa + z();
      x.push(xi); y.push(10 + alfa + o.beta * xi + 0.5 * z()); g.push(DEPARTAMENTOS[i % DEPARTAMENTOS.length]); t.push(2015 + a);
    }
  }
  return { columnas: { 'y': y, 'x': x }, grupo: g, tiempo: t };
}

/** Series de tiempo: dos caminatas aleatorias independientes (regresión espuria) o cointegradas. */
export function datosSeries(o: { T: number; cointegradas: boolean; semilla: number }): Datos {
  const r = rng(o.semilla); const z = normal(r);
  const x: number[] = []; const y: number[] = []; let xa = 100; let ya = 100;
  for (let i = 0; i < o.T; i++) {
    xa += z(); ya += z();
    x.push(xa); y.push(o.cointegradas ? 20 + 0.8 * xa + z() : ya);
  }
  return { columnas: { 'y': y, 'x': x }, tiempo: x.map((_, i) => i + 1) };
}

/** Lee un CSV numérico (coma, punto y coma o tabulador; decimal con punto o coma). */
export function leerCSV(texto: string, maxFilas = 5000, maxCols = 12): { columnas: Record<string, number[]>; errores: string[] } {
  const errores: string[] = [];
  const lineas = String(texto).replace(/\r/g, '').split('\n').map((l) => l.trim()).filter(Boolean);
  if (lineas.length < 3) return { columnas: {}, errores: ['Pega un encabezado y al menos dos filas de datos.'] };
  const sep = lineas[0].includes('\t') ? '\t' : lineas[0].includes(';') ? ';' : ',';
  const enc = lineas[0].split(sep).map((h, i) => h.trim().replace(/[^\p{L}\p{N}_ .-]/gu, '').slice(0, 40) || `col${i + 1}`);
  if (enc.length > maxCols) errores.push(`Máximo ${maxCols} columnas.`);
  if (lineas.length - 1 > maxFilas) errores.push(`Máximo ${maxFilas} filas.`);
  if (new Set(enc).size !== enc.length) errores.push('Hay nombres de columna repetidos.');
  const columnas: Record<string, number[]> = Object.create(null);
  enc.forEach((h) => { columnas[h] = []; });
  lineas.slice(1, maxFilas + 1).forEach((l, fi) => {
    const celdas = l.split(sep);
    if (celdas.length !== enc.length) { errores.push(`Fila ${fi + 2}: tiene ${celdas.length} valores y se esperaban ${enc.length}.`); return; }
    celdas.forEach((c, j) => {
      const s = sep === ',' ? c.trim() : c.trim().replace(',', '.');
      const v = Number(s);
      if (!Number.isFinite(v)) errores.push(`Fila ${fi + 2}, columna ${enc[j]}: «${c.slice(0, 20)}» no es un número.`);
      columnas[enc[j]].push(v);
    });
  });
  return { columnas: { ...columnas }, errores: errores.slice(0, 8) };
}
