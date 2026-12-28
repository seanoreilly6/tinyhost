// Shared by the demo screens: a small bar that says this is sample data, and a note for buttons a copy can't run.
(() => {
  const live = (document.currentScript || document.querySelector('script[data-name]'))?.dataset.live; // set for apps that really run here
  const name = document.currentScript?.dataset.name || document.querySelector('script[data-name]')?.dataset.name;
  const bar = document.createElement('div');
  bar.innerHTML = `<span><b>${name} demo.</b> Sample data. ${live ? 'This is the real app.' : 'Copies of the real screens.'}</span><a href="${live || 'index.html'}">Start over</a><a href="/">Back to Sean Solves</a>`;
  bar.style.cssText = 'position:fixed;z-index:99999;left:0;right:0;bottom:0;display:flex;flex-wrap:wrap;gap:2px 18px;padding:9px 16px;background:#5c3a22;color:#fff8ea;font:15px/1.4 "Source Sans 3",system-ui,sans-serif';
  bar.querySelectorAll('a').forEach(a => a.style.cssText = 'color:#fff8ea;text-decoration:underline');
  const add = () => { if (!bar.isConnected) document.body.append(bar); };
  add(); if (live) [600, 1500, 3000].forEach(t => setTimeout(add, t)); // these apps can redraw the page as they start
  document.body.style.paddingBottom = '72px'; document.documentElement.style.overflowX = document.body.style.overflowX = 'clip';
  if (live) return;
  const note = document.createElement('div'); note.setAttribute('role', 'status');
  note.style.cssText = 'position:fixed;z-index:99999;left:50%;bottom:76px;transform:translateX(-50%);max-width:90vw;padding:10px 16px;border-radius:6px;background:#2e1f16;color:#fff8ea;font:15px/1.4 system-ui,sans-serif;display:none';
  document.body.append(note); let t;
  const say = () => { note.textContent = 'That works in the real tool. This copy shows the main screens.'; note.style.display = 'block'; clearTimeout(t); t = setTimeout(() => note.style.display = 'none', 2600); };
  // the app's own phone menu, kept in the page when it was copied
  const menu = document.getElementById('demo-menu');
  document.addEventListener('click', e => {
    if (!menu) return;
    if (e.target.closest('[data-demo-menu]')) { menu.hidden = !menu.hidden; e.stopImmediatePropagation(); e.preventDefault(); }
    else if (!menu.hidden && !e.target.closest('#demo-menu a[href]')) { menu.hidden = true; e.stopImmediatePropagation(); e.preventDefault(); }
  }, true);
  // a button that opens a pop-up goes to the copy of that pop-up; closing it goes back
  document.addEventListener('click', e => {
    const go = e.target.closest('[data-go]'), back = document.body.dataset.back;
    if (go) location.href = go.dataset.go;
    else if (back && e.target.closest('button') && /close|cancel|×|✕|save|not now/i.test(e.target.closest('button').textContent + (e.target.closest('button').getAttribute('aria-label') || ''))) location.href = back;
    else return;
    e.stopImmediatePropagation(); e.preventDefault();
  }, true);
  document.addEventListener('submit', e => { e.preventDefault(); say(); });
  document.addEventListener('click', e => { const el = e.target.closest('button,a[data-off],[role=button]'); if (el && !el.closest('summary') && !el.disabled) { e.preventDefault(); say(); } });
})();
