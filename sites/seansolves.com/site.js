// Shared by every page: the menu, pictures that open larger, slideshows and tracking where you are in the menu.
document.documentElement.classList.add('js');
document.addEventListener('DOMContentLoaded', () => {
  const $$ = (s, e = document) => [...e.querySelectorAll(s)];

  // Menu
  const top = document.querySelector('.top'), tools = top?.querySelector('details'), button = top?.querySelector('.menu-button');
  if (button) {
    const open = on => { top.classList.toggle('open', on); button.setAttribute('aria-expanded', on); button.textContent = on ? 'Close' : 'Menu'; };
    button.addEventListener('click', () => open(!top.classList.contains('open')));
    document.addEventListener('click', e => { if (!e.target.closest('.top')) { if (tools) tools.open = false; open(false); } });
    document.addEventListener('keydown', e => { if (e.key !== 'Escape') return; if (tools?.open) { tools.open = false; tools.querySelector('summary').focus(); } else if (top.classList.contains('open')) { open(false); button.focus(); } });
    const here = '/' + location.pathname.split('/')[1];
    $$('nav > a', top).forEach(a => { if (here !== '/' && a.getAttribute('href').startsWith(here + '/')) a.setAttribute('aria-current', 'true'); });
    if (here === '/tools') tools?.querySelector('summary').setAttribute('aria-current', 'true');
  }

  // Pictures that link to a picture open larger on the page
  document.addEventListener('click', e => {
    const a = e.target.closest('a.shot'); if (!a || e.metaKey || e.ctrlKey || !/\.(webp|jpe?g|png|gif|svg|avif)$/i.test(a.pathname)) return; e.preventDefault();
    const d = document.createElement('dialog'), i = new Image(); i.src = a.href; i.alt = a.querySelector('img')?.alt || ''; d.setAttribute('aria-label', 'Larger picture'); d.innerHTML = '<form method="dialog"><button class="btn">Close</button></form>'; d.append(i); document.body.append(d);
    d.addEventListener('click', x => { if (x.target === d) d.close(); }); d.addEventListener('close', () => { d.remove(); a.focus(); }); d.showModal();
  });

  // Slideshows. Without this script they are still a row of slides you can swipe.
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
  $$('.slides').forEach(box => {
    const track = box.querySelector('.track'), slides = $$('.slide', track), n = slides.length; if (n < 2) return;
    const secs = +box.dataset.seconds || 5; let at = 0, on = !calm && box.dataset.seconds !== '0', held = false, seen = true, paused = calm, timer;
    const play = document.createElement('button'); play.type = 'button'; play.className = 'play';
    const draw = () => { play.innerHTML = `<svg viewBox="0 0 12 12" aria-hidden="true"><path d="${paused ? 'M3 1.5l7 4.5-7 4.5z' : 'M3 2h2v8H3zM7 2h2v8H7z'}" fill="currentColor"/></svg>`; play.setAttribute('aria-label', paused ? 'Play the slides' : 'Pause the slides'); slides.forEach((s, i) => { s.inert = i !== at; }); };
    const go = i => { at = (i + n) % n; track.scrollTo({ left: slides[at].offsetLeft - slides[0].offsetLeft, behavior: calm ? 'auto' : 'smooth' }); draw(); };
    const tick = () => { clearTimeout(timer); if (on) timer = setTimeout(() => { if (!held && seen && !document.hidden) go(at + 1); tick(); }, (+slides[at].dataset.seconds || secs) * 1000); };
    const stop = () => { on = false; tick(); draw(); };
    play.onclick = () => { paused = !paused; on = !paused; box.dataset.paused = paused; tick(); draw(); }; // a swipe only stops the slides moving on
    box.addEventListener('mouseenter', () => { held = true; }); box.addEventListener('mouseleave', () => { held = false; });
    box.addEventListener('focusin', e => { if (e.target.matches(':focus-visible')) held = true; }); box.addEventListener('focusout', () => { held = false; });
    track.addEventListener('pointerdown', e => { if (e.pointerType === 'touch') stop(); });
    track.addEventListener('keydown', e => { const d = { ArrowLeft: -1, ArrowRight: 1 }[e.key]; if (d) { e.preventDefault(); stop(); go(at + d); } });
    let settle; track.addEventListener('scroll', () => { clearTimeout(settle); settle = setTimeout(() => { at = Math.max(0, Math.min(n - 1, Math.round(track.scrollLeft / track.clientWidth))); draw(); }, 120); });
    addEventListener('resize', () => track.scrollTo({ left: slides[at].offsetLeft - slides[0].offsetLeft }));
    new IntersectionObserver(e => { seen = e[0].isIntersecting; }).observe(box);
    box.prepend(play); draw(); tick();
  });

  // A link to a closed section opens it
  const reveal = () => { const d = location.hash.length > 1 && document.getElementById(decodeURIComponent(location.hash.slice(1))); if (d?.tagName === 'DETAILS') { d.open = true; d.scrollIntoView(); } };
  reveal(); addEventListener('hashchange', reveal);
});
// On a tool's page, the general contact links (menu and footer) say which tool, like the page's own buttons do.
addEventListener('DOMContentLoaded', () => { const t = location.pathname.match(/^\/tools\/([\w-]+)\//); if (t) document.querySelectorAll('a[href="/contact/"]').forEach(a => { a.href = '/contact/?about=' + t[1]; }); });

// Visitor totals (visits.js), after everything else.
addEventListener('load', () => { const s = document.createElement('script'); s.src = '/visits.js'; document.head.append(s); });
