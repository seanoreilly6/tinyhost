// What a Choice season takes, from the visitor's own numbers, beside the plan that fits. Nothing is sent anywhere.
// The prices come from the table on the same page.
addEventListener('DOMContentLoaded', () => {
  const f = document.getElementById('season'); if (!f) return;
  const v = id => Math.max(0, +document.getElementById(id).value || 0), n = x => Math.round(x).toLocaleString('en-US'), out = document.getElementById('season-out');
  const plans = [...document.querySelectorAll('tr[data-up-to]')].map(r => ({ name: r.cells[0].textContent, upTo: +r.dataset.upTo, year: +r.dataset.year, setup: +r.dataset.setup }));
  const show = () => {
    document.getElementById('s-cut-out').textContent = v('s-cut') + '%';
    const apps = v('s-apps'), hours = apps * v('s-min') / 60 + v('s-audit'), rate = v('s-rate'), cut = v('s-cut') / 100, plan = plans.find(p => apps <= p.upTo), row = (k, x) => `<div><dt>${k}</dt><dd>${x}</dd></div>`;
    if (!apps || !v('s-min') || !rate) { out.innerHTML = '<p>Fill in the first three numbers to see your season.</p>'; return; }
    out.innerHTML = `<p class="big">${n(hours)} hours a year</p><p>What the work takes now, or about $${n(hours * rate)} of staff time.</p><dl class="sums">`
      + row(`If it took ${v('s-cut')}% less time`, `${n(hours * cut)} hours for other work, worth about $${n(hours * cut * rate)}`)
      + (plan ? row('The plan that fits', `${plan.name}, up to ${n(plan.upTo)} applications`) + row('License, each year', `$${n(plan.year)}, or about $${n(plan.year / apps)} an application`) + row('First year, with setup', `$${n(plan.year + plan.setup)}`)
        : row('The plan that fits', 'School network, priced for your schools')) + '</dl>';
  };
  f.addEventListener('input', show); f.addEventListener('submit', e => e.preventDefault()); show();
});
