/* ── Fase 4: Laboratorio econométrico ── */
const fmtP = (p) => (!Number.isFinite(p) ? '—' : p < 0.001 ? '<0,001' : num(p, 3));
const rango = (v, pad = 0.06) => { let a = Math.min(...v), b = Math.max(...v); if (a === b) { a -= 1; b += 1; } const d = (b - a) * pad; return [a - d, b + d]; };
const PALETA = ['#C9A45C', '#6C8EBF', '#4F9D7E', '#A487D4', '#B23A48', '#E0C27A', '#8A93A6', '#7CC3A6', '#9BB4DA', '#C3AEE6', '#E07A86', '#D9B26F', '#5A9BD4', '#B8BFCC'];

function TablaReg({ r, titulo, nota }) {
  return html`<div className="plaque p-4 overflow-x-auto">
    <h3 className="font-display text-[17px] text-bone">${titulo}</h3>
    <table className="mt-2 w-full text-[14px] tabular-nums">
      <thead><tr className="text-fog text-left"><th className="py-1 pr-3 font-normal">Variable</th><th className="py-1 px-2 font-normal text-right">Coef.</th><th className="py-1 px-2 font-normal text-right">${r.robustos ? 'Error est. robusto' : 'Error est.'}</th><th className="py-1 px-2 font-normal text-right">t</th><th className="py-1 pl-2 font-normal text-right">p</th></tr></thead>
      <tbody>${r.nombres.map((n, j) => html`<tr key=${n} className="border-t border-line">
        <td className="py-1.5 pr-3 text-bone whitespace-nowrap">${n}</td><td className="py-1.5 px-2 text-right whitespace-nowrap">${num(r.beta[j], 4)}<span className="text-goldb">${estrellas(r.p[j])}</span></td>
        <td className="py-1.5 px-2 text-right">${num(r.ee[j], 4)}</td><td className="py-1.5 px-2 text-right">${num(r.t[j], 2)}</td><td className="py-1.5 pl-2 text-right">${fmtP(r.p[j])}</td></tr>`)}</tbody>
    </table>
    <p className="mt-2 text-[13px] text-fog">n = ${r.n} · gl = ${r.gl}${Number.isFinite(r.r2) ? ` · R² = ${num(r.r2, 3)}` : ''}${Number.isFinite(r.r2adj) ? ` · R² ajustado = ${num(r.r2adj, 3)}` : ''}${Number.isFinite(r.F) ? ` · F = ${num(r.F, 2)} (p ${fmtP(r.pF)})` : ''}</p>
    <p className="text-[12px] text-fog">${'*** p < 0,01 · ** p < 0,05 · * p < 0,1'}${nota ? ' · ' + nota : ''}</p>
    <button className="btn-ghost !min-h-[36px] -ml-3 mt-1 text-[14px]" onClick=${() => navigator.clipboard.writeText(['Variable\tCoef.\tError est.\tt\tp', ...r.nombres.map((n, j) => [n, r.beta[j], r.ee[j], r.t[j], r.p[j]].map((x) => (typeof x === 'number' ? x.toFixed(4) : x)).join('\t')), `n\t${r.n}`, `R2\t${Number.isFinite(r.r2) ? r.r2.toFixed(4) : ''}`].join('\n')).then(() => avisar('Tabla copiada (pégala en Excel o Sheets)'), () => avisar('No se pudo copiar', 'error'))}>Copiar tabla</button>
  </div>`;
}

