(() => {
  const make = (tag, cls, parent, html = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.innerHTML = html;
    return el;
  };
  const button = (text, parent, fn) => {
    const b = make('button', 't-btn', parent, text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const link = (text, parent, href) => Object.assign(make('a', 't-btn', parent, text), { href, target: '_blank', rel: 'noreferrer' });
  const store = {
    get: k => { try { return localStorage.getItem(k) || ''; } catch { return ''; } },
    set: (k, v) => { try { localStorage.setItem(k, v); } catch {} }
  };
  const copy = async (text, b) => {
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
  };
  const cards = [...document.querySelectorAll('#portfolio .card')];
  const grid = cards[0]?.parentElement;
  const search = document.getElementById('project-search');

  if (grid && search) {
    fetch('https://api.github.com/users/IblameMyth/repos?per_page=100')
      .then(r => r.ok ? r.json() : Promise.reject())
      .then(repos => {
        cards.forEach(card => {
          const url = card.querySelector('a[href*="github.com"]')?.href.replace(/\/$/, '');
          const repo = repos.find(r => r.html_url.toLowerCase() === url?.toLowerCase());
          if (!repo) return;
          const date = new Date(repo.pushed_at).toLocaleDateString('en-IN', { month: 'short', year: 'numeric' });
          make('small', 't-meta', card, `${repo.language ? repo.language + ', ' : ''}updated ${date}`);
        });
      })
      .catch(() => {});

    // 4. "/" to search, clear button and empty state
    const empty = make('p', 't-empty', grid.parentElement, 'No project matches that search. ');
    grid.before(empty);
    empty.hidden = true;
    const clear = () => { search.value = ''; search.dispatchEvent(new Event('input')); search.focus(); };
    button('Clear search', empty, clear);
    search.addEventListener('input', () => { empty.hidden = cards.some(c => !c.hidden); });
    search.placeholder = 'Search projects ( / )';
    addEventListener('keydown', e => {
      if (e.key === '/' && !/INPUT|TEXTAREA/.test(document.activeElement.tagName)) { e.preventDefault(); search.focus(); }
      if (e.key === 'Escape' && document.activeElement === search) clear();
    });

  }

  // 9. Message templates, 10. saved draft and character count
  const form = document.querySelector('.m-form');
  if (form) {
    const { who, msg } = form.elements;
    const starts = make('div', 't-row', form);
    form.prepend(starts);
    const count = make('small', 't-meta', form);
    msg.after(count);
    msg.maxLength = 1000;
    const update = () => {
      count.textContent = `${msg.value.length} / 1000`;
      store.set('who', who.value);
      store.set('msg', msg.value);
    };
    [['Internship', 'Hi Mithilesh, we have an internship opening and would like to talk.'], ['Freelance', 'Hi Mithilesh, I need a website built. Here are the details: '], ['Collaborate', 'Hi Mithilesh, I would like to work on a project with you: ']]
      .forEach(([name, text]) => button(name, starts, () => { if (!msg.value || confirmReplace()) { msg.value = text; update(); msg.focus(); } }));
    // Only empty or untouched template text is replaced, so typed messages are never lost
    const confirmReplace = () => /^Hi Mithilesh, [^\n]*(talk\.|: )$/.test(msg.value);
    who.value = store.get('who');
    msg.value = store.get('msg');
    form.addEventListener('input', update);
    update();
  }

  // 11. Offline notice
  const off = make('p', 't-offline', document.body, 'You are offline. Saved pages still work.');
  off.setAttribute('role', 'status');
  const net = () => { off.hidden = navigator.onLine; };
  addEventListener('online', net);
  addEventListener('offline', net);
  net();
})();
