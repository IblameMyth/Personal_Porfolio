/* retro model: a horn gramophone; the record is shared with the modern deck */
(()=>{
const T=THREE,G=new T.Group();G.visible=false;S.add(G);
const tex=(w,h,draw)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'));const t=new T.CanvasTexture(c);t.anisotropy=8;return t};
const grain=(g,w,h,base,across)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<700;i++){g.strokeStyle=i%3?'rgba(90,38,6,.22)':'rgba(255,205,130,.18)';g.lineWidth=.5+Math.random()*2.5;const p=Math.random()*(across?w:h),j=()=>Math.random()*14-7;g.beginPath();if(across){g.moveTo(p,0);g.bezierCurveTo(p+j(),h*.3,p+j(),h*.7,p+j(),h)}else{g.moveTo(0,p);g.bezierCurveTo(w*.3,p+j(),w*.7,p+j(),w,p+j())}g.stroke()}};
const std=o=>new T.MeshPhysicalMaterial(o);
const oak=std({color:0xc08a58,map:tex(512,512,g=>grain(g,512,512,'#b9701f')),roughness:.4,clearcoat:.7,clearcoatRoughness:.2,envMapIntensity:.6});
const nickel=std({color:0x9b948a,metalness:1,roughness:.3,envMapIntensity:1.2});
const felt=std({color:0x1f6b34,roughness:.95});
const add=(geo,m,x=0,y=0,z=0,p=G)=>{const o=new T.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
const box=(w,h,d,x,y,z,m=oak)=>add(new T.BoxGeometry(w,h,d),m,x,y,z);
/* cabinet: moulded top and foot, fluted corner posts */
box(6.4,.14,6.4,-1,-.07,0);box(6.15,.14,6.15,-1,-.2,0);box(5.7,1.9,5.7,-1,-1.2,0);
box(6.15,.16,6.15,-1,-2.22,0);box(6.55,.22,6.55,-1,-2.4,0);box(6.95,.2,6.95,-1,-2.6,0);
for(const x of[-3.85,1.85])for(const z of[-2.85,2.85]){box(.5,1.9,.5,x,-1.2,z);for(const d of[-.13,0,.13])for(const[dx,dz]of[[d,Math.sign(z)*.26],[Math.sign(x+1)*.26,d]])add(new T.CylinderGeometry(.045,.045,1.6,10),oak,x+dx,-1.2,z+dz)}
/* platter with green felt edge */
add(new T.CylinderGeometry(2.78,2.82,.2,96),nickel,-1,.1,0);add(new T.TorusGeometry(2.69,.09,12,128),felt,-1,.21,0).rotation.x=Math.PI/2;
add(new T.CylinderGeometry(.05,.05,.4,16),nickel,-1,.45,0);
/* winding crank */
const tube=(pts,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.2),64,r,20),m);
add(new T.CylinderGeometry(.24,.24,.12,32),nickel,-.2,-1,2.92).rotation.x=Math.PI/2;
tube([[-.2,-1,2.9],[-.2,-1,3.25],[.5,-1.9,3.3],[.55,-1.95,3.45]],.075,nickel);
add(new T.CylinderGeometry(.16,.12,.65,24),std({color:0x3b1606,roughness:.25,clearcoat:1}),.55,-1.95,3.75).rotation.x=Math.PI/2;
/* fluted wooden horn with a carved dark rim */
const mouth=new T.Vector3(-2.9,3.5,-2.3),dir=new T.Vector3(-.3,.72,.62).normalize(),L=4.2;
const pts=Array.from({length:49},(_,i)=>{const t=i/48;return new T.Vector2(.28+2.32*Math.pow(t,2.6),t*L)});
const hg=new T.LatheGeometry(pts,192),a=hg.attributes.position;
for(let i=0;i<a.count;i++){const x=a.getX(i),z=a.getZ(i),t=a.getY(i)/L,k=1+.07*Math.min(t,.9)*Math.abs(Math.sin(Math.atan2(z,x)*12));a.setX(i,x*k);a.setZ(i,z*k)}
hg.computeVertexNormals();
const horn=add(hg,std({color:0xc49070,side:T.DoubleSide,roughness:.36,clearcoat:.6,envMapIntensity:.55,map:tex(1024,512,g=>{grain(g,1024,512,'#a5501a',true);
 for(let i=0;i<24;i++){const x=i*1024/24,q=g.createLinearGradient(x,0,x+1024/24,0);q.addColorStop(0,'rgba(50,12,0,.6)');q.addColorStop(.5,'rgba(255,170,90,.28)');q.addColorStop(1,'rgba(50,12,0,.6)');g.fillStyle=q;g.fillRect(x,30,1024/24,300)}
 g.fillStyle='#3a1a10';g.fillRect(0,0,1024,62);g.strokeStyle='#a9795a';g.lineWidth=3;for(let x=0;x<1024;x+=8){g.beginPath();g.moveTo(x,2);g.lineTo(x+5,16);g.stroke()}
 for(let i=0;i<32;i++){g.beginPath();g.ellipse(i*32+16,38,7,15,0,0,7);g.fillStyle='#160805';g.fill();g.stroke()}})}));
