/* ===== app.js ===== */
const $=id=>document.getElementById(id), say=t=>{$('msg').textContent=t;if(t)$('artist').textContent=t};
const store={get:k=>{try{return localStorage.getItem(k)}catch{return null}},set:(k,v)=>{try{localStorage.setItem(k,v)}catch{}}};
const colors=['#d9a441','#2f7d77','#b8423a','#5566c0','#8a5a9e'];
let crate=[],cur=null,playing=false,rpm=33,busy=null;

/* 3D scene */
const R=new THREE.WebGLRenderer({antialias:true,alpha:true});
R.setPixelRatio(Math.min(devicePixelRatio,2));R.shadowMap.enabled=true;R.shadowMap.type=THREE.PCFSoftShadowMap;
R.domElement.id='deck';document.body.prepend(R.domElement);
const S=new THREE.Scene(),C=new THREE.PerspectiveCamera(35,1,.1,100);
S.add(new THREE.HemisphereLight(0xffffff,0x44403c,.85));
const sun=new THREE.DirectionalLight(0xffffff,.8);sun.position.set(-4,9,5);sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);S.add(sun);
for(const[c,x]of[[0xff5fc8,-7],[0x46d9ff,7]]){const l=new THREE.PointLight(c,1.1,20);l.position.set(x,2,1);S.add(l)}
const mat=(color,roughness=.5,metalness=0,o={})=>new THREE.MeshStandardMaterial({color,roughness,metalness,...o});
const metal=mat(0xdfe2e6,.24,.9),black=mat(0x151515,.4,.2);
function add(geo,m,x=0,y=0,z=0,p=S){const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o}
const cyl=(r,h)=>new THREE.CylinderGeometry(r,r,h,64), box=(w,h,d)=>new THREE.BoxGeometry(w,h,d);
function canvasTex(draw){const c=document.createElement('canvas');c.width=c.height=512;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)}
const shape=new THREE.Shape(),W=4.2,H=3.1,r=.45;
shape.moveTo(-W+r,-H);shape.lineTo(W-r,-H);shape.quadraticCurveTo(W,-H,W,-H+r);shape.lineTo(W,H-r);shape.quadraticCurveTo(W,H,W-r,H);shape.lineTo(-W+r,H);shape.quadraticCurveTo(-W,H,-W,H-r);shape.lineTo(-W,-H+r);shape.quadraticCurveTo(-W,-H,-W+r,-H);
const bodyGeo=new THREE.ExtrudeGeometry(shape,{depth:.55,bevelEnabled:true,bevelSize:.08,bevelThickness:.08,curveSegments:12});bodyGeo.rotateX(-Math.PI/2);
add(bodyGeo,new THREE.MeshPhysicalMaterial({color:0x17161d,metalness:.7,roughness:.18,clearcoat:1,envMapIntensity:.8}),0,-.63,0);
const keys=[];
function print(text,x,z,w=1){const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#e9d9c8';g.font='600 34px sans-serif';g.textAlign='center';g.fillText(text,128,44);const m=add(new THREE.PlaneGeometry(w,w/4),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true}),x,.012,z);m.rotation.x=-Math.PI/2;m.castShadow=false}
for(const[act,x,r,t]of[['play',-3.55,.34,'START  STOP'],['33',1.8,.2,'33'],['45',2.5,.2,'45']]){const big=act==='play';add(box(big?1.02:.54,.06,big?.62:.46),black,x,.03,2.55);const k=add(box(big?.92:.44,.14,big?.52:.36),metal.clone(),x,.11,2.55);k.userData.act=act;keys.push(k);print(t,x,2.98,act==='play'?1.3:1)}
const env=new THREE.Scene();env.background=new THREE.Color(0x8a8a8a);
for(const[x,y,z,w]of[[0,8,0,9],[-8,3,2,4],[8,2,-3,5]]){const q=new THREE.Mesh(new THREE.PlaneGeometry(w,w),new THREE.MeshBasicMaterial({color:0xffffff,side:2}));q.position.set(x,y,z);q.lookAt(0,0,0);env.add(q)}
S.environment=new THREE.PMREMGenerator(R).fromScene(env,.04).texture;
for(const x of[-3.5,3.5])for(const z of[-2.4,2.4]){add(cyl(.42,.22),metal,x,-.74,z);add(cyl(.36,.14),black,x,-.91,z)}
const floor=add(new THREE.PlaneGeometry(60,60),new THREE.ShadowMaterial({opacity:.45}),0,-1,0);floor.rotation.x=-Math.PI/2;
const ring=(r,t,m,x,y,z,p=S)=>{const o=add(new THREE.TorusGeometry(r,t,8,96),m,x,y,z,p);o.rotation.x=Math.PI/2;return o};
add(cyl(2.82,.06),black,-1,.03,0);add(cyl(2.75,.18),metal,-1,.14,0);ring(2.73,.025,metal,-1,.23,0);
for(let i=0;i<120;i++){const a=i/120*6.283;add(box(.035,.07,.035),metal,-1+Math.cos(a)*2.765,.13,Math.sin(a)*2.765).rotation.y=-a}
add(cyl(2.66,.03),mat(0x222222,.95),-1,.235,0);
const record=new THREE.Group();record.position.set(-1,.29,0);S.add(record);
const grooves=canvasTex(g=>{g.fillStyle='#0c0c0d';g.fillRect(0,0,512,512);for(let r=95;r<250;r+=1.6){const gap=[138,181,219].some(b=>Math.abs(r-b)<2.5);g.strokeStyle=gap?'#050505':`rgba(255,255,255,${.04+Math.random()*.09})`;g.lineWidth=gap?3:.7;g.beginPath();g.arc(256,256,r,0,6.3);g.stroke()}
 for(const a of[.5,3.64]){const l=g.createRadialGradient(256,256,95,256,256,250);l.addColorStop(0,'#fff0');l.addColorStop(.5,'#ffffff24');l.addColorStop(1,'#fff0');g.fillStyle=l;g.beginPath();g.moveTo(256,256);g.arc(256,256,250,a,a+.45);g.fill()}});
grooves.anisotropy=8;
add(cyl(2.6,.07),black,0,0,0,record);
const face=add(new THREE.CircleGeometry(2.58,96),mat(0xffffff,.32,.35,{map:grooves}),0,.037,0,record);face.rotation.x=-Math.PI/2;
ring(2.6,.022,black,0,.02,0,record);
const labelMat=mat(0xffffff,.8,0,{envMapIntensity:.15});
add(cyl(.9,.02),labelMat,0,.047,0,record);
add(cyl(.07,.3),metal,-1,.45,0);
function paintLabel(t){labelMat.map&&labelMat.map.dispose();labelMat.map=canvasTex(g=>{g.fillStyle=t.color;g.fillRect(0,0,512,512);g.strokeStyle='#ffffffaa';g.lineWidth=3;for(const r of[232,214]){g.beginPath();g.arc(256,256,r,0,6.3);g.stroke()}g.fillStyle='#fff';g.textAlign='center';g.font='600 40px sans-serif';g.fillText(t.title.slice(0,18),256,140);g.font='26px sans-serif';g.fillText(t.artist.slice(0,24),256,378);g.fillText('Side A',120,265);g.fillText('33 rpm',392,265)});labelMat.needsUpdate=true}
paintLabel({color:'#c99a4a',title:'Vinylogue',artist:'Long playing record'});
add(cyl(.72,.14),black,2.9,.07,-1.7);add(cyl(.6,.3),metal,2.9,.25,-1.7);ring(.66,.05,metal,2.9,.16,-1.7);ring(.3,.06,metal,2.9,.62,-1.7);
const arm=new THREE.Group();arm.position.set(2.9,.66,-1.7);S.add(arm);
const path=new THREE.CatmullRomCurve3([[0,0,-.5],[0,0,0],[0,0,1.4],[.16,0,2.3],[.02,-.03,2.95],[-.12,-.08,3.25]].map(p=>new THREE.Vector3(...p)));
add(new THREE.TubeGeometry(path,64,.065,16),metal,0,0,0,arm);
const along=(r,h,z,m)=>{const o=add(cyl(r,h),m,0,0,z,arm);o.rotation.x=Math.PI/2;return o};
along(.3,.42,-.66,metal);along(.31,.07,-.52,black);along(.22,.12,-.95,black);along(.1,.2,3.0,black);
const head=new THREE.Group();head.position.set(-.16,-.08,3.45);head.rotation.y=-.35;arm.add(head);
add(box(.28,.07,.55),metal,0,0,0,head);add(box(.22,.14,.34),black,0,-.1,.05,head);add(cyl(.015,.14),mat(0xc0392b,.4),0,-.21,.18,head);add(box(.22,.025,.05),metal,.22,.02,.2,head);
add(cyl(.05,.5),black,3.55,.25,.35);add(box(.22,.1,.12),metal,3.55,.52,.35);
for(const[z,n,act]of[[.9,'NEXT','next'],[1.7,'MUTE','mute']]){add(cyl(.3,.06),black,3.5,.03,z);const kn=add(cyl(.25,.26),metal,3.5,.17,z);kn.userData.act=act;keys.push(kn);add(box(.04,.02,.18),black,3.5,.31,z-.12);print(n,3.5,z+.45,.8)}
add(cyl(.07,.04),new THREE.MeshBasicMaterial({color:0xff5533}),3.5,.02,2.55);print('VINYLOGUE',.2,2.9,1.8);
const lid=new THREE.Group();lid.position.set(0,.05,-3.1);S.add(lid);
const acrylic=new THREE.MeshStandardMaterial({color:0xddeeff,transparent:true,opacity:.05,roughness:.05,envMapIntensity:.1,depthWrite:false});
for(const[w,h,d,x,y,z]of[[8.4,.04,6.2,0,1.3,3.1],[8.4,1.3,.04,0,.65,0],[8.4,1.3,.04,0,.65,6.2],[.04,1.3,6.2,-4.2,.65,3.1],[.04,1.3,6.2,4.2,.65,3.1]]){const m=add(box(w,h,d),acrylic,x,y,z,lid);m.castShadow=false;m.add(new THREE.LineSegments(new THREE.EdgesGeometry(m.geometry),new THREE.LineBasicMaterial({color:0x9aa4ad,transparent:true,opacity:.5})))}

/* Fine detail */
const gold=mat(0xd9a441,.25,.9),glowMat=c=>new THREE.MeshBasicMaterial({color:c});
const strobe=new THREE.Group();strobe.position.set(-1,0,0);S.add(strobe);
const dot=new THREE.SphereGeometry(.022,8,8),orange=glowMat(0xff7a3d);
for(let i=0;i<96;i++){const a=i/96*6.283;add(dot,orange,Math.cos(a)*2.85,.07,Math.sin(a)*2.85,strobe).castShadow=false}

const rim=new THREE.CatmullRomCurve3(shape.getSpacedPoints(120).slice(0,-1).map(p=>new THREE.Vector3(p.x*1.012,.02,-p.y*1.016)),true);
add(new THREE.TubeGeometry(rim,240,.022,8,true),glowMat(0xb9a6ff));
for(const x of[-3.95,3.95])for(const z of[-2.85,2.85]){add(cyl(.09,.04),metal,x,.02,z);add(box(.11,.01,.02),black,x,.045,z)}
function knob(x,z,r,m=black){add(cyl(r,.2),m,x,.1,z);for(let i=0;i<28;i++){const a=i/28*6.283;add(box(.025,.2,.025),metal,x+Math.cos(a)*r,.1,z+Math.sin(a)*r)}}
knob(2.05,-.75,.22);print('ANTI SKATE',2.1,-.35,1);
knob(-3.7,1.75,.27,mat(0xc0392b,.3,.5));print('POWER',-3.6,2.12,.8);
add(cyl(.11,.1),gold,-3.75,.05,1.05);add(cyl(.05,.06),glowMat(0xfff1c4),-3.75,.12,1.05);
add(box(.2,.05,.42),gold,.02,.06,0,head);
print('VR-1',2.2,1.95,1);
const lcd=document.createElement('canvas');lcd.width=256;lcd.height=128;const lcdTex=new THREE.CanvasTexture(lcd);
add(box(1.08,.06,.6),black,2.4,.03,1.3);const scr=add(new THREE.PlaneGeometry(.98,.5),new THREE.MeshBasicMaterial({map:lcdTex}),2.4,.065,1.3);scr.rotation.x=-Math.PI/2;
add(box(.09,.03,2),black,3.98,.02,1.45);const fader=add(box(.3,.18,.16),gold,3.98,.12,1);print('VOL',3.95,2.72,.6);
let shown=0;function detail(dt){if(playing)strobe.rotation.y-=dt*rpm/60*6.283;fader.position.z=2.35-1.8*$('vol').value;
 keys.forEach(k=>{if(k.userData.act===String(rpm))k.material.color.set(0xd9a441);else if(+k.userData.act)k.material.color.set(0xdfe2e6)});
 if(shown!==rpm){shown=rpm;const g=lcd.getContext('2d');g.fillStyle='#041014';g.fillRect(0,0,256,128);g.fillStyle='#62dcff';g.textAlign='center';g.font='600 76px monospace';g.fillText(rpm,128,82);g.font='24px monospace';g.fillText('RPM',128,114);lcdTex.needsUpdate=true}}

/* Camera: drag to orbit, drag the record to scratch */
let yaw=0,pitch=.72,topView=false,lidOpen=false,drag=null;
const ray=new THREE.Raycaster(),ndc=new THREE.Vector2();
function onRecord(e){const r=R.domElement.getBoundingClientRect();ndc.set((e.clientX-r.left)/r.width*2-1,1-(e.clientY-r.top)/r.height*2);ray.setFromCamera(ndc,C);return record.visible&&ray.intersectObject(record,true).length}
const angle=e=>{const v=record.position.clone().project(C);const r=R.domElement.getBoundingClientRect();return Math.atan2(e.clientY-r.top-(1-v.y)*r.height/2,e.clientX-r.left-(v.x+1)*r.width/2)};
/* Movable parts: lid handle, tonearm, keys, record */
const tab=add(box(1.6,.2,.3),metal,0,.1,6.32,lid);
let lidT=1,lidAmt=1,parked=true,armDrag=0;
const hit=o=>ray.intersectObject(o,true).length;
const plane=new THREE.Plane(new THREE.Vector3(0,1,0),-.66),pt=new THREE.Vector3();
function armAngle(e){onRecord(e);if(!ray.ray.intersectPlane(plane,pt))return 0;return Math.max(-.95,Math.min(0,Math.atan2(pt.x-2.9,pt.z+1.7)))}
R.domElement.onpointerdown=e=>{R.domElement.setPointerCapture(e.pointerId);onRecord(e);
 const base={x:e.clientX,y:e.clientY,x0:e.clientX,y0:e.clientY,sec:0};
 if(hit(fader)){drag={...base,type:'fader'};return}
 if(hit(tab)){drag={...base,type:'lid'};return}
 if(hit(arm)){armDrag=arm.rotation.y;drag={...base,type:'arm'};return}
 const k=ray.intersectObjects(keys)[0];if(k){const a=k.object.userData.act;if(a==='play')cur?setPlay(!playing):crate[0]&&put(crate[0]);else if(a==='next')$('next').click();else if(a==='mute')$('mute').click();else if(+a!==rpm)$('speed').click();k.object.position.y-=.05;setTimeout(()=>k.object.position.y+=.05,120);return}
 drag={...base,type:onRecord(e)?'record':'orbit',a:angle(e)}};
R.domElement.onpointermove=e=>{if(!drag)return;
 if(drag.type==='fader'){$('vol').value=+$('vol').value-(e.clientY-drag.y)/150;$('vol').dispatchEvent(new Event('input'))}
 else if(drag.type==='lid')lidT=Math.max(0,Math.min(1,lidT-(e.clientY-drag.y)/220));
 else if(drag.type==='arm')armDrag=armAngle(e);
 else if(drag.type==='record'){const a=angle(e),d=Math.atan2(Math.sin(a-drag.a),Math.cos(a-drag.a));drag.a=a;record.rotation.y-=d;drag.sec+=d/6.28*1.8}
 else{yaw-=(e.clientX-drag.x)*.006;pitch=Math.min(1.5,Math.max(.3,pitch+(e.clientY-drag.y)*.005))}
 drag.x=e.clientX;drag.y=e.clientY};
async function dropArm(tap){
 if(tap){if(parked){armDrag=-.5;return dropArm(false)}return setPlay(!playing)}
 if(armDrag>-.4){await setPlay(false);if(cur)P[cur.src].to(0);parked=true;return}
 const at=Math.max(0,Math.min(.98,(-.5-armDrag)/.45));
 if(!cur)await put(crate[0]);else await setPlay(true);
 if(!cur)return;
 setTimeout(()=>{const d=P[cur.src].pos()[1];if(d)P[cur.src].to(at*d)},400)}
R.domElement.onpointerup=R.domElement.onpointercancel=e=>{const d=drag;drag=null;if(!d)return;
 const tap=Math.hypot(e.clientX-d.x0,e.clientY-d.y0)<6;
 if(d.type==='lid')lidT=tap?(lidT>.5?0:1):Math.round(lidT);
 else if(d.type==='arm')dropArm(tap);
 else if(d.type==='record'&&cur)tap?setPlay(!playing):P[cur.src].seek(d.sec)};
function resize(){const w=R.domElement.clientWidth||innerWidth,h=R.domElement.clientHeight||innerHeight;R.setSize(w,h,false);C.aspect=w/h;C.updateProjectionMatrix()}
addEventListener('resize',resize);new ResizeObserver(resize).observe(R.domElement);resize();
let last=0;
(function loop(t){requestAnimationFrame(loop);const dt=Math.min((t-last)/1000||0,.05);last=t;
 if(playing&&drag?.type!=='record')record.rotation.y-=dt*rpm/60*6.283;
if(drag?.type==='arm'){arm.rotation.y=armDrag;arm.rotation.x=-.09}
 else{let a=0;if(cur&&!parked){const[p,d]=P[cur.src].pos();a=-.5-.45*(d?Math.min(1,p/d):0)}
  arm.rotation.y+=(a-arm.rotation.y)*.08;arm.rotation.x+=((playing?0:parked?0:-.07)-arm.rotation.x)*.12}
 detail(dt);lidAmt+=(lidT-lidAmt)*.15;lid.rotation.x=-1.75*lidAmt;
 const small=innerWidth<=760;lid.visible=!small;if(small)lidT=1;
 const dist=small?Math.max(12,15.4/C.aspect):Math.max(13.5,12.7/C.aspect)*(1+.25*(topView?0:lidAmt)),p=small?1.1:topView?1.55:pitch,y=small||topView?0:yaw;
 C.position.set(Math.sin(y)*Math.cos(p)*dist,Math.sin(p)*dist,Math.cos(y)*Math.cos(p)*dist);C.lookAt(0,small||topView?0:2.4*lidAmt,0);
 R.render(S,C)})(0);

/* Players: each source has load, play, pause, seek, vol */
const au=new Audio();au.preservesPitch=false;au.onended=()=>next();
const P={file:{load:async t=>{au.src=t.id;au.playbackRate=rpm>40?1.25:1},play:()=>au.play(),pause:()=>au.pause(),seek:s=>au.currentTime=Math.max(0,au.currentTime+s),vol:v=>au.volume=v,pos:()=>[au.currentTime,au.duration||0],to:t=>au.currentTime=t}};

let yt,fails=0;
const ytReady=()=>yt||(yt=new Promise(res=>{window.onYouTubeIframeAPIReady=()=>{const y=new YT.Player('ytp',{width:'100%',height:200,playerVars:{playsinline:1},events:{onReady:()=>res(y),onError:()=>{say('A video could not be played here, so it was skipped.');if(++fails<5)step(1)},onStateChange:e=>{if(e.data===1)fails=0;if(e.data===0)next();if(e.data===1)y.setPlaybackRate(rpm>40?1.25:1);if(cur?.src==='youtube'&&(e.data===1||e.data===2)){playing=e.data===1;if(playing)parked=false;$('play').textContent=playing?'Pause':'Play'}}}})};loadScript('https://www.youtube.com/iframe_api')}));
let yp;
P.youtube={load:async t=>{$('yt').style.display='block';yp=await ytReady();yp.loadVideoById(t.id);yp.setVolume($('vol').value*100)},play:()=>yp.playVideo(),pause:()=>yp?.pauseVideo(),seek:s=>yp.seekTo(yp.getCurrentTime()+s,true),vol:v=>yp?.setVolume(v*100),pos:()=>[yp?.getCurrentTime?.()||0,yp?.getDuration?.()||0],to:t=>yp?.seekTo(t,true)};

function loadScript(src){return new Promise((ok,no)=>{const s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=()=>no(new Error('Could not load '+src));document.head.append(s)})}

/* Crate */
function addTrack(src,id,title,artist){const t={src,id,title,artist,color:colors[crate.length%5]};crate.push(t);
 const b=document.createElement('button');b.className='track';b.draggable=true;
 b.innerHTML='<span class="disc"></span><span><span></span><small></small></span>';
 b.firstChild.style.setProperty('--c',t.color);b.lastChild.firstChild.textContent=title;b.lastChild.lastChild.textContent=artist;
 b.onclick=()=>put(t);b.ondragstart=()=>busy=t;t.el=b;$('list').append(b)}
R.domElement.ondragover=e=>e.preventDefault();
R.domElement.ondrop=e=>{e.preventDefault();busy&&put(busy);busy=null};
async function setPlay(on){if(!cur)return panel('crate');try{await P[cur.src][on?'play':'pause']();playing=on;if(on)parked=false;$('play').textContent=on?'Pause':'Play'}catch(e){say(e.message);panel('crate')}}
async function put(t){if(!t)return panel('crate');try{if(cur)await P[cur.src].pause();playing=false;cur=t;if(t.src!=='youtube')$('yt').style.display='none';await P[t.src].load(t);
 record.visible=true;record.position.y=2.2;paintLabel(t);dispatchEvent(new Event('newrecord'));$('title').textContent=t.title;$('artist').textContent=t.artist;
 const drop=()=>{record.position.y+=(.25-record.position.y)*.18;if(record.position.y>.26)requestAnimationFrame(drop);else record.position.y=.25};drop();
 if(innerWidth<760)panel();await setPlay(true)}catch(e){say(e.message);panel('crate')}}
function next(){if(crate.length)put(crate[(crate.indexOf(cur)+1)%crate.length])}

/* Search: YouTube Data API with the site's key, no user login */
const plain=t=>new DOMParser().parseFromString(t,'text/html').body.textContent;
async function yapi(path,p){const r=await fetch('https://www.googleapis.com/youtube/v3/'+path+'?'+new URLSearchParams({...p,key:window.CONFIG.youtubeApiKey}));
 if(!r.ok){const j=await r.json().catch(()=>({}));throw Error('Google refused the search: '+plain(j.error?.message||'error '+r.status))}return(await r.json()).items}
const ALT=/\b(dj|remix|mix|mashup|cover|reaction|karaoke|8d|slowed|reverb|lofi|lo-fi|live|instrumental|unplugged|status|teaser|tutorial|dance|version|jhankar)\b/i;
const OFFICIAL=/ - Topic$|VEVO|official|t-series|yrf|saregama|sony music|zee music|tips|speed records|warner|universal/i;
async function find(q){const id='s3:'+q.toLowerCase(),old=store.get(id);if(old)return JSON.parse(old);
 const hits=await yapi('search',{part:'snippet',type:'video',videoEmbeddable:'true',maxResults:50,q:q+' song'});if(!hits.length)return[];
 const info=await yapi('videos',{part:'snippet,contentDetails,statistics',id:hits.map(v=>v.id.videoId).join()});
 const words=q.toLowerCase().split(/\s+/),wants=ALT.test(q);
 const list=info.map(v=>{const m=v.contentDetails.duration.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/)||[],d=(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0);
  const title=plain(v.snippet.title),ch=v.snippet.channelTitle,both=(title+' '+ch+' '+(v.snippet.tags||[]).join(' ')).toLowerCase(),rank=hits.findIndex(h=>h.id.videoId===v.id);
  const score=Math.log10(+v.statistics?.viewCount+1||1)*2+words.filter(w=>both.includes(w)).length/words.length*6+(OFFICIAL.test(ch)?4:0)-rank*.1;
  return{id:v.id,title,ch,d,score,alt:!wants&&(ALT.test(title)||/\bdj\b/i.test(ch))}})
  .filter(v=>v.d>=90&&v.d<=720&&!/#shorts/i.test(v.title)).sort((a,b)=>a.alt-b.alt||b.score-a.score).slice(0,25);
 const found=list.map(v=>['youtube',v.id,v.title.replace(/\s*[(\[][^()\[\]]*(official|audio|video|lyric)[^()\[\]]*[)\]]/ig,''),v.ch.replace(/ - Topic$|VEVO$/,''),v.alt]);
 store.set(id,JSON.stringify(found));return found}
let searched='';
$('go').onclick=()=>search();
$('q').onkeydown=e=>{if(e.key==='Enter')search()};
async function search(autoplay){const q=$('q').value.trim();if(!q)return;
 const link=q.match(/(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/);if(link){addTrack('youtube',link[1],'YouTube song','From your link');searched=q;return put(crate[crate.length-1])}
 panel('crate');
 if(!window.CONFIG?.youtubeApiKey)return say('Site owner: add youtubeApiKey in config.js.');
 say('Searching…');$('list').textContent='';
 try{const found=await find(q);$('list').textContent='';crate=[];found.forEach((f,i)=>{if(f[4]&&!found[i-1]?.[4]){const h=document.createElement('h3');h.textContent='Remixes and other versions';$('list').append(h)}addTrack(...f)});say(found.length?'':'No songs found. Try another name.');if(autoplay&&found.length){await put(crate[0]);searched=q}}catch(err){say(err instanceof TypeError?'Could not reach YouTube. Check your connection or ad blocker.':err.message)}}
$('files').onchange=e=>[...e.target.files].forEach(f=>addTrack('file',URL.createObjectURL(f),f.name.replace(/\.\w+$/,''),'From this device'));
/* Controls */
function panel(id){document.querySelectorAll('.panel').forEach(p=>p.classList.toggle('on',p.id===id));document.querySelectorAll('[data-p]').forEach(b=>b.classList.toggle('on',b.dataset.p===id))}
document.querySelectorAll('[data-p]').forEach(b=>b.onclick=()=>panel(b.classList.contains('on')?null:b.dataset.p));
$('play').onclick=()=>{const q=$('q').value.trim();if(q&&q!==searched&&!playing)return search(true);setPlay(!playing)};$('next').onclick=next;
$('speed').onclick=()=>{rpm=rpm<40?45:33;$('speed').textContent=rpm+' rpm';au.playbackRate=rpm>40?1.25:1;yp?.setPlaybackRate?.(au.playbackRate)};
$('vol').oninput=e=>{cur&&P[cur.src].vol(+e.target.value);au.volume=e.target.value};
$('view').onclick=()=>{topView=!topView;$('view').textContent=topView?'Angle view':'Top view'};
$('lid').onclick=()=>lidT=lidT>.5?0:1;
addEventListener('keydown',e=>{if(e.code==='Space'&&e.target===document.body){e.preventDefault();setPlay(!playing)}});

au.volume=.7;



/* Sign-in with Firebase. Playlists are public or unlisted ones, read with the API key. */
let session=null;try{session=JSON.parse(store.get('fbauth'))}catch{}
store.set('auth','');
const save=()=>store.set('fbauth',session?JSON.stringify(session):'');
const fb=window.firebase&&window.CONFIG?.firebase?.apiKey?firebase.initializeApp(window.CONFIG.firebase):null;
let uid='';
const profile=()=>fb.firestore().collection('users').doc(uid);
async function all(path,p){let items=[],pageToken='';do{const r=await fetch('https://www.googleapis.com/youtube/v3/'+path+'?'+new URLSearchParams({maxResults:50,...p,pageToken,key:window.CONFIG.youtubeApiKey}));
  if(!r.ok){const j=await r.json().catch(()=>({}));throw Error(plain(j.error?.message||'Could not load from YouTube.'))}
  const j=await r.json();items.push(...(j.items||[]));pageToken=j.nextPageToken||''}while(pageToken&&items.length<500);return items}
const showTab=n=>document.querySelector('[data-tab="'+n+'"]').click();
async function playList(load){showTab('list');say('Loading…');try{const found=await load();$('list').textContent='';crate=[];found.forEach(f=>addTrack('youtube',...f));say(found.length?'':'No playable songs here.');if(!found.length)toast('No playable songs here.');else await put(crate[0])}catch(e){say(e.message);toast(e.message)}}
const fromList=id=>async()=>(await all('playlistItems',{part:'snippet',playlistId:id})).map(v=>v.snippet).filter(v=>v.videoOwnerChannelTitle).map(v=>[v.resourceId.videoId,v.title,v.videoOwnerChannelTitle.replace(/ - Topic$/,'')]);
async function loadLists(){const{handle,links=[]}=session;let found=[];
 if(handle){const[ch]=await all('channels',{part:'id',forHandle:handle});if(!ch)throw Error('No YouTube channel has that handle.');found=await all('playlists',{part:'snippet,contentDetails',channelId:ch.id})}
 if(links.length)found.push(...await all('playlists',{part:'snippet,contentDetails',id:links.join()}));
 const seen=new Set();session.lists=found.filter(l=>!seen.has(l.id)&&seen.add(l.id)).map(l=>({id:l.id,name:l.snippet.title,count:l.contentDetails.itemCount,img:l.snippet.thumbnails?.default?.url}));save();drawLibrary()}
async function addSource(text){const link=text.match(/[?&]list=([\w-]+)/),handle=text.match(/^(?:.*youtube\.com\/)?@([^/?\s]+)/);
 if(!link&&!handle)throw Error('Enter an @handle or a playlist link.');
 const old={handle:session.handle,links:session.links};
 if(link)session.links=[...new Set([...(session.links||[]),link[1]])].slice(-50);else session.handle='@'+handle[1];
 try{const before=link&&session.lists?.length;await loadLists();if(link&&!session.lists.some(l=>l.id===link[1]))throw Error('That playlist is private or does not exist.')}catch(e){Object.assign(session,old);save();throw e}
 if(fb&&uid)profile().set({handle:session.handle||'',links:session.links||[]},{merge:true}).catch(()=>toast('Saved on this device only.'))}
function library(){openPlaylists()}
function drawLibrary(){const box=$('pls'),add=(tag,cls,text,to=box)=>{const e=document.createElement(tag);e.className=cls;e.textContent=text;to.append(e);return e};box.textContent='';
 if(!session?.user){add('p','','Sign in to see your playlists.');add('button','chip','Sign in with Google').onclick=e=>{e.stopPropagation();$('g').click()};return}
 const form=add('form','pl-add',''),input=add('input','','',form);input.placeholder='Your YouTube @handle or a playlist link';input.setAttribute('aria-label',input.placeholder);add('button','main','Add',form);
 form.onsubmit=async e=>{e.preventDefault();try{toast('Loading…');await addSource(input.value.trim());toast('Playlists added')}catch(err){toast(err.message)}};
 if(!session.lists?.length)add('p','pl-add','Only public and unlisted playlists can be shown. A handle lists public ones; paste a link for an unlisted one.');
 (session.lists||[]).forEach(l=>{const b=add('button','track','');b.innerHTML='<span class="disc"></span><span><span></span><small></small></span>';b.lastChild.firstChild.textContent=l.name;b.lastChild.lastChild.textContent=l.count+' songs';if(l.img)b.firstChild.style.setProperty('--art','url('+l.img+')');b.onclick=()=>playList(fromList(l.id))})}
async function signIn(){if(!fb)throw Error('Add your Firebase settings in config.js.');
 const{user}=await firebase.auth().signInWithPopup(new firebase.auth.GoogleAuthProvider());await useUser(user);drawLibrary()}
async function useUser(user){uid=user.uid;if(session?.uid!==uid)session={uid};
 session.user={name:user.displayName||'You',pic:user.photoURL||''};save();
 try{const d=(await profile().get()).data();if(d)Object.assign(session,d)}catch{}
 if(session.handle||session.links?.length)await loadLists().catch(e=>toast(e.message));else save()}
function signOut(){fb?.auth().signOut();session=null;uid='';save();if(playing)setPlay(false);crate=[];$('list').textContent='';drawLibrary()}
fb?.auth().onAuthStateChanged(async user=>{if(user){if(uid!==user.uid){await useUser(user);drawLibrary()}}else if(session){session=null;save();$('g').textContent='Sign in';$('g').classList.remove('me');drawLibrary()}});
;
/* ===== model.js ===== */
/* Deck upgrade: walnut plinth, graphite top, valve tubes, VU meter, underglow */
(()=>{
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));return new THREE.CanvasTexture(c)};
const wood=tex(512,128,g=>{g.fillStyle='#5a3220';g.fillRect(0,0,512,128);for(let i=0;i<220;i++){g.strokeStyle=`rgba(${i%3?'30,14,8':'160,100,60'},${.15+Math.random()*.3})`;g.lineWidth=.5+Math.random()*2;const y=Math.random()*128;g.beginPath();g.moveTo(0,y);g.bezierCurveTo(170,y+Math.random()*12-6,340,y+Math.random()*12-6,512,y);g.stroke()}});
wood.wrapS=wood.wrapT=THREE.RepeatWrapping;wood.repeat.set(.16,1.4);
const brushed=tex(512,512,g=>{g.fillStyle='#26262c';g.fillRect(0,0,512,512);for(let i=0;i<2200;i++){g.fillStyle=`rgba(255,255,255,${Math.random()*.05})`;g.fillRect(Math.random()*512,Math.random()*512,20+Math.random()*90,1)}});
brushed.wrapS=brushed.wrapT=THREE.RepeatWrapping;brushed.repeat.set(.14,.14);
const body=S.children.find(o=>o.geometry===bodyGeo);
body.material=[mat(0xffffff,.38,.65,{map:brushed}),mat(0xffffff,.45,.1,{map:wood})];
/* brass trim */
add(new THREE.TubeGeometry(rim,240,.03,8,true),gold,0,-.5,0);
/* valve tubes */
const glass=new THREE.MeshStandardMaterial({color:0xcfe4ff,transparent:true,opacity:.22,roughness:.05,metalness:.3,depthWrite:false});
const fil=new THREE.MeshBasicMaterial({color:0xffa044}),glows=[];
for(const z of[-2.45,-1.7]){add(cyl(.27,.12),gold,-3.75,.06,z);add(cyl(.18,.55),glass,-3.75,.39,z).castShadow=false;add(new THREE.SphereGeometry(.18,24,16),glass,-3.75,.66,z).castShadow=false;
 add(cyl(.045,.4),fil,-3.75,.34,z);const l=new THREE.PointLight(0xff8a30,.5,2.4);l.position.set(-3.75,.55,z);S.add(l);glows.push(l)}
/* analogue VU meter, tilted towards the listener */
const vu=new THREE.Group();vu.position.set(1.25,.22,-2.55);vu.rotation.x=-.5;S.add(vu);
add(box(1.14,.62,.16),gold,0,0,-.02,vu);
const face=tex(256,128,g=>{g.fillStyle='#f6e7c1';g.fillRect(0,0,256,128);g.strokeStyle='#3a2a18';g.lineWidth=3;g.beginPath();g.arc(128,135,95,3.8,5.62);g.stroke();g.strokeStyle='#c0392b';g.lineWidth=7;g.beginPath();g.arc(128,135,95,5.2,5.62);g.stroke();g.fillStyle='#3a2a18';g.font='600 24px sans-serif';g.textAlign='center';g.fillText('VU',128,100)});
add(new THREE.PlaneGeometry(1.02,.51),new THREE.MeshBasicMaterial({map:face}),0,0,.065,vu);
const needle=new THREE.Group();needle.position.set(0,-.22,.08);vu.add(needle);add(box(.018,.4,.01),new THREE.MeshBasicMaterial({color:0x1a1008}),0,.2,0,needle);
/* underglow */
const halo=tex(256,256,g=>{const r=g.createRadialGradient(128,128,20,128,128,128);r.addColorStop(0,'#ffffff');r.addColorStop(1,'#ffffff00');g.fillStyle=r;g.fillRect(0,0,256,256)});
const under=new THREE.Mesh(new THREE.PlaneGeometry(12,9.5),new THREE.MeshBasicMaterial({map:halo,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}));
under.rotation.x=-Math.PI/2;under.position.y=-.98;S.add(under);
/* the needle and lights move with playback (a visual effect, not a measure of the audio) */
let level=0;(function tick(t=0){requestAnimationFrame(tick);
 const want=playing?.45+.3*Math.abs(Math.sin(t/190))+.2*Math.abs(Math.sin(t/73)):0;level+=(want-level)*.14;
 needle.rotation.z=.8-level*1.6;glows.forEach((l,i)=>l.intensity=.35+level*.5+Math.sin(t/300+i*2)*.05);
 under.material.color.set(getComputedStyle(document.documentElement).getPropertyValue('--hot').trim());under.material.opacity=.12+level*.16})();
})();
;
/* ===== ui.js ===== */
const toast=m=>{const t=$('toast');t.textContent=m;t.classList.add('on');clearTimeout(t.h);t.h=setTimeout(()=>t.classList.remove('on'),1800)};
const flip=id=>{const on=$(id).classList.toggle('on');toast($(id).getAttribute('aria-label')+(on?' on':' off'));return on};
$('shuffle').onclick=()=>flip('shuffle');
function step(d){if(!crate.length)return;let i=crate.indexOf(cur)+d;if($('shuffle').classList.contains('on')&&crate.length>1)do i=Math.floor(Math.random()*crate.length);while(crate[i]===cur);put(crate[(i+crate.length)%crate.length])}
/* repeat: 0 off, 1 play the song once more then move on, 2 loop it */
let rep=0,replayed=null,endedAt=0;
next=()=>{if(Date.now()-endedAt<1500)return;endedAt=Date.now();
 if(cur&&(rep===2||(rep===1&&replayed!==cur))){replayed=cur;P[cur.src].to(0);setPlay(true)}else{replayed=null;step(1)}};