function Dispersion({ x, y, xl, yl, linea, grupos, etiqueta }) {
  const xr = rango(x); const yr = rango(y);
  const idx = grupos ? [...new Set(grupos)] : null;
  return html`<${Lienzo} xr=${xr} yr=${yr} xl=${xl} yl=${yl} etiqueta=${etiqueta}
    dibujar=${(sx, sy) => html`<g>
      ${x.map((xi, i) => html`<circle key=${i} cx=${sx(xi).toFixed(1)} cy=${sy(y[i]).toFixed(1)} r=${x.length > 400 ? 2.2 : 3.4} fill=${idx ? PALETA[idx.indexOf(grupos[i]) % PALETA.length] : '#6C8EBF'} opacity=".7"/>`)}
      ${(linea || []).map((l, i) => html`<path key=${i} d=${curva((v) => l.b0 + l.b1 * v, xr[0], xr[1], sx, sy, 2)} stroke=${l.color} strokeWidth="2.5" strokeDasharray=${l.punteada ? '7 5' : ''} fill="none"/>`)}
    </g>`}
    marcas=${() => html`<g>${(linea || []).map((l, i) => html`<${Rotulo} key=${i} x=${VW - MR - 6} y=${MTOP + 16 + i * 18} t=${l.nombre} c=${l.color} a="end"/>`)}</g>`}/>`;
}

function Residuos({ r }) {
  const xr = rango(r.ajustados); const lim = Math.max(...r.residuos.map(Math.abs)) * 1.1 || 1;
  return html`<${Lienzo} xr=${xr} yr=${[-lim, lim]} xl="Valores ajustados" yl="Residuos" etiqueta="Residuos contra ajustados"
    dibujar=${(sx, sy) => html`<g>${r.ajustados.map((a, i) => html`<circle key=${i} cx=${sx(a).toFixed(1)} cy=${sy(r.residuos[i]).toFixed(1)} r="2.6" fill="#A487D4" opacity=".65"/>`)}
      <path d=${`M${sx(xr[0])} ${sy(0)}H${sx(xr[1])}`} stroke="#E0C27A" strokeWidth="1.5"/></g>`}/>`;
}

function SerieTiempo({ t, series }) {
  const todos = series.flatMap((s) => s.v);
  return html`<${Lienzo} xr=${[t[0], t[t.length - 1]]} yr=${rango(todos)} xl="Periodo" yl="Nivel" etiqueta="Series de tiempo"
    dibujar=${(sx, sy) => html`<g>${series.map((s) => html`<path key=${s.nombre} d=${trazo(t.map((ti, i) => [ti, s.v[i]]), sx, sy)} stroke=${s.color} strokeWidth="2" fill="none"/>`)}</g>`}
    marcas=${() => html`<g>${series.map((s, i) => html`<${Rotulo} key=${s.nombre} x=${ML + 10} y=${MTOP + 16 + i * 18} t=${s.nombre} c=${s.color}/>`)}</g>`}/>`;
}

function LabMarco({ controles, figuras, resultados, klein, interpretacion, reset, otraMuestra }) {
  return html`<div className="grid gap-6 xl:grid-cols-[minmax(0,320px)_minmax(0,1fr)] items-start">
    <div className="grid gap-4 xl:sticky xl:top-4">
      <div className="plaque p-5 grid gap-3">${controles}
        <div className="flex flex-wrap gap-2 pt-1">${otraMuestra ? html`<button className="btn-line" onClick=${otraMuestra}>Nueva muestra</button>` : null}<button className="btn-ghost" onClick=${reset}>Restablecer</button></div></div>
      ${klein ? html`<${Klein} texto=${klein}/>` : null}
    </div>
    <div className="grid gap-5">
      ${interpretacion ? html`<div className="rounded-md border border-goldd/60 bg-gold/5 p-4 text-[16px]"><p className="text-[13px] text-goldb mb-1">Interpretación</p>${interpretacion}</div>` : null}
      <div className="grid gap-5 lg:grid-cols-2">${figuras.map((f, i) => html`<div key=${i} className="plaque p-2 sm:p-3">${f}</div>`)}</div>
      <div className="grid gap-5 lg:grid-cols-2">${resultados}</div>
    </div>
  </div>`;
}
const usarLab = (base) => { const [p, setP] = useState(base); return [p, (k) => (v) => setP((x) => ({ ...x, [k]: v })), () => setP(base), () => setP((x) => ({ ...x, semilla: x.semilla + 1 }))]; };
const Interruptor = ({ id, label, valor, set }) => html`<label htmlFor=${id} className="flex items-center gap-3 text-[14px] cursor-pointer min-h-[40px]"><input id=${id} type="checkbox" className="w-5 h-5 accent-[#C9A45C]" checked=${valor} onChange=${(e) => set(e.target.checked)}/>${label}</label>`;
const intentar = (f) => { try { return { r: f() }; } catch (e) { return { error: e.message }; } };

