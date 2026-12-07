// Laboratorio econométrico: álgebra lineal, distribuciones y estimadores (MCO, robustos, VI/MC2E, efectos fijos,
// pruebas de Breusch-Pagan, VIF, Durbin-Watson y Dickey-Fuller). Todo en el navegador, sin dependencias.

export type Matriz = number[][];

export const transpuesta = (A: Matriz): Matriz => A[0].map((_, j) => A.map((f) => f[j]));
export function producto(A: Matriz, B: Matriz): Matriz {
  const n = A.length, m = B[0].length, k = B.length;
  const C: Matriz = Array.from({ length: n }, () => new Array(m).fill(0));
  for (let i = 0; i < n; i++) for (let p = 0; p < k; p++) { const a = A[i][p]; if (a !== 0) for (let j = 0; j < m; j++) C[i][j] += a * B[p][j]; }
  return C;
}
/** Inversa por Gauss-Jordan con pivoteo parcial. Lanza error si la matriz es (casi) singular. */
export function inversa(A: Matriz): Matriz {
  const n = A.length;
  const M = A.map((f, i) => [...f, ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0))]);
  const escala = Math.max(1e-300, ...A.map((f) => Math.max(...f.map(Math.abs))));
  for (let c = 0; c < n; c++) {
    let piv = c;
    for (let r = c + 1; r < n; r++) if (Math.abs(M[r][c]) > Math.abs(M[piv][c])) piv = r;
    if (Math.abs(M[piv][c]) < 1e-10 * escala) throw new Error('Matriz singular: hay colinealidad perfecta entre regresores.');
    [M[c], M[piv]] = [M[piv], M[c]];
    const d = M[c][c];
    for (let j = 0; j < 2 * n; j++) M[c][j] /= d;
    for (let r = 0; r < n; r++) if (r !== c) { const f = M[r][c]; if (f !== 0) for (let j = 0; j < 2 * n; j++) M[r][j] -= f * M[c][j]; }
  }
  return M.map((f) => f.slice(n));
}