$('repeat').onclick=()=>{rep=(rep+1)%3;replayed=null;const b=$('repeat');b.classList.toggle('on',rep>0);b.textContent=['↻','↻ 1','↻ ∞'][rep];b.dataset.tip=['Repeat off (R)','Repeat once (R)','Loop this song (R)'][rep];b.setAttribute('aria-label',b.dataset.tip);toast(['Repeat off','Repeats once, then next song','Looping this song'][rep])};
$('next').onclick=()=>step(1);$('prev').onclick=()=>step(-1);
let before=.7;
const volume=v=>{$('vol').value=v;$('vol').dispatchEvent(new Event('input'))};
$('mute').onclick=()=>{const v=+$('vol').value;if(v){before=v;volume(0)}else volume(before)};
document.querySelectorAll('[data-rpm]').forEach(b=>b.onclick=()=>{if(+b.dataset.rpm!==rpm)$('speed').click()});
$('seek').oninput=e=>{if(!cur)return;const d=P[cur.src].pos()[1];if(d)P[cur.src].to(e.target.value/1000*d)};
$('clear').onclick=e=>{e.preventDefault();$('q').value='';$('q').focus()};
$('help').onclick=()=>$('keys').showModal();
/* saved songs */
let favs=[];try{favs=JSON.parse(store.get('fav'))||[]}catch{}
function drawFavs(){const box=$('favs');box.textContent=favs.length?'':'Tap ♡ under a song to save it here.';favs.forEach(f=>{const b=document.createElement('button');b.className='track';b.textContent=f[2]+', '+f[3];b.onclick=()=>{let t=crate.find(x=>x.id===f[1]);if(!t){addTrack(...f);t=crate[crate.length-1]}put(t)};box.append(b)})}
$('fav').onclick=()=>{if(cur?.src!=='youtube')return toast('Only searched songs can be saved');const i=favs.findIndex(f=>f[1]===cur.id);i<0?favs.push([cur.src,cur.id,cur.title,cur.artist]):favs.splice(i,1);store.set('fav',JSON.stringify(favs));drawFavs();toast(i<0?'Saved':'Removed')};
drawFavs();
document.querySelectorAll('[data-tab]').forEach(b=>b.onclick=()=>{document.querySelectorAll('[data-tab]').forEach(x=>{x.classList.toggle('on',x===b);$(x.dataset.tab).hidden=x!==b})});
/* lens, glow, ripple */
const nav=document.querySelector('header'),lens=$('lens');
nav.querySelectorAll('button').forEach(b=>b.onpointerenter=()=>Object.assign(lens.style,{left:b.offsetLeft+'px',width:b.offsetWidth+'px',opacity:1}));nav.onpointerleave=()=>lens.style.opacity=0;
addEventListener('pointermove',e=>$('glow').style.transform=`translate(${e.clientX}px,${e.clientY}px)`);
addEventListener('pointerdown',e=>{const b=e.target.closest?.('button');if(!b)return;const r=b.getBoundingClientRect(),s=document.createElement('span');s.className='ripple';s.style.left=e.clientX-r.left+'px';s.style.top=e.clientY-r.top+'px';b.append(s);setTimeout(()=>s.remove(),500)});
addEventListener('keydown',e=>{if(e.target.matches('input')||e.ctrlKey||e.metaKey)return;const k=e.key.toLowerCase();
 if(k==='/'){e.preventDefault();$('q').focus()}else if(k==='?')$('keys').showModal();else if(k==='m')$('mute').click();else if(k==='s')$('shuffle').click();else if(k==='r')$('repeat').click();else if(cur&&k.startsWith('arrow'))P[cur.src].seek(k==='arrowright'?5:k==='arrowleft'?-5:0)});
