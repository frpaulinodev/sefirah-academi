/* ── Fase 3: bienvenida con dedicatoria y firma, perfil de carrera, Grimorio, investigaciones y respaldo ── */
const DEDICATORIA_INICIAL = 'Para ti, que elegiste entender cómo se mueve el mundo a través de la economía.\n\nEstos cinco años tendrán niebla, parciales difíciles y noches largas. Este castillo existe para que nunca los recorras sola: cada poción que digieras es un paso más hacia la economista que ya estás empezando a ser.';
const FIRMA_RE = /^data:image\/png;base64,[A-Za-z0-9+/=]+$/;
const firmaValida = (f) => typeof f === 'string' && f.length < 600000 && FIRMA_RE.test(f);
const nuevoId = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 7);
const diaDelAnio = () => { const d = hoy(); return Math.floor((d - new Date(d.getFullYear(), 0, 0)) / 864e5); };
const TIPOS_NOTA = { apunte: 'Apunte de clase', lectura: 'Lectura', bibliografia: 'Ficha bibliográfica', nota: 'Nota suelta' };

/* toasts */
let avisar = () => {};
function Toasts() {
  const [lista, setLista] = useState([]);
  useEffect(() => { avisar = (t, tipo = 'ok') => { const id = nuevoId(); setLista((l) => [...l.slice(-2), { id, t, tipo }]); setTimeout(() => setLista((l) => l.filter((x) => x.id !== id)), 3200); }; return () => { avisar = () => {}; }; }, []);
  return html`<div className="fixed bottom-4 right-4 z-[60] grid gap-2 max-w-[calc(100vw-2rem)]" aria-live="polite">
    ${lista.map((x) => html`<div key=${x.id} className=${'toast rounded-md border px-4 py-3 text-[15px] shadow-lg bg-raised ' + (x.tipo === 'error' ? 'border-crimson/70 text-[#F0A3AD]' : 'border-goldd text-bone')}>${x.t}</div>`)}
  </div>`;
}

/* Sigilo del profesor (ilustración original: ojo dentro de un círculo con estrellas) */
function SigiloKlein({ c = 'w-10 h-10' }) {
  return html`<svg viewBox="0 0 48 48" className=${c} aria-hidden="true"><circle cx="24" cy="24" r="22" fill="#141A26" stroke="#C9A45C" strokeWidth="1.5"/>
    <circle cx="24" cy="24" r="16" fill="none" stroke="#8C6E35" strokeDasharray="2 3"/>
    <path d="M10 24s5-8 14-8 14 8 14 8-5 8-14 8-14-8-14-8z" fill="none" stroke="#E0C27A" strokeWidth="1.6"/>
    <circle cx="24" cy="24" r="4.5" fill="#E0C27A"/><circle cx="24" cy="24" r="1.8" fill="#0E0F13"/></svg>`;
}
function Klein({ texto, titulo = 'Profesor Klein Moretti' }) {
  return html`<div className="klein flex gap-3 items-start rounded-md border border-goldd/50 bg-gold/5 p-4">
    <${SigiloKlein}/><div><p className="text-[13px] text-goldb">${titulo}</p><p className="font-lore italic text-[20px] leading-snug text-bone"><${MT} s=${texto}/></p></div></div>`;
}

/* ── ilustración de la bienvenida (original): luna carmesí, castillo y niebla ── */
function Paisaje() {
  const estrellas = useMemo(() => Array.from({ length: 40 }, (_, i) => [((i * 97) % 600) + 5, ((i * 53) % 150) + 6, (i % 3) * 0.4 + 0.6]), []);
  return html`<svg viewBox="0 0 600 260" className="w-full h-auto block" role="img" aria-label="Castillo en la niebla bajo una luna carmesí">
    <defs>
      <radialGradient id="lunaG" cx="45%" cy="40%"><stop offset="0" stopColor="#E8A0A0"/><stop offset=".7" stopColor="#B23A48"/><stop offset="1" stopColor="#6E1F2A"/></radialGradient>
      <radialGradient id="halo2"><stop offset="0" stopColor="#B23A48" stopOpacity=".35"/><stop offset="1" stopColor="#B23A48" stopOpacity="0"/></radialGradient>
      <linearGradient id="niebla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stopColor="#8A93A6" stopOpacity="0"/><stop offset="1" stopColor="#8A93A6" stopOpacity=".35"/></linearGradient>
    </defs>
    ${estrellas.map(([x, y, r], i) => html`<circle key=${i} cx=${x} cy=${y} r=${r} fill="#EDE6D6" opacity=".55"/>`)}
    <circle cx="430" cy="80" r="90" fill="url(#halo2)"/><circle cx="430" cy="80" r="42" fill="url(#lunaG)"/>
    <path d="M150 230V150L162 136V110L170 92L178 110V136L190 150V170H208V124L218 112L228 124V170H244V100L258 78L272 100V170H288V130L298 118L308 130V170H326V146L338 132V112L345 98L352 112V132L364 146V230Z" fill="#141826" stroke="#3A4560" strokeWidth="1.2"/>
    ${[[166, 158], [216, 140], [255, 118], [262, 150], [296, 146], [343, 150], [350, 190]].map(([x, y], i) => html`<rect key=${i} x=${x} y=${y} width="5" height="8" rx="2" fill="#E0C27A" opacity=".85"/>`)}
    <rect x="0" y="170" width="600" height="90" fill="url(#niebla)"/>
    <ellipse className="niebla-a" cx="180" cy="228" rx="230" ry="22" fill="#8A93A6" opacity=".16"/>
    <ellipse className="niebla-b" cx="460" cy="238" rx="260" ry="20" fill="#8A93A6" opacity=".14"/>
  </svg>`;
}

