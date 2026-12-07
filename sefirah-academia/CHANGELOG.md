# Registro de cambios — Sefirah · Academia de Economía v1.1

© 2026 FRPROGRAMITY · by FR

## Fase 3 — Grimorio, investigaciones, simulacros y respaldo
- Grimorio con apuntes, lecturas, fichas bibliográficas y notas vinculadas a materia y tema.
- 5 plantillas guiadas de investigación sobre Colombia: mercado laboral, inflación y política monetaria, sector externo y TRM, desigualdad y pobreza, política fiscal.
- Simulacros de Parcial y Final con número de preguntas y minutos por pregunta configurables (el Final mantiene al menos 30% de integradoras).
- Exportar e importar respaldo en JSON con validación estricta.

## Fase 4 — Laboratorio econométrico y persistencia
- 7 escenarios: MCO, heterocedasticidad, multicolinealidad, endogeneidad y VI, panel, series de tiempo y tus propios datos en CSV.
- Guardado automático en localStorage con copia en IndexedDB y recuperación.

## Diez rondas de mejoras

### Ronda 1 — Estética y ambientación
1. Ilustración original de bienvenida: luna carmesí, castillo y cielo estrellado.
2. Niebla animada que deriva al pie del castillo.
3. Sigilo original del profesor Klein (ojo en círculo dorado).
4. Tarjetas de Klein con tipografía Cormorant y entrada suave.
5. Insignia de la Secuencia actual junto a la marca.
6. Cinta de los 10 semestres agrupada por años.
7. Mapa de constancia de 35 días con cuatro intensidades.
8. Ícono de matraz para el Laboratorio.
9. Paleta de 14 colores para distinguir departamentos en el panel.
10. Bandas de intervalo de confianza MCO frente a VI con la línea del valor verdadero.

### Ronda 2 — Botones y micro-interacciones
11. Avisos flotantes al guardar, copiar, importar y restaurar.
12. Botones con leve hundimiento al presionar.
13. Temporizador que late en los últimos 2 minutos.
14. Puntos verde y rojo con cada respuesta durante el ritual.
15. Barra de avance animada en rituales y en el estudio de cartas.
16. Desplazamiento automático hacia la retroalimentación al responder.
17. Atajos 1 a 6 para elegir opción, con el número visible en cada opción.
18. Atajo N para pasar a la siguiente pregunta.
19. Botón «Limpiar filtros» en Rituales.
20. Botón «Repetir las falladas» en los resultados.

### Ronda 3 — Pistas socráticas del profesor Klein
21. Pistas para los 23 temas del currículo (2 o 3 por tema).
22. Tres pistas generales que rotan cuando se agotan las del tema.
23. Pregunta de reflexión de Klein antes de la resolución cuando fallas.
24. Klein guarda silencio en simulacros y Rituales de Ascenso.
25. Frase del día según el año de carrera: 20 frases originales, 4 por año.
26. Pregunta socrática en cada escenario del laboratorio.
27. Pregunta guía en el editor de investigaciones.
28. Las pistas no restan dominio: preguntan, no revelan.
29. Titular de la frase del día con el año de carrera.
30. Aviso legal del homenaje al personaje, sin usar su imagen.

### Ronda 4 — Rigor económico y matemático
31. Distribuciones t, F y chi-cuadrado exactas (beta y gamma incompletas), verificadas contra tablas.
32. Errores estándar robustos HC1.
33. Prueba de Breusch-Pagan (versión de Koenker).
34. VIF con umbrales 5 y 10.
35. MC2E con errores estándar corregidos y F de la primera etapa.
36. Efectos fijos con grados de libertad corregidos por las N medias.
37. Dickey-Fuller con la nota del valor crítico de Engle-Granger para residuos.
38. Durbin-Watson.
39. Colinealidad perfecta detectada con mensaje claro en lugar de resultados absurdos.
40. Plantilla fiscal con la dinámica de la deuda: Δd = (r − g)·d − superávit primario.

### Ronda 5 — Gráficas
41. Dispersión con recta MCO y relación verdadera punteada.
42. Residuos contra valores ajustados.
43. Series de tiempo con dos líneas y leyenda.
44. Primera etapa de VI graficada.
45. Barras de VIF coloreadas por gravedad.
46. Panel coloreado por departamento con leyenda.
47. Puntos más pequeños con más de 400 observaciones.
48. Ejes sin «−0» por redondeo.
49. Gráficas para tus datos CSV, con recta cuando hay un solo regresor.
50. «Copiar tabla» de regresión en formato tabulado para Excel o Sheets.

