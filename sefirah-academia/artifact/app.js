const { useState, useEffect, useMemo, useRef } = React;
const html = htm.bind(React.createElement);
const KEY = 'sefirah-academia-v1';
const RUTAS = ['castillo', 'aprender', 'pizarra', 'rituales', 'mazo', 'cartas', 'graficas', 'grimorio', 'laboratorio', 'respaldo', 'bienvenida', 'terminos', 'privacidad', 'aviso'];
const TITULOS = { castillo: 'Castillo', aprender: 'Aprender', pizarra: 'Pizarra', rituales: 'Rituales', mazo: 'Mazo de repaso', cartas: 'Cartas de Blasfemia', graficas: 'Gráficas', grimorio: 'Grimorio', laboratorio: 'Laboratorio', respaldo: 'Respaldo', bienvenida: 'Dedicatoria', terminos: 'Términos', privacidad: 'Privacidad', aviso: 'Aviso y créditos' };

/* ── utilidades ── */
const hoy = () => { const d = new Date(); d.setHours(0, 0, 0, 0); return d; };
const dos = (n) => String(n).padStart(2, '0');
const iso = (d) => `${d.getFullYear()}-${dos(d.getMonth() + 1)}-${dos(d.getDate())}`;
const leerFecha = (s) => { const [y, m, d] = s.split('-').map(Number); return new Date(y, m - 1, d); };
const sumarDias = (d, n) => { const x = new Date(d); x.setDate(x.getDate() + n); return x; };
const diasPara = (s) => (s ? Math.round((leerFecha(s) - hoy()) / 864e5) : null);
const fmtFecha = (s) => (s ? new Intl.DateTimeFormat('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }).format(leerFecha(s)) : 'Sin fecha');
const textoDias = (d) => (d === null ? 'Sin fecha' : d < 0 ? 'Ya pasó' : d === 0 ? 'Es hoy' : d === 1 ? 'Mañana' : `Faltan ${d} días`);
const mmss = (ms) => { const s = Math.max(0, Math.ceil(ms / 1000)); return `${Math.floor(s / 60)}:${dos(s % 60)}`; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const tex = (t) => { try { return katex.renderToString(t, { throwOnError: false }); } catch (e) { return esc(t); } };

const MAT = Object.fromEntries(MATERIAS.map((m) => [m.id, m]));
const AREA = Object.fromEntries(AREAS.map((a) => [a.id, a]));
const QID = Object.fromEntries(BANCO.map((q) => [q.id, q]));
const HAY_INTEGR = Object.fromEntries(MATERIAS.map((m) => [m.id, BANCO.some((q) => q.materia === m.id && esIntegradora(q))]));
const temaNombre = (m, t) => MAT[m]?.temas.find((x) => x.id === t)?.nombre ?? t;
const TIPO = { mcq: 'Selección múltiple', pasos: 'Paso a paso', caso: 'Caso' };
const DIF = { 1: 'Iniciado', 2: 'Adepto', 3: 'Maestro' };

/* ── estado persistente (solo en este navegador) ── */
function completarFechas(fechas, m, n) {
  const idx = MATERIAS.indexOf(m);
  const ids = [...Array(n - 1)].map((_, i) => `${m.id}-p${i + 1}`).concat(`${m.id}-final`);
  ids.forEach((id, j) => { if (!fechas[id]) fechas[id] = iso(sumarDias(hoy(), 8 + j * 28 + 2 * idx)); });
}
function nuevo() {
  const fechas = {};
  MATERIAS.forEach((m) => completarFechas(fechas, m, 3));
  return { v: 1, esquemas: {}, corteTema: {}, fechas, mastery: {}, attempts: [], seq: 9, ctl: { valor: 0, desde: Date.now(), racha: 0 }, srs: {}, asc: {}, pausaHasta: 0, modo: 'parcial',
    notas: [], investigaciones: [], historial: [], perfil: { nombre: '', universidad: '', semestre: 1 }, dedicatoria: '', firma: '', bienvenida: false,
    ajustes: { minPorPregunta: 6, movimiento: true, metaDiaria: 15, focoMin: 25 }, dias: {}, leidas: {}, pizarras: [], pomodoros: {} };
}
function migrar(s) {
  // Fase 1 guardaba el mazo como lista de ids; en la Fase 2 cada pregunta es una carta FSRS que vence ya.
  if (Array.isArray(s.deck)) {
    const srs = { ...(s.srs || {}) };
    for (const id of s.deck) if (!srs['q:' + id]) srs['q:' + id] = programar(null, 1, Date.now() - REAPRENDER_MS);
    s = { ...s, srs };
    delete s.deck;
  }
  return s;
}
function cargar() {
  try {
    const crudo = localStorage.getItem(KEY);
    if (!crudo) return nuevo();
    const v = validarRespaldo({ formato: FORMATO, version: VERSION_RESPALDO, datos: migrar(JSON.parse(crudo)) });
    if (v.ok) return { ...nuevo(), ...v.estado, pausaHasta: Number(JSON.parse(crudo).pausaHasta) || 0 };
  } catch (e) {}
  return nuevo();
}
function guardar(s) { try { localStorage.setItem(KEY, JSON.stringify(s)); return ''; } catch (e) { return 'No se pudo guardar en este navegador (almacenamiento lleno o bloqueado). Copia un respaldo.'; } }
/* copia de seguridad en IndexedDB, por si localStorage se borra */
function abrirIDB() { return new Promise((ok, mal) => { try { const r = indexedDB.open('sefirah-academia', 1); r.onupgradeneeded = () => r.result.createObjectStore('estado'); r.onsuccess = () => ok(r.result); r.onerror = () => mal(r.error); } catch (e) { mal(e); } }); }
function guardarIDB(s) { return abrirIDB().then((db) => new Promise((ok, mal) => { const tx = db.transaction('estado', 'readwrite'); tx.objectStore('estado').put(JSON.stringify(s), 'actual'); tx.oncomplete = () => ok(true); tx.onerror = () => mal(tx.error); })); }
function leerIDB() { return abrirIDB().then((db) => new Promise((ok) => { const r = db.transaction('estado').objectStore('estado').get('actual'); r.onsuccess = () => ok(r.result || null); r.onerror = () => ok(null); })).catch(() => null); }

function evalsDe(st, m) {
  const pesos = st.esquemas[m.id] || ESQUEMA_POR_DEFECTO.pesos;
  const idx = MATERIAS.indexOf(m);
  return evaluacionesDe(m, { pesos }, st.fechas, st.corteTema)
    .map((e, j) => ({ ...e, fecha: e.fecha || iso(sumarDias(hoy(), 8 + j * 28 + 2 * idx)) }));
}
const digDe = (st, ev) => (ev.tipo === 'parcial' ? digestionParcial(ev, st.mastery) : digestionFinal(ev, st.mastery, st.attempts, HAY_INTEGR[ev.materia]));
const parcialActual = (evs) => { const ps = evs.filter((e) => e.tipo === 'parcial'); return ps.find((e) => diasPara(e.fecha) >= 0) || ps[ps.length - 1]; };
const nombreEv = (ev) => (ev.tipo === 'final' ? 'Examen final' : `Parcial ${ev.corte}`);

function responder(s, q, ok, rev, modo) {
  const k = masteryKey(q.materia, q.tema);
  const ahora = Date.now();
  const ctl = registrarRespuesta(s.ctl, ok, ahora);
  // FSRS: un error crea o reinicia la carta; un acierto solo reprograma si la pregunta ya está en el mazo.
  const kq = 'q:' + q.id;
  const srs = !ok || s.srs[kq] ? { ...s.srs, [kq]: programar(s.srs[kq] || null, calificacionDeRespuesta(ok, rev), ahora) } : s.srs;
  return {
    ...s, ctl, srs,
    mastery: { ...s.mastery, [k]: actualizarDominio(s.mastery[k] || 0, ok, q.dificultad, rev) },
    dias: { ...s.dias, [iso(hoy())]: (s.dias[iso(hoy())] || 0) + 1 },
    attempts: [...s.attempts, { qid: q.id, materia: q.materia, tema: q.tema, integra: esIntegradora(q), ok, at: ahora }].slice(-400),
    pausaHasta: ctl.valor >= CONTROL.PAUSA && s.pausaHasta < ahora ? ahora + CONTROL.PAUSA_MIN * 60000 : s.pausaHasta,
  };
}

/* ── piezas visuales ── */
function MT({ s }) {
  const partes = String(s).split(/(\$[^$]+\$)/g);
  return html`<span>${partes.map((p, i) => (p.length > 1 && p[0] === '$' && p[p.length - 1] === '$'
    ? html`<span key=${i} dangerouslySetInnerHTML=${{ __html: tex(p.slice(1, -1)) }}></span>`
    : html`<span key=${i}>${p}</span>`))}</span>`;
}

const ICON = {
  castillo: 'M3 21h18M5 21V10l2 1V6l3 2V4h4v4l3-2v5l2-1v11M10 21v-4a2 2 0 0 1 4 0v4',
  ritual: 'M12 3c2 3 4 4.5 4 7.5a4 4 0 0 1-8 0C8 8 10 7 12 3zM9 21h6M10 15v6M14 15v6',
  mazo: 'M8 4h11v15H8zM5 7v14h11',
  grimorio: 'M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3zM5 17a3 3 0 0 1 3-3h11',
  cartas: 'M7 3h10v18H7zM10 8h4M12 6v4M10 15h4',
  candado: 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z',
  check: 'M5 12l4 4 10-10',
  x: 'M6 6l12 12M18 6L6 18',
  reloj: 'M12 7v5l3 2M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18z',
  ojo: 'M2 12s4-7 10-7 10 7 10 7-4 7-10 7S2 12 2 12zM12 15a3 3 0 1 0 0-6 3 3 0 0 0 0 6z',
  ajustes: 'M4 7h10M18 7h2M4 17h4M12 17h8M14 5v4M8 15v4',
  lab: 'M9 3h6M10 3v6l-5 9a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3M7.5 14h9',
  aprender: 'M2 5c3-1 6-1 10 1 4-2 7-2 10-1v14c-3-1-6-1-10 1-4-2-7-2-10-1zM12 6v14',
  pizarra: 'M3 4h18v12H3zM8 20l4-4 4 4M7 9l3 3 3-4 4 3',
  enlace: 'M9 15l6-6M10 6h8v8',
};
function Icon({ n, c = 'w-4 h-4' }) {
  return html`<svg viewBox="0 0 24 24" className=${c} fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true"><path d=${ICON[n]}/></svg>`;
}

function Emblema({ seq, nivel }) {
  const lv = Math.max(0, Math.min(100, nivel));
  const y = 180 - (84 * lv) / 100;
  const marcas = [];
  for (let i = 0; i < 9; i++) {
    const n = 9 - i;
    const a = ((-90 + i * 40) * Math.PI) / 180;
    const x = 120 + 108 * Math.cos(a); const yy = 120 + 108 * Math.sin(a);
    const tx = 120 + 88 * Math.cos(a); const ty = 120 + 88 * Math.sin(a);
    const alcanzada = n >= seq; const actual = n === seq;
    marcas.push(html`<g key=${n}>
      <rect x=${x - 6} y=${yy - 6} width="12" height="12" transform=${`rotate(45 ${x} ${yy})`} fill=${actual ? '#E0C27A' : alcanzada ? '#8C6E35' : '#141A26'} stroke=${actual ? '#E0C27A' : '#2A3245'} strokeWidth="1.5"/>
      <text x=${tx} y=${ty + 4} textAnchor="middle" fontSize="12" fontFamily="Cinzel, serif" fill=${actual ? '#E0C27A' : '#8A93A6'}>${n}</text></g>`);
  }
  return html`<svg viewBox="0 0 240 240" className="w-full h-full" role="img" aria-label=${`Secuencia ${seq}. Digestión de la poción en curso: ${lv}%`}>
    <defs>
      <clipPath id="frasco"><path d="M108 60H132V102A40 40 0 1 1 108 102Z"/></clipPath>
      <linearGradient id="liquido" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor=${lv >= 100 ? '#E0C27A' : '#A487D4'}/><stop offset="1" stopColor=${lv >= 100 ? '#8C6E35' : '#3F2C63'}/></linearGradient>
      <radialGradient id="halo"><stop offset="0" stopColor="#7B5EA7" stopOpacity=".28"/><stop offset="1" stopColor="#7B5EA7" stopOpacity="0"/></radialGradient>
    </defs>
    <circle cx="120" cy="138" r="70" fill="url(#halo)"/>
    <circle cx="120" cy="120" r="108" fill="none" stroke="#2A3245" strokeWidth="1.2"/>
    <circle cx="120" cy="120" r="114" fill="none" stroke="rgba(201,164,92,.18)" strokeWidth="0.8" strokeDasharray="2 5"/>
    ${marcas}
    <rect x="70" y=${y} width="100" height=${190 - y} fill="url(#liquido)" clipPath="url(#frasco)"/>
    ${lv > 0 && lv < 100 ? html`<path d=${`M78 ${y}h84`} stroke="rgba(237,230,214,.35)" strokeWidth="1" clipPath="url(#frasco)"/>` : null}
    <path d="M108 60H132V102A40 40 0 1 1 108 102Z" fill="rgba(237,230,214,.04)" stroke="#C9A45C" strokeWidth="2"/>
    <rect x="103" y="52" width="34" height="9" rx="3" fill="#141A26" stroke="#C9A45C" strokeWidth="2"/>
    <path d="M92 132a30 30 0 0 1 9-20" fill="none" stroke="rgba(237,230,214,.35)" strokeWidth="2" strokeLinecap="round"/>
    <text x="120" y="152" textAnchor="middle" fontSize="20" fontFamily="Cinzel, serif" fontWeight="700" fill="#EDE6D6">${lv}%</text>
  </svg>`;
}

function Barra({ valor, final = false }) {
  const v = Math.max(0, Math.min(100, valor));
  const color = v >= 100 ? 'linear-gradient(90deg,#8C6E35,#E0C27A)' : final ? 'linear-gradient(90deg,#4B3A70,#A487D4)' : 'linear-gradient(90deg,#5A4485,#9B7FCB)';
  return html`<div className="h-2 rounded-full bg-raised overflow-hidden" role="progressbar" aria-valuenow=${v} aria-valuemin="0" aria-valuemax="100"><div className="h-full rounded-full transition-[width] duration-500" style=${{ width: v + '%', background: color }}></div></div>`;
}

const NIVEL_TXT = { estable: 'Mente estable', niebla: 'La niebla se espesa', riesgo: 'Riesgo alto: repasa la teoría base', limite: 'Al borde: toca descansar' };
function Control({ valor, compacto = false }) {
  const nivel = nivelControl(valor);
  const color = { estable: '#6C8EBF', niebla: '#C9A45C', riesgo: '#B23A48', limite: '#B23A48' }[nivel];
  return html`<div>
    <div className="flex items-baseline justify-between gap-3">
      <span className=${compacto ? 'text-[13px] text-fog' : 'text-[15px] text-bone'}>Pérdida de control</span>
      <span className="text-[13px]" style=${{ color }}>${NIVEL_TXT[nivel]} · ${valor}%</span>
    </div>
    <div className="relative mt-2 h-2 rounded-full bg-raised">
      <div className="h-full rounded-full transition-[width] duration-500" style=${{ width: valor + '%', background: color }}></div>
      ${[CONTROL.AVISO, CONTROL.RIESGO, CONTROL.PAUSA].map((m) => html`<span key=${m} className="absolute -top-1 h-4 w-px bg-fog/50" style=${{ left: m + '%' }}></span>`)}
    </div>
  </div>`;
}

/* ── encabezado y pie ── */
function Encabezado({ ruta, nMazo, seq }) {
  const items = [['castillo', 'Castillo', 'castillo'], ['aprender', 'Aprender', 'aprender'], ['rituales', 'Rituales', 'ritual'], ['mazo', `Mazo de repaso${nMazo ? ` (${nMazo})` : ''}`, 'mazo'], ['cartas', 'Cartas', 'cartas'], ['pizarra', 'Pizarra', 'pizarra'], ['grimorio', 'Grimorio', 'grimorio'], ['laboratorio', 'Laboratorio', 'lab']];
  const activo = ruta === 'graficas' ? 'cartas' : ruta;
  return html`<header className="border-b border-line/70 bg-abyss/80 backdrop-blur">
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-3 flex flex-wrap items-center gap-x-6 gap-y-2">
      <a href="#castillo" className="flex items-baseline gap-3 mr-auto">
        <span className="font-display text-[24px] font-bold text-gold leading-none">Sefirah</span>
        <span className="font-lore text-[18px] text-fog leading-none">Academia de Economía</span>
        <span className="chip !text-goldb !border-goldd hidden sm:inline-flex" title=${SECUENCIAS[seq]}>Secuencia ${seq}</span>
      </a>
      <nav className="nav-principal flex gap-1 overflow-x-auto max-w-full" aria-label="Principal">
        ${items.map(([id, txt, ic]) => html`<a key=${id} href=${'#' + id} aria-current=${activo === id ? 'page' : undefined}
          className=${'btn ' + (activo === id ? 'text-gold bg-raised' : 'text-fog hover:text-bone')}><${Icon} n=${ic}/>${txt}</a>`)}
      </nav>
    </div>
  </header>`;
}

function Pie({ guardado }) {
  return html`<footer className="mt-16 border-t border-line/70">
    <div className="mx-auto max-w-[1240px] px-4 sm:px-6 py-8 flex flex-wrap gap-x-8 gap-y-3 items-center text-[14px] text-fog">
      <span className="font-display text-gold">© 2026 FRPROGRAMITY · by FR</span><span className="chip">v1.1</span>
      <a href="#terminos" className="hover:text-bone underline-offset-4 hover:underline">Términos y condiciones</a>
      <a href="#privacidad" className="hover:text-bone underline-offset-4 hover:underline">Política de privacidad</a>
      <a href="#aviso" className="hover:text-bone underline-offset-4 hover:underline">Aviso y créditos</a>
      <a href="#bienvenida" className="hover:text-bone underline-offset-4 hover:underline">Dedicatoria</a>
      <a href="#respaldo" className="hover:text-bone underline-offset-4 hover:underline">Respaldo y ajustes</a>
      <span className="sm:ml-auto">${guardado && guardado.error ? html`<span className="text-[#E07A86]">${guardado.error}</span>` : `Guardado automático en este navegador${guardado && guardado.hora ? ' · ' + guardado.hora : ''}`}</span>
    </div>
  </footer>`;
}

/* ── Castillo de Sefirah ── */
function Castillo({ st, setSt, iniciar, foco, setFoco }) {
  const ahora = Date.now();
  const evs = MATERIAS.flatMap((m) => evalsDe(st, m));
  const proximas = evs.map((e) => ({ e, d: diasPara(e.fecha) })).filter((x) => x.d !== null && x.d >= 0).sort((a, b) => a.d - b.d);
  const enCurso = proximas[0]?.e;
  const digCurso = enCurso ? digDe(st, enCurso).valor : 0;
  const ctl = controlActual(st.ctl, ahora);
  const resp = st.attempts.length; const ok = st.attempts.filter((a) => a.ok).length;
  return html`<main id="contenido">
    <section className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-8 sm:pt-12 pb-6 grid gap-8 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,1fr)] items-center">
      <div className="flex flex-col sm:flex-row items-center gap-6 sm:gap-8">
        <div className="w-[240px] h-[240px] sm:w-[290px] sm:h-[290px] shrink-0"><${Emblema} seq=${st.seq} nivel=${digCurso}/></div>
        <div className="text-center sm:text-left">
          <p className="text-fog text-[15px]">${st.perfil.nombre ? `Hola, ${st.perfil.nombre}. ` : ''}Tu camino Beyonder</p>
          <h1 className="font-display text-gold text-[40px] sm:text-[48px] leading-[1.05] font-bold mt-1">Secuencia ${st.seq}</h1>
          <p className="font-lore italic text-[26px] text-bone mt-1">${SECUENCIAS[st.seq]}</p>
          <p className="text-fog mt-4 max-w-[46ch]">${st.seq > 1
            ? html`<span>Siguiente: <span className="text-bone">${SECUENCIAS[st.seq - 1]}</span>. Digiere una evaluación al 100% y supera su Ritual de Ascenso. El examen final sube dos Secuencias.</span>`
            : 'Alcanzaste la cima del camino. Mantén digeridas tus pociones.'}</p>
          ${enCurso ? html`<p className="mt-3 text-[15px]">Poción en curso: <span className="text-goldb">${nombreEv(enCurso)} de ${MAT[enCurso.materia].nombre}</span></p>` : null}
        </div>
      </div>
      <div className="plaque p-5 sm:p-6 grid gap-6">
        <div>
          <h2 className="font-display text-[19px] text-bone">Próximas evaluaciones</h2>
          <ul className="mt-3 divide-y divide-line">
            ${proximas.slice(0, 4).map(({ e, d }) => html`<li key=${e.id} className="py-2.5 flex items-center gap-4">
              <span className="font-display text-[28px] text-gold w-[64px] text-right leading-none whitespace-nowrap">${d}<span className="text-[13px] text-fog font-sans ml-1">${d === 1 ? 'día' : 'días'}</span></span>
              <span className="flex-1"><span className="block text-[15px]">${nombreEv(e)} · ${MAT[e.materia].nombre}</span><span className="block text-[13px] text-fog">${fmtFecha(e.fecha)} · corte ${e.corte} (${e.peso}%)</span></span>
              ${e.tipo === 'final' ? html`<span className="chip border-potion/60 text-[#B9A3DD]">Final</span>` : null}
            </li>`)}
            ${proximas.length === 0 ? html`<li className="py-3 text-fog">No hay evaluaciones próximas. Ajusta las fechas en la mesa.</li>` : null}
          </ul>
        </div>
        <${Control} valor=${ctl}/>
        <div className="grid grid-cols-3 gap-3 text-center">
          ${[[resp, 'respondidas'], [resp ? Math.round((100 * ok) / resp) + '%' : '—', 'precisión'], [paraHoy(st), 'para repasar hoy']].map(([v, l]) => html`<div key=${l} className="bg-raised rounded-md py-3"><div className="font-display text-[22px] text-bone">${v}</div><div className="text-[13px] text-fog">${l}</div></div>`)}
        </div>
      </div>
    </section>

    <${Trayecto} st=${st} setSt=${setSt}/>
    <${Estudio} st=${st} setSt=${setSt} foco=${foco} setFoco=${setFoco} setLeccion=${(id) => abrirLeccion(id)}/>
    <section className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h2 className="font-display text-[30px] text-bone leading-tight">La mesa del semestre</h2>
          <p className="text-fog mt-1">Cada asiento es una materia. Cambia entre el corte en curso y el examen final.</p>
        </div>
        <div className="inline-flex rounded-md border border-line p-1 bg-night" role="radiogroup" aria-label="Modo de evaluación">
          ${[['parcial', 'Modo Parcial'], ['final', 'Modo Examen Final']].map(([v, t]) => html`<button key=${v} role="radio" aria-checked=${st.modo === v}
            onClick=${() => setSt((s) => ({ ...s, modo: v }))} className=${'btn ' + (st.modo === v ? 'bg-gold text-abyss' : 'text-fog hover:text-bone')}>${t}</button>`)}
        </div>
      </div>
      <div className="mt-6 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
        ${MATERIAS.map((m) => html`<${Asiento} key=${m.id} st=${st} setSt=${setSt} m=${m} iniciar=${iniciar}/>`)}
      </div>
    </section>
  </main>`;
}

function Asiento({ st, setSt, m, iniciar }) {
  const [config, setConfig] = useState(false);
  const evs = evalsDe(st, m);
  const ev = st.modo === 'final' ? evs[evs.length - 1] : parcialActual(evs);
  const dg = digDe(st, ev);
  const global = digestionMateria(evs.map((e) => ({ peso: e.peso, valor: digDe(st, e).valor })));
  const d = diasPara(ev.fecha);
  const yaAscendio = !!st.asc[ev.id];
  const esFinal = ev.tipo === 'final';
  const sim = () => { const s = esFinal ? buildSimulacroFinal(BANCO, ev, 20) : buildSimulacroParcial(BANCO, ev, 10); return { ...s, minutos: s.preguntas.length * st.ajustes.minPorPregunta }; };
  const titulo = `${nombreEv(ev)} · ${m.nombre}`;

  const poolParcial = BANCO.filter((q) => q.materia === m.id && ev.temas.includes(q.tema) && !esIntegradora(q) && q.evaluacion !== 'final');
  const practicar = () => iniciar(esFinal
    ? { modo: 'practica', titulo: `Integradoras · ${m.nombre}`, preguntas: buildQuiz(BANCO, { materia: m.id, soloIntegradoras: true }, 6) }
    : { modo: 'practica', titulo: `Práctica · ${titulo}`, preguntas: porTurnos(poolParcial, 8) });
  const simulacro = (modo) => { const s = sim(); iniciar({ modo, titulo: `${modo === 'ascenso' ? 'Ritual de Ascenso' : 'Simulacro'} · ${titulo}`, preguntas: s.preguntas, limiteMin: s.minutos, evId: ev.id, tipoEv: ev.tipo, info: s }); };

  return html`<article className="plaque p-5 flex flex-col gap-4">
    <header className="flex items-start justify-between gap-3">
      <div>
        <p className="text-[13px] text-fog">${AREA[m.area].nombre}</p>
        <h3 className="font-display text-[20px] text-bone leading-snug">${m.nombre}</h3>
      </div>
      <button className="btn-ghost !min-h-[40px] !px-3" aria-expanded=${config} onClick=${() => setConfig(!config)} title="Configurar cortes"><${Icon} n="ajustes"/><span className="sr-only">Configurar cortes</span></button>
    </header>
    ${config ? html`<${ConfigCortes} st=${st} setSt=${setSt} m=${m} cerrar=${() => setConfig(false)}/>` : null}
    <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
      <span className=${'chip ' + (esFinal ? 'border-potion/60 text-[#B9A3DD]' : '')}>${nombreEv(ev)} · corte ${ev.corte} (${ev.peso}%)</span>
      <label className="sr-only" htmlFor=${'f-' + ev.id}>Fecha de ${nombreEv(ev)}</label>
      <input id=${'f-' + ev.id} type="date" value=${ev.fecha} className="field !w-auto !min-h-[36px] text-[14px] py-1"
        onChange=${(e) => e.target.value && setSt((s) => ({ ...s, fechas: { ...s.fechas, [ev.id]: e.target.value } }))}/>
      <span className=${'text-[14px] ' + (d !== null && d >= 0 && d <= 7 ? 'text-goldb' : 'text-fog')}>${textoDias(d)}</span>
    </div>
    <div>
      <div className="flex items-baseline justify-between"><span className="text-[15px]">Digestión de la poción</span><span className="font-display text-[22px] text-bone">${dg.valor}%</span></div>
      <div className="mt-2"><${Barra} valor=${dg.valor} final=${esFinal}/></div>
      ${esFinal ? html`<p className="mt-2 text-[13px] text-fog">Temas ${dg.temas}% (pesa 70%) · Integradoras ${dg.integradoras === null ? 'sin responder' : dg.integradoras + '%'} (pesa 30%)</p>` : null}
      ${dg.nota ? html`<p className="mt-1 text-[13px] text-fog">${dg.nota}</p>` : null}
      ${dg.bloqueos.length && dg.valor >= 60 ? html`<p className="mt-1 text-[13px] text-goldb">Te frena: ${dg.bloqueos.map((t) => temaNombre(m.id, t)).join(', ')} (bajo 70).</p>` : null}
    </div>
    <ul className="grid gap-2">
      ${ev.temas.map((t) => { const v = Math.round(st.mastery[masteryKey(m.id, t)] || 0); return html`<li key=${t} className="grid grid-cols-[minmax(0,1fr)_72px_36px] items-center gap-3 text-[14px]">
        <button className="truncate text-left hover:text-goldb hover:underline underline-offset-4" title=${`Abrir la lección: ${temaNombre(m.id, t)}`} onClick=${() => abrirLeccion(m.id + '.' + t)}>${temaNombre(m.id, t)}</button>
        <span className="h-1.5 rounded-full bg-raised overflow-hidden"><span className="block h-full" style=${{ width: v + '%', background: v >= 70 ? '#4F9D7E' : '#8C6E35' }}></span></span>
        <span className="text-right text-fog">${v}</span></li>`; })}
    </ul>
    <div className="mt-auto pt-1 flex flex-wrap gap-2">
      <button className="btn-line" disabled=${!esFinal && !poolParcial.length} onClick=${practicar}><${Icon} n="ritual"/>${esFinal ? 'Practicar integradoras' : 'Practicar'}</button>
      <button className="btn-ghost" onClick=${() => simulacro('simulacro')}><${Icon} n="reloj"/>Simulacro</button>
      ${yaAscendio
        ? html`<span className="btn text-goldb"><${Icon} n="check"/>Poción digerida</span>`
        : html`<button className="btn-gold" disabled=${!dg.lista} onClick=${() => simulacro('ascenso')} title=${dg.lista ? '' : 'Se desbloquea con la Digestión al 100%'}>
            ${dg.lista ? null : html`<${Icon} n="candado"/>`}Ritual de Ascenso</button>`}
    </div>
    <p className="text-[13px] text-fog border-t border-line pt-3">Digestión global de la materia: <span className="text-bone">${global}%</span> (ponderada ${evs.map((e) => e.peso).join('/')})</p>
  </article>`;
}

function ConfigCortes({ st, setSt, m, cerrar }) {
  const [pesos, setPesos] = useState(st.esquemas[m.id] || ESQUEMA_POR_DEFECTO.pesos);
  const [cortes, setCortes] = useState(() => Object.fromEntries(m.temas.map((t) => [t.id, st.corteTema[masteryKey(m.id, t.id)] ?? t.corte])));
  const n = pesos.length; const nParc = n - 1;
  const nums = pesos.map((p) => Number(p));
  const valido = esquemaValido({ pesos: nums });
  const suma = nums.reduce((a, b) => a + (Number.isFinite(b) ? b : 0), 0);
  const cambiarN = (k) => setPesos(k === 2 ? [50, 50] : k === 3 ? [30, 30, 40] : [25, 25, 25, 25]);
  const guardarEsq = () => { setSt((s) => {
    const corteTema = { ...s.corteTema }; const fechas = { ...s.fechas };
    m.temas.forEach((t) => { corteTema[masteryKey(m.id, t.id)] = Math.min(Number(cortes[t.id]), nParc); });
    completarFechas(fechas, m, n);
    return { ...s, esquemas: { ...s.esquemas, [m.id]: nums }, corteTema, fechas };
  }); cerrar(); };
  return html`<div className="bg-raised rounded-md p-4 grid gap-4 border border-line">
    <div className="flex flex-wrap items-end gap-3">
      <div><label className="label" htmlFor=${'n-' + m.id}>Cortes</label>
        <select id=${'n-' + m.id} className="field !w-auto" value=${n} onChange=${(e) => cambiarN(Number(e.target.value))}>
          ${[2, 3, 4].map((k) => html`<option key=${k} value=${k}>${k} cortes</option>`)}</select></div>
      ${pesos.map((p, i) => html`<div key=${i} className="w-[84px]"><label className="label" htmlFor=${`w-${m.id}-${i}`}>${i === n - 1 ? 'Final %' : `Corte ${i + 1} %`}</label>
        <input id=${`w-${m.id}-${i}`} type="number" inputMode="numeric" min="1" max="98" className="field" value=${p}
          onChange=${(e) => setPesos(pesos.map((x, j) => (j === i ? e.target.value : x)))}/></div>`)}
    </div>
    <p className=${'text-[13px] ' + (valido ? 'text-fog' : 'text-[#E07A86]')}>${valido ? 'El último corte es el examen final y cubre todos los temas.' : `Los porcentajes deben ser enteros y sumar 100 (ahora suman ${suma}).`}</p>
    <div className="grid gap-2">
      <p className="text-[13px] text-fog">Tema evaluado en cada parcial</p>
      ${m.temas.map((t) => html`<div key=${t.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3 text-[14px]">
        <label htmlFor=${`c-${m.id}-${t.id}`} className="truncate">${t.nombre}</label>
        <select id=${`c-${m.id}-${t.id}`} className="field !w-auto !min-h-[38px]" value=${Math.min(cortes[t.id], nParc)} onChange=${(e) => setCortes({ ...cortes, [t.id]: Number(e.target.value) })}>
          ${[...Array(nParc)].map((_, i) => html`<option key=${i} value=${i + 1}>Parcial ${i + 1}</option>`)}</select></div>`)}
    </div>
    <div className="flex flex-wrap gap-2">
      <button className="btn-gold" disabled=${!valido} onClick=${guardarEsq}>Guardar esquema</button>
      <button className="btn-ghost" onClick=${() => { setPesos([30, 30, 40]); setCortes(Object.fromEntries(m.temas.map((t) => [t.id, t.corte]))); }}>Restablecer 30/30/40</button>
      <button className="btn-ghost" onClick=${cerrar}>Cancelar</button>
    </div>
  </div>`;
}

/* ── Rituales: preparación con filtros y simulacros ── */
function Preparar({ st, setSt, iniciar }) {
  const [f, setF] = useState({ area: '', materia: '', tema: '', dificultad: '', evaluacion: '', tipo: '', integr: false });
  const [n, setN] = useState(8);
  const set = (k, v) => setF((x) => ({ ...x, [k]: v, ...(k === 'area' ? { materia: '', tema: '' } : {}), ...(k === 'materia' ? { tema: '' } : {}) }));
  const filtros = { area: f.area || undefined, materia: f.materia || undefined, tema: f.tema || undefined, dificultad: f.dificultad ? Number(f.dificultad) : undefined, evaluacion: f.evaluacion || undefined, tipo: f.tipo || undefined, soloIntegradoras: f.integr || undefined };
  const coinciden = filtrar(BANCO, filtros).length;
  const materias = MATERIAS.filter((m) => !f.area || m.area === f.area);

  const [simM, setSimM] = useState(MATERIAS[0].id);
  const evs = evalsDe(st, MAT[simM]);
  const [simE, setSimE] = useState('final');
  const [simN, setSimN] = useState(20);
  const ev = evs.find((e) => (simE === 'final' ? e.tipo === 'final' : e.id === simE)) || evs[evs.length - 1];
  const prevBase = useMemo(() => (ev.tipo === 'final' ? buildSimulacroFinal(BANCO, ev, simN) : buildSimulacroParcial(BANCO, ev, simN)), [ev.id, ev.temas.join(), simN]);
  const prev = { ...prevBase, minutos: prevBase.preguntas.length * st.ajustes.minPorPregunta };

  const sel = (id, label, val, onChange, opciones) => html`<div><label className="label" htmlFor=${id}>${label}</label>
    <select id=${id} className="field" value=${val} onChange=${(e) => onChange(e.target.value)}>${opciones.map(([v, t]) => html`<option key=${v} value=${v}>${t}</option>`)}</select></div>`;

  return html`<main id="contenido" className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10 grid gap-8 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)] items-start">
    <section className="plaque p-5 sm:p-7">
      <h1 className="font-display text-[34px] text-gold leading-tight">Rituales de prueba</h1>
      <p className="font-lore italic text-[20px] text-fog mt-1">Elige qué ofrecer al ritual. Cada error queda guardado para repasarlo.</p>
      <div className="mt-6 grid gap-4 sm:grid-cols-2">
        ${sel('f-area', 'Área', f.area, (v) => set('area', v), [['', 'Todas las áreas'], ...AREAS.map((a) => [a.id, a.nombre])])}
        ${sel('f-mat', 'Materia', f.materia, (v) => set('materia', v), [['', 'Todas las materias'], ...materias.map((m) => [m.id, m.nombre])])}
        ${sel('f-tema', 'Tema', f.tema, (v) => set('tema', v), [['', f.materia ? 'Todos los temas' : 'Elige una materia primero'], ...(f.materia ? MAT[f.materia].temas.map((t) => [t.id, t.nombre]) : [])])}
        ${sel('f-dif', 'Dificultad', f.dificultad, (v) => set('dificultad', v), [['', 'Cualquiera'], ['1', 'Iniciado'], ['2', 'Adepto'], ['3', 'Maestro']])}
        ${sel('f-ev', 'Evaluación', f.evaluacion, (v) => set('evaluacion', v), [['', 'Parcial y final'], ['parcial', 'Parcial'], ['final', 'Examen final']])}
        ${sel('f-tipo', 'Tipo de pregunta', f.tipo, (v) => set('tipo', v), [['', 'Todos'], ['mcq', 'Selección múltiple'], ['pasos', 'Paso a paso'], ['caso', 'Análisis de caso']])}
      </div>
      <label className="mt-4 flex items-center gap-3 text-[15px] cursor-pointer w-fit min-h-[44px]">
        <input type="checkbox" className="w-5 h-5 accent-[#C9A45C]" checked=${f.integr} onChange=${(e) => set('integr', e.target.checked)}/>Solo preguntas integradoras
      </label>
      <div className="mt-4 flex flex-wrap items-end gap-4">
        <div className="w-[160px]">${sel('f-n', 'Preguntas', n, (v) => setN(Number(v)), [[5, '5'], [8, '8'], [12, '12'], [99, 'Todas']])}</div>
        <button className="btn-gold" disabled=${!coinciden} onClick=${() => iniciar({ modo: 'practica', titulo: 'Ritual de práctica', preguntas: buildQuiz(BANCO, filtros, n) })}>Comenzar ritual</button>
        <button className="btn-ghost" onClick=${() => setF({ area: '', materia: '', tema: '', dificultad: '', evaluacion: '', tipo: '', integr: false })}>Limpiar filtros</button>
        <span className="text-fog text-[14px] pb-3">${coinciden ? `${coinciden} preguntas coinciden` : 'Ninguna pregunta coincide: afloja algún filtro.'}</span>
      </div>
    </section>

    <section className="grid gap-6">
      <div className="plaque p-5 sm:p-6">
        <h2 className="font-display text-[22px] text-bone">Simulacro cronometrado</h2>
        <p className="text-fog text-[15px] mt-1">Como el día del examen: tiempo corriendo y sin pistas.</p>
        <div className="mt-4 grid gap-4">
          ${sel('s-mat', 'Materia', simM, (v) => { setSimM(v); setSimE('final'); }, MATERIAS.map((m) => [m.id, m.nombre]))}
          ${sel('s-ev', 'Evaluación', simE === 'final' ? 'final' : simE, setSimE, evs.map((e) => [e.tipo === 'final' ? 'final' : e.id, `${nombreEv(e)} (${e.peso}%)`]))}
          <${Deslizador} id="s-n" label="Preguntas pedidas" valor=${simN} min=${5} max=${20} step=${1} set=${setSimN}/>
          <${Deslizador} id="s-min" label="Minutos por pregunta" valor=${st.ajustes.minPorPregunta} min=${2} max=${15} step=${1} set=${(v) => setSt((s) => ({ ...s, ajustes: { ...s.ajustes, minPorPregunta: v } }))} fmt=${(v) => v + ' min'}/>
        </div>
        <ul className="mt-4 text-[14px] text-fog grid gap-1">
          <li><span className="text-bone">${prev.preguntas.length}</span> preguntas en <span className="text-bone">${prev.minutos} min</span></li>
          ${ev.tipo === 'final' ? html`<li><span className="text-bone">${prev.integradoras}</span> integradoras (mínimo ${prev.objetivoIntegr}, el 30%)${prev.recortado ? '. Lo acorté para no bajar del 30% con el banco actual.' : ''}</li>` : html`<li>Temas del corte: ${ev.temas.map((t) => temaNombre(ev.materia, t)).join(', ') || 'ninguno'}</li>`}
        </ul>
        <button className="btn-line mt-4" disabled=${!prev.preguntas.length} onClick=${() => iniciar({ modo: 'simulacro', titulo: `Simulacro · ${nombreEv(ev)} · ${MAT[ev.materia].nombre}`, preguntas: prev.preguntas, limiteMin: prev.minutos, evId: ev.id, tipoEv: ev.tipo, info: prev })}><${Icon} n="reloj"/>Iniciar simulacro</button>
      </div>
      <div className="plaque p-5 sm:p-6">
        <h2 className="font-display text-[22px] text-bone">Mazo de repaso</h2>
        <p className="text-fog text-[15px] mt-1">${cartasQ(st).length ? `${pendientesQ(st).length} de ${cartasQ(st).length} preguntas del mazo tocan hoy. El repaso espaciado decide cuándo vuelve cada una.` : 'Vacío por ahora. Las preguntas que falles llegarán aquí.'}</p>
        <button className="btn-line mt-4" disabled=${!pendientesQ(st).length} onClick=${() => iniciar({ modo: 'repaso', titulo: 'Repaso del mazo', preguntas: barajar(pendientesQ(st).map((id) => QID[id])).slice(0, 15) })}><${Icon} n="mazo"/>Repasar lo de hoy</button>
      </div>
    </section>
  </main>`;
}

/* ── pregunta y Adivinación del error ── */
function Pregunta({ q, alResponder, alSeguir, ultima, conPistas, examen }) {
  const opciones = useMemo(() => (q.opciones ? barajar(q.opciones.map((t, i) => ({ t, i }))) : null), [q.id]);
  const [elegida, setElegida] = useState(null);
  const [valor, setValor] = useState('');
  const [rev, setRev] = useState(0);
  const [res, setRes] = useState(null);
  const [pistas, setPistas] = useState(0);
  const feedback = useRef(null);
  useEffect(() => { if (res && feedback.current) feedback.current.scrollIntoView({ behavior: 'smooth', block: 'nearest' }); }, [res]);
  useEffect(() => {
    const f = (ev) => {
      if (ev.target.tagName === 'INPUT' || ev.target.tagName === 'TEXTAREA' || ev.target.tagName === 'SELECT' || ev.ctrlKey || ev.metaKey || ev.altKey) return;
      if (res !== null && (ev.key === 'n' || ev.key === 'N')) { alSeguir(); return; }
      if (opciones && res === null && /^[1-6]$/.test(ev.key) && opciones[Number(ev.key) - 1]) setElegida(opciones[Number(ev.key) - 1].i);
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [opciones, res, alSeguir]);
  const listo = res === null && (opciones ? elegida !== null : valor.trim() !== '');
  const enviar = (e) => {
    e.preventDefault();
    if (!listo) return;
    const ok = calificar(q, opciones ? elegida : valor);
    const dada = opciones ? q.opciones[elegida] : valor;
    setRes({ ok, dada });
    alResponder(q, ok, rev, dada);
  };
  const correcta = opciones ? q.opciones[q.respuesta] : `${q.respuesta}${q.unidad || ''}`;
  const maxPistas = conPistas && q.tipo === 'pasos' ? q.pasos.length - 1 : 0;

  return html`<form onSubmit=${enviar} className="plaque p-5 sm:p-7" data-qid=${q.id}>
    <div className="flex flex-wrap gap-2 mb-4">
      <span className="chip">${MAT[q.materia].nombre} · ${temaNombre(q.materia, q.tema)}</span>
      <span className="chip">${TIPO[q.tipo]}</span>
      <span className="chip">${DIF[q.dificultad]}</span>
      ${esIntegradora(q) ? html`<span className="chip border-potion/60 text-[#B9A3DD]">Integradora: ${q.integra.map((t) => temaNombre(q.materia, t)).join(' + ')}</span>` : null}
    </div>
    ${q.contexto ? html`<p className="font-lore italic text-[20px] leading-snug text-bone/90 border-l-2 border-goldd pl-4 mb-4">${q.contexto}</p>` : null}
    <p className="text-[19px] leading-relaxed"><${MT} s=${q.enunciado}/></p>

    ${opciones ? html`<div className="mt-5 grid gap-2" role="radiogroup" aria-label="Opciones">
      ${opciones.map((o) => {
        const sel = elegida === o.i; const esOk = res && o.i === q.respuesta; const esMal = res && sel && !res.ok;
        const cls = esOk ? 'border-omen bg-omen/10' : esMal ? 'border-crimson bg-crimson/10' : sel ? 'border-gold bg-gold/5' : 'border-line hover:border-goldd';
        return html`<button type="button" role="radio" aria-checked=${sel} key=${o.i} data-i=${o.i} disabled=${res !== null}
          onClick=${() => setElegida(o.i)} className=${'text-left min-h-[48px] px-4 py-3 rounded-md border bg-raised transition-colors disabled:cursor-default ' + cls}>
          <span className="text-fog font-mono text-[13px] mr-2" aria-hidden="true">${opciones.indexOf(o) + 1}</span><${MT} s=${o.t}/></button>`;
      })}</div>`
    : html`<div className="mt-5 flex flex-wrap items-end gap-3">
        <div className="w-[220px]"><label className="label" htmlFor=${'r-' + q.id}>Tu respuesta${q.unidad ? ` (${q.unidad})` : ''}</label>
          <input id=${'r-' + q.id} className="field font-mono" inputMode="decimal" autoComplete="off" value=${valor} disabled=${res !== null}
            onChange=${(e) => setValor(e.target.value)} placeholder="Ej. 12 o -0,67"/></div>
        ${res === null && rev < maxPistas ? html`<button type="button" className="btn-ghost" onClick=${() => setRev(rev + 1)}><${Icon} n="ojo"/>Revelar un paso (gana menos dominio)</button>` : null}
      </div>`}

    ${res === null && !examen ? html`<div className="mt-5">${pistas > 0 ? html`<${Klein} texto=${pistaKlein(q.materia, q.tema, pistas - 1)}/>` : null}
      <button type="button" className="btn-ghost -ml-3 mt-1" onClick=${() => setPistas(pistas + 1)}><${SigiloKlein} c="w-6 h-6"/>${pistas ? 'Otra pregunta del profesor Klein' : 'Pedir guía al profesor Klein'}</button></div>` : null}
    ${res === null && examen ? html`<p className="mt-4 text-[13px] text-fog">En simulacro el profesor Klein guarda silencio. Atajos: 1 a ${opciones ? opciones.length : 4} para elegir, Enter para responder.</p>` : null}
    ${res === null && rev > 0 ? html`<ol className="mt-4 grid gap-2 list-decimal pl-6 text-[15px] text-bone/90">${q.pasos.slice(0, rev).map((p, i) => html`<li key=${i}><${MT} s=${p}/></li>`)}</ol>` : null}

    ${res === null
      ? html`<button type="submit" className="btn-gold mt-6" disabled=${!listo}>Responder</button>`
      : html`<div ref=${feedback} className=${'mt-6 rounded-md border p-4 sm:p-5 ' + (res.ok ? 'border-omen/60 bg-omen/5' : 'border-crimson/60 bg-crimson/5')} role="status">
          <p className=${'font-display text-[20px] ' + (res.ok ? 'text-omen' : 'text-[#E07A86]')}>${res.ok ? 'Acierto' : 'Adivinación del error'}</p>
          ${res.ok || examen ? null : html`<div className="mt-3 mb-2"><${Klein} titulo="Profesor Klein Moretti" texto=${KLEIN_TRAS_ERROR[q.id.length % KLEIN_TRAS_ERROR.length]}/></div>`}
          ${res.ok ? null : html`<p className="mt-1 text-[15px]">Respondiste <span className="text-bone"><${MT} s=${res.dada}/></span>. La respuesta correcta es <span className="text-goldb"><${MT} s=${correcta}/></span>.</p>`}
          ${res.ok
            ? html`<details className="mt-2"><summary className="cursor-pointer text-fog text-[15px] min-h-[32px]">Ver la resolución</summary><ol className="mt-2 grid gap-2 list-decimal pl-6 text-[15px]">${q.pasos.map((p, i) => html`<li key=${i}><${MT} s=${p}/></li>`)}</ol></details>`
            : html`<div><ol className="mt-3 grid gap-2 list-decimal pl-6 text-[15px]">${q.pasos.map((p, i) => html`<li key=${i}><${MT} s=${p}/></li>`)}</ol>
                   <p className="mt-3 text-[14px] text-fog">Guardada en tu mazo de repaso.</p>
                   ${!examen && leccionDe(q.materia, q.tema) ? html`<button type="button" className="btn-ghost -ml-3 mt-1" onClick=${() => abrirLeccion(q.materia + '.' + q.tema)}><${Icon} n="aprender"/>Repasar la lección: ${leccionDe(q.materia, q.tema).titulo}</button>` : null}</div>`}
          <button type="button" className="btn-gold mt-4" onClick=${alSeguir} autoFocus>${ultima ? 'Ver resultados' : 'Siguiente pregunta'}</button>
        </div>`}
  </form>`;
}

/* ── sesión de ritual ── */
function Sesion({ st, setSt, sesion, setSesion }) {
  const { preguntas } = sesion;
  const [i, setI] = useState(0);
  const [res, setRes] = useState([]);
  const [ahora, setAhora] = useState(Date.now());
  const [confirmarFin, setConfirmarFin] = useState(false);
  const [pizarra, setPizarra] = useState(false);
  const inicio = useRef(Date.now()); const pausado = useRef(0); const inicioPausa = useRef(0); const cerrada = useRef(false);
  const enPausa = st.pausaHasta > ahora;
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  useEffect(() => {
    if (enPausa) inicioPausa.current = Date.now();
    else if (inicioPausa.current) { pausado.current += Date.now() - inicioPausa.current; inicioPausa.current = 0; }
  }, [enPausa]);
  const limite = sesion.limiteMin ? sesion.limiteMin * 60000 : null;
  const pausaActual = enPausa && inicioPausa.current ? ahora - inicioPausa.current : 0;
  const restante = limite === null ? null : limite - (ahora - inicio.current - pausado.current - pausaActual);
  const conPistas = sesion.modo === 'practica' || sesion.modo === 'repaso';

  const terminar = (lista, agotado = false) => {
    if (cerrada.current) return; cerrada.current = true;
    const total = preguntas.length; const aciertos = lista.filter((r) => r.ok).length;
    let ascendio = null;
    if (sesion.modo === 'ascenso') {
      ascendio = total > 0 && aciertos / total >= UMBRAL_ASCENSO;
      if (ascendio) setSt((s) => ({ ...s, seq: ascender(s.seq, sesion.tipoEv), asc: { ...s.asc, [sesion.evId]: true } }));
    }
    setSesion((s) => ({ ...s, fin: { lista, total, aciertos, ascendio, agotado } }));
  };
  useEffect(() => { if (restante !== null && restante <= 0 && !enPausa) terminar(res, true); }, [restante !== null && restante <= 0]);

  const ctl = controlActual(st.ctl, ahora);
  const nivel = nivelControl(ctl);
  const q = preguntas[i];
  return html`<main id="contenido" className="mx-auto max-w-[800px] px-4 sm:px-6 pt-8">
    <div className="flex flex-wrap items-center justify-between gap-3">
      <div><p className="text-fog text-[14px]">Pregunta ${i + 1} de ${preguntas.length}</p><h1 className="font-display text-[24px] text-gold leading-tight">${sesion.titulo}</h1></div>
      <div className="flex items-center gap-2">
        <button className="btn-ghost" onClick=${() => setPizarra(true)} title="Pizarra de borrador"><${Icon} n="pizarra"/>Pizarra</button>
        ${restante !== null ? html`<span role="timer" className=${'font-mono text-[18px] px-3 py-2 rounded-md bg-raised ' + (restante < 120000 ? 'text-[#E07A86] latido' : 'text-bone')} aria-label="Tiempo restante"><${Icon} n="reloj" c="w-4 h-4 inline -mt-1 mr-1"/>${mmss(restante)}</span>` : null}
        ${confirmarFin
          ? html`<${React.Fragment}><button className="btn-line" onClick=${() => terminar(res)}>Sí, terminar</button><button className="btn-ghost" onClick=${() => setConfirmarFin(false)}>Seguir</button><//>`
          : html`<button className="btn-ghost" onClick=${() => (res.length < preguntas.length && !conPistas ? setConfirmarFin(true) : terminar(res))}>Terminar</button>`}
      </div>
    </div>
    <div className="mt-3 h-1 rounded-full bg-raised overflow-hidden"><div className="h-full bg-goldd transition-[width] duration-300" style=${{ width: (100 * i) / preguntas.length + '%' }}></div></div>
    ${res.length ? html`<div className="mt-2 flex flex-wrap gap-1" aria-label=${`${res.filter((r) => r.ok).length} aciertos de ${res.length}`}>${res.map((r, k) => html`<span key=${k} className="w-2.5 h-2.5 rounded-full" style=${{ background: r.ok ? '#4F9D7E' : '#B23A48' }}></span>`)}</div>` : null}
    <div className="mt-5"><${Control} valor=${ctl} compacto=${true}/></div>
    ${nivel === 'niebla' ? html`<p className="mt-4 rounded-md border border-goldd/60 bg-gold/5 px-4 py-3 text-[15px]">La niebla se espesa: van varios errores. Lee cada enunciado con calma antes de responder.</p>` : null}
    ${nivel === 'riesgo' ? html`<p className="mt-4 rounded-md border border-crimson/60 bg-crimson/10 px-4 py-3 text-[15px]">Riesgo alto de pérdida de control. Repasa la resolución de la última pregunta o cambia a un tema que domines antes de seguir.</p>` : null}
    <div className="mt-5">${q ? html`<${Pregunta} key=${q.id + i} q=${q} conPistas=${conPistas} examen=${!conPistas} ultima=${i + 1 >= preguntas.length}
      alResponder=${(qq, ok, rev, dada) => { setSt((s) => responder(s, qq, ok, rev, sesion.modo)); setRes((r) => [...r, { id: qq.id, ok, dada }]); }}
      alSeguir=${() => (i + 1 >= preguntas.length ? terminar(res) : setI(i + 1))}/>` : null}</div>
    <${PizarraFlotante} st=${st} setSt=${setSt} abierta=${pizarra} cerrar=${() => setPizarra(false)}/>
    ${enPausa ? html`<div className="fixed inset-0 z-50 bg-abyss/95 grid place-items-center p-6" role="dialog" aria-modal="true" aria-labelledby="pausa-t">
      <div className="max-w-[520px] text-center">
        <h2 id="pausa-t" className="font-display text-[32px] text-gold">Ancla de cordura</h2>
        <p className="font-lore italic text-[22px] text-bone mt-2">Fallaste varias seguidas y la pérdida de control llegó al límite.</p>
        <p className="text-fog mt-4">Levántate, toma agua y respira cinco minutos. Al volver, lee la teoría base del tema antes de seguir.${limite !== null ? ' El reloj del simulacro está detenido.' : ''}</p>
        <p className="font-mono text-[44px] text-bone mt-6">${mmss(st.pausaHasta - ahora)}</p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button className="btn-ghost" onClick=${() => { location.hash = 'castillo'; }}>Salir al Castillo</button>
        </div>
      </div></div>` : null}
    ${!enPausa && st.pausaHasta && st.pausaHasta <= ahora ? html`<div className="fixed inset-0 z-50 bg-abyss/95 grid place-items-center p-6" role="dialog" aria-modal="true">
      <div className="max-w-[480px] text-center"><h2 className="font-display text-[30px] text-gold">La niebla se disipa</h2>
        <p className="text-fog mt-3">Descanso cumplido. Tu pérdida de control baja ${CONTROL.ALIVIO_TRAS_PAUSA} puntos.</p>
        <button className="btn-gold mt-6" autoFocus onClick=${() => setSt((s) => ({ ...s, pausaHasta: 0, ctl: { valor: Math.max(0, controlActual(s.ctl, Date.now()) - CONTROL.ALIVIO_TRAS_PAUSA), desde: Date.now(), racha: 0 } }))}>Volver al ritual</button>
      </div></div>` : null}
  </main>`;
}

function PorTema({ sesion }) {
  const grupos = {};
  sesion.preguntas.forEach((q) => { const k = q.materia + '.' + q.tema; const r = sesion.fin.lista.find((x) => x.id === q.id); grupos[k] = grupos[k] || { q, ok: 0, n: 0 }; grupos[k].n++; if (r && r.ok) grupos[k].ok++; });
  const filas = Object.values(grupos).sort((a, b) => a.ok / a.n - b.ok / b.n);
  if (filas.length < 2) return null;
  return html`<div className="plaque mt-6 p-5"><h2 className="font-display text-[19px] text-bone">Por tema</h2>
    <ul className="mt-3 grid gap-2">${filas.map((g) => html`<li key=${g.q.materia + g.q.tema} className="grid grid-cols-[minmax(0,1fr)_100px_48px] items-center gap-3 text-[14px]">
      <span className="truncate">${temaNombre(g.q.materia, g.q.tema)}</span><${Barra} valor=${(100 * g.ok) / g.n}/><span className="text-right text-fog">${g.ok}/${g.n}</span></li>`)}</ul>
    <p className="mt-3 text-[13px] text-fog">El tema de arriba es el que más conviene repasar.</p></div>`;
}
function Resultados({ st, sesion, setSesion }) {
  const { fin } = sesion;
  const pct = fin.total ? Math.round((100 * fin.aciertos) / fin.total) : 0;
  return html`<main id="contenido" className="mx-auto max-w-[800px] px-4 sm:px-6 pt-10">
    ${fin.ascendio ? html`<div className="flex flex-col items-center text-center mb-8">
      <svg viewBox="0 0 120 120" className="w-[132px] h-[132px] sello" aria-hidden="true"><circle cx="60" cy="60" r="52" fill="#141A26" stroke="#E0C27A" strokeWidth="3"/><circle cx="60" cy="60" r="44" fill="none" stroke="#8C6E35" strokeDasharray="3 4"/><text x="60" y="72" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="38" fontWeight="700" fill="#E0C27A">${st.seq}</text></svg>
      <h1 className="font-display text-[36px] text-gold mt-4 leading-tight">Ascendiste a la Secuencia ${st.seq}</h1>
      <p className="font-lore italic text-[24px] text-bone">${SECUENCIAS[st.seq]}</p></div>` : null}
    ${fin.ascendio === false ? html`<div className="mb-8 rounded-md border border-crimson/60 bg-crimson/5 p-5">
      <h1 className="font-display text-[28px] text-[#E07A86]">El ritual no se completó</h1>
      <p className="mt-2">Necesitas ${Math.round(UMBRAL_ASCENSO * 100)}% y lograste ${pct}%. La poción sigue digerida: repasa el mazo y vuelve a intentarlo.</p></div>` : null}
    ${fin.ascendio === null ? html`<h1 className="font-display text-[32px] text-gold">Ritual completado</h1>` : null}
    <p className="text-fog mt-1">${sesion.titulo}${fin.agotado ? ' · se acabó el tiempo' : ''}</p>
    <div className="mt-6 grid grid-cols-3 gap-3 text-center">
      ${[[`${fin.aciertos}/${fin.total}`, 'aciertos'], [pct + '%', 'precisión'], [fin.lista.filter((r) => !r.ok).length, 'al mazo']].map(([v, l]) => html`<div key=${l} className="plaque py-4"><div className="font-display text-[28px] text-bone">${v}</div><div className="text-[13px] text-fog">${l}</div></div>`)}
    </div>
    <${PorTema} sesion=${sesion}/>
    ${sesion.info && sesion.tipoEv === 'final' ? html`<p className="mt-4 text-[14px] text-fog">Incluyó ${sesion.info.integradoras} integradoras de ${sesion.preguntas.length} preguntas.</p>` : null}
    <ul className="mt-6 grid gap-2">
      ${sesion.preguntas.map((q) => { const r = fin.lista.find((x) => x.id === q.id); return html`<li key=${q.id} className="plaque px-4 py-3 flex gap-3 items-start text-[15px]">
        <span className=${r ? (r.ok ? 'text-omen' : 'text-[#E07A86]') : 'text-fog'}><${Icon} n=${r && r.ok ? 'check' : 'x'} c="w-5 h-5 mt-0.5"/></span>
        <span className="flex-1"><${MT} s=${q.enunciado}/>${r ? null : html`<span className="block text-[13px] text-fog">Sin responder</span>`}</span></li>`; })}
    </ul>
    <div className="mt-8 flex flex-wrap gap-3">
      <button className="btn-gold" onClick=${() => setSesion(null)}>Nuevo ritual</button>
      ${fin.lista.some((r) => !r.ok) ? html`<button className="btn-line" onClick=${() => setSesion({ modo: 'practica', titulo: 'Repaso de las falladas', preguntas: sesion.preguntas.filter((q) => fin.lista.some((r) => r.id === q.id && !r.ok)), id: Date.now() })}>Repetir las falladas</button>` : null}
      <button className="btn-line" onClick=${() => { setSesion(null); location.hash = 'castillo'; }}>Volver al Castillo</button>
      ${cartasQ(st).length ? html`<button className="btn-ghost" onClick=${() => { setSesion(null); location.hash = 'mazo'; }}>Ver mazo (${cartasQ(st).length})</button>` : null}
    </div>
  </main>`;
}

/* ── páginas legales ── */
function Legal({ pagina, st, setSt }) {
  const [borrar, setBorrar] = useState(false);
  const [copia, setCopia] = useState('');
  const copiar = () => navigator.clipboard.writeText(JSON.stringify(st, null, 2)).then(() => setCopia('Respaldo copiado. Pégalo en un archivo .json para guardarlo.'), () => setCopia('Tu navegador no permitió copiar. Inténtalo desde otro navegador.'));
  const H = (t) => html`<h2 className="font-display text-[22px] text-bone mt-8">${t}</h2>`;
  const P = (t) => html`<p className="mt-3 text-bone/90">${t}</p>`;
  const act = 'Última actualización: 7 de diciembre de 2026.';
  const paginas = {
    terminos: html`<h1 className="font-display text-[34px] text-gold">Términos y condiciones</h1><p className="text-fog mt-1">${act}</p>
      ${H('1. Qué es Sefirah')}${P('Sefirah · Academia de Economía es una herramienta de apoyo al estudio universitario creada por FRPROGRAMITY. Este es un prototipo de la Fase 1 y puede cambiar sin aviso.')}
      ${H('2. Uso académico')}${P('El contenido sirve para practicar y repasar. No reemplaza las clases, los materiales oficiales de tu universidad ni la orientación de tus docentes, y no garantiza ningún resultado en parciales o exámenes.')}
      ${H('3. Exactitud del contenido')}${P('Revisamos las preguntas y resoluciones, pero pueden contener errores. Contrasta siempre con la bibliografía de tu curso. Si encuentras un error, repórtalo a FRPROGRAMITY.')}
      ${H('4. Tu contenido')}${P('Eres responsable de lo que registres en la aplicación (fechas, configuraciones y, en fases futuras, apuntes). No subas información de terceros sin autorización.')}
      ${H('5. Propiedad intelectual')}${P('El código, el diseño, el banco de preguntas y los textos son de FRPROGRAMITY, salvo las librerías de código abierto y fuentes indicadas en Aviso y créditos, que mantienen sus licencias.')}
      ${H('6. Limitación de responsabilidad')}${P('La aplicación se ofrece "tal cual". FRPROGRAMITY no responde por pérdidas de datos guardados en tu navegador ni por decisiones académicas tomadas con base en ella.')}
      ${H('7. Cambios')}${P('Estos términos pueden actualizarse; la fecha de arriba indica la versión vigente. Este texto es una base y debe revisarlo un abogado antes de un lanzamiento público.')}`,
    privacidad: html`<h1 className="font-display text-[34px] text-gold">Política de privacidad</h1><p className="text-fog mt-1">${act}</p>
      ${H('Qué datos guarda la app')}${P('Tu nombre y universidad si los escribes, tus materias, esquema de cortes, fechas, respuestas, dominio por tema, Secuencia, calendario de repaso, apuntes e investigaciones del Grimorio, las lecciones que marcas como entendidas, las pizarras que guardas, tus bloques de concentración, la dedicatoria y la firma dibujada. No pedimos nombre, correo ni documento de identidad.')}
      ${H('Dónde se guardan')}${P('Solo en el almacenamiento local de este navegador (localStorage, con una copia en IndexedDB). No se envían a servidores de FRPROGRAMITY: en esta fase no existen cuentas ni sincronización. Si borras los datos del navegador, el progreso se pierde.')}
      ${H('Servicios de terceros')}${P('Para mostrarse, la página carga fuentes desde Google Fonts y librerías desde cdnjs, jsDelivr y el CDN de Tailwind. Esos proveedores pueden registrar tu dirección IP según sus propias políticas. No usamos analítica, publicidad ni cookies de seguimiento.')}
      ${H('Marco legal')}${P('Tratamos los datos conforme a la Ley 1581 de 2012 de protección de datos personales de Colombia (Habeas Data) y su reglamentación. Tienes derecho a conocer, actualizar, rectificar y suprimir tu información; aquí puedes ejercerlo directamente con los botones de abajo.')}
      ${H('Fases futuras')}${P('Si se agregan cuentas, sincronización o funciones de inteligencia artificial, esta política se actualizará antes, indicando qué datos salen del dispositivo, a quién y para qué, y pidiendo tu autorización.')}
      ${H('Tus datos ahora')}
      <div className="mt-4 flex flex-wrap gap-3">
        <button className="btn-line" onClick=${copiar}>Copiar respaldo (JSON)</button>
        ${borrar
          ? html`<${React.Fragment}><button className="btn bg-crimson text-bone hover:bg-[#C84A58]" onClick=${() => { try { localStorage.removeItem(KEY); } catch (e) {} setSt(nuevo()); setBorrar(false); setCopia('Datos borrados. Empiezas de nuevo en la Secuencia 9.'); }}>Sí, borrar todo</button>
                 <button className="btn-ghost" onClick=${() => setBorrar(false)}>Cancelar</button><//>`
          : html`<button className="btn-ghost text-[#E07A86]" onClick=${() => setBorrar(true)}>Borrar todos mis datos</button>`}
      </div>
      ${borrar ? html`<p className="mt-3 text-[#E07A86]">Esto borra todo tu progreso de este navegador y no se puede deshacer.</p>` : null}
      ${copia ? html`<p className="mt-3 text-fog" role="status">${copia}</p>` : null}
      ${H('Contacto')}${P('Responsable: FRPROGRAMITY (by FR). Para consultas sobre privacidad, escribe por el canal de contacto de FRPROGRAMITY.')}`,
    aviso: html`<h1 className="font-display text-[34px] text-gold">Aviso y créditos</h1><p className="text-fog mt-1">${act}</p>
      ${H('Proyecto inspirado, no oficial')}${P('La estética de Sefirah se inspira en la novela Lord of the Mysteries. Este proyecto no está afiliado, patrocinado ni aprobado por su autor ni por sus editores. No reproduce textos ni ilustraciones de la obra: los nombres de las Secuencias, el emblema, las ilustraciones y los textos son originales de FRPROGRAMITY. El tutor "Profesor Klein Moretti" es un homenaje al protagonista de la novela: sus frases y pistas son originales y no se usa ninguna imagen del personaje.')}
      ${H('Datos simulados')}${P('El Laboratorio Econométrico usa datos generados al azar con valores verdaderos conocidos y nombres de departamentos colombianos solo como contexto. No son estadísticas oficiales.')}
      ${H('Fuentes de datos citadas')}${P('Las preguntas sobre Colombia remiten a información pública del DANE y del Banco de la República. Consulta siempre las cifras actualizadas en sus sitios oficiales.')}
      ${H('Código abierto y fuentes')}
      <ul className="mt-3 grid gap-1 text-bone/90 list-disc pl-6">
        <li>React y React DOM — licencia MIT</li><li>htm — licencia Apache 2.0</li><li>KaTeX — licencia MIT</li><li>Tailwind CSS — licencia MIT</li>
        <li>Cinzel, Cormorant Garamond, Inter y JetBrains Mono — SIL Open Font License</li>
        <li>Repaso espaciado: implementación propia basada en las fórmulas publicadas del algoritmo FSRS (proyecto open-spaced-repetition)</li>
      </ul>
      ${H('Créditos')}${P('Diseño y desarrollo: FRPROGRAMITY · by FR. © 2026. Todos los derechos reservados sobre el código, el diseño y el banco de preguntas.')}`,
  };
  return html`<main id="contenido" className="mx-auto max-w-[760px] px-4 sm:px-6 pt-10 leading-relaxed">${React.createElement(React.Fragment, null, ...[].concat(paginas[pagina]))}</main>`;
}

/* ── aplicación ── */
const leerRuta = () => { const h = location.hash.slice(1); return RUTAS.includes(h) ? h : 'castillo'; };
function App() {
  const [st, setSt] = useState(cargar);
  const [guardado, setGuardado] = useState({ hora: '', error: '', idb: false });
  const primeraCarga = useRef(true);
  useEffect(() => { // si localStorage llegó vacío, intenta recuperar la copia de IndexedDB
    if (localStorage.getItem(KEY)) return;
    leerIDB().then((t) => { if (!t) return; const v = importarRespaldo(JSON.stringify({ formato: FORMATO, version: VERSION_RESPALDO, datos: JSON.parse(t) })); if (v.ok && (v.estado.attempts.length || v.estado.notas.length || v.estado.bienvenida)) { setSt({ ...nuevo(), ...v.estado }); avisar('Recuperé tu progreso desde la copia de IndexedDB'); } });
  }, []);
  useEffect(() => {
    if (primeraCarga.current) { primeraCarga.current = false; if (!localStorage.getItem(KEY)) return; }
    const error = guardar(st); setGuardado((g) => ({ ...g, error, hora: error ? g.hora : new Date().toLocaleTimeString('es-CO', { hour: '2-digit', minute: '2-digit' }) }));
    const t = setTimeout(() => guardarIDB(st).then(() => setGuardado((g) => ({ ...g, idb: true })), () => setGuardado((g) => ({ ...g, idb: false }))), 700);
    return () => clearTimeout(t);
  }, [st]);
  useEffect(() => { document.documentElement.classList.toggle('sin-mov', !st.ajustes.movimiento); }, [st.ajustes.movimiento]);
  const [ruta, setRuta] = useState(leerRuta);
  const [sesion, setSesion] = useState(null);
  const [estudio, setEstudio] = useState(null);
  const [graficaSel, setGraficaSel] = useState('mercado');
  const [leccionSel, setLeccionSel] = useState(null);
  const [foco, setFoco] = useState({ fase: 'foco', fin: 0, resta: null });
  const porLeccion = useRef(false);
  abrirLeccion = (id) => { setLeccionSel(id); if (location.hash !== '#aprender') { porLeccion.current = true; location.hash = 'aprender'; } else window.scrollTo(0, 0); };
  useEffect(() => {
    if (!foco.fin) return undefined;
    const t = setInterval(() => {
      if (Date.now() < foco.fin) return;
      if (foco.fase === 'foco') {
        setSt((s) => ({ ...s, pomodoros: { ...s.pomodoros, [iso(hoy())]: (s.pomodoros[iso(hoy())] || 0) + 1 }, ctl: { ...s.ctl, valor: Math.max(0, controlActual(s.ctl, Date.now()) - 10), desde: Date.now() } }));
        avisar('Bloque completado. Toca un descanso de 5 minutos.'); setFoco({ fase: 'descanso', fin: Date.now() + 5 * 60000, resta: null });
      } else { avisar('Descanso terminado. ¿Otro bloque de estudio?'); setFoco({ fase: 'foco', fin: 0, resta: null }); }
    }, 1000);
    return () => clearInterval(t);
  }, [foco]);
  const logrosPrevios = useRef(null);
  useEffect(() => {
    const ids = logrosObtenidos(st, LECCIONES.length);
    if (logrosPrevios.current) ids.filter((i) => !logrosPrevios.current.includes(i)).forEach((i) => avisar('Logro desbloqueado: ' + LOGROS.find((l) => l.id === i).nombre));
    logrosPrevios.current = ids;
  }, [st]);
  const irAGrafica = (id) => { setGraficaSel(id); location.hash = 'graficas'; };
  const [, tic] = useState(0);
  useEffect(() => { document.title = `${TITULOS[ruta]} · Sefirah`; }, [ruta]);
  useEffect(() => { const f = () => { const r = leerRuta(); if (r === 'aprender' && !porLeccion.current) setLeccionSel(null); porLeccion.current = false; setRuta(r); window.scrollTo(0, 0); setTimeout(() => { const h = document.querySelector('#contenido h1'); if (h) { h.setAttribute('tabindex', '-1'); h.focus({ preventScroll: true }); } }, 0); }; window.addEventListener('hashchange', f); return () => window.removeEventListener('hashchange', f); }, []);
  useEffect(() => { const t = setInterval(() => tic((x) => x + 1), 30000); return () => clearInterval(t); }, []);
  const iniciar = (cfg) => { if (!cfg.preguntas.length) return; setSesion({ ...cfg, id: Date.now() }); if (location.hash !== '#rituales') location.hash = 'rituales'; else window.scrollTo(0, 0); };
  let vista;
  if (ruta === 'castillo') vista = html`<${Castillo} st=${st} setSt=${setSt} iniciar=${iniciar} foco=${foco} setFoco=${setFoco}/>`;
  else if (ruta === 'aprender') vista = html`<${Aprender} st=${st} setSt=${setSt} iniciar=${iniciar} sel=${leccionSel} setSel=${setLeccionSel} irAGrafica=${irAGrafica}/>`;
  else if (ruta === 'pizarra') vista = html`<${PaginaPizarra} st=${st} setSt=${setSt}/>`;
  else if (ruta === 'rituales') vista = sesion ? (sesion.fin ? html`<${Resultados} st=${st} sesion=${sesion} setSesion=${setSesion}/>` : html`<${Sesion} key=${sesion.id} st=${st} setSt=${setSt} sesion=${sesion} setSesion=${setSesion}/>`) : html`<${Preparar} st=${st} setSt=${setSt} iniciar=${iniciar}/>`;
  else if (ruta === 'mazo') vista = html`<${Mazo} st=${st} setSt=${setSt} iniciar=${iniciar}/>`;
  else if (ruta === 'cartas') vista = html`<${Cartas} st=${st} setSt=${setSt} estudio=${estudio} setEstudio=${setEstudio} irAGrafica=${irAGrafica}/>`;
  else if (ruta === 'graficas') vista = html`<${Graficas} sel=${graficaSel} setSel=${setGraficaSel}/>`;
  else if (ruta === 'grimorio') vista = html`<${Grimorio} st=${st} setSt=${setSt}/>`;
  else if (ruta === 'laboratorio') vista = html`<${Laboratorio}/>`;
  else if (ruta === 'respaldo') vista = html`<${Respaldo} st=${st} setSt=${setSt} guardado=${guardado}/>`;
  else if (ruta === 'bienvenida') vista = html`<${Bienvenida} st=${st} setSt=${setSt} primera=${false}/>`;
  else vista = html`<${Legal} pagina=${ruta} st=${st} setSt=${setSt}/>`;
  if (!st.bienvenida) vista = html`<${Bienvenida} st=${st} setSt=${setSt} primera=${true}/>`;
  return html`<${React.Fragment}><button className="saltar" onClick=${() => { const m = document.getElementById('contenido'); if (m) { m.setAttribute('tabindex', '-1'); m.focus(); } }}>Saltar al contenido</button><${Encabezado} ruta=${ruta} nMazo=${paraHoy(st)} seq=${st.seq}/>${vista}<${Pie} guardado=${guardado}/><${Toasts}/><//>`;
}

