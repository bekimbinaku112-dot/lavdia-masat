// Studio 3D e masave — Lavdia Couture v2
import * as T from './three-lite.js';
const D=Math.PI/180, reduce=matchMedia('(prefers-reduced-motion:reduce)').matches;
const base=new URL('.',import.meta.url);

/* Konfigurimi: [kendi i kameres, lartesia, distanca] ; ring = metri mbyllet rreth trupit; shift: gabimi i lartesise */
const CFG={
 height:{yaw:14,y:85,d:425}, bust:{ring:1,y:119,d:115,yaw:0,shift:'high'}, under:{ring:1,y:113,d:115,yaw:0,shift:'high'}, waist:{ring:1,y:106,d:115,yaw:0,shift:'low'}, hips:{ring:1,y:85,d:125,yaw:0,shift:'high'},
 shoulder:{yaw:180,y:130,d:112}, sleeve:{yaw:66,y:107,d:172,cx:10}, arm:{ring:1,yaw:40,y:117,d:85,cx:19,shift:'low',half:1}, front:{yaw:24,y:121,d:110}, back:{yaw:180,y:122,d:110},
 bustH:{yaw:24,y:127,d:88}, bustD:{yaw:0,y:119,d:82}, waistHip:{yaw:50,y:95,d:105}, total:{yaw:26,y:78,d:400}};
const PRE={f:0,l:90,b:180,r:270,q:45};

/* ---------- Zeri: MP3 lokale nese ka, perndryshe zeri i pajisjes, vetem ne gjuhen e sakte ---------- */
class Voice{
 constructor(){this.on=false;this.vol=1;this.rate=.92;this.man={};this.tok=0;try{const p=JSON.parse(localStorage.getItem('lc-voice'));if(p){this.on=!!p.on;this.vol=p.vol??1}}catch{}
  fetch(new URL('audio-manifest.json',base)).then(r=>r.json()).then(j=>this.man=j).catch(()=>{}).then(()=>window.LC3D?.id&&window.LC3D.draw());this.ss=window.speechSynthesis;this.ss?.getVoices();this.ss?.addEventListener?.('voiceschanged',()=>window.LC3D?.id&&window.LC3D.draw());this.el=new Audio();this.el.preload='auto'}
 keep(){try{localStorage.setItem('lc-voice',JSON.stringify({on:this.on,vol:this.vol}))}catch{}}
 pick(l){const v=(this.ss?.getVoices()||[]).filter(x=>x.lang.toLowerCase().replace('_','-').split('-')[0]==l);const fem=/female|woman|anna|petra|helena|katja|hedda|vicki|amelie|audrey|marie|denise|hortense|julie|alice|elsa|isabella|federica|samantha|karen|moira|serena|zira|aria|jenny|sonia|libby|anila|google/i,male=/\bmale\b|daniel|david|mark|george|stefan|thomas|paul|luca|cosimo|diego|ilir/i;
  return v.find(x=>fem.test(x.name)&&/natural|enhanced|premium|online/i.test(x.name))||v.find(x=>fem.test(x.name))||v.find(x=>!male.test(x.name))||v[0]}
 has(l,id){return !!(this.man[l]?.[id]||this.pick(l))}
 /* iPhone: tingulli lejohet vetem pasi luhet nje here brenda nje prekjeje */
 unlock(){if(this.un)return;this.un=1;this.el.src='data:audio/wav;base64,UklGRiwAAABXQVZFZm10IBAAAAABAAEAQB8AAIA+AAACABAAZGF0YQgAAAAAAAAAAAAAAA==';this.el.play().catch(()=>{})}
 /* nje pakete per gjuhe, shkarkohet vetem kur zeri eshte ndezur */
 pack(l){this.pk??={};return this.pk[l]??=fetch(new URL(`zeri-${l}.bin`,base)).then(r=>{if(!r.ok)throw Error('audio');return r.blob()}).catch(e=>{delete this.pk[l];throw e})}
 stop(){this.held=false;this.tok++;this.ss?.cancel();if(this.a){this.a.onended=this.a.onerror=null;this.a.pause();this.a=null}}
 pause(){this.held=true;this.a?this.a.pause():this.ss?.pause()} resume(){this.held=false;this.a?this.a.play().catch(()=>{}):this.ss?.resume()}
 say(l,id,text){this.stop();if(!this.on||!text)return Promise.resolve();const me=this.tok;
  return new Promise(ok=>{const end=()=>ok();const lim=setTimeout(end,9000+text.length*110/this.rate);const fin=()=>{clearTimeout(lim);end()};
   const p=this.man[l]?.[id];if(p){this.pack(l).then(b=>{if(me!=this.tok)return fin();const a=this.a=this.el;if(this.url)URL.revokeObjectURL(this.url);a.src=this.url=URL.createObjectURL(b.slice(p[0],p[0]+p[1],'audio/mpeg'));a.dataset.f=l+'/'+id;a.volume=this.vol;a.onended=a.onerror=fin;if(this.held)return;return a.play()}).catch(e=>{if(e.name!='AbortError')fin()});return}
   const v=this.pick(l);if(!v)return fin();const u=new SpeechSynthesisUtterance(text);u.voice=v;u.lang=v.lang;u.rate=this.rate;u.pitch=1.04;u.volume=this.vol;u.onend=u.onerror=fin;if(me==this.tok)this.ss.speak(u)})}
}

