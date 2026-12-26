/* Studio kit: 36 components, 3 per reference. Written from scratch; Figma and Dribbble sets are generic patterns. */
(()=>{
const g=id=>document.getElementById(id),q=s=>document.querySelector(s);
const mk=(cls,html='',tag='div')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const card=(cls,title,html)=>mk('card glass k '+cls,(title?`<h4>${title}</h4>`:'')+html,'section');
const press=id=>g(id).click(),playing=()=>g('play').textContent==='Pause';
const find=s=>{g('q').value=s;press('go')};
const enter=()=>{const w=q('.welcome');if(w&&!w.hidden)q('#w-skip').click()};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))||d}catch{return d}};
const save=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch{}};
const hr=new Date().getHours(),now=new Date();

/* dashboard */
const days=new Date(now.getFullYear(),now.getMonth()+1,0).getDate(),lead=new Date(now.getFullYear(),now.getMonth(),1).getDay();
const html=(...a)=>card(...a).outerHTML;
const dash=mk('kit',
html('s4 hero-k','',`<h2>Good ${hr<12?'morning':hr<17?'afternoon':'evening'}</h2><p class="type"></p>`)+
html('s2','', '<div class="who"><i>♪</i><b>Listener</b><small class="badge">Idle</small></div><div class="prog"><u></u></div><small>Track progress</small>'));
q('.welcome .bb').after(dash);

/* player */
const pop=mk('pop glass');document.body.append(pop);
document.addEventListener('click',e=>{const b=e.target.closest('button');if(!b)return;
 if(b.dataset.p)press(b.dataset.p);
 if(b.dataset.s){enter();find(b.dataset.s)}
 if(b.dataset.a)enter();
 if(b.dataset.t){const t=+b.dataset.t;q('.tabs-k em').style.transform=`translateX(${t*100}%)`;q('.recent-k').classList.toggle('stack',!!t)}
 if(b.matches('.ripple-k,.liquid,.chip')){const r=b.getBoundingClientRect(),d=mk('wv','','span');d.style.left=e.clientX-r.left+'px';d.style.top=e.clientY-r.top+'px';b.append(d);setTimeout(()=>d.remove(),600)}});
document.addEventListener('pointermove',e=>{const c=e.target.closest?.('.card');if(!c)return;const r=c.getBoundingClientRect(),x=e.clientX-r.left,y=e.clientY-r.top;
 c.style.setProperty('--x',x+'px');c.style.setProperty('--y',y+'px');
 if(c.classList.contains('tilt'))c.style.transform=`perspective(600px) rotateY(${(x/r.width-.5)*8}deg) rotateX(${(.5-y/r.height)*8}deg)`});
document.addEventListener('pointerout',e=>{const c=e.target.closest?.('.tilt');if(c&&!c.contains(e.relatedTarget))c.style.transform=''});
let last='';
function changed(){const t=g('title').textContent;if(t!==last&&t!=='Pick a record'){last=t;pop.textContent='Now playing: '+t;pop.classList.add('show');setTimeout(()=>pop.classList.remove('show'),2500)}}
new MutationObserver(changed).observe(g('title'),{childList:true,subtree:true,characterData:true});
changed();
const line='Your records are warm and ready.';let n=0;const ty=setInterval(()=>{q('.type').textContent=line.slice(0,++n);if(n>=line.length)clearInterval(ty)},45);
const sec=t=>t.split(':').reduce((a,b)=>a*60+ +b,0);
setInterval(()=>{const on=playing(),total=sec(g('t1').textContent),p=total?Math.round(sec(g('t0').textContent)/total*100):0;
 document.body.classList.toggle('spinning',on);document.querySelectorAll('.badge').forEach(e=>e.textContent=on?'Playing':'Idle');
 q('.prog u').style.width=p+'%';},500);
})();
