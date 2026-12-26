/* Realism pass for the turntable: lighting, materials and small hardware */
(()=>{
const TAU=Math.PI*2;
R.toneMapping=THREE.ACESFilmicToneMapping;R.toneMappingExposure=1.15;
/* photo-studio reflections: dim room with soft boxes and strip lights */
const env=new THREE.Scene();env.background=new THREE.Color(0x26242a);
for(const[x,y,z,w,h,c]of[[0,9,2,10,6,0xffffff],[-9,3,3,2,9,0xfff1dc],[9,3,-1,1.2,9,0xdcecff],[0,4,-9,12,1,0xffffff],[3,2,9,6,2,0x9a9a9a]]){
 const m=new THREE.Mesh(new THREE.PlaneGeometry(w,h),new THREE.MeshBasicMaterial({color:c,side:2}));m.position.set(x,y,z);m.lookAt(0,0,0);env.add(m)}
S.environment=new THREE.PMREMGenerator(R).fromScene(env,.02).texture;
S.traverse(o=>{if(o.isHemisphereLight)o.intensity=.45;if(o.isPointLight&&o.distance===20)o.intensity=.5});
sun.intensity=1.25;sun.color.set(0xfff0dc);sun.shadow.mapSize.set(2048,2048);sun.shadow.radius=4;sun.shadow.bias=-.0004;sun.shadow.normalBias=.02;
Object.assign(sun.shadow.camera,{left:-7,right:7,top:7,bottom:-7});sun.shadow.camera.updateProjectionMatrix();sun.shadow.map?.dispose();sun.shadow.map=null;

const make=(w,h,draw,rx=1,ry=rx)=>{const c=document.createElement('canvas');c.width=w;c.height=h;draw(c.getContext('2d'),w,h);const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;t.repeat.set(rx,ry);t.anisotropy=R.capabilities.getMaxAnisotropy();return t};
const streaks=(base,n,light,dark)=>(g,w,h)=>{g.fillStyle=base;g.fillRect(0,0,w,h);for(let i=0;i<n;i++){g.fillStyle=Math.random()<.5?light:dark;g.fillRect(Math.random()*w-100,Math.random()*h,60+Math.random()*240,1)}};
/* walnut grain */
const walnut=make(1024,256,(g,w,h)=>{g.fillStyle='#5a3420';g.fillRect(0,0,w,h);for(let i=0;i<170;i++){const y=Math.random()*h,a=2+Math.random()*6,p=Math.random()*6;g.strokeStyle=Math.random()<.6?`rgba(28,12,5,${.15+Math.random()*.4})`:`rgba(190,125,75,${.08+Math.random()*.2})`;g.lineWidth=.5+Math.random()*2.5;g.beginPath();for(let x=0;x<=w;x+=16)g.lineTo(x,y+Math.sin(x/130+p)*a);g.stroke()}},.22,1.6);
const brush=make(512,512,streaks('#909090',5000,'#ffffff30','#00000038'));
const plate=make(512,512,streaks('#2a2a2f',2200,'#ffffff08','#00000024'),.14);
/* two-tone plinth: brushed top plate, varnished walnut sides */
S.traverse(o=>{if(o.isMesh&&o.geometry===bodyGeo)o.material=[
 new THREE.MeshStandardMaterial({map:plate,roughness:.42,metalness:.7}),
 new THREE.MeshPhysicalMaterial({map:walnut,roughness:.42,metalness:0,clearcoat:.8,clearcoatRoughness:.15,envMapIntensity:.6})]});
/* brushed aluminium everywhere the shared metal is used */
Object.assign(metal,{roughnessMap:brush,roughness:.45,metalness:1,envMapIntensity:1.1});metal.color.set(0xd4d6da);metal.needsUpdate=true;
for(const k of keys){k.material.metalness=1;k.material.roughness=.3}
/* real vinyl: grooves reflect light anisotropically, so two soft fans of light stay put while the disc turns */
const N=2048,prof=document.createElement('canvas');prof.width=N;prof.height=1;
const pg=prof.getContext('2d'),IN=.95,OUT=2.58,px=r=>(r-IN)/(OUT-IN)*N;
/* red = groove cut depth, green = smooth band (lead-in, track gaps, dead wax) */
for(let x=0,v=150;x<N;x++){v=Math.max(70,Math.min(235,v+(Math.random()-.5)*46));pg.fillStyle=`rgb(${v|0},0,0)`;pg.fillRect(x,0,1,1)}
const smooth=(a,b)=>{pg.fillStyle='rgb(40,255,0)';pg.fillRect(px(a),0,px(b)-px(a),1)};
smooth(IN,1.17);smooth(2.5,OUT);for(const r of[1.5,1.83,2.15])smooth(r,r+.022);
const pt=new THREE.CanvasTexture(prof);pt.anisotropy=R.capabilities.getMaxAnisotropy();
face.material=new THREE.ShaderMaterial({uniforms:{prof:{value:pt},art:{value:null}},
vertexShader:`varying vec2 p;varying vec3 wp,ax,ay,an;
void main(){p=position.xy;ax=normalize(mat3(modelMatrix)*vec3(1.,0.,0.));ay=normalize(mat3(modelMatrix)*vec3(0.,1.,0.));an=normalize(mat3(modelMatrix)*vec3(0.,0.,1.));
vec4 w=modelMatrix*vec4(position,1.);wp=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
fragmentShader:`uniform sampler2D prof,art;varying vec2 p;varying vec3 wp,ax,ay,an;
float h(vec2 q){return fract(sin(dot(q,vec2(127.1,311.7)))*43758.5453);}
void main(){
 float r=length(p),a=atan(p.y,p.x),u=(r-.95)/1.63;
 vec4 g=texture2D(prof,vec2(u,.5));float flatBand=g.g;
 vec2 d=p/max(r,.001);
 vec3 T=normalize(ay*d.x-ax*d.y),B=normalize(ax*d.x+ay*d.y),V=normalize(cameraPosition-wp);
 /* loudness of the music shows as faint darker and lighter patches */
 float music=.82+.18*sin(r*23.+sin(a*3.+r*7.)*1.6)*sin(r*9.-a*2.);
 vec3 col=texture2D(art,p/5.16+.5).rgb*(.82+g.r*.3)+g.r*.012;
 vec3 L[2];L[0]=normalize(vec3(-.55,.62,-.56));L[1]=normalize(vec3(.75,.55,.36));
 vec3 C[2];C[0]=vec3(1.,.93,.84);C[1]=vec3(.72,.82,1.);
 float lit=0.;
 for(int i=0;i<2;i++){
  vec3 H=normalize(L[i]+V);
  float th=dot(T,H),s=sqrt(max(0.,1.-th*th));
  float sharp=pow(s,60.),soft=pow(s,9.);
  lit+=soft;
  float grain=.35+1.3*g.r*g.r;
  float tint=dot(B,H)*9.+r*5.;
  vec3 iris=1.+.16*cos(tint+vec3(0.,2.1,4.2));
  col+=C[i]*iris*(sharp*.34+soft*.07)*grain*music*(1.-flatBand);
  col+=C[i]*pow(max(dot(an,H),0.),140.)*(.05+.55*flatBand);
 }
 float f=pow(1.-max(dot(an,V),0.),4.);col+=vec3(.16,.15,.22)*f;
 col+=vec3(.09)*smoothstep(.025,0.,abs(r-2.555));
 /* run-out spiral in the dead wax and lead-in spiral at the rim */
 float turn=a/6.2832;
 float sp=smoothstep(.09,0.,abs(fract((r-.97)/.065-turn)-.5))*(step(.97,r)*step(r,1.16)+step(2.505,r)*step(r,2.555));
 col+=sp*(.025+.09*lit);
 /* hand-etched matrix number */
 vec2 e=vec2(a*75.,r*70.);
 float etch=step(.62,h(floor(e)))*step(1.035,r)*step(r,1.085)*step(.5,a)*step(a,1.35)*step(.3,fract(a*9.));
 col+=etch*(.015+.11*lit);
 /* dust specks ride with the record */
 vec2 c=p*34.,id=floor(c);
 float dust=step(.988,h(id))*smoothstep(.13,.03,length(fract(c)-.2-.6*vec2(h(id+3.),h(id+7.))));
 col+=dust*(.1+.3*lit);
 /* a few hairline scratches, seen mostly where the light falls */
 for(int k=0;k<6;k++){
  float f=float(k),t=h(vec2(f,1.))*6.2832;
  vec2 o=vec2(cos(t),sin(t))*(1.3+h(vec2(f,2.))),n=vec2(cos(t*2.7),sin(t*2.7)),q=p-o;
  float line=smoothstep(.005,0.,abs(dot(q,n)))*smoothstep(.45,.05,abs(dot(q,vec2(-n.y,n.x))));
  col+=line*(.008+.13*lit);
 }
 gl_FragColor=vec4(col,1.);
}`});
/* record styles: a new pressing for each song */
const paint=draw=>{const c=document.createElement('canvas');c.width=c.height=1024;draw(c.getContext('2d'));return c};
const fill=(g,c)=>{g.fillStyle=c;g.fillRect(0,0,1024,1024)};
const seeded=n=>()=>(n=(n*16807)%2147483647)/2147483647;
const blob=(g,x,y,r,c)=>{g.fillStyle=c;g.beginPath();g.arc(x,y,r,0,TAU);g.fill()};
const splat=(base,cols)=>g=>{const R2=seeded(77);fill(g,base);for(let i=0;i<900;i++){const a=R2()*TAU,d=180+R2()*330,x=512+Math.cos(a)*d,y=512+Math.sin(a)*d,c=cols[i%cols.length];blob(g,x,y,1+R2()**4*22,c);if(i%9===0){g.strokeStyle=c;g.lineWidth=2+R2()*4;g.beginPath();g.moveTo(x,y);g.lineTo(x+Math.cos(a)*60,y+Math.sin(a)*60);g.stroke()}}};
const marble=cols=>g=>{const R2=seeded(31);fill(g,cols[0]);g.filter='blur(9px)';for(let i=0;i<70;i++){g.strokeStyle=cols[1+i%(cols.length-1)];g.lineWidth=8+R2()*46;g.beginPath();g.moveTo(R2()*1024,R2()*1024);g.bezierCurveTo(R2()*1024,R2()*1024,R2()*1024,R2()*1024,R2()*1024,R2()*1024);g.stroke()}};
/* solid 3D body: bevelled edge, raised lip, label ridge and centre boss */
record.children[0].visible=record.children[2].visible=false;
const wax=new THREE.MeshPhysicalMaterial({color:0x060607,roughness:.16,metalness:.15,clearcoat:1,clearcoatRoughness:.08,envMapIntensity:.9});
const part=(geo,m,y=0)=>{const o=new THREE.Mesh(geo,m);o.position.y=y;o.castShadow=o.receiveShadow=true;record.add(o);return o};
part(new THREE.LatheGeometry([[0,-.04],[2.55,-.04],[2.598,-.025],[2.622,.004],[2.608,.036],[2.585,.052],[2.565,.05],[2.55,.034],[0,.034]].map(p=>new THREE.Vector2(...p)),160),wax);
for(const[r,t,y]of[[.925,.016,.046],[1.0,.007,.038],[2.5,.006,.035]])part(new THREE.TorusGeometry(r,t,12,160),wax,y).rotation.x=Math.PI/2;
part(new THREE.TorusGeometry(.13,.014,10,48),wax,.058).rotation.x=Math.PI/2;
/* a real pressing is never perfectly flat */
(function warp(t){record.rotation.x=Math.sin(record.rotation.y)*.0035;record.rotation.z=Math.cos(record.rotation.y)*.0035;requestAnimationFrame(warp)})();
/* 40 pressings: 8 patterns x 5 colourways, painted only when first needed */
const conic=(g,stops)=>{const c=g.createConicGradient(0,512,512);stops.forEach(([p,v])=>c.addColorStop(p,v));fill(g,c)};
const patterns={
 solid:([a])=>g=>fill(g,a),
 splatter:([a,b,c])=>splat(a,[b,c]),
 marble:m=>marble(m),
 split:([a,b])=>g=>{fill(g,a);g.fillStyle=b;g.fillRect(512,0,512,1024)},
 swirl:([a,b,c])=>g=>{for(let r=520,i=0;r>0;r-=4,i++){const k=i*.045;[a,b,c].forEach((v,n)=>{g.strokeStyle=v;g.lineWidth=6;g.beginPath();g.arc(512,512,r,k+n*TAU/3,k+(n+1)*TAU/3+.02);g.stroke()})}},
 quarters:([a,b,c])=>g=>conic(g,[a,b,c,a,b,c].flatMap((v,i)=>[[i/6,v],[(i+1)/6,v]])),
 rings:([a,b,c])=>g=>{for(let r=520,i=0;r>0;r-=34,i++)blob(g,512,512,r,[a,b,a,c][i%4])},
 burst:([a,b,c])=>g=>{fill(g,a);const R2=seeded(53);for(let i=0;i<48;i++){const t=i/48*TAU,w=.02+R2()*.09;g.fillStyle=i%2?b:c;g.beginPath();g.moveTo(512,512);g.arc(512,512,520,t,t+w);g.fill()}}
};
const ways=[
 ['#060607','#d9a441','#f4f1e8'],
 ['#8e0f1c','#ff8a3d','#1a0508'],
 ['#1554b8','#7fd4ff','#0a1440'],
 ['#14784f','#d7f25a','#06251a'],
 ['#6b2bbf','#ff4fa3','#2de2e6']
];
const recipes=ways.flatMap(w=>Object.keys(patterns).map(k=>patterns[k](w)));
/* 60 more pressings: 12 trendy patterns x 5 palettes */
(()=>{
const poly=(g,pts,c)=>{g.fillStyle=c;g.beginPath();pts.forEach(([x,y],i)=>i?g.lineTo(x,y):g.moveTo(x,y));g.fill()};
const scatter=(g,seed,n,f)=>{const r=seeded(seed);for(let i=0;i<n;i++){const t=r()*TAU,d=200+r()*310;f(512+Math.cos(t)*d,512+Math.sin(t)*d,r,i)}};
const glow=(g,x,y,r,c)=>{const q=g.createRadialGradient(x,y,0,x,y,r);q.addColorStop(0,c);q.addColorStop(1,c+'00');blob(g,x,y,r,q)};
/* n points round the centre at radius rad(angle) */
const loop=(g,n,rad,c)=>poly(g,Array.from({length:n},(_,i)=>{const t=i/n*TAU,d=rad(t);return[512+Math.cos(t)*d,512+Math.sin(t)*d]}),c);
const trendy=[
 /* holographic foil */
 p=>g=>{conic(g,[...p,...p,p[0]].map((c,i,a)=>[i/(a.length-1),c]));g.globalAlpha=.25;for(let r=200;r<520;r+=46){g.strokeStyle='#fff';g.lineWidth=12;g.beginPath();g.arc(512,512,r,r/90,r/90+2.2);g.stroke()}g.globalAlpha=1},
 /* aurora */
 ([a,...c])=>g=>{fill(g,a);scatter(g,11,18,(x,y,r,i)=>glow(g,x,y,150+r()*190,c[i%3]))},
 /* warped checkerboard */
 ([a,b])=>g=>{fill(g,a);for(let k=0;k<9;k++)for(let i=k%2;i<24;i+=2){const at=(n,d)=>{const t=n/24*TAU+d/150;return[512+Math.cos(t)*d,512+Math.sin(t)*d]},d=170+k*40;poly(g,[at(i,d),at(i+1,d),at(i+1,d+40),at(i,d+40)],b)}},
 /* groovy 70s waves */
 p=>g=>{fill(g,p[0]);for(let k=10;k>0;k--)loop(g,240,t=>170+k*34+22*Math.sin(t*7+k*.35),p[k%4])},
 /* daisies */
 ([a,b,c])=>g=>{fill(g,a);scatter(g,23,55,(x,y,r)=>{const s=18+r()*30;for(let i=0;i<7;i++){const t=i/7*TAU;blob(g,x+Math.cos(t)*s,y+Math.sin(t)*s,s*.55,b)}blob(g,x,y,s*.6,c)})},
 /* terrazzo */
 ([a,...c])=>g=>{fill(g,a);scatter(g,41,420,(x,y,r,i)=>{const s=8+r()*28,o=r()*TAU;poly(g,[0,1,2,3].map(n=>{const t=o+n*TAU/4,d=s*(.4+r());return[x+Math.cos(t)*d,y+Math.sin(t)*d]}),c[i%3])})},
 /* leopard */
 ([a,b,c])=>g=>{fill(g,a);scatter(g,61,190,(x,y,r)=>{const s=14+r()*20,o=r()*TAU;blob(g,x,y,s*.75,b);g.strokeStyle=c;g.lineWidth=s*.45;for(let i=0;i<3;i++){g.beginPath();g.arc(x,y,s,o+i*2.1,o+i*2.1+1.3);g.stroke()}})},
 /* synthwave sunset */
 ([a,b,c,d])=>g=>{fill(g,a);const q=g.createLinearGradient(0,0,0,560);q.addColorStop(0,c);q.addColorStop(1,b);blob(g,512,430,410,q);g.fillStyle=a;for(let i=0;i<7;i++)g.fillRect(0,340+i*36,1024,4+i*3);g.fillRect(0,600,1024,424);g.strokeStyle=d;g.lineWidth=5;g.beginPath();for(let i=-12;i<=12;i++){g.moveTo(512+i*20,600);g.lineTo(512+i*130,1024)}for(let y=600,s=16;y<1024;y+=s,s*=1.3){g.moveTo(0,y);g.lineTo(1024,y)}g.stroke()},
 /* galaxy */
 ([a,b,c])=>g=>{fill(g,'#070514');for(let i=0;i<150;i++){const k=i/150,t=k*9+(i%2)*Math.PI;glow(g,512+Math.cos(t)*(150+k*360),512+Math.sin(t)*(150+k*360),70,i%3?b:c)}scatter(g,71,700,(x,y,r)=>blob(g,x,y,r()**3*4+.6,'#fff'))},
 /* tie-dye */
 p=>g=>{fill(g,p[0]);g.filter='blur(7px)';for(let k=12;k>0;k--)loop(g,200,t=>140+k*33+38*Math.sin(t*6+k)+14*Math.sin(t*17),p[k%4]);g.filter='none'},
 /* liquid chrome */
 ([,a,b])=>g=>marble(['#c9ced8','#ffffff','#20242e',a,'#8a93a6',b,'#eef1f7'])(g),
 /* hearts */
 ([a,b,c])=>g=>{fill(g,a);scatter(g,83,80,(x,y,r,i)=>{const s=16+r()*24;g.fillStyle=i%3?b:c;g.beginPath();g.moveTo(x,y+s);g.bezierCurveTo(x-s*2,y-s*.3,x-s*.7,y-s*1.5,x,y-s*.4);g.bezierCurveTo(x+s*.7,y-s*1.5,x+s*2,y-s*.3,x,y+s);g.fill()})}
];
const trends=[
 ['#ffb3d9','#a8e6ff','#c9b6ff','#fff3a8'], /* Y2K pastel */
 ['#2b0a3d','#ff5e62','#ffb347','#ff2d95'], /* sunset */
 ['#e9e4c9','#7a9b57','#3f5b32','#d98c5f'], /* matcha */
 ['#0b0f2e','#00f0ff','#ff00c8','#b6ff00'], /* neon */
 ['#f6e7a1','#c8102e','#5a0a18','#ff9bb0']  /* butter and cherry */
];
recipes.push(...trends.flatMap(p=>trendy.map(make=>make(p))));
})();
let tex=null,cur=-1,next=1;
const wear=i=>{if(i===cur)return;cur=i;tex?.dispose();const art=paint(recipes[i]),[r,g,b]=art.getContext('2d').getImageData(1010,512,1,1).data;wax.color.setRGB(r/255,g/255,b/255);wax.emissive.copy(wax.color).multiplyScalar(.14);tex=new THREE.CanvasTexture(art);tex.anisotropy=R.capabilities.getMaxAnisotropy();face.material.uniforms.art.value=tex};
wear(0);
/* a new pressing every time a record is put on, even if the song is one you have heard */
addEventListener('newrecord',()=>wear(next++*11%recipes.length));
labelMat.color.set(0xc8c8c8);labelMat.roughness=.9;
/* printed paper label: grain, pressing ring, soft worn edge and spindle hole */
const paper=()=>{const c=labelMat.map?.image;if(!c?.getContext)return;const g=c.getContext('2d'),w=c.width,m=w/2;
 g.save();for(let i=0;i<5000;i++){g.fillStyle=i%2?'rgba(255,255,255,.09)':'rgba(0,0,0,.09)';g.fillRect(Math.random()*w,Math.random()*w,1.5,1.5)}
 const ring=(r,col,line)=>{g.strokeStyle=col;g.lineWidth=w*line;g.beginPath();g.arc(m,m,w*r,0,TAU);g.stroke()};
 ring(.34,'rgba(0,0,0,.22)',.008);ring(.332,'rgba(255,255,255,.2)',.004);ring(.49,'rgba(0,0,0,.25)',.018);
 ring(.034,'rgba(255,255,255,.35)',.008);g.fillStyle='#08080a';g.beginPath();g.arc(m,m,w*.028,0,TAU);g.fill();g.restore();labelMat.map.needsUpdate=true};
paper();addEventListener('newrecord',paper);

const put3=(geo,m,x,y,z,p=S)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;p.add(o);return o};
/* strobe dots on the platter rim */
const dotGeo=new THREE.BoxGeometry(.028,.028,.012),dotMat=new THREE.MeshStandardMaterial({color:0x111111,roughness:.6});
for(let i=0;i<160;i++){const a=i/160*Math.PI*2;put3(dotGeo,dotMat,-1+Math.cos(a)*2.79,.13,Math.sin(a)*2.79).rotation.y=Math.PI/2-a}
/* knurled counterweight */
for(let i=0;i<48;i++){const a=i/48*Math.PI*2,r=put3(new THREE.BoxGeometry(.016,.016,.34),metal,Math.cos(a)*.302,Math.sin(a)*.302,-.66,arm);r.rotation.z=a}
/* slotted screws in the four corners */
for(const x of[-3.9,3.9])for(const z of[-2.8,2.8]){put3(new THREE.CylinderGeometry(.09,.1,.035,32),metal,x,.02,z);put3(new THREE.BoxGeometry(.13,.006,.022),dotMat,x,.041,z).rotation.y=Math.random()*3}
})();

/* finish pass: polished hardware, satin trim, soft contact shadows, feet and arm rest */
(()=>{
const TAU=Math.PI*2;
Object.assign(metal,{roughness:.26,envMapIntensity:1.45});metal.color.set(0xe6e7ea);
const trim=new THREE.MeshStandardMaterial({color:0x9a958c,metalness:1,roughness:.24,envMapIntensity:1.3});
S.traverse(o=>{if(o.isMesh&&o.material.isMeshBasicMaterial&&o.material.color?.getHex()===0xb9a6ff)o.material=trim});
sun.intensity=1.5;R.toneMappingExposure=1.05;
const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),gr=g.createRadialGradient(128,128,60,128,128,128);
gr.addColorStop(0,'rgba(0,0,0,.75)');gr.addColorStop(.6,'rgba(0,0,0,.35)');gr.addColorStop(1,'rgba(0,0,0,0)');g.fillStyle=gr;g.fillRect(0,0,256,256);
const soft=new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),transparent:true,depthWrite:false});
const shade=(x,z,w,d,y=.006)=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(w,d),soft);m.rotation.x=-Math.PI/2;m.position.set(x,y,z);S.add(m)};
shade(-1,.08,6.5,6.3);shade(2.95,-1.62,2.1,2.1);
S.updateMatrixWorld(true);
for(const k of keys){const p=k.getWorldPosition(new THREE.Vector3()),s=new THREE.Box3().setFromObject(k).getSize(new THREE.Vector3());shade(p.x+.04,p.z+.06,s.x*1.8,s.z*1.8)}
const rubber=new THREE.MeshStandardMaterial({color:0x0b0b0c,roughness:.85});
const put=(geo,m,x,y,z)=>{const o=new THREE.Mesh(geo,m);o.position.set(x,y,z);o.castShadow=o.receiveShadow=true;S.add(o);return o};
for(const x of[-3.6,3.6])for(const z of[-2.5,2.5]){put(new THREE.CylinderGeometry(.36,.32,.26,48),metal,x,-.76,z);put(new THREE.CylinderGeometry(.3,.3,.08,48),rubber,x,-.93,z)}
/* cueing arm rest beside the platter */
put(new THREE.CylinderGeometry(.06,.09,.5,32),metal,2.68,.25,.55);put(new THREE.BoxGeometry(.24,.06,.12),rubber,2.68,.52,.55);
})();
/* dashboard banner shows the real deck: a live copy of the player's render */
addEventListener('load',()=>{
const w=document.querySelector('.welcome'),hero=w?.querySelector('.b-hero>.hero');if(!hero)return;
const c=document.createElement('canvas');c.className='livedeck';c.width=960;c.height=720;c.setAttribute('role','img');c.setAttribute('aria-label','Vinylogue turntable');hero.replaceChildren(c);
const g=c.getContext('2d'),v=new THREE.Vector3(),calm=matchMedia('(prefers-reduced-motion:reduce)').matches;
(function copy(){requestAnimationFrame(copy);if(w.hidden)return;
 if(!calm)record.rotation.y-=.012;
 R.render(S,C);
 let x0=1,x1=-1,y0=1,y1=-1;for(const x of[-4.4,4.4])for(const y of S.scale.x<1?[-2.4,4]:[-1,1.45])for(const z of[-3.2,3.2]){v.set(x,y,z).project(C);x0=Math.min(x0,v.x);x1=Math.max(x1,v.x);y0=Math.min(y0,v.y);y1=Math.max(y1,v.y)}
 const W=R.domElement.width,H=R.domElement.height,sx=(x0+1)/2*W,sy=(1-y1)/2*H,sw=(x1-x0)/2*W,sh=(y1-y0)/2*H,k=Math.min(c.width/sw,c.height/sh);
 g.clearRect(0,0,c.width,c.height);g.drawImage(R.domElement,sx,sy,sw,sh,(c.width-sw*k)/2,(c.height-sh*k)/2,sw*k,sh*k)})();
});
