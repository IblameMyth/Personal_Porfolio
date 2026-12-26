(() => {
  const $ = s => document.querySelector(s);
  const make = (tag, cls, parent, text = '') => {
    const el = parent.appendChild(document.createElement(tag));
    el.className = cls;
    el.textContent = text;
    return el;
  };
  const button = (text, parent, fn) => {
    const b = make('button', 't-btn', parent, text);
    b.type = 'button';
    b.onclick = () => fn(b);
    return b;
  };
  const link = (text, parent, href) => Object.assign(make('a', 't-btn', parent, text), { href, target: '_blank', rel: 'noreferrer' });
  const load = (k, d) => { try { return JSON.parse(localStorage.getItem(k)) ?? d; } catch { return d; } };
  const save = (k, v) => { try { localStorage.setItem(k, JSON.stringify(v)); } catch {} };
  const copy = async (text, b) => {
    const label = b.textContent;
    try { await navigator.clipboard.writeText(text); b.textContent = 'Copied'; } catch { b.textContent = 'Could not copy'; }
    setTimeout(() => { b.textContent = label; }, 1500);
  };
  const mail = 'mithileshaddha12345@gmail.com';
  const contact = $('#contact');
  const form = $('.m-form');

  if (form) {
    const msg = form.elements.msg;
    const row = make('div', 't-row', form);
    const changed = () => msg.dispatchEvent(new Event('input', { bubbles: true }));
    let old = '';
    button('Copy message', row, b => copy(msg.value, b));
    button('Clear', row, b => {
      if (msg.value) { old = msg.value; msg.value = ''; b.textContent = 'Undo clear'; }
      else if (old) { msg.value = old; b.textContent = 'Clear'; }
      changed();
    });
  }

  // Visited mark on projects
  let visited = load('visited', []);
  document.querySelectorAll('#portfolio .card').forEach(card => {
    const name = card.querySelector('b').textContent;
    const seen = make('small', 't-meta', card, visited.includes(name) ? '✓ Visited' : '');
    card.querySelector('.links a')?.addEventListener('click', () => {
      visited = [...new Set([...visited, name])];
      save('visited', visited);
      seen.textContent = '✓ Visited';
    });
  });

  // Résumé, contact card and WhatsApp at the top
  const row = make('div', 't-row t-head', document.body);
  const clock = $('.x-clock');
  if (clock) clock.after(row); else document.body.prepend(row);
  link('Read my résumé', row, 'Mithilesh_Laddha.pdf');
  button('Save my contact', row, () => {
    const card = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Laddha;Mithilesh;;;', 'FN:Mithilesh Laddha', 'TEL:+919403149411', `EMAIL:${mail}`, 'END:VCARD'].join('\r\n');
    const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(new Blob([card], { type: 'text/vcard' })), download: 'Mithilesh_Laddha.vcf' });
    a.click();
    setTimeout(() => URL.revokeObjectURL(a.href), 1000);
  });
  link('Message on WhatsApp', row, 'https://wa.me/919403149411');

  // keep the credit line last so its original style applies
  const credit = contact && [...contact.children].find(el => el.textContent.startsWith('Designed by'));
  if (credit) contact.append(credit);
})();
