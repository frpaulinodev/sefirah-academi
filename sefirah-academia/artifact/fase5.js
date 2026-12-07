/* ── Fase 5: Aprender (ruta, lecciones, glosario), Pizarra, logros, meta diaria y concentración ── */
const LECCION = Object.fromEntries(LECCIONES.map((l) => [l.id, l]));
let abrirLeccion = () => {};
const dominioLeccion = (st) => Object.fromEntries(LECCIONES.map((l) => [l.id, st.mastery[masteryKey(l.materia, l.tema)] || 0]));

/* ── Aprender ── */
function Aprender({ st, setSt, iniciar, sel, setSel, irAGrafica }) {
  const [pestana, setPestana] = useState('ruta');
  if (sel && LECCION[sel]) return html`<${VistaLeccion} st=${st} setSt=${setSt} l=${LECCION[sel]} setSel=${setSel} iniciar=${iniciar} irAGrafica=${irAGrafica}/>`;
  return html`<main id="contenido" className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Aprender</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Primero entiende, luego practica. Cada tema tiene su lección corta con un ejemplo resuelto.</p>
    <div className="mt-6 flex flex-wrap gap-1 border-b border-line" role="tablist">
      ${[['ruta', 'Ruta de aprendizaje'], ['glosario', `Glosario (${GLOSARIO.length})`]].map(([id, t]) => html`<button key=${id} role="tab" aria-selected=${pestana === id} onClick=${() => setPestana(id)}
        className=${'btn rounded-b-none border-b-2 ' + (pestana === id ? 'border-gold text-gold' : 'border-transparent text-fog hover:text-bone')}>${t}</button>`)}
    </div>
    <div className="mt-6">${pestana === 'ruta' ? html`<${Ruta} st=${st} setSel=${setSel}/>` : html`<${Glosario} setSel=${setSel}/>`}</div>
  </main>`;
}

function Ruta({ st, setSel }) {
  const [q, setQ] = useState(''); const [area, setArea] = useState('');
  const rec = recomendarLeccion(st.leidas, dominioLeccion(st));
  const total = LECCIONES.length; const hechas = LECCIONES.filter((l) => st.leidas[l.id]).length;
  const b = q.trim().toLowerCase();
  return html`<div className="grid gap-6">
    <div className="grid gap-4 lg:grid-cols-[minmax(0,1.3fr)_minmax(0,1fr)]">
      <div className="plaque p-5 sm:p-6">
        <p className="text-[14px] text-fog">${st.leidas[rec.id] ? 'Para reforzar: tu tema con menos dominio' : 'Siguiente lección recomendada'}</p>
        <h2 className="font-display text-[24px] text-bone mt-1">${rec.titulo}</h2>
        <p className="text-fog text-[15px] mt-1">${MAT[rec.materia].nombre} · ${rec.minutos} min</p>
        <p className="mt-3 text-[16px]"><${MT} s=${rec.idea}/></p>
        <button className="btn-gold mt-4" onClick=${() => setSel(rec.id)}>Abrir lección</button>
      </div>
      <div className="plaque p-5 sm:p-6"><p className="text-[15px]">Lecciones entendidas</p>
        <p className="font-display text-[40px] text-gold leading-none mt-2">${hechas}<span className="text-[18px] text-fog"> / ${total}</span></p>
        <div className="mt-3"><${Barra} valor=${(100 * hechas) / total}/></div>
        <p className="text-[13px] text-fog mt-2">Marca cada lección como entendida al terminarla. Tu ruta recomienda la siguiente.</p></div>
    </div>
    <div className="flex flex-wrap gap-3">
      <input className="field !w-auto flex-1 min-w-[220px]" type="search" placeholder="Buscar lección" aria-label="Buscar lección" value=${q} onChange=${(e) => setQ(e.target.value)}/>
      <select className="field !w-auto" aria-label="Filtrar por área" value=${area} onChange=${(e) => setArea(e.target.value)}><option value="">Todas las áreas</option>${AREAS.map((a) => html`<option key=${a.id} value=${a.id}>${a.nombre}</option>`)}</select>
    </div>
    ${MATERIAS.filter((m) => !area || m.area === area).map((m) => {
      const ls = LECCIONES.filter((l) => l.materia === m.id && (!b || (l.titulo + ' ' + l.idea).toLowerCase().includes(b)));
      if (!ls.length) return null;
      const ok = LECCIONES.filter((l) => l.materia === m.id && st.leidas[l.id]).length; const n = LECCIONES.filter((l) => l.materia === m.id).length;
      return html`<section key=${m.id} className="plaque p-5">
        <div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-[20px] text-bone">${m.nombre}</h2><span className="text-[14px] text-fog">${ok} de ${n} entendidas</span></div>
        <div className="mt-2"><${Barra} valor=${(100 * ok) / n}/></div>
        <ol className="mt-4 grid gap-2">${ls.map((l) => { const dom = Math.round(st.mastery[masteryKey(l.materia, l.tema)] || 0); const leida = !!st.leidas[l.id]; const tema = m.temas.find((t) => t.id === l.tema); return html`<li key=${l.id}>
          <button onClick=${() => setSel(l.id)} className="w-full text-left rounded-md border border-line bg-raised px-4 py-3 hover:border-goldd grid gap-1 sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <span><span className="block text-[16px] text-bone">${l.titulo}</span><span className="block text-[13px] text-fog">${l.minutos} min · corte ${tema ? tema.corte : '—'}${l.grafica ? ' · con gráfica' : ''}${l.lab ? ' · con laboratorio' : ''}</span></span>
            <span className="flex flex-wrap gap-2 items-center">
              <span className=${'chip ' + (leida ? '!border-omen/70 !text-omen' : '')}>${leida ? 'Entendida' : 'Pendiente'}</span>
              <span className="chip">Dominio ${dom}%</span></span>
          </button></li>`; })}</ol>
      </section>`;
    })}
  </div>`;
}