/* ── firma ── */
function PanelFirma({ firma, alGuardar }) {
  const ref = useRef(null); const dibujando = useRef(false); const [trazado, setTrazado] = useState(false);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const r = window.devicePixelRatio || 1; c.width = 600 * r; c.height = 200 * r;
    const ctx = c.getContext('2d'); ctx.scale(r, r); ctx.lineCap = 'round'; ctx.lineJoin = 'round'; ctx.strokeStyle = '#E0C27A'; ctx.lineWidth = 2.6;
  }, []);
  const pos = (e) => { const b = ref.current.getBoundingClientRect(); return [((e.clientX - b.left) / b.width) * 600, ((e.clientY - b.top) / b.height) * 200]; };
  const abajo = (e) => { e.preventDefault(); ref.current.setPointerCapture(e.pointerId); dibujando.current = true; const ctx = ref.current.getContext('2d'); const [x, y] = pos(e); ctx.beginPath(); ctx.moveTo(x, y); ctx.lineTo(x + 0.1, y); ctx.stroke(); setTrazado(true); };
  const mover = (e) => { if (!dibujando.current) return; const ctx = ref.current.getContext('2d'); const [x, y] = pos(e); ctx.lineTo(x, y); ctx.stroke(); };
  const arriba = () => { dibujando.current = false; };
  const limpiar = () => { const c = ref.current; c.getContext('2d').clearRect(0, 0, c.width, c.height); setTrazado(false); };
  return html`<div className="grid gap-3">
    ${firmaValida(firma) ? html`<div><p className="text-[13px] text-fog mb-1">Firma guardada</p><img src=${firma} alt="Firma guardada" className="max-h-[110px] bg-night rounded-md border border-line"/></div>` : null}
    <canvas ref=${ref} className="firma w-full h-[160px] rounded-md border border-dashed border-goldd bg-abyss/60 touch-none cursor-crosshair" aria-label="Área para firmar con el dedo o el mouse"
      onPointerDown=${abajo} onPointerMove=${mover} onPointerUp=${arriba} onPointerLeave=${arriba}></canvas>
    <div className="flex flex-wrap gap-2">
      <button className="btn-gold" disabled=${!trazado} onClick=${() => { alGuardar(ref.current.toDataURL('image/png')); limpiar(); avisar('Firma guardada'); }}>Guardar firma</button>
      <button className="btn-ghost" onClick=${limpiar}>Limpiar trazo</button>
      ${firmaValida(firma) ? html`<button className="btn-ghost" onClick=${() => alGuardar('')}>Borrar firma guardada</button>` : null}
    </div>
  </div>`;
}

function Bienvenida({ st, setSt, primera }) {
  const [editando, setEditando] = useState(false);
  const [texto, setTexto] = useState(st.dedicatoria || DEDICATORIA_INICIAL);
  const [nombre, setNombre] = useState(st.perfil.nombre);
  return html`<main id="contenido" className="mx-auto max-w-[860px] px-4 sm:px-6 pt-6 pb-4">
    <${Paisaje}/>
    <div className="text-center -mt-2">
      <h1 className="font-display text-[40px] sm:text-[52px] text-gold leading-[1.05] font-bold">Sefirah</h1>
      <p className="font-lore italic text-[24px] text-fog">Academia de Economía</p>
    </div>
    <section className="plaque mt-8 p-6 sm:p-8">
      <h2 className="font-display text-[22px] text-bone">Dedicatoria</h2>
      ${editando
        ? html`<div className="mt-3 grid gap-3"><label className="label" htmlFor="ded">Texto de la dedicatoria</label>
            <textarea id="ded" className="field min-h-[180px] py-2 leading-relaxed" maxLength="2000" value=${texto} onChange=${(e) => setTexto(e.target.value)}></textarea>
            <div className="flex gap-2"><button className="btn-gold" onClick=${() => { setSt((s) => ({ ...s, dedicatoria: texto.slice(0, 2000) })); setEditando(false); avisar('Dedicatoria guardada'); }}>Guardar dedicatoria</button>
            <button className="btn-ghost" onClick=${() => { setTexto(st.dedicatoria || DEDICATORIA_INICIAL); setEditando(false); }}>Cancelar</button></div></div>`
        : html`<div className="mt-3 font-lore italic text-[22px] leading-relaxed text-bone/95 whitespace-pre-line">${st.dedicatoria || DEDICATORIA_INICIAL}</div>`}
      ${firmaValida(st.firma) && !editando ? html`<img src=${st.firma} alt="Firma de quien dedica" className="mt-4 max-h-[100px] ml-auto block"/>` : null}
      ${!editando ? html`<button className="btn-ghost mt-3 -ml-3" onClick=${() => setEditando(true)}>Editar dedicatoria</button>` : null}
    </section>
    <section className="plaque mt-6 p-6 sm:p-8">
      <h2 className="font-display text-[22px] text-bone">Firma</h2>
      <p className="text-fog mt-1">Firma con el dedo o el mouse. Quedará al pie de la dedicatoria.</p>
      <div className="mt-4"><${PanelFirma} firma=${st.firma} alGuardar=${(f) => setSt((s) => ({ ...s, firma: firmaValida(f) ? f : '' }))}/></div>
    </section>
    <section className="plaque mt-6 p-6 sm:p-8 grid gap-4 sm:grid-cols-[minmax(0,1fr)_auto] items-end">
      <div><label className="label" htmlFor="nom">¿Cómo te llamamos?</label>
        <input id="nom" className="field" maxLength="80" value=${nombre} placeholder="Tu nombre" onChange=${(e) => setNombre(e.target.value)}/></div>
      <button className="btn-gold" onClick=${() => { setSt((s) => ({ ...s, bienvenida: true, perfil: { ...s.perfil, nombre: nombre.trim().slice(0, 80) } })); location.hash = 'castillo'; }}>${primera ? 'Entrar al Castillo' : 'Volver al Castillo'}</button>
    </section>
  </main>`;
}