### Ronda 6 — Dedicatoria y firma
51. Pantalla de bienvenida en la primera visita.
52. Dedicatoria editable (hasta 2.000 caracteres) con texto inicial.
53. Panel de firma con dedo o mouse, nítido en pantallas de alta densidad.
54. La firma aparece al pie de la dedicatoria.
55. Botones para limpiar el trazo y borrar la firma guardada.
56. La firma se valida como PNG en base64 antes de mostrarse o restaurarse.
57. Nombre de la estudiante y saludo en el Castillo.
58. Dedicatoria accesible desde el pie de página y desde el Castillo.
59. Firma y dedicatoria incluidas en el respaldo.
60. Perfil con universidad y semestre editables.

### Ronda 7 — Simulacros
61. Número de preguntas configurable (5 a 20).
62. Minutos por pregunta configurables (2 a 15), guardados en ajustes.
63. Duración total visible antes de empezar.
64. Los simulacros desde la mesa del Castillo usan el mismo ajuste.
65. Confirmación antes de terminar un simulacro incompleto.
66. Desglose de aciertos por tema, del más débil al más fuerte.
67. Atajos de teclado anunciados durante el simulacro.
68. Temporizador marcado como `timer` para lectores de pantalla.
69. «Cerrar semestre» archiva el historial y reabre los Rituales de Ascenso.
70. Historial de semestres con Secuencia y digestión media.

### Ronda 8 — Diseño responsivo y accesibilidad
71. Navegación desplazable en horizontal en el móvil.
72. Botón «Saltar al contenido».
73. Foco en el título principal al cambiar de sección.
74. Título de la pestaña según la sección.
75. Laboratorio en una columna en pantallas medianas y con panel fijo en las grandes.
76. Resumen de la investigación fijo al desplazarse en pantallas grandes.
77. Sin desborde horizontal a 375 px (verificado en Castillo y Laboratorio).
78. Etiquetas asociadas a todos los campos nuevos.
79. Ajuste propio para desactivar animaciones, además de `prefers-reduced-motion`.
80. Estilos de impresión: oculta navegación y botones y usa fondo blanco.

### Ronda 9 — Grimorio e investigación
81. Búsqueda en título, contenido y etiquetas.
82. Filtros por tipo y materia.
83. Fijar notas arriba.
84. Vista previa con KaTeX, fórmulas en bloque con $$, listas y títulos.
85. Contador de caracteres y guardado automático.
86. Importar archivos .txt y .md (hasta 200 KB).
87. Copiar una nota en Markdown.
88. Preguntas de investigación sugeridas, insertables con un clic.
89. Insertar las fichas bibliográficas en la sección de bibliografía.
90. Contador de palabras y exportación a Markdown con créditos.

### Ronda 10 — Persistencia, rendimiento y seguridad
91. Copia en IndexedDB con recuperación automática si se borra localStorage.
92. Escritura en IndexedDB diferida 700 ms para no bloquear la interfaz.
93. Indicador de guardado con hora y aviso si el almacenamiento falla.
94. El estado guardado se valida al cargar; un JSON corrupto no rompe la app.
95. Importación validada campo a campo: descarta claves desconocidas y `__proto__`.
96. URLs que no son http(s) se descartan en fichas y referencias.
97. Nombres de columnas CSV saneados y límites de 5.000 filas y 12 columnas.
98. Cálculos del laboratorio memorizados: solo se recalculan al cambiar parámetros.
99. Errores matemáticos capturados y mostrados como mensaje.
100. Respaldo limitado a 5 MB y cada texto a una longitud máxima.

## Auditoría final
- XSS: todo texto del usuario se renderiza como texto (React); el LaTeX pasa por KaTeX sin `trust`. Probado con `<img onerror>` y `<script>` en dedicatoria, notas y respaldo importado.
- División por cero: Digestión con temas vacíos, materias sin evaluaciones, precisión sin respuestas y regresiones singulares devuelven 0, «—» o un mensaje. Sin `NaN` ni `Infinity` en pantalla con estado vacío.
- Persistencia comprobada tras recargar: progreso, firma, notas e investigaciones.
- Pendiente conocido: la importación de PDF no está incluida (solo .txt y .md).

---

## v1.1 — Aprender, pizarra y 15 rondas más

