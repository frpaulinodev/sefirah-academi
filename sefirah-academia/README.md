# Sefirah · Academia de Economía — v1.1

App de estudio universitario de Economía (contexto colombiano) con temática inspirada en *Lord of the Mysteries*.
© 2026 FRPROGRAMITY · by FR

## Qué incluye la Fase 1

| Pieza | Archivo |
|---|---|
| Modelos de dominio (Question, Evaluation, Attempt…) | `src/domain/models.ts` |
| Taxonomía: 6 áreas, 6 materias, temas con corte por defecto | `src/domain/curriculum/curriculum.ts` |
| Digestión de la Poción (parcial, final 70/30, global por cortes) | `src/features/progression/digestion.ts` |
| Secuencias, Pérdida de Control, esquema de cortes configurable | `src/features/progression/progression.ts` |
| Quizzes con filtros y simulacros de Parcial / Final | `src/features/rituals/engine/examBuilder.ts` |
| Calificación numérica (formato colombiano, fracciones, %) | `src/features/rituals/engine/grading.ts` |
| Banco inicial: 69 preguntas, 18 integradoras, 6 áreas | `src/data/seed/questions/*.json` (fuente: `scripts/bank.src.mjs`) |
| Prototipo interactivo (un solo HTML) | `artifact/index.html` (se arma con `artifact/app.js` + `artifact/template.html`) |
| Pruebas de la lógica | `tests/domain.test.mjs` |

## Fase 2: Cartas de Blasfemia y repaso espaciado

| Pieza | Archivo |
|---|---|
| Repaso espaciado FSRS (implementación propia basada en FSRS-4.5, retención 90%) | `src/features/review/fsrs.ts` |
| Modelos de las gráficas: mercado con impuesto, consumidor Cobb-Douglas, monopolio, IS-LM, Mundell-Fleming (flexible y fijo), OA-DA, Phillips | `src/features/blasphemy/models.ts` |
| 41 cartas de fórmulas en las 6 áreas, 11 enlazadas a gráficas | `src/data/seed/formulas.json` (fuente: `scripts/formulas.src.mjs`) |
| Interfaz de cartas, estudio con calificación, gráficas y mazo FSRS | `artifact/fase2.js` |
| Pruebas de FSRS y de cada modelo | `tests/fase2.test.mjs` |

- Cada pregunta fallada es una carta FSRS: un error la reinicia (vuelve en 10 min), un acierto con pasos revelados cuenta como Difícil y uno limpio como Bien. El mazo de la Fase 1 se migra solo.
- Las cartas de fórmulas se califican con Otra vez / Difícil / Bien / Fácil y muestran el intervalo de cada botón. Atajos: espacio y 1–4.
- `scripts/check-katex.cjs` renderiza todo el LaTeX del banco y las cartas en modo estricto (`KATEX=ruta/a/katex node scripts/check-katex.cjs`).

## Publicar en GitHub Pages

La app es un solo archivo HTML (React, Tailwind y KaTeX se cargan desde CDN), así que GitHub Pages la sirve sin servidor.

### Opción A (recomendada): GitHub Actions
1. Crea un repositorio en GitHub (por ejemplo `sefirah-academia`) y sube esta carpeta a la rama `main`:
   ```bash
   git remote add origin https://github.com/TU_USUARIO/sefirah-academia.git
   git push -u origin main
   ```
2. En el repositorio: **Settings → Pages → Build and deployment → Source: GitHub Actions**.
3. Cada push a `main` corre `.github/workflows/pages.yml`: instala TypeScript, ejecuta las pruebas, arma el HTML (`npm run pages`) y lo publica.
4. La app queda en `https://TU_USUARIO.github.io/sefirah-academia/`.

### Opción B: sin Actions
`docs/index.html` ya viene armado. En **Settings → Pages** elige **Deploy from a branch → main → /docs**. Si cambias el código, corre `npm run pages` y vuelve a subir `docs/`.

