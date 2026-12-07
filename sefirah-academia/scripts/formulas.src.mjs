// Cartas de Blasfemia: fórmulas y modelos clave. `formula` es LaTeX en modo display (sin $).
// `explicacion` admite LaTeX inline entre $...$. `grafica` enlaza con una gráfica interactiva.
const R = String.raw;
const AREA = { mate: 'cuantitativo', micro: 'micro', macro: 'macro', econo: 'econometria', colombia: 'contexto', internacional: 'integracion' };
const C = (id, materia, tema, titulo, formula, explicacion, x = {}) => ({ id, area: AREA[materia], materia, tema, titulo, formula, explicacion, ...x });

export const CARTAS = [
  // Cuantitativo
  C('f-potencia', 'mate', 'derivadas', 'Regla de la potencia', R`\frac{d}{dx}\,x^n = n\,x^{n-1}`, R`Base de todo costo, ingreso o beneficio marginal: si $C(q) = 0.5q^2$, entonces $CMg = q$.`),
  C('f-cadena', 'mate', 'derivadas', 'Regla de la cadena', R`\frac{d}{dx}\,f(g(x)) = f'(g(x))\cdot g'(x)`, R`Aparece al derivar utilidades o producciones compuestas, como $\ln(Q(L))$.`),
  C('f-elasticidad-cd', 'mate', 'parciales', 'Elasticidad parcial', R`\varepsilon_{Q,L} = \frac{\partial Q}{\partial L}\cdot\frac{L}{Q}`, R`En una Cobb-Douglas $Q = AL^{\alpha}K^{\beta}$ la elasticidad respecto a $L$ es $\alpha$.`),
  C('f-lagrange', 'mate', 'optimizacion', 'Lagrangiano', R`\mathcal{L} = f(x,y) + \lambda\,\big[c - g(x,y)\big]`, R`Condiciones: $f_x = \lambda g_x$, $f_y = \lambda g_y$ y $g(x,y) = c$. $\lambda$ es el valor marginal de relajar la restricción.`),
  C('f-hessiano', 'mate', 'optimizacion', 'Segundo orden con dos variables', R`|H| = f_{xx}\,f_{yy} - f_{xy}^2`, R`Mínimo si $f_{xx} > 0$ y $|H| > 0$; máximo si $f_{xx} < 0$ y $|H| > 0$; punto de silla si $|H| < 0$.`),
  C('f-det', 'mate', 'algebra', 'Determinante e inversa 2×2', R`A^{-1} = \frac{1}{ad - bc}\begin{pmatrix} d & -b \\ -c & a \end{pmatrix}`, R`Solo existe si $|A| = ad - bc \neq 0$. Sirve para resolver sistemas $Ax = b$ como $x = A^{-1}b$.`),

  // Micro
  C('f-elasticidad', 'micro', 'mercado', 'Elasticidad precio de la demanda', R`\varepsilon = \frac{dQ}{dP}\cdot\frac{P}{Q}`, R`Inelástica si $|\varepsilon| < 1$ (subir el precio aumenta el ingreso total), elástica si $|\varepsilon| > 1$.`, { grafica: 'mercado' }),
  C('f-arco', 'micro', 'mercado', 'Elasticidad arco (punto medio)', R`\varepsilon = \frac{\Delta Q / \bar{Q}}{\Delta P / \bar{P}}`, R`Se usa cuando solo hay dos puntos de datos; $\bar Q$ y $\bar P$ son los promedios.`),
  C('f-img-elast', 'micro', 'mercado', 'Ingreso marginal y elasticidad', R`IMg = P\left(1 + \frac{1}{\varepsilon}\right)`, R`Explica por qué un monopolista nunca produce en el tramo inelástico: ahí $IMg < 0$.`),
  C('f-excedentes', 'micro', 'mercado', 'Excedentes con curvas lineales', R`EC = \tfrac{1}{2}\,Q^*\,(P_{m\acute{a}x} - P^*) \qquad EP = \tfrac{1}{2}\,Q^*\,(P^* - P_{m\acute{i}n})`, R`Son las áreas de los triángulos sobre y bajo el precio de equilibrio.`, { grafica: 'mercado' }),
  C('f-pie', 'micro', 'bienestar', 'Pérdida irrecuperable de un impuesto', R`PIE = \tfrac{1}{2}\; t\;(Q_0 - Q_t)`, R`La carga se reparte según las pendientes: paga más el lado más inelástico.`, { grafica: 'mercado' }),
  C('f-tms', 'micro', 'consumidor', 'Condición de óptimo del consumidor', R`TMS_{x,y} = \frac{UMg_x}{UMg_y} = \frac{P_x}{P_y}`, R`La curva de indiferencia es tangente a la restricción presupuestaria.`, { grafica: 'consumidor' }),
  C('f-cd-demanda', 'micro', 'consumidor', 'Demandas Cobb-Douglas', R`U = x^{\alpha}y^{1-\alpha} \;\Rightarrow\; x^* = \frac{\alpha M}{P_x},\quad y^* = \frac{(1-\alpha)M}{P_y}`, R`El consumidor gasta siempre la fracción $\alpha$ de su ingreso en $x$.`, { grafica: 'consumidor' }),
  C('f-slutsky', 'micro', 'consumidor', 'Ecuación de Slutsky', R`\frac{\partial x}{\partial P_x} = \frac{\partial h}{\partial P_x} - x\,\frac{\partial x}{\partial M}`, R`Efecto total = efecto sustitución (demanda compensada $h$) + efecto ingreso. Si el bien es normal, ambos van en la misma dirección.`),
  C('f-competencia', 'micro', 'firma', 'Firma en competencia perfecta', R`P = CMg \quad\text{(con } CMg \text{ creciente)}`, R`Cierra en el corto plazo si $P < \min CVMe$; en el largo plazo $P = \min CMe$ y el beneficio económico es cero.`),
  C('f-monopolio', 'micro', 'firma', 'Monopolio e índice de Lerner', R`IMg = CMg \qquad \frac{P - CMg}{P} = -\frac{1}{\varepsilon}`, R`Con demanda $P = a - bQ$ y $CMg = c$: $Q_m = \frac{a-c}{2b}$, la mitad de la cantidad competitiva.`, { grafica: 'monopolio' }),
  C('f-cournot', 'micro', 'firma', 'Duopolio de Cournot', R`P = a - b(q_1 + q_2),\ CMg = c \;\Rightarrow\; q_i^* = \frac{a - c}{3b}`, R`Cada firma elige su cantidad tomando la del rival como dada. El total queda entre monopolio y competencia.`),
  C('f-pigou', 'micro', 'bienestar', 'Externalidad e impuesto pigouviano', R`CMg_{social} = CMg_{privado} + DMg \qquad t^* = DMg(Q^{opt})`, R`El impuesto igual al daño marginal en el óptimo hace que la firma internalice la externalidad.`),

  // Macro
  C('f-pib', 'macro', 'cuentas', 'PIB por el gasto', R`Y = C + I + G + (X - M)`, R`El DANE publica el PIB por los enfoques de gasto, oferta e ingreso.`),
  C('f-deflactor', 'macro', 'cuentas', 'Deflactor e inflación', R`\text{Deflactor} = \frac{PIB_{nom}}{PIB_{real}}\times 100 \qquad \pi_t = \frac{IPC_t - IPC_{t-1}}{IPC_{t-1}}\times 100`, R`El deflactor cubre todo lo producido; el IPC, la canasta de los hogares.`),
  C('f-mercado-laboral', 'macro', 'cuentas', 'Indicadores del mercado laboral', R`TD = \frac{D}{PEA}\times 100 \qquad TGP = \frac{PEA}{PET}\times 100`, R`Tasa de desempleo y tasa global de participación, como las reporta el DANE con la GEIH.`),
  C('f-multiplicador', 'macro', 'islm', 'Multiplicadores keynesianos', R`k = \frac{1}{1-c} \qquad k_t = \frac{1}{1 - c(1-t)}`, R`Con impuesto proporcional $t$ el multiplicador es menor. El de presupuesto equilibrado vale 1.`, { grafica: 'islm' }),
  C('f-islm', 'macro', 'islm', 'Modelo IS-LM', R`IS:\; Y = C(Y-T) + I(i) + G \qquad LM:\; \frac{M}{P} = L(Y,\,i)`, R`La IS reúne el equilibrio de bienes; la LM, el del dinero. Su cruce da $Y^*$ e $i^*$.`, { grafica: 'islm' }),
  C('f-fisher', 'macro', 'islm', 'Ecuación de Fisher', R`i \approx r + \pi^e`, R`La tasa nominal es la real más la inflación esperada. Base para leer la tasa de política del BanRep.`),
  C('f-mundell', 'macro', 'abierta', 'Mundell-Fleming (movilidad perfecta)', R`IS^*:\; Y = C + I(i^*) + G + NX(e) \qquad LM^*:\; \frac{M}{P} = L(Y,\,i^*)`, R`Tipo flexible: la política monetaria mueve $Y$, la fiscal no. Tipo fijo: al revés.`, { grafica: 'mundell' }),
  C('f-tcr', 'macro', 'abierta', 'Tipo de cambio real', R`\varepsilon = \frac{e\,P^*}{P}`, R`Con $e$ en pesos por dólar, un aumento de $\varepsilon$ es una depreciación real: los bienes colombianos se abaratan afuera.`),
  C('f-phillips', 'macro', 'oada', 'Curva de Phillips con expectativas', R`\pi = \pi^e - \beta\,(u - u_n)`, R`A corto plazo hay disyuntiva entre inflación y desempleo; a largo plazo ($\pi = \pi^e$) la curva es vertical en $u_n$.`, { grafica: 'phillips' }),
  C('f-oada', 'macro', 'oada', 'Oferta y demanda agregadas', R`OA_{cp}:\; P = P^e + k\,(Y - Y_n) \qquad OA_{lp}:\; Y = Y_n`, R`Choque de demanda: $P$ e $Y$ se mueven juntos. Choque de oferta: estanflación.`, { grafica: 'oada' }),
  C('f-okun', 'macro', 'oada', 'Ley de Okun', R`\frac{Y - Y^*}{Y^*} = -\beta\,(u - u_n)`, R`Por cada punto de desempleo sobre la tasa natural, el producto cae unos $\beta$ puntos bajo el potencial.`),
  C('f-solow', 'macro', 'oada', 'Modelo de Solow', R`\Delta k = s\,f(k) - (n + \delta)\,k`, R`Estado estacionario: $s\,f(k^*) = (n+\delta)\,k^*$. Más ahorro sube el nivel de $k^*$, no la tasa de crecimiento de largo plazo.`),
  C('f-regla70', 'macro', 'oada', 'Regla del 70', R`\text{años para duplicar} \approx \frac{70}{g}`, R`Con $g$ en porcentaje anual: al 3,5% el PIB per cápita se duplica en unos 20 años.`),

  // Econometría
  C('f-mco', 'econo', 'mco', 'MCO en regresión simple', R`\hat\beta_1 = \frac{\sum (x_i - \bar x)(y_i - \bar y)}{\sum (x_i - \bar x)^2} \qquad \hat\beta_0 = \bar y - \hat\beta_1 \bar x`, R`Equivale a $\hat\beta_1 = \frac{Cov(x,y)}{Var(x)}$.`),
  C('f-mco-matriz', 'econo', 'mco', 'MCO en forma matricial', R`\hat\beta = (X'X)^{-1}X'y \qquad Var(\hat\beta) = \sigma^2 (X'X)^{-1}`, R`La segunda fórmula solo vale con homocedasticidad; si no, se usan errores robustos.`),
  C('f-r2', 'econo', 'mco', 'Bondad de ajuste', R`R^2 = \frac{SCE}{SCT} = 1 - \frac{SCR}{SCT} \qquad \bar R^2 = 1 - (1 - R^2)\frac{n-1}{n-k-1}`, R`El $\bar R^2$ penaliza agregar regresores que no aportan.`),
  C('f-t', 'econo', 'prob', 'Estadístico t', R`t = \frac{\hat\beta_j - \beta_{j,0}}{ee(\hat\beta_j)}`, R`Al 5% con muestra grande se rechaza $H_0$ si $|t| > 1.96$.`),
  C('f-logs', 'econo', 'mco', 'Interpretación con logaritmos', R`\begin{array}{ll} \text{log-log:} & \beta = \text{elasticidad} \\ \text{log-lin:} & 100\,\beta\,\%\ \text{por unidad de } x \\ \text{lin-log:} & \beta/100 \text{ unidades por } 1\%\ \text{de } x \end{array}`, R`Pregunta casi segura en parciales de econometría.`),
  C('f-vif', 'econo', 'problemas', 'Multicolinealidad: VIF', R`VIF_j = \frac{1}{1 - R_j^2}`, R`$R_j^2$ sale de regresar $x_j$ sobre los demás regresores. Un VIF mayor que 10 suele indicar problema.`),
  C('f-dw', 'econo', 'panel', 'Durbin-Watson', R`DW \approx 2\,(1 - \hat\rho)`, R`Cerca de 2: sin autocorrelación de primer orden; cerca de 0: autocorrelación positiva.`),

  // Contexto e integración
  C('f-apertura', 'internacional', 'comercio', 'Grado de apertura', R`\text{Apertura} = \frac{X + M}{PIB}`, R`Indicador estándar para ensayos sobre comercio exterior colombiano.`),
  C('f-ventaja', 'internacional', 'comercio', 'Ventaja comparativa', R`CO_A = \frac{\text{horas para producir } A}{\text{horas para producir } B}`, R`Se especializa quien tiene el menor costo de oportunidad, no quien produce más rápido.`),
  C('f-gini', 'colombia', 'fiscal', 'Coeficiente de Gini', R`G = \frac{A}{A + B}`, R`$A$ es el área entre la línea de igualdad y la curva de Lorenz; $B$, el área bajo la curva. 0 es igualdad total y 1, desigualdad total.`),
];