/* loading skeletons */
new MutationObserver(()=>{if($('msg').textContent==='Searching…')$('list').innerHTML='<div class="skel"></div>'.repeat(5)}).observe($('msg'),{childList:true});
const clock=s=>Math.floor(s/60)+':'+String(Math.floor(s%60)).padStart(2,'0');
setInterval(()=>{const[p,d]=cur?P[cur.src].pos():[0,0];$('t0').textContent=clock(p);$('t1').textContent=clock(d);if(!$('seek').matches(':active'))$('seek').value=d?p/d*1000:0;
 $('badge').textContent=playing?'Playing':cur?'Paused':'Stopped';$('badge').classList.toggle('live',playing);$('play').textContent=playing?'Pause':'Play';
 document.querySelectorAll('[data-rpm]').forEach(b=>b.classList.toggle('on',+b.dataset.rpm===rpm));
 $('mute').classList.toggle('on',!+$('vol').value);const saved=favs.some(f=>f[1]===cur?.id);$('fav').textContent=saved?'♥':'♡';$('fav').classList.toggle('on',saved);
 crate.forEach(t=>{t.el.classList.toggle('now',t===cur);t.el.classList.toggle('live',t===cur&&playing);if(t.src==='youtube')t.el.firstChild.style.setProperty('--art',`url(https://i.ytimg.com/vi/${t.id}/default.jpg)`)})},250);
