import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mco, pT, pF, pChi2, mc2e, efectosFijos, dickeyFuller, vif, breuschPagan, durbinWatson, inversa } from '../build/features/lab/econometria.js';
import { datosSalarios, datosColineales, datosEndogeneidad, datosPanel, datosSeries, leerCSV } from '../build/features/lab/escenarios.js';
import { validarRespaldo, importarRespaldo, crearRespaldo } from '../build/features/backup/respaldo.js';
import { PLANTILLAS, avanceInvestigacion, resumenInvestigacion, apa } from '../build/features/grimorio/plantillas.js';
import { pistaKlein, fraseDelDia, KLEIN_POR_TEMA } from '../build/features/tutor/klein.js';
import { MATERIAS } from '../build/domain/curriculum/curriculum.js';
const cerca = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test('distribuciones: valores críticos conocidos', () => {
  cerca(pT(1.959964, 1e7), 0.05, 1e-4); cerca(pT(2.228139, 10), 0.05, 1e-5); cerca(pChi2(3.841459, 1), 0.05, 1e-5);
  cerca(pF(3.31583, 2, 30), 0.05, 1e-4); cerca(pChi2(5.991465, 2), 0.05, 1e-5); cerca(pT(0, 5), 1, 1e-12);
});

test('MCO: ejemplo de libro', () => {
  const r = mco([2, 4, 5, 4, 5], [[1, 2, 3, 4, 5]], ['x']);
  cerca(r.beta[0], 2.2, 1e-10); cerca(r.beta[1], 0.6, 1e-10); cerca(r.r2, 0.6, 1e-10);
  cerca(r.ee[1], Math.sqrt(0.08), 1e-10); cerca(r.t[1], 0.6 / Math.sqrt(0.08), 1e-9); cerca(r.p[1], 0.1240, 5e-4);
  cerca(r.F, r.t[1] ** 2, 1e-9);
  assert.throws(() => mco([1, 2, 3, 4], [[1, 2, 3, 4], [2, 4, 6, 8]], ['a', 'b']), /colinealidad perfecta/);
  assert.throws(() => mco([1, 2], [[1, 2]], ['x']), /más observaciones/);
  assert.throws(() => inversa([[0, 0], [0, 0]]));
});

test('escenario salarios: recupera b1 y detecta heterocedasticidad', () => {
  const homo = datosSalarios({ n: 800, b0: 13, b1: 0.08, ruido: 0.3, hetero: false, semilla: 7 });
  const r = mco(homo.columnas.ln_salario, [homo.columnas.educacion], ['educacion']);
  cerca(r.beta[1], 0.08, 0.01);
  const het = datosSalarios({ n: 800, b0: 13, b1: 0.08, ruido: 0.3, hetero: true, semilla: 7 });
  const rh = mco(het.columnas.ln_salario, [het.columnas.educacion], ['educacion']);
  assert.ok(breuschPagan(rh, [het.columnas.educacion]).p < 0.01);
  assert.ok(breuschPagan(r, [homo.columnas.educacion]).p > 0.01);
  const rob = mco(het.columnas.ln_salario, [het.columnas.educacion], ['educacion'], { robustos: true });
  assert.equal(rob.beta[1], rh.beta[1]); assert.notEqual(rob.ee[1], rh.ee[1]);
});

test('multicolinealidad: VIF alto con ρ = 0,95', () => {
  const d = datosColineales({ n: 300, rho: 0.95, semilla: 3 });
  const v = vif([d.columnas.educacion, d.columnas.experiencia]);
  assert.ok(v[0] > 5 && v[1] > 5, v.join());
  const b = datosColineales({ n: 300, rho: 0.1, semilla: 3 });
  assert.ok(vif([b.columnas.educacion, b.columnas.experiencia])[0] < 1.5);
});

test('endogeneidad: MCO sesgado hacia arriba, VI cerca del verdadero 0,08', () => {
  const d = datosEndogeneidad({ n: 4000, sesgo: 0.15, fuerza: 1, semilla: 11 });
  const ols = mco(d.columnas.ln_salario, [d.columnas.educacion], ['educacion']);
  const iv = mc2e(d.columnas.ln_salario, d.columnas.educacion, [d.columnas.distancia_km], [], 'educacion');
  assert.ok(ols.beta[1] > 0.1, String(ols.beta[1]));
  cerca(iv.beta[1], 0.08, 0.02); assert.ok(iv.Fprimera > 10, String(iv.Fprimera));
});

