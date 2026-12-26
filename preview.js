(() => {
  const cards = [...document.querySelectorAll('#portfolio .card')];
  if (!cards.length) return;
  const make = (tag, cls, parent, text = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const button = (text, parent, fn) => {
    const b = make('button', 't-btn', parent, text);
    b.type = 'button';
    b.onclick = fn;
    return b;
  };
  const box = make('dialog', 'p-view', document.body);
  box.setAttribute('aria-label', 'Live preview');
  const title = make('b', 'p-title', box);
  const bar = make('div', 'p-bar', box);
  const address = make('span', 'p-url', bar);
  const stage = make('div', 'p-stage', box);
  const note = make('p', 't-meta', box, 'If the preview stays blank, use "Open full site".');
  note.style.textAlign = 'center';

  let site, phone, frame;
  const fit = () => {
    if (!frame) return;
    // phone view uses the real width; desktop view is shrunk to fit. Both fill the whole stage.
    const sw = stage.clientWidth, sh = stage.clientHeight;
    // phone view: a plain full-size frame. Scaled cross-site frames can paint at the wrong size.
    if (phone && sw < 760) { frame.style.cssText = 'width:100%;height:100%'; return; }
    const w = phone ? Math.min(390, sw) : 1280;
    const scale = Math.min(1, sw / w);
    frame.style.cssText = `width:${w}px;height:${sh / scale}px;transform:scale(${scale});left:${(sw - w * scale) / 2}px`;
  };
  const load = () => {
    stage.innerHTML = '';
    make('p', 'p-wait', stage, 'Loading preview…');
    frame = make('iframe', '', stage);
    frame.title = `Live preview of ${site.name}`;
    frame.setAttribute('sandbox', 'allow-scripts allow-same-origin allow-forms allow-popups');
    frame.onload = () => stage.querySelector('.p-wait')?.remove();
    frame.src = site.url;
    fit();
  };
  const device = button('', bar, () => {
    phone = !phone;
    device.textContent = phone ? 'Desktop view' : 'Phone view';
    fit();
  });
  device.textContent = phone ? 'Desktop view' : 'Phone view';
  button('Reload', bar, load).classList.add('p-extra');
  device.classList.add('p-extra');
  const open = make('a', 't-btn', bar, 'Open full site');
  open.target = '_blank';
  open.rel = 'noreferrer';
  button('← Back to portfolio', bar, () => box.close()).classList.add('p-back');
  box.addEventListener('close', () => { stage.innerHTML = ''; frame = null; if (history.state?.preview) history.back(); });
  addEventListener('popstate', () => { if (box.open) box.close(); });
  box.onclick = e => { if (e.target === box) box.close(); };
  cards.forEach(card => {
    const url = card.querySelector('.links a[href*="vercel.app"]')?.href;
    if (!url) return;
    const preview = button('▶ Live preview', card.querySelector('.links'), () => {
      site = { name: card.querySelector('b').textContent, url };
      title.textContent = site.name;
      address.textContent = url.replace(/^https:\/\/|\/$/g, '');
      open.href = url;
      box.showModal();
      history.pushState({ preview: true }, '');
      phone = stage.clientWidth < 760; // phones start in phone view
      device.textContent = phone ? 'Desktop view' : 'Phone view';
      load();
    });
    preview.classList.add('p-open');
  });
  new ResizeObserver(fit).observe(stage);
})();