/* closed lid makes the sound quieter */
setInterval(()=>{if(cur)P[cur.src].vol(Math.max(0,Math.min(1,$('vol').value*(.3+.7*lidAmt))))},80);
;
/* ===== backdrop.js ===== */
/* Stage backdrop: neon halo, spectrum ring, floor grid, drifting records and meteors */
const bg=document.createElement('canvas');bg.id='bg';document.body.prepend(bg);const g=bg.getContext('2d');
const fit=()=>{bg.width=innerWidth;bg.height=innerHeight};addEventListener('resize',fit);fit();
const bits=Array.from({length:22},(_,i)=>({x:Math.random(),y:Math.random(),r:8+Math.random()*18,s:.01+Math.random()*.02,n:i%2}));
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;let energy=0,spin=0,before_t=0;
function draw(ms){const t=still?0:ms/1000,w=bg.width,h=bg.height,cx=w/2,cy=h*.48,R=Math.min(w*.34,h*.55),col=cur?.color||'#b45cff';
 energy+=((playing?1:.15)-energy)*.04;spin+=still?0:(t-before_t)*(.1+energy*.5);before_t=t;g.clearRect(0,0,w,h);g.globalCompositeOperation='lighter';
 const glow=g.createRadialGradient(cx,cy,0,cx,cy,R*1.5);glow.addColorStop(0,col+'55');glow.addColorStop(.5,'#5b2bd933');glow.addColorStop(1,'#0000');g.fillStyle=glow;g.fillRect(0,0,w,h);
 const con=g.createConicGradient(spin,cx,cy);['#ff4fc3','#7a5cff','#46d9ff','#ffc46b','#ff4fc3'].forEach((c,i)=>con.addColorStop(i/4,c));
 g.strokeStyle=con;for(let i=0;i<14;i++){g.globalAlpha=i%5?.13:.6;g.lineWidth=i%5?1:3;g.beginPath();g.arc(cx,cy,R*(.72+i*.045),0,6.284);g.stroke()}
 g.lineWidth=4;g.lineCap='round';g.globalAlpha=.75;for(let i=0;i<110;i++){const a=i/110*6.284+spin*.2,n=Math.abs(Math.sin(t*5+i*.7)*Math.sin(t*2.3+i*.23)),r=R*1.04,l=4+n*R*.26*energy;g.beginPath();g.moveTo(cx+Math.cos(a)*r,cy+Math.sin(a)*r);g.lineTo(cx+Math.cos(a)*(r+l),cy+Math.sin(a)*(r+l));g.stroke()}
 g.lineWidth=1;g.strokeStyle='#8f6bff';const top=h*.72;for(let i=0;i<14;i++){const k=((i+t*.4)%14)/14,y=top+k*k*(h-top);g.globalAlpha=k*.45;g.beginPath();g.moveTo(0,y);g.lineTo(w,y);g.stroke()}
 g.globalAlpha=.16;for(let i=-14;i<=14;i++){g.beginPath();g.moveTo(cx+i*w*.02,top);g.lineTo(cx+i*w*.14,h);g.stroke()}
 bits.forEach((b,i)=>{const y=((b.y-t*b.s)%1+1)%1*h,x=b.x*w+Math.sin(t+i)*14;g.globalAlpha=.35;g.fillStyle=g.strokeStyle=i%3?'#62dcff':'#ff7ad1';
  if(b.n){g.font=b.r*1.6+'px serif';g.fillText(i%4?'♪':'♫',x,y)}else for(const k of[1,.7,.45,.12]){g.beginPath();g.arc(x,y,b.r*k,0,6.284);g.stroke()}});
 for(let i=0;i<3;i++){const k=(t*.16+i*.37)%1,x=w*(.2+i*.33)+k*260,y=k*h*.6,l=g.createLinearGradient(x-90,y-60,x,y);l.addColorStop(0,'#0000');l.addColorStop(1,'#fff');g.globalAlpha=1-k;g.strokeStyle=l;g.beginPath();g.moveTo(x-90,y-60);g.lineTo(x,y);g.stroke()}
 g.globalAlpha=1;g.globalCompositeOperation='source-over';requestAnimationFrame(draw)}
