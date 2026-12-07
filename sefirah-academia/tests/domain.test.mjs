import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { digestionParcial, digestionFinal, digestionMateria, actualizarDominio } from '../build/features/progression/digestion.js';
import { buildSimulacroFinal, buildSimulacroParcial, filtrar } from '../build/features/rituals/engine/examBuilder.js';
import { parseNumero, calificar } from '../build/features/rituals/engine/grading.js';
import { evaluacionesDe, registrarRespuesta, controlActual, ascender, esquemaValido } from '../build/features/progression/progression.js';
import { MATERIAS } from '../build/domain/curriculum/curriculum.js';

const BANCO = readdirSync('src/data/seed/questions').flatMap((f) => JSON.parse(readFileSync(`src/data/seed/questions/${f}`, 'utf8')));
const seeded = (s = 42) => () => ((s = (s * 16807) % 2147483647) / 2147483647);
const fechas = {};
const micro = MATERIAS.find((m) => m.id === 'micro');
const [p1, p2, final] = evaluacionesDe(micro, { pesos: [30, 30, 40] }, fechas);

test('esquema 30/30/40: dos parciales y un final que cubre todos los temas', () => {
  assert.equal(p1.tipo, 'parcial'); assert.equal(p1.peso, 30);
  assert.deepEqual(p1.temas, ['mercado', 'consumidor']);
  assert.deepEqual(p2.temas, ['firma', 'bienestar']);
  assert.equal(final.tipo, 'final'); assert.equal(final.peso, 40); assert.equal(final.temas.length, 4);
  assert.ok(esquemaValido({ pesos: [30, 30, 40] }));
  assert.ok(!esquemaValido({ pesos: [30, 30, 30] }));
  const dos = evaluacionesDe(micro, { pesos: [50, 50] }, fechas);
  assert.equal(dos.length, 2); assert.equal(dos[0].temas.length, 4, 'con 2 cortes, el único parcial recibe todos los temas');
  const reasignado = evaluacionesDe(micro, { pesos: [30, 30, 40] }, fechas, { 'micro.bienestar': 1 });
  assert.ok(reasignado[0].temas.includes('bienestar'));
});

test('parcial: nunca 100% si un tema requerido está bajo 70', () => {
  assert.equal(digestionParcial(p1, { 'micro.mercado': 100, 'micro.consumidor': 69 }).valor < 100, true);
  const casi = digestionParcial({ ...p1, temas: Array.from({ length: 200 }, (_, i) => 't' + i) },
    Object.fromEntries(Array.from({ length: 200 }, (_, i) => [`micro.t${i}`, i === 0 ? 0 : 100])));
  assert.equal(casi.valor, 99, 'el tope de 99 aplica aun si el promedio redondea a 100');
  assert.deepEqual(casi.bloqueos, ['t0']);
  const ok = digestionParcial(p1, { 'micro.mercado': 100, 'micro.consumidor': 100 });
  assert.equal(ok.valor, 100); assert.ok(ok.lista);
  assert.equal(digestionParcial(p1, {}).valor, 0);
});

const todo100 = Object.fromEntries(micro.temas.map((t) => [`micro.${t.id}`, 100]));
const intentos = (n, ok) => Array.from({ length: n }, (_, i) => ({ qid: 'x' + i, materia: 'micro', tema: 'mercado', integra: true, ok: ok(i), at: i }));

test('final: 70% temas + 30% integradoras, y manejo sin integradoras respondidas', () => {
  const sin = digestionFinal(final, todo100, [], true);
  assert.equal(sin.valor, 70); assert.equal(sin.integradoras, null); assert.match(sin.nota, /30% integrador está en 0/);
  const una = digestionFinal(final, todo100, intentos(1, () => true), true);
  assert.equal(una.valor, 76, 'un acierto aislado cuenta como 1/5, no como 100%');
  const cinco = digestionFinal(final, todo100, intentos(5, () => true), true);
  assert.equal(cinco.valor, 100); assert.ok(cinco.lista);
  const mitad = digestionFinal(final, todo100, intentos(10, (i) => i % 2 === 0), true);
  assert.equal(mitad.valor, 85);
  const otraMateria = digestionFinal(final, todo100, intentos(5, () => true).map((a) => ({ ...a, materia: 'macro' })), true);
  assert.equal(otraMateria.valor, 70, 'solo cuentan integradoras de la misma materia');
  const bloqueo = digestionFinal(final, { ...todo100, 'micro.firma': 60 }, intentos(5, () => true), true);
  assert.ok(bloqueo.valor < 100); assert.deepEqual(bloqueo.bloqueos, ['firma']);
  const bancoSin = digestionFinal(final, todo100, [], false);
  assert.equal(bancoSin.valor, 100, 'sin integradoras en el banco, el 100% sale de los temas');
});

test('digestión global de la materia pondera por cortes', () => {
  assert.equal(digestionMateria([{ peso: 30, valor: 100 }, { peso: 30, valor: 50 }, { peso: 40, valor: 0 }]), 45);
});

test('dominio: errores restan, revelar pasos reduce lo ganado', () => {
  assert.equal(actualizarDominio(50, false, 2, 0), 38);
  assert.equal(actualizarDominio(0, true, 1, 0), 30);
  assert.equal(actualizarDominio(0, true, 1, 2), 14);
  assert.equal(actualizarDominio(95, true, 3, 0), 100);
});

