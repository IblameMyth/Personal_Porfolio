(() => {
  const make = (tag, cls, parent, text = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const swipe = (el, fn, skip) => {
    let x, y;
    el.addEventListener('touchstart', e => {
      x = skip?.(e.target) || e.touches.length > 1 ? null : e.touches[0].clientX;
      y = e.touches[0].clientY;
    }, { passive: true });
    el.addEventListener('touchend', e => {
      if (x == null) return;
      const dx = e.changedTouches[0].clientX - x, dy = e.changedTouches[0].clientY - y;
      if (Math.abs(dx) > 60 && Math.abs(dx) > Math.abs(dy) * 1.7) fn(dx < 0 ? 1 : -1);
    }, { passive: true });
  };

  // 3D project carousel
  const cards = [...document.querySelectorAll('#portfolio .card')];
  if (cards.length) {
    const grid = cards[0].parentElement;
    const bar = make('div', 'c-bar', grid.parentElement);
    grid.before(bar); // the card container must stay last
    let at = 0;
    const list = () => cards.filter(c => !c.hidden);
    const paint = () => {
      const seen = list(), n = seen.length;
      at = n ? (at + n) % n : 0;
      seen.forEach((card, i) => {
        let o = i - at;
        if (o > n / 2) o -= n;
        if (o < -n / 2) o += n;
        card.style.setProperty('--o', o);
        card.style.setProperty('--a', Math.abs(o));
        card.classList.toggle('c-side', o !== 0);
        card.classList.toggle('c-far', Math.abs(o) > 2);
        card.inert = false;
      });
      count.textContent = n ? `${at + 1} / ${n}` : '0 / 0';
    };
    const go = d => { at += d; paint(); };
    const control = (text, label, fn) => {
      const b = make('button', 't-btn', bar, text);
      b.type = 'button';
      b.setAttribute('aria-label', label);
      b.onclick = fn;
      return b;
    };
    control('‹', 'Previous project', () => go(-1));
    const count = make('span', 'c-count', bar);
    control('›', 'Next project', () => go(1));
    const all = control('Show all', 'Switch between carousel and grid', () => {
      const on = grid.classList.toggle('c3d');
      all.textContent = on ? 'Show all' : 'Carousel';
    });
    grid.classList.add('c3d');
    grid.addEventListener('repaint', () => { at = 0; paint(); });
    grid.addEventListener('show', e => { at = list().indexOf(e.detail); paint(); });
    // a tap on a side card brings it to the front instead of following its links
    grid.addEventListener('click', e => {
      const card = e.target.closest('.card');
      if (!grid.classList.contains('c3d') || !card?.classList.contains('c-side')) return;
      e.preventDefault();
      e.stopPropagation();
      at = list().indexOf(card);
      paint();
    }, true);
    // keyboard users: the focused card comes to the front
    grid.addEventListener('focusin', e => { if (!e.target.matches(':focus-visible')) return; at = list().indexOf(e.target.closest('.card')); paint(); });
    addEventListener('keydown', e => {
      const r = grid.getBoundingClientRect();
      if (r.bottom < 0 || r.top > innerHeight || /INPUT|TEXTAREA/.test(document.activeElement.tagName) || document.querySelector('dialog[open]')) return;
      if (e.key === 'ArrowLeft') go(-1);
      if (e.key === 'ArrowRight') go(1);
    });
    // drag to warp: cards follow the finger, then snap to the nearest project
    let start = null, shift = 0, last = 0, dragged = false;
    grid.addEventListener('pointerdown', e => {
      dragged = false;
      if (grid.classList.contains('c3d') && e.button === 0) { start = last = e.clientX; shift = 0; }
    });
    addEventListener('pointermove', e => {
      if (start == null || (!dragged && Math.abs(e.clientX - start) < 8)) return;
      dragged = true;
      grid.classList.add('dragging');
      shift = (e.clientX - start) / (grid.clientWidth * .45);
      const seen = list(), n = seen.length, skew = Math.max(-6, Math.min(6, (e.clientX - last) / 3));
      last = e.clientX;
      seen.forEach((card, i) => {
        const o = ((i - at + shift + n / 2) % n + n) % n - n / 2;
        card.style.setProperty('--o', o);
        card.style.setProperty('--a', Math.abs(o));
        card.style.setProperty('--v', skew);
        card.classList.toggle('c-far', Math.abs(o) > 2);
      });
    });
    const drop = () => {
      if (start == null) return;
      start = null;
      grid.classList.remove('dragging');
      cards.forEach(c => c.style.setProperty('--v', 0));
      if (dragged) go(-Math.round(shift));
    };
    addEventListener('pointerup', drop);
    addEventListener('pointercancel', drop);
    grid.addEventListener('click', e => { if (dragged) { e.preventDefault(); e.stopPropagation(); dragged = false; } }, true);
    grid.addEventListener('dragstart', e => e.preventDefault());
    document.getElementById('project-search')?.addEventListener('input', () => { at = 0; paint(); });
    document.querySelector('.m-pick')?.remove(); // "Surprise me" scrolled the grid, which no longer applies
    paint();
  }

  // Glass dock: sliding bubble, and swipe the page to change tabs
  const dock = document.querySelector('.mobile-dock');
  if (!dock) return;
  const links = [...dock.querySelectorAll('.dock-link')];
  const lens = make('i', 'c-lens', dock);
  lens.setAttribute('aria-hidden', 'true');
  const active = () => Math.max(0, links.findIndex(l => l.classList.contains('is-active')));
  const move = () => {
    const l = links[active()];
    lens.style.width = `${l.offsetWidth}px`;
    lens.style.translate = `${l.offsetLeft}px`;
  };
  new MutationObserver(move).observe(dock, { subtree: true, attributeFilter: ['class'] });
  new ResizeObserver(move).observe(dock);
  const tab = d => {
    const next = links[active() + d];
    if (!next) return;
    next.click();
    document.querySelector(next.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  };
  swipe(document.body, d => { if (matchMedia('(max-width: 760px)').matches) tab(d); },
    t => t.closest('.c3d, dialog, input, textarea, pre, .marquee, .mobile-dock'));
  // slide a finger along the dock, like an iPhone tab bar
  dock.addEventListener('touchmove', e => {
    const x = e.touches[0].clientX;
    const hit = links.find(l => { const r = l.getBoundingClientRect(); return x >= r.left && x <= r.right; });
    if (hit && !hit.classList.contains('is-active')) {
      links.forEach(l => l.classList.toggle('is-active', l === hit));
      hit.dataset.drag = 1;
    }
  }, { passive: true });
  dock.addEventListener('touchend', () => {
    const hit = links.find(l => l.dataset.drag && l.classList.contains('is-active'));
    links.forEach(l => delete l.dataset.drag);
    if (hit) document.querySelector(hit.getAttribute('href'))?.scrollIntoView({ behavior: 'smooth' });
  });
})();