horn.quaternion.setFromUnitVectors(new T.Vector3(0,1,0),dir);horn.position.copy(mouth).addScaledVector(dir,-L);
const lip=add(new T.TorusGeometry(2.66,.07,12,128),std({color:0x3a1a10,roughness:.35}),mouth.x,mouth.y,mouth.z);lip.quaternion.setFromUnitVectors(new T.Vector3(0,0,1),dir);
/* elbow, tone arm and sound box */
const n=horn.position;
tube([[2.45,0,-2.3],[2.5,1.6,-2.6],[2.2,n.y-.3,-3.6],[n.x+.5,n.y,n.z-.3],[n.x,n.y,n.z]],.27,nickel);
tube([[2.47,1,-2.45],[2,1.15,-1.6],[1.1,.85,-.3],[.7,.8,.2]],.14,nickel);
const sb=(r,h,m,z)=>add(new T.CylinderGeometry(r,r,h,48),m,.65,.8,z).rotation.x=Math.PI/2;
sb(.46,.22,nickel,.3);sb(.36,.02,std({color:0x20140c,metalness:.6,roughness:.3}),.42);sb(.1,.06,nickel,.44);
tube([[.65,.45,.3],[.65,.3,.4]],.03,nickel);
/* portable wind-up player in a black case */
const P=new T.Group();P.visible=false;S.add(P);
{
const leather=std({color:0x0c0c0e,roughness:.7,bumpScale:.012,bumpMap:tex(256,256,g=>{g.fillStyle='#777';g.fillRect(0,0,256,256);for(let i=0;i<5000;i++){g.fillStyle=i%2?'#aaa':'#444';g.fillRect(Math.random()*256,Math.random()*256,2,2)}})});
const chrome=std({color:0xd8dadd,metalness:1,roughness:.16,envMapIntensity:1.3});
const b=(w,h,d,x,y,z,m=leather,p=P)=>add(new T.BoxGeometry(w,h,d),m,x,y,z,p);
const cy=(r,h,m,x,y,z,p=P)=>add(new T.CylinderGeometry(r,r,h,40),m,x,y,z,p);
const rod=(pts,r,m)=>add(new T.TubeGeometry(new T.CatmullRomCurve3(pts.map(p=>new T.Vector3(...p)),false,'catmullrom',.25),64,r,20),m,0,0,0,P);
/* case, rim and wooden motor board */
b(7,1.3,7,-1,-.75,.2);
for(const z of[-3.2,3.6])b(7,.28,.2,-1,.04,z);
for(const x of[-4.4,2.4])b(.2,.28,6.6,x,.04,.2);
b(6.6,.1,6.6,-1,-.08,.2,oak);
cy(2.72,.24,chrome,-1,.08,0);cy(.05,.4,chrome,-1,.45,0);
for(const x of[-4.45,2.45])for(const z of[-3.25,3.65])b(.3,.34,.3,x,.05,z,chrome);
/* latches, handle and speed lever */
for(const x of[-3,1])b(.45,.4,.08,x,-.45,3.74,chrome);
rod([[-2,-.7,3.72],[-1.8,-.8,4.05],[-.2,-.8,4.05],[0,-.7,3.72]],.09,leather);
cy(.22,.1,chrome,1.7,0,2.8);b(.1,.06,.6,1.7,.08,2.55,chrome);
/* open lid on its hinge, with stay arm and a name plate */
const lid=new T.Group();lid.position.set(-1,.18,-3.35);lid.rotation.x=-.22;P.add(lid);
b(7,6.6,.3,0,3.3,-.25,leather,lid);
for(const x of[-3.4,3.4])b(.2,6.6,.55,x,3.3,.1,leather,lid);
for(const y of[.1,6.5])b(7,.2,.55,0,y,.1,leather,lid);
const plate=std({metalness:.6,roughness:.35,map:tex(512,256,g=>{g.fillStyle='#b9923f';g.fillRect(0,0,512,256);g.strokeStyle='#3a2a08';g.lineWidth=8;g.strokeRect(16,16,480,224);g.fillStyle='#2a1c04';g.font='italic 700 76px serif';g.textAlign='center';g.fillText('Vinylogue',256,135);g.font='30px serif';g.fillText('portable gramophone',256,190)})});
b(2.2,1.1,.04,0,4.3,-.08,plate,lid);
rod([[-4.2,.2,-1.6],[-4.3,1.6,-3],[-4.25,2.6,-3.8]],.05,chrome);
/* gooseneck tone arm and sound box */
cy(.55,.3,chrome,1.7,.2,-2.4);
rod([[1.7,.3,-2.4],[1.75,1.2,-2.4],[1.2,1.35,-2.1],[1.5,1.1,-1.1],[1.1,.9,-.3],[.75,.8,.15]],.19,chrome);
cy(.46,.24,chrome,.65,.8,.3).rotation.x=Math.PI/2;cy(.3,.02,leather,.65,.8,.43).rotation.x=Math.PI/2;cy(.09,.06,chrome,.65,.8,.45).rotation.x=Math.PI/2;
rod([[.65,.45,.3],[.65,.3,.4]],.03,chrome);
/* side crank */
cy(.22,.14,chrome,2.55,-.7,1.2).rotation.z=Math.PI/2;
rod([[2.55,-.7,1.2],[3.4,-.7,1.2],[3.75,-.75,1.4],[3.75,-1.15,2.7],[4.1,-1.2,2.9]],.08,chrome);
cy(.17,.6,leather,4.4,-1.2,2.9).rotation.z=Math.PI/2;
}
/* finer detail on all three models */
{
const brass=std({color:0xb58a43,metalness:1,roughness:.28,envMapIntensity:1.2}),dark=std({color:0x120d0a,roughness:.5});
const screw=(p,x,y,z,m=brass,face='y')=>{const o=new T.Group();o.position.set(x,y,z);if(face==='z')o.rotation.x=Math.PI/2;p.add(o);add(new T.CylinderGeometry(.075,.085,.035,24),m,0,0,0,o);add(new T.BoxGeometry(.11,.006,.02),dark,0,.02,0,o).rotation.y=Math.random()*3};
/* gramophone: red-brown horn interior with raised ribs, brass collars and screws */
const inner=horn.material.clone();inner.side=T.BackSide;inner.color.set(0xa04a30);inner.roughness=.28;inner.clearcoat=1;
horn.material.side=T.FrontSide;
const ih=add(horn.geometry,inner);ih.position.copy(horn.position);ih.quaternion.copy(horn.quaternion);
const prof=t=>.28+2.32*Math.pow(t,2.6);
for(let i=0;i<24;i++){const a=(i+.5)/24*Math.PI*2+Math.PI/24;
 const c=new T.CatmullRomCurve3(Array.from({length:12},(_,n)=>{const t=.08+n/11*.82,r=prof(t)*1.01;return new T.Vector3(Math.cos(a)*r,t*L,Math.sin(a)*r)}));
 add(new T.TubeGeometry(c,32,.022,6),oak,0,0,0,horn)}
for(const t of[.015,.07])add(new T.TorusGeometry(prof(t)+.03,.05,12,48),brass,0,t*L,0,horn).rotation.x=Math.PI/2;
for(const x of[-3.9,1.9])for(const z of[-2.9,2.9])screw(G,x,.02,z);
for(const x of[-3,1])for(const z of[2.87])screw(G,x,-.5,z,brass,'z');
add(new T.TorusGeometry(.27,.04,12,32),brass,-.2,-1,2.99);
/* portable: stitching, riveted corners, needle tin */
const thread=std({color:0x8d8676,roughness:.8});
for(let x=-4.2;x<=2.2;x+=.22)for(const y of[-.2,-1.3])add(new T.BoxGeometry(.11,.022,.012),thread,x,y,3.708,P);
for(const x of[-4.42,2.42])for(const z of[-3.22,3.62])for(const y of[-.3,-1.2])screw(P,x,y,z+(z>0?.1:-.1),brass,'z');
for(const x of[-3.95,1.95])for(const z of[-2.95,3.2])screw(P,x,.0,z);
add(new T.CylinderGeometry(.34,.34,.14,32),brass,-3.6,.05,2.85,P);add(new T.TorusGeometry(.25,.02,8,32),dark,-3.6,.13,2.85,P).rotation.x=Math.PI/2;
for(let i=0;i<14;i++)add(new T.TorusGeometry(.3+i*.011,.004,6,48),dark,.65,.8,.445,P).visible=i%3===0;
/* modern: walnut veneer plinth */
const walnut=tex(512,512,g=>grain(g,512,512,'#4a2a16'));walnut.wrapS=walnut.wrapT=T.RepeatWrapping;walnut.repeat.set(.16,.16);
S.children.forEach(o=>{if(o.isMesh&&o.geometry.type==='ExtrudeGeometry')o.material=std({map:walnut,color:0x7a5a4c,roughness:.3,clearcoat:1,clearcoatRoughness:.12,envMapIntensity:.7})});
}
/* grounding shadows, wood pores, aged metal and a scalloped horn edge */
{
const soft=new T.MeshBasicMaterial({transparent:true,depthWrite:false,map:tex(256,256,g=>{g.filter='blur(22px)';g.fillStyle='rgba(0,0,0,.8)';g.fillRect(48,48,160,160)})});
for(const[p,w,d,y]of[[G,10,10,-2.695],[P,10.4,10.4,-1.4]])add(new T.PlaneGeometry(w,d),soft,-1,y,.1,p).rotation.x=-Math.PI/2;
const speckle=(base,n,dot,size)=>{const t=tex(512,512,g=>{g.fillStyle=base;g.fillRect(0,0,512,512);g.fillStyle=dot;for(let i=0;i<n;i++)g.fillRect(Math.random()*512,Math.random()*512,size[0]*Math.random()+.5,size[1]*Math.random()+.5)});t.wrapS=t.wrapT=T.RepeatWrapping;return t};
const pores=speckle('#ccc',5000,'#333',[1.5,9]),age=speckle('#aaa',2600,'#fff',[5,5]);
const seen=new Set();
for(const root of[G,P,...S.children.filter(o=>o.geometry?.type==='ExtrudeGeometry')])root.traverse(o=>{const m=o.material;if(!m||seen.has(m)||m===soft)return;seen.add(m);
 if(m.metalness===1){m.roughnessMap=age;m.roughness=Math.min(1,m.roughness*1.5);m.needsUpdate=true}
 else if(m.map&&m.clearcoat){m.bumpMap=pores;m.bumpScale=.006;m.needsUpdate=true}});
const edge=new T.MeshPhysicalMaterial({color:0x2c150c,roughness:.3,clearcoat:1});
for(let i=0;i<48;i++){const a=i/48*Math.PI*2;add(new T.SphereGeometry(.14,16,12),edge,Math.cos(a)*2.64,L,Math.sin(a)*2.64,horn)}
}
/* switch between the models: scale, height and floor level for each */
const models={modern:[null,1,0,-1],retro:[G,.6,-.6,-2.71],case:[P,.57,-.95,-1.82]};
let hidden=[],cur='modern';
const ui=document.createElement('div');ui.className='model-pick';ui.setAttribute('role','group');ui.setAttribute('aria-label','Player model');
ui.innerHTML='<button data-m="retro">80s</button><button data-m="case">2000s</button><button data-m="modern">Modern</button>';document.body.append(ui);
const css=document.createElement('style');css.textContent='.model-pick{position:fixed;z-index:3;top:calc(var(--top,68px) + 10px);left:50%;transform:translateX(-50%);display:flex;gap:2px;padding:3px;border-radius:99px;background:#121016cc}.model-pick button{padding:5px 14px;border-radius:99px;font-size:12px}.model-pick [aria-pressed=true]{background:#ffffff2b}body[data-view]:not([data-view=player]) .model-pick{display:none}';document.head.append(css);
function use(m){if(!models[m])m='modern';if(m!==cur){
 const[group,scale,y,floor]=models[m],was=cur!=='modern',is=m!=='modern';
 if(is&&!was){hidden=S.children.filter(o=>o!==G&&o!==P&&o!==record&&!o.isLight&&o.visible&&!o.material?.isShadowMaterial&&(o.isMesh||o.isGroup||o.isLine));hidden.forEach(o=>o.visible=false)}
 if(!is)hidden.forEach(o=>o.visible=true);
 if(is!==was)keys.forEach(k=>k.position.x+=is?100:-100); /* hidden buttons must not catch taps */
 S.children.forEach(o=>{if(o.material?.isShadowMaterial)o.position.y=floor});
 G.visible=group===G;P.visible=group===P;lid.scale.setScalar(is?1e-6:1);S.scale.setScalar(scale);S.position.y=y;cur=m}
 ui.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.m===m));try{localStorage.setItem('model',m)}catch{}}
ui.onclick=e=>{const b=e.target.closest('button');if(b)use(b.dataset.m)};
let saved='modern';try{saved=localStorage.getItem('model')||saved}catch{}use(saved);
})();
