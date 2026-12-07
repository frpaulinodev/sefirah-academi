// Valida el banco y lo exporta a un JSON por área.
import { writeFileSync } from 'node:fs';
import { BANCO } from './bank.src.mjs';
import { MATERIAS } from '../build/domain/curriculum/curriculum.js';

const errores = [];
const ids = new Set();
for (const q of BANCO) {
  const m = MATERIAS.find((x) => x.id === q.materia);
  if (ids.has(q.id)) errores.push(`${q.id}: id repetido`); ids.add(q.id);
  if (!m) { errores.push(`${q.id}: materia ${q.materia} no existe`); continue; }
  if (m.area !== q.area) errores.push(`${q.id}: área no coincide`);
  const temas = m.temas.map((t) => t.id);
  if (!temas.includes(q.tema)) errores.push(`${q.id}: tema ${q.tema} no existe`);
  for (const t of q.integra ?? []) if (!temas.includes(t)) errores.push(`${q.id}: integra ${t} no existe`);
  if (q.integra && q.integra.length < 2) errores.push(`${q.id}: una integradora conecta al menos 2 temas`);
  if (q.tipo !== 'pasos' && !(q.opciones?.length >= 2 && q.respuesta >= 0 && q.respuesta < q.opciones.length)) errores.push(`${q.id}: opciones/respuesta inválidas`);
  if (q.tipo === 'pasos' && typeof q.respuesta !== 'number') errores.push(`${q.id}: respuesta numérica requerida`);
  if (!q.pasos?.length) errores.push(`${q.id}: sin pasos`);
  for (const s of [q.enunciado, q.contexto ?? '', ...(q.opciones ?? []), ...q.pasos]) {
    if ((s.match(/\$/g) || []).length % 2) errores.push(`${q.id}: $ desbalanceado en «${s.slice(0, 40)}»`);
  }
}
if (errores.length) { console.error(errores.join('\n')); process.exit(1); }
const porArea = {};
for (const q of BANCO) (porArea[q.area] ??= []).push(q);
for (const [area, qs] of Object.entries(porArea)) writeFileSync(`src/data/seed/questions/${area}.json`, JSON.stringify(qs, null, 2) + '\n');
const integr = BANCO.filter((q) => q.integra?.length).length;
console.log(`OK: ${BANCO.length} preguntas, ${integr} integradoras`, Object.fromEntries(Object.entries(porArea).map(([a, q]) => [a, q.length])));