const LAB_MCO = { n: 200, b0: 13, b1: 0.08, ruido: 0.35, hetero: false, robustos: false, semilla: 1 };
function LabMCO({ hetero }) {
  const [p, set, reset, otra] = usarLab({ ...LAB_MCO, hetero: !!hetero });
  const { d, r, bp } = useMemo(() => { const d = datosSalarios(p); const X = [d.columnas.educacion]; const r = mco(d.columnas.ln_salario, X, ['educación'], { robustos: p.robustos }); return { d, r, bp: breuschPagan(r, X) }; }, [p]);
  const clasico = useMemo(() => (p.robustos ? mco(d.columnas.ln_salario, [d.columnas.educacion], ['educación']) : null), [d, p.robustos]);
  const sig = r.p[1] < 0.05;
  return html`<${LabMarco} reset=${reset} otraMuestra=${otra}
    controles=${[
      html`<${Deslizador} key="n" id="l-n" label="Observaciones n" valor=${p.n} min=${20} max=${1000} step=${10} set=${set('n')}/>`,
      html`<${Deslizador} key="b1" id="l-b1" label="Retorno verdadero de un año de educación" valor=${p.b1} min=${0} max=${0.2} step=${0.005} set=${set('b1')} fmt=${(v) => num(v * 100, 1) + '%'}/>`,
      html`<${Deslizador} key="r" id="l-r" label="Ruido (desviación del error)" valor=${p.ruido} min=${0.05} max=${1} step=${0.05} set=${set('ruido')}/>`,
      hetero ? html`<${Interruptor} key="h" id="l-h" label="Varianza del error crece con la educación" valor=${p.hetero} set=${set('hetero')}/>` : null,
      html`<${Interruptor} key="rb" id="l-rb" label="Errores estándar robustos (HC1)" valor=${p.robustos} set=${set('robustos')}/>`,
    ]}
    interpretacion=${html`<span>Un año más de educación se asocia con un salario <b className="text-goldb">${num(r.beta[1] * 100, 1)}%</b> ${r.beta[1] >= 0 ? 'mayor' : 'menor'} (β₁ × 100, porque la variable dependiente está en logaritmo). ${sig ? 'Es estadísticamente significativo al 5%.' : 'No es significativo al 5%: con este ruido y esta muestra no podemos distinguirlo de cero.'} El modelo explica el ${num(r.r2 * 100, 1)}% de la variación del salario.${hetero ? ` Breusch-Pagan: LM = ${num(bp.LM, 2)}, p ${fmtP(bp.p)} → ${bp.p < 0.05 ? 'hay heterocedasticidad; usa errores robustos.' : 'no se rechaza la homocedasticidad.'}` : ''}</span>`}
    figuras=${[html`<${Dispersion} x=${d.columnas.educacion} y=${d.columnas.ln_salario} xl="Años de educación" yl="ln(salario)" linea=${[{ b0: r.beta[0], b1: r.beta[1], color: '#E0C27A', nombre: 'Recta MCO' }, { b0: p.b0, b1: p.b1, color: '#8A93A6', nombre: 'Relación verdadera', punteada: true }]} etiqueta="Dispersión de salario y educación"/>`, html`<${Residuos} r=${r}/>`]}
    resultados=${[html`<${TablaReg} key="a" r=${r} titulo="ln(salario) = β₀ + β₁·educación + u"/>`, clasico ? html`<${TablaReg} key="b" r=${clasico} titulo="Mismo modelo con errores clásicos" nota="compara la columna de errores estándar"/>` : null]}
    klein=${hetero ? 'Mira la gráfica de residuos: ¿la nube tiene el mismo ancho en todo el rango? Si no, ¿qué parte de la tabla deja de ser confiable?' : 'Si duplicas n, ¿qué le pasa al error estándar de β₁? ¿Y al coeficiente?'}/>`;
}

