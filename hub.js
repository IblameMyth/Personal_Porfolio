(() => {
  const $ = (s, r = document) => r.querySelector(s), $$ = (s, r = document) => [...r.querySelectorAll(s)];
  const el = (tag, parent, text = '', cls = '') => { const n = parent.appendChild(document.createElement(tag)); n.textContent = text; n.className = cls; return n; };
  const btn = (parent, text, fn) => { const b = el('button', parent, text, 't-btn'); b.type = 'button'; b.onclick = () => fn(b); return b; };
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const toast = el('div', document.body, '', 'u-toast'); toast.setAttribute('role', 'status');
  let timer;
  const say = t => { toast.textContent = t; toast.classList.add('on'); clearTimeout(timer); timer = setTimeout(() => toast.classList.remove('on'), 2200); };
  const copy = async t => { try { await navigator.clipboard.writeText(t); say('Copied'); } catch { say('Could not copy'); } };
  const mail = $('a[href^="mailto:"]')?.getAttribute('href').split('?')[0];
  const send = (subject, body) => { location.href = `${mail}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`; };
  const modal = el('dialog', document.body, '', 'u-view');
  modal.addEventListener('click', e => { if (e.target === modal) modal.close(); });
  const open = (title, fill) => { modal.close(); modal.replaceChildren(); el('h3', modal, title); fill(modal); btn(modal, 'Close', () => modal.close()); modal.showModal(); };
  const go = n => n?.scrollIntoView({ behavior: 'smooth' });

  const cards = $$('#portfolio .card'), grid = cards[0]?.parentElement;
  const name = c => $('b', c)?.textContent.trim() || 'Project';
  const about = c => $('.about', c)?.textContent.trim() || '';
  const url = c => $('.links a', c)?.href || location.href;
  const show = c => { go($('#portfolio')); grid.dispatchEvent(new CustomEvent('show', { detail: c })); };

  const summary = () => open('30-second summary', m => {
    el('p', m, $$('#home h4, #home h3').map(h => h.textContent.trim()).join(', '));
    cards.forEach(c => el('p', m, `${name(c)}: ${about(c)}`));
    btn(m, 'Copy summary', () => copy(`Mithilesh Laddha\n${cards.map(c => `${name(c)}: ${url(c)}`).join('\n')}\n${location.href}`));
  });
  const resume = () => open('Résumé', m => {
    const f = el('iframe', m, '', 'u-pdf'); f.src = 'Mithilesh_Laddha.pdf'; f.title = 'Résumé preview';
    const a = el('a', m, 'Download PDF', 't-btn'); a.href = f.src; a.download = '';
  });
  const brief = () => open('Plan your project', m => {
    const pick = (label, items) => { const l = el('label', m, label), s = el('select', l); items.forEach(i => el('option', s, i)); return s; };
    const type = pick('What do you need?', ['Website', 'Web app', 'Redesign', 'API integration']);
    const when = pick('When?', ['Within 2 weeks', 'Within a month', 'Flexible']);
    btn(m, 'Write the email', () => send(`${type.value} enquiry`, `Hi Mithilesh,\n\nI need: ${type.value}\nTimeline: ${when.value}\n\nDetails: `));
  });
  const meet = () => open('Request a call', m => {
    const i = el('input', m); i.type = 'datetime-local'; i.setAttribute('aria-label', 'Preferred date and time');
    btn(m, 'Write the email', () => i.value ? send('Call request', `Hi Mithilesh,\n\nCan we talk on ${new Date(i.value).toLocaleString()} (${Intl.DateTimeFormat().resolvedOptions().timeZone})?`) : say('Pick a date and time first'));
  });
  const share = async () => { try { if (navigator.share) await navigator.share({ title: document.title, url: location.href }); else await copy(location.href); } catch {} };
  const toggle = (cls, label) => { const on = document.documentElement.classList.toggle(cls); save(cls, on); say(`${label} ${on ? 'on' : 'off'}`); };
  ['u-big', 'u-contrast', 'u-calm'].forEach(c => load(c, false) && document.documentElement.classList.add(c));
  const keys = () => open('Keyboard shortcuts', m => ['Ctrl K: quick menu', '/: search projects', '← →: move projects', 'T: tools', '?: this list'].forEach(t => el('p', m, t)));
  const tools = () => open('Tools', m => {
    const box = el('div', m, '', 'u-tiles');
    [['30-second summary', summary], ['Preview résumé', resume], ['Plan a project', brief], ['Request a call', meet],
     ['Share portfolio', share], ['Print page', () => { modal.close(); print(); }], ['Shortcuts', keys]].forEach(([t, f]) => btn(box, t, f));
    [['Larger text', 'u-big'], ['High contrast', 'u-contrast'], ['Calm mode', 'u-calm']].forEach(([t, c]) => {
      const b = btn(box, t, () => { toggle(c, t); b.setAttribute('aria-checked', document.documentElement.classList.contains(c)); });
      b.classList.add('u-switch'); b.setAttribute('role', 'switch');
      b.setAttribute('aria-checked', document.documentElement.classList.contains(c));
    });
  });
  addEventListener('keydown', e => {
    if (e.ctrlKey || e.metaKey || e.altKey || /INPUT|TEXTAREA|SELECT/.test(document.activeElement.tagName) || $('dialog[open]')) return;
    if (e.key.toLowerCase() === 't') tools();
    if (e.key === '?') keys();
  });

  if (grid) {
    const bar = document.createElement('div'); bar.className = 'u-bar'; $('.c-bar')?.before(bar);
    const select = el('select', bar); select.setAttribute('aria-label', 'Jump to project');
    el('option', select, 'Jump to project…'); cards.forEach(c => el('option', select, name(c)));
    select.onchange = () => { const c = cards[select.selectedIndex - 1]; if (c && !c.hidden) show(c); };
  }

  $('#services h3')?.parentElement.parentElement.classList.add('u-bento');
  $$('#services h3').forEach(h => btn(h.parentElement, 'Ask about this', () => send(`${h.textContent.trim()} enquiry`, 'Hi Mithilesh,\n\n')));
  const skills = $('#skills');
  if (skills) btn(skills, 'Copy skills list', () => copy($$('p', skills).map(p => p.textContent.trim()).filter(Boolean).join(', ')));
  $$('section[id] > h2, footer h2').forEach(h => {
    const b = btn(h, '#', () => copy(`${location.href.split('#')[0]}#${h.closest('section').id}`));
    b.classList.add('u-anchor'); b.setAttribute('aria-label', 'Copy link to this section');
  });
  // Offer to return to the last section visited
  const last = load('last', ''), target = last && last !== 'home' && document.getElementById(last);
  if (target && !location.hash) {
    const b = btn(document.body, `Continue at ${last === 'portfolio' ? 'projects' : last}`, () => { go(target); b.remove(); });
    b.classList.add('u-resume'); setTimeout(() => b.remove(), 8000);
  }
  const watch = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && save('last', e.target.id)), { rootMargin: '-45% 0px -45%' });
  $$('section[id]').forEach(s => watch.observe(s));
})();
