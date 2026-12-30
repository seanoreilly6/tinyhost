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
    const gather = on => {
      const cols = getComputedStyle(cards[0].parentElement).gridTemplateColumns.split(' ').length, n = on.length, from = cards.map(c => [c.offsetLeft, c.offsetTop, c.offsetParent]);
      const to = cols === 3 ? (n > 2 ? [2, 5, 8] : [5, 8]) : [12 - n, 13 - n, 14 - n].slice(0, n), side = innerWidth >= 960; if (cols === 3 && !side) to.splice(0, 9, ...[9, 10, 11].slice(3 - n));
      on.forEach((c, k) => { const i = cards.indexOf(c), j = slot.indexOf(to[k]); [slot[i], slot[j]] = [slot[j], slot[i]]; });
      cards.forEach((c, i) => { c.style.order = slot[i]; c.toggleAttribute('data-far', slot[i] < 4); }); sig.dataset.laid = '';
      if (!calm) cards.forEach((c, i) => { if (!c.offsetParent) return; const [l, t, was] = from[i], x = l - c.offsetLeft, y = t - c.offsetTop, go = { duration: 850, easing: 'cubic-bezier(.45,0,.1,1)' }; if (!was) c.animate([{ opacity: 0 }, {}], go); else if (x || y) c.animate([{ translate: `${x}px ${y}px` }, { translate: '0 0' }], go); });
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
    const tell = async q => {
      const me = ++run; now = q; $$('button', sig).forEach(b => b.setAttribute('aria-pressed', b.dataset.q === q));
      sig.classList.remove('told'); $$('li.in', sig).forEach(l => l.classList.remove('in')); $$('.on', sig).forEach(e => e.classList.remove('on')); svg.replaceChildren(); sig.classList.add('go');
      await wait(260); if (me !== run) return;
      $$('.sig-a', sig).forEach(a => { a.hidden = a.dataset.a !== q; });
      const L = lines(q); const on = [...new Set(L.map(([m]) => m.closest('.scrap')))]; on.forEach(c => c.classList.add('on')); gather(on);
      await wait(950); if (me !== run) return;
      for (const [m, li] of L) {
        m.classList.add('on'); await wait(320); if (me !== run) return;
        const p = document.createElementNS(NS, 'path'); p.setAttribute('d', route(m, li)); svg.append(p);
        if (!calm) { const n = p.getTotalLength(); p.style.strokeDasharray = n; p.animate([{ strokeDashoffset: n }, { strokeDashoffset: 0 }], { duration: 620, easing: 'cubic-bezier(.45,0,.1,1)' }); }
        await wait(480); if (me !== run) return; li.classList.add('in');
      }
      $$('li', sig.querySelector(`[data-a=${q}]`)).forEach(l => l.classList.add('in')); await wait(250); if (me !== run) return; sig.classList.add('told'); lay();
    };
    $$('button', sig).forEach(b => b.addEventListener('click', () => { touched = true; sig.querySelector('.sig-out').setAttribute('aria-live', 'polite'); tell(b.dataset.q); }));
    seen(stage, .3, () => setTimeout(() => { if (!touched) tell(now); }, calm ? 0 : 1100));
    let t; new ResizeObserver(() => { clearTimeout(t); t = setTimeout(lay, 80); }).observe(stage);
  }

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