/* ── distribuciones ── */
export function lnGamma(x: number): number {
  const g = [76.18009172947146, -86.50532032941677, 24.01409824083091, -1.231739572450155, 0.1208650973866179e-2, -0.5395239384953e-5];
  let y = x; const t = x + 5.5 - (x + 0.5) * Math.log(x + 5.5);
  let s = 1.000000000190015; for (const c of g) s += c / ++y;
  return -t + Math.log((2.5066282746310005 * s) / x);
}
function fraccionBeta(a: number, b: number, x: number): number {
  const EPS = 3e-14, FPMIN = 1e-300;
  let c = 1, d = 1 - ((a + b) * x) / (a + 1);
  if (Math.abs(d) < FPMIN) d = FPMIN; d = 1 / d; let h = d;
  for (let m = 1; m <= 300; m++) {
    const m2 = 2 * m;
    let aa = (m * (b - m) * x) / ((a - 1 + m2) * (a + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d; h *= d * c;
    aa = (-(a + m) * (a + b + m) * x) / ((a + m2) * (a + 1 + m2));
    d = 1 + aa * d; if (Math.abs(d) < FPMIN) d = FPMIN; c = 1 + aa / c; if (Math.abs(c) < FPMIN) c = FPMIN; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < EPS) break;
  }
  return h;
}
/** Beta incompleta regularizada I_x(a, b) */
export function betaReg(x: number, a: number, b: number): number {
  if (x <= 0) return 0; if (x >= 1) return 1;
  const bt = Math.exp(lnGamma(a + b) - lnGamma(a) - lnGamma(b) + a * Math.log(x) + b * Math.log(1 - x));
  return x < (a + 1) / (a + b + 2) ? (bt * fraccionBeta(a, b, x)) / a : 1 - (bt * fraccionBeta(b, a, 1 - x)) / b;
}
/** Gamma incompleta regularizada inferior P(a, x) */
export function gammaReg(a: number, x: number): number {
  if (x <= 0) return 0;
  if (x < a + 1) {
    let ap = a, sum = 1 / a, del = sum;
    for (let n = 0; n < 500; n++) { ap++; del *= x / ap; sum += del; if (Math.abs(del) < Math.abs(sum) * 3e-14) break; }
    return sum * Math.exp(-x + a * Math.log(x) - lnGamma(a));
  }
  let b = x + 1 - a, c = 1e300, d = 1 / b, h = d;
  for (let i = 1; i < 500; i++) {
    const an = -i * (i - a); b += 2; d = an * d + b; if (Math.abs(d) < 1e-300) d = 1e-300; c = b + an / c; if (Math.abs(c) < 1e-300) c = 1e-300; d = 1 / d;
    const del = d * c; h *= del; if (Math.abs(del - 1) < 3e-14) break;
  }
  return 1 - Math.exp(-x + a * Math.log(x) - lnGamma(a)) * h;
}
/** p-valor bilateral de la t de Student */
export const pT = (t: number, gl: number): number => (Number.isFinite(t) && gl > 0 ? betaReg(gl / (gl + t * t), gl / 2, 0.5) : NaN);
/** p-valor de cola superior de la F */
export const pF = (f: number, d1: number, d2: number): number => (f > 0 && d1 > 0 && d2 > 0 ? betaReg(d2 / (d2 + d1 * f), d2 / 2, d1 / 2) : NaN);
/** p-valor de cola superior de la chi-cuadrado */
export const pChi2 = (x: number, gl: number): number => (x >= 0 && gl > 0 ? 1 - gammaReg(gl / 2, x / 2) : NaN);
export const estrellas = (p: number): string => (p < 0.01 ? '***' : p < 0.05 ? '**' : p < 0.1 ? '*' : '');

/* ── estimadores ── */
export interface Regresion {
  nombres: string[]; beta: number[]; ee: number[]; t: number[]; p: number[];
  n: number; k: number; gl: number; r2: number; r2adj: number; F: number; pF: number;
  residuos: number[]; ajustados: number[]; sigma2: number; robustos: boolean;
}

/** MCO con constante añadida. `X` son columnas de regresores (sin la constante). */
export function mco(y: number[], X: number[][], nombres: string[], opciones: { robustos?: boolean; constante?: boolean } = {}): Regresion {
  const conCte = opciones.constante !== false;
  const n = y.length;
  if (X.some((c) => c.length !== n)) throw new Error('Todas las variables deben tener el mismo número de observaciones.');
  const cols = conCte ? [new Array(n).fill(1), ...X] : X;
  const k = cols.length;
  if (n <= k) throw new Error(`Se necesitan más observaciones (${n}) que parámetros (${k}).`);
  const Xm: Matriz = Array.from({ length: n }, (_, i) => cols.map((c) => c[i]));
  const Xt = transpuesta(Xm);
  const XtXi = inversa(producto(Xt, Xm));
  const beta = producto(XtXi, producto(Xt, y.map((v) => [v]))).map((f) => f[0]);
  const ajustados = Xm.map((f) => f.reduce((s, v, j) => s + v * beta[j], 0));
  const residuos = y.map((v, i) => v - ajustados[i]);
  const gl = n - k;
  const scr = residuos.reduce((s, e) => s + e * e, 0);
  const ym = y.reduce((s, v) => s + v, 0) / n;
  const sct = y.reduce((s, v) => s + (v - ym) ** 2, 0);
  const sigma2 = scr / gl;
  let V: Matriz;
  if (opciones.robustos) {
    const meat = producto(Xt, Xm.map((f, i) => f.map((v) => v * residuos[i] ** 2)));
    V = producto(producto(XtXi, meat), XtXi).map((f) => f.map((v) => (v * n) / gl)); // HC1
  } else V = XtXi.map((f) => f.map((v) => v * sigma2));
  const ee = V.map((f, j) => Math.sqrt(Math.max(0, f[j])));
  const t = beta.map((b, j) => b / ee[j]);
  const p = t.map((v) => pT(v, gl));
  const r2 = conCte ? (sct > 0 ? 1 - scr / sct : 0) : NaN;
  const r2adj = conCte ? 1 - ((1 - r2) * (n - 1)) / gl : NaN;
  const q = k - (conCte ? 1 : 0);
  const F = conCte && q > 0 && r2 < 1 ? (r2 / q) / ((1 - r2) / gl) : NaN;
  return { nombres: conCte ? ['Constante', ...nombres] : nombres, beta, ee, t, p, n, k, gl, r2, r2adj, F, pF: pF(F, q, gl), residuos, ajustados, sigma2, robustos: !!opciones.robustos };
}

/** Breusch-Pagan (versión LM de Koenker): regresa e² sobre los regresores. */
export function breuschPagan(reg: Regresion, X: number[][]): { LM: number; gl: number; p: number } {
  const e2 = reg.residuos.map((e) => e * e);
  const aux = mco(e2, X, X.map((_, i) => 'x' + i));
  const LM = reg.n * aux.r2;
  return { LM, gl: X.length, p: pChi2(LM, X.length) };
}

export function vif(X: number[][]): number[] {
  if (X.length < 2) return X.map(() => 1);
  return X.map((c, j) => { const r = mco(c, X.filter((_, i) => i !== j), []); return 1 / Math.max(1e-12, 1 - r.r2); });
}

export const durbinWatson = (e: number[]): number => {
  let num = 0; for (let i = 1; i < e.length; i++) num += (e[i] - e[i - 1]) ** 2;
  const den = e.reduce((s, v) => s + v * v, 0);
  return den > 0 ? num / den : NaN;
};

/** Variables instrumentales (MC2E): una variable endógena `x`, instrumentos `Z`, exógenas `W`. */
export function mc2e(y: number[], x: number[], Z: number[][], W: number[][] = [], nombreX = 'x'): Regresion & { Fprimera: number } {
  const primera = mco(x, [...Z, ...W], [...Z.map((_, i) => 'z' + i), ...W.map((_, i) => 'w' + i)]);
  const sinZ = W.length ? mco(x, W, W.map((_, i) => 'w' + i)) : null;
  const scrR = sinZ ? sinZ.residuos.reduce((s, e) => s + e * e, 0) : x.reduce((s, v, _, a) => s + (v - a.reduce((q, w) => q + w, 0) / a.length) ** 2, 0);
  const scrU = primera.residuos.reduce((s, e) => s + e * e, 0);
  const Fprimera = ((scrR - scrU) / Z.length) / (scrU / primera.gl);
  const xhat = primera.ajustados;
  const seg = mco(y, [xhat, ...W], [nombreX, ...W.map((_, i) => 'w' + i)]);
  // errores estándar correctos: residuos con la x original
  const n = y.length;
  const Xo = Array.from({ length: n }, (_, i) => [1, x[i], ...W.map((c) => c[i])]);
  const u = y.map((v, i) => v - Xo[i].reduce((s, a, j) => s + a * seg.beta[j], 0));
  const sigma2 = u.reduce((s, e) => s + e * e, 0) / seg.gl;
  const Xh = Array.from({ length: n }, (_, i) => [1, xhat[i], ...W.map((c) => c[i])]);
  const V = inversa(producto(transpuesta(Xh), Xh));
  const ee = V.map((f, j) => Math.sqrt(f[j] * sigma2));
  const t = seg.beta.map((b, j) => b / ee[j]);
  return { ...seg, ee, t, p: t.map((v) => pT(v, seg.gl)), residuos: u, sigma2, Fprimera };
}

/** Efectos fijos por transformación within. `grupo` identifica a cada unidad. */
export function efectosFijos(y: number[], X: number[][], grupo: (string | number)[], nombres: string[]): Regresion {
  const unidades = [...new Set(grupo)];
  const demean = (v: number[]): number[] => {
    const med = new Map<string | number, number>();
    for (const u of unidades) { const idx = grupo.map((g, i) => (g === u ? i : -1)).filter((i) => i >= 0); med.set(u, idx.reduce((s, i) => s + v[i], 0) / idx.length); }
    return v.map((x, i) => x - (med.get(grupo[i]) as number));
  };
  const r = mco(demean(y), X.map(demean), nombres, { constante: false });
  // corrige grados de libertad por las N medias estimadas
  const gl = r.n - unidades.length - r.k;
  const scr = r.residuos.reduce((s, e) => s + e * e, 0);
  const factor = Math.sqrt(r.gl / gl);
  const ee = r.ee.map((e) => e * factor);
  const t = r.beta.map((b, j) => b / ee[j]);
  const yd = demean(y); const sct = yd.reduce((s, v) => s + v * v, 0);
  return { ...r, ee, t, p: t.map((v) => pT(v, gl)), gl, sigma2: scr / gl, r2: sct > 0 ? 1 - scr / sct : 0, r2adj: NaN, F: NaN, pF: NaN };
}

/** Dickey-Fuller con constante: Δy_t = a + ρ·y_{t−1} + e. Valor crítico al 5% ≈ −2.86. */
export function dickeyFuller(y: number[]): { t: number; rho: number; critico5: number; raizUnitaria: boolean } {
  const dy = y.slice(1).map((v, i) => v - y[i]);
  const r = mco(dy, [y.slice(0, -1)], ['y_{t-1}']);
  const t = r.t[1];
  return { t, rho: r.beta[1], critico5: -2.86, raizUnitaria: t > -2.86 };
}

/* ── generadores de datos ── */
export function rng(semilla: number): () => number {
  let a = semilla >>> 0;
  return () => { a = (a + 0x6d2b79f5) >>> 0; let t = a; t = Math.imul(t ^ (t >>> 15), t | 1); t ^= t + Math.imul(t ^ (t >>> 7), t | 61); return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
export function normal(r: () => number): () => number {
  return () => { const u = Math.max(1e-12, r()); return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * r()); };
}
