import { test } from 'node:test';
import assert from 'node:assert/strict';
import { programar, previsualizar, intervaloDias, retenibilidad, DIA, calificacionDeRespuesta } from '../build/features/review/fsrs.js';
import { mercado, consumidor, islm, ISLM_BASE, oada, OADA_BASE, phillips, monopolio, mundellFleming, MF_BASE } from '../build/features/blasphemy/models.js';

const T0 = Date.UTC(2026, 11, 7);
const cerca = (a, b, tol = 1e-6) => assert.ok(Math.abs(a - b) <= tol, `${a} ≈ ${b}`);

test('FSRS: con retención 90% el intervalo es la estabilidad', () => {
  assert.equal(intervaloDias(10), 10);
  cerca(retenibilidad(10, 10), 0.9, 1e-9);
});

test('FSRS: carta nueva — Otra vez < Difícil ≤ Bien ≤ Fácil', () => {
  const p = previsualizar(null, T0);
  assert.equal(p[1], 10 * 60000);
  assert.ok(p[2] <= p[3] && p[3] < p[4] && p[1] < p[2]);
  assert.equal(programar(null, 3, T0).due - T0, 4 * DIA); // S0(Bien) = 3.71 → 4 días
});

test('FSRS: repasos acertados a tiempo alargan el intervalo; un olvido lo recorta', () => {
  let c = programar(null, 3, T0); let ahora = T0; const ints = [];
  for (let i = 0; i < 5; i++) { ahora = c.due; c = programar(c, 3, ahora); ints.push(Math.round((c.due - ahora) / DIA)); }
  for (let i = 1; i < ints.length; i++) assert.ok(ints[i] > ints[i - 1] || ints[i] === 365, ints.join(','));
  const antes = c.s; const f = programar(c, 1, c.due);
  assert.ok(f.s < antes); assert.equal(f.lapses, 1); assert.equal(f.estado, 'reaprendiendo');
  assert.ok(f.d >= 1 && f.d <= 10);
  for (const g of [1, 2, 3, 4]) { const x = programar(c, g, c.due); assert.ok(x.d >= 1 && x.d <= 10); }
});

test('FSRS: calificación automática de preguntas', () => {
  assert.equal(calificacionDeRespuesta(false, 0), 1);
  assert.equal(calificacionDeRespuesta(true, 1), 2);
  assert.equal(calificacionDeRespuesta(true, 0), 3);
});

test('mercado: coincide con el banco (impuesto 10)', () => {
  const sin = mercado({ a: 100, b: 2, c: 20, d: 2, t: 0 });
  assert.equal(sin.P, 20); assert.equal(sin.Q, 60); assert.equal(sin.EC, 900);
  cerca(sin.EP, 0.5 * 60 * (20 - (-10))); // oferta corta el eje P en −10
  const con = mercado({ a: 100, b: 2, c: 20, d: 2, t: 10 });
  assert.equal(con.P, 25); assert.equal(con.Ps, 15); assert.equal(con.Q, 50); assert.equal(con.PIE, 50); assert.equal(con.recaudo, 500);
  cerca(sin.EC + sin.EP, con.EC + con.EP + con.recaudo + con.PIE);
});

test('consumidor Cobb-Douglas: coincide con el banco', () => {
  const r = consumidor({ alfa: 0.5, M: 100, px: 2, py: 5 });
  assert.equal(r.x, 25); assert.equal(r.y, 10);
  cerca(r.indiferencia(r.U, r.x), r.y);
});

test('IS-LM: equilibrio y efecto de política', () => {
  const b = islm(ISLM_BASE); assert.equal(b.Y, 1200); cerca(b.i, 2); cerca(b.iIS(b.Y), b.i);
  const g = islm({ ...ISLM_BASE, G: 300 }); assert.ok(g.Y > b.Y && g.i > b.i);
  const m = islm({ ...ISLM_BASE, M: 500 }); assert.ok(m.Y > b.Y && m.i < b.i);
  assert.ok(g.Y - b.Y < 100 * g.multiplicador, 'el desplazamiento parcial reduce el efecto');
});

test('OA-DA: choque de oferta produce estanflación', () => {
  const b = oada(OADA_BASE); assert.equal(b.Y, 100); assert.equal(b.P, 100);
  const s = oada({ ...OADA_BASE, s: 10 }); assert.ok(s.P > b.P && s.Y < b.Y);
  const d = oada({ ...OADA_BASE, a: 160 }); assert.ok(d.P > b.P && d.Y > b.Y);
});

test('Phillips y monopolio', () => {
  const f = phillips({ pe: 3, beta: 0.5, un: 10 }); assert.equal(f(10), 3); assert.equal(f(8), 4);
  const m = monopolio({ a: 100, b: 1, c: 20 }); assert.equal(m.Qm, 40); assert.equal(m.Pm, 60); assert.equal(m.Qc, 80); assert.equal(m.PIE, 800);
});

test('Mundell-Fleming: fiscal ineficaz con flexible, monetaria ineficaz con fijo', () => {
  const b = mundellFleming(MF_BASE); assert.equal(b.Y, 1200); assert.equal(b.e, 100);
  const fiscalFlex = mundellFleming({ ...MF_BASE, G: 300 }); assert.equal(fiscalFlex.Y, 1200); assert.ok(fiscalFlex.e > 100);
  const monFlex = mundellFleming({ ...MF_BASE, M: 500 }); assert.ok(monFlex.Y > 1200 && monFlex.e < 100);
  const fijo = { ...MF_BASE, regimen: 'fijo' };
  assert.equal(mundellFleming(fijo).Y, 1200);
  assert.equal(mundellFleming({ ...fijo, M: 500 }).Y, 1200, 'con tipo fijo M no mueve Y');
  assert.equal(mundellFleming({ ...fijo, G: 300 }).Y, 1600, 'con tipo fijo la fiscal tiene multiplicador pleno');
});
