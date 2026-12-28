// The busywork calculator
addEventListener('DOMContentLoaded', () => {
;
const $ = id => document.getElementById(id), ids = ['p', 'h', 'w', 'r', 'c'], n = x => Math.round(x).toLocaleString('en-US');
let name = 'this process', words = '';
const v = id => { const e = $(id), x = parseFloat(e.value); return Number.isFinite(x) ? Math.min(+e.max, Math.max(0, x)) : 0; };
const days = h => { const d = h / 8; return d === Math.round(d) ? n(d) : 'about ' + n(d); };
const calc = () => { const all = v('p') * v('h') * v('w'), cut = v('c') / 100, back = all * cut, cost = all * v('r'); $('cv').textContent = v('c') + '%';
  $('out').innerHTML = `<p>You could get back</p><p class="big">${n(back)} hours a year</p><p>That’s ${days(back)} eight-hour days.</p><div class="bar" role="img" aria-label="${n(back)} of ${n(all)} hours could come back"><i style="--w:${v('c')}%"></i></div><p class="small">The filled part is time you could get back, out of ${n(all)} hours spent now.</p><p>Today it takes about $${n(cost)} of staff time each year. The part you could get back is worth about $${n(cost * cut)}.</p>`;
  words = `We spend about ${n(all)} hours a year on ${name.toLowerCase()} (${v('p')} people, ${v('h')} hours a week, ${v('w')} weeks), or about $${n(cost)} of staff time. If ${v('c')}% of it went away, we'd get back about ${n(back)} hours.`;
  $('talk').href = '/contact/?about=custom&problem=' + encodeURIComponent(words); $('said').textContent = ''; };
const mark = b => document.querySelectorAll('#examples button').forEach(x => x.setAttribute('aria-pressed', x === b));
$('examples').addEventListener('click', e => { const b = e.target.closest('button'); if (!b) return; const [label, ...x] = b.dataset.v.split(','); name = label; ids.forEach((id, i) => { $(id).value = x[i]; }); mark(b); calc(); });
$('again').addEventListener('click', () => { $('calc').reset(); name = 'this process'; mark(); calc(); });
$('calc').addEventListener('input', calc); $('calc').addEventListener('submit', e => e.preventDefault());
$('copy').addEventListener('click', async () => { try { await navigator.clipboard.writeText(words + ' (Estimate from seansolves.com)'); $('said').textContent = 'Copied.'; } catch { $('said').textContent = words; } });
mark(); calc();
});
