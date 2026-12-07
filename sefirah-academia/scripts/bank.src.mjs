// Fuente del banco inicial (Fase 1). Se escribe con String.raw para que el LaTeX no necesite
// doble barra; `node scripts/build-bank.mjs` lo valida y lo exporta a src/data/seed/questions/*.json.
// En las preguntas mcq/caso la opción correcta va primero (respuesta: 0); la app baraja al mostrar.
const R = String.raw;
const AREA = { mate: 'cuantitativo', micro: 'micro', macro: 'macro', econo: 'econometria', colombia: 'contexto', internacional: 'integracion' };

const base = (id, materia, tema, dificultad, evaluacion, tipo, extra) =>
  ({ id, area: AREA[materia], materia, tema, dificultad, evaluacion, tipo, ...extra });
/** Problema numérico paso a paso */
const P = (id, materia, tema, d, enunciado, respuesta, pasos, x = {}) =>
  base(id, materia, tema, d, x.evaluacion ?? 'ambas', 'pasos', { enunciado, respuesta, pasos, ...x, evaluacion: x.evaluacion ?? 'ambas' });
/** Selección múltiple: la primera opción es la correcta */
const M = (id, materia, tema, d, enunciado, opciones, pasos, x = {}) =>
  base(id, materia, tema, d, x.evaluacion ?? 'ambas', 'mcq', { enunciado, opciones, respuesta: 0, pasos, ...x, evaluacion: x.evaluacion ?? 'ambas' });
/** Caso: contexto + selección múltiple */
const C = (id, materia, tema, d, contexto, enunciado, opciones, pasos, x = {}) =>
  base(id, materia, tema, d, x.evaluacion ?? 'ambas', 'caso', { contexto, enunciado, opciones, respuesta: 0, pasos, ...x, evaluacion: x.evaluacion ?? 'ambas' });
const F = (integra) => ({ evaluacion: 'final', integra });

