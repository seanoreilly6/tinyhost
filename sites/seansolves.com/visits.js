// Counts what visitors do as totals: pages, time, clicks. Added up here and sent once as someone leaves, after the page has loaded.
// No cookies and nothing about who. Skips anyone who asks not to be tracked, and any browser that has opened the editor.
(() => {
  const no = navigator; if (location.hostname !== 'seansolves.com' || self !== top || no.webdriver || no.doNotTrack === '1' || no.globalPrivacyControl || localStorage.getItem('ss-editor')) return;
  const start = () => {
    let e = new Map(), last = Date.now(), deep = 0, over = 0;
    const add = (k, l, n = 1) => { const f = k + '|' + l; e.set(f, (e.get(f) ?? 0) + n); }, say = x => /^(INPUT|SELECT|TEXTAREA)$/.test(x.tagName) ? 'Form: ' + x.id : (x.getAttribute('aria-label') || x.innerText || x.alt || x.querySelector('img')?.alt || '').replace(/\s+/g, ' ').trim().slice(0, 80);
    const parts = [...document.querySelectorAll('main section')].map(s => [s, s.querySelector('h1,h2')]).filter(([, h]) => h).map(([s, h]) => [s, say(h)]);
    add('v', innerWidth < 700 ? 'phone' : innerWidth < 1100 ? 'tablet' : 'computer');
    for (const t of ['scroll', 'pointermove', 'keydown', 'touchstart']) addEventListener(t, () => { last = Date.now(); }, { passive: true });
    setInterval(() => { if (document.hidden || Date.now() - last > 3e4) return; add('t', ''); const y = innerHeight / 2, s = parts.find(([x]) => { const b = x.getBoundingClientRect(); return b.top <= y && b.bottom > y; }); if (s) add('s', s[1]);
      const d = Math.min(100, Math.floor(((scrollY + innerHeight) / document.documentElement.scrollHeight) * 4.05) * 25); while (deep < d) { deep += 25; add('r', String(deep)); } }, 1000);
    // What matters most: a demo or tour opened, a file taken, the prices read, the calculator used, a form started. Never what was typed.
    const goal = t => add('g', t), once = new Set(), first = t => { if (!once.has(t)) { once.add(t); goal(t); } };
    addEventListener('goal', v => goal(v.detail)); document.getElementById('season')?.addEventListener('input', () => first('Used the calculator'));
    const price = document.querySelector('#pricing,#cost'); if (price) new IntersectionObserver(([x]) => { if (x.isIntersecting) first('Read the prices'); }, { rootMargin: '-45% 0px' }).observe(price);
    const went = a => { const u = a?.getAttribute('href') ?? '', d = u.match(/^\/demos\/([a-z-]+)/), f = u.match(/^\/files\/([\w-]+\.\w+)/); if (d) goal((u.includes('#tour') ? 'Tour: ' : 'Demo: ') + d[1]); else if (f) goal('File: ' + f[1]); };
    const thing = 'a,button,summary,select,input,textarea';
    document.addEventListener('click', v => { const x = v.target.closest?.(thing); if (x) { went(x.closest('a')); clearTimeout(over); add('c', say(x) || x.id || x.tagName.toLowerCase()); } }, { capture: true, passive: true });
    if (matchMedia('(hover: hover)').matches) document.addEventListener('pointerover', v => { clearTimeout(over); const x = v.target.closest?.(thing); if (x) over = setTimeout(() => { const l = say(x); if (l) add('h', l); }, 900); }, { passive: true });
    const send = () => { if (!e.size) return; const out = [...e].slice(0, 80).map(([f, n]) => [f[0], f.slice(2), n]); e = new Map(); no.sendBeacon('https://wi-schools-explorer.vercel.app/api/visits', JSON.stringify({ p: location.pathname, e: out })); };
    document.addEventListener('visibilitychange', () => { if (document.hidden) send(); }); addEventListener('pagehide', send);
  };
  const go = () => (window.requestIdleCallback ?? (f => setTimeout(f, 800)))(start); document.readyState === 'complete' ? go() : addEventListener('load', go);
})();