/* ---------- Metri: shirit 3D nga dy skaje te llogaritura mbi trup ---------- */
class Tape{
 constructor(){this.g=new T.BufferGeometry();const c=document.createElement('canvas');c.width=512;c.height=64;const x=c.getContext('2d');
  const gr=x.createLinearGradient(0,0,0,64);gr.addColorStop(0,'#d9b25f');gr.addColorStop(.5,'#f0d08a');gr.addColorStop(1,'#cfa550');x.fillStyle=gr;x.fillRect(0,0,512,64);x.fillStyle='#15110a';
  for(let i=0;i<20;i++){const cm=i%2==0,p=i*25.6;x.fillRect(p,0,cm?(i%10==0?5:3.4):2,cm?(i%10==0?34:24):13);x.fillRect(p,64-(cm?12:7),cm?3:2,12)}
  this.tx=new T.CanvasTexture(c);this.tx.wrapS=T.RepeatWrapping;this.tx.colorSpace=T.SRGBColorSpace;this.tx.anisotropy=8;
  this.m=new T.MeshStandardMaterial({map:this.tx,roughness:.42,metalness:.12,side:T.DoubleSide});this.mesh=new T.Mesh(this.g,this.m);this.mesh.castShadow=true;this.mesh.frustumCulled=false;this.k=1}
 set(p){this.a=p.a;this.b=p.b;this.n=p.a.length/3;this.fill()}
 mix(p,q,k){const f=(u,v)=>u.map((x,i)=>x+(v[i]-x)*k);this.a=f(p.a,q.a);this.b=f(p.b,q.b);this.n=p.a.length/3;this.fill()}
 fill(){const n=this.n,P=new Float32Array(n*6),U=new Float32Array(n*4),I=[];let s=0;this.len=[0];
  for(let i=0;i<n;i++){for(let k=0;k<3;k++){P[i*6+k]=this.a[i*3+k]*.01;P[i*6+3+k]=this.b[i*3+k]*.01}
   if(i){s+=Math.hypot(...[0,1,2].map(k=>(this.a[i*3+k]+this.b[i*3+k]-this.a[i*3-3+k]-this.b[i*3-3+k])/2));this.len.push(s);const j=i*2;I.push(j-2,j-1,j,j-1,j+1,j)}
   U[i*4]=U[i*4+2]=s/10;U[i*4+1]=1;U[i*4+3]=0}
  this.g.setAttribute('position',new T.BufferAttribute(P,3));this.g.setAttribute('uv',new T.BufferAttribute(U,2));this.g.setIndex(I);this.g.computeVertexNormals();this.show(this.k)}
 show(k){this.k=k;this.g.setDrawRange(0,Math.round(k*(this.n-1))*6);this.mesh.visible=k>0}
 at(k,o=new T.Vector3()){const i=Math.min(this.n-1,Math.round(k*(this.n-1)));return o.set(...[0,1,2].map(j=>(this.a[i*3+j]+this.b[i*3+j])*.005))}
}

