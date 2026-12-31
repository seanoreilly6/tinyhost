// The pieces a visitor can use: records into an answer (home), School Analytics (its page), and the example site in two languages (home, School Websites). Without this script each still reads as a finished picture.
document.addEventListener('DOMContentLoaded', () => {
  const calm = matchMedia('(prefers-reduced-motion: reduce)').matches, $$ = (s, e = document) => [...e.querySelectorAll(s)];
  const seen = (el, part, f) => { const o = new IntersectionObserver(([e]) => { if (e.intersectionRatio >= part || e.intersectionRect.height > innerHeight * .5) { o.disconnect(); f(); } }, { threshold: [part, part / 2, .1] }); o.observe(el); };

  // Records into an answer. The words an answer needs are marked where they already sit, and a line carries each one across.
  const sig = document.getElementById('sig');
  if (sig) {
    const stage = sig.querySelector('.sig-stage'), svg = sig.querySelector('.sig-lines'), NS = 'http://www.w3.org/2000/svg'; let run = 0, now = sig.dataset.now, touched = false;
    const cards = $$('.scrap', sig), slot = cards.map((_, i) => i);
    // The records an answer needs trade places with whatever sits nearest to it. Row heights are equal, so nothing below moves.
    const gather = (on, quick = calm) => {
      const cols = getComputedStyle(cards[0].parentElement).gridTemplateColumns.split(' ').length, n = on.length, from = cards.map(c => [c.offsetLeft, c.offsetTop, c.offsetParent]);
      const to = cols === 3 ? (n > 2 ? [2, 5, 8] : [5, 8]) : [12 - n, 13 - n, 14 - n].slice(0, n), side = innerWidth >= 960; if (cols === 3 && !side) to.splice(0, 9, ...[9, 10, 11].slice(3 - n));
      on.forEach((c, k) => { const i = cards.indexOf(c), j = slot.indexOf(to[k]); [slot[i], slot[j]] = [slot[j], slot[i]]; });
      cards.forEach((c, i) => { c.style.order = slot[i]; c.toggleAttribute('data-far', slot[i] < 8); c.toggleAttribute('data-off', slot[i] > 8); }); sig.dataset.laid = '';
      if (!quick) cards.forEach((c, i) => { if (!c.offsetParent) return; const [l, t, was] = from[i], x = l - c.offsetLeft, y = t - c.offsetTop, go = { duration: 520, easing: 'cubic-bezier(.45,0,.1,1)' }; if (!was) c.animate([{ opacity: 0 }, {}], go); else if (x || y) c.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], go); });
    };
    const wait = ms => new Promise(r => setTimeout(r, calm ? 0 : ms));
    const box = (e, o) => { const r = e.getBoundingClientRect(); return { l: r.left - o.left, t: r.top - o.top, r: r.right - o.left, b: r.bottom - o.top }; };
    const marks = q => $$(`.scrap mark[data-q=${q}]`, sig);
    // From the scrap that holds the words to the line of the answer they became.
    const route = (from, li) => {
      const o = stage.getBoundingClientRect(), s = box(from.closest('.scrap'), o), m = box(from.querySelector('span:last-child') || from, o), a = box(sig.querySelector('.sig-out'), o), t = box(li, o), wide = a.l > s.r;
      if (wide) { const y1 = (m.t + m.b) / 2, y2 = t.t + 15, x1 = s.r, x2 = a.l; return `M${x1} ${y1}C${x1 + (x2 - x1) * .55} ${y1} ${x2 - Math.min(70, (x2 - x1) * .6)} ${y2} ${x2} ${y2}`; }
      const x1 = (s.l + s.r) / 2, i = [...li.parentElement.children].indexOf(li), x2 = a.l + 24 + i * 22; return `M${x1} ${s.b}C${x1} ${s.b + (a.t - s.b) * .6} ${x2} ${a.t - 34} ${x2} ${a.t}`;
    };
    const lines = q => { const A = sig.querySelector(`[data-a=${q}]`), li = $$('li', A); return marks(q).map((m, i) => [m, li[Math.min(i, li.length - 1)]]); };
    const lay = () => $$('path', svg).forEach((p, i) => { const [m, li] = lines(now)[i]; p.setAttribute('d', route(m, li)); p.style.strokeDasharray = p.style.strokeDashoffset = ''; });
    const draw = async (q, me, gap) => {
      for (const [m, li] of lines(q)) {
        m.classList.add('on'); const p = document.createElementNS(NS, 'path'); p.setAttribute('d', route(m, li)); svg.append(p);
        if (!calm) { const n = p.getTotalLength(); p.style.strokeDasharray = n; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 420, easing: 'cubic-bezier(.45,0,.1,1)' }); }
        await wait(gap); if (me !== run) return; li.classList.add('in');
      }
      $$('li', sig.querySelector(`[data-a=${q}]`)).forEach(l => l.classList.add('in')); await wait(240); if (me !== run) return; sig.classList.add('told'); lay();
    };
    const pull = (q, quick) => { const on = [...new Set(marks(q).map(m => m.closest('.scrap')))]; on.forEach(c => c.classList.add('on')); gather(on, quick); };
    // The answer shows at once. The records behind it move into place, and a line ties each one to its fact.
    const tell = async q => {
      const me = ++run; now = q; $$('button', sig).forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
      sig.classList.remove('told'); $$('li.in', sig).forEach(l => l.classList.remove('in')); $$('.on', sig).forEach(e => e.classList.remove('on')); svg.replaceChildren();
      $$('.sig-a', sig).forEach(a => { a.hidden = a.dataset.a !== q; }); pull(q); await wait(480); if (me === run) draw(q, me, 170);
    };
    $$('button', sig).forEach(b => b.addEventListener('click', () => { touched = true; sig.querySelector('.sig-out').setAttribute('aria-live', 'polite'); tell(b.dataset.q); }));
    pull(now, true); seen(stage, .15, () => setTimeout(() => { if (!touched) draw(now, run, 140); }, calm ? 0 : 250));
    let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(lay, 80); }).observe(stage);
  }

  // The thread: one document carried through (line), or one fact reaching every page that shows it (fan).
  $$('[data-thread]').forEach(box => {
    const NS = 'http://www.w3.org/2000/svg', svg = document.createElementNS(NS, 'svg'), nodes = $$('[data-node]', box), pairs = box.dataset.thread === 'fan' ? nodes.slice(1).map(n => [nodes[0], n]) : nodes.slice(1).map((n, i) => [nodes[i], n]);
    svg.setAttribute('class', 'thread'); svg.setAttribute('aria-hidden', 'true'); const paths = pairs.map(() => svg.appendChild(document.createElementNS(NS, 'path')));
    // The stops are drawn over the line; the ones in the page only hold their places.
    const stops = nodes.map((n, i) => { const g = svg.appendChild(document.createElementNS(NS, 'g')); g.appendChild(document.createElementNS(NS, 'circle')).setAttribute('r', box.dataset.thread === 'fan' ? 8 : 16); if (box.dataset.thread === 'line') { const t = g.appendChild(document.createElementNS(NS, 'text')); t.textContent = i + 1; t.setAttribute('y', 6); } return g; }); box.append(svg);
    const lay = () => { const o = box.getBoundingClientRect(), at = n => { const r = n.getBoundingClientRect(); return [r.left + r.width / 2 - o.left, r.top + r.height / 2 - o.top]; };
      pairs.forEach(([a, b], i) => { const [x1, y1] = at(a), [x2, y2] = at(b), dx = x2 - x1, dy = y2 - y1; paths[i].setAttribute('d', Math.abs(dx) < 40 ? `M${x1} ${y1}L${x2} ${y2}` : Math.abs(dy) > Math.abs(dx) * .7 && box.dataset.thread === 'line' ? `M${x1} ${y1}C${x1} ${y1 + dy * .6} ${x2} ${y2 - dy * .6} ${x2} ${y2}` : `M${x1} ${y1}C${x1 + dx * .55} ${y1} ${x2 - dx * .55} ${y2} ${x2} ${y2}`); }); };
    const place = lay, spots = () => { const o = box.getBoundingClientRect(); nodes.forEach((n, i) => { const r = n.getBoundingClientRect(); stops[i].style.translate = `${r.left + r.width / 2 - o.left}px ${r.top + r.height / 2 - o.top}px`; }); }, all = () => { place(); spots(); };
    all(); new ResizeObserver(all).observe(box); if (calm) { stops.forEach(n => n.classList.add('in')); return; }
    box.classList.add('waiting'); seen(box, .35, () => { all(); box.classList.remove('waiting'); stops[0].classList.add('in'); const fan = box.dataset.thread === 'fan';
      paths.forEach((p, i) => { const n = p.getTotalLength(), delay = 200 + i * (fan ? 160 : 620); p.style.strokeDasharray = n; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 620, delay, easing: 'cubic-bezier(.45,0,.1,1)', fill: 'backwards' }).finished.then(() => { p.style.strokeDasharray = ''; stops[i + 1].classList.add('in'); }); }); });
  });

  // The example school site, in English or Spanish.
  $$('.swap').forEach(box => { const B = $$('[data-swap]', box); B.forEach(b => b.addEventListener('click', () => { B.forEach(x => x.setAttribute('aria-pressed', x === b)); $$('img[data-en]', box).forEach(i => { i.src = i.dataset[b.dataset.swap]; }); })); });

  // School Analytics. Everything it says is worked out from the numbers in data-d:
  // applied, offered, enrolled, still here, waitlisted, turned an offer down.
  const ex = document.getElementById('ex');
  if (ex) {
    const D = JSON.parse(ex.dataset.d), A = D.all, name = g => g === 'all' ? 'All grades' : /^K/.test(g) ? g : 'Grade ' + g, pc = (a, b) => Math.round(a / b * 100); let touched = false;
    const grades = Object.keys(D).filter(g => g !== 'all'), top = f => grades.reduce((a, g) => f(D[g]) > f(D[a]) ? g : a);
    const say = g => {
      const [ap, of, en, st, wl, no] = D[g];
      if (g === 'all') return [`About a third of applicants enrolled: ${en} of ${ap.toLocaleString()}.`, 'Pick a grade to see where it differs.'];
      const small = ap < 30 ? ` Only ${ap} families applied, so one or two change these figures a lot.` : '', dn = pc(no, of), dA = pc(A[5], A[1]), wn = pc(wl, ap), wA = pc(A[4], A[0]), on = pc(of, ap), oA = pc(A[1], A[0]);
      // The gap that stands out most from the whole school, in points. Turning down offers and leaving matter most to act on.
      const c = [[dn - dA, `${no} of ${of} offers were turned down. That’s ${dn}%, against ${dA}% across the school.`, 'Ask a few of those families what decided it.'], [wn - wA, `${wl} of ${ap} applicants were still on the waitlist. That’s ${wn}%, against ${wA}% across the school.`, 'Check whether seats were the limit before planning more outreach.'], [(oA - on) * .7, `${of} of ${ap} applicants were offered a seat. That’s ${on}%, against ${oA}% across the school.`, 'See what happened to the rest: no seat, not eligible, or still undecided.']].sort((x, y) => y[0] - x[0])[0];
      if (g === top(r => r[5]) && no / A[5] > .2) return [`${pc(no, A[5])}% of all the offers turned down were in ${name(g).toLowerCase()}: ${no} of ${A[5]}.`, `The rate is ordinary (${dn}%, against ${dA}% across the school). There are just more families here, so it’s where asking would teach you the most.`];
      if (c[0] >= 5) return [c[1], c[2] + small];
      const e = pc(en, ap), eA = pc(A[2], A[0]);
      if (e - eA >= 5) return [`${e} of every 100 applicants enrolled, against ${eA} across the school.`, 'Worth finding out what is working here.' + small];
      return [`${name(g)} looks like the rest of the school: ${pc(en, ap)} of every 100 applicants enrolled.`, `Across the school it’s ${pc(A[2], A[0])}.` + small];
    };
    const show = g => {
      $$('button', ex).forEach(b => b.setAttribute('aria-pressed', b.dataset.g === g)); ex.querySelector('.ex2-name').textContent = name(g);
      $$('dd', ex).forEach((d, i) => { d.querySelector('i').style.width = D[g][i] / D[g][0] * 100 + '%'; d.querySelector('b').textContent = D[g][i].toLocaleString(); });
      const [a, b] = say(g); ex.querySelector('.ex2-say').textContent = a; ex.querySelector('.ex2-next').textContent = b;
    };
    $$('button', ex).forEach(b => b.addEventListener('click', () => { touched = true; ex.querySelector('.ex2-find').setAttribute('aria-live', 'polite'); show(b.dataset.g); }));
    seen(ex, .45, () => setTimeout(() => { if (!touched && !calm) { show('9'); ex.querySelector('h3').textContent = 'Now you pick a grade'; } }, 1800));
  }
});
