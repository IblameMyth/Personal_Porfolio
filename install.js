(() => {
  const btn = document.getElementById('install-app');
  const help = document.getElementById('install-help');
  let prompt = null;

  if ('serviceWorker' in navigator) navigator.serviceWorker.register('sw.js').catch(() => {});

  // Already running as the installed app: no button needed.
  if (matchMedia('(display-mode: standalone)').matches || navigator.standalone) btn.hidden = true;

  addEventListener('beforeinstallprompt', e => {
    e.preventDefault();
    prompt = e;
  });
  addEventListener('appinstalled', () => { btn.hidden = true; });

  btn.addEventListener('click', async () => {
    if (!prompt) return help.showModal();
    prompt.prompt();
    await prompt.userChoice;
    prompt = null;
  });
})();
