(() => {
  const make = (tag, cls, parent = document.body, html = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.innerHTML = html;
    return el;
  };
  const root = document.documentElement;
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;

  // 2. Section dots
  const dots = make('nav', 'x-dots');
  dots.setAttribute('aria-label', 'Sections');
  const links = [...document.querySelectorAll('header nav a')].map(a => {
    const dot = make('a', '', dots);
    dot.href = a.getAttribute('href');
    dot.setAttribute('aria-label', a.textContent);
    dot.title = a.textContent;
    return dot;
  });
  const mark = () => {
    let now = links[0];
    links.forEach(l => {
      const t = document.querySelector(l.getAttribute('href'));
      if (t && t.getBoundingClientRect().top < innerHeight * 0.4) now = l;
    });
    links.forEach(l => l.classList.toggle('on', l === now));
  };
  addEventListener('scroll', mark, { passive: true });
  mark();

  // Sparkles on the name
  const name = document.querySelector('.hero-copy h1');
  if (name) {
    name.classList.add('x-name');
    for (let i = 0; i < 9; i++) {
      const s = make('i', 'x-spark', name, '✦');
      s.setAttribute('aria-hidden', 'true');
      s.style.cssText = `left:${(i * 37) % 95}%;top:${(i * 53) % 90}%;animation-delay:${i * 0.35}s`;
    }
  }

  // 5. Aurora background
  make('div', 'x-aurora', document.body, '<i></i><i></i><i></i>').setAttribute('aria-hidden', 'true');

  // 6. Underline that draws under headings
  const seen = new IntersectionObserver(es => es.forEach(e => e.isIntersecting && e.target.classList.add('x-drawn')));
  document.querySelectorAll('h2').forEach(h => {
    const line = document.createElement('span');
    line.className = 'x-line';
    h.after(line);
    seen.observe(line);
  });

  // 7. Animated borders on project cards
  document.querySelectorAll('#portfolio .card').forEach(c => make('span', 'x-border', c).setAttribute('aria-hidden', 'true'));

  // 8. India time
  const contact = document.getElementById('contact');
  if (contact) {
    const clock = make('p', 'x-clock', document.body);
    document.body.prepend(clock);
    const tick = () => { clock.textContent = `My local time: ${new Date().toLocaleTimeString('en-IN', { timeZone: 'Asia/Kolkata' })} IST`; };
    tick();
    setInterval(tick, 1000);
  }

  // 10. Cursor ring
  if (!still && matchMedia('(pointer: fine)').matches) {
    const ring = make('div', 'x-ring');
    addEventListener('pointermove', e => {
      ring.style.translate = `${e.clientX}px ${e.clientY}px`;
      ring.classList.toggle('big', !!e.target.closest('a,button,input'));
      ring.style.opacity = 1;
    });
  }

  const $$ = s => [...document.querySelectorAll(s)];
  const once = (el, fn) => el && new IntersectionObserver(([e], o) => { if (e.isIntersecting) { o.disconnect(); fn(); } }, { threshold: .3 }).observe(el);
  const hide = el => el.setAttribute('aria-hidden', 'true');

  // Terminal types itself
  const term = document.querySelector('.terminal');
  if (term && !still) once(term, () => {
    term.style.minHeight = term.offsetHeight + 'px';
    const lines = [...term.querySelectorAll('p')].map(p => [p, p.textContent]);
    lines.forEach(([p]) => p.textContent = '');
    let l = 0, c = 0;
    const type = () => {
      const [p, text] = lines[l];
      p.textContent = text.slice(0, ++c);
      if (c >= text.length) { l++; c = 0; }
      if (l < lines.length) setTimeout(type, 18);
    };
    type();
  });

  // Shine sweep on service and project cards
  $$('#services > div:last-child > div, #portfolio .card').forEach(c => hide(make('span', 'x-shine', c)));
  // Ripple rings and retro grid at contact
  const skills = document.getElementById('skills');
  if (contact) {
    hide(make('div', 'x-rings', contact, '<i></i><i></i><i></i>'));
    hide(make('div', 'x-grid', contact.closest('footer'), '<i></i>'));
  }
  // Dock-style magnify on social icons
  const icons = $$('.social-icons a');
  const grow = x => icons.forEach(a => {
    const r = a.getBoundingClientRect();
    a.style.scale = x === null ? 1 : 1 + Math.max(0, 1 - Math.abs(x - r.x - r.width / 2) / 110) * .45;
  });
  const tray = document.querySelector('.social-icons');
  tray?.addEventListener('pointermove', e => grow(e.clientX));
  tray?.addEventListener('pointerleave', () => grow(null));
})();
