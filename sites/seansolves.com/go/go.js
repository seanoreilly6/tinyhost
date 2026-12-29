// Sends a short link on, keeping any tags on the address and adding the link's own. The editor writes the pages in this folder.
addEventListener('DOMContentLoaded', () => {
  const l = JSON.parse(document.body.dataset.link), to = new URL(l.to, location.origin);
  if (to.protocol !== 'https:' && to.origin !== location.origin) return;
  for (const [k, v] of new URLSearchParams(location.search)) if (!to.searchParams.has(k)) to.searchParams.set(k, v);
  for (const [k, v] of Object.entries(l.tags || {})) if (!to.searchParams.has('utm_' + k)) to.searchParams.set('utm_' + k, v);
  location.replace(to);
});
