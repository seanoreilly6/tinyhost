// The editor at seansolves.com/edit/. Signing in means giving a GitHub key that can change this site's files;
// GitHub checks it, and nothing here can save without it. Saving makes one commit, and the site updates within a minute.
// Every change is also added to src/seansolves/edits.json, so rebuilding the site keeps it.
(() => {
  const REPO = 'https://api.github.com/repos/seanoreilly6/tinyhost', ROOT = 'sites/seansolves.com/', EDITS = 'src/seansolves/edits.json', BRANCH = 'main', KEY = 'ss-edit-key';
  const $ = id => document.getElementById(id), view = $('view');
  const say = t => { $('said').textContent = t; };
  let key = '', page = null, raw = '', blocks = [], now = null, pictures = new Map(), fresh = new Map(), busy = false;

  // ---- GitHub
  const api = async (path, body, method) => {
    const r = await fetch(REPO + path, { method: method || (body ? 'POST' : 'GET'), cache: 'no-store', headers: { authorization: 'Bearer ' + key, accept: 'application/vnd.github+json' }, body: body && JSON.stringify(body) });
    if (r.ok) return r.json();
    const e = new Error({ 401: "That key didn't work. It may have expired.", 403: "Your key can't change the site. Check that it has Contents set to Read and write.", 404: "Your key can't open the site's files. Check that tinyhost is selected." }[r.status] || `GitHub had a problem (${r.status}). Your changes are still here, so try again.`);
    e.status = r.status; throw e;
  };
  const text = b64 => new TextDecoder().decode(Uint8Array.from(atob(b64.replace(/\s/g, '')), c => c.charCodeAt(0)));
  const read = async (path, at) => text((await api(`/contents/${path}?ref=${at}`)).content);
  const head = async () => (await api(`/git/ref/heads/${BRANCH}`)).object.sha;
  const fileOf = p => ROOT + p + 'index.html';

  // ---- Signing in
  const enter = async (k, stay) => {
    key = k.trim();
    const repo = await api('');
    if (!repo.permissions?.push) throw new Error("Your key can read the site but can't change it.");
    sessionStorage.setItem(KEY, key); if (stay) localStorage.setItem(KEY, key);
    const list = [...(await (await fetch('/sitemap.xml', { cache: 'no-store' })).text()).matchAll(/<loc>https?:\/\/[^/]+\/([^<]*)<\/loc>/g)].map(m => m[1]);
    $('which').replaceChildren(...list.map(p => new Option(p ? p.replace(/\/$/, '').replace(/-/g, ' ').replace(/\//g, ' › ') : 'home', p)));
    $('door').hidden = true; $('bar').hidden = view.hidden = false; document.body.classList.add('on');
    const want = location.hash.slice(2); await open(list.includes(want) ? want : '');
  };
  $('login').addEventListener('submit', async e => {
    e.preventDefault(); $('oops').textContent = 'Checking...';
    try { await enter($('key').value, $('stay').checked); $('oops').textContent = $('key').value = ''; } catch (x) { key = ''; $('oops').textContent = x.message; }
  });
  $('out').addEventListener('click', () => { if (!leave()) return; sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); blocks = []; page = null; location.hash = ''; location.reload(); });

  // ---- Showing a page with its words editable
  const INLINE = new Set(['A', 'B', 'STRONG', 'I', 'EM', 'SPAN', 'BR', 'SMALL', 'CODE']);
  const clean = el => { const c = el.cloneNode(true); for (const e of [c, ...c.querySelectorAll('*')]) for (const a of ['contenteditable', 'data-ss', 'spellcheck']) e.removeAttribute(a); return c.outerHTML; };
  const setup = el => { el.dataset.ss = ''; if (!el.matches('.shot')) { el.contentEditable = 'plaintext-only'; if (el.contentEditable !== 'plaintext-only') el.contentEditable = 'true'; el.spellcheck = true; } };

  const open = async p => {
    say('Opening...'); now = null; tools();
    const at = await head(); raw = await read(fileOf(p), at); page = p; pictures = new Map(); location.hash = '/' + p; $('which').value = p;
    await new Promise(ok => { view.onload = ok; view.srcdoc = raw.replace(/<script\b[\s\S]*?<\/script>/g, '').replace('<head>', `<head><meta http-equiv="Content-Security-Policy" content="script-src 'none'"><base href="${location.origin}/${p}">`); });
    const d = view.contentDocument; blocks = [];
    const st = d.createElement('style'); st.textContent = '[data-ss]{cursor:text;outline:2px dashed transparent;outline-offset:3px}[data-ss]:hover{outline-color:#BB603A80}[data-ss]:focus,[data-ss].ss-on{outline:3px solid #BB603A!important}.top{display:none!important}a.shot[data-ss]{cursor:pointer}'; d.head.append(st);
    d.querySelectorAll('details').forEach(e => { e.open = !e.closest('header'); });
    // An element is editable when its words sit directly in it and it can be found, exactly, in the file.
    let from = 0;
    const walk = el => {
      for (const e of el.children) {
        const shot = e.matches('a.shot'), words = !shot && e.textContent.trim() && [...e.querySelectorAll('*')].every(c => INLINE.has(c.tagName)) && !e.matches('option,select,textarea,button,output,script');
        if (shot || words) { const old = e.outerHTML, i = raw.indexOf(old, from); if (i < 0) continue; from = i + old.length; blocks.push({ el: e, old, at: i, more: [] }); setup(e); }
        else walk(e);
      }
    };
    // Compare with the file before anything on the page is changed.
    const opened = [...d.querySelectorAll('main details')]; opened.forEach(e => e.removeAttribute('open'));
    walk(d.querySelector('main')); opened.forEach(e => { e.open = true; }); d.querySelectorAll('a.shot').forEach(show); // pictures saved a moment ago aren't live yet
    $('title').value = $('title').dataset.old = d.title; $('desc').value = $('desc').dataset.old = d.querySelector('meta[name=description]').content;
    d.addEventListener('click', e => { if (e.target.closest('a,summary,button')) e.preventDefault(); pick(e.target.closest('[data-ss]'), e.target.closest('a')); });
    d.addEventListener('focusin', e => pick(e.target.closest('[data-ss]'), null));
    d.addEventListener('input', mark);
    d.addEventListener('beforeinput', e => { if (/^insert(Paragraph|LineBreak)$/.test(e.inputType)) e.preventDefault(); });
    d.addEventListener('paste', e => { if (e.target.closest('[data-ss]')) { e.preventDefault(); d.execCommand('insertText', false, (e.clipboardData.getData('text/plain') || '').replace(/\s+/g, ' ')); } });
    say('Tap any words or picture to change them. The menu and the bottom of the page are shared by every page, so ask Claude to change those.'); mark();
  };

  // ---- The tools for whatever is selected
  let link = null;
  const pick = (el, a) => { view.contentDocument.querySelectorAll('.ss-on').forEach(e => { e.classList.remove('ss-on'); if (!e.className) e.removeAttribute('class'); }); now = el; link = a && el && !el.matches('.shot') ? a : el?.matches('a') && !el.matches('.shot') ? el : null; tools(); };
  const tools = () => {
    $('tools').hidden = !now; if (!now) return;
    const shot = now.matches('.shot');
    $('link').hidden = !link; if (link) $('link').value = link.getAttribute('href');
    $('alt').hidden = !shot; if (shot) { $('alt').value = now.querySelector('img').alt; now.classList.add('ss-on'); }
    $('pic').textContent = shot ? 'Change the picture' : 'Add a picture'; $('copy').hidden = shot;
  };
  const owner = el => blocks.find(b => b.el === el || b.more.includes(el));
  $('link').addEventListener('input', () => { const v = $('link').value.trim(); if (link && /^(\/|#|https?:\/\/|mailto:|tel:)/i.test(v)) { link.setAttribute('href', v); mark(); } });
  $('alt').addEventListener('input', () => { now.querySelector('img').alt = $('alt').value; mark(); });
  const below = el => { const b = owner(now), i = b.more.indexOf(now); b.more.splice(i + 1, 0, el); now.after(el); setup(el); pick(el, null); if (!el.matches('.shot')) el.focus(); el.scrollIntoView({ block: 'center' }); mark(); };
  $('copy').addEventListener('click', () => { const t = document.createElement('template'); t.innerHTML = clean(now); const el = t.content.firstChild; el.removeAttribute('id'); below(view.contentDocument.importNode(el, true)); });
  $('cut').addEventListener('click', () => { const b = owner(now); if (b.more.includes(now)) b.more.splice(b.more.indexOf(now), 1); else b.gone = true; now.remove(); pick(null); mark(); });
  $('pic').addEventListener('click', () => $('file').click());
  $('file').addEventListener('change', async () => {
    const f = $('file').files[0]; $('file').value = ''; if (!f || !now) return;
    try {
      // Shrinks the picture and drops hidden details such as where it was taken.
      const bmp = await createImageBitmap(f, { imageOrientation: 'from-image' }), k = Math.min(1, 1600 / Math.max(bmp.width, bmp.height)), c = document.createElement('canvas');
      c.width = Math.round(bmp.width * k); c.height = Math.round(bmp.height * k); const x = c.getContext('2d'); x.fillStyle = '#fff'; x.fillRect(0, 0, c.width, c.height); x.drawImage(bmp, 0, 0, c.width, c.height);
      const blob = await new Promise(ok => c.toBlob(ok, 'image/jpeg', .85)), bytes = new Uint8Array(await blob.arrayBuffer());
      const id = [...new Uint8Array(await crypto.subtle.digest('SHA-256', bytes))].slice(0, 6).map(b => b.toString(16).padStart(2, '0')).join(''), src = `/img/photo-${id}.jpg`;
      let s = ''; for (let i = 0; i < bytes.length; i += 8192) s += String.fromCharCode(...bytes.subarray(i, i + 8192));
      pictures.set(src, btoa(s));
      fresh.set(src, URL.createObjectURL(blob));
      const put = a => { const i = a.querySelector('img'); a.setAttribute('href', src); i.setAttribute('src', src); i.setAttribute('width', c.width); i.setAttribute('height', c.height); };
      if (now.matches('.shot')) { put(now); show(now); mark(); }
      else { const a = view.contentDocument.createElement('a'); a.className = 'shot'; a.append(view.contentDocument.createElement('img')); a.firstChild.alt = ''; a.style.maxWidth = '32rem'; a.style.margin = '1rem 0'; put(a); show(a); below(a); $('alt').focus(); say('Please describe the picture in the box at the bottom, for people who can’t see it.'); }
    } catch { say("That file couldn't be read as a picture. Try a photo or a screenshot."); }
  });
  // Shows a new picture before it's saved, without changing what gets saved.
  const show = a => { const i = a.querySelector('img'), u = fresh.get(i?.getAttribute('src')); if (u) i.style.content = `url(${u})`; };
  const out = el => clean(el).replace(/ class="([^"]*?) ?ss-on"/, (_, c) => c ? ` class="${c}"` : '').replace(/ style="content:[^"]*"/, '').replace(/ style=""/g, '');

  // ---- What changed
  const esc = s => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  const tidy = (t, old) => old.includes('&nbsp;') ? t : t.replace(/&nbsp;/g, ' '); // typing can leave hard spaces behind
  const changes = () => {
    const c = blocks.map(b => ({ at: b.at, old: b.old, new: tidy((b.gone ? '' : out(b.el)) + b.more.map(out).join(''), b.old) })).filter(b => b.new !== b.old);
    for (const [id, before, after] of [['title', /<title>([\s\S]*?)<\/title>/, v => `<title>${v}</title>`], ['title', /<meta property="og:title" content="[^"]*">/, v => `<meta property="og:title" content="${v}">`], ['desc', /<meta name="description" content="[^"]*">/, v => `<meta name="description" content="${v}">`], ['desc', /<meta property="og:description" content="[^"]*">/, v => `<meta property="og:description" content="${v}">`]]) {
      const v = $(id).value.trim(), m = raw.match(before); if (v && v !== $(id).dataset.old && m) c.push({ at: m.index, old: m[0], new: after(esc(v)) });
    }
    return c.sort((a, b) => b.at - a.at); // last on the page first, so earlier positions stay right
  };
  const mark = () => { const n = page === null ? 0 : changes().length; $('save').disabled = $('undo').disabled = !n || busy; $('save').textContent = n ? `Save (${n})` : 'Save'; };
  $('title').addEventListener('input', mark); $('desc').addEventListener('input', mark);
  const leave = () => page === null || !changes().length || confirm("You have changes you haven't saved. Leave without saving?");
  $('details').addEventListener('click', () => { const on = $('info').hidden; $('info').hidden = !on; $('details').setAttribute('aria-expanded', on); });
  $('which').addEventListener('change', async () => { if (!leave()) { $('which').value = page; return; } await open($('which').value).catch(e => say(e.message)); });
  $('undo').addEventListener('click', () => { if (confirm('Put this page back to how it was when you opened it?')) open(page).catch(e => say(e.message)); });
  addEventListener('beforeunload', e => { if (page !== null && changes().length) e.preventDefault(); });

  // ---- Saving
  $('save').addEventListener('click', async () => {
    const list = changes(); if (!list.length || busy) return;
    if ([...view.contentDocument.querySelectorAll('a.shot[data-ss] img')].some(i => pictures.has(i.getAttribute('src')) && !i.alt.trim())) { say('Please describe your new picture first. Tap it, then use the box at the bottom.'); return; }
    busy = true; mark(); say('Saving...');
    try {
      let html = raw; const log = [];
      for (const c of list) { let n = 0, i = html.indexOf(c.old); while (i >= 0 && i < c.at) { n++; i = html.indexOf(c.old, i + 1); } log.push({ page, old: c.old, new: c.new, n }); html = html.slice(0, c.at) + c.new + html.slice(c.at + c.old.length); }
      const used = [...pictures].filter(([src]) => html.includes(src)), blobs = await Promise.all(used.map(([, data]) => api('/git/blobs', { content: data, encoding: 'base64' })));
      for (let tries = 0; ; tries++) {
        const parent = await head(), base = (await api(`/git/commits/${parent}`)).tree.sha;
        if (await read(fileOf(page), parent) !== raw) throw new Error('This page was changed somewhere else while you had it open. Copy anything you want to keep, then press Undo to load the new version.');
        const edits = JSON.parse(await read(EDITS, parent)).concat(log);
        const file = (path, content) => ({ path, mode: '100644', type: 'blob', content });
        const tree = await api('/git/trees', { base_tree: base, tree: [file(fileOf(page), html), file(EDITS, JSON.stringify(edits, null, 1) + '\n'), ...used.map(([src], i) => ({ path: ROOT + src.slice(1), mode: '100644', type: 'blob', sha: blobs[i].sha }))] });
        const who = { name: 'Sean', email: 'hello@seansolves.com' }, made = await api('/git/commits', { message: `Edit ${page || 'the home page'} on the site`, tree: tree.sha, parents: [parent], author: who, committer: who });
        try { await api(`/git/refs/heads/${BRANCH}`, { sha: made.sha }, 'PATCH'); break; } catch (e) { if (e.status !== 422 || tries > 2) throw e; } // someone else saved first: try again on top of theirs
      }
      const saved = page; busy = false; await open(saved); say('Saved. It will be live in about a minute.');
      for (let i = 0; i < 12; i++) { await new Promise(r => setTimeout(r, 8000)); const t = await fetch('/' + saved, { cache: 'no-store' }).then(r => r.text()).catch(() => ''); if (t === html) { if (page === saved && !changes().length) say('Your changes are live.'); return; } }
      if (page === saved) say('Saved, but it’s taking longer than usual to go live. Check the page again in a few minutes.');
    } catch (e) { say(e.message); } finally { busy = false; mark(); }
  });

  const kept = sessionStorage.getItem(KEY) || localStorage.getItem(KEY);
  if (kept) { $('oops').textContent = 'Signing you in...'; enter(kept, false).then(() => { $('oops').textContent = ''; }).catch(e => { key = ''; if (e.status === 401) { sessionStorage.removeItem(KEY); localStorage.removeItem(KEY); } $('oops').textContent = e.message; }); }
})();