### Ronda 11 — Lecciones de Cuantitativo y Microeconomía
101. Lección: Límites y derivadas.
102. Lección: Derivadas parciales y elasticidades.
103. Lección: Optimización y Lagrange.
104. Lección: Álgebra lineal (con regla de Cramer).
105. Lección: Oferta, demanda, elasticidades e impuestos.
106. Lección: Teoría del consumidor.
107. Lección: Firma y estructuras de mercado.
108. Lección: Fallos de mercado y bienestar.
109. Ejemplo resuelto que se revela paso a paso.
110. Botones «Mostrar todo» y «Ocultar los pasos e intentarlo solo».

### Ronda 12 — Lecciones de Macroeconomía y Econometría
111. Lección: Contabilidad nacional.
112. Lección: Renta-gasto e IS-LM.
113. Lección: Economía abierta y Mundell-Fleming.
114. Lección: OA-DA, Phillips y crecimiento.
115. Lección: Probabilidad e inferencia.
116. Lección: Regresión MCO.
117. Lección: Violaciones de supuestos.
118. Lección: Panel y series de tiempo.
119. Tiempo estimado de lectura en cada lección.
120. «Marcar como entendida» (y quitar la marca).

### Ronda 13 — Lecciones de Colombia e Integración
121. Lección: Banco de la República y política monetaria.
122. Lección: Política fiscal, sector externo y empleo (dinámica de la deuda).
123. Lección: Historia del pensamiento económico.
124. Lección: Historia económica de Colombia.
125. Lección: Comercio internacional.
126. Lección: Economía pública (incidencia de impuestos).
127. Lección: Base para investigar (diferencias en diferencias).
128. Sección «Error común» en cada lección.
129. Navegación a la lección anterior y a la siguiente.
130. Pregunta del profesor Klein antes de mostrar el ejemplo.

### Ronda 14 — Ruta de aprendizaje
131. Lección recomendada: la primera que no has entendido.
132. Cuando terminas todas, recomienda el tema con menos dominio.
133. Contador de lecciones entendidas.
134. Barra de avance global.
135. Avance por materia.
136. Estado «Entendida» o «Pendiente» en cada tema.
137. Dominio del tema visible junto a su lección.
138. Corte en el que se evalúa cada tema.
139. Marcas «con gráfica» y «con laboratorio».
140. Búsqueda de lecciones y filtro por área.

### Ronda 15 — Glosario y práctica desde la lección
141. Glosario de 34 términos.
142. Búsqueda en el glosario.
143. Orden alfabético en español.
144. Cada término enlaza a su lección.
145. Fórmulas con KaTeX en las definiciones.
146. Estado vacío cuando la búsqueda no encuentra nada.
147. «Practicar este tema»: 5 preguntas del tema, incluidas las integradoras que lo usan.
148. «Mover la gráfica» desde la lección.
149. «Ir al laboratorio» desde las lecciones de econometría.
150. «Dibujarlo en la pizarra» desde cada lección.

### Ronda 16 — Aprender y practicar conectados
151. Tras fallar una pregunta, botón para repasar la lección del tema.
152. Ese botón no aparece en simulacros.
153. En la mesa del Castillo, cada tema abre su lección.
154. «Ver lección» en cada Carta de Blasfemia.
155. Siguiente lección recomendada en el Castillo.
156. El menú «Aprender» abre la ruta, no la última lección vista.
157. Cada lección abre desde arriba de la página.
158. Aviso al marcar una lección como entendida.
159. Logro al entender la primera lección.
160. Ícono de libro abierto para Aprender en la navegación.

### Ronda 17 — Pizarra: trazo
161. Lápiz.
162. Resaltador translúcido.
163. Borrador que borra los trazos sin borrar el fondo.
164. Siete colores pensados para fondo oscuro y claro.
165. Tres grosores.
166. Trazos suavizados con curvas.
167. Eventos de puntero agrupados para trazos fluidos.
168. Redibujado sincronizado con el refresco de pantalla.
169. Funciona con dedo, lápiz óptico y mouse.
170. Lienzo de 1600 × 1000 que se adapta a cualquier pantalla.

### Ronda 18 — Pizarra: formas y texto
171. Línea.
172. Flecha con punta proporcional al grosor.
173. Rectángulo.
174. Elipse.
175. Vista previa de la forma mientras arrastras.
176. Texto de varias líneas con tamaño según el grosor.
177. Aviso si eliges Texto sin haber escrito nada.
178. Cursor distinto según la herramienta.
179. Deshacer.
180. Rehacer (se vacía al dibujar algo nuevo, como en cualquier editor).