export const BANCO = [
  // ───────── CUANTITATIVO · Matemáticas para Economía ─────────
  P('cu-01', 'mate', 'derivadas', 1, R`Calcula $\lim_{x\to 3}\frac{x^2-9}{x-3}$.`, 6, [
    R`Al sustituir $x=3$ queda $\frac{0}{0}$: hay que simplificar.`,
    R`Factoriza: $\frac{(x-3)(x+3)}{x-3} = x+3$ para $x \neq 3$.`,
    R`$\lim_{x\to 3}(x+3) = 6$.`]),
  P('cu-02', 'mate', 'derivadas', 1, R`El costo total es $C(q) = 0.5q^2 + 10q + 200$. ¿Cuál es el costo marginal en $q = 20$?`, 30, [
    R`El costo marginal es la derivada: $CMg(q) = C'(q) = q + 10$.`,
    R`En $q = 20$: $CMg = 20 + 10 = 30$.`]),
  P('cu-03', 'mate', 'parciales', 1, R`Sea $f(x,y) = 3x^2y + 2y^3$. Calcula $\frac{\partial f}{\partial x}$ en el punto $(1,2)$.`, 12, [
    R`Deriva respecto a $x$ tratando $y$ como constante: $f_x = 6xy$ (el término $2y^3$ no depende de $x$).`,
    R`En $(1,2)$: $f_x = 6\cdot 1\cdot 2 = 12$.`]),
  P('cu-04', 'mate', 'parciales', 2, R`Para la función de producción $Q = 5L^{0.7}K^{0.3}$, ¿cuál es la elasticidad del producto respecto al trabajo $L$?`, 0.7, [
    R`Elasticidad: $\varepsilon_{Q,L} = \frac{\partial Q}{\partial L}\cdot\frac{L}{Q}$.`,
    R`$\frac{\partial Q}{\partial L} = 0.7\cdot 5L^{-0.3}K^{0.3} = 0.7\,\frac{Q}{L}$.`,
    R`Entonces $\varepsilon_{Q,L} = 0.7$: en una Cobb-Douglas el exponente es la elasticidad.`], { tolerancia: 0.001 }),
  P('cu-05', 'mate', 'optimizacion', 3, R`Maximiza $U = xy$ sujeto a $2x + 4y = 40$. ¿Cuál es el valor óptimo de $x$?`, 10, [
    R`Lagrangiano: $\mathcal{L} = xy + \lambda(40 - 2x - 4y)$.`,
    R`Condiciones de primer orden: $y = 2\lambda$ y $x = 4\lambda$, por lo tanto $x = 2y$.`,
    R`Sustituye en la restricción: $2(2y) + 4y = 40 \Rightarrow y = 5,\ x = 10,\ \lambda = 2.5$.`]),
  M('cu-06', 'mate', 'optimizacion', 2, R`En un punto crítico de $f(x,y)$ se cumple $f_{xx} > 0$ y $|H| = f_{xx}f_{yy} - f_{xy}^2 > 0$. El punto es:`,
    ['Un mínimo local', 'Un máximo local', 'Un punto de silla', 'No se puede concluir nada'], [
      R`$|H| > 0$ descarta el punto de silla.`,
      R`Con $|H|>0$, el signo de $f_{xx}$ decide: positivo indica convexidad local.`,
      R`Por tanto es un mínimo local.`]),
  P('cu-07', 'mate', 'algebra', 2, R`Calcula el determinante de $A = \begin{pmatrix} 2 & 1 \\ 4 & 3 \end{pmatrix}$.`, 2, [
    R`Para una matriz $2\times2$: $|A| = ad - bc$.`,
    R`$|A| = 2\cdot 3 - 1\cdot 4 = 2$. Como $|A| \neq 0$, la matriz es invertible.`]),
  P('cu-08', 'mate', 'algebra', 1, R`Resuelve el sistema $2x + y = 7$ y $x - y = 2$. ¿Cuánto vale $x$?`, 3, [
    R`Suma las dos ecuaciones para eliminar $y$: $3x = 9$.`,
    R`$x = 3$ y, reemplazando, $y = 1$.`]),
  P('cu-09', 'mate', 'optimizacion', 3, R`Una firma produce con $Q = L^{0.5}K^{0.5}$, paga $w = 4$ por trabajo y $r = 1$ por capital, y quiere producir $Q = 10$ al menor costo. ¿Cuántas unidades de $L$ contrata?`, 5, [
    R`Minimiza $wL + rK$ sujeto a $Q = 10$. La condición de tangencia es $TMST = \frac{PMg_L}{PMg_K} = \frac{K}{L} = \frac{w}{r} = 4$.`,
    R`Entonces $K = 4L$. Sustituye: $\sqrt{L\cdot 4L} = 2L = 10$.`,
    R`$L^* = 5$, $K^* = 20$ y el costo mínimo es $4(5) + 1(20) = 40$.`], F(['optimizacion', 'parciales'])),
  P('cu-10', 'mate', 'derivadas', 2, R`El beneficio de una empresa es $\pi(q) = -2q^2 + 40q - 50$. ¿Qué cantidad maximiza el beneficio?`, 10, [
    R`Condición de primer orden: $\pi'(q) = -4q + 40 = 0 \Rightarrow q = 10$.`,
    R`Segundo orden: $\pi''(q) = -4 < 0$, así que es un máximo.`,
    R`Beneficio máximo: $\pi(10) = -200 + 400 - 50 = 150$.`], F(['derivadas', 'optimizacion'])),
  M('cu-11', 'mate', 'algebra', 3, R`En un punto crítico de $f(x,y)$ el hessiano es $H = \begin{pmatrix} -2 & 1 \\ 1 & -3 \end{pmatrix}$. ¿Qué concluyes?`,
    ['Es un máximo local', 'Es un mínimo local', 'Es un punto de silla', 'No se puede concluir'], [
      R`Menor principal de orden 1: $f_{xx} = -2 < 0$.`,
      R`Determinante: $|H| = (-2)(-3) - 1\cdot1 = 5 > 0$.`,
      R`Menores alternando $(-,+)$: hessiano definido negativo, por tanto máximo local.`], F(['algebra', 'optimizacion'])),

  // ───────── MICROECONOMÍA ─────────
  P('mi-01', 'micro', 'mercado', 1, R`En un mercado, $Q_d = 100 - 2P$ y $Q_s = 20 + 2P$. ¿Cuál es el precio de equilibrio $P^*$?`, 20, [
    R`Iguala oferta y demanda: $100 - 2P = 20 + 2P$.`,
    R`Agrupa términos: $80 = 4P$.`,
    R`$P^* = 20$ y $Q^* = 100 - 2(20) = 60$.`]),
  P('mi-02', 'micro', 'mercado', 2, R`Con $Q_d = 100 - 2P$, calcula la elasticidad precio de la demanda en el equilibrio ($P = 20$, $Q = 60$). Redondea a dos decimales.`, -0.67, [
    R`Elasticidad punto: $\varepsilon = \frac{dQ}{dP}\cdot\frac{P}{Q}$.`,
    R`La pendiente es $\frac{dQ}{dP} = -2$.`,
    R`$\varepsilon = -2\cdot\frac{20}{60} = -0.67$: demanda inelástica porque $|\varepsilon| < 1$.`], { tolerancia: 0.011 }),
  M('mi-03', 'micro', 'mercado', 1, R`Si la demanda de un bien es inelástica ($|\varepsilon| < 1$) y la empresa sube el precio, el ingreso total:`,
    ['Aumenta', 'Disminuye', 'No cambia', 'Se vuelve cero'], [
      R`El ingreso total es $IT = P\cdot Q$.`,
      R`Con demanda inelástica, la cantidad cae en menor proporción de lo que sube el precio.`,
      R`Domina el efecto precio: el ingreso total aumenta.`]),
  P('mi-04', 'micro', 'mercado', 2, R`Con $Q_d = 100 - 2P$ y el equilibrio $P^* = 20$, $Q^* = 60$, ¿cuánto vale el excedente del consumidor?`, 900, [
    R`El precio máximo (intercepto) sale de $Q = 0$: $P_{\text{máx}} = 50$.`,
    R`El excedente es el triángulo bajo la demanda y sobre el precio: $EC = \frac{1}{2}\,Q^*\,(P_{\text{máx}} - P^*)$.`,
    R`$EC = \frac{1}{2}\cdot 60\cdot 30 = 900$.`]),
  P('mi-05', 'micro', 'mercado', 3, R`Con $Q_d = 100 - 2P$ y $Q_s = 20 + 2P$, el gobierno cobra a los vendedores un impuesto de 10 por unidad. ¿Qué precio paga ahora el consumidor?`, 25, [
    R`El vendedor recibe $P - 10$: la oferta pasa a $Q_s = 20 + 2(P - 10) = 2P$.`,
    R`Nuevo equilibrio: $100 - 2P = 2P \Rightarrow P = 25$.`,
    R`El consumidor paga 25, el vendedor recibe 15 y $Q = 50$: la carga se reparte 5 y 5 porque las pendientes son iguales.`]),
  P('mi-06', 'micro', 'consumidor', 3, R`Un consumidor tiene $U(x,y) = x^{0.5}y^{0.5}$, ingreso $M = 100$, $P_x = 2$ y $P_y = 5$. ¿Cuántas unidades de $x$ compra en el óptimo?`, 25, [
    R`Óptimo: $TMS = \frac{UMg_x}{UMg_y} = \frac{y}{x} = \frac{P_x}{P_y} = \frac{2}{5}$.`,
    R`Entonces $y = \frac{2}{5}x$. Sustituye en la restricción: $2x + 5\cdot\frac{2}{5}x = 100$.`,
    R`$4x = 100 \Rightarrow x^* = 25$ e $y^* = 10$. Atajo Cobb-Douglas: $x^* = \frac{\alpha M}{P_x} = \frac{0.5\cdot 100}{2}$.`]),
  M('mi-07', 'micro', 'consumidor', 2, R`Cae el precio de un bien normal. El efecto sustitución y el efecto ingreso:`,
    ['Ambos aumentan la cantidad demandada', 'El de sustitución la aumenta y el de ingreso la reduce', 'Ambos la reducen', 'Solo actúa el efecto ingreso'], [
      R`El efecto sustitución siempre va en sentido contrario al precio: si el precio baja, se compra más.`,
      R`La baja de precio sube el ingreso real; si el bien es normal, también se compra más.`,
      R`Los dos efectos se refuerzan. En un bien inferior se oponen (y en un Giffen domina el ingreso).`], { subtema: 'efectos ingreso y sustitución' }),
  M('mi-08', 'micro', 'firma', 1, R`Una empresa en competencia perfecta maximiza su beneficio produciendo donde:`,
    [R`$P = CMg$`, R`$P = CMe$ mínimo, siempre`, R`$IMg > CMg$`, R`El costo total es mínimo`], [
      R`En competencia perfecta la empresa es precio-aceptante: $IMg = P$.`,
      R`Maximizar $\pi = IT - CT$ exige $IMg = CMg$.`,
      R`Por tanto produce donde $P = CMg$, en el tramo creciente del costo marginal.`]),
  P('mi-09', 'micro', 'firma', 3, R`Un monopolista enfrenta $P = 100 - Q$ y tiene costo marginal constante $CMg = 20$. ¿Qué cantidad produce?`, 40, [
    R`Ingreso total: $IT = 100Q - Q^2$, así que $IMg = 100 - 2Q$.`,
    R`Condición del monopolio: $IMg = CMg \Rightarrow 100 - 2Q = 20$.`,
    R`$Q^* = 40$ y el precio sale de la demanda: $P = 60$.`]),
  C('mi-10', 'micro', 'bienestar', 2, 'Una curtiembre a orillas del río Bogotá vierte residuos sin pagar por el daño que causa a quienes viven aguas abajo.',
    'Sin intervención, el mercado de cueros:',
    ['Produce más que el óptimo social, porque el costo marginal privado es menor que el social', 'Produce exactamente el óptimo social', 'Produce menos que el óptimo social', 'Corrige solo la externalidad a través de los precios'], [
      R`Es una externalidad negativa: $CMg_{social} = CMg_{privado} + \text{daño marginal}$.`,
      R`La firma decide con su costo privado, más bajo, así que produce donde $P = CMg_{privado}$.`,
      R`Resultado: sobreproducción y pérdida de bienestar. Una solución es un impuesto pigouviano igual al daño marginal.`]),
  P('mi-11', 'micro', 'bienestar', 3, R`Con $Q_d = 100 - 2P$, $Q_s = 20 + 2P$ y un impuesto de 10 por unidad, la cantidad cae de 60 a 50. ¿Cuánto vale la pérdida irrecuperable de eficiencia?`, 50, [
    R`La pérdida es el triángulo entre la cantidad sin impuesto y con impuesto.`,
    R`$PIE = \frac{1}{2}\cdot t\cdot (Q_0 - Q_t)$.`,
    R`$PIE = \frac{1}{2}\cdot 10\cdot (60 - 50) = 50$.`], F(['mercado', 'bienestar'])),
  C('mi-12', 'micro', 'consumidor', 2, 'Sube el ingreso de los hogares y la cantidad demandada de pasajes de bus intermunicipal cae.',
    R`¿Qué tipo de bien es y qué signo tiene su elasticidad ingreso?`,
    ['Bien inferior, elasticidad ingreso negativa', 'Bien de lujo, elasticidad ingreso mayor que 1', 'Bien necesario, elasticidad ingreso entre 0 y 1', 'Bien Giffen, elasticidad precio positiva'], [
      R`Elasticidad ingreso: $\varepsilon_M = \frac{\%\Delta Q}{\%\Delta M}$.`,
      R`El ingreso sube y la cantidad baja, así que $\varepsilon_M < 0$.`,
      R`Eso define un bien inferior: con más ingreso se sustituye por opciones como el avión o el carro propio.`], F(['consumidor', 'mercado'])),
  P('mi-13', 'micro', 'firma', 3, R`Con $P = 100 - Q$ y $CMg = 20$, el monopolio produce $Q = 40$ a $P = 60$. ¿Cuál es la pérdida de bienestar frente a competencia perfecta?`, 800, [
    R`En competencia $P = CMg$: $100 - Q = 20 \Rightarrow Q_c = 80$.`,
    R`La pérdida es el triángulo entre $Q = 40$ y $Q = 80$, con altura $P_m - CMg = 60 - 20 = 40$.`,
    R`$PIE = \frac{1}{2}\cdot 40\cdot 40 = 800$.`], F(['firma', 'bienestar'])),

  // ───────── MACROECONOMÍA ─────────
  P('ma-01', 'macro', 'cuentas', 1, R`El PIB nominal es 1.200 y el PIB real es 1.000 (billones de pesos). ¿Cuál es el deflactor del PIB?`, 120, [
    R`Deflactor $= \frac{PIB_{nominal}}{PIB_{real}}\times 100$.`,
    R`$\frac{1200}{1000}\times 100 = 120$: los precios están 20% por encima del año base.`]),
  P('ma-02', 'macro', 'cuentas', 1, R`La población económicamente activa es de 25 millones y hay 2,5 millones de desocupados. ¿Cuál es la tasa de desempleo (%)?`, 10, [
    R`$TD = \frac{\text{Desocupados}}{PEA}\times 100$.`,
    R`$\frac{2.5}{25}\times 100 = 10\%$.`], { unidad: '%' }),
  P('ma-03', 'macro', 'islm', 1, R`Si la propensión marginal a consumir es $c = 0.8$, ¿cuál es el multiplicador del gasto en una economía cerrada con impuestos fijos?`, 5, [
    R`Multiplicador keynesiano: $k = \frac{1}{1 - c}$.`,
    R`$k = \frac{1}{0.2} = 5$.`]),
  P('ma-04', 'macro', 'islm', 2, R`El gobierno aumenta el gasto en $\Delta G = 100$ (miles de millones) y $c = 0.75$. ¿Cuánto aumenta el producto $\Delta Y$?`, 400, [
    R`$k = \frac{1}{1 - 0.75} = 4$.`,
    R`$\Delta Y = k\cdot\Delta G = 4\cdot 100 = 400$.`]),
  M('ma-05', 'macro', 'islm', 2, R`En el modelo IS-LM, una política monetaria expansiva provoca:`,
    [R`LM a la derecha: baja $i$ y sube $Y$`, R`IS a la derecha: suben $i$ y $Y$`, R`LM a la izquierda: sube $i$ y baja $Y$`, R`Ningún cambio en el corto plazo`], [
      R`Más oferta monetaria baja la tasa de interés para cada nivel de $Y$.`,
      R`Eso desplaza la LM hacia la derecha.`,
      R`Con $i$ más bajo sube la inversión: nuevo equilibrio con $i\downarrow$ e $Y\uparrow$.`]),
  M('ma-06', 'macro', 'abierta', 3, R`Mundell-Fleming con tipo de cambio flexible y movilidad perfecta de capitales: una política fiscal expansiva es…`,
    ['Ineficaz: la moneda se aprecia y las exportaciones netas caen hasta compensarla', 'Muy eficaz: el producto sube mucho', 'Eficaz porque deprecia la moneda', 'Eficaz porque sube la tasa de interés interna de forma permanente'], [
      R`La IS se desplaza a la derecha y presiona al alza la tasa de interés.`,
      R`Entran capitales y la moneda se aprecia.`,
      R`Caen las exportaciones netas hasta que $Y$ vuelve a su nivel: el gasto desplaza a las exportaciones netas.`]),
  M('ma-07', 'macro', 'oada', 2, R`La curva de Phillips de corto plazo describe:`,
    ['Una relación inversa entre inflación y desempleo', 'Una relación directa entre inflación y crecimiento del PIB', 'La relación entre tasa de interés y producto', 'La relación entre tipo de cambio y balanza comercial'], [
      R`En el corto plazo, menos desempleo suele venir con más presión sobre precios y salarios.`,
      R`Con expectativas: $\pi = \pi^e - \beta(u - u_n)$.`,
      R`En el largo plazo, cuando $\pi = \pi^e$, la curva es vertical en $u_n$.`]),
  P('ma-08', 'macro', 'oada', 2, R`Si el PIB per cápita crece 3,5% anual, ¿en cuántos años se duplica aproximadamente? Usa la regla del 70.`, 20, [
    R`Regla del 70: años para duplicar $\approx \frac{70}{g}$, con $g$ en %.`,
    R`$\frac{70}{3.5} = 20$ años.`], { tolerancia: 0.5 }),
  P('ma-09', 'macro', 'islm', 2, R`En una economía cerrada, $C = 50 + 0.8Y$, $I = 100$ y $G = 50$. ¿Cuál es el producto de equilibrio?`, 1000, [
    R`Equilibrio renta-gasto: $Y = C + I + G = 50 + 0.8Y + 100 + 50$.`,
    R`$0.2Y = 200$.`,
    R`$Y^* = 1000$, igual a gasto autónomo (200) por multiplicador (5).`], F(['islm', 'cuentas'])),
  M('ma-10', 'macro', 'abierta', 3, R`Mundell-Fleming con tipo de cambio flexible: una política monetaria expansiva es…`,
    [R`Muy eficaz: baja $i$, la moneda se deprecia y suben las exportaciones netas`, 'Ineficaz porque el tipo de cambio está fijo', 'Contraproducente: aprecia la moneda y baja el producto', 'Neutral: solo sube la inflación sin efectos reales a corto plazo'], [
      R`La LM se desplaza a la derecha y la tasa interna tiende a bajar.`,
      R`Salen capitales y la moneda se deprecia.`,
      R`Las exportaciones netas suben y el producto aumenta: con tipo flexible la política monetaria es la herramienta potente.`], F(['abierta', 'islm'])),
  C('ma-11', 'macro', 'oada', 3, 'Un choque en el precio internacional del petróleo sube los costos de producción en toda la economía.',
    'En el modelo OA-DA, en el corto plazo:',
    ['La OA se desplaza a la izquierda: sube el nivel de precios y cae el producto (estanflación)', 'La DA se desplaza a la derecha: suben precios y producto', 'La OA se desplaza a la derecha: bajan los precios', 'No hay efecto porque la OA de corto plazo es vertical'], [
      R`Es un choque de oferta: suben los costos unitarios.`,
      R`La OA de corto plazo se desplaza a la izquierda.`,
      R`Nuevo equilibrio con $P\uparrow$ e $Y\downarrow$. En la curva de Phillips equivale a un desplazamiento hacia arriba.`], F(['oada', 'islm'])),

  // ───────── ECONOMETRÍA ─────────
  M('ec-01', 'econo', 'prob', 1, R`Si $Z \sim N(0,1)$, ¿cuánto vale aproximadamente $P(Z \le 1.96)$?`, ['0.975', '0.950', '0.025', '0.500'], [
    R`1.96 es el valor que deja 2.5% en la cola derecha.`,
    R`$P(Z \le 1.96) = 1 - 0.025 = 0.975$.`,
    R`Por eso $\pm 1.96$ delimita el intervalo de confianza del 95%.`]),
  P('ec-02', 'econo', 'prob', 1, R`Lanzas un dado justo de 6 caras. ¿Cuál es la probabilidad de obtener un número par? (en decimal)`, 0.5, [
    R`Casos favorables: 2, 4 y 6, es decir 3 de 6.`,
    R`$P = \frac{3}{6} = 0.5$.`]),
  P('ec-03', 'econo', 'prob', 2, R`Un coeficiente estimado es $\hat\beta = 0.6$ con error estándar $0.2$. ¿Cuál es el estadístico $t$ para $H_0: \beta = 0$?`, 3, [
    R`$t = \frac{\hat\beta - \beta_0}{ee(\hat\beta)}$.`,
    R`$t = \frac{0.6 - 0}{0.2} = 3$, mayor que 1.96: se rechaza $H_0$ al 5%.`]),
  P('ec-04', 'econo', 'mco', 1, R`Estimaste $\hat{y} = 2 + 0.5x$. ¿Cuál es el valor predicho cuando $x = 10$?`, 7, [
    R`Sustituye $x = 10$ en la recta estimada.`,
    R`$\hat{y} = 2 + 0.5\cdot 10 = 7$.`]),
  P('ec-05', 'econo', 'mco', 2, R`Si $\text{Cov}(x,y) = 12$ y $\text{Var}(x) = 4$, ¿cuál es la pendiente MCO $\hat\beta_1$?`, 3, [
    R`En regresión simple: $\hat\beta_1 = \frac{\text{Cov}(x,y)}{\text{Var}(x)}$.`,
    R`$\hat\beta_1 = \frac{12}{4} = 3$.`]),
  P('ec-06', 'econo', 'mco', 1, R`Una regresión tiene suma de cuadrados explicada $SCE = 80$ y total $SCT = 100$. ¿Cuál es el $R^2$?`, 0.8, [
    R`$R^2 = \frac{SCE}{SCT}$.`,
    R`$R^2 = \frac{80}{100} = 0.8$: el modelo explica el 80% de la variación de $y$.`]),
  M('ec-07', 'econo', 'mco', 2, R`En el modelo $\ln(y) = \beta_0 + \beta_1\ln(x) + u$, el coeficiente $\beta_1$ se interpreta como:`,
    [R`Una elasticidad: cambio % en $y$ ante un cambio de 1% en $x$`, R`El cambio en unidades de $y$ por unidad de $x$`, R`El cambio % en $y$ por unidad de $x$`, R`El $R^2$ del modelo`], [
      R`En log-log, $\beta_1 = \frac{d\ln y}{d\ln x}$.`,
      R`Un cambio de 1% en $x$ se asocia con un cambio de $\beta_1$% en $y$: es una elasticidad.`]),
  M('ec-08', 'econo', 'problemas', 2, R`Si los errores son heterocedásticos, los estimadores MCO:`,
    ['Siguen siendo insesgados, pero los errores estándar usuales son incorrectos', 'Se vuelven sesgados', 'Dan un R² igual a cero', 'No se pueden calcular'], [
      R`Homocedasticidad: $\text{Var}(u\mid x) = \sigma^2$. Cuando falla, el insesgamiento no se pierde.`,
      R`Lo que falla es la fórmula de la varianza: las pruebas $t$ y $F$ usuales dejan de ser válidas.`,
      R`Solución: errores estándar robustos (White) o MCG.`], { subtema: 'heterocedasticidad' }),
  M('ec-09', 'econo', 'panel', 2, R`En datos de panel, la prueba de Hausman sirve para elegir entre:`,
    ['Efectos fijos y efectos aleatorios', 'MCO y máxima verosimilitud', 'Modelos lineales y logarítmicos', 'Series estacionarias y no estacionarias'], [
      R`Efectos aleatorios supone que el efecto individual no se correlaciona con los regresores.`,
      R`Hausman compara ambos estimadores: si difieren de forma significativa, ese supuesto falla.`,
      R`Si se rechaza $H_0$, se prefieren efectos fijos.`]),
  C('ec-10', 'econo', 'problemas', 3, 'Estimas con MCO el efecto de los años de educación sobre el salario en Colombia, pero no observas la habilidad de cada persona, que está correlacionada con la educación.',
    '¿Qué problema hay y qué solución es adecuada?',
    ['Endogeneidad por variable omitida; usar variables instrumentales', 'Multicolinealidad; eliminar la educación del modelo', 'Heterocedasticidad; aumentar la muestra', 'Autocorrelación; usar datos de corte transversal'], [
      R`La habilidad queda en el error $u$ y se correlaciona con la educación: $\text{Cov}(x,u) \neq 0$.`,
      R`MCO queda sesgado e inconsistente (sesgo por variable omitida).`,
      R`Un instrumento válido se correlaciona con la educación pero no con $u$; por ejemplo, la distancia a una universidad.`], F(['problemas', 'mco'])),
  P('ec-11', 'econo', 'mco', 2, R`Estimaste $\hat\beta_1 = 3$ con error estándar $1.2$. Calcula el estadístico $t$ para $H_0: \beta_1 = 0$.`, 2.5, [
    R`$t = \frac{3}{1.2} = 2.5$.`,
    R`Como $2.5 > 1.96$, se rechaza $H_0$ al 5%: la variable es estadísticamente significativa.`], F(['mco', 'prob'])),
  M('ec-12', 'econo', 'panel', 3, R`Regresar una serie de tiempo no estacionaria (por ejemplo, el PIB colombiano con tendencia) sobre otra también no estacionaria puede producir:`,
    [R`Una regresión espuria: $R^2$ alto sin relación real`, 'Estimadores siempre más eficientes', 'Ausencia total de autocorrelación', 'Errores homocedásticos garantizados'], [
      R`Dos series con tendencia parecen relacionadas aunque no lo estén.`,
      R`Revisa estacionariedad con Dickey-Fuller y, si hay raíz unitaria, diferencia las series.`,
      R`Si las series están cointegradas, la relación de largo plazo sí es válida.`], F(['panel', 'problemas'])),

  // ───────── CONTEXTO E HISTORIA · Economía colombiana ─────────
  M('co-01', 'colombia', 'banrep', 1, '¿Qué entidad calcula y publica el IPC, el PIB y la tasa de desempleo en Colombia?',
    ['El DANE', 'El Banco de la República', 'El Ministerio de Hacienda', 'La Superintendencia Financiera'], [
      'El DANE (Departamento Administrativo Nacional de Estadística) produce las estadísticas oficiales.',
      'Publica el IPC mensual, el PIB trimestral y los indicadores del mercado laboral.']),
  M('co-02', 'colombia', 'banrep', 1, '¿Cuál es el principal instrumento de política monetaria del Banco de la República?',
    ['La tasa de interés de política', 'El impuesto de renta', 'El salario mínimo', 'El Presupuesto General de la Nación'], [
      'La Junta Directiva del Banco de la República fija la tasa de interés de política.',
      'Esa tasa guía el costo del dinero en la economía y, por esa vía, la inflación.']),
  M('co-03', 'colombia', 'banrep', 1, 'La meta de inflación de largo plazo del Banco de la República es:', ['3%', '5%', '1%', '10%'], [
    'Colombia opera con un esquema de inflación objetivo.',
    'La meta puntual es 3%, con un rango de más o menos 1 punto porcentual.']),
  C('co-04', 'colombia', 'fiscal', 2, 'El peso colombiano se deprecia con fuerza frente al dólar.', '¿Qué efecto es más probable en el corto plazo?',
    ['Las exportaciones ganan competitividad y sube la inflación de bienes importados', 'Las importaciones se abaratan', 'Baja el valor en pesos de la deuda externa', 'La inflación cae de forma automática'], [
      'Con el dólar más caro, los productos colombianos resultan más baratos en el exterior.',
      'Los bienes e insumos importados cuestan más pesos.',
      'Ese encarecimiento se traslada a los precios internos (pass-through), lo que presiona la inflación.']),
  M('co-05', 'colombia', 'fiscal', 1, '¿Qué encuesta del DANE se usa para medir el desempleo en Colombia?',
    ['La Gran Encuesta Integrada de Hogares (GEIH)', 'El Censo Económico', 'La Encuesta Anual Manufacturera', 'La Encuesta de Calidad del Aire'], [
      'La GEIH recoge información de empleo, desempleo e ingresos de los hogares.',
      'Con ella el DANE calcula la tasa de desempleo mensual.']),
  M('co-06', 'colombia', 'pensamiento', 1, 'Según la teoría keynesiana, en una recesión con desempleo:',
    ['La demanda agregada es insuficiente y el gasto público puede estabilizar', 'Los mercados se ajustan solos y rápido', 'El dinero es neutral incluso en el corto plazo', 'La oferta crea siempre su propia demanda'], [
      'Para Keynes, el producto lo determina la demanda agregada efectiva.',
      'Con rigideces de precios y salarios, el desempleo no se corrige solo en el corto plazo.',
      'El gasto público puede compensar la caída de la demanda privada.']),
  M('co-07', 'colombia', 'pensamiento', 1, 'La idea de la "mano invisible", asociada a la escuela clásica, la planteó:',
    ['Adam Smith', 'John Maynard Keynes', 'Milton Friedman', 'Karl Marx'], [
      'Adam Smith la expuso en La riqueza de las naciones (1776).',
      'Plantea que la búsqueda del interés propio, coordinada por los precios, puede generar bienestar social.']),
  M('co-08', 'colombia', 'historia', 2, 'A comienzos de los años noventa, Colombia pasó de un modelo de sustitución de importaciones a:',
    ['La apertura económica, con reducción de aranceles y más integración comercial', 'Una economía de planificación central', 'Un régimen de cambio fijo con el dólar', 'La prohibición de las importaciones'], [
      'Durante décadas se protegió la industria nacional con aranceles y restricciones.',
      'Con la apertura de inicios de los noventa se redujeron aranceles y se buscó más competencia externa.']),
  M('co-09', 'colombia', 'historia', 2, 'La Constitución de 1991 estableció que el Banco de la República:',
    ['Es autónomo y su función básica es mantener el poder adquisitivo de la moneda', 'Depende directamente del Presidente', 'Debe financiar sin límite el déficit del Gobierno', 'Fija el salario mínimo cada año'], [
      'La Constitución de 1991 le dio autonomía al Banco de la República.',
      'Su mandato básico es mantener el poder adquisitivo de la moneda, en coordinación con la política económica general.']),
  C('co-10', 'colombia', 'banrep', 2, 'La inflación anual en Colombia está muy por encima de la meta y la Junta Directiva del Banco de la República sube la tasa de interés de política.',
    '¿Cuál es el canal de transmisión esperado?',
    ['El crédito se encarece, cae la demanda agregada y la inflación baja con rezago', 'Sube el gasto público y la inflación baja de inmediato', 'Bajan las tasas de los bancos y aumenta el consumo', 'El peso se deprecia y las importaciones se abaratan'], [
      'Sube la tasa de política y los bancos encarecen sus créditos.',
      'Caen el consumo y la inversión financiados con crédito: baja la demanda agregada.',
      'Con menos presión de demanda, la inflación converge a la meta con un rezago de varios trimestres.'], F(['banrep', 'fiscal'])),
  C('co-11', 'colombia', 'pensamiento', 2, 'En plena recesión, el Gobierno aumenta el gasto en infraestructura para reactivar el empleo.',
    '¿Qué escuela de pensamiento respalda con más claridad esta política?',
    ['La keynesiana', 'La clásica', 'La monetarista', 'La fisiocrática'], [
      'La política busca elevar la demanda agregada con gasto público.',
      'Es el núcleo de la propuesta keynesiana para salir de una recesión.',
      'Clásicos y monetaristas confían más en el ajuste de los mercados y en reglas estables.'], F(['pensamiento', 'fiscal'])),
  M('co-12', 'colombia', 'historia', 2, 'Durante buena parte del siglo XX, el principal producto de exportación de Colombia fue:',
    ['El café', 'El petróleo', 'El carbón', 'Las flores'], [
      'El café dominó las exportaciones colombianas durante gran parte del siglo XX.',
      'Su precio internacional marcaba el ciclo del sector externo y de los ingresos públicos.',
      'Desde finales de siglo ganaron peso el petróleo y la minería.'], F(['historia', 'fiscal'])),

  // ───────── INTEGRACIÓN · Economía internacional y pública ─────────
  P('in-01', 'internacional', 'comercio', 2, R`Colombia produce 1 tonelada de café con 10 horas o 1 tonelada de flores con 5 horas. ¿Cuál es el costo de oportunidad de 1 tonelada de café en Colombia, medido en toneladas de flores?`, 2, [
    R`Costo de oportunidad del café = horas del café / horas de las flores.`,
    R`$\frac{10}{5} = 2$ toneladas de flores por tonelada de café.`]),
  M('in-02', 'internacional', 'comercio', 2, R`El costo de oportunidad del café es 2 toneladas de flores en Colombia y 3 en Ecuador. ¿En qué debería especializarse Colombia?`,
    ['En café', 'En flores', 'En ambos por igual', 'En ninguno: no conviene comerciar'], [
      'La ventaja comparativa la tiene quien produce con menor costo de oportunidad.',
      'Colombia renuncia a menos flores por cada tonelada de café (2 frente a 3).',
      'Colombia se especializa en café y Ecuador en flores: ambos ganan con el comercio.']),
  M('in-03', 'internacional', 'comercio', 1, 'En un país pequeño, un arancel a la importación de un bien normalmente:',
    ['Sube el precio interno, aumenta la producción nacional y reduce el consumo', 'Baja el precio interno', 'Aumenta las importaciones', 'No afecta el precio interno'], [
      'El precio interno pasa a ser el precio mundial más el arancel.',
      'Los productores nacionales venden más y los consumidores compran menos.',
      'Las importaciones caen y aparece una pérdida de eficiencia.']),
  M('in-04', 'internacional', 'publica', 1, 'Un bien público puro se caracteriza por ser:', ['No rival y no excluible', 'Rival y excluible', 'Rival y no excluible', 'No rival y excluible'], [
    'No rival: que una persona lo use no reduce lo que queda para otra.',
    'No excluible: no se puede impedir que alguien lo use.',
    'Ejemplo: la defensa nacional. Por el problema del polizón, el mercado lo provee de menos.']),
  M('in-05', 'internacional', 'publica', 2, 'Un impuesto pigouviano busca:',
    ['Igualar el costo privado al costo social de una externalidad negativa', 'Aumentar el recaudo sin cambiar comportamientos', 'Subsidiar a las empresas contaminantes', 'Eliminar todos los bienes públicos'], [
      'La externalidad separa el costo privado del social.',
      'Un impuesto igual al daño marginal hace que la firma internalice ese costo.',
      'Así la cantidad producida vuelve al óptimo social.']),
  M('in-06', 'internacional', 'investigacion', 1, 'Para estudiar la evolución de la tasa de interés de política en Colombia, la fuente primaria más adecuada es:',
    ['Las series estadísticas del Banco de la República', 'Un blog de opinión económica', 'Una red social de noticias', 'Un resumen de otro estudiante'], [
      'La fuente primaria es la entidad que produce el dato.',
      'El Banco de la República publica las series históricas de su tasa de política.']),
  M('in-07', 'internacional', 'investigacion', 2, 'En un ensayo de investigación, una buena pregunta de investigación debe ser:',
    ['Específica, delimitada en tiempo y lugar, y respondible con datos disponibles', 'Lo más amplia posible para cubrir todo el tema', 'Una opinión que no necesita datos', 'Una pregunta de respuesta sí o no sin contexto'], [
      'Delimitar tiempo, lugar y población hace la pregunta respondible.',
      'Comprobar antes que existan datos (DANE, BanRep, encuestas) evita callejones sin salida.']),
  P('in-08', 'internacional', 'comercio', 3, R`Un país pequeño importa un bien a precio mundial 10. Con un arancel de 2 por unidad, las importaciones bajan a 30 unidades. ¿Cuánto recauda el gobierno?`, 60, [
    R`Recaudo arancelario $=$ arancel $\times$ importaciones con arancel.`,
    R`$2\times 30 = 60$.`,
    R`Ese recaudo es una transferencia; la pérdida de eficiencia son los dos triángulos de producción y consumo.`], F(['comercio', 'publica'])),
  C('in-09', 'internacional', 'investigacion', 2, 'Quieres evaluar si un subsidio de transporte para estudiantes en Medellín aumentó la asistencia universitaria.',
    '¿Qué diseño de investigación es más sólido?',
    ['Comparar el cambio en la asistencia de beneficiarios frente a un grupo similar no beneficiario, antes y después (diferencias en diferencias)', 'Comparar solo la asistencia de los beneficiarios después del subsidio', 'Preguntar a los beneficiarios si les gustó el subsidio', 'Comparar Medellín con otro país'], [
      'Mirar solo a los beneficiarios no separa el efecto del subsidio de otras tendencias.',
      'Un grupo de control similar muestra qué habría pasado sin el subsidio.',
      'Diferencias en diferencias resta el cambio del control al cambio de los tratados.'], F(['investigacion', 'publica'])),
  M('in-10', 'internacional', 'comercio', 2, 'Para medir la apertura comercial de Colombia en un ensayo, un indicador estándar es:',
    ['(Exportaciones + Importaciones) / PIB', 'Exportaciones − Importaciones', 'PIB / población', 'Inflación − tasa de interés'], [
      'El grado de apertura mide el peso del comercio exterior en la economía.',
      'Se calcula como $(X + M)/PIB$ con datos del DANE y del Banco de la República.'], F(['comercio', 'investigacion'])),
];
