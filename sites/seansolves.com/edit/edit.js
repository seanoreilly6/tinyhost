// The website editor at seansolves.com/edit/.
// The pages in sites/seansolves.com are the originals. This opens them from GitHub, lets Sean change anything,
// and publishes every change as one commit. GitHub checks the key; nothing can be saved without it.
(() => {
  'use strict';
  const REPO = 'https://api.github.com/repos/seanoreilly6/tinyhost', ROOT = 'sites/seansolves.com/', SITE = 'https://seansolves.com/', BRANCH = 'main', KEY = 'ss-edit-key';
  const $ = id => document.getElementById(id), view = $('view'), look = $('look');
  const h = (tag, props = {}, ...kids) => { const e = document.createElement(tag); for (const [k, v] of Object.entries(props)) { if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e[k] = v; else if (k in e && typeof v !== 'string') e[k] = v; else if (k === 'value' || k === 'text') e[k === 'text' ? 'textContent' : k] = v; else e.setAttribute(k, v === true ? '' : v); } e.append(...kids.flat(Infinity).filter(x => x !== null && x !== undefined && x !== false)); return e; };
  let sayTimer; const say = (t, stay) => { $('said').textContent = t; clearTimeout(sayTimer); if (t && !stay) sayTimer = setTimeout(() => { $('said').textContent = ''; }, 5000); };

  let key = '', base = '', tree = new Map();      // what GitHub has: path -> sha
  let pages = new Map();                           // page -> { was, now }   (now: null = deleted, was: null = new)
  let files = new Map();                           // other changed files: path -> { text } or { b64, url }, or null = deleted
  let theme = '', themeWas = '', page = null, now = null, past = [], future = [], clip = '', busy = false;
  let recent = new Map();                          // pictures published a moment ago, not on the live site yet
  const doc = () => view.contentDocument, main = () => doc().querySelector('main');

  // ================= GitHub
  const api = async (path, body, method) => {
    const r = await fetch(REPO + path, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { authorization: 'Bearer ' + key, accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) }).catch(() => { throw new Error('No connection to GitHub. Your changes are still here, so try again in a moment.'); });
    if (r.status === 204) return null; if (r.ok) return r.json();
    const e = new Error({ 401: "That key didn't work. It may have expired.", 403: "Your key can't change the site. Check that Contents is set to Read and write.", 404: "Your key can't open the site's files. Check that tinyhost is selected." }[r.status] || `GitHub had a problem (${r.status}). Your changes are still here, so try again.`); e.status = r.status; throw e;
  };
  const decode = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const blob = async sha => decode((await api('/git/blobs/' + sha)).content);
  const pool = async (list, n, f) => { const q = [...list]; await Promise.all(Array.from({ length: n }, async () => { while (q.length) await f(q.shift()); })); };
  const listing = async sha => new Map((await api(`/git/trees/${sha}?recursive=1`)).tree.filter(t => t.type === 'blob' && t.path.startsWith(ROOT)).map(t => [t.path.slice(ROOT.length), t.sha]));
  const isPage = p => p === 'index.html' || (/\/index\.html$/.test(p) && !/^(demos|edit|go)\//.test(p));
  const toFile = p => p + 'index.html';

  // ================= Keeping unpublished work on this device
  const db = (mode, f) => new Promise((ok, no) => { const o = indexedDB.open('ss-edit', 1); o.onupgradeneeded = () => o.result.createObjectStore('s'); o.onerror = () => no(o.error); o.onsuccess = () => { const t = o.result.transaction('s', mode), r = f(t.objectStore('s')); t.oncomplete = () => { ok(r?.result); o.result.close(); }; t.onerror = () => no(t.error); }; });
  let keepTimer; const keep = () => { clearTimeout(keepTimer); keepTimer = setTimeout(() => { const d = changed().length ? { at: Date.now(), page, theme, pages: [...pages].filter(([, p]) => p.now !== p.was), files: [...files].map(([k, f]) => [k, f && { text: f.text, b64: f.b64 }]) } : null; db('readwrite', s => d ? s.put(d, 'draft') : s.delete('draft')).catch(() => {}); }, 600); };

  // ================= Signing in
  const enter = async (k, stay) => {
    key = k.trim(); const repo = await api(''); if (!repo.permissions?.push) throw new Error("Your key can read the site but can't change it.");
    sessionStorage.setItem(KEY, key); if (stay) localStorage.setItem(KEY, key);
    localStorage.setItem('ss-editor', '1'); await load(); $('door').hidden = true; $('app').hidden = false; size();
    const d = await db('readonly', s => s.get('draft')).catch(() => null);
    if (d && confirm(`You have changes from ${new Date(d.at).toLocaleString()} that weren't published. Carry on with them?`)) {
      for (const [p, v] of d.pages) { const cur = pages.get(p); pages.set(p, { was: cur ? cur.was : null, now: v.now }); }
      for (const [p, f] of d.files) files.set(p, f && { ...f, url: f.b64 && URL.createObjectURL(new Blob([Uint8Array.from(atob(f.b64), c => c.charCodeAt(0))])) });
      theme = d.theme; await open(live(d.page) ? d.page : '');
    } else { const w = decodeURIComponent(location.hash.slice(2)); await open(live(w) ? w : ''); }
    say('Tap anything to change it. Nothing goes live until you press Publish.');
  };
  const load = async () => {
    base = (await api(`/git/ref/heads/${BRANCH}`)).object.sha; tree = await listing(base); pages = new Map(); files = new Map(); past = []; future = [];
    await pool([...tree].filter(([p]) => isPage(p)), 6, async ([p, sha]) => { const t = await blob(sha); pages.set(p.slice(0, -10), { was: t, now: t }); });
    theme = themeWas = tree.has('theme.css') ? await blob(tree.get('theme.css')) : ':root {\n}\n';
  };
  $('login').addEventListener('submit', async e => { e.preventDefault(); $('oops').textContent = 'Opening your site...'; try { await enter($('key').value, $('stay').checked); $('oops').textContent = $('key').value = ''; } catch (x) { key = ''; $('oops').textContent = x.message; } });
  const signOut = () => { if (changed().length && !confirm("Changes you haven't published will stay on this device. Sign out?")) return; sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); location.hash = ''; location.reload(); };
  const live = p => !!pages.get(p)?.now;

  // ================= Showing a page
  const EDCSS = `[data-ed-on]{outline:3px solid #BB603A!important;outline-offset:2px}[data-ed-hint]:hover{outline:2px dashed #BB603A99;outline-offset:2px}.top{position:relative!important}*{scroll-behavior:auto!important}main :empty:not(img,br,hr,input,textarea,svg,svg *,iframe,.space,i,output,option){min-height:1.5rem;outline:1px dashed #BB603A80}[data-ed-off]{opacity:.35}.no-phone,.only-phone{display:revert!important}iframe{pointer-events:none}`;
  const pics = () => [...recent, ...files].filter(([, f]) => f?.url).map(([p, f]) => `img[src="/${p}"]{content:url(${f.url})}`).join('');
  const dress = () => { const d = doc(); d.querySelectorAll('style[data-ed]').forEach(e => e.remove()); d.head.append(Object.assign(d.createElement('style'), { textContent: theme }), Object.assign(d.createElement('style'), { textContent: EDCSS + pics() })); [...d.head.children].slice(-2).forEach(e => { e.dataset.ed = ''; }); d.querySelectorAll('main details:not([open])').forEach(e => { e.open = true; e.dataset.edOpen = ''; }); };
  // Safari only reports typing in a frame that allows scripts, so the frame does, and this stops the page's own.
  const QUIET = `<meta data-ed http-equiv="Content-Security-Policy" content="script-src 'none'">`;
  const show = (frame, html) => new Promise(ok => { frame.onload = ok; frame.srcdoc = html.replace('<head>', `<head>${frame === view ? QUIET : ''}<base data-ed href="${location.origin}/${page || ''}">`); });
  const clean = root => { const c = root.cloneNode(true); c.querySelectorAll('[data-ed]').forEach(e => e.remove()); for (const e of [c, ...c.querySelectorAll('*')]) { if (e.dataset?.edOpen !== undefined) e.removeAttribute('open'); for (const a of [...e.attributes]) if (/^(data-ed|__)/.test(a.name) /* __: tags phone browsers add */ || a.name === 'contenteditable' || a.name === 'spellcheck' || (a.name === 'style' && !a.value.trim()) || (a.name === 'class' && !a.value.trim())) e.removeAttribute(a.name); } return c; };
  const source = () => '<!doctype html>\n' + clean(doc().documentElement).outerHTML.replace(/&nbsp;(?=\S)/g, ' ').replace(/\s*<\/body>\s*<\/html>$/, '\n</body></html>') + '\n';
  const open = async p => {
    if (page !== null && doc()?.body) take(); select(null); page = p; location.hash = '/' + p;
    await show(view, pages.get(p).now); dress(); wire(); $('b-page').textContent = name(p) + ' ▾'; look.hidden = true; view.hidden = false; $('b-look').setAttribute('aria-pressed', false); draw();
  };
  const PART = { header: /<header class="top"[\s\S]*?<\/header>/, footer: /<footer[\s\S]*?<\/footer>/ };
  const swap = (html, t, to) => html.replace(PART[t], () => to);
  // Takes what's on screen into the working copy. The menu and footer belong to every page.
  const take = () => {
    const s = source(), p = pages.get(page); if (!p || s === p.now) return; const before = p.now; p.now = s;
    for (const t of ['header', 'footer']) { const a = s.match(PART[t])?.[0], b = before.match(PART[t])?.[0]; if (a && a !== b) { for (const [k, v] of pages) if (k !== page && v.now) v.now = swap(v.now, t, a); } }
  };
  const name = p => p === '' ? 'Home' : (pages.get(p)?.now?.match(/<title>([\s\S]*?)<\/title>/)?.[1].split(/ [|:] |: /)[0].replace(/&amp;/g, '&') || p);

  // ================= Undo
  const state = () => ({ page, theme, pages: new Map([...pages].map(([k, v]) => [k, { ...v }])), files: new Map(files) });
  let typing; const step = () => { clearTimeout(typing); typing = null; past.push(state()); if (past.length > 80) past.shift(); future = []; };
  // Call before() to remember how things were, then done() after changing them.
  const before = () => { if (typing) take(); step(); };
  const done = () => { take(); draw(); keep(); };
  const change = f => { before(); f(); done(); };
  const back = async (from, to) => { if (typing) { clearTimeout(typing); typing = null; } if (!from.length) return; take(); to.push(state()); const s = from.pop(), y = view.contentWindow.scrollY; pages = s.pages; files = s.files; theme = s.theme; const p = live(s.page) ? s.page : ''; page = null; await open(p); view.contentWindow.scrollTo(0, y); keep(); };

  // ================= Choosing things on the page
  const INLINE = /^(A|B|STRONG|I|EM|SPAN|BR|SMALL|CODE|U|S|SUB|SUP|MARK)$/;
  const isText = e => e && e.nodeType === 1 && !e.matches('svg,svg *,img,iframe,select,option,input,textarea,button,hr,.shot,.track,.space') && [...e.children].every(c => INLINE.test(c.tagName) && !c.matches('.shot,.btn')) && (e.textContent.trim() || /^(H[1-6]|P|LI|DT|DD|TD|TH|FIGCAPTION|SUMMARY|BLOCKQUOTE|A|B|SPAN)$/.test(e.tagName)) && !INLINE.test(e.tagName);
  const target = t => {
    if (t.nodeType !== 1) t = t.parentElement; const w = t.closest('main,header.top,footer'); if (!w) return null;
    const shot = t.closest('a.shot,img,iframe,.video'); if (shot) return shot.closest('a.shot') || shot.closest('.video') || shot;
    const btn = t.closest('a.btn'); if (btn) return btn;
    for (let e = t; e && e !== w; e = e.parentElement) if (isText(e)) return e;
    const a = t.closest('a,b,span,summary'); if (a && w.contains(a) && a.closest('.top,footer')) return a;
    return t === w ? null : t;
  };
  const LABEL = [['section', 'Section'], ['a.shot,img', 'Picture'], ['.video,iframe', 'Video'], ['a.btn', 'Button'], ['h1,h2,h3,h4', 'Heading'], ['.slides,.track', 'Slideshow'], ['.slide', 'Slide'], ['figure', 'Picture and caption'], ['figcaption', 'Caption'], ['li', 'List item'], ['ul,ol,dl', 'List'], ['summary', 'Question'], ['details', 'Question and answer'], ['tr', 'Row'], ['td,th', 'Cell'], ['table,.scroll', 'Table'], ['.card', 'Card'], ['.cols,.split,.hero,.story,.wide,.two,.three', 'Columns'], ['hr', 'Line'], ['.space', 'Space'], ['form', 'Form'], ['header', 'Menu'], ['footer', 'Footer'], ['blockquote', 'Quote'], ['p', 'Text'], ['a', 'Link']];
  const label = e => LABEL.find(([s]) => e.matches(s))?.[1] || (isText(e) ? 'Text' : 'Group');
  const select = (e, caret) => {
    const d = doc(); d?.querySelectorAll('[data-ed-on]').forEach(x => { delete x.dataset.edOn; x.removeAttribute('contenteditable'); });
    now = e && e.isConnected ? e : null;
    if (now) { now.dataset.edOn = ''; if (isText(now) || now.matches('a.btn')) { now.contentEditable = 'true'; now.spellcheck = true; if (caret !== undefined) { now.focus({ preventScroll: true }); if (caret === 'end') { const s = d.getSelection(); s.selectAllChildren(now); s.collapseToEnd(); } } } }
    draw(); if (panel) (panel.live ? panel.again() : closeSheet());
  };
  const wire = () => {
    const d = doc(); d.execCommand('defaultParagraphSeparator', false, 'p'); d.execCommand('styleWithCSS', false, false);
    d.addEventListener('mousedown', e => { const t = target(e.target); if (t && t !== now && !t.contains(now)) select(t, null); else if (t && t !== now) select(t, null); });
    d.addEventListener('click', e => { if (e.target.closest('a,summary,button,label')) e.preventDefault(); const t = target(e.target); if (t !== now) select(t, null); });
    d.addEventListener('beforeinput', e => {
      if (!typing) { step(); typing = 1; } clearTimeout(typing); typing = setTimeout(() => { typing = null; take(); draw(); keep(); }, 900);
      if (e.inputType === 'insertParagraph' && now) { e.preventDefault(); split(); } else if (e.inputType === 'insertLineBreak' && now?.matches('a.btn')) e.preventDefault();
    });
    d.addEventListener('paste', e => { e.preventDefault(); d.execCommand('insertText', false, (e.clipboardData.getData('text/plain') || '').replace(/\s*\n\s*/g, ' ')); });
    d.addEventListener('keydown', keys); view.contentWindow.addEventListener('scroll', grip, { passive: true }); d.addEventListener('selectionchange', () => { if (now?.isContentEditable) marks(); });
  };
  // Enter starts a new paragraph or list item, the way a word processor does.
  const split = () => {
    const d = doc(), s = d.getSelection(); if (!s.rangeCount || now.matches('a.btn,td,th,figcaption,summary')) return; const r = s.getRangeAt(0); r.deleteContents(); r.setEndAfter(now.lastChild || now);
    const rest = r.extractContents(), n = now.cloneNode(false); if (/^H[1-6]$/.test(now.tagName)) { const p = d.createElement('p'); p.append(rest); now.after(p); select(p); caretStart(p); return; }
    n.removeAttribute('id'); delete n.dataset.edOn; n.append(rest); now.after(n); select(n); caretStart(n);
  };
  const caretStart = e => { e.focus({ preventScroll: true }); const s = doc().getSelection(); s.collapse(e, 0); e.scrollIntoView({ block: 'nearest' }); };
  const keys = e => {
    const c = e.metaKey || e.ctrlKey, k = e.key.toLowerCase(); if (c && k === 'z') { e.preventDefault(); e.shiftKey ? back(future, past) : back(past, future); } else if (c && k === 'y') { e.preventDefault(); back(future, past); } else if (c && k === 's') { e.preventDefault(); publishSheet(); } else if (c && k === 'k' && now) { e.preventDefault(); linkSheet(); }
    else if (k === 'escape') { closeSheet(); select(null); } else if ((k === 'delete' || k === 'backspace') && now && !now.isContentEditable && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) { e.preventDefault(); remove(); }
  };
  addEventListener('keydown', e => { if (!$('app').hidden && !/^(INPUT|TEXTAREA|SELECT)$/.test(e.target.tagName)) keys(e); });

  // ================= Moving, copying, removing
  const parts = e => [...e.parentElement.children].filter(x => x.dataset.ed === undefined && x.tagName !== 'SCRIPT');
  const move = (e, by) => { const s = parts(e), i = s.indexOf(e) + by; if (i < 0 || i >= s.length) { // at the edge: step into the neighbouring section
      const sec = e.closest('main > *'), all = sec && parts(sec), n = all?.[all.indexOf(sec) + by]; if (e === sec || !n) return; const spot = n.querySelector('.wrap') || n; change(() => by < 0 ? spot.append(e) : spot.prepend(e)); } else change(() => by < 0 ? s[i].before(e) : s[i].after(e)); settle(e); };
  const settle = e => { e.scrollIntoView({ block: 'nearest' }); grip(); };
  const fresh = e => { const c = clean(e); c.removeAttribute('id'); c.querySelectorAll('[id]').forEach(x => x.removeAttribute('id')); return doc().importNode(c, true); };
  const copy = () => { const c = fresh(now); change(() => now.after(c)); select(c); settle(c); };
  const remove = () => { const e = now, s = parts(e), i = s.indexOf(e), next = s[i + 1] || s[i - 1]; if (e.matches('main,header.top,footer')) return say("The menu and footer can't be removed whole. Remove the parts you don't want."); change(() => { const w = e.parentElement; e.remove(); if (w.matches('figure') && !w.querySelector('img,iframe')) w.remove(); }); select(next?.isConnected ? next : null); say('Removed. Use Undo to bring it back.'); };

  // The handle: drag anything anywhere.
  const grip = () => { const g = $('grip'); if (!now || !view.offsetParent || now.closest('header.top')) { g.hidden = true; return; } const r = now.getBoundingClientRect(), f = view.getBoundingClientRect(), s = $('stage').getBoundingClientRect(); g.hidden = r.bottom < 0 || r.top > f.height; g.style.left = Math.min(f.right - s.left - 46, Math.max(2, f.left - s.left + r.right - 44)) + 'px'; g.style.top = Math.max(2, Math.min(f.height - 46, r.top - 46 < 2 ? r.top + 2 : r.top - 46)) + 'px'; };
  let drop = null;
  $('grip').addEventListener('pointerdown', e => { e.preventDefault(); $('grip').setPointerCapture(e.pointerId); drop = {}; now.dataset.edOff = ''; });
  $('grip').addEventListener('pointermove', e => {
    if (!drop) return; const f = view.getBoundingClientRect(), s = $('stage').getBoundingClientRect(), x = e.clientX - f.left, y = e.clientY - f.top; $('grip').style.left = e.clientX - s.left - 22 + 'px'; $('grip').style.top = e.clientY - s.top - 22 + 'px';
    if (y < 60) view.contentWindow.scrollBy(0, -14); else if (y > f.height - 60) view.contentWindow.scrollBy(0, 14);
    let t = doc().elementsFromPoint(Math.min(f.width - 5, Math.max(5, x - (now.matches('main > *') ? 0 : 30))), y).find(q => q.closest('main') && !now.contains(q) && q.tagName !== 'MAIN'); if (!t) return;
    if (now.matches('main > *')) t = t.closest('main > *'); else { t = target(t) || t; if (now.matches('li,tr,.slide,.card')) t = t.closest(now.tagName.toLowerCase()) || t; if (t.matches('td,th,summary')) t = t.closest('.scroll,table,details'); } if (!t || t === now || now.contains(t)) return;
    const r = t.getBoundingClientRect(), after = y > r.top + r.height / 2; drop = { t, after }; const m = $('mark'); m.hidden = false; m.style.left = f.left - s.left + r.left + 'px'; m.style.width = r.width + 'px'; m.style.top = (after ? r.bottom : r.top) - 2 + 'px';
  });
  const dropped = () => { if (!drop) return; const { t, after } = drop, e = now; drop = null; $('mark').hidden = true; delete e.dataset.edOff; if (t) change(() => after ? t.after(e) : t.before(e)); settle(e); };
  $('grip').addEventListener('pointerup', dropped); $('grip').addEventListener('pointercancel', () => { if (drop) { drop = null; delete now.dataset.edOff; $('mark').hidden = true; grip(); } });

  // ================= The toolbar
  const btn = (t, f, p = {}) => h('button', { type: 'button', onclick: f, ...p }, t);
  const cmd = c => { doc().execCommand(c); before(); done(); marks(); };
  const marks = () => { for (const c of ['bold', 'italic']) $('tools').querySelector(`[data-c=${c}]`)?.setAttribute('aria-pressed', doc().queryCommandState(c)); };
  const draw = () => {
    $('b-undo').disabled = !past.length; $('b-redo').disabled = !future.length; const n = changed().length; $('b-publish').disabled = !n || busy; $('b-publish').textContent = n ? 'Publish' : 'Published';
    const t = $('tools'); if (!look.hidden) { t.replaceChildren(btn('Phone', () => width(true), { 'aria-pressed': String($('stage').classList.contains('narrow')) }), btn('Computer', () => width(false), { 'aria-pressed': String(!$('stage').classList.contains('narrow')) }), btn('Back to editing', preview, { class: 'main' })); grip(); return; }
    if (!now) t.replaceChildren(btn('+ Add', addSheet, { class: 'main' }), btn('Sections', sectionSheet), btn('Pages', pageSheet), btn('Menu', menuSheet), btn('Design', designSheet), btn('Pictures', () => pictureSheet()), btn('History', historySheet), btn('More', moreSheet));
    else {
      const text = now.isContentEditable, up = now.parentElement?.closest('main,header.top,footer') && !now.matches('main > *') ? now.parentElement : null, inTop = now.closest('header.top');
      t.replaceChildren(btn('✕', () => { closeSheet(); select(null); }, { 'aria-label': 'Done with this' }), h('span', { class: 'where' }, label(now)),
        ...(text ? [btn(h('b', {}, 'B'), () => cmd('bold'), { 'data-c': 'bold', 'aria-label': 'Bold' }), btn(h('i', {}, 'I'), () => cmd('italic'), { 'data-c': 'italic', 'aria-label': 'Italic' }), btn('Link', linkSheet)] : []),
        ...(now.matches('a.shot,img') ? [btn('Change picture', () => pictureSheet(true)), btn('Describe', altSheet), btn('Link', linkSheet)] : []), ...(now.closest('.slides') ? [btn('Slides', slideSheet)] : []),
        btn('Style', styleSheet), ...(inTop ? [btn('Edit menu', menuSheet)] : [btn('+ Add', addSheet), btn('↑', () => move(now, -1), { 'aria-label': 'Move up' }), btn('↓', () => move(now, 1), { 'aria-label': 'Move down' }), btn('Copy', copy), btn('Remove', remove)]),
        ...(up ? [btn(`${label(up)} ▴`, () => select(up), { 'aria-label': `Select the ${label(up).toLowerCase()} around this` })] : []), btn('Code', codeSheet)); marks();
    }
    grip();
  };

  // ================= Panels
  let panel = null; const closeSheet = () => { $('sheet').hidden = true; $('app').classList.remove('side'); panel = null; setTimeout(grip); };
  const sheet = (title, kids, again) => { panel = { live: !!again, again }; const y = $('sheet').dataset.t === title ? $('sheet').scrollTop : 0; $('sheet').dataset.t = title; $('sheet').replaceChildren(h('header', {}, h('h2', {}, title), h('div', { class: 'row' }, btn('Close', closeSheet))), ...kids.flat().filter(Boolean)); $('sheet').hidden = false; $('app').classList.add('side'); $('sheet').scrollTop = y; setTimeout(() => { grip(); if (now && !typing) now.scrollIntoView({ block: 'nearest' }); }); };
  let ids = 0; const field = (t, input, note) => { input.id ||= 'f' + ++ids; return h('div', { class: 'f' }, h('label', { for: input.id }, t), input, note && h('p', {}, note)); };
  const input = (value, on, p = {}) => h('input', { value: value ?? '', oninput: e => on(e.target.value, e), ...p });
  const choose = (opts, value, on) => { const s = h('select', { onchange: e => on(e.target.value) }, opts.map(([v, t]) => h('option', { value: v }, t))); s.value = value; return s; };
  const row = (...k) => h('div', { class: 'row' }, k);
  // One undo step for a whole drag of a slider or a run of typing in a box
  let held; const live1 = f => v => { if (!held) step(); clearTimeout(held); held = setTimeout(() => { held = null; done(); }, 500); f(v); grip(); };

  // ----- Add
  const P = '<p>Write something here.</p>', IMG = '<a class="shot" href="/img/hero-analytics.webp"><img src="/img/hero-analytics.webp" width="1360" height="1020" alt="" loading="lazy"></a>';
  const band = (x, c = '') => `<section class="band${c}"><div class="wrap">${x}</div></section>`;
  const SECTIONS = [['Text', 'Heading and a paragraph', band('<h2>New section</h2>' + P)], ['Text on the side', 'Heading left, text right', band(`<div class="split"><h2>New section</h2><div>${P}</div></div>`)], ['Picture and text', 'Side by side', band(`<div class="story" style="align-items:center"><div><h2>New section</h2>${P}</div><figure>${IMG}<figcaption>A caption.</figcaption></figure></div>`)], ['Slideshow', 'Pictures that slide', band(`<h2>New slideshow</h2>%SLIDES%`)], ['Three columns', '', band(`<h2>New section</h2><div class="cols three">${`<div><h3>Heading</h3>${P}</div>`.repeat(3)}</div>`)], ['Cards', 'Boxes in a row', band(`<h2>New section</h2><div class="cols three">${`<div class="card"><h3>Heading</h3>${P}</div>`.repeat(3)}</div>`)], ['Questions', 'Tap to open answers', band(`<div class="split"><h2>Questions</h2><div class="faq">${`<details><summary>A question?</summary><p>The answer.</p></details>`.repeat(3)}</div></div>`)], ['Big quote', '', band('<blockquote>Something worth repeating.</blockquote><p style="margin-top:1rem">Name</p>')], ['Steps', 'Numbered', band(`<h2>How it goes</h2><ol class="steps across">${'<li><b>Step</b>What happens.</li>'.repeat(4)}</ol>`)], ['Dark banner', 'With a button', band(`<div class="split"><h2>A closing question?</h2><div><p class="lead">A sentence or two.</p><p><a class="btn" href="/contact/">Talk with Sean</a></p></div></div>`, ' dark')], ['Page opening', 'Title, text and picture', `<section><div class="wrap hero"><div><h1>Page title</h1><p class="lead">What this page is about.</p><p><a class="btn" href="/contact/">Talk with Sean</a></p></div><figure>${IMG}</figure></div></section>`], ['Empty', 'Start from nothing', band(P)]];
  const BLOCKS = [['Heading', '', '<h2>Heading</h2>'], ['Text', '', P], ['Button', '', '<p><a class="btn" href="/contact/">Button</a></p>'], ['Picture', 'From your phone or the site', 'PICTURE'], ['Picture and caption', '', `<figure>${IMG}<figcaption>A caption.</figcaption></figure>`], ['Slideshow', '', '%SLIDES%'], ['Video', 'YouTube or Vimeo', 'VIDEO'], ['List', '', '<ul><li>First</li><li>Second</li></ul>'], ['Two columns', '', `<div class="cols two"><div>${P}</div><div>${P}</div></div>`], ['Three columns', '', `<div class="cols three"><div>${P}</div><div>${P}</div><div>${P}</div></div>`], ['Card', 'A box', `<div class="card"><h3>Heading</h3>${P}</div>`], ['Quote', '', '<blockquote>Something worth repeating.</blockquote>'], ['Question', 'Tap to open', '<div class="faq"><details><summary>A question?</summary><p>The answer.</p></details></div>'], ['Table', '', '<div class="scroll" tabindex="0" role="region" aria-label="Table"><table><thead><tr><th>Heading</th><th>Heading</th></tr></thead><tbody><tr><td>Cell</td><td>Cell</td></tr><tr><td>Cell</td><td>Cell</td></tr></tbody></table></div>'], ['Line', '', '<hr>'], ['Space', '', '<div class="space"></div>'], ['Code', 'Paste any HTML', 'CODE']];
  const slides = () => `<div class="slides" role="region" aria-roledescription="slideshow" aria-label="Slideshow" data-seconds="5"><div class="track" tabindex="0">${`<figure class="slide">${IMG}<figcaption>A caption.</figcaption></figure>`.repeat(3)}</div></div>`;
  const make = html => { const t = doc().createElement('template'); t.innerHTML = html.replace('%SLIDES%', slides()); return [...t.content.childNodes].filter(n => n.nodeType === 1); };
  const place = (els, isSection) => {
    const spot = now && !now.closest('header.top,footer') ? now : null; change(() => {
      if (isSection) { const s = spot?.closest('main > *'); s ? s.after(...els) : main().append(...els); return; }
      let at = spot; if (!at) { let s = parts(main().lastElementChild || main()).pop(); if (!s) { s = make(band(''))[0]; main().append(s); } (s.querySelector('.wrap') || s).append(...els); return; }
      if (at.matches('main > *')) { (at.querySelector('.wrap') || at).append(...els); return; }
      if (at.matches('a.shot,img') && at.closest('figure')) at = at.closest('figure'); if (at.matches('a.btn')) at = at.parentElement; const w = at.closest('.slides,.scroll,.faq,ul,ol,dl'); if (w && !w.contains(els[0])) at = w; at.after(...els);
    }); dress(); const e = els[0]; select(isText(e) ? e : e, null); e.scrollIntoView({ block: 'center' }); setTimeout(grip, 50);
  };
  const addSheet = () => {
    const go = (html, sec) => { if (html === 'PICTURE') return pictureSheet('add'); if (html === 'VIDEO') return videoSheet(); if (html === 'CODE') return codeSheet('add'); closeSheet(); place(make(html), sec); };
    const list = (l, sec) => h('div', { class: 'pick' }, l.map(([t, s, html]) => btn([t, s && h('small', {}, s)].filter(Boolean), () => go(html, sec))));
    sheet('Add', [h('p', {}, now ? `New things go right after the ${label(now).toLowerCase()} you picked.` : 'Tap something on the page first to choose where it goes. Otherwise it goes at the end.'), clip && row(btn('Paste what you copied', () => { closeSheet(); place(make(clip), /^<section/.test(clip)); }, { class: 'main' })), h('h3', {}, 'Pieces'), list(BLOCKS), h('h3', {}, 'Whole sections'), list(SECTIONS, true)]);
  };
  const videoSheet = () => { const i = h('input', { placeholder: 'https://www.youtube.com/watch?v=...' }); sheet('Add a video', [field('Link to the video', i, 'YouTube and Vimeo can set cookies on visitors. Your privacy page says the site has none, so update it if you add a video.'), row(btn('Add it', () => { const y = i.value.match(/(?:v=|youtu\.be\/|shorts\/|embed\/)([\w-]{11})/), v = i.value.match(/vimeo\.com\/(\d+)/), u = y ? 'https://www.youtube-nocookie.com/embed/' + y[1] : v ? 'https://player.vimeo.com/video/' + v[1] + '?dnt=1' : ''; if (!u) return say("That doesn't look like a YouTube or Vimeo link."); closeSheet(); place(make(`<div class="video"><iframe src="${u}" title="Video" loading="lazy" allowfullscreen></iframe></div>`)); }, { class: 'main' }))]); i.focus(); };

  // ----- Links
  const pageOptions = () => [...pages].filter(([, v]) => v.now).map(([p]) => ['/' + p, name(p)]).sort((a, b) => a[1].localeCompare(b[1]));
  let saved; const linkSheet = () => {
    if (!now) return; const s = doc().getSelection(); saved = s.rangeCount ? s.getRangeAt(0).cloneRange() : null;
    let a = now.matches('a') ? now : now.closest('a') || (saved && (n => (n.nodeType === 1 ? n : n.parentElement)?.closest('a'))(saved.startContainer)); if (a && !now.contains(a) && !a.contains(now)) a = null;
    const some = saved && !saved.collapsed; if (!a && !some && !now.matches('img')) return say('Select the words you want to link first.');
    const i = h('input', { value: a?.getAttribute('href') || '', placeholder: 'https://... or pick a page' }), tab = h('input', { type: 'checkbox', checked: a?.target === '_blank' });
    const ok = u => { u = u.trim(); if (/^[\w.+-]+@[\w-]+\.\w/.test(u)) u = 'mailto:' + u; else if (/^[\w-]+(\.[\w-]+)+/.test(u)) u = 'https://' + u; if (!/^(\/|#|https?:|mailto:|tel:)/i.test(u)) return say('Use a web address, an email address or one of your pages.');
      change(() => { if (!a) { if (now.matches('img')) { a = doc().createElement('a'); now.replaceWith(a); a.append(now); } else { a = doc().createElement('a'); a.append(saved.extractContents()); saved.insertNode(a); } } a.setAttribute('href', u); if (tab.checked) { a.target = '_blank'; a.rel = 'noopener'; } else { a.removeAttribute('target'); a.removeAttribute('rel'); } }); closeSheet(); };
    sheet('Link', [field('Where it goes', i), field('Or one of your pages', choose([['', 'Choose a page'], ...pageOptions()], '', v => { if (v) i.value = v; })), h('label', { class: 'tick f' }, tab, 'Open in a new tab'), row(btn('Save link', () => ok(i.value), { class: 'main' }), a && !now.matches('.btn') && btn('Remove link', () => { change(() => a.matches('.shot') ? a.setAttribute('href', a.querySelector('img').getAttribute('src')) : a.replaceWith(...a.childNodes)); closeSheet(); }))]);
  };

  // ----- Pictures
  const upload = async list => {
    const out = []; for (const f of list) { try {
      if (/svg|gif/.test(f.type)) { const b = new Uint8Array(await f.arrayBuffer()); out.push(await put(b, f.type.includes('svg') ? 'svg' : 'gif', f.name)); continue; }
      // Shrinks photos and drops hidden details, such as where they were taken.
      const m = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 1800 / Math.max(m.width, m.height)), c = h('canvas', {}); c.width = Math.round(m.width * k); c.height = Math.round(m.height * k); const x = c.getContext('2d'), png = f.type === 'image/png' || f.type === 'image/webp'; x.drawImage(m, 0, 0, c.width, c.height);
      let b = await new Promise(ok => c.toBlob(ok, 'image/webp', .85)), ext = 'webp'; if (b.type !== 'image/webp') { b = await new Promise(ok => c.toBlob(ok, png ? 'image/png' : 'image/jpeg', .87)); ext = png ? 'png' : 'jpg'; }
      out.push({ ...await put(new Uint8Array(await b.arrayBuffer()), ext, f.name), w: c.width, h: c.height });
    } catch { say(`${f.name} couldn't be read as a picture.`); } } return out;
  };
  const put = async (bytes, ext, was) => { let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192)); const stem = was.replace(/\.\w+$/, '').toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '').slice(0, 40) || 'picture'; let p = `img/${stem}.${ext}`, n = 2; while (tree.has(p) || files.get(p)) p = `img/${stem}-${n++}.${ext}`; files.set(p, { b64: btoa(s), url: URL.createObjectURL(new Blob([bytes], { type: ext === 'svg' ? 'image/svg+xml' : 'image/' + (ext === 'jpg' ? 'jpeg' : ext) })) }); return { p, w: 0, h: 0 }; };
  const picFiles = () => [...new Set([...tree.keys(), ...files.keys()])].filter(p => /^img\/.+\.(webp|jpe?g|png|gif|svg|avif)$/i.test(p) && files.get(p) !== null).sort((a, b) => (files.has(b) - files.has(a)) || a.localeCompare(b));
  const srcOf = p => files.get(p)?.url || '/' + p;
  const measure = p => new Promise(ok => { const i = new Image(); i.onload = () => ok({ p, w: i.naturalWidth, h: i.naturalHeight }); i.onerror = () => ok({ p, w: 0, h: 0 }); i.src = srcOf(p); });
  let after = null; const pick = then => { after = then; $('file').click(); };
  $('file').addEventListener('change', async () => { const l = [...$('file').files]; $('file').value = ''; if (!l.length) return; say('Getting your picture ready...', true); step(); const got = await upload(l); say(''); dress(); keep(); draw(); if (got.length) after?.(got); });
  const setPic = (img, { p, w, h: hh }) => { const a = img.closest('a.shot'), old = img.getAttribute('src'); img.setAttribute('src', '/' + p); if (w) { img.setAttribute('width', w); img.setAttribute('height', hh); } img.removeAttribute('srcset'); img.closest('picture')?.querySelectorAll('source').forEach(x => x.remove()); a?.removeAttribute('data-show'); if (a && a.getAttribute('href') === old) a.setAttribute('href', '/' + p); };
  const pictureSheet = mode => {
    const use = async got => {
      if (mode === true && now) { const i = now.matches('img') ? now : now.querySelector('img'); change(() => { setPic(i, got[0]); i.alt = ''; }); altSheet(); }
      else if (mode === 'slides') { change(() => { const t = now.closest('.slides').querySelector('.track'); for (const g of got) { const f = make(`<figure class="slide">${IMG}<figcaption>A caption.</figcaption></figure>`)[0]; setPic(f.querySelector('img'), g); t.append(f); } }); slideSheet(); }
      else if (mode === 'add') { closeSheet(); place(got.map(g => { const e = make(IMG)[0]; setPic(e.querySelector('img'), g); e.style.margin = '1rem 0'; return e; })); altSheet(); }
      else if (typeof mode === 'function') mode(got[0]); else pictureSheet();
    };
    const all = [...pages.values()].map(v => v.now || '').join(' ') + theme;
    sheet(mode ? 'Choose a picture' : 'Pictures', [row(btn('Upload from this device', () => pick(use), { class: 'main' })), h('h3', {}, 'On your site'), h('div', { class: 'pick' }, picFiles().map(p => btn([h('img', { src: srcOf(p), alt: '', loading: 'lazy' }), h('small', {}, p.slice(4))], async () => { if (mode) return use([await measure(p)]);
      const used = all.includes('/' + p); sheet(p.slice(4), [h('img', { src: srcOf(p), alt: '', style: 'max-height:14rem;margin-bottom:1rem' }), h('p', {}, used ? 'This picture is used on your site.' : "This picture isn't used on any page."), row(btn('Back', () => pictureSheet()), btn('Delete', () => { if (used && !confirm('This picture is on a page. Delete it anyway?')) return; step(); if (tree.has(p)) files.set(p, null); else files.delete(p); keep(); draw(); pictureSheet(); }, { class: 'danger' }))]); })))]);
  };
  const altSheet = () => { const i = now?.matches('img') ? now : now?.querySelector('img'); if (!i) return; sheet('Describe the picture', [field('What does it show?', input(i.alt, live1(v => { i.alt = v; }), { placeholder: 'A teacher helping two students' }), "This is read aloud to people who can't see it, and search engines use it too."), row(btn('Done', closeSheet, { class: 'main' }))]); };
  const slideSheet = () => {
    const box = now?.closest('.slides'); if (!box) return; const t = box.querySelector('.track'), list = [...t.children].filter(e => e.matches('.slide')), see = s => { t.scrollLeft = s.offsetLeft - list[0].offsetLeft; };
    sheet('Slides', [row(btn('+ Add pictures', () => pictureSheet('slides'), { class: 'main' })), field('Seconds on each slide', choose([['3', '3'], ['4', '4'], ['5', '5'], ['7', '7'], ['10', '10'], ['0', "Don't move by itself"]], box.dataset.seconds || '5', v => change(() => { box.dataset.seconds = v; }))),
      list.map((s, i) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => { see(s); select(s.querySelector('figcaption') || s); } }, `${i + 1}. ${(s.querySelector('figcaption')?.textContent || 'No caption').slice(0, 60)}`), h('div', { class: 'row' }, btn('↑', () => { if (!i) return; change(() => list[i - 1].before(s)); slideSheet(); }, { 'aria-label': 'Earlier', disabled: !i }), btn('↓', () => { change(() => list[i + 1].after(s)); slideSheet(); }, { 'aria-label': 'Later', disabled: i === list.length - 1 }), btn('✕', () => { select(box); change(() => s.remove()); slideSheet(); }, { 'aria-label': 'Remove this slide' }))))], slideSheet);
  };

  // ----- Style
  const SW = [['', 'None'], ['var(--paper)', 'Paper'], ['#ffffff', 'White'], ['var(--sage)', 'Sage'], ['var(--green)', 'Green'], ['var(--rust)', 'Rust'], ['var(--ink)', 'Ink']];
  const colors = (t, prop, extra) => { const cur = now.style.getPropertyValue(prop), css = c => { const p = h('i', { style: 'color:' + c }); document.body.append(p); const m = getComputedStyle(p).color.match(/\d+/g); p.remove(); return '#' + m.slice(0, 3).map(x => (+x).toString(16).padStart(2, '0')).join(''); }; const set = v => change(() => { v ? now.style.setProperty(prop, v) : now.style.removeProperty(prop); extra?.(v); }); return h('div', { class: 'f' }, h('label', {}, t), row(SW.map(([v, n]) => btn(v ? '' : '✕', () => { set(v); styleSheet(); }, { class: 'swatch', style: v && `background:${v}`, 'aria-label': n, title: n, 'aria-pressed': String(cur === v) })), h('input', { type: 'color', value: css(cur || '#21483d'), 'aria-label': 'Any color', oninput: e => live1(v => { now.style.setProperty(prop, v); extra?.(v); })(e.target.value) }))); };
  const slider = (t, prop, min, max, unit, stepBy = 1, props = [prop]) => { const c = parseFloat(now.style.getPropertyValue(props[0])), g = parseFloat(getComputedStyle(now).getPropertyValue(props[0])) / (unit === 'rem' ? 16 : 1); const o = h('span', {}, isNaN(c) ? 'Automatic' : c + unit); const i = h('input', { type: 'range', min, max, step: stepBy, value: String(isNaN(c) ? (isNaN(g) ? min : g) : c), oninput: e => { o.textContent = e.target.value + unit; live1(v => props.forEach(p => now.style.setProperty(p, v + unit)))(e.target.value); } }); i.id = 'f' + ++ids; return h('div', { class: 'f' }, h('label', { for: i.id }, t + ': ', o), h('div', { class: 'row tight' }, i, btn('Reset', () => { change(() => props.forEach(p => now.style.removeProperty(p))); styleSheet(); }))); };
  const pickOne = (t, opts, cur, on) => h('div', { class: 'f' }, h('label', {}, t), row(opts.map(([v, n]) => btn(n, () => { on(v); styleSheet(); }, { 'aria-pressed': String(cur === v) }))));
  const cls = (all, v) => change(() => { now.classList.remove(...all); if (v) now.classList.add(...v.split(' ')); });
  const css = (p, v) => change(() => v ? now.style.setProperty(p, v) : now.style.removeProperty(p));
  const retag = tag => { const n = doc().createElement(tag), e = now; change(() => { for (const a of e.attributes) if (!/^(contenteditable|spellcheck)$/.test(a.name)) n.setAttribute(a.name, a.value); if (tag !== 'p') n.classList.remove('lead', 'small'); n.append(...e.childNodes); e.replaceWith(n); }); select(n); };
  const styleSheet = () => {
    if (!now) return; const e = now, text = isText(e), sec = e.matches('main > section'), grid = e.matches('.cols,.split,.story,.hero,.wide'), pic = e.matches('a.shot,img'), out = [];
    if (/^(P|H[1-4])$/.test(e.tagName) && text) out.push(pickOne('Kind of text', [['h1', 'Title'], ['h2', 'Heading'], ['h3', 'Small heading'], ['lead', 'Large text'], ['p', 'Text'], ['small', 'Small text']], e.tagName === 'P' ? (e.matches('.lead') ? 'lead' : e.matches('.small') ? 'small' : 'p') : e.tagName.toLowerCase(), v => { if (/^h/.test(v)) return retag(v); if (e.tagName !== 'P') retag('p'); cls(['lead', 'small'], v === 'p' ? '' : v); }));
    if (e.matches('a.btn')) out.push(pickOne('Button', [['', 'Filled'], ['line', 'Outline']], e.matches('.line') ? 'line' : '', v => cls(['line'], v)));
    if (grid && !e.matches('.hero')) out.push(pickOne('Columns', [['1', '1'], ['2', '2'], ['3', '3'], ['4', '4']], (e.style.gridTemplateColumns.match(/minmax\((\d+)/) || [])[1] === '1' ? '1' : e.matches('.four') ? '4' : e.matches('.three') ? '3' : e.matches('.two') ? '2' : '', v => change(() => { e.classList.remove('two', 'three', 'four', 'split', 'story', 'flip', 'wide'); e.classList.add('cols'); e.style.removeProperty('grid-template-columns'); if (v !== '1') e.classList.add({ 2: 'two', 3: 'three', 4: 'four' }[v]); }))), pickOne('Line up', [['', 'Top'], ['center', 'Middle'], ['end', 'Bottom']], e.style.alignItems, v => css('align-items', v)), row(btn('Swap sides', () => change(() => e.append(e.firstElementChild))));
    if (sec) out.push(pickOne('Section color', [['', 'Paper'], ['sage', 'Sage'], ['dark', 'Green']], e.matches('.dark') ? 'dark' : e.matches('.sage') ? 'sage' : '', v => { cls(['sage', 'dark'], v); e.style.removeProperty('background-color'); done(); }));
    if (!pic) out.push(pickOne('Line up text', [['', 'Automatic'], ['left', 'Left'], ['center', 'Center'], ['right', 'Right']], e.style.textAlign, v => css('text-align', v)));
    if (!pic && !sec) out.push(slider('Text size', 'font-size', .8, 6, 'rem', .05), colors('Text color', 'color'));
    if (sec) out.push(colors('Text color', 'color'));
    if (!pic) out.push(colors('Background', 'background-color', v => { if (v && !sec && !e.style.padding && !e.style.paddingTop) { e.style.padding = '1rem'; } }));
    if (sec || e.matches('.card')) out.push(h('div', { class: 'f' }, h('label', {}, 'Background picture'), row(btn('Choose', () => pictureSheet(g => { change(() => { e.style.background = `linear-gradient(#0008, #0008), url("/${g.p}") center / cover`; e.classList.add('dark'); }); say('Added, with a dark tint so the words stay readable.'); styleSheet(); })), /url\(/.test(e.style.background) && btn('Remove', () => { css('background', ''); styleSheet(); }))));
    out.push(h('h3', {}, 'Size and space'), slider('Space above', sec ? 'padding-top' : 'margin-top', 0, sec ? 14 : 8, 'rem', .25), slider('Space below', sec ? 'padding-bottom' : 'margin-bottom', 0, sec ? 14 : 8, 'rem', .25));
    if (!sec) out.push(slider('Width', 'max-width', 10, 100, '%'), pickOne('Position', [['', 'Left'], ['auto', 'Center']], e.style.marginLeft, v => change(() => { v ? (e.style.marginLeft = e.style.marginRight = v) : (e.style.removeProperty('margin-left'), e.style.removeProperty('margin-right')); if (v && getComputedStyle(e).display === 'inline-block') e.style.display = 'table'; })));
    if (!text) out.push(slider('Space inside', 'padding', 0, 6, 'rem', .25)); if (grid) out.push(slider('Gap between', 'gap', 0, 8, 'rem', .25)); if (sec) out.push(slider('Height', 'min-height', 0, 100, 'vh', 5));
    if (!sec) out.push(slider('Round corners', 'border-radius', 0, 60, 'px'), pickOne('Border', [['', 'Automatic'], ['none', 'None'], ['1px solid var(--line)', 'Thin'], ['3px solid currentColor', 'Thick']], e.style.border, v => css('border', v)), pickOne('Shadow', [['', 'Automatic'], ['none', 'None'], ['0 10px 30px #21483d40', 'Soft'], ['0 18px 60px #21483d73', 'Strong']], e.style.boxShadow, v => css('box-shadow', v)));
    if (pic) { const i = e.matches('img') ? e : e.querySelector('img'), r = i.style.aspectRatio.replace(/\s/g, ''); out.push(pickOne('Crop', [['', 'Whole'], ['1/1', 'Square'], ['4/3', 'Wide'], ['16/9', 'Wider'], ['3/4', 'Tall']], r, v => change(() => { if (v) { i.style.aspectRatio = v; i.style.objectFit = 'cover'; } else { i.style.removeProperty('aspect-ratio'); i.style.removeProperty('object-fit'); } }))); if (r) out.push(pickOne('Keep in view', [['top', 'Top'], ['center', 'Middle'], ['bottom', 'Bottom']], i.style.objectPosition || 'center', v => change(() => { i.style.objectPosition = v; }))); }
    out.push(h('h3', {}, 'Where it shows'), pickOne('Show on', [['', 'Everything'], ['no-phone', 'Computers only'], ['only-phone', 'Phones only']], e.matches('.no-phone') ? 'no-phone' : e.matches('.only-phone') ? 'only-phone' : '', v => cls(['no-phone', 'only-phone'], v)), row(btn('Clear all styles', () => { change(() => e.removeAttribute('style')); styleSheet(); })));
    sheet(`Style: ${label(e).toLowerCase()}`, out, styleSheet);
  };

  // ----- Code
  const codeSheet = mode => {
    const add = mode === 'add', all = !now && !add, t = h('textarea', { class: 'code', spellcheck: false, 'aria-label': 'HTML' }); t.value = add ? '' : all ? source() : clean(now).outerHTML;
    sheet(add ? 'Add code' : all ? 'Code for the whole page' : `Code: ${label(now).toLowerCase()}`, [t, h('p', {}, add ? 'Paste HTML, such as an embed or a form from another service.' : 'Change the HTML, then press Use this.'), row(btn('Use this', async () => {
      if (all) { if (!/<main[\s>]/.test(t.value) || !PART.header.test(t.value) || !PART.footer.test(t.value)) return say('The page needs its menu, main part and footer.'); before(); const p = page; pages.get(p).now = t.value; page = null; await open(p); take(); keep(); draw(); return closeSheet(); }
      const els = make(t.value); if (!els.length) return say('That has no HTML in it.'); if (add) { closeSheet(); return place(els, els[0].matches('section')); } const e = now; change(() => e.replaceWith(...els)); dress(); select(els[0]); closeSheet();
    }, { class: 'main' }), !add && !all && btn('Copy for another page', () => { clip = clean(now).outerHTML; say('Copied. Open any page, press Add, then Paste.'); }))]);
  };

  // ----- Sections
  const sectionSheet = () => { const l = parts(main().firstElementChild || main()).filter(e => e.parentElement === main());
    sheet('Sections on this page', [row(btn('+ Add a section', addSheet, { class: 'main' })), l.map((s, i) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => { select(s); s.scrollIntoView({ block: 'start' }); } }, (s.querySelector('h1,h2,h3')?.textContent || s.textContent.trim().slice(0, 40) || 'Empty section')), h('div', { class: 'row' }, btn('↑', () => { change(() => l[i - 1].before(s)); sectionSheet(); }, { 'aria-label': 'Move up', disabled: !i }), btn('↓', () => { change(() => l[i + 1].after(s)); sectionSheet(); }, { 'aria-label': 'Move down', disabled: i === l.length - 1 }), btn('✕', () => { if (now && s.contains(now)) select(null); change(() => s.remove()); sectionSheet(); say('Removed. Use Undo to bring it back.'); }, { 'aria-label': 'Remove' }))))], sectionSheet); };

  // ----- Pages
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const slugOf = s => s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').split('/').map(x => x.replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')).filter(Boolean).join('/') + '/';
  const meta = (html, n, v) => html.replace(new RegExp(`(<meta (?:name|property)="${n}" content=")[^"]*(")`), (_, a, b) => a + esc(v) + b);
  const setHead = (p, { title, desc, hide }) => { let s = pages.get(p).now; if (title) { s = s.replace(/<title>[\s\S]*?<\/title>/, () => `<title>${esc(title)}</title>`); s = meta(s, 'og:title', title); } if (desc !== undefined) { s = meta(s, 'description', desc); s = meta(s, 'og:description', desc); } if (hide !== undefined) { s = s.replace(/\n?<meta name="robots"[^>]*>/, ''); if (hide) s = s.replace(/<title>/, '<meta name="robots" content="noindex">\n<title>'); } const u = SITE + p; s = s.replace(/(<link rel="canonical" href=")[^"]*/, '$1' + u); s = meta(s, 'og:url', u); pages.get(p).now = s; };
  const pageSheet = () => { take(); const l = [...pages].filter(([, v]) => v.now).sort((a, b) => a[0].localeCompare(b[0]));
    sheet('Pages', [row(btn('+ New page', newPage, { class: 'main' })), l.map(([p, v]) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: async () => { closeSheet(); await open(p); } }, name(p), h('small', {}, '/' + p + (v.was === null ? ' · new' : v.now !== v.was ? ' · changed' : ''))), h('div', { class: 'row' }, btn('Settings', () => pageSettings(p)))))]); };
  const newPage = () => { const n = h('input', { placeholder: 'Events' }), from = choose([['', 'A blank page'], ...pageOptions().map(([p, t]) => [p.slice(1) || '~', 'A copy of ' + t])], '', () => {}), inMenu = h('input', { type: 'checkbox' });
    sheet('New page', [field('Name', n), field('Start from', from), h('label', { class: 'tick f' }, inMenu, 'Put it in the menu'), row(btn('Make the page', async () => { const t = n.value.trim(), p = slugOf(t); if (p === '/') return say('Give the page a name.'); if (/^(demos|edit|img|fonts|files|og)\//.test(p) || live(p)) return say('That address is taken. Try another name.'); before();
      const src = pages.get(from.value === '~' ? '' : from.value || (live('about/') ? 'about/' : '')).now; let s = src; if (!from.value) s = s.replace(/<main[\s\S]*<\/main>/, () => `<main id="main">\n<section class="page"><div class="wrap"><h1>${esc(t)}</h1><p class="lead">What this page is about.</p></div></section>\n<section class="band"><div class="wrap"><h2>First section</h2><p>Write something here.</p></div></section>\n</main>`).replace(/<script type="application\/ld\+json">[\s\S]*?<\/script>/g, '');
      pages.set(p, { was: pages.get(p)?.was ?? null, now: s }); setHead(p, { title: `${t} | Sean Solves`, desc: '' }); closeSheet(); await open(p); if (inMenu.checked) { const a = doc().createElement('a'); a.href = '/' + p; a.setAttribute('href', '/' + p); a.textContent = t; doc().querySelector('.top nav').append(a); } done(); say("Your new page is ready to fill in. It isn't live until you publish."); }, { class: 'main' }))]); n.focus(); };
  const pageSettings = p => { const s = pages.get(p).now, get = n => new DOMParser().parseFromString(s, 'text/html').querySelector(`meta[name="${n}"]`)?.content || '', t = h('input', { value: new DOMParser().parseFromString(s, 'text/html').title }), d = h('textarea', { style: 'min-height:4.5rem' }), a = h('input', { value: p.replace(/\/$/, ''), disabled: p === '' }), hide = h('input', { type: 'checkbox', checked: /noindex/.test(get('robots')) }); d.value = get('description');
    sheet('Settings: ' + name(p), [field('Title, for browser tabs and search results', t), field('Description, for search results', d), field('Address: seansolves.com/', a, p ? 'If you change it, the old address will send people to the new one.' : ''), h('label', { class: 'tick f' }, hide, 'Hide from search engines'), row(btn('Save settings', async () => { before(); let q = p; const want = p && slugOf(a.value); if (p && want !== p) { if (want === '/' || live(want) || /^(demos|edit|img|fonts|files|og)\//.test(want)) return say("That address can't be used."); q = want; rename(p, q); } setHead(q, { title: t.value.trim(), desc: d.value.trim(), hide: hide.checked }); const cur = page === p ? q : page; page = null; await open(cur); keep(); draw(); pageSheet(); say('Saved. Publish to make it live.'); }, { class: 'main' }), btn('Open', () => { closeSheet(); open(p); }), p && btn('Delete page', async () => { take(); const links = [...pages].filter(([k, v]) => k !== p && v.now?.replace(PART.header, '').replace(PART.footer, '').includes(`href="/${p}`)).map(([k]) => name(k)), inMenu = [...pages.values()].some(v => v.now?.match(PART.header)?.[0].includes(`href="/${p}"`)); if (!confirm(`Delete ${name(p)}?${links.length ? ` These pages link to it: ${links.join(', ')}.` : ''}${inMenu ? ' It is also in your menu, and will be taken out.' : ''}`)) return; before(); const v = pages.get(p); v.was === null ? pages.delete(p) : v.now = null; if (page === p) { page = null; await open(''); } doc().querySelectorAll(`.top a[href="/${p}"], footer a[href="/${p}"]`).forEach(x => (x.closest('li') || x).remove()); done(); pageSheet(); }, { class: 'danger' }))]); };
  const rename = (p, q) => { take(); const v = pages.get(p); for (const [, x] of pages) if (x.now) x.now = x.now.split(`href="/${p}`).join(`href="/${q}`); pages.set(q, { was: null, now: v.now }); if (v.was === null) pages.delete(p); else v.now = null, files.set('~' + p, { text: `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><title>Moved</title><meta name="robots" content="noindex"><link rel="canonical" href="${SITE}${q}"><meta http-equiv="refresh" content="0;url=/${q}"></head><body><p>This page moved to <a href="/${q}">its new address</a>.</p></body></html>\n` }); };

  // ----- Menu
  const menuSheet = () => { const top = doc().querySelector('.top'), nav = top.querySelector('nav'), links = [...nav.children].filter(e => e.tagName === 'A'), talk = top.querySelector('.wrap > a.btn'), drop1 = nav.querySelector('details');
    const line = (a, l, i, big) => { const t = big ? [...a.childNodes].find(n => n.nodeType === 3) || a.insertBefore(doc().createTextNode(''), a.firstChild) : null, sm = a.querySelector('span'); return h('div', { class: 'item edit' }, input(big ? t.data : a.textContent, live1(v => { big ? t.data = v : a.textContent = v; }), { 'aria-label': 'Words' }), big && input(sm?.textContent || '', live1(v => { if (sm) sm.textContent = v; }), { 'aria-label': 'Short description' }), input(a.getAttribute('href'), live1(v => a.setAttribute('href', v)), { 'aria-label': 'Where it goes', list: 'pagelist' }), h('div', { class: 'row' }, btn('↑', () => { change(() => l[i - 1].before(a)); menuSheet(); }, { disabled: !i, 'aria-label': 'Move up' }), btn('↓', () => { change(() => l[i + 1].after(a)); menuSheet(); }, { disabled: i === l.length - 1, 'aria-label': 'Move down' }), btn('✕', () => { change(() => a.remove()); menuSheet(); }, { 'aria-label': 'Remove' }))); };
    const groups = drop1 ? [...drop1.querySelectorAll('.menu > .wrap > div')] : [];
    sheet('Menu', [h('datalist', { id: 'pagelist' }, pageOptions().map(([v, t]) => h('option', { value: v }, t))), h('p', {}, 'The menu is the same on every page.'), h('h3', {}, 'Links'), links.map((a, i) => line(a, links, i)), row(btn('+ Add a link', () => { change(() => { const a = doc().createElement('a'); a.setAttribute('href', '/'); a.textContent = 'New link'; nav.append(a); }); menuSheet(); })), talk && [h('h3', {}, 'Button'), h('div', { class: 'item edit' }, input(talk.textContent, live1(v => { talk.textContent = v; }), { 'aria-label': 'Words' }), input(talk.getAttribute('href'), live1(v => talk.setAttribute('href', v)), { 'aria-label': 'Where it goes', list: 'pagelist' }))],
      groups.map((g, gi) => { const p = g.querySelector('p'), l = [...g.querySelectorAll('a')]; return [h('h3', {}, p ? 'Drop-down: ' + p.textContent : 'Drop-down: last column'), p && field('Column name', input(p.textContent, live1(v => { p.textContent = v; }))), l.map((a, i) => line(a, l, i, !!a.querySelector('span'))), p && row(btn('+ Add a link here', () => { change(() => { const a = doc().createElement('a'); a.setAttribute('href', '/'); a.innerHTML = 'New link<span>What it is</span>'; g.append(a); }); menuSheet(); }), btn('Remove this column', () => { change(() => g.remove()); menuSheet(); }))]; }), drop1 && row(btn('+ Add a column', () => { change(() => { const g = doc().createElement('div'); g.innerHTML = '<p>New column</p>'; drop1.querySelector('.menu > .wrap').insertBefore(g, groups[groups.length - 1] || null); }); menuSheet(); }))].flat(3)); };

  // ----- Design
  const get = v => theme.match(new RegExp(`--${v}:\\s*([^;]+);`))?.[1].trim();
  const setVar = (v, x) => { theme = theme.replace(new RegExp(`\\n\\s*--${v}:[^;]*;`), ''); if (x) theme = theme.replace(':root {', () => `:root {\n  --${v}: ${x};`); dress(); };
  const DEF = { green: '#21483D', sage: '#CBD8CF', paper: '#F7F5EE', ink: '#222B27', rust: '#BB603A', line: '#cdd2c7' };
  const FONTS = [['Newsreader', 'Newsreader, Georgia, serif'], ['Lora', 'Lora, Georgia, serif'], ['Source Serif', '"Source Serif", Georgia, serif'], ['Fraunces', 'Fraunces, Georgia, serif'], ['Libre Franklin', 'Franklin, system-ui, sans-serif'], ['Source Sans', '"Source Sans", system-ui, sans-serif'], ['Work Sans', '"Work Sans", system-ui, sans-serif'], ['Nunito Sans', '"Nunito Sans", system-ui, sans-serif'], ['Inter', 'Inter, system-ui, sans-serif'], ['Oswald', 'Oswald, Impact, sans-serif']];
  const designSheet = () => { const mark1 = '/* Your own CSS */\n', own = theme.includes(mark1) ? theme.split(mark1)[1] : '', t = h('textarea', { class: 'code', spellcheck: false, 'aria-label': 'Your own CSS', style: 'min-height:8rem' }); t.value = own;
    const range = (n, v, min, max, by, unit, def) => { const c = parseFloat(get(v) ?? def), o = h('span', {}, c + unit); return field(n, h('div', { class: 'row tight' }, h('input', { type: 'range', min, max, step: by, value: String(c), 'aria-label': n, oninput: e => { o.textContent = e.target.value + unit; live1(x => setVar(v, x + unit))(e.target.value); } }), o)); };
    sheet('Design', [h('p', {}, 'These change every page at once.'), h('h3', {}, 'Colors'), h('div', { class: 'pick' }, [['green', 'Main color'], ['sage', 'Soft background'], ['paper', 'Page background'], ['ink', 'Text'], ['rust', 'Accent'], ['line', 'Thin lines']].map(([v, n]) => h('div', {}, field(n, h('input', { type: 'color', value: (get(v) || DEF[v]).toLowerCase(), oninput: e => live1(x => setVar(v, x))(e.target.value) }))))), h('h3', {}, 'Fonts'), field('Headings', choose(FONTS.map(([n, f]) => [f, n]), get('serif') || FONTS[0][1], v => change(() => setVar('serif', v)))), field('Text', choose(FONTS.map(([n, f]) => [f, n]), get('body') || FONTS[4][1], v => change(() => setVar('body', v)))), h('h3', {}, 'Sizes'), range('Text size', 'size', .85, 1.3, .05, '', 1), range('Heading size', 'head', .7, 1.5, .05, '', 1), range('Page width', 'wide', 50, 100, 2, 'rem', 72), range('Button and card corners', 'round', 0, 2, .125, 'rem', .25),
      h('h3', {}, 'Your own CSS'), t, row(btn('Use this CSS', () => { change(() => { theme = theme.split(mark1)[0].trimEnd() + '\n' + (t.value.trim() ? mark1 + t.value.trim() + '\n' : ''); dress(); }); say('Applied. Publish to make it live.'); }, { class: 'main' }), btn('Reset the design', () => { if (confirm('Put colors, fonts and sizes back to the originals?')) { change(() => { theme = ':root {\n}\n'; dress(); }); designSheet(); } }))]); };

  // ----- History
  const historySheet = async () => { sheet('History', [h('p', {}, 'Loading...')]); try {
    const file = ROOT + toFile(page), [mine, all] = await Promise.all([api(`/commits?sha=${BRANCH}&per_page=25&path=${encodeURIComponent(file)}`), api(`/commits?sha=${BRANCH}&per_page=15&path=${encodeURIComponent(ROOT)}`)]);
    const when = c => new Date(c.commit.author.date).toLocaleString([], { month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' }), title = c => c.commit.message.split('\n')[0];
    sheet('History', [h('p', {}, `Earlier versions of ${name(page)}. Bringing one back doesn't publish it, so you can look first.`), mine.map((c, i) => h('div', { class: 'item' }, h('div', { class: 'grow' }, when(c), h('small', {}, title(c))), h('div', { class: 'row' }, i ? btn('Bring back', async () => { try { const s = decode((await api(`/contents/${file}?ref=${c.sha}`)).content); before(); const p = page, cur = pages.get(p).now; let n = s; for (const t of ['header', 'footer']) { const x = cur.match(PART[t])?.[0]; if (x) n = swap(n, t, x); } if (!/theme\.css/.test(n)) n = n.replace(/<head>[\s\S]*?<\/head>/, () => cur.match(/<head>[\s\S]*?<\/head>/)[0]).replace(/<script>[\s\S]*?<\/script>\s*(?=<\/body>)/, ''); pages.get(p).now = n; page = null; await open(p); take(); keep(); draw(); closeSheet(); say(`This is the version from ${when(c)}. Publish to keep it, or press Undo.`); } catch (e) { say(e.message); } }) : h('small', {}, 'Live now')))), h('h3', {}, 'Everything published lately'), all.map(c => h('div', { class: 'item' }, h('div', { class: 'grow' }, when(c), h('small', {}, title(c)))))]); } catch (e) { sheet('History', [h('p', {}, e.message)]); } };

  // ----- Later, drafts, short links and the checkup
  const showTime = ref => new Date(ref.replace(/^\w+\//, '').replace(/T(\d\d)-(\d\d)$/, 'T$1:$2Z')).toLocaleString([], { weekday: 'short', month: 'short', day: 'numeric', hour: 'numeric', minute: '2-digit' });
  const laterSheet = () => { const t = h('input', { type: 'datetime-local' }), d = new Date(Date.now() + 864e5); d.setMinutes(0); t.value = new Date(d - d.getTimezoneOffset() * 6e4).toISOString().slice(0, 16);
    sheet('Publish later', [field('When', t, 'In your time. It goes live within about 15 minutes of this.'), row(btn('Set it', () => { const at = new Date(t.value); if (!(at > Date.now() + 6e5)) return say('Choose a time at least 10 minutes from now.'); publish(false, 'later/' + at.toISOString().slice(0, 16).replace(':', '-')); }, { class: 'main' }), btn('Back', publishSheet))]); };
  const asides = async () => (await Promise.all(['later', 'draft', 'stuck'].map(k => api(`/git/matching-refs/heads/${k}/`)))).flat().map(r => ({ ref: r.ref.slice(11), sha: r.object.sha }));
  const unhold = ref => api('/git/refs/heads/' + ref, undefined, 'DELETE');
  // Puts what's on one of those branches back on screen, over what's live now.
  const pickUp = async a => {
    if (changed().length && !confirm('This replaces the changes on your screen. Go on?')) return; say('Opening...', true);
    const c = await api(`/compare/${BRANCH}...${a.sha}`), at = await listing(a.sha); await load();
    await pool(c.files.filter(f => f.filename.startsWith(ROOT)).map(f => f.filename.slice(ROOT.length)).filter(f => f !== 'sitemap.xml'), 5, async f => {
      const sha = at.get(f); if (isPage(f)) { const k = f.slice(0, -10), cur = pages.get(k); pages.set(k, { was: cur ? cur.was : null, now: sha ? await blob(sha) : null }); return; }
      if (f === 'theme.css') { theme = await blob(sha); return; } if (!sha) { files.set(f, null); return; }
      const b64 = (await api('/git/blobs/' + sha)).content.replace(/\s/g, ''); files.set(f, /\.html$/.test(f) ? { text: decode(b64) } : { b64, url: URL.createObjectURL(new Blob([Uint8Array.from(atob(b64), x => x.charCodeAt(0))])) }); });
    if (a.ref.startsWith('draft/') === false) await unhold(a.ref); const first = [...pages].find(([, v]) => v.now && v.now !== v.was)?.[0] ?? ''; page = null; await open(first); keep(); closeSheet(); draw(); say(a.ref.startsWith('draft/') ? 'Your draft is open.' : 'It’s off the schedule and open here.'); };
  const waiting = async box => { try { const l = await asides(); box.replaceChildren(...(l.length ? l.map(a => h('div', { class: 'item' }, h('div', { class: 'grow' }, a.ref.startsWith('later/') ? 'Goes live ' + showTime(a.ref) : a.ref.startsWith('stuck/') ? 'Didn’t go live ' + showTime(a.ref) : 'Saved draft', a.ref.startsWith('stuck/') && h('small', {}, 'The same words changed on the site first. Open it to look, then publish.')), h('div', { class: 'row' }, btn('Open', () => pickUp(a).catch(e => say(e.message))), btn('Delete', async () => { if (!confirm('Delete this? What’s live stays the same.')) return; await unhold(a.ref); waiting(box); }, { class: 'danger' })))) : [h('p', {}, 'Nothing is waiting.')])); } catch (e) { box.replaceChildren(h('p', {}, e.message)); } };

  const goPage = (n, l) => { const j = JSON.stringify(l).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;'); return `<!doctype html>\n<html lang="en"><head><meta charset="utf-8"><meta name="robots" content="noindex"><title>${n}</title><script src="/go/go.js"></script></head><body data-link="${j}"><p><a href="${l.to.replace(/&/g, '&amp;').replace(/"/g, '&quot;')}">Continue</a></p></body></html>\n`; };
  const goList = async () => { const l = new Map(), read = t => JSON.parse(new DOMParser().parseFromString(t, 'text/html').body.dataset.link); await pool([...tree].filter(([p]) => /^go\/.+\/index\.html$/.test(p)), 5, async ([p, sha]) => l.set(p, read(await blob(sha)))); for (const [p, f] of files) if (/^go\//.test(p)) f ? l.set(p, read(f.text)) : l.delete(p); return [...l].map(([p, x]) => ({ p, n: p.slice(3, -11), ...x })).sort((a, b) => a.n.localeCompare(b.n)); };
  const qr = n => { const q = qrcode(0, 'M'); q.addData(`${SITE}go/${n}/`); q.make(); const c = q.getModuleCount(), k = Math.floor(1000 / (c + 8)), v = document.createElement('canvas'); v.width = v.height = k * (c + 8); const x = v.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, v.width, v.height); x.fillStyle = '#000'; for (let r = 0; r < c; r++) for (let i = 0; i < c; i++) if (q.isDark(r, i)) x.fillRect((i + 4) * k, (r + 4) * k, k, k); h('a', { href: v.toDataURL('image/jpeg', .95), download: `qr-${n}.jpg` }).click(); };
  const linksSheet = async () => { sheet('Short links', [h('p', {}, 'Loading...')]); try { const l = await goList(); sheet('Short links', [h('p', {}, 'Easy addresses for cards, flyers and emails, like seansolves.com/go/demo. A new one works once you publish.'), row(btn('Add a short link', () => linkForm(null, l), { class: 'main' })),
    l.map(x => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => linkForm(x, l) }, '/go/' + x.n, h('small', {}, x.to)), files.has(x.p) ? h('small', {}, 'Publish to use') : h('div', { class: 'row' }, btn('Copy', () => navigator.clipboard.writeText(`${SITE}go/${x.n}/`).then(() => say('Copied.'), () => say(`${SITE}go/${x.n}/`))), btn('QR code', () => qr(x.n)))))]); } catch (e) { sheet('Short links', [h('p', {}, e.message)]); } };
  const linkForm = (x, l) => { const n = h('input', { value: x?.n ?? '', placeholder: 'demo', disabled: !!x }), to = h('input', { value: x?.to ?? '', placeholder: '/tools/choiceready/' }), tags = ['source', 'medium', 'campaign'].map(k => h('input', { value: x?.tags?.[k] ?? '', 'aria-label': k }));
    sheet(x ? '/go/' + x.n : 'New short link', [field('Short name', n, 'Small letters, numbers and dashes.'), field('Where it goes', to, 'A page here, or a full address that starts with https://'), h('details', { class: 'fold' }, h('summary', {}, 'Tracking tags'), h('p', {}, 'For links to another site that uses Google Analytics. This site doesn’t use them.'), ['Source, like flyer', 'Medium, like print', 'Campaign, like spring-2027'].map((t, i) => field(t, tags[i]))), row(btn('Done', () => {
      const k = n.value.trim().toLowerCase(), v = to.value.trim(); if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(k)) return say('Use small letters, numbers and dashes for the name.'); if (!x && l.some(y => y.n === k)) return say('That name is taken.'); if (!/^(https:\/\/\S+\.\S+|\/(?!\/)\S*)$/.test(v) || /^\/go\//.test(v)) return say('Use a page like /services/ or an address that starts with https://'); if (v[0] === '/' && !tree.has(v.slice(1).split(/[?#]/)[0].replace(/(^|\/)$/, '$1index.html')) && !live(v.slice(1).split(/[?#]/)[0])) return say('There’s no page at that address.');
      const t = Object.fromEntries(['source', 'medium', 'campaign'].map((q, i) => [q, tags[i].value.trim().toLowerCase().replace(/\s+/g, '-')]).filter(([, q]) => q)); before(); files.set(`go/${k}/index.html`, { text: goPage(k, { to: v, ...(Object.keys(t).length ? { tags: t } : {}) }) }); keep(); draw(); linksSheet(); }, { class: 'main' }), btn('Back', linksSheet), x && btn('Delete', () => { before(); tree.has(x.p) ? files.set(x.p, null) : files.delete(x.p); keep(); draw(); linksSheet(); }, { class: 'danger' }))]); };

  // Looks over every page: links that go nowhere, pictures nobody described, search text, and dates that have passed.
  const MONTHS = 'January|February|March|April|May|June|July|August|September|October|November|December';
  const checkup = () => { take(); const out = [], away = new Map(), titles = new Map(), add = (p, t) => out.push([p, t]), docs = new Map([...pages].filter(([, v]) => v.now).map(([p, v]) => [p, new DOMParser().parseFromString(v.now, 'text/html')])), has = f => (files.has(f) ? !!files.get(f) : tree.has(f));
    for (const [p, d] of docs) { const t = d.title.trim(), m = d.querySelector('meta[name=description]')?.content.trim() ?? ''; if (titles.has(t)) add(p, `Same title as ${name(titles.get(t))}`); titles.set(t, p); if (!m) add(p, 'No description for search results'); if (d.querySelectorAll('h1').length !== 1) add(p, 'Should have one main heading');
      for (const a of d.querySelectorAll('main a[href], header a[href], footer a[href]')) { const u = a.getAttribute('href'); if (/^https?:/.test(u)) { if (a.closest('main')) away.set(u, p); continue; } if (/^(mailto|tel):/.test(u)) continue; const [path, id] = u.split('#'), f = path.split('?')[0], k = f ? f.replace(/^\//, '') : p, page_ = docs.get(k); if (!page_ && !has(k) && !has(k.replace(/\/?$/, '/index.html'))) { if (a.closest('main')) add(p, `“${a.textContent.trim().slice(0, 40)}” goes to ${u}, which isn’t there`); } else if (id && page_ && !page_.getElementById(id)) add(p, `“${a.textContent.trim().slice(0, 40)}” points to a part of the page that isn’t there: #${id}`); }
      const bare = d.querySelectorAll('main a.shot img[alt=""], main figure img[alt=""], main img:not([alt])').length; if (bare) add(p, `${bare} ${bare === 1 ? 'picture has' : 'pictures have'} no description`);
      for (const x of d.querySelector('main')?.textContent.matchAll(new RegExp(`\\b(${MONTHS}) (\\d{1,2}), (20\\d\\d)\\b`, 'g')) ?? []) if (new Date(x[0]) < Date.now() - 864e5 && !/(checked|loaded|updated|as of|published|reviewed|current)[^.]{0,30}$/i.test(x.input.slice(0, x.index))) add(p, `Mentions a date that’s passed: ${x[0]}`); }
    sheet('Site checkup', [h('p', {}, out.length ? `${out.length} ${out.length === 1 ? 'thing' : 'things'} to look at, across ${docs.size} pages.` : `All ${docs.size} pages look good.`), out.map(([p, t]) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => { closeSheet(); open(p); } }, name(p), h('small', {}, t)))), h('h3', {}, 'Links to other websites'), h('p', {}, 'Your browser can’t test these for you. Open each one now and then.'), [...away.keys()].sort().map(u => h('div', { class: 'item' }, h('div', { class: 'grow' }, h('a', { href: u, target: '_blank', rel: 'noopener' }, u.replace(/^https?:\/\//, '').slice(0, 60)))))]); };

  // Visitor totals, kept by the School Explorer's server. The code is asked for once on each device.
  const COUNTS = 'https://wi-schools-explorer.vercel.app/api/visits', CODE = 'ss-activity';
  const mins = s => (s < 60 ? `${Math.round(s)} sec` : `${Math.floor(s / 60)} min ${Math.round(s % 60)} sec`), total = o => Object.values(o ?? {}).reduce((a, b) => a + b, 0);
  const activity = async (days = 30, one = '') => {
    const code = localStorage.getItem(CODE); if (!code) { const c = h('input', { type: 'password', autocomplete: 'off' }); return sheet('Visitor activity', [field('Activity code', c, 'You only enter this once on each device.'), row(btn('See activity', () => { if (!c.value.trim()) return; localStorage.setItem(CODE, c.value.trim()); activity(); }, { class: 'main' }))]); }
    sheet('Visitor activity', [h('p', {}, 'Loading...')]);
    try { const r = await fetch(`${COUNTS}?days=${days}`, { headers: { authorization: 'Bearer ' + code } }), d = await r.json(); if (r.status === 401) { localStorage.removeItem(CODE); say(d.error); return activity(); } if (!r.ok) throw new Error(d.error);
      const list = Object.entries(d.pages).map(([p, k]) => ({ p, k, v: total(k.v), t: total(k.t) })).filter(x => x.v).sort((a, b) => b.v - a.v), shown = one ? list.filter(x => x.p === one) : list, V = shown.reduce((a, x) => a + x.v, 0), title = p => name(p === '/' ? '' : p.slice(1) + '/');
      const sum = k => { const o = {}; for (const x of shown) for (const [l, n] of Object.entries(x.k[k] ?? {})) o[l] = (o[l] ?? 0) + n; return Object.entries(o).sort((a, b) => b[1] - a[1]); }, item = (t, n) => h('div', { class: 'item' }, h('div', { class: 'grow' }, t), h('small', {}, n)), part = (t, k, f = String) => { const l = sum(k).slice(0, 12); return l.length ? [h('h3', {}, t), l.map(([a, n]) => item(a, f(n)))] : []; };
      sheet('Visitor activity', [row([[1, 'Today'], [7, '7 days'], [30, '30 days'], [90, '90 days']].map(([n, t]) => btn(t, () => activity(n, one), n === days ? { class: 'main' } : {}))), one && row(btn('All pages', () => activity(days))),
        !one && (() => { const Q = { 'choiceready-demo': 'ChoiceReady demo requests', 'choiceready-founding': 'Founding school requests', 'website-assessment': 'Website assessments', 'website-proposal': 'Website proposals', general: 'Other messages' }, got = Object.entries(d.inquiries ?? {}).sort((a, b) => b[1] - a[1]), at = p => list.find(x => p === x.p)?.v ?? 0, say_ = t => t.replace(/^Started: (.*)/, (_, k) => 'Form started: ' + (Q[k] ?? k).replace(/s$/, ''));
          return [h('h3', {}, 'Messages received'), got.length ? got.map(([k, n]) => item(Q[k] ?? k, n)) : h('p', {}, 'None yet.'), d.unsent ? h('p', {}, `${d.unsent} saved, but the email to you failed. Ask Claude to read ${d.unsent === 1 ? 'it' : 'them'} to you.`) : null,
            h('h3', {}, 'On the way there'), item('ChoiceReady page visits', at('/tools/choiceready')), item('School Websites page visits', at('/tools/website')), sum('g').slice(0, 20).map(([a, n]) => item(say_(a), n))]; })(),
        !V ? h('p', {}, 'No visits counted yet.') : [h('p', {}, `${one ? title(one) + ': ' : ''}${V.toLocaleString()} ${V === 1 ? 'visit' : 'visits'}, ${mins(shown.reduce((a, x) => a + x.t, 0) / V)} on average. ${Math.round(100 * (Object.fromEntries(sum('v')).phone ?? 0) / V)}% on phones.`),
          !one && [h('h3', {}, 'Pages'), list.slice(0, 20).map(x => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => activity(days, x.p) }, title(x.p), h('small', {}, `${x.v} ${x.v === 1 ? 'visit' : 'visits'}, ${mins(x.t / x.v)} each`))))], one && part('Where they spend time', 's', mins), part('What they click', 'c'), part('What they pause on', 'h')],
        h('p', {}, h('small', {}, 'Totals only. Browsers that have opened this editor aren’t counted.'))].flat(4)); } catch (e) { sheet('Visitor activity', [h('p', {}, e.message === 'Failed to fetch' ? 'The counts can’t be reached right now.' : e.message)]); } };

  // ----- More
  const moreSheet = () => { const q = h('input', { placeholder: 'Words to find' }), to = h('input', { placeholder: 'New words' }), out = h('div', {}); const find = () => { take(); const s = q.value; if (s.length < 2) return []; return [...pages].filter(([, v]) => v.now).map(([p, v]) => { const d = new DOMParser().parseFromString(v.now, 'text/html'), w = d.createTreeWalker(d.body, 4); let n = 0, c = 0; while (w.nextNode()) if (!w.currentNode.parentElement.closest('script')) c += w.currentNode.data.split(s).length - 1; n = c; return [p, n]; }).filter(([, n]) => n); };
    const wait = h('div', {}, h('p', {}, 'Loading...')); waiting(wait);
    sheet('More', [row(btn('Short links', linksSheet), btn('Site checkup', checkup), btn('Visitor activity', () => activity())), h('h3', {}, 'Drafts and scheduled changes'), wait, h('h3', {}, 'Find and replace on every page'), field('Find', q), field('Replace with', to), row(btn('Find', () => { const r = find(); out.replaceChildren(h('p', {}, r.length ? '' : 'Not found on any page.'), ...r.map(([p, n]) => h('div', { class: 'item' }, h('button', { type: 'button', class: 'grow', onclick: () => { closeSheet(); open(p); } }, `${name(p)} (${n})`)))); }), btn('Replace all', async () => { const r = find(), n = r.reduce((a, x) => a + x[1], 0); if (!n) return say('Not found on any page.'); if (!confirm(`Replace ${n} on ${r.length} ${r.length === 1 ? 'page' : 'pages'}?`)) return; before(); for (const [p] of r) { const v = pages.get(p), d = new DOMParser().parseFromString(v.now, 'text/html'), w = d.createTreeWalker(d.body, 4); while (w.nextNode()) if (!w.currentNode.parentElement.closest('script')) w.currentNode.data = w.currentNode.data.split(q.value).join(to.value); v.now = '<!doctype html>\n' + d.documentElement.outerHTML + '\n'; } const p = page; page = null; await open(p); keep(); draw(); say(`Replaced ${n}. Publish to make it live.`); }, { class: 'main' })), out,
      h('h3', {}, 'This page'), row(btn('Edit all of its code', () => codeSheet()), btn('Settings', () => pageSettings(page)), btn('See the live page', () => window.open('/' + page, '_blank', 'noopener'))), h('h3', {}, 'Your account'), row(btn('Throw away unpublished changes', async () => { if (!changed().length) return say('There are none.'); if (!confirm("Go back to what's live now? This can't be undone.")) return; say('Loading...', true); await load(); page = null; await open(''); keep(); closeSheet(); say('Everything matches the live site.'); }, { class: 'danger' }), btn('Sign out', signOut))]); };

  // ================= Preview
  const width = on => { $('stage').classList.toggle('narrow', on); draw(); };
  const preview = async () => { if (look.hidden) { take(); closeSheet(); select(null); const s = pages.get(page).now.replace('</head>', () => `<style>${theme}${pics()}</style></head>`); look.hidden = false; view.hidden = true; $('stage').classList.toggle('narrow', innerWidth < 960 || $('stage').classList.contains('narrow')); await show(look, s); } else { look.hidden = true; look.srcdoc = ''; view.hidden = false; $('stage').classList.remove('narrow'); } $('b-look').setAttribute('aria-pressed', !look.hidden); draw(); };

  // ================= Publishing
  const changed = () => { if (page === null) return []; const l = []; for (const [p, v] of pages) if (v.now !== v.was) l.push([v.now === null ? 'Deleted' : v.was === null ? 'New page' : 'Changed', name(p) === p ? '/' + p : name(p)]); if (theme !== themeWas) l.push(['Changed', 'Design']); for (const [p, f] of files) if (p[0] !== '~') { const g = p.match(/^go\/(.+)\/index\.html$/); l.push(g ? [f ? 'Short link' : 'Deleted short link', '/go/' + g[1]] : [f ? 'New picture' : 'Deleted picture', p.slice(4)]); } return l; };
  const publishSheet = () => { take(); const l = changed(); draw(); if (!l.length) return say('Everything is already published.'); select(null);
    const missing = [...pages.values()].filter(v => v.now && v.now !== v.was).reduce((n, v) => n + (v.now.match(/<a class="shot"[^>]*><img(?=[^>]*alt="")[^>]*>/g) || []).length, 0);
    sheet('Publish', [h('p', {}, `${l.length} ${l.length === 1 ? 'change' : 'changes'} will go live in about a minute.`), missing ? h('p', { class: 'bad' }, `${missing} ${missing === 1 ? 'picture has' : 'pictures have'} no description. You can publish anyway, but people who can't see pictures won't know what's there.`) : null, l.slice(0, 40).map(([k, n]) => h('div', { class: 'item' }, h('div', { class: 'grow' }, n, h('small', {}, k)))), row(btn('Publish now', () => publish(), { class: 'main' }), btn('Publish later', laterSheet), btn('Save as a draft', () => publish(false, 'draft/saved')), btn('Not yet', closeSheet)), h('p', {}, h('small', {}, 'A draft can be opened on any device you sign in on.'))]); };
  const publish = async (force, aside) => {
    if (busy) return; busy = true; draw(); say(aside ? 'Saving...' : 'Publishing...', true); try {
      // A new name for the design file, so phones that kept the old one fetch it.
      if (theme !== themeWas) { take(); const v = Date.now().toString(36); for (const p of pages.values()) if (p.now) p.now = p.now.replace(/\/theme\.css(\?v=\w+)?"/, `/theme.css?v=${v}"`); doc().querySelector('link[href^="/theme.css"]')?.setAttribute('href', '/theme.css?v=' + v); }
      const put1 = new Map();
      for (const [p, v] of pages) if (v.now !== v.was) put1.set(toFile(p), v.now === null ? null : { text: v.now });
      for (const [p, f] of files) { if (p[0] === '~') { const q = p.slice(1); if (!live(q)) put1.set(toFile(q), f); } else put1.set(p, f); }
      if (theme !== themeWas) put1.set('theme.css', { text: theme });
      const listed = [...pages].filter(([, v]) => v.now && !/<meta name="robots" content="noindex">/.test(v.now)).map(([p]) => p).sort(); put1.set('sitemap.xml', { text: '<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n' + listed.map(p => `<url><loc>${SITE}${p}</loc></url>`).join('\n') + '\n</urlset>\n' });
      const shas = new Map(); await pool([...put1].filter(([, f]) => f?.b64), 4, async ([p, f]) => { shas.set(p, (await api('/git/blobs', { content: f.b64, encoding: 'base64' })).sha); });
      let made; for (let tries = 0; ; tries++) {
        const parent = (await api(`/git/ref/heads/${BRANCH}`)).object.sha;
        if (parent !== base && !force && !aside) { const t = await listing(parent), clash = [...put1.keys()].filter(p => p !== 'sitemap.xml' && t.get(p) !== tree.get(p)); if (clash.length) { busy = false; draw(); say(''); sheet('Someone else changed this too', [h('p', {}, `While you were working, these were changed somewhere else: ${clash.map(p => isPage(p) ? name(p.slice(0, -10)) : p).join(', ')}. If you publish yours, theirs is replaced, but it stays in History.`), row(btn('Publish mine', () => publish(true), { class: 'main' }), btn('Cancel', closeSheet))]); return; } }
        const root = (await api(`/git/commits/${parent}`)).tree.sha, sha = await api('/git/trees', { base_tree: root, tree: [...put1].filter(([p, f]) => f || tree.has(p)).map(([p, f]) => ({ path: ROOT + p, mode: '100644', type: 'blob', ...(f === null ? { sha: null } : f.b64 ? { sha: shas.get(p) } : { content: f.text }) })) });
        const l = changed(), who = { name: 'Sean', email: 'hello@seansolves.com' }; made = await api('/git/commits', { message: l.length === 1 ? `${l[0][0]}: ${l[0][1]}` : `${l.length} changes: ${[...new Set(l.map(x => x[1]))].slice(0, 5).join(', ')}`, tree: sha.sha, parents: [parent], author: who, committer: who });
        // Later and drafts go on a branch of their own. The site only follows the main one.
        if (aside) { await api('/git/refs', { ref: 'refs/heads/' + aside, sha: made.sha }).catch(e => { if (e.status !== 422) throw e; return api('/git/refs/heads/' + aside, { sha: made.sha, force: true }, 'PATCH'); }); const at = page; await load(); page = null; await open(live(at) ? at : ''); keep(); closeSheet(); busy = false; draw(); say(aside === 'draft/saved' ? 'Draft saved. Open it from More, on any device.' : `Set for ${showTime(aside)}. The page here is back to what’s live now.`, true); return; }
        try { await api(`/git/refs/heads/${BRANCH}`, { sha: made.sha }, 'PATCH'); break; } catch (e) { if (e.status !== 422 || tries > 3) throw e; }
      }
      base = made.sha; tree = await listing(base); for (const [p, v] of [...pages]) { if (v.now === null) pages.delete(p); else v.was = v.now; } themeWas = theme; const kept = new Map([...files].filter(([p, f]) => f?.url && p[0] !== '~')); files = new Map(); past = []; future = []; recent = kept; dress(); keep(); closeSheet(); busy = false; draw(); say('Published. It will be live in about a minute.', true); watch(page, pages.get(page).now);
    } catch (e) { say(e.message, true); } finally { busy = false; draw(); }
  };
  const watch = async (p, html) => { for (let i = 0; i < 15; i++) { await new Promise(r => setTimeout(r, 8000)); const t = await fetch('/' + p, { cache: 'no-store' }).then(r => r.text()).catch(() => ''); if (t === html) { recent = new Map(); say('Your changes are live.'); return; } } say("Published, but it's taking longer than usual to appear. Check again in a few minutes."); };

  // ================= Buttons at the top, and fitting around the phone keyboard
  $('b-page').onclick = pageSheet; $('b-undo').onclick = () => back(past, future); $('b-redo').onclick = () => back(future, past); $('b-look').onclick = preview; $('b-publish').onclick = publishSheet;
  $('tools').addEventListener('mousedown', e => { if (e.target.closest('button')) e.preventDefault(); }); // keeps the words you selected selected
  const size = () => { const v = visualViewport; document.documentElement.style.setProperty('--h', (v ? v.height : innerHeight) + 'px'); $('app').style.top = (v ? v.offsetTop : 0) + 'px'; grip(); }; visualViewport?.addEventListener('resize', size); visualViewport?.addEventListener('scroll', size); addEventListener('resize', size);
  addEventListener('beforeunload', e => { if (page !== null) { take(); if (changed().length) e.preventDefault(); } });
  const keptKey = sessionStorage.getItem(KEY) || localStorage.getItem(KEY);
  if (keptKey) { $('oops').textContent = 'Opening your site...'; enter(keptKey, false).then(() => { $('oops').textContent = ''; }).catch(e => { key = ''; if (e.status === 401) { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } $('oops').textContent = e.message; }); }
})();
