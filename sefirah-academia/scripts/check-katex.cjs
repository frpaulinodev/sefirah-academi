// Renderiza con KaTeX (modo estricto) todo el LaTeX del banco y de las cartas.
const k = require(process.env.KATEX || 'katex'); const fs = require('fs');
const F = JSON.parse(fs.readFileSync('src/data/seed/formulas.json'));
const Q = fs.readdirSync('src/data/seed/questions').flatMap((f) => JSON.parse(fs.readFileSync('src/data/seed/questions/' + f)));
let bad = 0;
const chk = (t, id, d) => { try { k.renderToString(t, { throwOnError: true, displayMode: d }); } catch (e) { bad++; console.log(id, e.message.slice(0, 140)); } };
const inl = (s, id) => (s.match(/\$[^$]+\$/g) || []).forEach((m) => chk(m.slice(1, -1), id, false));
F.forEach((c) => { chk(c.formula, c.id, true); inl(c.explicacion, c.id); });
Q.forEach((q) => [q.enunciado, q.contexto || '', ...(q.opciones || []), ...q.pasos].forEach((s) => inl(s, q.id)));
console.log('KaTeX errores:', bad);
process.exit(bad ? 1 : 0);