const LAB_COL = { n: 200, rho: 0.9, semilla: 3 };
function LabColineal() {
  const [p, set, reset, otra] = usarLab(LAB_COL);
  const { r, v } = useMemo(() => { const d = datosColineales(p); const X = [d.columnas.educacion, d.columnas.experiencia]; return { d, r: mco(d.columnas.ln_salario, X, ['educación', 'experiencia']), v: vif(X) }; }, [p]);
  return html`<${LabMarco} reset=${reset} otraMuestra=${otra}
    controles=${[html`<${Deslizador} key="rho" id="c-rho" label="Correlación educación–experiencia ρ" valor=${p.rho} min=${0} max=${0.99} step=${0.01} set=${set('rho')}/>`, html`<${Deslizador} key="n" id="c-n" label="Observaciones n" valor=${p.n} min=${30} max=${1000} step=${10} set=${set('n')}/>`]}
    interpretacion=${html`<span>VIF de educación: <b className="text-goldb">${num(v[0], 1)}</b>, de experiencia: <b className="text-goldb">${num(v[1], 1)}</b>. ${v[0] > 10 ? 'Multicolinealidad severa: los errores estándar se inflan y los coeficientes saltan entre muestras, aunque MCO siga siendo insesgado.' : v[0] > 5 ? 'Multicolinealidad moderada: vigila los errores estándar.' : 'Sin problema de multicolinealidad relevante.'} Valores verdaderos: 0,08 y 0,03.</span>`}
    figuras=${[html`<div className="p-3"><h3 className="font-display text-[17px] text-bone">VIF por regresor</h3>${[['Educación', v[0]], ['Experiencia', v[1]]].map(([n, x]) => html`<div key=${n} className="mt-3"><div className="flex justify-between text-[14px]"><span>${n}</span><span className="font-mono">${num(x, 1)}</span></div>
      <div className="h-3 mt-1 rounded bg-raised overflow-hidden"><div className="h-full" style=${{ width: Math.min(100, (x / 20) * 100) + '%', background: x > 10 ? '#B23A48' : x > 5 ? '#C9A45C' : '#4F9D7E' }}></div></div></div>`)}
      <p className="mt-3 text-[13px] text-fog">Escala hasta 20. Umbral usual: 10. <${MT} s=${'$VIF_j = 1/(1-R_j^2)$'}/></p></div>`]}
    resultados=${[html`<${TablaReg} key="a" r=${r} titulo="ln(salario) = β₀ + β₁·educación + β₂·experiencia + u"/>`]}
    klein="Si dos regresores se mueven casi juntos, ¿cómo puede MCO saber cuál de los dos causa el cambio en el salario?"/>`;
}

