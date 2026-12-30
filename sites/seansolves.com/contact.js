// Turns the contact form into an email
addEventListener('DOMContentLoaded', () => {
const $ = id => document.getElementById(id), said = $('said'), q = new URLSearchParams(location.search);
if ([...$('tool').options].some(o => o.value === q.get('about'))) $('tool').value = q.get('about');
if (q.get('problem')) $('problem').value = q.get('problem').slice(0, 1000);
const why = { pilot: q.get('about') === 'choiceready' ? 'Becoming a founding school' : 'Becoming a pilot partner', demo: 'A personalized demo', proposal: 'A website proposal', assessment: 'A website assessment', start: 'Using it at my organization', interest: 'Following its progress', data: 'A project with our own data' }[q.get('for')];
// Questions that only matter for ChoiceReady or a website. Hidden ones are left out of the email.
const groups = [...document.querySelectorAll('[data-for]')], ASK = { choiceready: 'How do you handle applications now, and what’s hardest?', website: 'What isn’t working on your website now?' };
const fit = () => { groups.forEach(g => { g.hidden = g.dataset.for !== $('tool').value; }); $('ask-label').textContent = ASK[$('tool').value] || 'What’s happening?'; };
fit(); $('tool').addEventListener('change', fit);
const extras = () => groups.filter(g => !g.hidden).flatMap(g => [...g.querySelectorAll('[data-say]')]).filter(f => f.value.trim()).map(f => f.dataset.say + ': ' + f.value.trim());
const about = () => $('tool').value && $('tool').selectedOptions[0].text;
const showWhy = () => { $('why').hidden = !(why && $('tool').value === q.get('about')); $('why').textContent = 'Your email will mention: ' + why + '.'; };
showWhy(); $('tool').addEventListener('change', showWhy);
// Someone coming from a tool starts with a sentence. It follows the menu until they write their own.
let ours = '';
const start = () => { const o = $('tool').selectedOptions[0], n = o.text; if ($('problem').value !== ours) return;
  $('problem').value = ours = o.closest('optgroup') ? (o.value === 'website' ? 'I’m interested in a new website.' : `I’m interested in ${/Tool$|Tracker$|Explorer$/.test(n) ? 'the ' : ''}${n}.`) : ''; };
start(); $('tool').addEventListener('change', start);
const letter = () => ['Hi Sean,', $('problem').value.trim(), $('better').value.trim() && 'What better would look like:\n' + $('better').value.trim(),
  [about() && 'About: ' + about(), !$('why').hidden && 'Interested in: ' + why, $('org').value.trim() && 'Organization: ' + $('org').value.trim(), $('role').value.trim() && 'Role: ' + $('role').value.trim(), ...extras(), $('call').value.trim() && 'A call: ' + $('call').value.trim()].filter(Boolean).join('\n'), $('name').value.trim()].filter(Boolean).join('\n\n');
const ready = () => { const ok = !!$('problem').value.trim(); $('oops').textContent = ok ? '' : 'Please add a sentence about what\'s happening.'; $('problem').setAttribute('aria-invalid', !ok); if (!ok) $('problem').focus(); return ok; };
const subject = () => about() ? about() + (why && !$('why').hidden ? ': ' + why[0].toLowerCase() + why.slice(1) : ': a question') : 'A problem to solve', e_ = encodeURIComponent;
$('ask').addEventListener('submit', e => { e.preventDefault(); if (!ready()) return; said.textContent = "Your email app should open now. If nothing happens, use one of the links below the button."; location.href = `mailto:hello@seansolves.com?subject=${e_(subject())}&body=${e_(letter())}`; });
document.querySelectorAll('[data-web]').forEach(b => b.addEventListener('click', () => { if (!ready()) return;
  open(b.dataset.web === 'gmail' ? `https://mail.google.com/mail/?view=cm&fs=1&to=hello@seansolves.com&su=${e_(subject())}&body=${e_(letter())}` : `https://outlook.office.com/mail/deeplink/compose?to=hello@seansolves.com&subject=${e_(subject())}&body=${e_(letter())}`, '_blank', 'noopener');
  said.textContent = 'A draft is opening in a new tab. Press send there when it looks right.'; }));
$('copy').addEventListener('click', async () => { if (!ready()) return; try { await navigator.clipboard.writeText(letter()); said.textContent = 'Copied. Paste it into an email to hello@seansolves.com.'; } catch { said.textContent = "Copying didn't work here. You can email hello@seansolves.com directly."; } });
});
