// Valida las Cartas de Blasfemia y las exporta a src/data/seed/formulas.json
import { writeFileSync } from 'node:fs';
import { CARTAS } from './formulas.src.mjs';
import { MATERIAS } from '../build/domain/curriculum/curriculum.js';
const GRAFICAS = ['mercado', 'consumidor', 'islm', 'oada', 'phillips', 'monopolio', 'mundell'];
const err = []; const ids = new Set();
for (const c of CARTAS) {
  if (ids.has(c.id)) err.push(`${c.id}: repetido`); ids.add(c.id);
  const m = MATERIAS.find((x) => x.id === c.materia);
  if (!m || !m.temas.some((t) => t.id === c.tema)) err.push(`${c.id}: materia/tema inválido`);
  if (c.grafica && !GRAFICAS.includes(c.grafica)) err.push(`${c.id}: gráfica ${c.grafica} no existe`);
  if (c.formula.includes('$')) err.push(`${c.id}: la fórmula va sin $`);
  if ((c.explicacion.match(/\$/g) || []).length % 2) err.push(`${c.id}: $ desbalanceado`);
}
if (err.length) { console.error(err.join('\n')); process.exit(1); }
writeFileSync('src/data/seed/formulas.json', JSON.stringify(CARTAS, null, 2) + '\n');
console.log(`OK: ${CARTAS.length} cartas, ${CARTAS.filter((c) => c.grafica).length} con gráfica`);