test('simulacro final: al menos 30% integradoras, priorizadas', () => {
  for (const m of MATERIAS) {
    const ev = evaluacionesDe(m, { pesos: [30, 30, 40] }, fechas).at(-1);
    for (const n of [5, 10, 20]) {
      for (let s = 1; s < 30; s++) {
        const sim = buildSimulacroFinal(BANCO, ev, n, seeded(s));
        const ids = sim.preguntas.map((q) => q.id);
        assert.equal(new Set(ids).size, ids.length, 'sin repetidas');
        assert.ok(sim.cumpleMinimo, `${m.id} n=${n}`);
        assert.ok(sim.integradoras / sim.preguntas.length >= 0.3, `${m.id} n=${n}: ${sim.integradoras}/${sim.preguntas.length}`);
        assert.ok(sim.preguntas.every((q) => q.materia === m.id && q.evaluacion !== 'parcial'));
      }
    }
  }
});

test('simulacro final: reporta faltante si el banco no alcanza el 30%', () => {
  const pocas = BANCO.filter((q) => q.materia === 'micro' && (!q.integra || q.id === 'mi-11'));
  const sim = buildSimulacroFinal(pocas, final, 10, seeded(3));
  assert.equal(sim.preguntas.length, 5, 'acorta hasta el mínimo de 5');
  assert.equal(sim.objetivoIntegr, 2); assert.equal(sim.integradoras, 1); assert.equal(sim.cumpleMinimo, false);
});

test('simulacro final: acorta antes que bajar del 30%', () => {
  const sim = buildSimulacroFinal(BANCO, final, 20, seeded(5)); // micro: 13 en el pool, 3 integradoras
  assert.equal(sim.preguntas.length, 10); assert.equal(sim.integradoras, 3); assert.ok(sim.recortado);
});

test('simulacro de parcial: solo temas del corte y sin integradoras', () => {
  const sim = buildSimulacroParcial(BANCO, p1, 10, seeded(7));
  assert.ok(sim.preguntas.length > 0);
  assert.ok(sim.preguntas.every((q) => p1.temas.includes(q.tema) && !q.integra && q.evaluacion !== 'final'));
});

test('filtros por área, dificultad, tipo y evaluación', () => {
  assert.ok(filtrar(BANCO, { area: 'macro', dificultad: 3 }).every((q) => q.area === 'macro' && q.dificultad === 3));
  assert.ok(filtrar(BANCO, { evaluacion: 'parcial' }).every((q) => q.evaluacion !== 'final'));
  assert.equal(filtrar(BANCO, { soloIntegradoras: true }).length, 18);
});

test('calificación numérica en formatos colombianos', () => {
  assert.equal(parseNumero('1.200'), 1200);
  assert.equal(parseNumero('1.200,5'), 1200.5);
  assert.equal(parseNumero('-0,67'), -0.67);
  assert.equal(parseNumero('2/3').toFixed(3), '0.667');
  assert.equal(parseNumero('10%'), 10);
  assert.equal(parseNumero('abc'), null);
  const q = BANCO.find((x) => x.id === 'mi-02');
  assert.ok(calificar(q, '-0.67')); assert.ok(calificar(q, '-0,666')); assert.ok(!calificar(q, '0.67'));
});

test('pérdida de control: rachas, aciertos y descanso', () => {
  let e = { valor: 0, desde: 0, racha: 0 };
  e = registrarRespuesta(e, false, 0); e = registrarRespuesta(e, false, 0); e = registrarRespuesta(e, false, 0);
  assert.equal(e.valor, 44); assert.equal(e.racha, 3);
  e = registrarRespuesta(e, true, 0); assert.equal(e.valor, 36); assert.equal(e.racha, 0);
  assert.equal(controlActual(e, 5 * 60000), 26);
  assert.equal(ascender(9, 'parcial'), 8); assert.equal(ascender(2, 'final'), 1);
});

test('respuestas numéricas del banco coinciden con un cálculo independiente', () => {
  const r = Object.fromEntries(BANCO.map((q) => [q.id, q.respuesta]));
  const checks = {
    'cu-01': 3 + 3, 'cu-02': 20 + 10, 'cu-03': 6 * 1 * 2, 'cu-05': 40 / 4, 'cu-07': 2 * 3 - 1 * 4, 'cu-08': 9 / 3,
    'cu-09': 10 / 2, 'cu-10': 40 / 4, 'mi-01': 80 / 4, 'mi-04': 0.5 * 60 * (50 - 20), 'mi-05': 100 / 4,
    'mi-06': (0.5 * 100) / 2, 'mi-09': (100 - 20) / 2, 'mi-11': 0.5 * 10 * (60 - 50), 'mi-13': 0.5 * (80 - 40) * (60 - 20),
    'ma-01': (1200 / 1000) * 100, 'ma-02': (2.5 / 25) * 100, 'ma-03': 1 / (1 - 0.8), 'ma-04': 100 / (1 - 0.75),
    'ma-08': 70 / 3.5, 'ma-09': (50 + 100 + 50) / (1 - 0.8), 'ec-02': 3 / 6, 'ec-03': 0.6 / 0.2, 'ec-04': 2 + 0.5 * 10,
    'ec-05': 12 / 4, 'ec-06': 80 / 100, 'ec-11': 3 / 1.2, 'in-01': 10 / 5, 'in-08': 2 * 30,
  };
  for (const [id, v] of Object.entries(checks)) assert.ok(Math.abs(r[id] - v) < 1e-9, `${id}: ${r[id]} vs ${v}`);
  assert.ok(Math.abs(r['mi-02'] - (-2 * 20) / 60) <= 0.011);
});
