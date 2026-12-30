// What a Choice season takes, from the visitor's own numbers. Nothing is sent anywhere.
addEventListener('DOMContentLoaded', () => {
  const f = document.getElementById('season'); if (!f) return;
  const v = id => Math.max(0, +document.getElementById(id).value || 0), n = x => Math.round(x).toLocaleString('en-US');
  const show = () => {
    const hours = v('s-apps') * v('s-min') / 60 + v('s-audit'), cost = hours * v('s-rate'), cut = v('s-cut') / 100, people = Math.max(1, v('s-staff'));
    document.getElementById('s-cut-out').textContent = v('s-cut') + '%';
    document.getElementById('season-out').innerHTML = `<p class="big">${n(hours)} hours a year</p><p>About ${n(hours / people)} for each person, and $${n(cost)} of staff time. If the work took ${v('s-cut')}% less time, that would be ${n(hours * cut)} hours, or $${n(cost * cut)}, for something else.</p>`;
  };
  f.addEventListener('input', show); f.addEventListener('submit', e => e.preventDefault()); show();
});
