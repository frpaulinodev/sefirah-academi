// Empaqueta el prototipo en un solo HTML: dominio compilado (build/) + banco JSON + interfaz.
import { readFileSync, writeFileSync, readdirSync } from 'node:fs';
const orden = ['domain/models.js', 'domain/curriculum/curriculum.js', 'features/progression/digestion.js', 'features/progression/progression.js', 'features/rituals/engine/examBuilder.js', 'features/rituals/engine/grading.js', 'features/review/fsrs.js', 'features/blasphemy/models.js', 'features/lab/econometria.js', 'features/lab/escenarios.js', 'features/backup/respaldo.js', 'features/grimorio/plantillas.js', 'features/tutor/klein.js', 'features/academia/lecciones.js', 'features/academia/logros.js'];
const dominio = orden.map((f) => `// ${f}\n` + readFileSync(`build/${f}`, 'utf8')
  .replace(/^import .*?;\s*$/gm, '')
  .replace(/^export (const|function|let|class) /gm, '$1 ')).join('\n');
if (/^\s*export /m.test(dominio)) throw new Error('quedó un export sin convertir');
const banco = readdirSync('src/data/seed/questions').sort().flatMap((f) => JSON.parse(readFileSync(`src/data/seed/questions/${f}`, 'utf8')));
const html = readFileSync('artifact/template.html', 'utf8')
  .replace('/*__DOMAIN__*/', () => dominio)
  .replace('/*__BANCO__*/', () => JSON.stringify(banco))
  .replace('/*__FORMULAS__*/', () => readFileSync('src/data/seed/formulas.json', 'utf8').trim())
  .replace('/*__APP__*/', () => ['app.js', 'fase2.js', 'fase3.js', 'fase4.js', 'fase5.js', 'main.js'].map((f) => readFileSync(`artifact/${f}`, 'utf8')).join('\n'));
writeFileSync('artifact/index.html', html);
console.log(`artifact/index.html: ${(html.length / 1024).toFixed(0)} KB, ${banco.length} preguntas`);