requestAnimationFrame(draw);
;
/* ===== extras.js ===== */
/* Music components, written in plain JS after common Magic UI / Aceternity patterns */
(()=>{
const make=(tag,cls,html='',to=document.body)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;to.append(e);return e};
const art=t=>t?.src==='youtube'?`url(https://i.ytimg.com/vi/${t.id}/hqdefault.jpg)`:`radial-gradient(circle,#fff3,${t?.color||'#7a5cff'} 70%)`;
const run=q=>{$('q').value=q;search()};
/* marquee */
const words='Put a record on ♫ Drag the record to scratch ♫ Press Ctrl K for commands ♫ Close the lid to soften the sound ♫ ';
const mq=make('div','marquee',`<div><span></span><span></span></div>`);const setMarquee=t=>mq.querySelectorAll('span').forEach(s=>s.textContent=t);setMarquee(words);
const side=make('aside','side');
const card=(cls,title,body='')=>make('section','card glass '+cls,(title?`<h4>${title}</h4>`:'')+body,side);
/* 3D tilt sleeve with sliding record, equaliser, progress ring */
const sleeve=card('sleeve','',`<div class="cover"><i class="disc2"></i><div class="img"></div><button class="ring" aria-label="Play or pause">▶</button></div><b class="s-title">No record yet</b><div class="eq">${'<i></i>'.repeat(18)}</div>`);
const q=s=>sleeve.querySelector(s);
q('.ring').onclick=()=>cur?setPlay(!playing):put(crate[0]);
q('.eq').querySelectorAll('i').forEach((b,i)=>b.style.animationDelay=-(i*37%11)/10+'s');
sleeve.onpointermove=e=>{const r=sleeve.getBoundingClientRect();sleeve.style.transform=`perspective(700px) rotateY(${(e.clientX-r.left-r.width/2)/18}deg) rotateX(${-(e.clientY-r.top-r.height/2)/24}deg)`};
sleeve.onpointerleave=()=>sleeve.style.transform='';
/* mood chips */
const moods=card('','Pick a mood','<div class="chips"></div>').lastChild;
for(const[n,s]of[['Bollywood classics','old hindi classics'],['Lo-fi','lofi chill'],['Romantic','romantic hits'],['Party','party hits'],['Jazz','jazz standards'],['90s','90s hits']])make('button','chip',n,moods).onclick=()=>run(s);
/* up next + recently played */
const up=card('','Up next','<button class="track"><span class="disc"></span><span><span></span><small></small></span></button>').lastChild;up.onclick=()=>$('next').click();
make('button','chip','Play a playlist',up.parentNode).onclick=library;
const stack=card('','Recently played','<div class="stack"></div>').lastChild,recent=[];
/* number tickers */
const stats=card('stats','','<div><b>0</b><small>records played</small></div><div><b>0</b><small>minutes listened</small></div>').querySelectorAll('b');
const tick=(el,to)=>{const from=+el.textContent;if(from!==to)el.textContent=from+Math.sign(to-from)};
/* share and focus mode */
const top=document.querySelector('header');
const hb=(t,fn)=>{const b=make('button','',t,top);b.onclick=fn;return b};
hb('Share',()=>{if(cur?.src!=='youtube')return toast('Play a searched song first');navigator.clipboard.writeText('https://youtu.be/'+cur.id).then(()=>toast('Link copied'),()=>toast('Could not copy'))});
const focus=hb('Focus',()=>focus.textContent=document.body.classList.toggle('zen')?'Exit focus':'Focus');
/* command palette */
const pal=make('dialog','glass pal','<input placeholder="Type a command or a song" aria-label="Command"><div></div>'),inp=pal.firstChild,out=pal.lastChild;
const cmds=[['Play or pause',()=>$('play').click()],['Next song',()=>$('next').click()],['Shuffle',()=>$('shuffle').click()],['Open or close lid',()=>$('lid').click()],['Change view',()=>$('view').click()],['My playlists',()=>library()],['Focus mode',()=>focus.click()]];
function list(){const t=inp.value.trim();out.textContent='';const hit=cmds.filter(c=>c[0].toLowerCase().includes(t.toLowerCase()));if(t)hit.push([`Search for “${t}”`,()=>run(t)]);hit.forEach(([n,f])=>make('button','',n,out).onclick=()=>{pal.close();f()});hit.length&&(out.lastChild.title='')}
inp.oninput=list;inp.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();out.firstChild?.click()}};
pal.onclick=e=>e.target===pal&&pal.close();
const openPal=()=>{inp.value='';list();pal.showModal()};hb('⌘K',openPal);
addEventListener('keydown',e=>{if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==='k'){e.preventDefault();openPal()}});
/* border beam, shimmer, dock magnify, spotlight */
const dock=document.querySelector('.dock');make('i','beam','',dock);$('go').classList.add('shimmer');
dock.onpointermove=e=>dock.querySelectorAll(':scope>button').forEach(b=>{const r=b.getBoundingClientRect(),d=Math.abs(e.clientX-r.left-r.width/2);b.style.transform=`scale(${1+Math.max(0,1-d/90)*.18})`});
dock.onpointerleave=()=>dock.querySelectorAll(':scope>button').forEach(b=>b.style.transform='');
addEventListener('pointermove',e=>{const c=e.target.closest?.('.card,.track,.tile');if(!c)return;const r=c.getBoundingClientRect();c.style.setProperty('--x',e.clientX-r.left+'px');c.style.setProperty('--y',e.clientY-r.top+'px')});
/* typewriter placeholder */
const ideas=['Kajra Re','Attention Charlie Puth','Die With A Smile','paste a YouTube link'];let w=0,n=0;
setInterval(()=>{const s=ideas[w%ideas.length];$('q').placeholder='Search '+s.slice(0,++n);if(n>s.length+14){n=0;w++}},110);
/* floating hearts and click sparks */
const burst=(x,y,ch)=>{for(let i=0;i<8;i++){const s=make('span','spark',ch);s.style.left=x+'px';s.style.top=y+'px';s.style.setProperty('--dx',Math.cos(i*.785)*50+'px');s.style.setProperty('--dy',Math.sin(i*.785)*50+'px');setTimeout(()=>s.remove(),700)}};
addEventListener('click',e=>{if(e.target.id==='fav')burst(e.clientX,e.clientY,'♥');else if(e.target.tagName==='CANVAS')burst(e.clientX,e.clientY,'♪')});
/* keep in step with the player */
let last,played=0,secs=0;
setInterval(()=>{if(playing)secs+=.5;const[p,d]=cur?P[cur.src].pos():[0,0];
 sleeve.classList.toggle('live',playing);q('.ring').textContent=playing?'❚❚':'▶';q('.ring').style.setProperty('--p',(d?p/d*100:0)+'%');
 if(cur&&cur!==last){last=cur;played++;q('.img').style.backgroundImage=art(cur);setMarquee(`Now spinning: ${cur.title} by ${cur.artist} ♫ `.repeat(3));
  const t=q('.s-title');t.textContent=cur.title;t.classList.remove('gen');void t.offsetWidth;t.classList.add('gen');
  const i=recent.indexOf(cur);if(i>=0)recent.splice(i,1);recent.unshift(cur);recent.length=Math.min(recent.length,5);stack.textContent='';recent.forEach(r=>{const b=make('button','av','',stack);b.style.backgroundImage=art(r);b.title=r.title;b.onclick=()=>put(r)})}
 up.hidden=!crate.length;
 const nx=crate[(crate.indexOf(cur)+1)%crate.length];if(nx){up.querySelector('.disc').style.setProperty('--art',art(nx));const s=up.lastChild.children;s[0].textContent=nx.title;s[1].textContent=nx.artist}
 tick(stats[0],played);tick(stats[1],Math.floor(secs/60))},500);
})();
;
/* ===== welcome.js ===== */
/* Welcome screen, account menu and extra cards */
(()=>{
const make=(tag,cls,html='',to=document.body)=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;to.append(e);return e};
const w=make('div','welcome',`<div class="w-in">
<div class="hero"><div class="bigdisc"><span>VINYLOGUE</span></div></div>
<h1>Your music, on vinyl</h1><p class="lead">Spin <b id="rot">Bollywood classics</b> on a deck you can touch.</p>
<div class="cta"><button id="w-go" class="main glow">Sign in with Google</button><button id="w-skip">Continue without signing in</button></div><p id="w-msg" role="status"></p>
<div class="w-mq"><div>${'<span>Jazz ♫ Lo-fi ♫ Romantic ♫ Party ♫ 90s ♫ Retro ♫ </span>'.repeat(2)}</div></div>
<div class="bento"></div>
<a href="privacy.html">Privacy policy</a></div>`);
const msg=w.querySelector('#w-msg'),enter=()=>{w.classList.add('gone');setTimeout(()=>w.hidden=true,500)},showWelcome=()=>{w.hidden=false;w.classList.remove('gone')};
let n=0;setInterval(()=>{const r=w.querySelector('#rot');r.textContent=['Bollywood classics','late night jazz','your own playlists','90s hits'][++n%4];r.classList.remove('gen');void r.offsetWidth;r.classList.add('gen')},2400);
w.querySelector('#w-skip').onclick=()=>{try{sessionStorage.setItem('guest',1)}catch{}enter()};
/* account */
const g=$('g'),menu=make('div','menu glass');menu.hidden=true;
const navBtn=(id,text,fn)=>{const b=document.createElement('button');b.id=id;b.textContent=text;b.hidden=true;b.onclick=fn;g.before(b);return b};
const navs=[navBtn('dash','Dashboard',()=>{closePlaylists();dashboard()}),navBtn('mypl','My playlists',()=>library())];
function account(){const u=session?.user;g.textContent=u?u.name.split(' ')[0]:'Sign in';g.classList.toggle('me',!!u);g.style.setProperty('--pic',u?.pic?`url(${u.pic})`:'none')}
async function go(report){report('Waiting for Google…');try{const p=signIn();await p;report('');account();enter();toast('Signed in')}catch(e){report(e.message)}}
const goBtn=w.querySelector('#w-go'),skip=w.querySelector('#w-skip');
goBtn.onclick=()=>session?.user?enter():go(t=>msg.textContent=t);
const dashboard=()=>{showWelcome();w.scrollTop=0};
setInterval(()=>{const on=!!session?.user;goBtn.textContent=on?'Back to player':'Sign in with Google';skip.hidden=on;navs.forEach(b=>b.hidden=!on)},300);
g.onclick=e=>{e.stopPropagation();if(!session?.user)return go(t=>t&&toast(t));menu.hidden=!menu.hidden};
for(const[t,fn]of[['Refresh playlists',()=>go(t=>t&&toast(t))],['Sign out',()=>{signOut();account();showWelcome();toast('Signed out')}]])make('button','',t,menu).onclick=()=>{menu.hidden=true;fn()};
addEventListener('click',e=>{if(!menu.contains(e.target))menu.hidden=true});
/* greeting clock and tips carousel */
const side=document.querySelector('.side'),hi=make('section','card glass','<h4></h4><b class="clock"></b>',side),tips=make('section','card glass','<p></p><div class="dots"></div>',side);side.prepend(hi);
const clockTick=()=>{const d=new Date(),h=d.getHours();hi.firstChild.textContent=(h<12?'Good morning':h<17?'Good afternoon':'Good evening')+(session?.user?', '+session.user.name.split(' ')[0]:'');hi.lastChild.textContent=d.toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'})};clockTick();setInterval(clockTick,1000);
const T=['Drag the tonearm to jump through a song.','Press M to mute.','Tap the record to pause.','Save a song with the heart.'],dots=T.map((_,i)=>{const b=make('button','dot','',tips.lastChild);b.setAttribute('aria-label','Tip '+(i+1));b.onclick=()=>tip(i);return b});let at=0;
function tip(i){at=i;tips.firstChild.textContent=T[i];dots.forEach((d,j)=>d.classList.toggle('on',i===j))}tip(0);setInterval(()=>tip((at+1)%T.length),5000);
account();drawLibrary();
let guest;try{guest=sessionStorage.getItem('guest')}catch{}
if(session?.user||guest)w.hidden=true;
})();
;
/* ===== playlists.js ===== */
/* Playlists as a full page with search and a way back to the player */
const plPage=document.createElement('section');plPage.className='plpage';plPage.hidden=true;plPage.setAttribute('aria-label','Your playlists');
plPage.innerHTML='<div class="pl-head"><button class="chip" type="button">‹ Back to player</button><h2>Your playlists</h2><input type="search" placeholder="Search your playlists" aria-label="Search your playlists"></div><p role="status" hidden>No playlist matches that name.</p>';
document.body.append(plPage);plPage.append($('pls'));$('pls').hidden=false;
const plFind=plPage.querySelector('input');
function plFilter(){const t=plFind.value.trim().toLowerCase();let shown=0,all=0;$('pls').querySelectorAll('.track').forEach(b=>{const on=b.textContent.toLowerCase().includes(t);b.hidden=!on;all++;if(on)shown++});plPage.querySelector('p[role]').hidden=!all||shown>0}
plFind.oninput=plFilter;new MutationObserver(plFilter).observe($('pls'),{childList:true});
function openPlaylists(){panel(null);plFind.value='';plPage.hidden=false;drawLibrary();dispatchEvent(new Event('plopen'))}
function closePlaylists(){if(plPage.hidden)return;plPage.hidden=true;dispatchEvent(new Event('plclose'))}
plPage.querySelector('button').onclick=closePlaylists;
addEventListener('keydown',e=>{if(e.key==='Escape')closePlaylists()});
/* choosing a playlist returns to the player */
$('pls').addEventListener('click',e=>{if(e.target.closest('.track')){closePlaylists();toast('Loading playlist…')}});
/* the mood and recently played cards make way for a playlists card */
(()=>{const side=document.querySelector('.side');side.querySelectorAll(':scope>.card').forEach(c=>{if(['Pick a mood','Recently played'].includes(c.querySelector('h4')?.textContent))c.remove()});
const card=document.createElement('section');card.className='card glass pl-card';card.innerHTML='<h4>Your playlists</h4><button class="chip" type="button">Open playlists</button>';card.lastChild.onclick=openPlaylists;side.append(card)})();
;
/* ===== mobile.js ===== */
/* Bottom tab bar and phone-only placement of search */
(()=>{
const mq=matchMedia('(max-width:760px)'),crate=$('crate'),dock=document.querySelector('.dock'),side=document.querySelector('.side');
const search=dock.querySelector('.search'),go=$('go');
const tabs=[['player','Player','<circle cx="12" cy="12" r="9"/><circle cx="12" cy="12" r="2.5"/>'],
 ['list','Songs','<circle cx="11" cy="11" r="6.5"/><path d="m16 16 4.5 4.5"/>'],
 ['pls','Playlists','<path d="M4 6h11M4 12h11M4 18h7M19 8v9"/><circle cx="17" cy="17" r="2"/>'],
 ['favs','Saved','<path d="M12 20S4 15 4 9a4 4 0 0 1 8-1 4 4 0 0 1 8 1c0 6-8 11-8 11Z"/>']];
const nav=document.createElement('nav');nav.className='m-nav';nav.setAttribute('aria-label','Main');
nav.innerHTML='<i aria-hidden="true"></i>'+tabs.map(([id,t,p])=>`<button data-view="${id}"><svg viewBox="0 0 24 24" aria-hidden="true">${p}</svg>${t}</button>`).join('');
document.body.append(nav);
function mark(view){document.body.dataset.view=view;
 nav.querySelectorAll('button').forEach((b,i)=>{const on=b.dataset.view===view;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(on)nav.firstChild.style.transform=`translateX(${i*100}%)`})}
function show(view){if(view==='pls'){openPlaylists();return}
 closePlaylists();
 const list=['list','favs'].includes(view);
 if(list)showTab(view);
 const ids=tabs.map(t=>t[0]),from=ids.indexOf(document.body.dataset.view),dir=ids.indexOf(view)>from?1:-1;
 panel(list?'crate':null);mark(view);
 if(view!=='player'&&!matchMedia('(prefers-reduced-motion:reduce)').matches)(list?crate:side).animate([{transform:`translateX(${dir*100}%)`},{transform:'none'}],{duration:260,easing:'ease-out'})}
nav.onclick=e=>{const b=e.target.closest('button');if(b)show(b.dataset.view)};
/* follow the app when it opens or closes the song panel itself, or when the panel's own tabs are used */
const sync=()=>{if(!plPage.hidden)return;if(crate.classList.contains('on'))mark(document.querySelector('[data-tab].on').dataset.tab);else if(document.body.dataset.view!=='more')mark('player')};
new MutationObserver(sync).observe(crate,{attributes:true,attributeFilter:['class']});
crate.querySelector('.tabs').addEventListener('click',sync);
/* More: speed, volume, share and privacy */
const seg=document.querySelector('.seg'),add=(tag,props)=>{const e=Object.assign(document.createElement(tag),props);side.append(e);return e};
const vol=add('input',{type:'range',className:'m-only',min:0,max:1,step:.01,value:$('vol').value,ariaLabel:'Volume'});
vol.oninput=()=>{$('vol').value=vol.value;$('vol').dispatchEvent(new Event('input'))};
const share=[...document.querySelectorAll('header button')].find(b=>b.textContent==='Share');
if(share)add('button',{className:'m-only chip',textContent:'Share this song',onclick:()=>share.click()});
add('a',{className:'m-only',href:'privacy.html',textContent:'Privacy policy'});
/* mini player under the sheets */
const mini=document.createElement('div');mini.className='m-mini';mini.innerHTML='<span></span><button class="main"></button>';document.body.append(mini);
mini.lastChild.onclick=()=>$('play').click();
setInterval(()=>{mini.firstChild.textContent=$('title').textContent;mini.lastChild.textContent=$('play').textContent},300);
/* swipe sideways on a sheet to move between tabs */
let x=0,y=0;const ids=tabs.map(t=>t[0]);
[crate,side].forEach(el=>{el.addEventListener('touchstart',e=>{x=e.touches[0].clientX;y=e.touches[0].clientY},{passive:true});
 el.addEventListener('touchend',e=>{const dx=e.changedTouches[0].clientX-x,dy=e.changedTouches[0].clientY-y;if(!mq.matches||e.target.matches('input')||Math.abs(dx)<60||Math.abs(dx)<2*Math.abs(dy))return;
  const i=ids.indexOf(document.body.dataset.view)+(dx<0?1:-1);if(ids[i])show(ids[i])},{passive:true})});
/* desktop: split the cards into a left and a right column */
const right=document.createElement('aside');right.className='side right';document.body.append(right);
const cards=[...side.querySelectorAll(':scope>.card')],wide=matchMedia('(min-width:1200px)');
const toRight=c=>c.classList.contains('stats')||['Your playlists'].includes(c.querySelector('h4')?.textContent);
function columns(){cards.forEach(c=>(wide.matches&&toRight(c)?right:side).insertBefore(c,wide.matches&&toRight(c)?null:side.querySelector(':scope>.m-only')))}
wide.addEventListener('change',columns);columns();
function place(){if(mq.matches){crate.prepend(search,go);side.insertBefore(seg,vol);seg.classList.add('m-only');document.body.classList.remove('zen')}
 else{dock.prepend(search,go);dock.insertBefore(seg,$('speed'));seg.classList.remove('m-only')}
 panel(null);mark('player')}
mq.addEventListener('change',place);place();
/* slide a finger along the bar to move the highlight, release to open */
let sliding=false;const at=e=>Math.max(0,Math.min(tabs.length-1,Math.floor((e.clientX-8)/((innerWidth-16)/tabs.length))));
nav.addEventListener('pointerdown',e=>{sliding=true;nav.setPointerCapture(e.pointerId)});
nav.addEventListener('pointermove',e=>{if(sliding)nav.firstChild.style.transform=`translateX(${at(e)*100}%)`});
nav.addEventListener('pointerup',e=>{if(sliding){sliding=false;show(ids[at(e)])}});
nav.addEventListener('pointercancel',()=>{sliding=false;mark(document.body.dataset.view)});
/* welcome page navigation */
const w=document.querySelector('.welcome'),parts=[['Home','.hero'],['Features','.bento .card']].map(([t,s])=>[t,w.querySelector(s)]).filter(p=>p[1]);
const wn=document.createElement('nav');wn.className='w-nav';wn.setAttribute('aria-label','Welcome sections');w.append(wn);
parts.forEach(([t,el])=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>el.scrollIntoView({behavior:'smooth',block:'center'});wn.append(b)});
const spy=()=>{let i=0;parts.forEach(([,el],n)=>{if(el.getBoundingClientRect().top<innerHeight*.55)i=n});if(w.scrollTop+w.clientHeight>=w.scrollHeight-4)i=parts.length-1;[...wn.children].forEach((b,n)=>b.classList.toggle('on',n===i))};
w.addEventListener('scroll',spy,{passive:true});spy();
})();
/* Playlists button in the bar, and a close button for the song results */
(()=>{document.querySelector('.dock .pl-btn').onclick=()=>library();
const x=document.createElement('button');x.type='button';x.className='chip panel-x';x.textContent='Close';x.onclick=()=>panel(null);$('crate').prepend(x)})();
/* hide the right-hand cards while the song or playlist panel is open (does not depend on CSS) */
(()=>{const panelEl=$('crate'),right=document.querySelector('.side.right'),update=()=>right.hidden=panelEl.classList.contains('on');
new MutationObserver(update).observe(panelEl,{attributes:true,attributeFilter:['class']});update()})();
/* keep the bar in step with the playlists page */
(()=>{const nav=document.querySelector('.m-nav'),mark=v=>{document.body.dataset.view=v;nav.querySelectorAll('button').forEach((b,i)=>{const on=b.dataset.view===v;on?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current');if(on)nav.firstChild.style.transform=`translateX(${i*100}%)`})};
addEventListener('plopen',()=>mark('pls'));addEventListener('plclose',()=>mark('player'))})();
;
/* ===== modern.js ===== */
/* Ambient backdrop taken from the current cover, and a seek bar that fills as the song plays */
(()=>{const amb=document.createElement('div');amb.id='ambient';amb.setAttribute('aria-hidden','true');document.body.prepend(amb);
let shown='';setInterval(()=>{const id=cur?.src==='youtube'?cur.id:'';if(id!==shown){shown=id;amb.style.backgroundImage=id?`url(https://i.ytimg.com/vi/${id}/hqdefault.jpg)`:'';amb.classList.toggle('on',!!id)}
 const s=$('seek');s.style.setProperty('--fill',s.value/10+'%')},250)})();
;
/* ===== components.js ===== */
/* How-to guide and welcome page components */
(()=>{
const w=document.querySelector('.welcome'),inner=w.querySelector('.w-in');
const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const q=(s,r=w)=>r.querySelector(s),all=(s,r=w)=>[...r.querySelectorAll(s)];
const before=(node,ref)=>inner.insertBefore(node,q(ref));

/* guide dialog: tabs, stepper, progress, copy button, link checker */
const G={
 'Your public playlists':[['Find your handle','On YouTube, tap your profile picture. Your @handle is under your name.'],['Make playlists public','Open a playlist, edit it and set Visibility to Public.'],['Sign in here','Use “Sign in with Google”, then open Playlists.'],['Add your handle','Type @yourhandle and press Add. Tap a playlist to play it.']],
 'One playlist link':[['Set visibility','Open the playlist on YouTube and set it to Public or Unlisted.'],['Copy the link','Press Share, then Copy. The link contains “list=”.'],['Sign in here','Use “Sign in with Google”, then open Playlists.'],['Paste and add','Paste the link, press Add, then tap the playlist.']],
 'Just one song':[['Copy the video link','Press Share on any YouTube video, then Copy.'],['Paste in search','Put it in the search box. No sign-in needed.'],['Press Search','The record drops and the song starts.']]};
const d=el('dialog','guide glass',`<div class="g-top"><h2>How to use</h2><button class="chip" data-close>Close</button></div>
<div class="g-tabs" role="tablist">${Object.keys(G).map(k=>`<button role="tab">${k}</button>`).join('')}</div>
<div class="g-bar"><i></i></div><ol class="g-steps"></ol>
<div class="g-nav"><button class="chip" data-back>Back</button><button class="main" data-next>Next step</button></div>
<div class="g-check"><label for="g-in">Check your link or handle</label><div><input id="g-in" placeholder="@yourhandle or a playlist link" autocomplete="off"><button class="chip" data-use>Use it</button></div><p class="g-badge" role="status">Paste something to check it.</p><button class="chip" data-copy>Copy an example link</button></div>
<p class="g-alert">Private playlists, Liked videos, Watch later and YouTube Mixes can’t be imported.</p>`);
document.body.append(d);
let tab=0,at=0;
const tabs=all('[role=tab]',d),ol=q('.g-steps',d),input=q('#g-in',d),badge=q('.g-badge',d);
function draw(){const s=Object.values(G)[tab];
 tabs.forEach((b,i)=>{b.classList.toggle('on',i===tab);b.setAttribute('aria-selected',i===tab)});
 ol.innerHTML=s.map(([t,x],i)=>`<li class="${i<at?'done':i===at?'now':''}" tabindex="0"><b>${t}</b><span>${x}</span></li>`).join('');
 all('li',ol).forEach((li,i)=>li.onclick=()=>{at=i;draw()});
 q('.g-bar i',d).style.width=(at+1)/s.length*100+'%';
 q('[data-back]',d).disabled=!at;q('[data-next]',d).textContent=at===s.length-1?'Done':'Next step'}
tabs.forEach((b,i)=>b.onclick=()=>{tab=i;at=0;draw()});
q('[data-back]',d).onclick=()=>{at--;draw()};
q('[data-next]',d).onclick=()=>{if(at===Object.values(G)[tab].length-1)return d.close();at++;draw()};
q('[data-close]',d).onclick=()=>d.close();d.onclick=e=>e.target===d&&d.close();
function check(v){
 if(!v)return['','Paste something to check it.'];
 const list=v.match(/[?&]list=([\w-]+)/);
 if(list)return/^(RD|LL|WL)/.test(list[1])?['bad','Mixes, Liked videos and Watch later can’t be imported.']:['ok','Playlist link. It works if the playlist is public or unlisted.'];
 if(/^(?:.*youtube\.com\/)?@[^/?\s]+/.test(v))return['ok','Handle. Your public playlists will be listed.'];
 if(/(v=|youtu\.be\/|shorts\/)[\w-]{11}/.test(v))return['warn','That is a single video. Paste it in the search box instead.'];
 return['bad','Not recognised. Use an @handle or a link containing “list=”.']}
input.oninput=()=>{const[c,t]=check(input.value.trim());badge.className='g-badge '+c;badge.textContent=t};
q('[data-use]',d).onclick=()=>{const v=input.value.trim();if(check(v)[0]!=='ok'){badge.className='g-badge bad';badge.textContent=check(v)[1];return}
 d.close();if(!session?.user){q('#w-msg').textContent='Sign in first, then paste it in Playlists.';q('#w-go').click();return}
 w.hidden=true;openPlaylists();const f=document.querySelector('.pl-add input');if(f)f.value=v};
q('[data-copy]',d).onclick=e=>navigator.clipboard?.writeText('https://www.youtube.com/playlist?list=YOUR_PLAYLIST_ID').then(()=>e.target.textContent='Copied',()=>e.target.textContent='Could not copy');
const open=()=>{at=0;draw();d.showModal()};
const how=(cls,to)=>{const b=el('button',cls,'How to use');b.type='button';b.onclick=open;to.append(b)};
how('how',q('.cta'));how('chip',document.querySelector('.pl-head'));
if(session?.user)try{localStorage.setItem('onboarded',1)}catch{}
/* first visit: welcome, then sign in (or skip), then How to use, then the player */
new MutationObserver((_,o)=>{if(!w.classList.contains('gone'))return;
 let done;try{done=localStorage.getItem('onboarded')}catch{}
 o.disconnect();if(done)return;
 open();const nx=d.querySelector('[data-next]'),label=()=>{if(nx.textContent==='Done')nx.textContent='Start listening'};
 const lo=new MutationObserver(label);lo.observe(nx,{childList:true});
 d.addEventListener('close',()=>{lo.disconnect();try{localStorage.setItem('onboarded',1)}catch{}},{once:true})
}).observe(w,{attributes:true,attributeFilter:['class']});

/* announcement pill, orbiting notes, scroll progress, back to top */
const pill=el('button','pill','Bring your YouTube playlists. See how');pill.onclick=open;before(pill,'.hero');
q('.hero').append(el('div','orbit','<span>♪</span><span>♫</span><span>♩</span>'));
const prog=el('div','s-prog'),up=el('button','to-top','↑');up.setAttribute('aria-label','Back to top');up.hidden=true;w.prepend(prog);w.append(up);
up.onclick=()=>w.scrollTo({top:0,behavior:'smooth'});
w.addEventListener('scroll',()=>{prog.style.width=w.scrollTop/(w.scrollHeight-w.clientHeight||1)*100+'%';up.hidden=w.scrollTop<400},{passive:true});

/* flow beam, flip cards, tilt preview */
const sec=(cls,title,body)=>el('section','sec '+cls,`<h2>${title}</h2>${body}`);
before(sec('flow','From YouTube to the turntable','<div class="beam-row"><b>YouTube</b><i></i><b>Your link</b><i></i><b>The deck</b></div>'),'.bento');
})();
;
/* ===== related.js ===== */
/* When a searched song ends, carry on with related songs, not the rest of the search results.
   YouTube's API no longer offers "related videos", so we search by the song's artist or film. */
(()=>{
const clean=s=>s.toLowerCase().replace(/[^\p{L}\p{M}\p{N}]+/gu,' ').trim();
const parts=t=>t.split(/[|:–—(\[\])]|\s-\s/).map(s=>s.trim()).filter(s=>clean(s));
const JUNK=/\b(official|video|audio|lyric|lyrics|lyrical|full|song|hd|4k)\b/i;
const LABEL=/t-series|yrf|saregama|sony|zee|tips|speed records|warner|universal|vevo|music|records|youtube|your link/i;
const played=new Set();

/* the song's own name: the title part that best matches what was typed */
function songName(title){
 const words=clean(searched).split(' '),score=p=>words.filter(w=>clean(p).split(' ').includes(w)).length;
 return clean(parts(title).sort((a,b)=>score(b)-score(a))[0]||title)}

async function related(seed){
 let{title,artist}=seed;
 if(artist==='From your link'){const[v]=await yapi('videos',{part:'snippet',id:seed.id});if(v){title=plain(v.snippet.title);artist=v.snippet.channelTitle.replace(/ - Topic$|VEVO$/,'')}}
 const name=songName(title);
 let hints=parts(title).filter(p=>!clean(p).includes(name)&&!JUNK.test(p)).slice(0,2).join(' ');
 if(!hints&&!LABEL.test(artist))hints=artist;
 const found=await find(hints?hints+' hits':'songs like '+name);
 const names=new Set([name]);
 return found.filter(f=>{const n=songName(f[2]);
  if(f[4]||f[1]===seed.id||played.has(f[1])||clean(f[2]).includes(name)||names.has(n))return false;
  names.add(n);return true})}

const usualNext=next;let loading=false;
next=async()=>{
 const seed=cur;
 const repeating=rep===2||(rep===1&&replayed!==seed);
 const needs=seed?.mode==='search'||(seed?.mode==='related'&&crate.indexOf(seed)===crate.length-1);
 if(repeating||!needs)return usualNext();
 if(loading)return;
 loading=true;played.add(seed.id);playing=false;say('Finding related songs…');
 try{
  const found=await related(seed);
  if(cur!==seed||playing)return; /* the listener picked or replayed something meanwhile */
  if(!found.length)return say('No related songs found. Search for another song.');
  $('list').textContent='';crate=[];
  found.forEach(f=>{addTrack(...f);crate[crate.length-1].mode='related'});
  say('Playing related songs.');await put(crate[0]);
 }catch(e){say(e.message);toast(e.message)}finally{loading=false}};

/* mark songs that came from the search box */
const usualSearch=search;
search=async autoplay=>{
 const link=/(?:v=|youtu\.be\/|shorts\/)[\w-]{11}/.test($('q').value);
 const done=usualSearch(autoplay);
 if(link){const t=crate[crate.length-1];if(t)t.mode='search'}
 await done;
 if(!link)crate.forEach(t=>t.mode='search');
 played.clear()};
})();
;
/* ===== studio.js ===== */
/* Studio components for the dashboard, player, song panel and playlists page */
(()=>{
const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const w=document.querySelector('.welcome'),side=document.querySelector('.side'),right=document.querySelector('.side.right');
const read=k=>{try{return JSON.parse(store.get(k))}catch{return null}};
const chip=(to,text,fn,cls='chip')=>{const b=el('button',cls);b.type='button';b.textContent=text;b.onclick=fn;to.append(b);return b};
const enter=()=>{if(!w.hidden)w.querySelector('#w-skip').click()};
const playSong=f=>{enter();let t=crate.find(x=>x.id===f[1]);if(!t){addTrack(...f);t=crate[crate.length-1]}put(t)};

/* dashboard bento: library, continue listening, saved songs, moods */
w.querySelector('.cta').after(el('section','studio-grid'));
/* player: queue, sleep timer, quick controls */
const card=(cls,title)=>el('section','card glass studio '+cls,`<h4>${title}</h4><div></div>`);
const queue=card('queue','Queue'),sleep=card('sleep','Sleep timer'),ctl=card('ctl','Quick controls');
let until=0,timer;const left=el('p','');
for(const m of[15,30,60,0])chip(sleep.lastChild,m?m+' min':'Off',()=>{clearTimeout(timer);until=m?Date.now()+m*6e4:0;if(m)timer=setTimeout(()=>{until=0;setPlay(false);toast('Sleep timer ended')},m*6e4);toast(m?'Music stops in '+m+' minutes':'Sleep timer off')});
sleep.append(left);
const seek=s=>cur?P[cur.src].seek(s):toast('Play a song first');
const open=url=>cur?.src==='youtube'?window.open(url(cur),'_blank','noopener'):toast('Play a YouTube song first');
chip(ctl.lastChild,'−10 s',()=>seek(-10));chip(ctl.lastChild,'+10 s',()=>seek(10));
chip(ctl.lastChild,'Find lyrics',()=>open(c=>'https://www.google.com/search?q='+encodeURIComponent(c.title+' '+c.artist+' lyrics')));
chip(ctl.lastChild,'Open on YouTube',()=>open(c=>'https://youtu.be/'+c.id));
side.prepend(ctl,sleep);
const wide=matchMedia('(min-width:1200px)'),place=()=>(wide.matches?right:side).prepend(queue);wide.addEventListener('change',place);place();
const studioBtn=chip(document.body,'Studio',()=>studioBtn.textContent=document.body.classList.toggle('studio-on')?'Close studio':'Studio','studio-btn');
let qkey='';
function queueDraw(){const i=crate.indexOf(cur),next=crate.slice(i+1,i+6),key=next.map(t=>t.id).join();if(key===qkey&&queue.lastChild.hasChildNodes())return;qkey=key;
 const box=queue.lastChild;box.textContent=next.length?'':'Search or open a playlist to fill the queue.';next.forEach(t=>chip(box,t.title,()=>put(t)))}

/* song panel: filter and recent searches */
const list=$('list'),filter=el('input','s-filter');filter.placeholder='Filter these songs';filter.setAttribute('aria-label',filter.placeholder);
const recent=el('div','recent');list.before(recent,filter);
const apply=()=>list.querySelectorAll('.track').forEach(b=>b.hidden=!b.textContent.toLowerCase().includes(filter.value.toLowerCase()));
filter.oninput=apply;new MutationObserver(apply).observe(list,{childList:true});
function recentDraw(){recent.textContent='';(read('searches')||[]).forEach(s=>chip(recent,s,()=>{$('q').value=s;search()}))}
const before=search;
search=a=>{const s=$('q').value.trim();if(s&&!/youtu\.?be/.test(s)){store.set('searches',JSON.stringify([s,...(read('searches')||[]).filter(x=>x!==s)].slice(0,5)));recentDraw()}return before(a)};
recentDraw();

/* playlists page: stats, sort, surprise me */
const bar=el('div','pl-tools','<span></span><select aria-label="Sort playlists"><option value="">Newest order</option><option value="az">Name A to Z</option><option value="big">Most songs</option></select>');
document.querySelector('.pl-head').after(bar);
const sort=bar.lastChild,tracks=()=>[...$('pls').querySelectorAll('.track')],count=b=>parseInt(b.querySelector('small')?.textContent)||0;
function plDraw(){const t=tracks(),s=[...t];
 if(sort.value==='az')s.sort((a,b)=>a.textContent.localeCompare(b.textContent));if(sort.value==='big')s.sort((a,b)=>count(b)-count(a));
 s.forEach((b,i)=>b.style.order=i+1);bar.firstChild.textContent=`${t.length} playlists, ${t.reduce((n,b)=>n+count(b),0)} songs`}
sort.onchange=plDraw;new MutationObserver(plDraw).observe($('pls'),{childList:true});plDraw();
chip(bar,'Surprise me',()=>{const t=tracks();t.length?t[Math.floor(Math.random()*t.length)].click():toast('Add a playlist first')},'main');

setInterval(()=>{queueDraw();left.textContent=until?Math.ceil((until-Date.now())/6e4)+' min left':'';
 if(cur?.src==='youtube')store.set('last',JSON.stringify(['youtube',cur.id,cur.title,cur.artist]))},700);
})();
;
/* ===== more.js ===== */
/* More components: dashboard, player, lists, playlists and phone extras */
(()=>{
const el=(tag,cls,html='')=>{const e=document.createElement(tag);e.className=cls;e.innerHTML=html;return e};
const btn=(to,text,fn,cls='chip')=>{const b=el('button',cls);b.type='button';b.textContent=text;b.onclick=fn;to.append(b);return b};
const read=(k,d)=>{try{return JSON.parse(store.get(k))??d}catch{return d}};
const w=document.querySelector('.welcome'),enter=()=>{if(!w.hidden)w.querySelector('#w-skip').click()};
const load=(items,shuffle)=>{if(!items.length)return toast('Nothing to play yet');const a=[...items];if(shuffle)a.sort(()=>Math.random()-.5);
 enter();$('list').textContent='';crate=[];a.forEach(f=>addTrack(...f));showTab('list');put(crate[0])};
const asItem=t=>[t.src,t.id,t.title,t.artist];

/* dashboard: quick search, today's listening, recently played */
const grid=document.querySelector('.studio-grid');
const find=el('form','tile t-find','<h3>Quick search</h3><input placeholder="Song, artist or link, then Enter" aria-label="Quick search">');
find.onsubmit=e=>{e.preventDefault();const v=find.lastChild.value.trim();if(!v)return;enter();$('q').value=v;search(true)};
grid.prepend(find);

/* player: action row with save, share, queue, A to B loop, stop after song */
const row=el('div','actions');let a=null,b=null,stop=false;
btn(row,'♡ Save',()=>$('fav').click());
btn(row,'Share',()=>{if(cur?.src!=='youtube')return toast('Play a YouTube song first');const url='https://youtu.be/'+cur.id;
 navigator.share?navigator.share({title:cur.title,url}).catch(()=>{}):navigator.clipboard.writeText(url).then(()=>toast('Link copied'),()=>toast('Could not copy'))});

const loop=btn(row,'Loop A–B',()=>{if(!cur)return toast('Play a song first');const p=P[cur.src].pos()[0];
 if(a===null){a=p;loop.textContent='Set end B'}else if(b===null&&p>a+1){b=p;loop.textContent='Clear loop'}else{a=b=null;loop.textContent='Loop A–B'}});
const last=btn(row,'Stop after song',()=>{stop=!stop;last.classList.toggle('on',stop)});
const go=next;next=()=>{if(stop){stop=false;last.classList.remove('on');setPlay(false);return}go()};
const phone=matchMedia('(max-width:760px)'),place=()=>phone.matches?row.remove():document.querySelector('.studio.ctl').append(row);phone.addEventListener('change',place);place();

/* song list and saved tab */
const tools=el('div','list-tools');$('list').before(tools);
btn(tools,'Shuffle play',()=>load(crate.map(asItem),true));
btn(tools,'Save all',()=>{const add=crate.filter(t=>t.src==='youtube'&&!favs.some(f=>f[1]===t.id));favs.push(...add.map(asItem));store.set('fav',JSON.stringify(favs));drawFavs();toast(add.length+' songs saved')});
const saved=el('div','list-tools');$('favs').before(saved);saved.hidden=true;
btn(saved,'Play all saved',()=>load(favs));
btn(saved,'Copy links',()=>favs.length?navigator.clipboard.writeText(favs.map(f=>f[2]+' https://youtu.be/'+f[1]).join('\n')).then(()=>toast('Links copied'),()=>toast('Could not copy')):toast('No saved songs yet'));

/* playlists: pin favourites, list or grid view */
const pls=$('pls'),bar=document.querySelector('.pl-tools');
const view=btn(bar,'',()=>{const on=pls.classList.toggle('rows');store.set('rows',on?'1':'');view.textContent=on?'Grid view':'List view'});
if(store.get('rows'))pls.classList.add('rows');view.textContent=store.get('rows')?'Grid view':'List view';
function pins(){const set=read('pins',[]);pls.querySelectorAll('.track').forEach(t=>{const name=t.querySelector('small').previousSibling.textContent;
 let p=t.querySelector('.pin');if(!p){p=el('span','pin');p.tabIndex=0;p.setAttribute('role','button');p.setAttribute('aria-label','Pin '+name);t.append(p);
  p.onclick=e=>{e.stopPropagation();const s=read('pins',[]);store.set('pins',JSON.stringify(s.includes(name)?s.filter(x=>x!==name):[...s,name]));document.querySelector('.pl-tools select').dispatchEvent(new Event('change'))};
  p.onkeydown=e=>{if(e.key==='Enter'){e.preventDefault();p.click()}}}
 const on=set.includes(name);p.textContent=on?'★':'☆';if(on)t.style.order=0})}
new MutationObserver(pins).observe(pls,{childList:true});bar.querySelector('select').addEventListener('change',pins);pins();

/* offline notice and mini player progress */
const off=el('div','offline');off.textContent='You’re offline. YouTube songs won’t play.';document.body.append(off);
const net=()=>off.hidden=navigator.onLine;addEventListener('online',net);addEventListener('offline',net);net();
const mini=document.querySelector('.m-mini'),line=el('i','m-line');
document.body.append(line);

let prev;
setInterval(()=>{
 if(cur&&cur!==prev){prev=cur;a=b=null;loop.textContent='Loop A–B';}
 saved.hidden=$('favs').hidden;tools.hidden=$('list').hidden||!crate.length},1000);
setInterval(()=>{if(!cur)return;const[p,d]=P[cur.src].pos();if(b!==null&&p>=b)P[cur.src].to(a);line.style.width=(d?p/d*100:0)+'%'},250);
})();
;
/* ===== one bento grid for the welcome page ===== */
(()=>{const w=document.querySelector('.welcome'),q=x=>w.querySelector(x),box=c=>{const e=document.createElement('div');e.className=c;return e};
const grid=box('bb'),hero=box('tile b-hero');
for(const x of['.pill','.hero','h1','.lead','.cta','#w-msg'])q(x)&&hero.append(q(x));
hero.append(box('beam'));
const cards=[...w.querySelectorAll('.bento .card')];cards.forEach((c,i)=>c.classList.add('b-f'+i));
grid.append(hero,...[q('.t-find'),q('.flow'),...cards,q('.w-mq')].filter(Boolean));
q('.w-in').prepend(grid);q('.bento')?.remove();q('.studio-grid')?.remove()})();
/* ===== now playing, synced between devices signed in to the same account ===== */
(()=>{let dev=store.get('device');if(!dev){dev=Math.random().toString(36).slice(2);store.set('device',dev)}
const kind=matchMedia('(pointer:coarse)').matches?'phone':'computer';
const card=document.createElement('div');card.className='glass sync';card.hidden=true;card.setAttribute('role','status');
card.innerHTML='<span><small></small><b></b></span><button type="button" class="main">Listen here</button><button type="button" aria-label="Dismiss">×</button>';document.body.append(card);
const[info,listen,close]=card.children;let watching='',stopWatching,remote=null,hidden='',sent='',sentAt=0,mine=false;
listen.onclick=async()=>{const n=remote;if(!n)return;const w=document.querySelector('.welcome');if(!w.hidden)w.querySelector('#w-skip').click();
 let t=crate.find(x=>x.id===n.id);if(!t){addTrack('youtube',n.id,n.title,n.artist);t=crate[crate.length-1]}
 await put(t);const at=n.pos+(n.playing?(Date.now()-n.at)/1000:0);setTimeout(()=>cur===t&&P.youtube.to(at),1200)};
close.onclick=()=>{hidden=remote?.id||'';card.hidden=true};
function show(){const n=remote,age=n?Date.now()-n.at:0;
 if(!n||n.dev===dev||n.id===hidden||age>864e5||(playing&&cur?.id===n.id)){card.hidden=true;return}
 info.firstChild.textContent=(n.playing&&age<6e4?'Playing on your ':'Last played on your ')+n.kind;info.lastChild.textContent=n.title;card.hidden=false}
setInterval(()=>{const id=session?.user?uid:'';
 if(id!==watching){stopWatching?.();stopWatching=null;watching=id;remote=null;mine=false;sent='';
  if(id)stopWatching=profile().onSnapshot(s=>{remote=s.data()?.now||null;if(remote&&remote.dev!==dev&&remote.playing)mine=false;show()},()=>toast('Sync is blocked. Check your Firestore rules.'))}
 if(id&&cur?.src==='youtube'){const key=cur.id+playing,changed=key!==sent;
  if((changed&&(playing||mine))||(playing&&Date.now()-sentAt>2e4)){sent=key;sentAt=Date.now();mine=true;
   profile().set({now:{dev,kind,id:cur.id,title:cur.title,artist:cur.artist,playing,pos:P.youtube.pos()[0],at:sentAt}},{merge:true}).catch(()=>{})}}
 show()},1000);
})();
