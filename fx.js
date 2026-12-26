// Spotlight that follows the pointer on service and project cards
document.querySelectorAll('#services > div:last-child > div, #portfolio .card, #skills > div').forEach(card => {
  card.addEventListener('pointermove', e => {
    const box = card.getBoundingClientRect();
    card.style.setProperty('--x', `${e.clientX - box.left}px`);
    card.style.setProperty('--y', `${e.clientY - box.top}px`);
  });
  card.addEventListener('pointerleave', () => {
    card.style.removeProperty('--x');
    card.style.removeProperty('--y');
  });
});

// Skill lines draw in when scrolled into view
if ('IntersectionObserver' in window && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
  const draw = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    target.classList.remove('wait');
    draw.unobserve(target);
  }));
  document.querySelectorAll('#skills > div > div').forEach(bar => {
    bar.classList.add('wait');
    draw.observe(bar);
  });
}

// Meteors behind the contact panel
for (let i = 0; i < 10; i++) {
  const meteor = document.getElementById('contact').appendChild(document.createElement('i'));
  meteor.className = 'meteor';
  meteor.setAttribute('aria-hidden', 'true');
  meteor.style.cssText = `left:${10 + i * 9}%;animation-delay:${(i * 1.7) % 6}s;animation-duration:${4 + (i % 4)}s`;
}

// Scroll progress bar
const progress = document.querySelector('.progress');
const updateProgress = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  progress.style.transform = `scaleX(${max > 0 ? scrollY / max : 0})`;
};
addEventListener('scroll', updateProgress, { passive: true });
updateProgress();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Word rotate
  const word = document.getElementById('rotate');
  const words = ['responsive websites', 'clean interfaces', 'API integrations'];
  let index = 0;
  setInterval(() => {
    word.classList.add('out');
    setTimeout(() => {
      word.textContent = words[++index % words.length];
      word.classList.remove('out');
    }, 300);
  }, 2600);

  // Blur fade on scroll
  if ('IntersectionObserver' in window) {
    const reveal = new IntersectionObserver(entries => entries.forEach(entry => {
      if (!entry.isIntersecting) return;
      entry.target.classList.add('in');
      reveal.unobserve(entry.target);
    }));
    document.querySelectorAll('h2, .terminal, .education-card, #services > div:last-child > div, #portfolio .card')
      .forEach(el => { el.classList.add('fade'); reveal.observe(el); });
  }
}

// Project search
const projects = [...document.querySelectorAll('#portfolio .card')];
document.getElementById('project-search').addEventListener('input', e => {
  const query = e.target.value.trim().toLowerCase();
  let shown = 0;
  projects.forEach(project => {
    project.hidden = !project.querySelector('b').textContent.toLowerCase().includes(query);
    if (!project.hidden) shown++;
  });
  document.getElementById('project-count').textContent =
    query ? (shown ? `${shown} found` : 'No matches') : '';
});

// Copy email, with a toast to confirm
const toast = document.body.appendChild(document.createElement('div'));
toast.className = 'toast';
toast.setAttribute('role', 'status');
let toastTimer;
document.getElementById('copy-email').addEventListener('click', async () => {
  const email = document.querySelector('a[href^="mailto:"]').textContent.trim();
  try {
    await navigator.clipboard.writeText(email);
    toast.textContent = 'Email copied';
  } catch {
    toast.textContent = `Couldn't copy. Email: ${email}`;
  }
  toast.classList.add('show');
  clearTimeout(toastTimer);
  toastTimer = setTimeout(() => toast.classList.remove('show'), 2500);
});