const LAB_IV = { n: 1000, sesgo: 0.15, fuerza: 1, semilla: 11 };
function LabIV() {
  const [p, set, reset, otra] = usarLab(LAB_IV);
  const { d, ols, iv } = useMemo(() => { const d = datosEndogeneidad(p); return { d, ols: mco(d.columnas.ln_salario, [d.columnas.educacion], ['educación']), iv: intentar(() => mc2e(d.columnas.ln_salario, d.columnas.educacion, [d.columnas.distancia_km], [], 'educación')) }; }, [p]);
  return html`<${LabMarco} reset=${reset} otraMuestra=${otra}
    controles=${[html`<${Deslizador} key="s" id="v-s" label="Efecto de la habilidad omitida sobre el salario" valor=${p.sesgo} min=${0} max=${0.4} step=${0.01} set=${set('sesgo')}/>`,
      html`<${Deslizador} key="f" id="v-f" label="Fuerza del instrumento (distancia)" valor=${p.fuerza} min=${0} max=${2} step=${0.05} set=${set('fuerza')}/>`,
      html`<${Deslizador} key="n" id="v-n" label="Observaciones n" valor=${p.n} min=${100} max=${4000} step=${100} set=${set('n')}/>`]}
    interpretacion=${iv.error ? html`<span className="text-[#E07A86]">${iv.error}</span>` : html`<span>Retorno verdadero: <b>8%</b>. MCO estima <b className="text-goldb">${num(ols.beta[1] * 100, 1)}%</b> y VI estima <b className="text-goldb">${num(iv.r.beta[1] * 100, 1)}%</b>. F de la primera etapa: <b>${num(iv.r.Fprimera, 1)}</b> ${iv.r.Fprimera < 10 ? '— instrumento débil (F < 10): VI se vuelve impreciso y sesgado.' : '— instrumento relevante (F > 10).'} ${p.sesgo > 0 ? 'La habilidad sube educación y salario a la vez, por eso MCO sobreestima.' : 'Sin variable omitida, MCO y VI coinciden en promedio.'}</span>`}
    figuras=${[html`<${Dispersion} x=${d.columnas.distancia_km} y=${d.columnas.educacion} xl="Distancia a la universidad (km)" yl="Años de educación" linea=${[(() => { const r = mco(d.columnas.educacion, [d.columnas.distancia_km], ['d']); return { b0: r.beta[0], b1: r.beta[1], color: '#E0C27A', nombre: 'Primera etapa' }; })()]} etiqueta="Primera etapa: educación contra distancia"/>`,
      html`<div className="p-3"><h3 className="font-display text-[17px] text-bone">Estimación del retorno de la educación</h3>${[['MCO', ols.beta[1], ols.ee[1], '#6C8EBF'], ...(iv.r ? [['VI (MC2E)', iv.r.beta[1], iv.r.ee[1], '#E0C27A']] : [])].map(([n, b, e, c]) => html`<div key=${n} className="mt-4">
        <div className="flex justify-between text-[14px]"><span>${n}</span><span className="font-mono">${num(b * 100, 1)}% ± ${num(1.96 * e * 100, 1)}</span></div>
        <div className="relative h-4 mt-1 rounded bg-raised"><span className="absolute top-0 h-4 rounded opacity-50" style=${{ left: Math.max(0, Math.min(100, ((b - 1.96 * e) / 0.25) * 100)) + '%', width: Math.max(1, Math.min(100, ((3.92 * e) / 0.25) * 100)) + '%', background: c }}></span>
          <span className="absolute top-0 h-4 w-0.5 bg-bone" style=${{ left: (0.08 / 0.25) * 100 + '%' }} title="Valor verdadero 8%"></span></div></div>`)}
        <p className="mt-3 text-[13px] text-fog">Barras: intervalo de confianza del 95% en una escala de 0% a 25%. Línea blanca: valor verdadero (8%).</p></div>`]}
    resultados=${[html`<${TablaReg} key="a" r=${ols} titulo="MCO: ln(salario) sobre educación"/>`, iv.r ? html`<${TablaReg} key="b" r=${iv.r} titulo="VI: educación instrumentada con distancia"/>` : null]}
    klein="Para que la distancia sea un buen instrumento, ¿con qué debe estar correlacionada y con qué no?"/>`;
}

