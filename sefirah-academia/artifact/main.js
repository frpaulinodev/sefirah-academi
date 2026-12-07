const css = document.createElement('style');
css.textContent = [
  '.saltar{position:absolute;left:8px;top:-60px;z-index:70;background:#C9A45C;color:#0E0F13;padding:10px 14px;border-radius:6px;font-weight:600}.saltar:focus{top:8px}',
  '@keyframes toastIn{from{opacity:0;transform:translateY(10px)}to{opacity:1;transform:none}}.toast{animation:toastIn .25s ease-out}',
  '@keyframes deriva{0%,100%{transform:translateX(0)}50%{transform:translateX(26px)}}.niebla-a{animation:deriva 14s ease-in-out infinite}.niebla-b{animation:deriva 18s ease-in-out infinite reverse}',
  '@keyframes latido{50%{opacity:.55}}.latido{animation:latido 1s ease-in-out infinite}',
  '@keyframes aparecer{from{opacity:0;transform:translateY(4px)}to{opacity:1;transform:none}}.klein{animation:aparecer .35s ease-out}',
  '.sin-mov *,.sin-mov *::before,.sin-mov *::after{animation:none!important;transition:none!important}',
  '.nav-principal{scrollbar-width:none}.nav-principal::-webkit-scrollbar{display:none}.nav-principal>*{flex:none}',
  '@media print{header,footer,.saltar,button,.toast{display:none!important}body{background:#fff!important;color:#111!important}.plaque{box-shadow:none!important;border-color:#bbb!important;background:#fff!important}}',
  'input[type=range]{min-height:32px}button:active:not(:disabled){transform:translateY(1px)}',
].join('') + '@keyframes sello{0%{transform:scale(.6) rotate(-25deg);opacity:0;filter:drop-shadow(0 0 0 #E0C27A)}60%{transform:scale(1.08) rotate(4deg);opacity:1;filter:drop-shadow(0 0 22px rgba(224,194,122,.7))}100%{transform:none;filter:drop-shadow(0 0 10px rgba(224,194,122,.35))}}.sello{animation:sello 1.1s cubic-bezier(.2,.8,.2,1) both}';
document.head.appendChild(css);
ReactDOM.createRoot(document.getElementById('root')).render(html`<${App}/>`);