function Glosario({ setSel }) {
  const [q, setQ] = useState('');
  const b = q.trim().toLowerCase();
  const lista = GLOSARIO.filter((g) => !b || (g.termino + ' ' + g.definicion).toLowerCase().includes(b)).sort((a, c) => a.termino.localeCompare(c.termino, 'es'));
  return html`<div className="grid gap-4">
    <input className="field max-w-[420px]" type="search" placeholder="Buscar término" aria-label="Buscar término" value=${q} onChange=${(e) => setQ(e.target.value)}/>
    <dl className="grid gap-3 md:grid-cols-2 m-0">${lista.map((g) => html`<div key=${g.termino} className="plaque p-4">
      <dt className="font-display text-[18px] text-goldb">${g.termino}</dt><dd className="m-0 mt-1 text-[15px]"><${MT} s=${g.definicion}/></dd>
      <button className="btn-ghost !min-h-[36px] -ml-3 mt-1 text-[14px]" onClick=${() => setSel(g.leccion)}>Ver lección: ${LECCION[g.leccion].titulo}</button></div>`)}</dl>
    ${lista.length === 0 ? html`<p className="text-fog">No hay términos con esa búsqueda.</p>` : null}
  </div>`;
}

function VistaLeccion({ st, setSt, l, setSel, iniciar, irAGrafica }) {
  const [pasos, setPasos] = useState(0);
  useEffect(() => { setPasos(0); window.scrollTo(0, 0); }, [l.id]);
  const i = LECCIONES.indexOf(l); const prev = LECCIONES[i - 1]; const sig = LECCIONES[i + 1];
  const leida = !!st.leidas[l.id];
  const pool = BANCO.filter((q) => q.materia === l.materia && (q.tema === l.tema || (q.integra || []).includes(l.tema)));
  const marcar = () => { setSt((s) => { const leidas = { ...s.leidas }; if (leidas[l.id]) delete leidas[l.id]; else leidas[l.id] = Date.now(); return { ...s, leidas }; }); if (!leida) avisar('Lección marcada como entendida'); };
  return html`<main id="contenido" className="mx-auto max-w-[820px] px-4 sm:px-6 pt-8">
    <button className="btn-ghost -ml-3" onClick=${() => setSel(null)}>← Ruta de aprendizaje</button>
    <div className="flex flex-wrap gap-2 mt-2"><span className="chip">${MAT[l.materia].nombre}</span><span className="chip">${l.minutos} min de lectura</span>${leida ? html`<span className="chip !border-omen/70 !text-omen">Entendida</span>` : null}</div>
    <h1 className="font-display text-[34px] sm:text-[40px] text-gold leading-tight mt-3">${l.titulo}</h1>
    <p className="font-lore italic text-[23px] leading-snug text-bone mt-3"><${MT} s=${l.idea}/></p>
    <section className="mt-8"><h2 className="font-display text-[21px] text-bone">Ideas clave</h2>
      <ul className="mt-3 grid gap-2.5 list-disc pl-6 text-[17px] leading-relaxed">${l.claves.map((c, k) => html`<li key=${k}><${MT} s=${c}/></li>`)}</ul></section>
    ${l.formula ? html`<section className="mt-8 plaque p-5"><h2 className="text-[14px] text-fog">Fórmula para recordar</h2><div className="mt-1 text-[19px]"><${TexBlock} t=${l.formula}/></div></section>` : null}
    <section className="mt-8 plaque p-5 sm:p-6"><h2 className="font-display text-[21px] text-bone">Ejemplo resuelto</h2>
      <p className="mt-2 text-[17px]"><${MT} s=${l.ejemplo.enunciado}/></p>
      <${Klein} titulo="Antes de mirar, el profesor Klein pregunta" texto=${pistaKlein(l.materia, l.tema, 0)}/>
      <ol className="mt-4 grid gap-2 list-decimal pl-6 text-[16px]">${l.ejemplo.pasos.slice(0, pasos).map((p, k) => html`<li key=${k} className="klein"><${MT} s=${p}/></li>`)}</ol>
      <div className="mt-3 flex flex-wrap gap-2">${pasos < l.ejemplo.pasos.length
        ? html`<${React.Fragment}><button className="btn-line" onClick=${() => setPasos(pasos + 1)}>Mostrar paso ${pasos + 1} de ${l.ejemplo.pasos.length}</button><button className="btn-ghost" onClick=${() => setPasos(l.ejemplo.pasos.length)}>Mostrar todo</button><//>`
        : html`<button className="btn-ghost -ml-3" onClick=${() => setPasos(0)}>Ocultar los pasos e intentarlo solo</button>`}</div>
    </section>
    <section className="mt-6 rounded-md border border-crimson/50 bg-crimson/5 p-5"><h2 className="font-display text-[18px] text-[#E07A86]">Error común</h2><p className="mt-1 text-[16px]"><${MT} s=${l.error}/></p></section>
    <section className="mt-8"><h2 className="font-display text-[21px] text-bone">Ahora tú</h2>
      <div className="mt-3 flex flex-wrap gap-2">
        <button className="btn-gold" disabled=${!pool.length} onClick=${() => iniciar({ modo: 'practica', titulo: `Práctica · ${l.titulo}`, preguntas: barajar(pool).slice(0, 5) })}>Practicar este tema (${Math.min(5, pool.length)})</button>
        ${l.grafica ? html`<button className="btn-line" onClick=${() => irAGrafica(l.grafica)}>Mover la gráfica</button>` : null}
        ${l.lab ? html`<a className="btn-line" href="#laboratorio">Ir al laboratorio</a>` : null}
        <a className="btn-ghost" href="#pizarra">Dibujarlo en la pizarra</a>
      </div></section>
    <div className="mt-8 flex flex-wrap items-center justify-between gap-3 border-t border-line pt-5">
      <button className=${leida ? 'btn-ghost' : 'btn-gold'} onClick=${marcar}>${leida ? 'Quitar marca de entendida' : 'Marcar como entendida'}</button>
      <div className="flex gap-2">${prev ? html`<button className="btn-ghost" onClick=${() => setSel(prev.id)}>← ${prev.titulo}</button>` : null}${sig ? html`<button className="btn-line" onClick=${() => setSel(sig.id)}>${sig.titulo} →</button>` : null}</div>
    </div>
  </main>`;
}

/* ── Pizarra ── */
const PZ_W = 1600, PZ_H = 1000;
const PZ_CAPA = { position: 'absolute', left: 0, top: 0, width: '100%', height: '100%', display: 'block' };
const PZ_COLORES = [['#EDE6D6', 'Tiza'], ['#E0C27A', 'Dorado'], ['#E07A86', 'Carmesí'], ['#6C8EBF', 'Azul'], ['#7CC3A6', 'Verde'], ['#A487D4', 'Púrpura'], ['#0E0F13', 'Tinta']];
const PZ_GROSOR = [[3, 'Fino'], [6, 'Medio'], [12, 'Grueso']];
const PZ_HERR = [['lapiz', 'Lápiz', 'P'], ['resaltador', 'Resaltador', 'R'], ['borrador', 'Borrador', 'E'], ['linea', 'Línea', 'L'], ['flecha', 'Flecha', 'F'], ['rect', 'Rectángulo', 'C'], ['elipse', 'Elipse', 'O'], ['texto', 'Texto', 'T']];
const PZ_FONDOS = [['pizarra', 'Pizarra'], ['cuadricula', 'Cuadrícula'], ['ejes', 'Ejes P–Q'], ['cartesiano', 'Plano cartesiano'], ['papel', 'Papel']];

function pintarFondo(ctx, fondo, base) {
  ctx.clearRect(0, 0, PZ_W, PZ_H);
  ctx.fillStyle = fondo === 'papel' ? '#F3EAD3' : '#141A26'; ctx.fillRect(0, 0, PZ_W, PZ_H);
  if (fondo === 'imagen' && base) { ctx.drawImage(base, 0, 0, PZ_W, PZ_H); return; }
  const linea = fondo === 'papel' ? 'rgba(43,33,24,.12)' : 'rgba(138,147,166,.14)';
  if (fondo === 'cuadricula' || fondo === 'papel' || fondo === 'cartesiano') {
    ctx.strokeStyle = linea; ctx.lineWidth = 1;
    for (let x = 0; x <= PZ_W; x += 50) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, PZ_H); ctx.stroke(); }
    for (let y = 0; y <= PZ_H; y += 50) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(PZ_W, y); ctx.stroke(); }
  }
  ctx.strokeStyle = '#8A93A6'; ctx.fillStyle = '#8A93A6'; ctx.lineWidth = 3; ctx.font = '34px Inter, sans-serif';
  const flecha = (x1, y1, x2, y2) => { ctx.beginPath(); ctx.moveTo(x1, y1); ctx.lineTo(x2, y2); ctx.stroke(); const a = Math.atan2(y2 - y1, x2 - x1); ctx.beginPath(); ctx.moveTo(x2, y2); ctx.lineTo(x2 - 22 * Math.cos(a - 0.4), y2 - 22 * Math.sin(a - 0.4)); ctx.lineTo(x2 - 22 * Math.cos(a + 0.4), y2 - 22 * Math.sin(a + 0.4)); ctx.closePath(); ctx.fill(); };
  if (fondo === 'ejes') { flecha(150, 900, 150, 80); flecha(150, 900, 1520, 900); ctx.fillText('P', 110, 100); ctx.fillText('Q', 1500, 950); ctx.fillText('0', 112, 940); }
  if (fondo === 'cartesiano') { flecha(800, 960, 800, 40); flecha(40, 500, 1560, 500); ctx.fillText('y', 820, 70); ctx.fillText('x', 1530, 480); }
}
function pintarElem(ctx, e) {
  ctx.save();
  ctx.globalCompositeOperation = e.tipo === 'borrador' ? 'destination-out' : 'source-over';
  ctx.globalAlpha = e.tipo === 'resaltador' ? 0.35 : 1;
  ctx.strokeStyle = e.color; ctx.fillStyle = e.color; ctx.lineWidth = e.tipo === 'resaltador' ? e.ancho * 3 : e.tipo === 'borrador' ? e.ancho * 4 : e.ancho;
  ctx.lineCap = 'round'; ctx.lineJoin = 'round';
  const [a, b] = [e.a || [0, 0], e.b || [0, 0]];
  if (e.tipo === 'lapiz' || e.tipo === 'resaltador' || e.tipo === 'borrador') {
    const p = e.puntos; ctx.beginPath(); ctx.moveTo(p[0][0], p[0][1]);
    if (p.length === 1) ctx.lineTo(p[0][0] + 0.1, p[0][1]);
    for (let k = 1; k < p.length - 1; k++) { const mx = (p[k][0] + p[k + 1][0]) / 2, my = (p[k][1] + p[k + 1][1]) / 2; ctx.quadraticCurveTo(p[k][0], p[k][1], mx, my); }
    if (p.length > 1) ctx.lineTo(p[p.length - 1][0], p[p.length - 1][1]);
    ctx.stroke();
  } else if (e.tipo === 'linea' || e.tipo === 'flecha') {
    ctx.beginPath(); ctx.moveTo(a[0], a[1]); ctx.lineTo(b[0], b[1]); ctx.stroke();
    if (e.tipo === 'flecha') { const ang = Math.atan2(b[1] - a[1], b[0] - a[0]); const t = 14 + e.ancho * 2.5; ctx.beginPath(); ctx.moveTo(b[0], b[1]); ctx.lineTo(b[0] - t * Math.cos(ang - 0.45), b[1] - t * Math.sin(ang - 0.45)); ctx.lineTo(b[0] - t * Math.cos(ang + 0.45), b[1] - t * Math.sin(ang + 0.45)); ctx.closePath(); ctx.fill(); }
  } else if (e.tipo === 'rect') { ctx.strokeRect(Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])); }
  else if (e.tipo === 'elipse') { ctx.beginPath(); ctx.ellipse((a[0] + b[0]) / 2, (a[1] + b[1]) / 2, Math.abs(b[0] - a[0]) / 2 + 0.1, Math.abs(b[1] - a[1]) / 2 + 0.1, 0, 0, Math.PI * 2); ctx.stroke(); }
  else if (e.tipo === 'texto') { ctx.font = `${e.tam}px Inter, sans-serif`; ctx.textBaseline = 'top'; String(e.texto).split('\n').forEach((ln, k) => ctx.fillText(ln, a[0], a[1] + k * e.tam * 1.25)); }
  ctx.restore();
}

function Pizarra({ st, setSt, compacta = false, activa = true }) {
  const refF = useRef(null); const refT = useRef(null); const actual = useRef(null); const raf = useRef(0);
  const [elems, setElems] = useState([]); const [rehacer, setRehacer] = useState([]);
  const [herr, setHerr] = useState('lapiz'); const [color, setColor] = useState('#EDE6D6'); const [grosor, setGrosor] = useState(6);
  const [fondo, setFondo] = useState('pizarra'); const [base, setBase] = useState(null); const [texto, setTexto] = useState(''); const [titulo, setTitulo] = useState('');
  const [limpiar, setLimpiar] = useState(false); const [borrarId, setBorrarId] = useState(null);
  const repintar = () => { const c = refT.current; if (!c) return; const ctx = c.getContext('2d'); ctx.clearRect(0, 0, PZ_W, PZ_H); elems.forEach((e) => pintarElem(ctx, e)); if (actual.current) pintarElem(ctx, actual.current); };
  useEffect(() => { pintarFondo(refF.current.getContext('2d'), fondo, base); }, [fondo, base]);
  useEffect(repintar, [elems]);
  const pos = (ev) => { const r = refT.current.getBoundingClientRect(); return [((ev.clientX - r.left) / r.width) * PZ_W, ((ev.clientY - r.top) / r.height) * PZ_H]; };
  const agregar = (e) => { setElems((x) => [...x, e]); setRehacer([]); };
  const abajo = (ev) => {
    ev.preventDefault(); const p = pos(ev);
    if (herr === 'texto') { if (texto.trim()) agregar({ tipo: 'texto', color, tam: 20 + grosor * 4, a: p, texto: texto.slice(0, 300) }); else avisar('Escribe el texto en la barra y luego toca donde quieras ponerlo.'); return; }
    refT.current.setPointerCapture(ev.pointerId);
    actual.current = ['lapiz', 'resaltador', 'borrador'].includes(herr) ? { tipo: herr, color, ancho: grosor, puntos: [p] } : { tipo: herr, color, ancho: grosor, a: p, b: p };
    repintar();
  };
  const mover = (ev) => {
    if (!actual.current) return;
    const lista = ev.getCoalescedEvents ? ev.getCoalescedEvents() : [ev];
    if (actual.current.puntos) lista.forEach((x) => actual.current.puntos.push(pos(x))); else actual.current.b = pos(ev);
    if (!raf.current) raf.current = requestAnimationFrame(() => { raf.current = 0; repintar(); });
  };
  const arriba = () => { if (!actual.current) return; const e = actual.current; actual.current = null; agregar(e); };
  const deshacer = () => setElems((x) => { if (!x.length) return x; setRehacer((r) => [...r, x[x.length - 1]]); return x.slice(0, -1); });
  const rehacerUno = () => setRehacer((r) => { if (!r.length) return r; setElems((x) => [...x, r[r.length - 1]]); return r.slice(0, -1); });
  useEffect(() => {
    if (!activa) return undefined;
    const f = (ev) => {
      const t = ev.target.tagName; if (t === 'INPUT' || t === 'TEXTAREA' || t === 'SELECT') return;
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'z') { ev.preventDefault(); if (ev.shiftKey) rehacerUno(); else deshacer(); return; }
      if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === 'y') { ev.preventDefault(); rehacerUno(); return; }
      if (ev.ctrlKey || ev.metaKey || ev.altKey) return;
      const h = PZ_HERR.find((x) => x[2].toLowerCase() === ev.key.toLowerCase()); if (h) setHerr(h[0]);
    };
    window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f);
  }, [activa]);
  const imagen = () => { const c = document.createElement('canvas'); c.width = PZ_W; c.height = PZ_H; const ctx = c.getContext('2d'); ctx.drawImage(refF.current, 0, 0); ctx.drawImage(refT.current, 0, 0); return c.toDataURL('image/png'); };
  const guardar = () => {
    const img = imagen();
    if (img.length > 1500000) { avisar('La pizarra es demasiado pesada para guardarla (más de 1,5 MB). Limpia algunos trazos.', 'error'); return; }
    if (st.pizarras.length >= 12) { avisar('Tienes 12 pizarras guardadas, el máximo. Elimina alguna para guardar otra.', 'error'); return; }
    setSt((s) => ({ ...s, pizarras: [{ id: nuevoId(), titulo: (titulo.trim() || 'Pizarra del ' + new Date().toLocaleDateString('es-CO')).slice(0, 120), img, creada: Date.now() }, ...s.pizarras].slice(0, 12) }));
    avisar('Pizarra guardada en tu galería');
  };
  const continuar = (pz) => { const im = new Image(); im.onload = () => { setBase(im); setFondo('imagen'); setElems([]); setRehacer([]); setTitulo(pz.titulo); window.scrollTo(0, 0); }; im.src = pz.img; };
  const nueva = () => { setElems([]); setRehacer([]); setBase(null); setFondo('pizarra'); setTitulo(''); setLimpiar(false); };
  const usoKB = Math.round(st.pizarras.reduce((a, p) => a + p.img.length, 0) / 1024);
  const cursor = herr === 'texto' ? 'text' : herr === 'borrador' ? 'cell' : 'crosshair';
  return html`<div className="grid gap-4">
    <div className="plaque p-3 flex flex-wrap items-center gap-2" role="toolbar" aria-label="Herramientas de la pizarra">
      <div className="flex flex-wrap gap-1">${PZ_HERR.map(([id, t, k]) => html`<button key=${id} title=${`${t} (${k})`} aria-pressed=${herr === id} onClick=${() => setHerr(id)} className=${'btn !min-h-[38px] !px-3 border ' + (herr === id ? 'border-gold text-gold bg-gold/10' : 'border-line text-fog hover:text-bone')}>${t}</button>`)}</div>
      <span className="w-px h-8 bg-line hidden sm:block"></span>
      <div className="flex gap-1" role="radiogroup" aria-label="Color">${PZ_COLORES.map(([c, n]) => html`<button key=${c} role="radio" aria-checked=${color === c} aria-label=${n} title=${n} onClick=${() => setColor(c)} className=${'w-8 h-8 rounded-full border-2 ' + (color === c ? 'border-goldb scale-110' : 'border-line')} style=${{ background: c }}></button>`)}</div>
      <select className="field !w-auto !min-h-[38px]" aria-label="Grosor" value=${grosor} onChange=${(e) => setGrosor(Number(e.target.value))}>${PZ_GROSOR.map(([g, n]) => html`<option key=${g} value=${g}>${n}</option>`)}</select>
      <select className="field !w-auto !min-h-[38px]" aria-label="Fondo" value=${fondo} onChange=${(e) => { setFondo(e.target.value); if (e.target.value !== 'imagen') setBase(null); }}>${PZ_FONDOS.map(([f, n]) => html`<option key=${f} value=${f}>${n}</option>`)}${base ? html`<option value="imagen">Pizarra guardada</option>` : null}</select>
      ${herr === 'texto' ? html`<input className="field !w-auto !min-h-[38px] min-w-[200px]" maxLength="300" placeholder="Texto y luego toca la pizarra" aria-label="Texto para colocar" value=${texto} onChange=${(e) => setTexto(e.target.value)}/>` : null}
      <span className="flex gap-1 sm:ml-auto">
        <button className="btn-ghost !min-h-[38px]" disabled=${!elems.length} onClick=${deshacer} title="Deshacer (Ctrl+Z)">Deshacer</button>
        <button className="btn-ghost !min-h-[38px]" disabled=${!rehacer.length} onClick=${rehacerUno} title="Rehacer (Ctrl+Y)">Rehacer</button>
        ${limpiar ? html`<button className="btn !min-h-[38px] bg-crimson text-bone" onClick=${nueva}>Sí, limpiar</button>` : html`<button className="btn-ghost !min-h-[38px]" disabled=${!elems.length && !base} onClick=${() => setLimpiar(true)}>Limpiar</button>`}
      </span>
    </div>
    <div className="rounded-md overflow-hidden border border-line" style=${{ position: 'relative', width: '100%', aspectRatio: '16 / 10' }}>
      <canvas ref=${refF} width=${PZ_W} height=${PZ_H} style=${PZ_CAPA} aria-hidden="true"></canvas>
      <canvas ref=${refT} width=${PZ_W} height=${PZ_H} className="touch-none" style=${{ ...PZ_CAPA, cursor, touchAction: 'none' }} aria-label="Pizarra: dibuja con el dedo, el lápiz o el mouse" role="img"
        onPointerDown=${abajo} onPointerMove=${mover} onPointerUp=${arriba} onPointerCancel=${arriba}></canvas>
    </div>
    <div className="flex flex-wrap items-end gap-2">
      <div className="flex-1 min-w-[200px]"><label className="label" htmlFor=${compacta ? 'pz-t2' : 'pz-t'}>Título para guardar</label><input id=${compacta ? 'pz-t2' : 'pz-t'} className="field" maxLength="120" value=${titulo} placeholder="Ej. Impuesto y pérdida irrecuperable" onChange=${(e) => setTitulo(e.target.value)}/></div>
      <button className="btn-gold" onClick=${guardar}>Guardar en la galería</button>
    </div>
    <p className="text-[13px] text-fog">Atajos: P lápiz · R resaltador · E borrador · L línea · F flecha · C rectángulo · O elipse · T texto · Ctrl+Z deshacer · Ctrl+Y rehacer.</p>
    ${compacta ? null : html`<section className="mt-4"><div className="flex flex-wrap items-baseline justify-between gap-2"><h2 className="font-display text-[22px] text-bone">Galería</h2><span className="text-[13px] text-fog">${st.pizarras.length} de 12 · ${usoKB.toLocaleString('es-CO')} KB guardados en este navegador</span></div>
      ${st.pizarras.length ? html`<ul className="mt-3 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">${st.pizarras.map((p) => html`<li key=${p.id} className="plaque p-3">
        <img src=${firmaValidaPZ(p.img) ? p.img : ''} alt=${p.titulo} className="w-full rounded border border-line" style=${{ aspectRatio: '16 / 10', objectFit: 'cover' }}/>
        <p className="mt-2 text-[15px] text-bone truncate">${p.titulo}</p><p className="text-[13px] text-fog">${new Date(p.creada).toLocaleDateString('es-CO')}</p>
        <div className="mt-2 flex gap-2"><button className="btn-line !min-h-[38px]" onClick=${() => continuar(p)}>Continuar</button>
          ${borrarId === p.id ? html`<button className="btn !min-h-[38px] bg-crimson text-bone" onClick=${() => { setSt((s) => ({ ...s, pizarras: s.pizarras.filter((x) => x.id !== p.id) })); setBorrarId(null); avisar('Pizarra eliminada'); }}>Sí, eliminar</button>`
            : html`<button className="btn-ghost !min-h-[38px] text-[#E07A86]" onClick=${() => setBorrarId(p.id)}>Eliminar</button>`}</div></li>`)}</ul>`
        : html`<p className="text-fog mt-2">Aún no guardas pizarras. Dibuja una gráfica o resuelve un ejercicio y guárdalo aquí.</p>`}
    </section>`}
  </div>`;
}
const firmaValidaPZ = (img) => typeof img === 'string' && img.length <= 1500000 && /^data:image\/png;base64,[A-Za-z0-9+/=]+$/.test(img);

function PaginaPizarra({ st, setSt }) {
  return html`<main id="contenido" className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-10">
    <h1 className="font-display text-[34px] text-gold leading-tight">Pizarra</h1>
    <p className="font-lore italic text-[20px] text-fog mt-1">Dibuja las gráficas, desarrolla los ejercicios y explícate a ti misma en voz alta.</p>
    <div className="mt-6"><${Pizarra} st=${st} setSt=${setSt}/></div>
  </main>`;
}

function PizarraFlotante({ st, setSt, abierta, cerrar }) {
  useEffect(() => { if (!abierta) return undefined; const f = (e) => { if (e.key === 'Escape') cerrar(); }; window.addEventListener('keydown', f); return () => window.removeEventListener('keydown', f); }, [abierta]);
  return html`<div className=${'fixed inset-0 z-40 bg-abyss/90 p-3 sm:p-6 overflow-y-auto ' + (abierta ? '' : 'hidden')} role="dialog" aria-modal="true" aria-label="Pizarra de borrador">
    <div className="mx-auto max-w-[1100px] plaque p-4"><div className="flex items-center justify-between gap-3 mb-3"><h2 className="font-display text-[20px] text-bone">Pizarra de borrador</h2><button className="btn-line" onClick=${cerrar}>Volver a la pregunta (Esc)</button></div>
      <${Pizarra} st=${st} setSt=${setSt} compacta=${true} activa=${abierta}/></div></div>`;
}

/* ── Estudio en el Castillo: meta diaria, concentración y logros ── */
function AnilloMeta({ valor, meta }) {
  const p = Math.min(1, meta ? valor / meta : 0); const r = 46; const c = 2 * Math.PI * r;
  return html`<svg viewBox="0 0 120 120" className="w-[120px] h-[120px] shrink-0" role="img" aria-label=${`${valor} de ${meta} preguntas hoy`}>
    <circle cx="60" cy="60" r=${r} fill="none" stroke="#1C2333" strokeWidth="10"/>
    <circle cx="60" cy="60" r=${r} fill="none" stroke=${p >= 1 ? '#E0C27A' : '#7B5EA7'} strokeWidth="10" strokeLinecap="round" strokeDasharray=${`${(c * p).toFixed(1)} ${c.toFixed(1)}`} transform="rotate(-90 60 60)" className="transition-all duration-500"/>
    <text x="60" y="58" textAnchor="middle" fontFamily="Cinzel, serif" fontSize="26" fill="#EDE6D6">${valor}</text><text x="60" y="78" textAnchor="middle" fontSize="12" fill="#8A93A6">de ${meta}</text></svg>`;
}

function Concentracion({ st, setSt, foco, setFoco }) {
  const [ahora, setAhora] = useState(Date.now());
  useEffect(() => { const t = setInterval(() => setAhora(Date.now()), 1000); return () => clearInterval(t); }, []);
  const durFoco = st.ajustes.focoMin * 60000; const durDesc = 5 * 60000;
  const total = foco.fase === 'foco' ? durFoco : durDesc;
  const resta = foco.fin ? Math.max(0, foco.fin - ahora) : foco.resta ?? total;
  const hoyN = st.pomodoros[iso(hoy())] || 0;
  return html`<div className="plaque p-5">
    <div className="flex items-baseline justify-between gap-2"><h2 className="font-display text-[19px] text-bone">Concentración</h2><span className="text-[13px] text-fog">${hoyN} ${hoyN === 1 ? 'bloque' : 'bloques'} hoy</span></div>
    <p className="text-[14px] text-fog mt-1">${foco.fase === 'foco' ? `Bloque de estudio de ${st.ajustes.focoMin} minutos` : 'Descanso de 5 minutos: aléjate de la pantalla'}</p>
    <p className=${'font-mono text-[44px] mt-2 ' + (foco.fase === 'foco' ? 'text-bone' : 'text-omen')} role="timer" aria-live="off">${mmss(resta)}</p>
    <div className="h-1.5 rounded-full bg-raised overflow-hidden"><div className="h-full bg-goldd" style=${{ width: (100 * (1 - resta / total)) + '%' }}></div></div>
    <div className="mt-3 flex flex-wrap gap-2">
      ${foco.fin ? html`<button className="btn-line" onClick=${() => setFoco({ ...foco, fin: 0, resta })}>Pausar</button>`
        : html`<button className="btn-gold" onClick=${() => setFoco({ ...foco, fin: Date.now() + resta, resta: null })}>${resta === total ? 'Empezar' : 'Seguir'}</button>`}
      <button className="btn-ghost" onClick=${() => setFoco({ fase: 'foco', fin: 0, resta: null })}>Reiniciar</button>
      <select className="field !w-auto !min-h-[44px]" aria-label="Minutos de concentración" value=${st.ajustes.focoMin} disabled=${!!foco.fin} onChange=${(e) => setSt((s) => ({ ...s, ajustes: { ...s.ajustes, focoMin: Number(e.target.value) } }))}>${[15, 25, 45, 50].map((m) => html`<option key=${m} value=${m}>${m} min</option>`)}</select>
    </div>
  </div>`;
}

function Estudio({ st, setSt, foco, setFoco, setLeccion }) {
  const hoyN = st.dias[iso(hoy())] || 0; const meta = st.ajustes.metaDiaria;
  const obtenidos = logrosObtenidos({ ...st }, LECCIONES.length);
  const rec = recomendarLeccion(st.leidas, dominioLeccion(st));
  return html`<section className="mx-auto max-w-[1240px] px-4 sm:px-6 pt-5 grid gap-5 lg:grid-cols-3">
    <div className="plaque p-5">
      <div className="flex items-center gap-4"><${AnilloMeta} valor=${hoyN} meta=${meta}/>
        <div><h2 className="font-display text-[19px] text-bone">Meta de hoy</h2><p className="text-[14px] text-fog mt-1">${hoyN >= meta ? '¡Meta cumplida! Lo que sigue es ganancia.' : `Te faltan ${meta - hoyN} preguntas.`}</p>
          <label className="label mt-2" htmlFor="meta-d">Preguntas por día</label>
          <select id="meta-d" className="field !w-auto !min-h-[38px]" value=${meta} onChange=${(e) => setSt((s) => ({ ...s, ajustes: { ...s.ajustes, metaDiaria: Number(e.target.value) } }))}>${[5, 10, 15, 20, 30, 50].map((m) => html`<option key=${m} value=${m}>${m}</option>`)}</select></div></div>
      <div className="mt-4 border-t border-line pt-3"><p className="text-[13px] text-fog">Siguiente lección</p>
        <button className="text-left text-[16px] text-goldb hover:underline underline-offset-4 min-h-[40px]" onClick=${() => setLeccion(rec.id)}>${rec.titulo} · ${rec.minutos} min</button></div>
    </div>
    <${Concentracion} st=${st} setSt=${setSt} foco=${foco} setFoco=${setFoco}/>
    <div className="plaque p-5">
      <div className="flex items-baseline justify-between gap-2"><h2 className="font-display text-[19px] text-bone">Logros</h2><span className="text-[13px] text-goldb">${obtenidos.length} de ${LOGROS.length}</span></div>
      <ul className="mt-3 grid grid-cols-7 gap-1.5">${LOGROS.map((l) => { const ok = obtenidos.includes(l.id); return html`<li key=${l.id} title=${`${l.nombre}: ${l.descripcion}${ok ? '' : ' (bloqueado)'}`}
        className=${'aspect-square rounded-md grid place-items-center border ' + (ok ? 'border-goldd bg-gold/15 text-goldb' : 'border-line bg-raised text-fog/50')}>
        <svg viewBox="0 0 24 24" className="w-5 h-5" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true"><path d=${ok ? 'M12 3l2.6 5.6 6 .7-4.5 4.1 1.2 6L12 16.4 6.7 19.4l1.2-6L3.4 9.3l6-.7z' : 'M7 11V8a5 5 0 0 1 10 0v3M6 11h12v9H6z'}/></svg>
        <span className="sr-only">${l.nombre}${ok ? '' : ' (bloqueado)'}</span></li>`; })}</ul>
      <p className="mt-3 text-[13px] text-fog">${obtenidos.length ? 'Último: ' + LOGROS.filter((l) => obtenidos.includes(l.id)).slice(-1)[0].nombre : 'Responde tu primera pregunta para desbloquear el primero.'} Pasa el cursor sobre cada sello para ver cómo se obtiene.</p>
    </div>
  </section>`;
}