const LAB_PANEL = { N: 10, T: 8, beta: 0.5, correlacion: 1.5, semilla: 5 };
function LabPanel() {
  const [p, set, reset, otra] = usarLab(LAB_PANEL);
  const { d, pooled, fe } = useMemo(() => { const d = datosPanel(p); return { d, pooled: mco(d.columnas.y, [d.columnas.x], ['x']), fe: intentar(() => efectosFijos(d.columnas.y, [d.columnas.x], d.grupo, ['x'])) }; }, [p]);
  return html`<${LabMarco} reset=${reset} otraMuestra=${otra}
    controles=${[html`<${Deslizador} key="N" id="pn-N" label="Departamentos N" valor=${p.N} min=${3} max=${14} step=${1} set=${set('N')}/>`, html`<${Deslizador} key="T" id="pn-T" label="Años T" valor=${p.T} min=${3} max=${15} step=${1} set=${set('T')}/>`,
      html`<${Deslizador} key="c" id="pn-c" label="Correlación del efecto fijo con x" valor=${p.correlacion} min=${0} max=${3} step=${0.1} set=${set('correlacion')}/>`, html`<${Deslizador} key="b" id="pn-b" label="β verdadero" valor=${p.beta} min=${-1} max=${1} step=${0.05} set=${set('beta')}/>`]}
    interpretacion=${html`<span>β verdadero: <b>${num(p.beta)}</b>. MCO agrupado: <b className="text-goldb">${num(pooled.beta[1], 3)}</b>. Efectos fijos: <b className="text-goldb">${fe.r ? num(fe.r.beta[0], 3) : '—'}</b>. ${p.correlacion > 0.2 ? 'Cada departamento tiene un nivel propio (efecto fijo) correlacionado con x; el MCO agrupado lo confunde con el efecto de x. La transformación within lo elimina.' : 'Con efecto fijo no correlacionado, ambos estimadores se parecen; efectos aleatorios sería más eficiente (prueba de Hausman).'}</span>`}
    figuras=${[html`<${Dispersion} x=${d.columnas.x} y=${d.columnas.y} grupos=${d.grupo} xl="x" yl="y" linea=${[{ b0: pooled.beta[0], b1: pooled.beta[1], color: '#EDE6D6', nombre: 'MCO agrupado' }]} etiqueta="Panel por departamento"/>`,
      html`<div className="p-3"><h3 className="font-display text-[17px] text-bone">Departamentos</h3><ul className="mt-2 grid grid-cols-2 gap-1 text-[13px]">${[...new Set(d.grupo)].map((g, i) => html`<li key=${g} className="flex items-center gap-2"><span className="w-3 h-3 rounded-full" style=${{ background: PALETA[i % PALETA.length] }}></span>${g}</li>`)}</ul>
        <p className="mt-3 text-[13px] text-fog">Cada color es un departamento. Datos simulados con fines didácticos.</p></div>`]}
    resultados=${[html`<${TablaReg} key="a" r=${pooled} titulo="MCO agrupado (ignora el departamento)"/>`, fe.r ? html`<${TablaReg} key="b" r=${fe.r} titulo="Efectos fijos (within)" nota="gl corregidos por N medias"/>` : null]}
    klein="Dentro de cada color, ¿la pendiente se parece a la de la línea blanca? ¿Qué está capturando la línea que no es el efecto de x?"/>`;
}

