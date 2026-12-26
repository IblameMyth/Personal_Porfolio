(() => {
  const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
  const make = (tag, cls, parent, html = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.innerHTML = html;
    return el;
  };
  const main = document.querySelector('main');
  // 1. Greeting by time of day
  const copy = document.querySelector('.hero-copy');
  const hour = new Date().getHours();
  if (copy) copy.prepend(Object.assign(document.createElement('p'), { className: 'm-hello', textContent: `Good ${hour < 12 ? 'morning' : hour < 17 ? 'afternoon' : 'evening'} 👋` }));

  // 6. Contact form that opens the visitor's email app
  const contact = document.getElementById('contact');
  if (contact) {
    const form = make('form', 'm-form', contact, '<input name="who" placeholder="Your name" aria-label="Your name" required><textarea name="msg" rows="4" placeholder="Your message" aria-label="Your message" required></textarea><button class="btn-orange">Open in email app</button>');
    form.onsubmit = e => {
      e.preventDefault();
      const d = new FormData(form);
      location.href = `mailto:mithileshaddha12345@gmail.com?subject=${encodeURIComponent('Hello from ' + d.get('who'))}&body=${encodeURIComponent(d.get('msg'))}`;
    };
  }

  // 7. Random project picker
  const search = document.querySelector('#portfolio .search');
  const cards = [...document.querySelectorAll('#portfolio .card')];
  if (search) {
    const pick = make('button', 'btn-outline m-pick', search.parentElement, '🎲 Surprise me');
    pick.type = 'button';
    pick.onclick = () => {
      const shown = cards.filter(c => c.offsetParent);
      const card = shown[Math.floor(Math.random() * shown.length)];
      if (!card) return;
      cards.forEach(c => c.classList.remove('m-picked'));
      card.classList.add('m-picked');
      card.scrollIntoView({ behavior: still ? 'auto' : 'smooth', block: 'center' });
    };
  }

  // 9. Section pill and 10. progress ring on back-to-top
  const pill = make('div', 'm-pill', document.body);
  pill.setAttribute('aria-hidden', 'true');
  const marks = [['home', 'Home'], ['services', 'Services'], ['skills', 'Skills'], ['portfolio', 'Projects'], ['contact', 'Contact']];
  const onScroll = () => {
    let now = 'Home';
    marks.forEach(([id, n]) => { if (document.getElementById(id)?.getBoundingClientRect().top < innerHeight * .4) now = n; });
    pill.textContent = now;
    pill.classList.toggle('show', scrollY > 500);
    document.getElementById('to-top')?.style.setProperty('--read', scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight) * 360 + 'deg');
  };
  addEventListener('scroll', onScroll, { passive: true });
  onScroll();
})();
