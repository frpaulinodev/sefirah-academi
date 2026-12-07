/* ── Fase 2: Cartas de Blasfemia, gráficas interactivas y repaso FSRS ── */
const CARTA = Object.fromEntries(FORMULAS.map((c) => [c.id, c]));
const cartasQ = (st) => Object.entries(st.srs || {}).filter(([k]) => k.startsWith('q:') && QID[k.slice(2)]);
const pendientesQ = (st, t = Date.now()) => cartasQ(st).filter(([, c]) => c.due <= t).map(([k]) => k.slice(2));
const pendientesF = (st, t = Date.now()) => Object.entries(st.srs || {}).filter(([k, c]) => k.startsWith('f:') && CARTA[k.slice(2)] && c.due <= t).map(([k]) => k.slice(2));
const nuevasF = (st, area) => FORMULAS.filter((c) => !(st.srs || {})['f:' + c.id] && (!area || c.area === area));
const paraHoy = (st) => pendientesQ(st).length + pendientesF(st).length;
const venceTxt = (due) => { const d = due - Date.now(); return d <= 0 ? 'Para hoy' : `En ${textoIntervalo(d)}`; };
const num = (v, dec = 2) => (Number.isFinite(v) ? (Math.abs(v) < 1e-12 ? 0 : Math.abs(v) >= 100 ? Math.round(v) : Math.round(v * 10 ** dec) / 10 ** dec).toLocaleString('es-CO') : '—');

function TexBlock({ t }) {
  let h; try { h = katex.renderToString(t, { displayMode: true, throwOnError: false }); } catch (e) { h = esc(t); }
  return html`<div className="overflow-x-auto overflow-y-hidden text-bone" dangerouslySetInnerHTML=${{ __html: h }}></div>`;
}

function PestanasCartas({ ruta }) {
  return html`<div className="flex flex-wrap gap-1 border-b border-line">
    ${[['cartas', 'Cartas de fórmulas'], ['graficas', 'Gráficas interactivas']].map(([id, t]) => html`<a key=${id} href=${'#' + id}
      className=${'btn rounded-b-none border-b-2 ' + (ruta === id ? 'border-gold text-gold' : 'border-transparent text-fog hover:text-bone')}>${t}</a>`)}
  </div>`;
}

/* ── Cartas de Blasfemia ── */
function Cartas({ st, setSt, estudio, setEstudio, irAGrafica }) {
  const [area, setArea] = useState('');
  const [abiertas, setAbiertas] = useState({});
  if (estudio) return html`<${EstudioCartas} st=${st} setSt=${setSt} estudio=${estudio} setEstudio=${setEstudio}/>`;
  const lista = FORMULAS.filter((c) => !area || c.area === area);
  const pend = pendientesF(st).filter((id) => !area || CARTA[id].area === area);
  const nuevas = nuevasF(st, area);
  const lote = [...pend, ...nuevas.slice(0, 8).map((c) => c.id)];
  return html`<main className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Cartas de Blasfemia</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Las fórmulas que siempre salen. Recítalas antes de voltearlas.</p>
    <div className="mt-6"><${PestanasCartas} ruta="cartas"/></div>
    <div className="mt-6 flex flex-wrap items-center justify-between gap-4">
      <div className="flex flex-wrap gap-2" role="radiogroup" aria-label="Filtrar por área">
        ${[['', 'Todas'], ...AREAS.map((a) => [a.id, a.nombre])].map(([id, t]) => html`<button key=${id || 'todas'} role="radio" aria-checked=${area === id}
          onClick=${() => setArea(id)} className=${'btn !min-h-[38px] !px-3 border ' + (area === id ? 'border-gold text-gold bg-gold/5' : 'border-line text-fog hover:text-bone')}>${t}</button>`)}
      </div>
      <div className="flex items-center gap-3">
        <span className="text-[14px] text-fog">${pend.length} para hoy · ${nuevas.length} sin estudiar</span>
        <button className="btn-gold" disabled=${!lote.length} onClick=${() => setEstudio({ ids: lote, i: 0, revelada: false, hechas: [] })}><${Icon} n="cartas"/>Estudiar ${lote.length || ''}</button>
      </div>
    </div>
    <div className="mt-6 grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
      ${lista.map((c) => {
        const abierta = !!abiertas[c.id]; const srs = st.srs['f:' + c.id];
        return html`<article key=${c.id} className="plaque p-5 flex flex-col gap-3 min-h-[180px]">
          <div className="flex flex-wrap gap-2 items-center">
            <span className="chip">${AREA[c.area].nombre}</span>
            <span className=${'chip ' + (srs && srs.due <= Date.now() ? 'border-goldd text-goldb' : '')}>${srs ? venceTxt(srs.due) : 'Nueva'}</span>
          </div>
          <h2 className="font-display text-[19px] text-bone leading-snug">${c.titulo}</h2>
          ${abierta ? html`<div className="grid gap-3">
              <${TexBlock} t=${c.formula}/>
              <p className="text-[15px] text-bone/90"><${MT} s=${c.explicacion}/></p>
            </div>` : html`<p className="text-fog text-[15px]">${temaNombre(c.materia, c.tema)}</p>`}
          <div className="mt-auto flex flex-wrap gap-2">
            <button className="btn-line !min-h-[40px]" aria-expanded=${abierta} onClick=${() => setAbiertas({ ...abiertas, [c.id]: !abierta })}>${abierta ? 'Ocultar fórmula' : 'Revelar fórmula'}</button>
            ${c.grafica ? html`<button className="btn-ghost !min-h-[40px]" onClick=${() => irAGrafica(c.grafica)}>Abrir gráfica</button>` : null}
            ${LECCION[c.materia + '.' + c.tema] ? html`<button className="btn-ghost !min-h-[40px]" onClick=${() => abrirLeccion(c.materia + '.' + c.tema)}>Ver lección</button>` : null}
          </div>
        </article>`;
      })}
    </div>
  </main>`;
}

const BOTONES = [[1, 'Otra vez', 'border-crimson/70 text-[#E07A86]'], [2, 'Difícil', 'border-goldd text-gold'], [3, 'Bien', 'border-omen/70 text-omen'], [4, 'Fácil', 'border-arcane/70 text-arcane']];