const LAB_SERIES = { T: 200, cointegradas: false, semilla: 2 };
function LabSeries() {
  const [p, set, reset, otra] = usarLab(LAB_SERIES);
  const { d, r, dfy, dfe, dw } = useMemo(() => { const d = datosSeries(p); const r = mco(d.columnas.y, [d.columnas.x], ['x']); return { d, r, dfy: dickeyFuller(d.columnas.y), dfe: dickeyFuller(r.residuos), dw: durbinWatson(r.residuos) }; }, [p]);
  return html`<${LabMarco} reset=${reset} otraMuestra=${otra}
    controles=${[html`<${Deslizador} key="T" id="s-T" label="Periodos T" valor=${p.T} min=${50} max=${500} step=${10} set=${set('T')}/>`, html`<${Interruptor} key="c" id="s-c" label="Series cointegradas (relación real de largo plazo)" valor=${p.cointegradas} set=${set('cointegradas')}/>`]}
    interpretacion=${html`<span>R² = <b className="text-goldb">${num(r.r2, 3)}</b>, t de x = ${num(r.t[1], 1)}. Durbin-Watson = <b>${num(dw, 2)}</b>. Dickey-Fuller de y: t = ${num(dfy.t, 2)} (${dfy.raizUnitaria ? 'raíz unitaria: no estacionaria' : 'estacionaria'}). Dickey-Fuller de los residuos: t = ${num(dfe.t, 2)} → ${dfe.raizUnitaria ? html`<span><b className="text-[#E07A86]">regresión espuria</b>: el R² alto no significa relación real.</span>` : html`<span><b className="text-omen">residuos estacionarios</b>: hay cointegración y la relación de largo plazo es válida.</span>`} (Valor crítico al 5% ≈ −2,86; para residuos de cointegración el crítico de Engle-Granger es más exigente, ≈ −3,34.)</span>`}
    figuras=${[html`<${SerieTiempo} t=${d.tiempo} series=${[{ nombre: 'y', v: d.columnas.y, color: '#E0C27A' }, { nombre: 'x', v: d.columnas.x, color: '#6C8EBF' }]}/>`, html`<${Residuos} r=${r}/>`]}
    resultados=${[html`<${TablaReg} key="a" r=${r} titulo="y = β₀ + β₁·x + u (en niveles)"/>`]}
    klein="Dos series que suben con el tiempo siempre parecen relacionadas. ¿Qué prueba te diría si su relación es real o solo comparten tendencia?"/>`;
}

