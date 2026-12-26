(() => {
  const el = (tag, parent, props = {}) => Object.assign(parent.appendChild(document.createElement(tag)), props);

  // Liquid glass tab lens: rests on the current section, can be dragged between tabs
  const list = document.querySelector('header nav ul');
  if (list) {
    const links = [...list.querySelectorAll('a')];
    const lens = el('i', list.parentElement, { className: 'u-lens' });
    lens.setAttribute('aria-hidden', 'true');
    const current = () => list.querySelector('a.active') || links[0];
    const still = matchMedia('(prefers-reduced-motion: reduce)');
    let drag = null, moved = false, lock = null, timer, at;
    const box = a => a.getBoundingClientRect();
    const place = (x, link) => {
      const b = box(link), base = box(list.parentElement);
      lens.style.width = `${b.width}px`;
      lens.style.height = `${b.height}px`;
      lens.style.translate = `${x ?? b.left - base.left}px ${b.top - base.top}px`;
    };
    const put = link => {
      if (at && at !== link && !still.matches) lens.animate({ scale: ['1 1', '1.28 .82', '.94 1.07', '1 1'] }, { duration: 520, easing: 'ease-out' });
      place(null, at = link);
    };
    const rest = () => { if (!drag) put(lock || current()); };
    const near = x => links.reduce((best, l) => {
      const d = a => Math.abs(x - box(a).left - box(a).width / 2);
      return d(l) < d(best) ? l : best;
    });
    list.addEventListener('pointerdown', e => { drag = { x: e.clientX, to: e.target.closest('a') }; moved = false; });
    addEventListener('pointermove', e => {
      if (!drag || (!moved && Math.abs(e.clientX - drag.x) < 8)) return;
      moved = true;
      lens.classList.add('held');
      drag.to = near(e.clientX);
      const base = box(list.parentElement), r = box(list), w = box(drag.to).width;
      place(Math.max(r.left, Math.min(r.right - w, e.clientX - w / 2)) - base.left, drag.to);
    });
    const up = () => {
      if (!drag) return;
      const to = drag.to;
      drag = null;
      lens.classList.remove('held');
      if (moved && to) { to.click(); at = to; place(null, to); } else rest();
    };
    addEventListener('pointerup', up);
    addEventListener('pointercancel', up);
    // hold the lens on the chosen tab until the page stops scrolling
    const release = () => { clearTimeout(timer); timer = setTimeout(() => { lock = null; rest(); }, 180); };
    list.addEventListener('click', e => {
      const a = e.target.closest('a');
      if (!a) return;
      if (moved && e.isTrusted) { e.preventDefault(); moved = false; return; }
      lock = a;
      put(a);
      release();
    }, true);
    addEventListener('scroll', () => { if (lock) release(); }, { passive: true });
    list.addEventListener('dragstart', e => e.preventDefault());
    new MutationObserver(rest).observe(list, { subtree: true, attributeFilter: ['class'] });
    new ResizeObserver(() => place(null, lock || current())).observe(list);
    document.fonts.ready.then(rest);
  }

  // Spotlight border that follows the cursor on cards
  addEventListener('pointermove', e => {
    const card = e.target.closest?.('.card');
    if (!card) return;
    const r = card.getBoundingClientRect();
    card.style.setProperty('--mx', `${e.clientX - r.left}px`);
    card.style.setProperty('--my', `${e.clientY - r.top}px`);
  });
})();