// Back to top
const toTop = document.getElementById('to-top');
const updateToTop = () => {
  const max = document.documentElement.scrollHeight - innerHeight;
  toTop.classList.toggle('show', scrollY > 500);
  toTop.style.setProperty('--p', max > 0 ? (scrollY / max) * 100 : 0);
};
addEventListener('scroll', updateToTop, { passive: true });
updateToTop();
toTop.addEventListener('click', () => scrollTo({ top: 0 }));

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Click spark
  addEventListener('click', e => {
    if (!e.clientX && !e.clientY) return;
    for (let i = 0; i < 8; i++) {
      const spark = document.body.appendChild(document.createElement('i'));
      spark.className = 'spark';
      spark.style.cssText = `left:${e.clientX}px;top:${e.clientY}px;--d:${i * 45}deg`;
      setTimeout(() => spark.remove(), 500);
    }
  });

  // 3D tilt on the stat cards (mouse only)
  document.querySelectorAll('.hero-stat').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(600px) rotateX(${-y * 14}deg) rotateY(${x * 14}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  // Particles
  const canvas = document.getElementById('particles');
  const ctx = canvas.getContext('2d');
  const resize = () => { canvas.width = innerWidth; canvas.height = innerHeight; };
  resize();
  addEventListener('resize', resize);
  const dots = Array.from({ length: innerWidth < 760 ? 25 : 60 }, () => ({
    x: Math.random(), y: Math.random(), s: Math.random() * 1.6 + 0.4,
    v: Math.random() * 0.0004 + 0.0001
  }));
  if (!matchMedia('(max-width: 760px), (pointer: coarse)').matches) (function draw() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    dots.forEach((d, i) => {
      d.y = (d.y - d.v + 1) % 1;
      ctx.fillStyle = i % 2 ? 'rgba(255,193,77,.55)' : 'rgba(139,183,255,.55)';
      ctx.beginPath();
      ctx.arc(d.x * canvas.width, d.y * canvas.height, d.s, 0, Math.PI * 2);
      ctx.fill();
    });
    requestAnimationFrame(draw);
  })();
}

// Highlight the current section in the header
const headerLinks = [...document.querySelectorAll('header nav a')];
const markCurrent = () => {
  let current = headerLinks[0];
  headerLinks.forEach(link => {
    const target = document.querySelector(link.getAttribute('href'));
    if (target && target.getBoundingClientRect().top < innerHeight * 0.4) current = link;
  });
  if (innerHeight + scrollY >= document.documentElement.scrollHeight - 4) current = headerLinks.at(-1);
  headerLinks.forEach(link => link.classList.toggle('active', link === current));
};
addEventListener('scroll', markCurrent, { passive: true });
markCurrent();

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Decrypt effect on section headings
  const glyphs = 'ABCDEFGHJKLMNPRSTUVXYZ0123456789';
  const decrypt = new IntersectionObserver(entries => entries.forEach(({ isIntersecting, target }) => {
    if (!isIntersecting) return;
    decrypt.unobserve(target);
    const text = target.textContent;
    target.setAttribute('aria-label', text);
    let solved = 0;
    const timer = setInterval(() => {
      target.textContent = [...text].map((c, i) =>
        i < solved || c === ' ' ? c : glyphs[Math.floor(Math.random() * glyphs.length)]).join('');
      solved += 0.6;
      if (solved > text.length) {
        clearInterval(timer);
        target.textContent = text;
      }
    }, 40);
  }));
  document.querySelectorAll('h2').forEach(h => decrypt.observe(h));

  // Glow that follows the mouse
  if (matchMedia('(pointer: fine)').matches) {
    const glow = document.body.appendChild(document.createElement('div'));
    glow.className = 'cursor-glow';
    addEventListener('pointermove', e => {
      glow.style.transform = `translate(${e.clientX}px, ${e.clientY}px)`;
    });
  }
}