### Ronda 19 — Pizarra: atajos y fondos
181. Atajos de herramienta: P, R, E, L, F, C, O y T.
182. Ctrl+Z, Ctrl+Shift+Z y Ctrl+Y.
183. Los atajos no se activan mientras escribes en un campo.
184. Fondo de pizarra oscura.
185. Fondo de cuadrícula.
186. Fondo con ejes P–Q para oferta y demanda.
187. Fondo de plano cartesiano.
188. Fondo de papel claro.
189. «Limpiar» con confirmación.
190. Barra de herramientas accesible: botones con estado presionado y colores como opciones con nombre.

### Ronda 20 — Pizarra: galería
191. Guardar con título.
192. Título automático con la fecha si no escribes uno.
193. La imagen guardada une fondo y trazos.
194. Galería con miniaturas.
195. «Continuar» una pizarra guardada para seguir dibujando encima.
196. Eliminar con confirmación.
197. Máximo de 12 pizarras con aviso.
198. Límite de 1,5 MB por pizarra.
199. Espacio usado visible en KB.
200. Estado vacío con una sugerencia de uso.

### Ronda 21 — Pizarra dentro de los rituales
201. Botón «Pizarra» en cada ritual y simulacro.
202. Pizarra de borrador a pantalla completa sobre la pregunta.
203. El dibujo se conserva al cerrarla y volver a abrirla en la misma sesión.
204. Esc para volver a la pregunta.
205. Atajos activos solo mientras la pizarra está abierta.
206. Disponible en simulacros: es papel de borrador, no da pistas.
207. Se puede guardar en la galería desde el ritual.
208. Campos con identificadores propios para no chocar con la página de Pizarra.
209. Logro «Tiza dorada» al guardar la primera pizarra.
210. Las pizarras del respaldo se aceptan solo como PNG válido.

### Ronda 22 — Meta diaria y concentración
211. Meta diaria configurable (5 a 50 preguntas).
212. Anillo de progreso animado.
213. Mensaje con lo que falta o «meta cumplida», y anillo dorado al cumplirla.
214. Bloques de concentración de 15, 25, 45 o 50 minutos.
215. Descanso automático de 5 minutos.
216. Pausar, seguir y reiniciar.
217. El temporizador sigue aunque cambies de sección.
218. Cada bloque completado baja 10 puntos la Pérdida de Control.
219. Contador de bloques del día.
220. Avisos al terminar el bloque y el descanso.

### Ronda 23 — Logros
221. Primer paso en la niebla: primera respuesta.
222. Diez certezas: 10 aciertos.
223. Cien rituales: 100 respuestas.
224. Constancia: 3 días seguidos.
225. Una semana sin soltar el hilo: 7 días seguidos.
226. Primera poción digerida: Secuencia 8.
227. Guardián del Equilibrio: Secuencia 5.
228. Lectora del Castillo: 10 lecciones.
229. Biblioteca completa: todas las lecciones.
230. Mente enfocada: 4 bloques de concentración.

### Ronda 24 — Logros y respaldo
231. Los logros se calculan desde tu progreso: no hay contadores que se puedan desincronizar.
232. Las rachas usan la mejor racha histórica.
233. Aviso al desbloquear un logro.
234. Sellos con descripción al pasar el cursor.
235. Nombre de cada sello para lectores de pantalla.
236. Contador de logros obtenidos.
237. Último logro obtenido a la vista.
238. El respaldo incluye lecciones entendidas, pizarras, bloques de concentración y metas.
239. Rangos validados al importar (meta de 5 a 200, bloque de 10 a 90 minutos).
240. Respaldos de hasta 25 MB para incluir las pizarras.

### Ronda 25 — Calidad y publicación
241. 5 pruebas nuevas: lección por tema, glosario, recomendación, logros, racha y respaldo.
242. Prueba estricta de KaTeX en las lecciones (encontró y corrigió una tilde en modo matemático).
243. Prueba de punta a punta de lecciones, pizarra, meta, concentración y logros.
244. Pizarra corregida para no desbordar en el móvil (375 px).
245. Despliegue automático a GitHub Pages con GitHub Actions (pruebas antes de publicar).
246. Carpeta `docs/` armada para publicar sin Actions.
247. Archivo `.nojekyll` para que GitHub sirva el HTML tal cual.
248. Descripción, color de tema, vista previa al compartir e ícono propio.
249. Mensaje para navegadores sin JavaScript.
250. `package.json` limpio (solo TypeScript para compilar) y `.gitignore`.