test('panel: efectos fijos corrigen el sesgo del MCO agrupado', () => {
  const d = datosPanel({ N: 14, T: 10, beta: 0.5, correlacion: 1.5, semilla: 5 });
  const pooled = mco(d.columnas.y, [d.columnas.x], ['x']);
  const fe = efectosFijos(d.columnas.y, [d.columnas.x], d.grupo, ['x']);
  assert.ok(Math.abs(pooled.beta[1] - 0.5) > 0.3); cerca(fe.beta[0], 0.5, 0.1);
  assert.equal(fe.gl, 140 - 14 - 1);
});

test('series: regresión espuria y Dickey-Fuller', () => {
  const s = datosSeries({ T: 200, cointegradas: false, semilla: 2 });
  assert.ok(dickeyFuller(s.columnas.y).raizUnitaria);
  const r = mco(s.columnas.y, [s.columnas.x], ['x']);
  assert.ok(durbinWatson(r.residuos) < 1, 'residuos muy autocorrelacionados');
  const c = datosSeries({ T: 200, cointegradas: true, semilla: 2 });
  const rc = mco(c.columnas.y, [c.columnas.x], ['x']);
  assert.ok(!dickeyFuller(rc.residuos).raizUnitaria, 'residuos estacionarios si hay cointegración');
});

test('CSV: separadores, decimales y errores', () => {
  const a = leerCSV('y;x\n1,5;2\n2,5;3\n3;4');
  assert.deepEqual(a.columnas.y, [1.5, 2.5, 3]); assert.equal(a.errores.length, 0);
  const b = leerCSV('y,x\n1,2\n2,abc\n3,4'); assert.match(b.errores[0], /no es un número/);
  const c = leerCSV('<script>,x\n1,2\n2,3'); assert.ok(!Object.keys(c.columnas).some((k) => k.includes('<')));
});

test('respaldo: ida y vuelta, y rechazo de datos peligrosos', () => {
  const estado = { v: 1, seq: 7, mastery: { 'micro.mercado': 80 }, notas: [{ id: 'n1', tipo: 'apunte', titulo: 'Elasticidad', contenido: 'texto $x$', etiquetas: ['a'], fuente: { url: 'javascript:alert(1)' } }], firma: 'data:image/png;base64,iVBORw0KGgo=', perfil: { semestre: 3 } };
  const r = importarRespaldo(crearRespaldo(estado, 0));
  assert.ok(r.ok); assert.equal(r.estado.seq, 7); assert.equal(r.estado.notas[0].titulo, 'Elasticidad');
  assert.equal(r.estado.notas[0].fuente.url, '', 'URL no http descartada'); assert.equal(r.estado.firma, estado.firma);
  const malo = importarRespaldo('{"formato":"sefirah-respaldo","version":1,"datos":{"__proto__":{"x":1},"mastery":{"__proto__":5,"a.b":500,"c.d":50},"seq":42,"firma":"data:text/html,<script>"}}');
  assert.ok(malo.ok); assert.equal({}.x, undefined); assert.deepEqual(malo.estado.mastery, { 'c.d': 50 }); assert.equal(malo.estado.seq, 9); assert.equal(malo.estado.firma, '');
  assert.ok(!importarRespaldo('no es json').ok); assert.ok(!importarRespaldo('{"datos":{}}').ok);
  assert.ok(!importarRespaldo('{"formato":"sefirah-respaldo","version":9,"datos":{}}').ok);
  assert.ok(!validarRespaldo([]).ok);
});

test('plantillas, APA y Klein', () => {
  assert.equal(PLANTILLAS.length, 5);
  const p = PLANTILLAS[0];
  assert.equal(avanceInvestigacion({}, p), 0);
  assert.equal(avanceInvestigacion({ pregunta: 'x'.repeat(50) }, p), 10);
  assert.equal(resumenInvestigacion({ pregunta: 'Primera idea. Segunda.' }, p)[0].idea, 'Primera idea.');
  assert.equal(apa({ autor: 'DANE', anio: '2024', titulo: 'GEIH', editorial: '', url: '' }), 'DANE (2024). GEIH.');
  for (const m of MATERIAS) for (const t of m.temas) assert.ok(KLEIN_POR_TEMA[`${m.id}.${t.id}`]?.length >= 2, `${m.id}.${t.id}`);
  assert.notEqual(pistaKlein('micro', 'mercado', 0), pistaKlein('micro', 'mercado', 1));
  assert.ok(fraseDelDia(1, 0).startsWith('Primer año')); assert.ok(fraseDelDia(10, 0).startsWith('Quinto año'));
});