/* ── perfil de carrera: semestres, frase del día y actividad ── */
function Trayecto({ st, setSt }) {
  const [editar, setEditar] = useState(false); const [cerrar, setCerrar] = useState(false);
  const sem = st.perfil.semestre; const anio = anioDeSemestre(sem);
  const dias = useMemo(() => Array.from({ length: 35 }, (_, i) => { const d = iso(sumarDias(hoy(), i - 34)); return [d, st.dias[d] || 0]; }), [st.dias]);
  let racha = 0; for (let i = dias.length - 1; i >= 0; i--) { if (dias[i][1] > 0) racha++; else if (i !== dias.length - 1) break; }
  const cerrarSemestre = () => {
    setSt((s) => {
      const materias = Object.fromEntries(MATERIAS.map((m) => [m.id, digestionMateria(evalsDe(s, m).map((e) => ({ peso: e.peso, valor: digDe(s, e).valor })))]));
      return { ...s, historial: [...s.historial, { semestre: s.perfil.semestre, fecha: Date.now(), seq: s.seq, materias, nota: '' }].slice(-20), perfil: { ...s.perfil, semestre: Math.min(10, s.perfil.semestre + 1) }, asc: {} };
    });
    setCerrar(false); avisar('Semestre archivado en tu historial');
  };
  return html`<section className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-2 grid gap-5 lg:grid-cols-[minmax(0,1.2fr)_minmax(0,1fr)]">
    <div className="grid gap-4">
      <${Klein} titulo=${`Profesor Klein Moretti · frase del día para tu ${anio}.º año`} texto=${fraseDelDia(sem, diaDelAnio())}/>
      <div className="plaque p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-3">
          <h2 className="font-display text-[19px] text-bone">${st.perfil.nombre ? `El camino de ${st.perfil.nombre}` : 'Tu camino de cinco años'}</h2>
          <span className="text-[14px] text-fog">Año ${anio} · semestre ${sem} de 10${st.perfil.universidad ? ` · ${st.perfil.universidad}` : ''}</span>
        </div>
        <ol className="mt-4 grid grid-cols-10 gap-1" aria-label="Semestres de la carrera">
          ${Array.from({ length: 10 }, (_, i) => { const n = i + 1; const h = st.historial.find((x) => x.semestre === n); return html`<li key=${n} title=${h ? `Semestre ${n} cerrado` : `Semestre ${n}`}
            className=${'h-9 rounded grid place-items-center text-[13px] font-display ' + (n < sem ? 'bg-goldd/70 text-abyss' : n === sem ? 'bg-gold text-abyss ring-2 ring-goldb/50' : 'bg-raised text-fog')}>${n}</li>`; })}
        </ol>
        <div className="mt-2 grid grid-cols-5 text-center text-[12px] text-fog">${[1, 2, 3, 4, 5].map((a) => html`<span key=${a}>Año ${a}</span>`)}</div>
        ${editar ? html`<div className="mt-4 grid gap-3 sm:grid-cols-3">
            <div><label className="label" htmlFor="p-n">Nombre</label><input id="p-n" className="field" maxLength="80" value=${st.perfil.nombre} onChange=${(e) => setSt((s) => ({ ...s, perfil: { ...s.perfil, nombre: e.target.value.slice(0, 80) } }))}/></div>
            <div><label className="label" htmlFor="p-u">Universidad</label><input id="p-u" className="field" maxLength="120" value=${st.perfil.universidad} onChange=${(e) => setSt((s) => ({ ...s, perfil: { ...s.perfil, universidad: e.target.value.slice(0, 120) } }))}/></div>
            <div><label className="label" htmlFor="p-s">Semestre actual</label><select id="p-s" className="field" value=${sem} onChange=${(e) => setSt((s) => ({ ...s, perfil: { ...s.perfil, semestre: Number(e.target.value) } }))}>${Array.from({ length: 10 }, (_, i) => html`<option key=${i} value=${i + 1}>${i + 1}</option>`)}</select></div>
          </div>` : null}
        <div className="mt-4 flex flex-wrap gap-2">
          <button className="btn-ghost -ml-3" onClick=${() => setEditar(!editar)}>${editar ? 'Listo' : 'Editar perfil'}</button>
          ${sem < 10 ? (cerrar
            ? html`<${React.Fragment}><button className="btn-line" onClick=${cerrarSemestre}>Sí, cerrar semestre ${sem}</button><button className="btn-ghost" onClick=${() => setCerrar(false)}>Cancelar</button><//>`
            : html`<button className="btn-ghost" onClick=${() => setCerrar(true)}>Cerrar semestre</button>`) : null}
          <a className="btn-ghost" href="#bienvenida">Ver dedicatoria</a>
        </div>
        ${cerrar ? html`<p className="mt-2 text-[14px] text-fog">Guarda la digestión de cada materia en tu historial, pasa al semestre ${sem + 1} y reabre los Rituales de Ascenso. Tu dominio y tu Secuencia se conservan.</p>` : null}
      </div>
    </div>
    <div className="plaque p-5">
      <div className="flex items-baseline justify-between gap-3"><h2 className="font-display text-[19px] text-bone">Constancia</h2><span className="text-[14px] text-goldb">${racha} ${racha === 1 ? 'día seguido' : 'días seguidos'}</span></div>
      <div className="mt-3 grid grid-cols-7 gap-1.5" role="img" aria-label=${`Actividad de los últimos 35 días. Racha actual: ${racha} días`}>
        ${dias.map(([d, n]) => html`<span key=${d} title=${`${fmtFecha(d)}: ${n} respuestas`} className="aspect-square rounded-sm" style=${{ background: n === 0 ? '#1C2333' : n < 5 ? '#5A4485' : n < 15 ? '#8C6E35' : '#E0C27A' }}></span>`)}
      </div>
      <p className="mt-3 text-[13px] text-fog">Cada cuadro es un día; más brillante, más preguntas respondidas.</p>
      ${st.historial.length ? html`<div className="mt-4"><h3 className="text-[15px] text-bone">Historial</h3><ul className="mt-2 grid gap-1 text-[14px] text-fog">${st.historial.slice().reverse().map((h) => html`<li key=${h.semestre + '-' + h.fecha}>Semestre ${h.semestre}: Secuencia ${h.seq}, digestión media ${Math.round(Object.values(h.materias).reduce((a, b) => a + b, 0) / Math.max(1, Object.values(h.materias).length))}%</li>`)}</ul></div>` : null}
    </div>
  </section>`;
}

/* ── Grimorio ── */
function TextoNota({ texto }) {
  const bloques = String(texto || '').split(/\n{2,}/);
  return html`<div className="grid gap-3 leading-relaxed">${bloques.map((b, i) => {
    const lineas = b.split('\n');
    if (lineas.every((l) => /^\s*[-*]\s+/.test(l))) return html`<ul key=${i} className="list-disc pl-6 grid gap-1">${lineas.map((l, j) => html`<li key=${j}><${MT} s=${l.replace(/^\s*[-*]\s+/, '')}/></li>`)}</ul>`;
    if (/^#\s+/.test(b)) return html`<h3 key=${i} className="font-display text-[19px] text-bone">${b.replace(/^#\s+/, '')}</h3>`;
    if (/^\$\$[\s\S]+\$\$$/.test(b.trim())) return html`<${TexBlock} key=${i} t=${b.trim().slice(2, -2)}/>`;
    return html`<p key=${i}>${lineas.map((l, j) => html`<${React.Fragment} key=${j}>${j ? html`<br/>` : null}<${MT} s=${l}/><//>`)}</p>`;
  })}</div>`;
}

function Grimorio({ st, setSt }) {
  const [pestana, setPestana] = useState('notas');
  return html`<main id="contenido" className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Grimorio de Conocimiento</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Lo que escribes con tu mano se graba dos veces.</p>
    <div className="mt-6 flex flex-wrap gap-1 border-b border-line" role="tablist">
      ${[['notas', `Apuntes y lecturas (${st.notas.length})`], ['investigaciones', `Investigaciones (${st.investigaciones.length})`]].map(([id, t]) => html`<button key=${id} role="tab" aria-selected=${pestana === id} onClick=${() => setPestana(id)}
        className=${'btn rounded-b-none border-b-2 ' + (pestana === id ? 'border-gold text-gold' : 'border-transparent text-fog hover:text-bone')}>${t}</button>`)}
    </div>
    <div className="mt-6">${pestana === 'notas' ? html`<${Notas} st=${st} setSt=${setSt}/>` : html`<${Investigaciones} st=${st} setSt=${setSt}/>`}</div>
  </main>`;
}

function Notas({ st, setSt }) {
  const [sel, setSel] = useState(null); const [q, setQ] = useState(''); const [tipo, setTipo] = useState(''); const [mat, setMat] = useState('');
  const [vista, setVista] = useState(false); const [borrar, setBorrar] = useState(false);
  const nota = st.notas.find((n) => n.id === sel);
  const buscar = q.trim().toLowerCase();
  const lista = st.notas.filter((n) => (!tipo || n.tipo === tipo) && (!mat || n.materia === mat) && (!buscar || (n.titulo + ' ' + n.contenido + ' ' + n.etiquetas.join(' ')).toLowerCase().includes(buscar)))
    .sort((a, b) => (b.fijada - a.fijada) || b.editada - a.editada);
  const crear = (extra = {}) => { const n = { id: nuevoId(), tipo: 'apunte', titulo: 'Nuevo apunte', materia: mat || MATERIAS[0].id, tema: '', contenido: '', etiquetas: [], fuente: { autor: '', anio: '', titulo: '', editorial: '', url: '' }, creada: Date.now(), editada: Date.now(), fijada: false, ...extra };
    setSt((s) => ({ ...s, notas: [n, ...s.notas].slice(0, 1000) })); setSel(n.id); setVista(false); };
  const cambiar = (campo, valor) => setSt((s) => ({ ...s, notas: s.notas.map((n) => (n.id === sel ? { ...n, [campo]: valor, editada: Date.now() } : n)) }));
  const importar = (e) => {
    const f = e.target.files && e.target.files[0]; e.target.value = '';
    if (!f) return;
    if (f.size > 200000) { avisar('El archivo supera 200 KB. Divide el texto en partes.', 'error'); return; }
    f.text().then((t) => { crear({ titulo: f.name.replace(/\.(txt|md)$/i, '').slice(0, 200), contenido: t.slice(0, 20000), tipo: 'lectura' }); avisar('Texto importado al Grimorio'); }, () => avisar('No se pudo leer el archivo.', 'error'));
  };
  return html`<div className="grid gap-6 lg:grid-cols-[minmax(0,360px)_minmax(0,1fr)] items-start">
    <aside className="grid gap-3">
      <div className="flex flex-wrap gap-2">
        <button className="btn-gold" onClick=${() => crear()}>Nuevo apunte</button>
        <button className="btn-line" onClick=${() => crear({ tipo: 'bibliografia', titulo: 'Nueva ficha bibliográfica' })}>Nueva ficha</button>
        <label className="btn-ghost cursor-pointer">Importar .txt o .md<input type="file" accept=".txt,.md,text/plain,text/markdown" className="sr-only" onChange=${importar}/></label>
      </div>
      <input className="field" type="search" placeholder="Buscar en el Grimorio" aria-label="Buscar en el Grimorio" value=${q} onChange=${(e) => setQ(e.target.value)}/>
      <div className="grid grid-cols-2 gap-2">
        <select className="field" aria-label="Filtrar por tipo" value=${tipo} onChange=${(e) => setTipo(e.target.value)}><option value="">Todos los tipos</option>${Object.entries(TIPOS_NOTA).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select>
        <select className="field" aria-label="Filtrar por materia" value=${mat} onChange=${(e) => setMat(e.target.value)}><option value="">Todas las materias</option>${MATERIAS.map((m) => html`<option key=${m.id} value=${m.id}>${m.nombre}</option>`)}</select>
      </div>
      <ul className="grid gap-2 max-h-[620px] overflow-y-auto pr-1">
        ${lista.map((n) => html`<li key=${n.id}><button onClick=${() => { setSel(n.id); setVista(true); setBorrar(false); }} className=${'w-full text-left plaque px-4 py-3 hover:border-goldd ' + (n.id === sel ? '!border-gold' : '')}>
          <span className="block text-[13px] text-fog">${n.fijada ? '★ ' : ''}${TIPOS_NOTA[n.tipo]} · ${MAT[n.materia]?.nombre || 'Sin materia'}</span>
          <span className="block text-[16px] text-bone truncate">${n.titulo}</span>
          <span className="block text-[13px] text-fog truncate">${n.contenido.slice(0, 90) || 'Vacío'}</span></button></li>`)}
        ${lista.length === 0 ? html`<li className="text-fog text-[15px] p-4">${st.notas.length ? 'Nada coincide con la búsqueda.' : 'Tu Grimorio está en blanco. Crea tu primer apunte: el resumen de la última clase es un buen comienzo.'}</li>` : null}
      </ul>
    </aside>
    ${nota ? html`<section className="plaque p-5 sm:p-6 grid gap-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="inline-flex rounded-md border border-line p-1 bg-raised" role="radiogroup" aria-label="Modo">
          ${[[false, 'Editar'], [true, 'Vista previa']].map(([v, t]) => html`<button key=${t} role="radio" aria-checked=${vista === v} onClick=${() => setVista(v)} className=${'btn !min-h-[36px] ' + (vista === v ? 'bg-gold text-abyss' : 'text-fog')}>${t}</button>`)}
        </div>
        <div className="flex gap-1">
          <button className="btn-ghost" onClick=${() => cambiar('fijada', !nota.fijada)}>${nota.fijada ? 'Desfijar' : 'Fijar arriba'}</button>
          <button className="btn-ghost" onClick=${() => navigator.clipboard.writeText(`# ${nota.titulo}\n\n${nota.tipo === 'bibliografia' ? apa(nota.fuente) + '\n\n' : ''}${nota.contenido}`).then(() => avisar('Nota copiada en Markdown'), () => avisar('No se pudo copiar', 'error'))}>Copiar</button>
          ${borrar ? html`<button className="btn bg-crimson text-bone" onClick=${() => { setSt((s) => ({ ...s, notas: s.notas.filter((n) => n.id !== sel) })); setSel(null); setBorrar(false); avisar('Nota eliminada'); }}>Sí, eliminar</button>`
            : html`<button className="btn-ghost text-[#E07A86]" onClick=${() => setBorrar(true)}>Eliminar</button>`}
        </div>
      </div>
      ${vista ? html`<div><p className="text-[13px] text-fog">${TIPOS_NOTA[nota.tipo]} · ${MAT[nota.materia]?.nombre || ''}${nota.tema ? ' · ' + temaNombre(nota.materia, nota.tema) : ''} · editada ${new Date(nota.editada).toLocaleDateString('es-CO')}</p>
          <h2 className="font-display text-[26px] text-bone mt-1">${nota.titulo}</h2>
          ${nota.tipo === 'bibliografia' ? html`<p className="mt-3 rounded-md bg-raised p-3 text-[15px]">${apa(nota.fuente)}</p>` : null}
          <div className="mt-4 text-[16px] text-bone/95"><${TextoNota} texto=${nota.contenido}/></div>
          ${nota.etiquetas.length ? html`<div className="mt-4 flex flex-wrap gap-2">${nota.etiquetas.map((e) => html`<span key=${e} className="chip">#${e}</span>`)}</div>` : null}</div>`
      : html`<div className="grid gap-3">
          <div className="grid gap-3 sm:grid-cols-2">
            <div><label className="label" htmlFor="n-t">Título</label><input id="n-t" className="field" maxLength="200" value=${nota.titulo} onChange=${(e) => cambiar('titulo', e.target.value)}/></div>
            <div><label className="label" htmlFor="n-ti">Tipo</label><select id="n-ti" className="field" value=${nota.tipo} onChange=${(e) => cambiar('tipo', e.target.value)}>${Object.entries(TIPOS_NOTA).map(([k, v]) => html`<option key=${k} value=${k}>${v}</option>`)}</select></div>
            <div><label className="label" htmlFor="n-m">Materia</label><select id="n-m" className="field" value=${nota.materia} onChange=${(e) => { cambiar('materia', e.target.value); cambiar('tema', ''); }}>${MATERIAS.map((m) => html`<option key=${m.id} value=${m.id}>${m.nombre}</option>`)}</select></div>
            <div><label className="label" htmlFor="n-te">Tema</label><select id="n-te" className="field" value=${nota.tema} onChange=${(e) => cambiar('tema', e.target.value)}><option value="">Sin tema</option>${(MAT[nota.materia]?.temas || []).map((t) => html`<option key=${t.id} value=${t.id}>${t.nombre}</option>`)}</select></div>
          </div>
          ${nota.tipo === 'bibliografia' ? html`<div className="grid gap-3 sm:grid-cols-2 rounded-md bg-raised p-3">
              ${[['autor', 'Autor o entidad', 200], ['anio', 'Año', 10], ['titulo', 'Título de la obra', 300], ['editorial', 'Editorial o fuente', 200], ['url', 'URL (opcional)', 500]].map(([k, l, max]) => html`<div key=${k} className=${k === 'titulo' ? 'sm:col-span-2' : ''}><label className="label" htmlFor=${'f-' + k}>${l}</label>
                <input id=${'f-' + k} className="field" maxLength=${max} value=${nota.fuente[k]} onChange=${(e) => cambiar('fuente', { ...nota.fuente, [k]: e.target.value })}/></div>`)}
              <p className="sm:col-span-2 text-[14px] text-fog">APA: <span className="text-bone">${apa(nota.fuente)}</span></p>
              <button className="btn-ghost w-fit -ml-3" onClick=${() => navigator.clipboard.writeText(apa(nota.fuente)).then(() => avisar('Referencia copiada'), () => avisar('No se pudo copiar', 'error'))}>Copiar referencia APA</button>
            </div>` : null}
          <div><label className="label" htmlFor="n-c">Contenido</label>
            <textarea id="n-c" className="field min-h-[280px] py-2 leading-relaxed font-sans" maxLength="20000" value=${nota.contenido} onChange=${(e) => cambiar('contenido', e.target.value)}
              placeholder="Escribe tus apuntes. Fórmulas entre $...$ o en un párrafo con $$...$$. Listas con guion. Títulos con #."></textarea>
            <p className="mt-1 text-[13px] text-fog">${nota.contenido.length.toLocaleString('es-CO')} / 20.000 caracteres · se guarda solo</p></div>
          <div><label className="label" htmlFor="n-e">Etiquetas (separadas por coma)</label>
            <input id="n-e" className="field" value=${nota.etiquetas.join(', ')} onChange=${(e) => cambiar('etiquetas', e.target.value.split(',').map((x) => x.trim().slice(0, 40)).filter(Boolean).slice(0, 20))}/></div>
        </div>`}
    </section>` : html`<section className="plaque p-8 text-center"><p className="font-lore italic text-[22px] text-bone">Elige un apunte o crea uno nuevo.</p>
      <p className="text-fog mt-2">Escribe fórmulas como $\\varepsilon = \\frac{dQ}{dP}\\cdot\\frac{P}{Q}$ y se mostrarán con KaTeX en la vista previa.</p></section>`}
  </div>`;
}

const PLANT = Object.fromEntries(PLANTILLAS.map((p) => [p.id, p]));
function Investigaciones({ st, setSt }) {
  const [sel, setSel] = useState(null); const [borrar, setBorrar] = useState(false);
  const inv = st.investigaciones.find((x) => x.id === sel);
  const crear = (p) => { const n = { id: nuevoId(), plantilla: p.id, titulo: p.nombre, materia: p.materia, secciones: {}, creada: Date.now(), editada: Date.now() }; setSt((s) => ({ ...s, investigaciones: [n, ...s.investigaciones].slice(0, 200) })); setSel(n.id); };
  if (!inv) return html`<div className="grid gap-8">
    <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">${PLANTILLAS.map((p) => html`<article key=${p.id} className="plaque p-5 flex flex-col gap-3">
      <h2 className="font-display text-[20px] text-bone">${p.nombre}</h2><p className="text-fog text-[15px]">${p.descripcion}</p>
      <ul className="text-[14px] grid gap-1">${p.indicadores.map((i) => html`<li key=${i.nombre}><span className="text-bone">${i.nombre}</span> <span className="text-fog">· ${i.fuente}</span></li>`)}</ul>
      <button className="btn-line mt-auto w-fit" onClick=${() => crear(p)}>Empezar investigación</button></article>`)}</div>
    ${st.investigaciones.length ? html`<section><h2 className="font-display text-[22px] text-bone">Tus investigaciones</h2>
      <ul className="mt-3 grid gap-3 md:grid-cols-2">${st.investigaciones.map((x) => { const p = PLANT[x.plantilla]; const av = p ? avanceInvestigacion(x.secciones, p) : 0; return html`<li key=${x.id}><button className="w-full text-left plaque p-4 hover:border-goldd" onClick=${() => setSel(x.id)}>
        <span className="block text-[13px] text-fog">${p ? p.nombre : 'Plantilla'} · editada ${new Date(x.editada).toLocaleDateString('es-CO')}</span><span className="block text-[17px] text-bone">${x.titulo}</span>
        <span className="mt-2 block"><${Barra} valor=${av}/></span><span className="block text-[13px] text-fog mt-1">${av}% de secciones con contenido</span></button></li>`; })}</ul></section>`
      : html`<p className="text-fog">Aún no tienes investigaciones. Elige una plantilla para empezar con la guía de cada sección.</p>`}
  </div>`;
  const p = PLANT[inv.plantilla];
  const set = (k, v) => setSt((s) => ({ ...s, investigaciones: s.investigaciones.map((x) => (x.id === sel ? { ...x, [k]: v, editada: Date.now() } : x)) }));
  const setSec = (k, v) => set('secciones', { ...inv.secciones, [k]: v.slice(0, 20000) });
  const av = avanceInvestigacion(inv.secciones, p);
  const resumen = resumenInvestigacion(inv.secciones, p);
  const fichas = st.notas.filter((n) => n.tipo === 'bibliografia');
  const markdown = () => [`# ${inv.titulo}`, ...p.secciones.map((s) => `## ${s.titulo}\n\n${(inv.secciones[s.key] || '').trim() || '_Pendiente_'}`), '', '_Hecho con Sefirah · Academia de Economía — FRPROGRAMITY · by FR_'].join('\n\n');
  return html`<div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_minmax(0,340px)] items-start">
    <section className="grid gap-4">
      <div className="flex flex-wrap items-center gap-2">
        <button className="btn-ghost -ml-3" onClick=${() => setSel(null)}>← Todas las investigaciones</button>
        <span className="chip">${p.nombre}</span>
      </div>
      <div><label className="label" htmlFor="i-t">Título de la investigación</label><input id="i-t" className="field text-[18px]" maxLength="200" value=${inv.titulo} onChange=${(e) => set('titulo', e.target.value)}/></div>
      ${p.secciones.map((s, i) => html`<div key=${s.key} className="plaque p-4 sm:p-5">
        <label htmlFor=${'s-' + s.key} className="font-display text-[18px] text-bone">${i + 1}. ${s.titulo}</label>
        <p className="text-[14px] text-fog mt-1">${s.guia}</p>
        ${s.key === 'pregunta' ? html`<div className="mt-2 flex flex-wrap gap-2">${p.preguntas.map((x) => html`<button key=${x} className="chip hover:text-bone text-left" onClick=${() => setSec('pregunta', x)}>Usar: ${x}</button>`)}</div>` : null}
        ${s.key === 'datos' ? html`<ul className="mt-2 text-[14px] grid gap-1">${p.indicadores.map((x) => html`<li key=${x.nombre}><span className="text-bone">${x.nombre}</span> <span className="text-fog">— ${x.fuente}</span></li>`)}</ul>` : null}
        <textarea id=${'s-' + s.key} className="field mt-3 min-h-[110px] py-2 leading-relaxed" value=${inv.secciones[s.key] || ''} onChange=${(e) => setSec(s.key, e.target.value)}></textarea>
        ${s.key === 'bibliografia' && fichas.length ? html`<button className="btn-ghost -ml-3 mt-1" onClick=${() => setSec('bibliografia', [(inv.secciones.bibliografia || '').trim(), ...fichas.map((n) => apa(n.fuente))].filter(Boolean).join('\n'))}>Insertar mis ${fichas.length} fichas bibliográficas</button>` : null}
      </div>`)}
    </section>
    <aside className="grid gap-4 lg:sticky lg:top-4">
      <div className="plaque p-5"><p className="text-[15px]">Avance</p><div className="mt-2"><${Barra} valor=${av}/></div><p className="text-[13px] text-fog mt-1">${av}% · una sección cuenta con 40 caracteres o más</p>
        <p className="text-[13px] text-fog">${Object.values(inv.secciones).join(' ').split(/\s+/).filter(Boolean).length.toLocaleString('es-CO')} palabras escritas</p></div>
      <div className="plaque p-5"><h2 className="font-display text-[19px] text-bone">Resumen para estudiar</h2>
        ${resumen.length ? html`<ul className="mt-3 grid gap-2 text-[15px]">${resumen.map((r) => html`<li key=${r.titulo}><span className="text-goldb">${r.titulo}:</span> ${r.idea}</li>`)}</ul>` : html`<p className="text-fog mt-2 text-[15px]">Se arma solo con la primera idea de cada sección que escribas.</p>`}</div>
      <${Klein} texto="Una buena investigación empieza con una pregunta tan precisa que los datos puedan contestarla. ¿La tuya dice qué, dónde y cuándo?"/>
      <div className="flex flex-wrap gap-2">
        <button className="btn-line" onClick=${() => navigator.clipboard.writeText(markdown()).then(() => avisar('Investigación copiada en Markdown'), () => avisar('No se pudo copiar', 'error'))}>Copiar en Markdown</button>
        ${borrar ? html`<button className="btn bg-crimson text-bone" onClick=${() => { setSt((s) => ({ ...s, investigaciones: s.investigaciones.filter((x) => x.id !== sel) })); setSel(null); setBorrar(false); avisar('Investigación eliminada'); }}>Sí, eliminar</button>`
          : html`<button className="btn-ghost text-[#E07A86]" onClick=${() => setBorrar(true)}>Eliminar</button>`}
      </div>
    </aside>
  </div>`;
}

/* ── Respaldo y ajustes ── */
function Respaldo({ st, setSt, guardado }) {
  const [texto, setTexto] = useState(''); const [res, setRes] = useState(null); const [confirmar, setConfirmar] = useState(false);
  const exportado = useMemo(() => crearRespaldo(st, Date.now()), [st]);
  const validar = (t) => { setRes(importarRespaldo(t)); setConfirmar(false); };
  const archivo = (e) => { const f = e.target.files && e.target.files[0]; e.target.value = ''; if (!f) return; if (f.size > 25000000) { setRes({ ok: false, errores: ['El archivo supera 25 MB.'], avisos: [] }); return; } f.text().then((t) => { setTexto(t.slice(0, 200) + (t.length > 200 ? '…' : '')); validar(t); }); };
  const resumen = (e) => [['Secuencia', e.seq], ['Respuestas', e.attempts.length], ['Cartas y preguntas en repaso', Object.keys(e.srs).length], ['Notas', e.notas.length], ['Investigaciones', e.investigaciones.length], ['Lecciones entendidas', Object.keys(e.leidas).length], ['Pizarras', e.pizarras.length], ['Semestre', e.perfil.semestre], ['Firma', e.firma ? 'Sí' : 'No']];
  return html`<main id="contenido" className="mx-auto max-w-[1000px] px-4 sm:px-6 pt-10 grid gap-6">
    <div><h1 className="font-display text-[34px] text-gold leading-tight">Respaldo y ajustes</h1>
      <p className="text-fog mt-1">Tu progreso se guarda solo en este navegador (localStorage y una copia en IndexedDB). Copia un respaldo de vez en cuando para no perderlo si cambias de equipo.</p>
      <p className="text-[14px] mt-2">${guardado.error ? html`<span className="text-[#E07A86]">${guardado.error}</span>` : html`<span className="text-omen">Guardado automático activo${guardado.hora ? ` · último guardado ${guardado.hora}` : ''}${guardado.idb ? ' · copia en IndexedDB' : ''}</span>`}</p></div>
    <section className="plaque p-5 sm:p-6 grid gap-3">
      <h2 className="font-display text-[21px] text-bone">Exportar</h2>
      <p className="text-fog text-[15px]">Copia este JSON y guárdalo en un archivo .json (por ejemplo en tu correo o en la nube).</p>
      <textarea readOnly className="field font-mono text-[13px] min-h-[140px] py-2" aria-label="Respaldo en JSON" value=${exportado}></textarea>
      <button className="btn-gold w-fit" onClick=${() => navigator.clipboard.writeText(exportado).then(() => avisar('Respaldo copiado'), () => avisar('Tu navegador no permitió copiar. Selecciona el texto y cópialo a mano.', 'error'))}>Copiar respaldo</button>
    </section>
    <section className="plaque p-5 sm:p-6 grid gap-3">
      <h2 className="font-display text-[21px] text-bone">Importar</h2>
      <p className="text-fog text-[15px]">Elige un archivo .json o pega el texto. Se valida antes de restaurar: se descartan campos desconocidos o dañados.</p>
      <label className="btn-line w-fit cursor-pointer">Elegir archivo .json<input type="file" accept=".json,application/json" className="sr-only" onChange=${archivo}/></label>
      <textarea className="field font-mono text-[13px] min-h-[110px] py-2" aria-label="Pegar respaldo" placeholder='{"formato": "sefirah-respaldo", …}' value=${texto} onChange=${(e) => setTexto(e.target.value)}></textarea>
      <button className="btn-ghost w-fit -ml-3" disabled=${!texto.trim()} onClick=${() => validar(texto)}>Validar texto pegado</button>
      ${res ? html`<div className=${'rounded-md border p-4 ' + (res.ok ? 'border-omen/60 bg-omen/5' : 'border-crimson/60 bg-crimson/5')} role="status">
        ${res.ok ? html`<div><p className="text-omen">Respaldo válido.</p><dl className="mt-2 grid grid-cols-2 sm:grid-cols-4 gap-2 text-[14px]">${resumen(res.estado).map(([k, v]) => html`<div key=${k}><dt className="text-fog">${k}</dt><dd className="m-0 text-bone">${v}</dd></div>`)}</dl></div>`
          : html`<div><p className="text-[#E07A86]">No se puede restaurar:</p><ul className="list-disc pl-5 text-[14px]">${res.errores.map((x) => html`<li key=${x}>${x}</li>`)}</ul></div>`}
        ${res.avisos.length ? html`<ul className="mt-2 list-disc pl-5 text-[14px] text-goldb">${res.avisos.map((x) => html`<li key=${x}>${x}</li>`)}</ul>` : null}
        ${res.ok ? (confirmar
          ? html`<div className="mt-3 flex flex-wrap gap-2"><button className="btn bg-crimson text-bone" onClick=${() => { setSt({ ...nuevo(), ...res.estado }); setRes(null); setTexto(''); setConfirmar(false); avisar('Respaldo restaurado'); }}>Sí, reemplazar mi progreso actual</button><button className="btn-ghost" onClick=${() => setConfirmar(false)}>Cancelar</button></div>`
          : html`<button className="btn-gold mt-3" onClick=${() => setConfirmar(true)}>Restaurar este respaldo</button>`) : null}
      </div>` : null}
    </section>
    <section className="plaque p-5 sm:p-6 grid gap-4">
      <h2 className="font-display text-[21px] text-bone">Ajustes</h2>
      <${Deslizador} id="aj-min" label="Minutos por pregunta en simulacros" valor=${st.ajustes.minPorPregunta} min=${2} max=${15} step=${1} set=${(v) => setSt((s) => ({ ...s, ajustes: { ...s.ajustes, minPorPregunta: v } }))} fmt=${(v) => v + ' min'}/>
      <label className="flex items-center gap-3 text-[15px] cursor-pointer min-h-[44px] w-fit"><input type="checkbox" className="w-5 h-5 accent-[#C9A45C]" checked=${st.ajustes.movimiento} onChange=${(e) => setSt((s) => ({ ...s, ajustes: { ...s.ajustes, movimiento: e.target.checked } }))}/>Animaciones (niebla, sello de ascenso)</label>
    </section>
  </main>`;
}