// Quick menu (Ctrl+K or Cmd+K)
const menu = document.getElementById('menu');
const openMenu = () => { if (!menu.open) menu.showModal(); };
document.getElementById('menu-open').addEventListener('click', openMenu);
addEventListener('keydown', e => {
  if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') {
    e.preventDefault();
    menu.open ? menu.close() : openMenu();
  }
});
menu.addEventListener('click', e => {
  if (e.target === menu || e.target.closest('a')) menu.close();
});

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // About text lights up word by word on scroll
  const intro = document.querySelector('.hero-copy .intro');
  intro.innerHTML = intro.textContent.trim().split(/\s+/)
    .map(word => `<span class="word">${word}</span>`).join(' ');
  const words = [...intro.children];
  const light = () => {
    const progress = (innerHeight * 0.9 - intro.getBoundingClientRect().top) / (innerHeight * 0.4);
    words.forEach((word, i) => word.classList.toggle('lit', i < progress * words.length));
  };
  addEventListener('scroll', light, { passive: true });
  light();

  // Magnetic buttons
  document.querySelectorAll('.btn-orange, .btn-outline').forEach(button => {
    button.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const box = button.getBoundingClientRect();
      button.style.translate = `${(e.clientX - box.left - box.width / 2) * 0.18}px ${(e.clientY - box.top - box.height / 2) * 0.3}px`;
    });
    button.addEventListener('pointerleave', () => { button.style.translate = ''; });
  });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // 3D tilt on project cards (mouse only)
  document.querySelectorAll('#portfolio .card').forEach(card => {
    card.addEventListener('pointermove', e => {
      if (e.pointerType !== 'mouse') return;
      const box = card.getBoundingClientRect();
      const x = (e.clientX - box.left) / box.width - 0.5;
      const y = (e.clientY - box.top) / box.height - 0.5;
      card.style.transform = `perspective(900px) rotateX(${-y * 8}deg) rotateY(${x * 8}deg)`;
    });
    card.addEventListener('pointerleave', () => { card.style.transform = ''; });
  });

  // Ripple on buttons
  document.querySelectorAll('.btn-orange, .btn-outline').forEach(button => {
    button.addEventListener('pointerdown', e => {
      const box = button.getBoundingClientRect();
      const ripple = button.appendChild(document.createElement('span'));
      ripple.className = 'btn-ripple';
      ripple.style.cssText = `left:${e.clientX - box.left}px;top:${e.clientY - box.top}px`;
      setTimeout(() => ripple.remove(), 600);
    });
  });

  // Confetti on "copy email"
  document.getElementById('copy-email').addEventListener('click', () => {
    const colors = ['#e62938', '#ffc14d', '#2b6cff', '#8bb7ff'];
    for (let i = 0; i < 36; i++) {
      const bit = document.body.appendChild(document.createElement('i'));
      bit.className = 'confetti';
      bit.style.cssText = `background:${colors[i % 4]};--dx:${(Math.random() - 0.5) * 360}px;--dy:${-60 - Math.random() * 220}px`;
      setTimeout(() => bit.remove(), 900);
    }
  });
}

// Header highlight that slides to the hovered or focused link
const navList = document.querySelector('header nav ul');
if (navList) {
  const pill = document.body.appendChild(document.createElement('span'));
  pill.className = 'nav-slide';
  navList.parentElement.appendChild(pill);
  const move = e => {
    const link = e.target.closest('a');
    if (!link) return;
    const box = link.getBoundingClientRect();
    const base = navList.parentElement.getBoundingClientRect();
    pill.style.cssText = `opacity:1;width:${box.width}px;height:${box.height}px;translate:${box.left - base.left}px ${box.top - base.top}px`;
  };
  navList.addEventListener('pointerover', move);
  navList.addEventListener('focusin', move);
  navList.addEventListener('pointerleave', () => { pill.style.opacity = 0; });
  navList.addEventListener('focusout', () => { pill.style.opacity = 0; });
}

if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
  // Marquees speed up while you scroll, then settle
  let lastY = scrollY, settle;
  const setSpeed = rate => document.querySelectorAll('.marquee > div').forEach(row =>
    row.getAnimations().forEach(animation => animation.updatePlaybackRate(rate)));
  addEventListener('scroll', () => {
    setSpeed(1 + Math.min(Math.abs(scrollY - lastY) / 12, 4));
    lastY = scrollY;
    clearTimeout(settle);
    settle = setTimeout(() => setSpeed(1), 150);
  }, { passive: true });

  // Achievements arrive one at a time
  const list = [...document.querySelectorAll('.education-card')]
    .find(card => card.querySelector('h4')?.textContent.trim() === 'Achievements');
  if (list && 'IntersectionObserver' in window) {
    list.classList.add('stagger');
    new IntersectionObserver(([entry], observer) => {
      if (!entry.isIntersecting) return;
      list.classList.add('play');
      observer.disconnect();
    }, { threshold: 0.4 }).observe(list);
  }
}
