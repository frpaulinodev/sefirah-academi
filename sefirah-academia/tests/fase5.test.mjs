import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { LECCIONES, GLOSARIO, recomendarLeccion, leccionDe } from '../build/features/academia/lecciones.js';
import { LOGROS, logrosObtenidos, racha } from '../build/features/academia/logros.js';
import { importarRespaldo, crearRespaldo } from '../build/features/backup/respaldo.js';
import { MATERIAS } from '../build/domain/curriculum/curriculum.js';

test('una lección por cada tema, sin duplicados', () => {
  const temas = MATERIAS.flatMap((m) => m.temas.map((t) => `${m.id}.${t.id}`));
  assert.equal(LECCIONES.length, temas.length);
  for (const t of temas) assert.ok(LECCIONES.find((l) => l.id === t), t);
  for (const l of LECCIONES) { assert.ok(l.claves.length >= 3, l.id); assert.ok(l.ejemplo.pasos.length >= 2, l.id); assert.equal(leccionDe(l.materia, l.tema), l); }
  for (const g of GLOSARIO) assert.ok(LECCIONES.some((l) => l.id === g.leccion), g.termino);
  assert.equal(new Set(GLOSARIO.map((g) => g.termino)).size, GLOSARIO.length);
});

test('todo el LaTeX de las lecciones renderiza en KaTeX', { skip: !process.env.KATEX }, () => {
  const katex = createRequire(import.meta.url)(process.env.KATEX);
  const ver = (t, d) => katex.renderToString(t, { throwOnError: true, displayMode: d, strict: 'error' });
  const inl = (s) => (s.match(/\$[^$]+\$/g) || []).forEach((m) => ver(m.slice(1, -1), false));
  for (const l of LECCIONES) {
    if (l.formula) ver(l.formula, true);
    [l.idea, l.error, l.ejemplo.enunciado, ...l.claves, ...l.ejemplo.pasos].forEach((s) => { assert.equal((s.match(/\$/g) || []).length % 2, 0, l.id); inl(s); });
  }
});

test('recomendación: primero lo no leído, luego el tema más débil', () => {
  assert.equal(recomendarLeccion({}, {}).id, LECCIONES[0].id);
  const todas = Object.fromEntries(LECCIONES.map((l) => [l.id, 1]));
  const dominio = Object.fromEntries(LECCIONES.map((l) => [l.id, 90])); dominio['macro.islm'] = 10;
  assert.equal(recomendarLeccion(todas, dominio).id, 'macro.islm');
});

test('logros y racha', () => {
  const base = { attempts: [], seq: 9, dias: {}, leidas: {}, notas: [], investigaciones: [], pizarras: [], srs: {}, pomodoros: {} };
  assert.deepEqual(logrosObtenidos(base, 23), []);
  const dias = { '2026-12-03': 2, '2026-12-04': 5, '2026-12-05': 1, '2026-12-07': 3 };
  assert.equal(racha(dias, '2026-12-07'), 1); assert.equal(racha(dias, '2026-12-06'), 3); assert.equal(racha({}, '2026-12-07'), 0);
  const s = { ...base, attempts: Array(100).fill({ ok: true }), seq: 5, dias, leidas: Object.fromEntries(Array.from({ length: 23 }, (_, i) => ['l' + i, 1])), pomodoros: { a: 4 }, notas: [1], investigaciones: [1], pizarras: [1] };
  const ids = logrosObtenidos(s, 23);
  assert.ok(ids.includes('racha-3') && !ids.includes('racha-7') && ids.includes('todas-lecciones') && ids.includes('secuencia-5'));
  assert.equal(ids.length, LOGROS.length - 1);
});

test('respaldo: pizarras, lecciones y metas validadas', () => {
  const png = 'data:image/png;base64,iVBORw0KGgo=';
  const r = importarRespaldo(crearRespaldo({ leidas: { 'micro.mercado': 5 }, pizarras: [{ id: 'p1', titulo: 'IS-LM', img: png }, { id: 'p2', img: 'data:image/svg+xml,<svg onload=alert(1)>' }], pomodoros: { '2026-12-07': 2 }, ajustes: { metaDiaria: 1000 } }, 0));
  assert.ok(r.ok); assert.equal(r.estado.pizarras.length, 1); assert.equal(r.estado.pizarras[0].titulo, 'IS-LM');
  assert.equal(r.estado.leidas['micro.mercado'], 5); assert.equal(r.estado.ajustes.metaDiaria, 15, 'fuera de rango vuelve al valor por defecto');
});
