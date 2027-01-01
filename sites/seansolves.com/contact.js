// The inquiry forms. Sends what someone typed to the site's server and says so only once it's saved. If that fails,
// nothing typed is lost: the same words are offered as an email.
addEventListener('DOMContentLoaded', () => {
  const TO = 'https://wi-schools-explorer.vercel.app/api/inquiry', began = performance.now(), $ = id => document.getElementById(id), q = new URLSearchParams(location.search);
  const FIX = { name: 'Please add your name.', email: 'Please check your email address.', org: 'Please add your school or organization.', volume: 'Please pick the closest number. “Not sure” is fine.', site: 'Please add the address of your website.', message: 'Please add a sentence about what’s happening.' };
  const goal = t => dispatchEvent(new CustomEvent('goal', { detail: t }));

  // The contact page: one form that asks only what its subject needs.
  const pick = $('kind'), page = pick && {
    'choiceready-demo': ['See ChoiceReady with your season in mind', 'Four questions, about a minute. I’ll show you the parts that matter to your school.', 'I’ll write back to find a time. We’d walk through the demo with your programs and volume in mind. It doesn’t commit you to anything.', 'What do you do now, and what’s hardest?', 'Request a demo'],
    'choiceready-founding': ['Help shape a better Choice application season', 'Founding schools pay 20% less for their first two years, and have a direct say in what gets better.', 'I’ll write back to learn how your season works. If it looks like a fit, we’d put the price, the dates and what we’d measure in writing before you decide.', 'How do you handle applications now?', 'Ask about founding schools'],
    'website-assessment': ['Find out what I’d fix first on your website', 'Send me the address. I’ll look at it the way a family would, on a phone.', 'You’ll get a short note back with the first things I’d fix. I write it myself, and there’s no charge for it.', 'What bothers you about it?', 'Request an assessment'],
    'website-proposal': ['Ask for a website proposal', 'Tell me a little about your school and the site you have.', 'I’ll write back with questions, and suggest a time to talk. You’ll have the scope and the price in writing before any work starts.', 'What isn’t working now?', 'Request a proposal'],
    general: ['Let’s solve a problem', 'Tell me what’s getting in the way, in as much detail as you like.', 'If it sounds like something I can help with, I’ll suggest a time to talk. If it doesn’t, I’ll say so.', 'What’s happening?', 'Send it'],
  };
  if (page) {
    const about = q.get('about'), why = q.get('for'), tool = [...$('about').options].find(o => o.value && o.dataset.slug === about);
    pick.value = about === 'choiceready' ? (why === 'pilot' ? 'choiceready-founding' : 'choiceready-demo') : about === 'website' ? (why === 'assessment' ? 'website-assessment' : 'website-proposal') : 'general';
    if (tool) $('about').value = tool.value;
    if (tool && why === 'pilot') $('message').value = 'I’d like to ask about becoming a pilot partner.';
    if (q.get('problem')) $('message').value = q.get('problem').slice(0, 1000);
    const fit = () => { const k = pick.value, [h, lead, next, ask, send] = page[k]; $('title').textContent = h; $('lead').textContent = lead; $('next').textContent = next; $('ask-label').firstChild.data = ask + ' '; $('send').textContent = send;
      document.querySelectorAll('[data-for]').forEach(g => { g.hidden = !g.dataset.for.split(' ').includes(k); }); $('message').required = k === 'general'; $('ask-label').querySelector('span').hidden = k === 'general'; $('org-may').hidden = $('org').required = k.startsWith('choiceready'); };
    fit(); pick.addEventListener('change', () => { fit(); $('said').textContent = ''; });
  }

  document.querySelectorAll('form[data-inquiry]').forEach(f => {
    const said = f.querySelector('[role=status]'), button = f.querySelector('[type=submit]'), seen = e => !e.closest('[hidden]'), kind = () => f.dataset.inquiry || pick.value; let started = false, busy = false;
    const fields = () => [...f.querySelectorAll('input,select,textarea')].filter(e => e.name && seen(e)), name = e => f.querySelector(`label[for="${e.id}"]`)?.firstChild.data.trim() ?? e.name;
    f.addEventListener('input', e => { if (!started && e.target.id !== 'kind') { started = true; goal('Started: ' + kind()); } e.target.removeAttribute('aria-invalid'); });
    const stop = (e, text) => { said.className = 'bad'; said.textContent = text; if (e) { e.setAttribute('aria-invalid', 'true'); e.focus(); } };
    const byEmail = text => { stop(null, text + ' '); const a = document.createElement('a'), d = fields().filter(e => e.value.trim() && e.name !== 'kind' && e.name !== 'nickname'); a.textContent = 'send it as an email instead';
      a.href = `mailto:hello@seansolves.com?subject=${encodeURIComponent('From seansolves.com')}&body=${encodeURIComponent(d.map(e => `${name(e)}: ${e.value.trim()}`).join('\n'))}`; said.append('You can try again, or ', a, '. What you typed is still here.'); };
    f.addEventListener('submit', async e => {
      e.preventDefault(); if (busy) return;
      const all = fields(), wrong = all.find(x => x.required && !x.value.trim()) ?? all.find(x => x.type === 'email' && !/^\S+@\S+\.[a-z]{2,}$/i.test(x.value.trim()));
      if (wrong) return stop(wrong, FIX[wrong.name]);
      busy = true; const words = button.textContent; button.textContent = 'Sending…'; button.setAttribute('aria-disabled', 'true'); said.className = ''; said.textContent = '';
      const body = Object.fromEntries(all.map(x => [x.name, x.value])); body.kind = kind(); body.took = Math.round(performance.now() - began);
      let r = null, d = {}; try { r = await fetch(TO, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body), signal: AbortSignal.timeout?.(20000) }); d = await r.json(); } catch { /* said below */ }
      busy = false; button.textContent = words; button.removeAttribute('aria-disabled');
      if (d.error === 'fix') return stop(all.find(x => x.name === d.field), FIX[d.field] ?? 'Something here needs another look.');
      if (d.error === 'busy') return byEmail('A lot of messages have come in, so this one wasn’t sent.');
      if (!r?.ok || !d.ok) return byEmail('That didn’t go through.');
      const done = document.createElement('div'); done.className = 'sent'; done.tabIndex = -1; done.innerHTML = `<h3>Your message is in</h3><p>I read each one myself, and I’ll reply to the address you gave.${d.copy ? ' A short note confirming it is on its way to you now.' : ''}</p><p>${kind().startsWith('website') ? 'While you wait, you can <a href="/demos/website/">try the website editor</a>.' : kind() === 'general' ? 'To add something, write to <a href="mailto:hello@seansolves.com">hello@seansolves.com</a>.' : 'While you wait, you can <a href="/demos/choiceready/index.html#tour-1">take the guided tour</a> or <a href="/files/choiceready-pricing.pdf">share the prices with your team</a>.'}</p>`;
      f.replaceWith(done); done.focus();
    });
  });
});
