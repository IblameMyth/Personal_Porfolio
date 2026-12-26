/* Install app button */
(()=>{
if(matchMedia('(display-mode: standalone)').matches||navigator.standalone)return;
if('serviceWorker' in navigator)navigator.serviceWorker.register('sw.js').catch(()=>{});
let ask;const d=document.createElement('dialog');d.className='glass install-help';
d.innerHTML='<h2>Install Vinylogue</h2><p></p><form method="dialog"><button class="main">Close</button></form>';document.body.append(d);
const ios=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
const run=async()=>{if(ask){ask.prompt();await ask.userChoice;ask=null;return}
 d.querySelector('p').textContent=ios?'Tap the Share button, then “Add to Home Screen”.':'Open your browser menu, then choose “Install app” or “Add to Home screen”.';d.showModal()};
const buttons=['.welcome .cta','header'].map(s=>{const to=document.querySelector(s);if(!to)return;const b=document.createElement('button');b.type='button';b.className='install';b.textContent=s==='header'?'Install':'Install app';b.onclick=run;to.append(b);return b}).filter(Boolean);
addEventListener('beforeinstallprompt',e=>{e.preventDefault();ask=e});
addEventListener('appinstalled',()=>buttons.forEach(b=>b.remove()));
})();