### Bueno saber
- El progreso se guarda en el navegador de cada persona (localStorage e IndexedDB), por dominio: lo que hiciste en el prototipo de claude.ai no aparece en GitHub Pages. Usa **Respaldo y ajustes → Copiar respaldo** e impórtalo en la nueva dirección.
- Las rutas usan `#` (por ejemplo `#aprender`), así que funcionan en GitHub Pages sin configurar redirecciones.
- Si una red bloquea `cdnjs.cloudflare.com`, `cdn.jsdelivr.net` o `cdn.tailwindcss.com`, la página muestra un aviso con un botón para recargar.

## Fase 5 (v1.1): aprender, pizarra y logros

| Pieza | Archivo |
|---|---|
| 23 lecciones (una por tema) y glosario de 34 términos | `src/features/academia/lecciones.ts` |
| 14 logros calculados desde el estado y racha de días | `src/features/academia/logros.ts` |
| Aprender, Pizarra, meta diaria, concentración y logros | `artifact/fase5.js` |
| Pruebas | `tests/fase5.test.mjs` (38 pruebas en total con `KATEX=ruta/a/katex`) |

## Fases 3 y 4

| Pieza | Archivo |
|---|---|
| Laboratorio: MCO, HC1, Breusch-Pagan, VIF, MC2E, efectos fijos, Dickey-Fuller, Durbin-Watson y distribuciones t/F/χ² | `src/features/lab/econometria.ts` |
| Escenarios simulados y lector de CSV | `src/features/lab/escenarios.ts` |
| Respaldo JSON con validación campo a campo | `src/features/backup/respaldo.ts` |
| Plantillas de investigación, avance, resumen y APA | `src/features/grimorio/plantillas.ts` |
| Profesor Klein (pistas socráticas) y frases para los 5 años | `src/features/tutor/klein.ts` |
| Bienvenida, firma, perfil, Grimorio, investigaciones, respaldo | `artifact/fase3.js` |
| Laboratorio econométrico | `artifact/fase4.js` |
| Pruebas | `tests/fase34.test.mjs` (33 pruebas en total) |

Ver `CHANGELOG.md` para las 100 mejoras y la auditoría.

## Reglas clave implementadas

- **Esquema de cortes:** 30/30/40 por defecto, configurable por materia (2 a 4 cortes, enteros que suman 100). El último corte es siempre el Examen Final y cubre todos los temas; los temas se reasignan a parciales por materia.
- **Digestión:** nunca llega a 100 si algún tema requerido está bajo 70 (tope 99). En el Final pondera 70% temas + 30% integradoras; sin integradoras respondidas ese 30% vale 0, y el puntaje integrador usa las últimas 10 respuestas con un mínimo de 5 para valer completo. Si el banco no tiene integradoras para la materia, el 100% sale de los temas.
- **Simulacro de Final:** toma primero preguntas con `integra` hasta cubrir al menos el 30% (redondeo hacia arriba). Si el banco no alcanza, acorta el simulacro antes de bajar la proporción (mínimo 5 preguntas) y lo informa (`recortado`, `cumpleMinimo`).
- **Ascenso:** Ritual de Ascenso con 80% o más. Un parcial sube 1 Secuencia; el final, 2.
- **Pérdida de Control:** +12 por error, +20 desde el tercer error seguido, −8 por acierto, −2 por minuto. Avisos en 50 y 75; en 90 fuerza una pausa de 5 minutos (el cronómetro del simulacro se detiene).

## Comandos

```bash
npm run test       # compila el dominio (tsc) y corre las pruebas con node --test
npm run bank       # valida el banco y regenera los JSON por área
npm run artifact   # arma artifact/index.html con dominio + banco + interfaz
```

Para agregar preguntas: edita `scripts/bank.src.mjs` (LaTeX con `String.raw`, opción correcta primero) y corre `npm run artifact`.

## Próximo paso

La Fase 1 de la app Vite + React (Dexie para persistencia, Zustand para estado) reutiliza tal cual `src/domain` y `src/features`; el prototipo ya los usa compilados.

## Legal

Ver Términos, Política de privacidad (Ley 1581 de 2012) y Aviso de proyecto inspirado no oficial dentro de la app. Los textos legales son una base y deben revisarse con un abogado antes de un lanzamiento público.