class Studio{
 constructor(){this.v=new Voice();this.lang='sq';this.id=null;this.stage=0;this.playing=false;this.speed=1;this.mode='ok';this.wait=30;this.hands=false;this.t=0;this.run=0;this.dirty=2;this.ui()}
 tx(){return ST[this.lang]}
 ui(){const e=this.el=document.createElement('div');e.className='s3';e.innerHTML=`<div class="s3v" tabindex="0"><p class="s3l"><span></span><i></i></p><p class="s3t" aria-live="polite"></p><div class="s3c" role="status" hidden></div><button type="button" class="s3h" data-s="voice"></button></div><div class="s3p"></div><div class="s3b"></div><div class="s3k"></div>`;this.ex=document.createElement("div");this.ex.className="s3m";
  this.box=e.querySelector('.s3v');this.box.addEventListener('keydown',x=>{const k={ArrowLeft:[-15,0],ArrowRight:[15,0],ArrowUp:[0,-6],ArrowDown:[0,6]}[x.key];if(k){x.preventDefault();this.user();this.goal={...this.now(),yaw:this.now().yaw+k[0],pol:this.now().pol+k[1]};this.wake()}if(x.key=='+'||x.key=='-'){this.user();const n=this.now();this.goal={...n,d:n.d*(x.key=='+'?.85:1.18)};this.wake()}});
  for(const e of[this.el,this.ex])e.addEventListener('click',x=>{const b=x.target.closest('button');if(b){x.preventDefault();this.v.unlock();this.cmd(b.dataset.s,b)}});
  this.ex.addEventListener('change',x=>{const t=x.target;if(t.dataset.s=='wait')this.wait=+t.value;if(t.dataset.s=='vol'){this.v.vol=this.v.el.volume=+t.value;this.v.keep()}if(t.dataset.s=='rate')this.v.rate=+t.value;if(t.dataset.s=='level'){this.level=t.checked;this.guide();this.wake()}if(t.dataset.s=='hands'){this.v.unlock();this.hands=t.checked;if(this.hands){this.el.scrollIntoView({block:'start',behavior:reduce?'auto':'smooth'});this.v.on=true;this.v.keep();this.play(0)}this.draw()}x.stopPropagation()});
  document.addEventListener('visibilitychange',()=>{if(document.hidden)this.pause()})}
 async init(){if(this.ready)return this.ready;return this.ready=(async()=>{
  const c=document.createElement('canvas');const gl=c.getContext('webgl2',{antialias:true,alpha:false,powerPreference:'high-performance'});if(!gl)throw Error('webgl');
  const R=this.R=new T.WebGLRenderer({canvas:c,context:gl,antialias:true});R.setPixelRatio(Math.min(devicePixelRatio||1,2));R.outputColorSpace=T.SRGBColorSpace;R.toneMapping=T.NoToneMapping;R.shadowMap.enabled=true;R.shadowMap.type=T.PCFShadowMap;
  c.addEventListener('webglcontextlost',x=>{x.preventDefault();this.fail()});
  const S=this.S=new T.Scene();S.background=new T.Color('#efe8dc');S.fog=new T.Fog('#efe8dc',7,12);
  S.add(new T.HemisphereLight('#fffaf2','#e2cfb8',2.25));const k=new T.DirectionalLight('#fff3e2',1.15);k.position.set(1.2,2.8,2.6);k.target.position.set(0,1,0);k.castShadow=true;k.shadow.mapSize.set(1024,1024);Object.assign(k.shadow.camera,{left:-.7,right:.7,top:1,bottom:-1.1,near:.5,far:6});k.shadow.bias=-.0006;k.shadow.normalBias=.004;k.shadow.radius=4;const rim=new T.DirectionalLight('#ffffff',.55);rim.position.set(-2,2.2,-2.6);S.add(k,k.target,rim);this.key=k;
  this.cam=new T.PerspectiveCamera(26,1,.1,20);S.add(this.cam);
  const fl=new T.Mesh(new T.CircleGeometry(6,48).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#e9e0d1'}));fl.position.y=-.002;S.add(fl);
  const q=document.createElement('canvas');q.width=q.height=128;const g=q.getContext('2d'),r=g.createRadialGradient(64,64,4,64,64,62);r.addColorStop(0,'rgba(60,40,20,.5)');r.addColorStop(.5,'rgba(60,40,20,.18)');r.addColorStop(1,'rgba(60,40,20,0)');g.fillStyle=r;g.fillRect(0,0,128,128);const sh=new T.Mesh(new T.PlaneGeometry(.85,.6).rotateX(-Math.PI/2),new T.MeshBasicMaterial({map:new T.CanvasTexture(q),transparent:true,depthWrite:false}));sh.position.set(0,.001,.03);S.add(sh);
  const [P,glb]=await Promise.all([fetch(new URL('paths.json',base)).then(r=>{if(!r.ok)throw Error('paths');return r.json()}),new T.GLTFLoader().loadAsync(new URL('lc-model.glb',base).href,e=>{const p=e.total?e.loaded/e.total:e.loaded/2.2e6;this.prog(Math.min(1,p))})]);
  this.P=P;this.B=glb.scene;this.B.traverse(o=>{if(o.isMesh){o.receiveShadow=o.name!='eyes';o.material.side=o.material.name=='body'?T.DoubleSide:T.FrontSide;if(o.material.map)o.material.map.anisotropy=R.capabilities.getMaxAnisotropy();if(o.material.name=='body'){this.body=o;this.glow(o.material)}}});S.add(this.B);
  this.tape=new Tape();S.add(this.tape.mesh);
  const dot=(c,s)=>{const m=new T.Mesh(new T.SphereGeometry(s*.8,20,14),new T.MeshBasicMaterial({color:c}));m.visible=false;S.add(m);return m};this.p0=dot('#fffdf6',.0085);this.p1=dot('#15110a',.0075);this.tip=dot('#fffdf6',.006);
  this.pulse=new T.Mesh(new T.RingGeometry(.013,.0175,36),new T.MeshBasicMaterial({color:'#c9a66b',transparent:true,side:T.DoubleSide,depthTest:false}));this.pulse.visible=false;S.add(this.pulse);
  this.lv=new T.Mesh(new T.RingGeometry(.235,.238,96).rotateX(-Math.PI/2),new T.MeshBasicMaterial({color:'#8a6a2e',transparent:true,opacity:.75,side:T.DoubleSide}));this.lv.visible=false;S.add(this.lv);
  const O=this.O=new T.OrbitControls(this.cam,c);O.enablePan=false;O.enableDamping=!reduce;O.dampingFactor=.09;O.minPolarAngle=52*D;O.maxPolarAngle=104*D;O.minDistance=.55;O.maxDistance=6;O.addEventListener('start',()=>this.user());O.addEventListener('change',()=>{if(this.down)this.wake()});O.addEventListener('start',()=>{this.down=1;this.wake()});O.addEventListener('end',()=>{this.down=0;this.wake(2)});c.addEventListener('wheel',()=>this.wake(3),{passive:true});
  let tap=0;c.addEventListener('pointerup',e=>{const n=performance.now();if(n-tap<320){this.follow=true;this.look(this.view())}tap=n});
  this.box.prepend(c);this.el.classList.add('on');new ResizeObserver(()=>this.size()).observe(this.box);this.size();
 })()}
 glow(m){this.band={value:new T.Vector4(0,1,0,0)};this.col={value:new T.Color('#c9a66b')};m.onBeforeCompile=s=>{s.uniforms.band=this.band;s.uniforms.bcol=this.col;s.vertexShader='varying vec3 vO;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvO=(modelMatrix*vec4(position,1.)).xyz;');s.fragmentShader='uniform vec4 band;uniform vec3 bcol;varying vec3 vO;\n'+s.fragmentShader.replace('#include <opaque_fragment>','float bk=smoothstep(band.y,band.y*.35,abs(vO.y-band.x))*step(band.w,vO.x)*band.z;outgoingLight=mix(outgoingLight,bcol,bk);\n#include <opaque_fragment>')}}
 prog(p){this.el.querySelector('.s3l i').style.width=p*100+'%'}
 fail(){this.dead=true;this.v.stop();this.el.remove();this.ex.remove();document.dispatchEvent(new Event('lc3d:fail'))}
 size(){const w=this.box.clientWidth,h=this.box.clientHeight;if(!w||!h||!this.R)return;this.R.setSize(w,h,false);this.cam.aspect=w/h;this.cam.updateProjectionMatrix();this.fit=Math.max(1,.82/(w/h)*.95);if(this.id&&!this.free)this.look(this.view(),true);this.wake(2)}
 /* kamera */
 now(){const s=new T.Spherical().setFromVector3(this.cam.position.clone().sub(this.O.target));return{yaw:s.theta/D,pol:s.phi/D,d:s.radius*100,y:this.O.target.y*100,x:this.O.target.x*100}}
 view(yaw){const c=CFG[this.id],tall=c.d>200;return{yaw:yaw??c.yaw,pol:84,d:c.d*(tall?Math.max(1,this.fit*.62):Math.max(1,this.fit*.86)),y:c.y,x:c.cx||0}}
 look(g,jump){const n=this.now();g={...g};g.yaw=n.yaw+((g.yaw-n.yaw+540)%360+360)%360-180;this.goal=g;if(jump||reduce)this.put(g),this.goal=null;this.wake()}
 put(g){this.O.target.set(g.x*.01,g.y*.01,0);const s=new T.Spherical(g.d*.01,g.pol*D,g.yaw*D);this.cam.position.setFromSpherical(s).add(this.O.target);this.cam.lookAt(this.O.target)}
 user(){this.goal=null;this.follow=false;this.free=true}
 /* skena */
 path(v='ok'){return this.P[v=='ok'?this.id:this.id+'_'+v]}
 mount(host,id,lang){const ch=id!=this.id,cl=lang!=this.lang;this.lang=lang;if(this.dead||!CFG[id]){this.v.stop();this.playing=false;this.run++;this.id=null;return false}
  this.id=id;if(!this.S){this.el.querySelector('.s3l span').textContent=this.tx().load}
  host.replaceChildren(this.el);host.closest('.step')?.querySelector('.txt')?.append(this.ex);if(ch||cl){this.run++;this.v.stop();this.playing=false;this.mode='ok';clearInterval(this.ct);this.box.querySelector('.s3c').hidden=true}
  this.draw();
  this.init().then(()=>{if(this.id!=id)return;if(ch||!this.shown){this.shown=true;this.free=false;this.tape.set(this.path());this.still();this.look(this.view(),!this.once);this.once=1;if(this.hands)this.play(0);else if(!reduce)this.play(0,true)}else if(cl){this.still()}this.size();this.draw()}).catch(e=>{console.warn('Studio 3D: kalim te figura 2D',e.message);this.fail()});return true}
 unmount(){this.run++;this.v.stop();this.playing=false;clearInterval(this.ct);this.id=null}
 still(){this.stage=4;this.tape.show(1);this.ends(true);this.band.value.z=0;this.pulse.visible=false;this.cap();this.guide();this.tone();this.wake(2)}
 ends(on){const r=CFG[this.id].ring;this.p0.visible=on;this.p1.visible=on&&!r;const lift=(p,k)=>{const v=this.tape.at(k),q=this.tape.at(k);const o=r?new T.Vector3(q.x-(CFG[this.id].cx||0)*.01,0,q.z).normalize():new T.Vector3(Math.sin(CFG[this.id].yaw*D),0,Math.cos(CFG[this.id].yaw*D));p.position.copy(v).addScaledVector(o,.004)};lift(this.p0,0);lift(this.p1,1)}
 guide(){const r=CFG[this.id]?.ring&&!CFG[this.id].half;this.lv.visible=!!(r&&this.level);if(r)this.lv.position.y=this.P[this.id].a[1]*.01-.0075}
 tone(c){this.tape.m.color.set(c=='bad'?'#b0525c':'#ffffff');this.tape.m.emissive.set(c=='bad'?'#3a0a14':c=='ok'?'#06301f':'#000000')}
 lines(){const t=this.tx(),m=L[this.lang].m[this.id];return this.id=='bust'?t.bust:[L[this.lang].prep[4][1],m[1],'','',m[2]]}
 cap(s){const p=this.el.querySelector('.s3t'),t=this.tx();if(s!=null){p.textContent=s;return}p.textContent=this.stage<6?t.st[this.stage]:''}
 async play(from=0,silent){if(!this.S||!this.id)return;const me=++this.run;this.v.stop();clearInterval(this.ct);this.box.querySelector('.s3c').hidden=true;this.mode='ok';this.tone();this.tape.set(this.path());this.playing=true;this.follow=true;this.free=false;this.draw();
  const c=CFG[this.id],ln=this.lines(),alive=()=>me==this.run,say=i=>silent||!ln[i]?Promise.resolve():this.v.say(this.lang,this.id=='bust'?'bust-'+i:i==0?'posture':this.id+(i==4?'-kujdes':''),ln[i]);
  const st=i=>{this.stage=i;this.cap();this.draw()};
  if(from<=0){st(0);this.tape.show(0);this.ends(false);this.band.value.z=0;this.pulse.visible=false;this.look({yaw:c.ring?0:c.yaw>90?180:18,pol:86,d:400*Math.max(1,this.fit*.62),y:84,x:0});await Promise.all([this.tick(2.2),this.id=='bust'||this.hands?say(0):0]);if(!alive())return}
  let sp;
  if(from<=1){st(1);this.tape.show(0);this.ends(false);this.look(this.view());const y=(this.P[this.id].a[1]+this.P[this.id].b[1])*.005;sp=say(1);
   this.band.value.set(y,c.ring?.028:.02,0,c.half?.135:-9);await this.tick(2.4,k=>{this.band.value.z=c.ring?Math.sin(Math.PI*Math.min(1,k*1.05))*.62:0});this.band.value.z=0;if(this.id=='bust')await sp;if(!alive())return}
  if(from<=2){st(2);this.tape.show(0);this.ends(false);this.p0.visible=true;this.tape.k=0;this.ends(true);this.p1.visible=!c.ring;this.look(this.view());this.pulse.visible=true;const s2=say(2);if(this.id=='bust')sp=s2;
   await Promise.all([this.tick(1.9,k=>{const a=k*3%1;this.pulse.scale.setScalar(.7+a*1.7);this.pulse.material.opacity=1-a;this.pulse.position.copy(this.p0.position);this.pulse.quaternion.copy(this.cam.quaternion)}),this.id=='bust'?s2:0]);this.pulse.visible=false;if(!alive())return}
  if(from<=3){st(3);this.ends(true);this.p1.visible=false;this.tip.visible=true;const s3=this.id=='bust'?say(3):sp;
   await Promise.all([this.tick(c.ring&&!c.half?7.5:4.2,k=>{const e=k*k*(3-2*k);this.tape.show(Math.max(.012,e));this.tape.at(e,this.tip.position);if(this.follow&&c.ring&&!c.half){this.goal=null;const v=this.view(e*360);this.put(v)}}),s3]);this.tip.visible=false;if(!alive())return}
  st(4);this.tape.show(1);this.ends(true);this.look(this.view());const l0=this.level;if(c.ring&&!c.half){this.level=true;this.guide()}await Promise.all([this.tick(2.6),say(4)]);this.level=l0;this.guide();if(!alive())return;
  st(5);this.playing=false;this.draw();if(!silent){this.cap(this.tx().go);this.v.say(this.lang,'go',this.tx().go)}else this.cap();if(this.hands&&!silent)this.count(me);this.wake(2)}
 count(me){const b=this.box.querySelector('.s3c'),t=this.tx();b.hidden=false;let n=this.wait;const d=()=>{b.innerHTML=`<b>${this.wait?t.cd.replace('{n}',n):t.go}</b><span><button type="button" data-s="replay">${t.again}</button><button type="button" class="main" data-s="enter">${t.cont}</button></span>`};d();if(!this.wait)return;
  this.ct=setInterval(()=>{if(me!=this.run)return clearInterval(this.ct);if(--n<=0){clearInterval(this.ct);b.querySelector('b').textContent=t.go}else b.querySelector('b').textContent=t.cd.replace('{n}',n)},1000)}
 tick(s,f){const me=this.run;return new Promise(ok=>{let e=0,l=performance.now();const go=n=>{if(me!=this.run)return ok();const d=Math.min(.1,(n-l)/1000);l=n;if(this.playing)e+=d*this.speed;const k=Math.min(1,e/s);f?.(k);this.wake();k<1?requestAnimationFrame(go):ok()};requestAnimationFrame(go)})}
 pause(){if(this.playing&&!this.hold){this.hold=true;this.playing=false;this.v.pause();this.draw()}}
 resume(){this.hold=false;this.playing=true;this.v.resume();this.draw()}
 async compare(k){const me=++this.run;this.v.stop();this.hold=false;this.playing=false;this.box.querySelector('.s3c').hidden=true;clearInterval(this.ct);this.band.value.z=0;this.pulse.visible=this.tip.visible=false;this.stage=4;const t=this.tx(),c=CFG[this.id],ok=this.path();this.free=false;
  const an=(a,b,s)=>{this.playing=true;return this.tick(s,k=>{const e=k*k*(3-2*k);this.tape.mix(a,b,e);this.tape.show(1);this.ends(true)}).then(()=>{if(me==this.run)this.playing=false})};
  if(k=='ok'){this.mode='ok';this.draw();this.tape.set(ok);this.tape.show(1);this.ends(true);this.tone('ok');this.cap('✓ '+t.good);this.look(this.view());this.v.say(this.lang,'good',t.good);return this.wake(2)}
  const msg=k=='shift'?t[c.shift]:k=='diag'&&c.half?t.adiag:t[k];this.mode=k;this.draw();this.level=true;this.guide();this.look(this.view(c.half?c.yaw:k=='diag'?90:k=='loose'?35:12));await an(ok,this.path(k),.9);if(me!=this.run)return;this.tone('bad');this.cap('✕ '+msg);this.wake(2);
  await Promise.all([this.v.say(this.lang,k=='shift'?c.shift:k=='diag'&&c.half?'adiag':k,msg),new Promise(r=>setTimeout(r,2600))]);if(me!=this.run)return;this.tone('ok');await an(this.path(k),ok,1.4);if(me!=this.run)return;this.level=false;this.guide();this.mode='ok';this.cap('✓ '+t.good);this.draw();this.wake(2)}
 cmd(s,b){if(s in PRE){this.follow=false;this.look(this.view(PRE[s]));return}
  if(!this.S&&s!='voice')return;
  ({reset:()=>{this.follow=true;this.free=false;this.look(this.view())},play:()=>this.hold?this.resume():this.playing?this.pause():this.play(0),replay:()=>{this.hold=false;this.play(0)},slow:()=>{this.speed=this.speed==1?.5:1;this.draw()},
   prev:()=>{this.hold=false;this.play(Math.max(0,Math.min(4,this.stage)-1))},next:()=>{this.hold=false;this.stage>=4?(this.run++,this.v.stop(),this.playing=false,this.still(),this.draw()):this.play(this.stage+1)},
   voice:()=>{this.v.on=!this.v.on;this.v.keep();if(!this.v.on)this.v.stop();else if(this.S){this.hold=false;this.play(0)}this.draw()},
   full:()=>{const e=this.el;if(document.fullscreenElement)document.exitFullscreen();else if(e.requestFullscreen)e.requestFullscreen().catch(()=>e.classList.toggle('big'));else e.classList.toggle('big');setTimeout(()=>this.size(),150)},
   enter:()=>{this.box.querySelector('.s3c').hidden=true;clearInterval(this.ct);const a=document.getElementById('a');a?.scrollIntoView({block:'center'});a?.focus({preventScroll:true})},
   ok:()=>this.compare('ok'),diag:()=>this.compare('diag'),shift:()=>this.compare('shift'),loose:()=>this.compare('loose')})[s]?.()}
 draw(){const t=this.tx(),c=CFG[this.id],I=(s,ic,lb,on)=>`<button type="button" data-s="${s}" aria-label="${lb}" title="${lb}" ${on!=null?`aria-pressed="${on}"`:''}>${ic}</button>`,sv=p=>`<svg viewBox="0 0 24 24" width="22" height="22" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;if(!c)return;
  const foc=document.activeElement?.dataset?.s;
  this.el.querySelector('.s3p').innerHTML=Object.keys(PRE).map(k=>`<button type="button" data-s="${k}">${t[k]}</button>`).join('');
  this.el.querySelector('.s3b').innerHTML=I('prev',sv('<path d="M15 5l-7 7 7 7"/>'),t.prev)+I('play',this.playing?sv('<path d="M8 5v14M16 5v14"/>'):sv('<path d="M8 5l11 7-11 7z"/>'),this.playing?t.pause:t.play)+I('next',sv('<path d="M9 5l7 7-7 7"/>'),t.next)+I('replay',sv('<path d="M4 12a8 8 0 1 0 2.6-5.9M4 4v4.5h4.5"/>'),t.replay)+I('slow','½×',t.slow,this.speed<1)+I('voice',sv(this.v.on?'<path d="M4 9.5v5h3.5L12 18.500V5.500L7.500 9.500zM15.500 9a4.500 4.500 0 0 1 0 6M18 6.500a8 8 0 0 1 0 11"/>':'<path d="M4 9.500v5h3.500L12 18.500V5.500L7.500 9.500zM16 10l5 5M21 10l-5 5"/>'),t.voice,this.v.on)+I('reset',sv('<circle cx="12" cy="12" r="3"/><path d="M12 3v3M12 18v3M3 12h3M18 12h3"/>'),t.reset)+I('full',sv('<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/>'),t.full);
  const hb=this.el.querySelector('.s3h');hb.textContent=t.hear;hb.hidden=this.v.on;
  const nv=this.v.on&&!this.v.has(this.lang,this.id=='bust'?'bust-1':this.id);
  const kk=this.el.querySelector('.s3k');kk.hidden=!c.ring;kk.innerHTML=c.ring?`<button type="button" class="g" data-s="ok" aria-label="${t.ok}" aria-pressed="${this.mode=='ok'}">✓ ${t.ch.ok}</button>`+['diag','shift','loose'].map(k=>`<button type="button" class="r" data-s="${k}" aria-label="${t.bad}: ${t.ch[k=='shift'?c.shift:k]}" aria-pressed="${this.mode==k}">✕ ${t.ch[k=='shift'?c.shift:k]}</button>`).join(''):'';
  this.ex.innerHTML=(nv?`<p class="s3n">${t.novoice}</p>`:'')+
  `<details ${this.op?'open':''}><summary>${t.hands} · ${t.vol}</summary><label class="check"><input type="checkbox" data-s="hands" ${this.hands?'checked':''}><span>${t.hands}</span></label><label>${t.wait}<select data-s="wait">${[10,20,30,60,0].map(n=>`<option value="${n}" ${n==this.wait?'selected':''}>${n?n+' '+t.sec:t.nolim}</option>`).join('')}</select></label><label>${t.vol}<input type="range" data-s="vol" min="0" max="1" step=".1" value="${this.v.vol}"></label>${c.ring&&!c.half?`<label class="check"><input type="checkbox" data-s="level" ${this.level?'checked':''}><span>${t.level}</span></label>`:''}</details><p class="s3d">${t.drag} ${t.demo}</p>`;
  this.ex.querySelector('details').ontoggle=e=>this.op=e.target.open;if(foc)(this.el.querySelector(`[data-s="${foc}"]`)||this.ex.querySelector(`[data-s="${foc}"]`))?.focus({preventScroll:true})}
 /* vizatim vetem kur duhet */
 wake(n=1){this.dirty=Math.max(this.dirty,n);if(!this.raf&&this.R)this.raf=requestAnimationFrame(x=>this.frame(x))}
 frame(n){this.raf=0;const dt=Math.min(.05,(n-(this.ln||n))/1000)||.016;this.ln=n;if(!this.el.isConnected)return;let more=false;
  if(this.goal){const a=this.now(),g=this.goal,k=1-Math.exp(-dt*3.6);let e=0;const o={};for(const p of['yaw','pol','d','y','x']){let q=g[p]-a[p];if(p=='yaw')q=((q+540)%360+360)%360-180;o[p]=a[p]+q*k;e=Math.max(e,Math.abs(q))}this.put(o);if(e<.15)this.goal=null;else more=true}
  else if(this.free){const q=this.cam.position.clone();this.O.update(dt);more=q.distanceTo(this.cam.position)>4e-4}
  const kd=this.key;const az=Math.atan2(this.cam.position.x-this.O.target.x,this.cam.position.z);kd.position.set(Math.sin(az+.45)*2.7,2.7,Math.cos(az+.45)*2.7);
  this.R.render(this.S,this.cam);this.fc=(this.fc||0)+1;if(more||--this.dirty>0)this.wake();else this.dirty=0}
}
window.LC3D=new Studio();document.dispatchEvent(new Event('lc3d:ready'));