function EstudioCartas({ st, setSt, estudio, setEstudio }) {
  const id = estudio.ids[estudio.i];
  const c = CARTA[id];
  const k = 'f:' + id;
  const prev = c ? previsualizar(st.srs[k] || null, Date.now()) : null;
  const revelar = () => setEstudio((e) => ({ ...e, revelada: true }));
  const calificar = (g) => {
    setSt((s) => ({ ...s, srs: { ...s.srs, [k]: programar(s.srs[k] || null, g, Date.now()) } }));
    setEstudio((e) => {
      const repetir = g === 1 && e.ids.filter((x) => x === id).length < 3;
      return { ...e, ids: repetir ? [...e.ids, id] : e.ids, i: e.i + 1, revelada: false, hechas: [...e.hechas, g] };
    });
  };
  useEffect(() => {
    if (!c) return undefined;
    const f = (ev) => {
      if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'SELECT') return;
      if (!estudio.revelada && (ev.key === ' ' || ev.key === 'Enter')) { ev.preventDefault(); revelar(); }
      else if (estudio.revelada && ['1', '2', '3', '4'].includes(ev.key)) calificar(Number(ev.key));
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  });

  if (!c) {
    const cuenta = (g) => estudio.hechas.filter((x) => x === g).length;
    return html`<main className="mx-auto max-w-[720px] px-4 sm:px-6 pt-12 text-center">
      <h1 className="font-display text-[32px] text-gold">Cartas estudiadas</h1>
      <p className="text-fog mt-2">El repaso espaciado ya programó cuándo vuelve cada una.</p>
      <div className="mt-6 grid grid-cols-4 gap-3">${BOTONES.map(([g, t]) => html`<div key=${g} className="plaque py-4"><div className="font-display text-[26px] text-bone">${cuenta(g)}</div><div className="text-[13px] text-fog">${t}</div></div>`)}</div>
      <button className="btn-gold mt-8" onClick=${() => setEstudio(null)}>Volver a las cartas</button>
    </main>`;
  }
  const restantes = estudio.ids.length - estudio.i;
  return html`<main className="mx-auto max-w-[760px] px-4 sm:px-6 pt-10">
    <div className="flex items-center justify-between gap-3">
      <p className="text-fog text-[14px]">${restantes} ${restantes === 1 ? 'carta' : 'cartas'} por estudiar</p>
      <button className="btn-ghost" onClick=${() => setEstudio(null)}>Terminar</button>
    </div>
    <div className="mt-1"><${Barra} valor=${(100 * estudio.i) / Math.max(1, estudio.ids.length)}/></div>
    <article className="plaque mt-3 p-6 sm:p-8 min-h-[320px] flex flex-col">
      <div className="flex flex-wrap gap-2"><span className="chip">${AREA[c.area].nombre}</span><span className="chip">${temaNombre(c.materia, c.tema)}</span></div>
      <h1 className="font-display text-[28px] text-bone mt-4 leading-tight">${c.titulo}</h1>
      ${estudio.revelada
        ? html`<div className="mt-5 grid gap-4"><${TexBlock} t=${c.formula}/><p className="text-[16px] text-bone/90"><${MT} s=${c.explicacion}/></p></div>`
        : html`<p className="font-lore italic text-[22px] text-fog mt-5">Escríbela o dila en voz alta antes de revelarla.</p>`}
      <div className="mt-auto pt-6">
        ${estudio.revelada
          ? html`<div><p className="text-[14px] text-fog mb-2">¿Qué tan bien la recordaste?</p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">${BOTONES.map(([g, t, cls]) => html`<button key=${g} onClick=${() => calificar(g)} className=${'btn border bg-raised flex-col !gap-0 py-2 ' + cls}>
                <span>${t}</span><span className="text-[12px] text-fog font-normal">${textoIntervalo(prev[g])}</span></button>`)}</div></div>`
          : html`<button className="btn-gold" onClick=${revelar} autoFocus>Revelar fórmula</button>`}
        <p className="text-[13px] text-fog mt-3">Atajos: espacio para revelar · 1 a 4 para calificar.</p>
      </div>
    </article>
  </main>`;
}

/* ── Mazo de repaso con FSRS ── */
function Mazo({ st, setSt, iniciar }) {
  const ahora = Date.now();
  const qs = cartasQ(st).map(([k, c]) => ({ q: QID[k.slice(2)], c, k })).sort((a, b) => a.c.due - b.c.due);
  const hoyQ = qs.filter((x) => x.c.due <= ahora);
  const fTotal = Object.keys(st.srs).filter((k) => k.startsWith('f:')).length;
  const fHoy = pendientesF(st).length;
  return html`<main className="mx-auto max-w-[960px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Mazo de repaso</h1>
    <p className="text-fog mt-1 max-w-[62ch]">Cada pregunta fallada y cada carta estudiada tiene su propio calendario. El repaso espaciado (FSRS) la trae de vuelta justo antes de que la olvides.</p>
    <div className="mt-6 grid grid-cols-2 sm:grid-cols-4 gap-3 text-center">
      ${[[hoyQ.length, 'preguntas para hoy'], [qs.length, 'preguntas en el mazo'], [fHoy, 'cartas para hoy'], [fTotal, 'cartas en estudio']].map(([v, l]) => html`<div key=${l} className="plaque py-4"><div className="font-display text-[26px] text-bone">${v}</div><div className="text-[13px] text-fog">${l}</div></div>`)}
    </div>
    <div className="mt-5 flex flex-wrap gap-3">
      <button className="btn-gold" disabled=${!hoyQ.length} onClick=${() => iniciar({ modo: 'repaso', titulo: 'Repaso del mazo', preguntas: hoyQ.slice(0, 15).map((x) => x.q) })}><${Icon} n="mazo"/>Repasar preguntas de hoy</button>
      ${!hoyQ.length && qs.length ? html`<button className="btn-line" onClick=${() => iniciar({ modo: 'repaso', titulo: 'Repaso adelantado', preguntas: qs.slice(0, 10).map((x) => x.q) })}>Adelantar las próximas</button>` : null}
      <a href="#cartas" className="btn-line"><${Icon} n="cartas"/>Ir a las cartas${fHoy ? ` (${fHoy})` : ''}</a>
    </div>
    ${qs.length === 0 ? html`<div className="plaque p-8 mt-8 text-center"><p className="font-lore italic text-[22px] text-bone">Tu mazo de preguntas está vacío.</p><p className="text-fog mt-2">Las preguntas que falles en un ritual llegarán aquí con su fecha de repaso.</p><a href="#rituales" className="btn-line mt-5">Ir a los Rituales</a></div>`
    : html`<ul className="mt-8 grid gap-3">${qs.map(({ q, c, k }) => html`<li key=${k} className="plaque p-4 sm:p-5">
        <div className="flex flex-wrap gap-2 mb-2 items-center">
          <span className=${'chip ' + (c.due <= ahora ? 'border-goldd text-goldb' : '')}>${venceTxt(c.due)}</span>
          <span className="chip">${MAT[q.materia].nombre} · ${temaNombre(q.materia, q.tema)}</span>
          ${c.lapses ? html`<span className="chip">${c.lapses} ${c.lapses === 1 ? 'fallo' : 'fallos'}</span>` : null}
          ${esIntegradora(q) ? html`<span className="chip border-potion/60 text-[#B9A3DD]">Integradora</span>` : null}
        </div>
        <p className="text-[16px]"><${MT} s=${q.enunciado}/></p>
        <button className="btn-ghost !min-h-[40px] mt-2 -ml-3" onClick=${() => setSt((s) => { const srs = { ...s.srs }; delete srs[k]; return { ...s, srs }; })}>Quitar del mazo</button>
      </li>`)}</ul>`}
  </main>`;
}

/* ── lienzo de gráficas ── */
const VW = 600, VH = 400, ML = 58, MR = 20, MTOP = 18, MB = 48;
const pasoBonito = (r) => { const p = Math.pow(10, Math.floor(Math.log10(r))); const m = r / p; return (m < 1.5 ? 1 : m < 3 ? 2 : m < 7 ? 5 : 10) * p; };
const marcasEje = (a, b) => { const st = pasoBonito((b - a) / 5); const out = []; for (let v = Math.ceil(a / st) * st; v <= b + 1e-9; v += st) out.push(Math.round(v * 1e6) / 1e6); return out; };
const ptsStr = (ps, sx, sy) => ps.map(([x, y]) => `${sx(x).toFixed(1)},${sy(y).toFixed(1)}`).join(' ');
const trazo = (ps, sx, sy) => 'M' + ps.map(([x, y]) => `${sx(x).toFixed(1)} ${sy(Math.max(-1e6, Math.min(1e6, y))).toFixed(1)}`).join('L');
const curva = (f, x0, x1, sx, sy, n = 80) => trazo(Array.from({ length: n + 1 }, (_, i) => { const x = x0 + ((x1 - x0) * i) / n; return [x, f(x)]; }), sx, sy);
let lienzoN = 0;

function Lienzo({ xr, yr, xl, yl, etiqueta, dibujar, marcas }) {
  const id = useMemo(() => 'clip' + ++lienzoN, []);
  const sx = (x) => ML + ((x - xr[0]) / (xr[1] - xr[0])) * (VW - ML - MR);
  const sy = (y) => VH - MB - ((y - yr[0]) / (yr[1] - yr[0])) * (VH - MTOP - MB);
  return html`<svg viewBox=${`0 0 ${VW} ${VH}`} className="w-full h-auto block" role="img" aria-label=${etiqueta}>
    <defs><clipPath id=${id}><rect x=${ML} y=${MTOP} width=${VW - ML - MR} height=${VH - MTOP - MB}/></clipPath></defs>
    ${marcasEje(xr[0], xr[1]).map((v) => html`<g key=${'x' + v}><line x1=${sx(v)} x2=${sx(v)} y1=${MTOP} y2=${VH - MB} stroke="#1C2333"/><text x=${sx(v)} y=${VH - MB + 18} textAnchor="middle" fontSize="12" fill="#8A93A6">${num(v)}</text></g>`)}
    ${marcasEje(yr[0], yr[1]).map((v) => html`<g key=${'y' + v}><line x1=${ML} x2=${VW - MR} y1=${sy(v)} y2=${sy(v)} stroke="#1C2333"/><text x=${ML - 8} y=${sy(v) + 4} textAnchor="end" fontSize="12" fill="#8A93A6">${num(v)}</text></g>`)}
    <line x1=${ML} x2=${ML} y1=${MTOP} y2=${VH - MB} stroke="#2A3245" strokeWidth="1.5"/>
    <line x1=${ML} x2=${VW - MR} y1=${VH - MB} y2=${VH - MB} stroke="#2A3245" strokeWidth="1.5"/>
    ${yr[0] < 0 && yr[1] > 0 ? html`<line x1=${ML} x2=${VW - MR} y1=${sy(0)} y2=${sy(0)} stroke="#2A3245"/>` : null}
    <text x=${(ML + VW - MR) / 2} y=${VH - 8} textAnchor="middle" fontSize="13" fill="#EDE6D6">${xl}</text>
    <text x="14" y=${(MTOP + VH - MB) / 2} textAnchor="middle" fontSize="13" fill="#EDE6D6" transform=${`rotate(-90 14 ${(MTOP + VH - MB) / 2})`}>${yl}</text>
    <g clipPath=${`url(#${id})`}>${dibujar(sx, sy)}</g>
    ${marcas ? marcas(sx, sy) : null}
  </svg>`;
}
const Rotulo = ({ x, y, t, c = '#EDE6D6', a = 'start' }) => html`<text x=${x} y=${y} fontSize="13" fontWeight="600" fill=${c} textAnchor=${a} stroke="#141A26" strokeWidth="4" paintOrder="stroke">${t}</text>`;
const Punto = ({ x, y, c = '#E0C27A' }) => html`<circle cx=${x} cy=${y} r="5.5" fill=${c} stroke="#0E0F13" strokeWidth="2"/>`;
const Guia = ({ x, y, sx, sy, x0, y0 }) => html`<path d=${`M${sx(x)} ${sy(y0)}V${sy(y)}H${sx(x0)}`} fill="none" stroke="#8A93A6" strokeDasharray="3 4" strokeWidth="1"/>`;

function Deslizador({ id, label, valor, min, max, step, set, fmt = (v) => num(v) }) {
  return html`<div>
    <div className="flex items-baseline justify-between gap-3"><label htmlFor=${id} className="text-[14px]">${label}</label><output htmlFor=${id} className="font-mono text-[14px] text-goldb">${fmt(valor)}</output></div>
    <input id=${id} type="range" min=${min} max=${max} step=${step} value=${valor} onChange=${(e) => set(Number(e.target.value))} className="w-full h-8 accent-[#C9A45C] cursor-pointer"/>
  </div>`;
}

function Marco({ figura, controles, datos, observar, reset, extra }) {
  return html`<div className="grid gap-6 lg:grid-cols-[minmax(0,1.55fr)_minmax(0,1fr)] items-start">
    <div className="plaque p-3 sm:p-4">${figura}<p className="px-2 pb-1 text-[13px] text-fog">Línea punteada tenue: situación inicial. Mueve los controles y compara.</p></div>
    <div className="grid gap-5">
      <div className="plaque p-5 grid gap-3">${extra || null}${controles}<button className="btn-ghost w-fit -ml-3" onClick=${reset}>Restablecer valores</button></div>
      <dl className="grid grid-cols-2 gap-2 m-0">${datos.map(([l, v]) => html`<div key=${l} className="bg-raised rounded-md px-3 py-2"><dt className="text-[13px] text-fog">${l}</dt><dd className="font-display text-[20px] text-bone m-0">${v}</dd></div>`)}</dl>
      <div><h3 className="font-display text-[17px] text-bone">Qué observar</h3>
        <ul className="mt-2 grid gap-1.5 list-disc pl-5 text-[15px] text-bone/90">${observar.map((o, i) => html`<li key=${i}><${MT} s=${o}/></li>`)}</ul></div>
    </div>
  </div>`;
}
const usarParams = (base) => { const [p, setP] = useState(base); return [p, (k) => (v) => setP((x) => ({ ...x, [k]: v })), () => setP(base)]; };
const BASE_LINEA = { stroke: '#8A93A6', strokeOpacity: 0.45, strokeDasharray: '6 6', strokeWidth: 2, fill: 'none' };

/* ── las siete gráficas ── */
const MERCADO_BASE = { a: 100, b: 2, c: -20, d: 2, t: 0 };
function GMercado() {
  const [p, set, reset] = usarParams(MERCADO_BASE);
  const r = mercado(p); const b0 = mercado(MERCADO_BASE);
  const qmax = p.a * 1.02; const pmax = r.Pmax * 1.08; const Pmin = -p.c / p.d;
  const oferta = (Q) => (Q - p.c) / p.d;
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${[0, qmax]} yr=${[0, pmax]} xl="Cantidad (Q)" yl="Precio (P)" etiqueta=${`Mercado: P = ${num(r.P)}, Q = ${num(r.Q)}`}
      dibujar=${(sx, sy) => html`<g>
        <polygon points=${ptsStr([[0, r.Pmax], [0, r.P], [r.Q, r.P]], sx, sy)} fill="rgba(108,142,191,.25)"/>
        <polygon points=${ptsStr([[0, r.Ps], [r.Q, r.Ps], [0, Pmin]], sx, sy)} fill="rgba(79,157,126,.25)"/>
        ${p.t > 0 ? html`<g><polygon points=${ptsStr([[0, r.Ps], [r.Q, r.Ps], [r.Q, r.P], [0, r.P]], sx, sy)} fill="rgba(201,164,92,.28)"/>
          <polygon points=${ptsStr([[r.Q, r.P], [r.Q, r.Ps], [r.Q0, r.P0]], sx, sy)} fill="rgba(178,58,72,.5)"/></g>` : null}
        <path d=${trazo([[0, b0.Pmax], [MERCADO_BASE.a, 0]], sx, sy)} ...${BASE_LINEA}/>
        <path d=${trazo([[0, p.a / p.b], [p.a, 0]], sx, sy)} stroke="#6C8EBF" strokeWidth="2.5" fill="none"/>
        <path d=${curva(oferta, 0, qmax, sx, sy, 2)} stroke="#4F9D7E" strokeWidth="2.5" fill="none"/>
        ${p.t > 0 ? html`<path d=${curva((Q) => oferta(Q) + p.t, 0, qmax, sx, sy, 2)} stroke="#C9A45C" strokeWidth="2" strokeDasharray="7 5" fill="none"/>` : null}
        <${Guia} x=${r.Q} y=${r.P} sx=${sx} sy=${sy} x0=${0} y0=${0}/>
      </g>`}
      marcas=${(sx, sy) => html`<g>
        <${Punto} x=${sx(r.Q)} y=${sy(r.P)}/>${p.t > 0 ? html`<${Punto} x=${sx(r.Q)} y=${sy(r.Ps)} c="#4F9D7E"/>` : null}
        <${Rotulo} x=${sx(p.a * 0.86)} y=${sy((p.a - p.a * 0.86) / p.b) - 10} t="Demanda" c="#9BB4DA"/>
        <${Rotulo} x=${sx(qmax * 0.8)} y=${Math.max(30, sy(oferta(qmax * 0.8)) + 20)} t="Oferta" c="#7CC3A6"/>
        ${p.t > 0 ? html`<${Rotulo} x=${sx(qmax * 0.55)} y=${Math.max(30, sy(oferta(qmax * 0.55) + p.t) - 10)} t="Oferta + impuesto" c="#E0C27A" a="end"/>` : null}
      </g>`}/>`}
    controles=${[
      html`<${Deslizador} key="a" id="m-a" label="Demanda: intercepto a" valor=${p.a} min=${60} max=${160} step=${2} set=${set('a')}/>`,
      html`<${Deslizador} key="b" id="m-b" label="Demanda: pendiente b" valor=${p.b} min=${1} max=${4} step=${0.5} set=${set('b')}/>`,
      html`<${Deslizador} key="c" id="m-c" label="Oferta: intercepto c" valor=${p.c} min=${-40} max=${0} step=${2} set=${set('c')}/>`,
      html`<${Deslizador} key="d" id="m-d" label="Oferta: pendiente d" valor=${p.d} min=${1} max=${4} step=${0.5} set=${set('d')}/>`,
      html`<${Deslizador} key="t" id="m-t" label="Impuesto por unidad t" valor=${p.t} min=${0} max=${30} step=${1} set=${set('t')}/>`,
    ]}
    datos=${[['Precio consumidor', num(r.P)], ['Precio vendedor', num(r.Ps)], ['Cantidad', num(r.Q)], ['Excedente consumidor', num(r.EC)], ['Excedente productor', num(r.EP)], ['Recaudo', num(r.recaudo)], ['Pérdida irrecuperable', num(r.PIE)], ['Elasticidad en eq.', num((-p.b * r.P) / r.Q)]]}
    observar=${['Modelo: $Q_d = a - bP$ y $Q_s = c + d(P - t)$. Azul: excedente del consumidor; verde: del productor.', 'Con impuesto aparece el recaudo (dorado) y la pérdida irrecuperable (rojo). Sube $t$ y mira cómo el triángulo rojo crece más rápido que el impuesto.', 'La carga la paga más el lado más inelástico: baja $b$ (demanda más inelástica) y verás que el consumidor asume una parte mayor del impuesto.']}/>`;
}

const CONS_BASE = { alfa: 0.5, M: 100, px: 2, py: 5 };
function GConsumidor() {
  const [p, set, reset] = usarParams(CONS_BASE);
  const r = consumidor(p); const b0 = consumidor(CONS_BASE);
  const xmax = Math.max(p.M / p.px, CONS_BASE.M / CONS_BASE.px) * 1.1; const ymax = Math.max(p.M / p.py, CONS_BASE.M / CONS_BASE.py) * 1.15;
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${[0, xmax]} yr=${[0, ymax]} xl="Bien x" yl="Bien y" etiqueta=${`Óptimo x = ${num(r.x)}, y = ${num(r.y)}`}
      dibujar=${(sx, sy) => html`<g>
        <path d=${trazo([[0, CONS_BASE.M / CONS_BASE.py], [CONS_BASE.M / CONS_BASE.px, 0]], sx, sy)} ...${BASE_LINEA}/>
        <path d=${curva((x) => b0.indiferencia(b0.U, x), xmax * 0.02, xmax, sx, sy)} ...${BASE_LINEA}/>
        <polygon points=${ptsStr([[0, 0], [0, p.M / p.py], [p.M / p.px, 0]], sx, sy)} fill="rgba(201,164,92,.10)"/>
        <path d=${trazo([[0, p.M / p.py], [p.M / p.px, 0]], sx, sy)} stroke="#C9A45C" strokeWidth="2.5" fill="none"/>
        ${[0.6, 1, 1.4].map((f) => html`<path key=${f} d=${curva((x) => r.indiferencia(r.U * f, x), xmax * 0.02, xmax, sx, sy)} stroke=${f === 1 ? '#A487D4' : 'rgba(164,135,212,.45)'} strokeWidth=${f === 1 ? 2.5 : 1.5} fill="none"/>`)}
        <${Guia} x=${r.x} y=${r.y} sx=${sx} sy=${sy} x0=${0} y0=${0}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(r.x)} y=${sy(r.y)}/>
        <${Rotulo} x=${sx(r.x) + 10} y=${sy(r.y) - 10} t="Óptimo"/>
        <${Rotulo} x=${sx(xmax * 0.97)} y=${Math.max(30, sy(r.indiferencia(r.U, xmax * 0.97)) - 8)} t="U*" c="#C3AEE6" a="end"/>
        <${Rotulo} x=${sx(p.M / p.px) - 6} y=${sy(0) - 10} t="Restricción" c="#E0C27A" a="end"/></g>`}/>`}
    controles=${[
      html`<${Deslizador} key="al" id="c-al" label="Preferencia por x (α)" valor=${p.alfa} min=${0.1} max=${0.9} step=${0.05} set=${set('alfa')}/>`,
      html`<${Deslizador} key="M" id="c-M" label="Ingreso M" valor=${p.M} min=${40} max=${200} step=${5} set=${set('M')}/>`,
      html`<${Deslizador} key="px" id="c-px" label="Precio de x" valor=${p.px} min=${1} max=${10} step=${0.5} set=${set('px')}/>`,
      html`<${Deslizador} key="py" id="c-py" label="Precio de y" valor=${p.py} min=${1} max=${10} step=${0.5} set=${set('py')}/>`,
    ]}
    datos=${[['x*', num(r.x)], ['y*', num(r.y)], ['Utilidad U*', num(r.U)], ['TMS = Px/Py', num(r.TMS)]]}
    observar=${['Utilidad $U = x^{\\alpha}y^{1-\\alpha}$: en el óptimo la curva de indiferencia toca la restricción y $TMS = P_x/P_y$.', 'Sube $P_x$: la restricción gira hacia adentro sobre el eje $y$ y $x^*$ cae, pero $y^*$ no cambia (propiedad Cobb-Douglas).', 'Sube $M$: la restricción se desplaza en paralelo y ambos bienes aumentan (bienes normales).']}/>`;
}

function GISLM() {
  const [p, set, reset] = usarParams(ISLM_BASE);
  const r = islm(p); const b0 = islm(ISLM_BASE);
  const xr = [800, 1800]; const yr = [-2, 8];
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${xr} yr=${yr} xl="Producto (Y)" yl="Tasa de interés (i, %)" etiqueta=${`IS-LM: Y = ${num(r.Y)}, i = ${num(r.i)}%`}
      dibujar=${(sx, sy) => html`<g>
        <path d=${curva(b0.iIS, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/><path d=${curva(b0.iLM, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/>
        <path d=${curva(r.iIS, xr[0], xr[1], sx, sy, 2)} stroke="#6C8EBF" strokeWidth="2.5" fill="none"/>
        <path d=${curva(r.iLM, xr[0], xr[1], sx, sy, 2)} stroke="#4F9D7E" strokeWidth="2.5" fill="none"/>
        <${Guia} x=${r.Y} y=${r.i} sx=${sx} sy=${sy} x0=${xr[0]} y0=${yr[0]}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(r.Y)} y=${sy(r.i)}/>
        <${Rotulo} x=${sx(xr[0] + 40)} y=${Math.min(VH - MB - 8, Math.max(30, sy(r.iIS(xr[0] + 40)) - 8))} t="IS" c="#9BB4DA"/>
        <${Rotulo} x=${sx(xr[1] - 30)} y=${Math.min(VH - MB - 8, Math.max(30, sy(r.iLM(xr[1] - 30)) + 18))} t="LM" c="#7CC3A6" a="end"/></g>`}/>`}
    controles=${[
      html`<${Deslizador} key="G" id="i-G" label="Gasto público G" valor=${p.G} min=${100} max=${400} step=${10} set=${set('G')}/>`,
      html`<${Deslizador} key="T" id="i-T" label="Impuestos T" valor=${p.T} min=${100} max=${300} step=${10} set=${set('T')}/>`,
      html`<${Deslizador} key="M" id="i-M" label="Oferta monetaria M" valor=${p.M} min=${250} max=${600} step=${10} set=${set('M')}/>`,
      html`<${Deslizador} key="c" id="i-c" label="Propensión a consumir c" valor=${p.c} min=${0.5} max=${0.9} step=${0.05} set=${set('c')}/>`,
    ]}
    datos=${[['Producto Y*', num(r.Y)], ['Tasa i*', num(r.i) + '%'], ['Cambio en Y', (r.Y >= b0.Y ? '+' : '') + num(r.Y - b0.Y)], ['Multiplicador simple', num(r.multiplicador)]]}
    observar=${['Sube $G$: la IS se desplaza a la derecha, suben $Y$ e $i$. El aumento de $Y$ es menor que $k\\cdot\\Delta G$ porque la tasa más alta frena la inversión (desplazamiento parcial).', 'Sube $M$: la LM se desplaza a la derecha, baja $i$ y sube $Y$.', 'Con $c$ más alto el multiplicador crece y la IS se aplana.']}/>`;
}

function GOADA() {
  const [p, set, reset] = usarParams(OADA_BASE);
  const r = oada(p); const b0 = oada(OADA_BASE);
  const xr = [70, 130]; const yr = [60, 150];
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${xr} yr=${yr} xl="Producto (Y)" yl="Nivel de precios (P)" etiqueta=${`OA-DA: Y = ${num(r.Y)}, P = ${num(r.P)}`}
      dibujar=${(sx, sy) => html`<g>
        <path d=${curva(b0.da, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/><path d=${curva(b0.oacp, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/>
        <path d=${trazo([[p.Yn, yr[0]], [p.Yn, yr[1]]], sx, sy)} stroke="#8A93A6" strokeWidth="2"/>
        <path d=${curva(r.da, xr[0], xr[1], sx, sy, 2)} stroke="#6C8EBF" strokeWidth="2.5" fill="none"/>
        <path d=${curva(r.oacp, xr[0], xr[1], sx, sy, 2)} stroke="#C9A45C" strokeWidth="2.5" fill="none"/>
        <${Guia} x=${r.Y} y=${r.P} sx=${sx} sy=${sy} x0=${xr[0]} y0=${yr[0]}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(r.Y)} y=${sy(r.P)}/>
        <${Rotulo} x=${sx(p.Yn) + 6} y=${MTOP + 16} t="OA largo plazo" c="#B8BFCC"/>
        <${Rotulo} x=${sx(xr[1] - 2)} y=${Math.min(VH - MB - 8, Math.max(30, sy(r.da(xr[1] - 2)) - 10))} t="DA" c="#9BB4DA" a="end"/>
        <${Rotulo} x=${sx(xr[1] - 2)} y=${Math.min(VH - MB - 8, Math.max(30, sy(r.oacp(xr[1] - 2)) + 18))} t="OA corto plazo" c="#E0C27A" a="end"/></g>`}/>`}
    controles=${[
      html`<${Deslizador} key="a" id="o-a" label="Demanda agregada (desplazamiento)" valor=${p.a} min=${130} max=${170} step=${1} set=${set('a')}/>`,
      html`<${Deslizador} key="s" id="o-s" label="Choque de costos" valor=${p.s} min=${-15} max=${15} step=${1} set=${set('s')}/>`,
      html`<${Deslizador} key="Pe" id="o-Pe" label="Precios esperados Pe" valor=${p.Pe} min=${85} max=${115} step=${1} set=${set('Pe')}/>`,
    ]}
    datos=${[['Producto Y', num(r.Y)], ['Precios P', num(r.P)], ['Brecha Y − Yn', (r.brecha >= 0 ? '+' : '') + num(r.brecha)], ['Diagnóstico', r.brecha > 0.5 ? 'Sobrecalentada' : r.brecha < -0.5 ? 'Recesión' : 'En potencial']]}
    observar=${['Choque de demanda (mueve la DA): $P$ e $Y$ se mueven en la misma dirección.', 'Choque de costos positivo: la OA de corto plazo sube, $P$ aumenta y $Y$ cae. Eso es estanflación.', 'Si $P^e$ se ajusta a los precios observados, la economía vuelve a $Y_n$ en el largo plazo.']}/>`;
}

const PH_BASE = { pe: 3, beta: 0.5, un: 10, u: 10 };
function GPhillips() {
  const [p, set, reset] = usarParams(PH_BASE);
  const f = phillips(p); const f0 = phillips(PH_BASE);
  const xr = [0, 20]; const yr = [-4, 14];
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${xr} yr=${yr} xl="Desempleo (u, %)" yl="Inflación (π, %)" etiqueta=${`Phillips: con u = ${num(p.u)}%, π = ${num(f(p.u))}%`}
      dibujar=${(sx, sy) => html`<g>
        <path d=${curva(f0, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/>
        <path d=${trazo([[p.un, yr[0]], [p.un, yr[1]]], sx, sy)} stroke="#8A93A6" strokeWidth="2"/>
        <path d=${curva(f, xr[0], xr[1], sx, sy, 2)} stroke="#A487D4" strokeWidth="2.5" fill="none"/>
        <${Guia} x=${p.u} y=${f(p.u)} sx=${sx} sy=${sy} x0=${xr[0]} y0=${yr[0]}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(p.u)} y=${sy(f(p.u))}/>
        <${Rotulo} x=${sx(p.un) + 6} y=${MTOP + 16} t="Largo plazo (uₙ)" c="#B8BFCC"/>
        <${Rotulo} x=${sx(2)} y=${Math.max(30, Math.min(VH - MB - 8, sy(f(2)) - 10))} t="Corto plazo" c="#C3AEE6"/></g>`}/>`}
    controles=${[
      html`<${Deslizador} key="u" id="p-u" label="Desempleo observado u" valor=${p.u} min=${2} max=${18} step=${0.5} set=${set('u')}/>`,
      html`<${Deslizador} key="pe" id="p-pe" label="Inflación esperada πe" valor=${p.pe} min=${0} max=${10} step=${0.5} set=${set('pe')}/>`,
      html`<${Deslizador} key="be" id="p-be" label="Sensibilidad β" valor=${p.beta} min=${0.2} max=${1.5} step=${0.1} set=${set('beta')}/>`,
      html`<${Deslizador} key="un" id="p-un" label="Desempleo natural uₙ" valor=${p.un} min=${4} max=${14} step=${0.5} set=${set('un')}/>`,
    ]}
    datos=${[['Inflación π', num(f(p.u)) + '%'], ['Brecha u − uₙ', num(p.u - p.un)], ['Inflación esperada', num(p.pe) + '%'], ['Tramo', p.u < p.un ? 'Bajo la tasa natural' : p.u > p.un ? 'Sobre la tasa natural' : 'En la tasa natural']]}
    observar=${['Bajar el desempleo por debajo de $u_n$ cuesta más inflación: $\\pi = \\pi^e - \\beta(u - u_n)$.', 'Si suben las expectativas $\\pi^e$, toda la curva sube: por eso el Banco de la República cuida su credibilidad con la meta de 3%.', 'En el largo plazo $\\pi = \\pi^e$ y el desempleo vuelve a $u_n$: la curva es vertical.']}/>`;
}

const MON_BASE = { a: 100, b: 1, c: 20 };
function GMonopolio() {
  const [p, set, reset] = usarParams(MON_BASE);
  const r = monopolio(p);
  const qmax = (p.a / p.b) * 1.02; const pmax = p.a * 1.05;
  return html`<${Marco} reset=${reset}
    figura=${html`<${Lienzo} xr=${[0, qmax]} yr=${[0, pmax]} xl="Cantidad (Q)" yl="Precio (P)" etiqueta=${`Monopolio Q = ${num(r.Qm)}, P = ${num(r.Pm)}; competencia Q = ${num(r.Qc)}`}
      dibujar=${(sx, sy) => html`<g>
        <polygon points=${ptsStr([[0, p.c], [r.Qm, p.c], [r.Qm, r.Pm], [0, r.Pm]], sx, sy)} fill="rgba(201,164,92,.25)"/>
        <polygon points=${ptsStr([[r.Qm, r.Pm], [r.Qm, p.c], [r.Qc, p.c]], sx, sy)} fill="rgba(178,58,72,.5)"/>
        <path d=${trazo([[0, p.a], [p.a / p.b, 0]], sx, sy)} stroke="#6C8EBF" strokeWidth="2.5" fill="none"/>
        <path d=${trazo([[0, p.a], [p.a / (2 * p.b), 0]], sx, sy)} stroke="#A487D4" strokeWidth="2" strokeDasharray="7 5" fill="none"/>
        <path d=${trazo([[0, p.c], [qmax, p.c]], sx, sy)} stroke="#4F9D7E" strokeWidth="2.5" fill="none"/>
        <${Guia} x=${r.Qm} y=${r.Pm} sx=${sx} sy=${sy} x0=${0} y0=${0}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(r.Qm)} y=${sy(r.Pm)}/><${Punto} x=${sx(r.Qc)} y=${sy(p.c)} c="#4F9D7E"/>
        <${Rotulo} x=${sx(r.Qm) + 10} y=${sy(r.Pm) - 10} t="Monopolio"/>
        <${Rotulo} x=${sx(r.Qc) + 8} y=${sy(p.c) - 12} t="Competencia" c="#7CC3A6"/>
        <${Rotulo} x=${sx(qmax) - 6} y=${sy(p.c) + 18} t="CMg" c="#7CC3A6" a="end"/>
        <${Rotulo} x=${sx((p.a / (2 * p.b)) * 0.92) + 8} y=${sy(p.a * 0.08) + 4} t="IMg" c="#C3AEE6"/>
        <${Rotulo} x=${sx((p.a / p.b) * 0.6) + 8} y=${sy(p.a * 0.4) - 8} t="Demanda" c="#9BB4DA"/></g>`}/>`}
    controles=${[
      html`<${Deslizador} key="a" id="n-a" label="Demanda: intercepto a" valor=${p.a} min=${60} max=${160} step=${2} set=${set('a')}/>`,
      html`<${Deslizador} key="b" id="n-b" label="Demanda: pendiente b" valor=${p.b} min=${0.5} max=${2} step=${0.1} set=${set('b')}/>`,
      html`<${Deslizador} key="c" id="n-c" label="Costo marginal c" valor=${p.c} min=${5} max=${55} step=${1} set=${set('c')}/>`,
    ]}
    datos=${[['Q monopolio', num(r.Qm)], ['P monopolio', num(r.Pm)], ['Q competencia', num(r.Qc)], ['Beneficio', num(r.beneficio)], ['Pérdida irrecuperable', num(r.PIE)], ['Índice de Lerner', num(r.lerner)]]}
    observar=${['El monopolio produce donde $IMg = CMg$ y cobra lo que indica la demanda: $Q_m = \\frac{a-c}{2b}$, la mitad de la cantidad competitiva.', 'Dorado: beneficio del monopolio. Rojo: pérdida irrecuperable frente a competencia perfecta.', 'Sube $c$: la cantidad cae, pero el precio solo sube la mitad del aumento del costo.']}/>`;
}

function GMundell() {
  const [p, set, reset] = usarParams(MF_BASE);
  const r = mundellFleming(p); const b0 = mundellFleming({ ...MF_BASE, regimen: p.regimen });
  const xr = [800, 1800]; const yr = [0, 260];
  const fijo = p.regimen === 'fijo';
  return html`<${Marco} reset=${reset}
    extra=${html`<div className="inline-flex rounded-md border border-line p-1 bg-raised w-fit" role="radiogroup" aria-label="Régimen cambiario">
      ${[['flexible', 'Tipo flexible'], ['fijo', 'Tipo fijo']].map(([v, t]) => html`<button key=${v} role="radio" aria-checked=${p.regimen === v} onClick=${() => set('regimen')(v)} className=${'btn !min-h-[38px] ' + (p.regimen === v ? 'bg-gold text-abyss' : 'text-fog hover:text-bone')}>${t}</button>`)}
    </div>`}
    figura=${html`<${Lienzo} xr=${xr} yr=${yr} xl="Producto (Y)" yl="Tipo de cambio (e, índice; sube = apreciación)" etiqueta=${`Mundell-Fleming ${p.regimen}: Y = ${num(r.Y)}, e = ${num(r.e)}`}
      dibujar=${(sx, sy) => html`<g>
        <path d=${curva(b0.eIS, xr[0], xr[1], sx, sy, 2)} ...${BASE_LINEA}/><path d=${trazo([[b0.yLM, yr[0]], [b0.yLM, yr[1]]], sx, sy)} ...${BASE_LINEA}/>
        ${fijo ? html`<path d=${trazo([[xr[0], p.eFijo], [xr[1], p.eFijo]], sx, sy)} stroke="#C9A45C" strokeWidth="2" strokeDasharray="7 5"/>` : null}
        <path d=${curva(r.eIS, xr[0], xr[1], sx, sy, 2)} stroke="#6C8EBF" strokeWidth="2.5" fill="none"/>
        <path d=${trazo([[r.yLM, yr[0]], [r.yLM, yr[1]]], sx, sy)} stroke="#4F9D7E" strokeWidth="2.5"/>
        <${Guia} x=${r.Y} y=${r.e} sx=${sx} sy=${sy} x0=${xr[0]} y0=${yr[0]}/>
      </g>`}
      marcas=${(sx, sy) => html`<g><${Punto} x=${sx(r.Y)} y=${sy(r.e)}/>
        <${Rotulo} x=${sx(xr[0] + 30)} y=${Math.min(VH - MB - 8, Math.max(30, sy(r.eIS(xr[0] + 30)) - 8))} t="IS*" c="#9BB4DA"/>
        <${Rotulo} x=${Math.min(VW - MR - 4, sx(r.yLM) + 6)} y=${MTOP + 16} t="LM*" c="#7CC3A6" a=${sx(r.yLM) > VW - 80 ? 'end' : 'start'}/>
        ${fijo ? html`<${Rotulo} x=${VW - MR - 4} y=${sy(p.eFijo) - 8} t="e fijo" c="#E0C27A" a="end"/>` : null}</g>`}/>`}
    controles=${[
      html`<${Deslizador} key="G" id="f-G" label="Gasto público G" valor=${p.G} min=${100} max=${400} step=${10} set=${set('G')}/>`,
      html`<${Deslizador} key="M" id="f-M" label=${fijo ? 'Oferta monetaria M (el banco central la ajusta)' : 'Oferta monetaria M'} valor=${p.M} min=${250} max=${600} step=${10} set=${set('M')}/>`,
      html`<${Deslizador} key="i" id="f-i" label="Tasa internacional i*" valor=${p.iStar} min=${0} max=${6} step=${0.5} set=${set('iStar')} fmt=${(v) => num(v) + '%'}/>`,
    ]}
    datos=${[['Producto Y', num(r.Y)], ['Tipo de cambio e', num(r.e)], ['Cambio en Y', (r.Y >= b0.Y ? '+' : '') + num(r.Y - b0.Y)], [fijo ? 'M que sostiene e' : 'Oferta monetaria', num(r.M)]]}
    observar=${fijo
      ? ['Con tipo fijo la política fiscal es muy eficaz: sube $G$ y el producto aumenta con multiplicador pleno.', 'Mover $M$ no cambia nada: el banco central debe comprar o vender divisas hasta volver a la $M$ que sostiene el tipo de cambio.', 'Sube $i^*$: la LM* exige menos producto con tipo flexible; con tipo fijo cae la IS*.']
      : ['Con tipo flexible la LM* es vertical: el producto lo fija el mercado de dinero.', 'Sube $G$: la IS* se desplaza, la moneda se aprecia ($e$ sube) y las exportaciones netas caen; $Y$ no cambia.', 'Sube $M$: la LM* se mueve a la derecha, la moneda se deprecia y el producto aumenta.']}/>`;
}

const GRAFICAS = [
  { id: 'mercado', nombre: 'Oferta, demanda e impuestos', area: 'Microeconomía', C: GMercado },
  { id: 'consumidor', nombre: 'Elección del consumidor', area: 'Microeconomía', C: GConsumidor },
  { id: 'monopolio', nombre: 'Monopolio frente a competencia', area: 'Microeconomía', C: GMonopolio },
  { id: 'islm', nombre: 'IS-LM', area: 'Macroeconomía', C: GISLM },
  { id: 'mundell', nombre: 'Mundell-Fleming', area: 'Macroeconomía', C: GMundell },
  { id: 'oada', nombre: 'Oferta y demanda agregadas', area: 'Macroeconomía', C: GOADA },
  { id: 'phillips', nombre: 'Curva de Phillips', area: 'Macroeconomía', C: GPhillips },
];

function Graficas({ sel, setSel }) {
  const g = GRAFICAS.find((x) => x.id === sel) || GRAFICAS[0];
  const relacionadas = FORMULAS.filter((c) => c.grafica === g.id);
  return html`<main className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Cartas de Blasfemia</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Mueve los modelos con tus manos hasta que el parcial no te sorprenda.</p>
    <div className="mt-6"><${PestanasCartas} ruta="graficas"/></div>
    <div className="mt-6 flex flex-wrap gap-2" role="tablist" aria-label="Modelos">
      ${GRAFICAS.map((x) => html`<button key=${x.id} role="tab" aria-selected=${x.id === g.id} onClick=${() => setSel(x.id)}
        className=${'btn !min-h-[40px] border ' + (x.id === g.id ? 'border-gold text-gold bg-gold/5' : 'border-line text-fog hover:text-bone')}>${x.nombre}</button>`)}
    </div>
    <h2 className="font-display text-[26px] text-bone mt-6">${g.nombre} <span className="text-[15px] text-fog font-sans">${g.area}</span></h2>
    <div className="mt-4"><${g.C} key=${g.id}/></div>
    ${relacionadas.length ? html`<section className="mt-8"><h3 className="font-display text-[19px] text-bone">Cartas de este modelo</h3>
      <div className="mt-3 grid gap-3 md:grid-cols-2">${relacionadas.map((c) => html`<div key=${c.id} className="plaque p-4"><p className="text-[15px] text-fog">${c.titulo}</p><${TexBlock} t=${c.formula}/></div>`)}</div></section>` : null}
  </main>`;
}
