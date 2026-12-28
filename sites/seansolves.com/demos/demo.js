// Shared by every demo. A button with data-do="name:arg" runs acts.name(state, arg), then the screen redraws.
// Nothing is saved or sent anywhere.
const btn = (act, text, cls = '', extra = '') => `<button type="button" data-do="${act}" class="${cls}" ${extra}>${text}</button>`;
const tabs = (now, names) => `<nav class="row tabs">${Object.entries(names).map(([k, v]) => btn('tab:' + k, v, '', now === k ? 'aria-current="true"' : '')).join('')}</nav>`;
const bar = (label, pct, text) => `<div class="bar">${label}: <b>${text ?? pct + '%'}</b><i style="--w:${pct}%"></i></div>`;

function demo(first, view, acts) {
  const main = document.querySelector('main');
  let s = structuredClone(first);
  const draw = () => { main.innerHTML = view(s); };
  document.addEventListener('click', e => {
    const b = e.target.closest('[data-do]');
    if (!b) return;
    const act = b.dataset.do, [name, ...args] = act.split(':'), was = s.tab;
    if (name === 'reset') { s = structuredClone(first); }
    else if (name === 'tab') s.tab = args[0];
    else acts[name](s, ...args);
    draw();
    const same = [...main.querySelectorAll('[data-do]')].find(x => x.dataset.do === act && !x.disabled);
    if (same) same.focus({ preventScroll: true });
    else { main.focus({ preventScroll: true }); }
    if (s.tab !== was || !same) scrollTo(0, 0);
  });
  draw();
}