const CSV_EJEMPLO = 'ln_salario,educacion,experiencia,mujer\n13.42,11,5,1\n13.61,12,8,0\n13.95,16,3,1\n13.20,9,12,0\n14.10,17,6,0\n13.55,11,15,1\n13.88,14,9,0\n13.30,10,2,1\n14.25,18,10,0\n13.70,13,7,1\n13.15,8,20,0\n13.98,15,11,1\n13.48,11,4,0\n14.05,16,14,1\n13.62,12,10,0\n13.36,10,6,1';
function LabPropios() {
  const [texto, setTexto] = useState(CSV_EJEMPLO); const [y, setY] = useState('ln_salario'); const [xs, setXs] = useState(['educacion', 'experiencia']); const [rob, setRob] = useState(false);
  const datos = useMemo(() => leerCSV(texto), [texto]);
  const cols = Object.keys(datos.columnas);
  const yOk = cols.includes(y) ? y : cols[0];
  const xsOk = xs.filter((x) => cols.includes(x) && x !== yOk);
  const res = useMemo(() => (datos.errores.length || !yOk || !xsOk.length ? null : intentar(() => mco(datos.columnas[yOk], xsOk.map((x) => datos.columnas[x]), xsOk, { robustos: rob }))), [datos, yOk, xsOk.join(), rob]);
  const v = useMemo(() => (res && res.r && xsOk.length > 1 ? intentar(() => vif(xsOk.map((x) => datos.columnas[x]))) : null), [res]);
  return html`<div className="grid gap-6 xl:grid-cols-[minmax(0,420px)_minmax(0,1fr)] items-start">
    <div className="plaque p-5 grid gap-3">
      <label className="label" htmlFor="csv">Pega tus datos (CSV con encabezado; coma, punto y coma o tabulador)</label>
      <textarea id="csv" className="field font-mono text-[13px] min-h-[220px] py-2" value=${texto} onChange=${(e) => setTexto(e.target.value.slice(0, 400000))}></textarea>
      <p className="text-[13px] text-fog">Ejemplo precargado con datos inventados para practicar. Máximo 5.000 filas y 12 columnas.</p>
      ${datos.errores.length ? html`<ul className="list-disc pl-5 text-[14px] text-[#E07A86]">${datos.errores.map((e) => html`<li key=${e}>${e}</li>`)}</ul>` : null}
      ${cols.length ? html`<div className="grid gap-3">
        <div><label className="label" htmlFor="csv-y">Variable dependiente (y)</label><select id="csv-y" className="field" value=${yOk} onChange=${(e) => setY(e.target.value)}>${cols.map((c) => html`<option key=${c} value=${c}>${c}</option>`)}</select></div>
        <fieldset><legend className="label">Regresores (x)</legend><div className="flex flex-wrap gap-x-4">${cols.filter((c) => c !== yOk).map((c) => html`<${Interruptor} key=${c} id=${'x-' + c} label=${c} valor=${xsOk.includes(c)} set=${(on) => setXs(on ? [...xsOk, c] : xsOk.filter((x) => x !== c))}/>`)}</div></fieldset>
        <${Interruptor} id="csv-rob" label="Errores estándar robustos (HC1)" valor=${rob} set=${setRob}/>
      </div>` : null}
    </div>
    <div className="grid gap-5">
      ${!res ? html`<div className="plaque p-6 text-fog">${datos.errores.length ? 'Corrige los datos para estimar.' : 'Elige al menos un regresor.'}</div>`
        : res.error ? html`<div className="plaque p-6 text-[#E07A86]">${res.error}</div>`
        : html`<${React.Fragment}><${TablaReg} r=${res.r} titulo=${`${yOk} sobre ${xsOk.join(', ')}`}/>
          ${v && v.r ? html`<p className="text-[14px] text-fog">VIF: ${xsOk.map((x, i) => `${x} ${num(v.r[i], 1)}`).join(' · ')}</p>` : null}
          <div className="grid gap-5 lg:grid-cols-2"><div className="plaque p-2 sm:p-3"><${Dispersion} x=${datos.columnas[xsOk[0]]} y=${datos.columnas[yOk]} xl=${xsOk[0]} yl=${yOk} linea=${xsOk.length === 1 ? [{ b0: res.r.beta[0], b1: res.r.beta[1], color: '#E0C27A', nombre: 'Recta MCO' }] : []} etiqueta="Dispersión de tus datos"/></div><div className="plaque p-2 sm:p-3"><${Residuos} r=${res.r}/></div></div><//>`}
    </div>
  </div>`;
}

const LABS = [
  { id: 'mco', nombre: 'MCO y bondad de ajuste', C: () => html`<${LabMCO}/>` },
  { id: 'hetero', nombre: 'Heterocedasticidad', C: () => html`<${LabMCO} hetero=${true}/>` },
  { id: 'colineal', nombre: 'Multicolinealidad', C: () => html`<${LabColineal}/>` },
  { id: 'iv', nombre: 'Endogeneidad y VI', C: () => html`<${LabIV}/>` },
  { id: 'panel', nombre: 'Datos de panel', C: () => html`<${LabPanel}/>` },
  { id: 'series', nombre: 'Series de tiempo', C: () => html`<${LabSeries}/>` },
  { id: 'propios', nombre: 'Tus datos (CSV)', C: () => html`<${LabPropios}/>` },
];
function Laboratorio() {
  const [sel, setSel] = useState('mco');
  const lab = LABS.find((l) => l.id === sel);
  return html`<main id="contenido" className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Laboratorio Econométrico</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Genera datos, estima, rompe supuestos y mira qué pasa. Todo corre en tu navegador.</p>
    <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Escenarios">
      ${LABS.map((l) => html`<button key=${l.id} role="tab" aria-selected=${l.id === sel} onClick=${() => setSel(l.id)} className=${'btn !min-h-[40px] border ' + (l.id === sel ? 'border-gold text-gold bg-gold/5' : 'border-line text-fog hover:text-bone')}>${l.nombre}</button>`)}
    </div>
    <p className="mt-3 text-[13px] text-fog">Los escenarios usan datos simulados con contexto colombiano y valores verdaderos conocidos, para que compares lo estimado con la realidad.</p>
    <div className="mt-5" key=${sel}>${lab.C()}</div>
  </main>`;
}
