const $=id=>document.getElementById(id);
const show=id=>{document.querySelectorAll('.scr').forEach(s=>s.classList.remove('on'));if(id)$(id).classList.add('on');$('burger').style.display=['s-home','s-lb','s-how','s-end','s-av','s-set'].includes(id)?'block':'none'};
const sleep=ms=>new Promise(r=>setTimeout(r,ms));
const esc=s=>String(s).replace(/[<>&]/g,'');

/* ---------- AVATAR ---------- */
const SK=['#f1c27d','#c68642','#8d5524','#5c3a21','#3b2417'],HC=['#111111','#3b2417','#6a1b4d','#c9a227'],SH=['#e63946','#2a9d8f','#9d4edd','#ffc300','#1d3557','#ffffff'],PN=['#1d3557','#111111','#8d99ae','#c9a227','#6a1b4d'],FT=['#ffffff','#111111','#e63946','#ffc300'],ST=['Afro','Braids','Low cut','Gele','Long'];
let me={g:'m',s:2,t:2,av:0,role:'driver'},nick='',lastDay='';
const load=()=>{try{Object.assign(me,JSON.parse(localStorage.getItem('lr_me2')||'{}'));nick=localStorage.getItem('lr_nick')||'';const bk=localStorage.getItem('lr_bank');if(bk!=null)bank=Number(bk);const gg=JSON.parse(localStorage.getItem('lr_g')||'null');if(gg){health=gg.health??100;tires=gg.tires||0;carId=gg.carId||0;owned=gg.owned||[0]}}catch(e){}};
const EMO={m:['👨🏻','👨🏼','👨🏽','👨🏾','👨🏿'],f:['👩🏻','👩🏼','👩🏽','👩🏾','👩🏿']};
const spec=()=>({s:me.s,h:0,t:me.t,st:me.g=='f'?4:2,gl:0,p:0,f:0});
function portrait(o,i){const n=(i==null?o.av:i)+1,fb=EMO[o.g][o.s];return `<img src="avatars/${o.g}${n}.png" alt="" style="width:100%;height:100%;object-fit:cover" onerror="this.outerHTML='<span style=font-size:2.2em>${fb}</span>'">`}
function saveG(){localStorage.setItem('lr_g',JSON.stringify({health,tires,carId,owned}))}
function drawOpts(){
 $('gm').className='ch'+(me.g=='m'?' sel':'');$('gf').className='ch'+(me.g=='f'?' sel':'');
 $('rd').className='ch'+(me.role=='driver'?' sel':'');$('rc').className='ch'+(me.role=='conductor'?' sel':'');
 const a=$('avg');a.innerHTML='';for(let i=0;i<6;i++){const b=document.createElement('button');b.className='avb'+(me.av==i?' sel':'');b.innerHTML=portrait(me,i);b.onclick=()=>{me.av=i;drawOpts()};a.appendChild(b)}
 const sw=(id,arr,key)=>{const r=$(id);r.innerHTML='';arr.forEach((c,i)=>{const b=document.createElement('button');b.className='sw'+(me[key]==i?' sel':'');b.style.background=c;b.onclick=()=>{me[key]=i;drawOpts()};r.appendChild(b)})};
 sw('skins',SK,'s');sw('tops',SH,'t')}
$('gm').onclick=()=>{me.g='m';me.av=0;drawOpts()};$('gf').onclick=()=>{me.g='f';me.av=0;drawOpts()};$('rd').onclick=()=>{me.role='driver';drawOpts()};$('rc').onclick=()=>{me.role='conductor';drawOpts()};

/* ---------- AUDIO ---------- */
let ac,eng,engG;
const AC=()=>{if(!ac)ac=new (window.AudioContext||window.webkitAudioContext)();if(ac.state=='suspended')ac.resume();return ac};
function tone(f,d,type='sine',v=.15,f2){const a=AC(),o=a.createOscillator(),g=a.createGain();o.type=type;o.frequency.value=f;if(f2)o.frequency.exponentialRampToValueAtTime(f2,a.currentTime+d);g.gain.value=v;g.gain.exponentialRampToValueAtTime(.001,a.currentTime+d);o.connect(g).connect(a.destination);o.start();o.stop(a.currentTime+d)}
const coinSnd=()=>{tone(880,.08,'square',.06);setTimeout(()=>tone(1320,.12,'square',.06),70)};
const crashSnd=()=>tone(160,.4,'sawtooth',.25,40);
function crank(){const a=AC();for(let i=0;i<5;i++)setTimeout(()=>tone(70,.11,'square',.12,40),i*170);setTimeout(()=>tone(50,1.2,'sawtooth',.12,130),900)}
function engStart(){const a=AC();eng=a.createOscillator();eng.type='sawtooth';const lp=a.createBiquadFilter();lp.frequency.value=380;engG=a.createGain();engG.gain.value=.05;eng.connect(lp).connect(engG).connect(a.destination);eng.start()}
const engStop=()=>{try{eng.stop()}catch(e){}};

/* ---------- 3D ---------- */
const LANES=[-3,0,3],ROWS=16,GAP=14,DEST=['Ikeja','Yaba','Lekki','Oshodi','Ajah','Surulere','Mushin','Berger','Ikorodu','Maryland'];
const CARS=[{n:'Yellow Danfo',p:0,seats:4,v:1,c:0xffc300},{n:'Hiace Bus',p:200000,seats:8,v:1.08,c:0xf5f5f5},{n:'Coaster Bus',p:450000,seats:12,v:1.12,c:0x2a9d8f},{n:'Purple Cybertruck',p:900000,seats:5,v:1.25,c:0x9d4edd}];
let level=1,TRAFFIC=.45,MAXV=1,health=100,cash=0,tires=0,calling=0,lastHonk=0,carId=0,owned=[0],lastScore=0;
let bank=500000,fuel=60,route='',routeStart=0,carry=0,carryFare=0,paxBusy=false,stopCb=null,wantStation=false,stationAt=-9999,gas=0,brake=0,wheelA=0,wheelDrag=false,keyS=0;
const saveBank=()=>localStorage.setItem('lr_bank',Math.floor(bank));
const earn=n=>{wallet+=n;cash+=n};
let scene,camera,renderer,player,rows=[],copCar,running=false,rng,introOn=false,char,ch={},moving=false,shake=false;
let targetX=0,lane=1,dist=0,speed=0,wallet=0,lives=2,inv=0,magnet=0,start0=0,tiltOn=false,coinsGot=0;
const mat=c=>new THREE.MeshLambertMaterial({color:c});
const box=(w,h,d,c,x,y,z)=>{const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat(c));m.position.set(x,y,z);return m};
const wheel=(x,y,z)=>{const w=new THREE.Mesh(new THREE.CylinderGeometry(.38,.38,.3,14),mat(0x111111));w.rotation.z=Math.PI/2;w.position.set(x,y,z);return w};
function tail(g,w,d,y){for(const x of[-w/2+.2,w/2-.2])g.add(box(.3,.2,.06,0xff2222,x,y,d/2+.02))}
function lights(g,w,d,y){for(const x of[-w/2+.25,w/2-.25])g.add(box(.35,.2,.06,0xfffbd0,x,y,-d/2-.02));g.add(box(.5,.18,.04,0xffffff,0,.6,d/2+.03))}
function car(c,w,d,tall){const g=new THREE.Group(),h=tall?1.5:1.0;
 g.add(box(w,h*.55,d,c,0,.35+h*.28,0));
 g.add(box(w*.88,h*.5,d*.52,0x16202b,0,.35+h*.55+.22,d*.05));
 g.add(box(w*.86,.08,d*.5,c,0,.35+h*.55+.5,d*.05));
 g.add(box(w*.96,.14,.25,0x222222,0,.5,d/2));g.add(box(w*.96,.14,.25,0x222222,0,.5,-d/2));
 for(const x of[-w/2,w/2])for(const z of[-d/3,d/3]){g.add(wheel(x,.38,z));const hc=wheel(x*1.02,.38,z);hc.scale.set(.55,1.1,.55);hc.material=mat(0xaaaaaa);g.add(hc)}
 lights(g,w,d,.85);tail(g,w,d,.85);g.userData={w,d};return g}
function truck(c,c2){const g=new THREE.Group(),w=2.2;
 g.add(box(w,1.4,2,c,0,1.1,-2));g.add(box(w*.9,.6,.1,0x16202b,0,1.5,-3.02));
 g.add(box(w,2.2,3.8,c2,0,1.7,1.1));g.add(box(w*.9,.3,6,0x222222,0,.5,0));
 for(const x of[-w/2,w/2])for(const z of[-2,1,2.4]){g.add(wheel(x,.4,z))}
 lights(g,w,5.8,.9);tail(g,w,5.8,.9);g.userData={w,d:6};return g}
function keke(){const g=new THREE.Group();
 g.add(box(1.3,.8,2.2,0x2ecc71,0,.8,0));g.add(box(1.3,.12,2.2,0xffc300,0,2.0,0));
 for(const x of[-.6,.6])g.add(box(.08,1.1,.08,0x222222,x,1.45,-.9));
 g.add(box(1.1,.2,1.1,0x222222,0,1.2,.3));
 g.add(wheel(0,.36,-.9));g.add(wheel(-.6,.36,.8));g.add(wheel(.6,.36,.8));
 tail(g,1.3,2.2,.9);g.userData={w:1.4,d:2.4};return g}
function danfo(c=0xffc300){const g=new THREE.Group();g.add(box(1.9,1.5,4,c,0,1.2,0));g.add(box(1.92,.28,4.02,0x111111,0,1.05,0));g.add(box(1.94,.55,3.4,0x222a35,0,1.75,0));g.add(box(1.7,.12,3.8,0xe0a800,0,2.05,0));
 for(const x of[-.95,.95])for(const z of[-1.3,1.3])g.add(wheel(x,.4,z));tail(g,1.9,4,1.0);g.userData={w:1.9,d:4};return g}
function okada(){const g=new THREE.Group();g.add(box(.5,.5,1.8,0x333333,0,.7,0));g.add(box(.45,.8,.3,0xff9f1c,0,1.4,0));const h=new THREE.Mesh(new THREE.SphereGeometry(.22,10,10),mat(0x3b2417));h.position.set(0,1.95,0);g.add(h);g.add(wheel(0,.38,-.7));g.add(wheel(0,.38,.7));tail(g,.6,1.8,.8);g.userData={w:.8,d:1.8};return g}
const MAKERS=[()=>car(0xf5f5f5,1.8,3.8,0),()=>car(0x1d3557,1.8,3.9,0),()=>car(0xc0392b,1.9,4,1),()=>truck(0xe63946,0x3a6ea5),keke,okada,()=>danfo(0xffc300),()=>car(0x2ecc71,1.7,3.6,0),()=>car(0x9d4edd,1.8,3.8,0),()=>truck(0x1d3557,0xdddddd)];
function pickup(kind){let m;
 if(kind=='coin'){m=new THREE.Mesh(new THREE.CylinderGeometry(.5,.5,.12,16),new THREE.MeshBasicMaterial({color:0xffd60a}));m.rotation.x=Math.PI/2;m.position.y=1}
 else if(kind=='heart'){m=new THREE.Mesh(new THREE.SphereGeometry(.55,12,12),new THREE.MeshBasicMaterial({color:0xff2d55}));m.position.y=1.1}
 else{m=new THREE.Mesh(new THREE.TorusGeometry(.45,.18,8,14,Math.PI),new THREE.MeshBasicMaterial({color:0x3a86ff}));m.position.y=1.1;m.rotation.z=Math.PI}
 m.userData={kind,w:1,d:1};return m}
function makeChar(o){const g=new THREE.Group(),sk=SK[o.s],hc=HC[o.h],sh=SH[o.t],pn=PN[o.p],ft=FT[o.f];
 const part=(geo,c,x,y,z,p)=>{const m=new THREE.Mesh(geo,mat(c));m.position.set(x,y,z);(p||g).add(m);return m};
 const bx=(w,h,d)=>new THREE.BoxGeometry(w,h,d),sp=r=>new THREE.SphereGeometry(r,12,10);
 const mk=(x,y)=>{const p=new THREE.Group();p.position.set(x,y,0);g.add(p);return p};
 const legL=mk(-.17,.85),legR=mk(.17,.85),armL=mk(-.45,1.52),armR=mk(.45,1.52);
 for(const l of[legL,legR]){part(bx(.3,.85,.3),pn,0,-.43,0,l);part(bx(.34,.14,.46),ft,0,-.85,-.06,l)}
 for(const a of[armL,armR]){part(bx(.2,.6,.2),sk,0,-.3,0,a);part(bx(.26,.22,.26),sh,0,-.06,0,a)}
 part(bx(.74,.72,.36),sh,0,1.2,0);part(sp(.26),sk,0,1.86,0);
 part(sp(.035),0x111111,-.09,1.9,-.24);part(sp(.035),0x111111,.09,1.9,-.24);
 if(o.gl){part(bx(.15,.11,.02),0x111111,-.09,1.9,-.26);part(bx(.15,.11,.02),0x111111,.09,1.9,-.26)}
 if(o.st==0)part(sp(.37),hc,0,1.95,.05);
 if(o.st==1){part(sp(.29),hc,0,1.92,.04);for(let i=0;i<6;i++)part(bx(.06,.6,.06),hc,-.2+i*.08,1.62,.22)}
 if(o.st==2){part(sp(.275),hc,0,1.97,.02).scale.y=.7}
 if(o.st==3){part(sp(.4),sh,0,2.05,0).scale.y=.45;part(sp(.16),sh,.3,2.12,0)}
 if(o.st==4){part(sp(.3),hc,0,1.95,.05);part(bx(.6,.7,.12),hc,0,1.6,.22)}
 g.userData={legL,legR,armL,armR};return g}
function makeStation(){const g=new THREE.Group();
 g.add(box(2.6,.25,5,0xffffff,0,3.6,0));g.add(box(2.6,.3,5.05,0x2ecc71,0,3.4,0));
 for(const z of[-2.2,2.2])g.add(box(.2,3.5,.2,0xcccccc,1.1,1.75,z));
 g.add(box(.7,1.5,.7,0xe63946,-.5,.75,0));g.add(box(.5,.3,.05,0x222222,-.15,1.2,0));
 const sg=new THREE.Mesh(new THREE.BoxGeometry(2.2,1,.2),new THREE.MeshBasicMaterial({color:0xffe066}));sg.position.set(0,5.4,0);g.add(sg);
 const at=makeChar({s:3,h:0,t:3,st:2,gl:0,p:1,f:1});at.position.set(.4,0,1.3);at.rotation.y=Math.PI/2;at.scale.setScalar(.95);g.add(at);
 g.userData={kind:'station',w:1,d:1,dz:0,x:5.3,used:false};return g}
function winTex(){const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d');x.fillStyle='#1b1030';x.fillRect(0,0,64,128);
 for(let i=0;i<8;i++)for(let j=0;j<16;j++){x.fillStyle=Math.random()<.55?(Math.random()<.5?'#ffd166':'#cdb4ff'):'#2a1a4a';x.fillRect(4+i*7,4+j*7.5,4,5)}
 const t=new THREE.CanvasTexture(c);t.wrapS=t.wrapT=THREE.RepeatWrapping;return t}
function buildRow(r){r.m.forEach(m=>scene.remove(m));r.m=[];const free=Math.floor(rng()*3);
 for(let l=0;l<3;l++){if(l!=free){if(rng()<.5+level*.017){const o=MAKERS[Math.floor(rng()*MAKERS.length)]();o.userData.kind='ob';o.userData.dz=(rng()-.5)*4;o.userData.x=LANES[l];r.m.push(o)}}
  else{const q=rng();if(q<.72)for(let k=0;k<3;k++){const c=pickup('coin');c.userData.dz=-k*3.5;c.userData.x=LANES[l];r.m.push(c)}
   else if(q<.78){const c=pickup('heart');c.userData.dz=0;c.userData.x=LANES[l];r.m.push(c)}
   else if(q<.85){const c=pickup('mag');c.userData.dz=0;c.userData.x=LANES[l];r.m.push(c)}}}
 if(rng()<.22){const sd=rng()<.5?-1:1,R=n=>Math.floor(rng()*n);const p=makeChar({s:R(5),h:R(4),t:R(6),st:R(4),gl:rng()<.3?1:0,p:R(5),f:R(4)});p.rotation.y=sd>0?Math.PI/2:-Math.PI/2;p.userData.kind='pax';p.userData.w=1;p.userData.d=1;p.userData.dz=0;p.userData.x=sd*4.6;p.userData.dest=DEST[R(DEST.length)];p.userData.offer=Math.round((600+rng()*1900)/100)*100;r.m.push(p)}
 if(wantStation&&!r.m.some(o=>o.userData.kind=='pax')){wantStation=false;stationAt=dist;r.m.push(makeStation());toast('⛽ Fuel station ahead on the right! Pull into the right lane.')}
 r.m.forEach(m=>{m.position.x=m.userData.x;scene.add(m)})}
function setCam(){const p=innerWidth<innerHeight;camera.aspect=innerWidth/innerHeight;camera.fov=p?90:66;camera.position.set(0,p?6.5:5,p?11:9);camera.lookAt(0,1,-10);camera.updateProjectionMatrix();renderer.setSize(innerWidth,innerHeight)}
function init3d(){
 scene=new THREE.Scene();scene.background=new THREE.Color(0x2b1055);scene.fog=new THREE.Fog(0x2b1055,30,150);
 camera=new THREE.PerspectiveCamera(66,1,.1,300);renderer=new THREE.WebGLRenderer({antialias:true});renderer.setPixelRatio(Math.min(devicePixelRatio,2));document.body.prepend(renderer.domElement);
 scene.add(new THREE.AmbientLight(0xffffff,.8));const sun=new THREE.DirectionalLight(0xffb86b,.7);sun.position.set(5,10,5);scene.add(sun);
 const wt=winTex();
 for(let i=0;i<12;i++){const g=new THREE.Group();
  const road=new THREE.Mesh(new THREE.PlaneGeometry(10,20),mat(0x2c2c3a));road.rotation.x=-Math.PI/2;g.add(road);
  for(const x of[-1.5,1.5]){const l=new THREE.Mesh(new THREE.PlaneGeometry(.15,6),new THREE.MeshBasicMaterial({color:0xffffff}));l.rotation.x=-Math.PI/2;l.position.set(x,.02,0);g.add(l)}
  for(const x of[-5.4,5.4]){const wk=box(1.6,.3,20,0x555566,x,.15,0);g.add(wk)}
  for(const s of[-1,1]){const h=7+((i*7+(s>0?3:0))%5)*3.5;const t=wt.clone();t.needsUpdate=true;t.repeat.set(3,h/6);const b=new THREE.Mesh(new THREE.BoxGeometry(6,h,18),new THREE.MeshBasicMaterial({map:t}));b.position.set(s*9.2,h/2,0);g.add(b)}
  for(const s of[-1,1]){g.add(box(.15,5,.15,0x888888,s*5,2.5,-5));const lamp=new THREE.Mesh(new THREE.SphereGeometry(.4,8,8),new THREE.MeshBasicMaterial({color:0xfff1a8}));lamp.position.set(s*4.8,5.1,-5);g.add(lamp)}
  g.position.z=-i*20+20;scene.add(g);g.userData.isRoad=1;rows.road=rows.road||[];rows.road.push(g)}
 player=playerModel();scene.add(player);
 copCar=car(0xffffff,1.9,4,0);const siren=new THREE.Mesh(new THREE.BoxGeometry(1,.25,.4),new THREE.MeshBasicMaterial({color:0xff0000}));siren.position.set(0,2.35,0);copCar.add(siren);copCar.userData.siren=siren;copCar.position.set(0,0,9);copCar.visible=false;scene.add(copCar);
 setCam();addEventListener('resize',setCam);addEventListener('orientationchange',()=>setTimeout(setCam,250));
 for(let i=0;i<ROWS;i++)rows.push({z:0,m:[]});
 loop()}

/* ---------- GAME ---------- */
function hud(){$('hl').textContent='❤️'.repeat(lives);$('hd').textContent=Math.floor(dist)+' m | '+Math.round(speed*55)+' km/h';$('hw').textContent='₦'+bank.toLocaleString();$('hf').textContent='⛽'+Math.ceil(fuel)+'%';$('hf').style.color=fuel<25?'#ff4d4d':'#fff';$('hr').textContent='Route: '+route+(carry?' 👥'+carry+'/'+CARS[carId].seats:'');$('hh').textContent='🔧'+Math.round(health)+'%  🛞'+tires;$('hc').textContent='💼 '+N(cash);$('hv').textContent='LV '+level+' '+STAGE(level);paxTag();$('hm').textContent=magnet>0?'🧲 '+Math.ceil(magnet/1000)+'s':''}
function begin(){
 rng=mulberry(seed(lastDay));
 rows.forEach((r,i)=>{r.z=-20-i*GAP;buildRow(r)});
 dist=0;speed=0;wallet=0;lives=3;inv=0;magnet=0;coinsGot=0;fuel=bank>0?60:40;carry=0;carryFare=0;paxBusy=false;stopCb=null;wantStation=false;stationAt=-9999;pickRoute();lane=1;targetX=0;player.position.x=0;copCar.visible=false;window._tiltOff=false;tiltOn=false;gas=0;brake=0;wheelA=0;keyS=0;level=1;setLevel();cash=0;calling=0;applyLayout();
 introOn=false;setCam();if(char)char.visible=false;show(null);$('hud').style.display='flex';$('ctrl').classList.add('on');$('hav').innerHTML=portrait(me);
 engStart();start0=performance.now();running=true}
function mulberry(a){return()=>{a|=0;a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296}}
function seed(d){let h=0;for(const c of d)h=(h*31+c.charCodeAt(0))|0;return h}
function hit(m){if(stopCb||performance.now()<inv)return;lives--;health=Math.max(0,health-15);crashSnd();if(m)m.visible=false;if(navigator.vibrate)navigator.vibrate(150);paxBusy=true;stopCb=()=>caught(lives<=0)}
function loop(){requestAnimationFrame(loop);const now=performance.now();if(introOn)introStep(now);wheelStep();
 if(running){
  if(stopCb){speed*=.94;if(speed<.05){speed=0;const f=stopCb;stopCb=null;f()}}else if(me.role=='conductor'){speed+=(Math.min(MAXV,.5+level*.07)-speed)*.03}else{if(gas)speed=Math.min(MAXV,speed+.018);else if(brake)speed=Math.max(0,speed-.045);else speed=Math.max(0,speed-.004)}dist+=speed;tick();if(magnet>0)magnet-=16;if(calling>0)calling-=16;
  if(eng)eng.frequency.value=50+speed*60;
  if(me.role=='conductor'){if(!stopCb)autoSteer()}else if(SET.steer=='wheel'&&!stopCb){const si=Math.max(-1,Math.min(1,wheelA/90+keyS));targetX=Math.max(-3.6,Math.min(3.6,targetX+si*.22*(.4+speed/MAXV*.6)))}
  player.position.x+=(targetX-player.position.x)*.22;player.rotation.z=(player.position.x-targetX)*.05;
  player.visible=now>inv||Math.floor(now/90)%2==0;
  rows.road.forEach(g=>{g.position.z+=speed;if(g.position.z>30)g.position.z-=240});
  for(const r of rows){r.z+=speed;if(r.z>14){r.z-=ROWS*GAP;buildRow(r)}
   for(const m of r.m){if(!m.visible)continue;const u=m.userData;if(u.kind=='ob')u.off=(u.off||0)-TRAFFIC;m.position.z=r.z+(u.dz||0)+(u.off||0);if(m.position.z>0)u.safe=1;
    if(u.kind=='pax'||u.kind=='station'){const ed=u.x>0?3:-3;if(!u.used&&m.position.z<0&&-m.position.z<=Math.max(speed*15.2,2.5)&&Math.abs(player.position.x-ed)<1.6&&!paxBusy&&!stopCb&&(u.kind=='station'?fuel<45:carry<CARS[carId].seats&&(me.role!='conductor'||calling>0))){u.used=true;paxBusy=true;tiltOn=false;window._tiltOff=true;targetX=ed;stopCb=()=>u.kind=='pax'?paxStop(m):fuelScene(0)}}else if(u.kind!='ob'){m.rotation.y+=.08;if(magnet>0&&u.kind=='coin'&&m.position.z>-22&&m.position.z<8)m.position.x+=(player.position.x-m.position.x)*.25}
    if(Math.abs(m.position.z)<(u.d+4)/2){const dx=Math.abs(m.position.x-player.position.x);
     if(u.kind=='ob'){if(!u.safe&&dx<(u.w+1.9)/2-.15)hit(m)}
     else if(u.kind!='pax'&&u.kind!='station'&&dx<1.6){m.visible=false;if(u.kind=='coin'){earn(100);coinSnd()}else if(u.kind=='heart'){lives=Math.min(3,lives+1);tone(660,.3,'triangle',.15,990)}else{magnet=7000;tone(500,.3,'triangle',.15,1200)}}}}}
  copCar.visible=lives<=1;if(copCar.visible){copCar.position.x=player.position.x*.8;copCar.userData.siren.material.color.setHex(Math.floor(now/150)%2?0xff0000:0x0066ff)}
  hud()}
 renderer.render(scene,camera)}

/* ---------- LEVELS, CAR, GARAGE, CONDUCTOR ---------- */
const STAGE=l=>l<=5?'SLOW':l<=10?'MEDIUM':l<=15?'FAST':'SUPER FAST';
function setLevel(){TRAFFIC=.45+level*.025;MAXV=CARS[carId].v*(.9+level*.09)}
function playerModel(){return carId==3?car(0x9d4edd,2,4.2,1):danfo(CARS[carId].c)}
function swapCar(){scene.remove(player);player=playerModel();scene.add(player);player.position.set(0,0,0)}
function spend(n){const c=Math.min(cash,n);cash-=c;bank=Math.max(0,bank-(n-c));saveBank()}
function honk(){const n=performance.now();if(n-lastHonk<700)return;lastHonk=n;tone(330,.25,'square',.12);setTimeout(()=>tone(330,.35,'square',.12),180);
 for(const r of rows)for(const m of r.m){const u=m.userData;if(u.kind=='ob'&&!u.safe&&Math.abs(m.position.x-player.position.x)<1.6&&m.position.z<-2&&m.position.z>-40)u.off=(u.off||0)-5}}
function callOut(){if(!running)return;calling=4000;tone(520,.15,'square',.1);setTimeout(()=>tone(680,.2,'square',.1),140);toast('📣 '+route+'! '+route+'! Enter!')}
function breakdown(kind){running=false;if(engG)engG.gain.value=0;$('ctrl').classList.remove('on');$('ptag').style.display='none';show('s-catch');
 const flat=kind=='flat',cost=flat?8000:20000,acts=[];
 if(flat&&tires>0)acts.push(['Change to spare 🛞 ('+tires+' left)','g',()=>{tires--;saveG();resume()}]);
 if(bank+cash>=cost)acts.push(['Call mechanic '+N(cost),'y',()=>{spend(cost);if(!flat)health=60;saveG();resume()}]);
 if(!acts.length)acts.push(['Push the bus home','r',()=>finish('BREAKDOWN')]);
 say(flat?'💥 FLAT TYRE! Pull over.':'🔧 Your engine don die!',flat?'💥':'🔧',acts)}
function lane4(k){let b=null,bz=-1e9;for(const r of rows)for(const m of r.m){const u=m.userData;if(u.kind==k&&m.visible&&!u.used&&(k=='station'||u.dest==route)&&m.position.z<-2&&m.position.z>-90&&m.position.z>bz){b=m;bz=m.position.z}}return b?(b.userData.x>0?3:-3):null}
function autoSteer(){let want=null;if(calling>0)want=lane4('pax');if(want===null&&fuel<45)want=lane4('station');
 let best=targetX,bs=1e9;
 for(const L of LANES){let bad=0;for(const r of rows)for(const m of r.m){const u=m.userData;if(u.kind!='ob'||!m.visible||u.safe)continue;if(Math.abs(m.position.x-L)<1.8&&m.position.z<-1&&m.position.z>-45)bad+=1/(-m.position.z)}
  const cost=bad*100+Math.abs(L-targetX)*.5+(want!==null?Math.abs(L-want)*5:0);if(cost<bs){bs=cost;best=L}}
 targetX=best}
function drawGarage(){$('gbank').textContent='Bank '+N(bank)+'  |  🛞 Spares '+tires+'  |  🔧 Condition '+Math.round(health)+'%';
 const a=$('gcars');a.innerHTML='';CARS.forEach((c,i)=>{const own=owned.includes(i),b=document.createElement('button');b.className='ch'+(carId==i?' sel':'');b.style.width='100%';b.innerHTML='<b>'+c.n+'</b><br><small>'+c.seats+' seats | speed x'+c.v+' | '+(own?(carId==i?'IN USE':'TAP TO USE'):N(c.p))+'</small>';
  b.onclick=()=>{if(own){carId=i;saveG();drawGarage()}else if(bank>=c.p){bank-=c.p;owned.push(i);carId=i;saveBank();saveG();drawGarage();toast('New car!')}else toast('Not enough money')};a.appendChild(b)});
 const s=$('gshop');s.innerHTML='';[['🛞 Spare tyre '+N(12000),12000,()=>{tires++}],['🔧 Full repair '+N(10000),10000,()=>{health=100}]].forEach(([l,p,f])=>{const b=document.createElement('button');b.className='btn y';b.style.fontSize='15px';b.textContent=l;b.onclick=()=>{if(bank>=p){bank-=p;f();saveBank();saveG();drawGarage()}else toast('Not enough money')};s.appendChild(b)})}
$('callb').addEventListener('pointerdown',v=>{v.preventDefault();callOut()});
$('share').onclick=()=>{const t='I scored '+lastScore+' in Lagos Run 🚕🇳🇬 Can you beat me?';if(navigator.share)navigator.share({title:'Lagos Run',text:t,url:location.href}).catch(()=>{});else{try{navigator.clipboard.writeText(t+' '+location.href)}catch(e){}toast('Copied! Paste it anywhere')}};

/* ---------- PASSENGERS, FUEL, ROUTES ---------- */
const N=n=>'₦'+Math.round(n).toLocaleString();
function toast(t){const e=$('toast');e.textContent=t;e.style.display='block';setTimeout(()=>e.style.display='none',2600)}
function pickRoute(){route=DEST[Math.floor(Math.random()*DEST.length)];routeStart=dist}
function tick(){fuel-=speed*.006;health=Math.max(0,health-.0008*speed);
 const nl=Math.min(20,1+Math.floor(dist/1500));if(nl!=level){level=nl;setLevel();toast('LEVEL '+level+' - '+STAGE(level));tone(520,.4,'triangle',.15,1040)}
 if(!stopCb&&!paxBusy&&speed>.4){if(health<=0){paxBusy=true;stopCb=()=>breakdown('engine')}else if(Math.random()<.00012*(1+(100-health)/50)){paxBusy=true;stopCb=()=>breakdown('flat')}}
 if(fuel<=0){fuel=0;if(!stopCb&&!paxBusy){paxBusy=true;stopCb=()=>fuelScene(1)}}
 if(fuel<30&&!wantStation&&dist-stationAt>2500)wantStation=true;
 if(carry>0&&dist-routeStart>=1500){earn(carryFare);toast(`Dropped ${carry} at ${route}! +${N(carryFare)}`);carry=0;carryFare=0;pickRoute()}
 else if(carry==0&&dist-routeStart>=2500){pickRoute();toast('New route: '+route)}}
function paxTag(){let b=null,bz=-1e9;for(const r of rows)for(const m of r.m)if(m.userData.kind=='pax'&&m.visible&&m.position.z<-2&&m.position.z>-70&&m.position.z>bz){b=m;bz=m.position.z}
 const t=$('ptag');if(!b){t.style.display='none';return}
 const v=b.position.clone();v.y=2.7;v.project(camera);t.style.display='block';t.style.left=((v.x+1)/2*innerWidth)+'px';t.style.top=((1-v.y)/2*innerHeight)+'px';t.textContent='📍'+b.userData.dest+' '+N(b.userData.offer);t.style.background=b.userData.dest==route?'#2a9d4a':'#555'}
function resume(){paxBusy=false;if(engG)engG.gain.value=.05;$('ctrl').classList.add('on');show(null);running=true}
function paxStop(m){running=false;paxBusy=true;$('ptag').style.display='none';const u=m.userData,ok=u.dest==route,o=u.offer,a1=Math.round(o*1.25/100)*100,a2=Math.round(o*1.5/100)*100;
 const gone=(t,f)=>{m.visible=false;say(t,f,[['Continue','y',resume]])};
 const deal=pr=>{if(!ok){spend(1000);gone(`"Oga I talk say ${u.dest}! Wrong way! You owe me ${N(1000)} for my time."`,'😡')}else if(me.role=='conductor'){const note=[500,1000,2000,5000].find(n=>n>=pr+100)||5000,cg=note-pr,opts=[cg,cg+200,Math.max(100,cg-300)].sort(()=>Math.random()-.5);say(`Passenger pays ${N(note)} for ${N(pr)} fare. Give the change:`,'🎫',opts.map(x=>[N(x),'y',()=>{if(x==cg){carry++;carryFare+=pr;m.visible=false;toast('Correct change! 👥'+carry);resume()}else gone('"Oga that change is wrong! Forget it!"','😠')}]))}else{carry++;carryFare+=pr;m.visible=false;toast('Picked up for '+N(pr)+' 👥'+carry);resume()}};
 const ctr=a=>{const p=Math.max(0,1.05-(a/o-1)*1.7);if(Math.random()<p)deal(a);else gone('"Too much! I go find another danfo!"','😤')};
 say(`"${u.dest}! I go pay ${N(o)}"`+(ok?'':'  (NOT your route: '+route+')'),'🧍🏾',[['Accept '+N(o),'g',()=>deal(o)],['Ask '+N(a1),'y',()=>ctr(a1)],['Ask '+N(a2),'y',()=>ctr(a2)],['Pass','r',()=>{m.visible=false;resume()}]]);show('s-catch')}
function fuelScene(black){running=false;$('ptag').style.display='none';if(engG)engG.gain.value=0;
 const price=black?150:100,need=100-Math.ceil(fuel);
 const list=[10,25,50,need].filter((p,i,a)=>p>0&&p<=need&&a.indexOf(p)==i).filter(p=>bank+cash>=p*price);
 const acts=list.map(p=>[(p==need?'FILL TANK':p+'%')+' - '+N(p*price),'g',()=>{spend(p*price);fuel=Math.min(100,fuel+p);tone(300,.5,'triangle',.1,600);say(black?'"Thank you oga! Drive safe!"':'Attendant: "Thank you! Safe journey, driver!"','😊',[['Drive on 🚕','y',resume]])}]);
 if(fuel<=0){if(!acts.length)acts.push(['Push the danfo home','r',()=>finish('OUT OF FUEL')])}else acts.push(['Leave','y',resume]);
 say((black?'Your fuel don finish! A boy runs come with jerrycan: "Oga I get fuel! '+N(price)+' per 1%"':'Attendant: "Oga welcome! How much fuel you wan buy? '+N(price)+' per 1%"')+'  Money: '+N(bank+cash)+(acts.length==1&&fuel<=0?'  You broke. Hustle harder!':''),'⛽',acts);show('s-catch')}
$('bwalk').onclick=()=>{if(!ch.ent)ch.auto=.035};$('brun').onclick=()=>{if(!ch.ent)ch.auto=.09};
let dip;addEventListener('beforeinstallprompt',e=>{e.preventDefault();dip=e;$('inst').style.display='block'});$('inst').onclick=()=>{if(dip){dip.prompt();$('inst').style.display='none'}};

/* ---------- FRSC CATCH ---------- */
const INSULTS=['Oga, na your papa buy this road?','You dey wear uniform, you no get sense?','Your ticket book na NEPA bill!','Na so you dey collect bribe like this?','Go chop sense, my friend!','Your whistle pass your salary!','Even danfo conductor get better manners!','You be like expired fire extinguisher!'];
const BEGS=['Oga please, I dey hustle 🙏','Officer, na small thing, abeg!','I be student sir, I no get money','God go bless you and your family!','I go buy you pure water sir 🥺'];
function say(txt,fx,acts){$('bub').textContent=txt;$('cfx').textContent=fx;const a=$('cact');a.innerHTML='';acts.forEach(([l,c,f])=>{const b=document.createElement('button');b.className='btn '+c;b.textContent=l;b.onclick=f;a.appendChild(b)})}
function after(t){if(lives>0){inv=performance.now()+2500;resume()}else finish(t)}
function caught(over){running=false;if(engG)engG.gain.value=0;$('ctrl').classList.remove('on');$('ptag').style.display='none';show('s-catch');
 say('FRSC OFFICER: Oga! You hit a car! Park there! Na ₦500 fine!'+(over?' (No more lives, na last warning!)':''),'👮🏾',[['Pay ₦500','g',()=>{spend(500);say('Good. Next time, drive well. Carry on.','👮🏾',[['Continue','y',()=>after('FINED')]])}],['Beg 🙏','y',beg],['Insult 🤬','r',insult]])}
function beg(){say('Choose how you wan beg:','😢',BEGS.map(t=>[t,'ch',()=>{const ok=Math.random()<.5;
 if(ok)say('Hmm... go! Make I no see you again.','👮🏾',[['Continue','y',()=>after('FORGIVEN')]]);
 else{spend(1000);say('Beg finish? Now na ₦1,000!','😤',[['Continue','y',()=>after('FINED DOUBLE')]])}}]))}
function insult(){say('Tap your insult (no voice, only vibes):','🤬',INSULTS.map(t=>[t,'ch',()=>{cash=0;say('You insult me? Enter the vehicle! Police station! They took your cashbox!','🚔',[['Go to cell','r',()=>{show('s-catch');say('Locked up... 5 seconds','🔒',[]);setTimeout(()=>finish('JAILED'),5000)}]])}]))}

async function finish(title){engStop();bank+=cash;cash=0;saveBank();saveG();
 $('hud').style.display='none';$('ctrl').classList.remove('on');const score=Math.floor(dist)+Math.floor(wallet/20),sec=(performance.now()-start0)/1000;
 $('etitle').textContent=title;$('escore').textContent=`${Math.floor(dist)} m | earned ₦${wallet} | Bank ₦${Math.floor(bank).toLocaleString()}`+(bank<=0?' | You are broke! Hustle harder!':'');
 lastScore=score;try{await fetch('/api/score',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name:nick,score,seconds:sec})})}catch(e){}
 await boards();show('s-end')}
async function boards(){try{const r=await(await fetch('/api/leaderboard')).json();lastDay=r.day;const row=s=>`<li>${esc(s.name)} - ${s.score}</li>`;$('daily').innerHTML=r.daily.slice(0,8).map(row).join('')||'<li>Be first</li>';$('all').innerHTML=r.allTime.slice(0,8).map(row).join('')||'<li>Be first</li>';$('daily2').innerHTML=$('daily').innerHTML;$('all2').innerHTML=$('all').innerHTML}catch(e){lastDay=new Date().toISOString().slice(0,10)}}

/* ---------- FLOW ---------- */
function cutscene(){
 rows.forEach(r=>{r.m.forEach(m=>scene.remove(m));r.m=[]});copCar.visible=false;
 swapCar();player.position.set(0,0,0);player.rotation.set(0,0,0);player.visible=true;
 if(char)scene.remove(char);char=makeChar(spec());scene.add(char);
 ch={x:-2.4,z:9,tx:-2.4,tz:9,ent:0};char.position.set(ch.x,0,ch.z);char.rotation.y=0;char.visible=true;char.scale.setScalar(1);
 camera.fov=60;camera.position.set(0,5.2,15.5);camera.lookAt(0,1.2,-3);camera.updateProjectionMatrix();
 $('hud').style.display='none';$('ctrl').classList.remove('on');
 $('cmsg').textContent='Swipe UP to walk to your danfo. Swipe left/right to steer.';$('drive').style.display='none';
 $('wr').style.display='flex';show('s-cut');introOn=true}
function introStep(now){if(!char)return;
 if(!ch.ent){if(ch.auto){ch.z-=ch.auto;ch.x+=(-2.4-ch.x)*.1;moving=true}else{ch.z+=(ch.tz-ch.z)*.08;ch.x+=(ch.tx-ch.x)*.1;moving=Math.abs(ch.tz-ch.z)>.05||Math.abs(ch.tx-ch.x)>.05}char.position.set(ch.x,0,ch.z);if(ch.z<3.4)enterCar()}
 const u=char.userData,s=moving?Math.sin(now/(ch.auto>.06?70:110))*.7:0;u.legL.rotation.x=s;u.legR.rotation.x=-s;u.armL.rotation.x=-s;u.armR.rotation.x=s;
 player.position.x=shake?Math.sin(now/30)*.04:0}
async function tw(x1,z1,ms){const x0=ch.x,z0=ch.z,t0=performance.now();char.rotation.y=Math.atan2(-(x1-x0),-(z1-z0));
 for(;;){await sleep(16);const k=Math.min(1,(performance.now()-t0)/ms);ch.x=x0+(x1-x0)*k;ch.z=z0+(z1-z0)*k;char.position.set(ch.x,0,ch.z);if(k>=1)break}}
async function enterCar(){ch.ent=1;moving=true;$('cmsg').textContent='';$('wr').style.display='none';
 await tw(-2.4,2.8,500);await tw(-1.5,-.4,700);char.rotation.y=-Math.PI/2;moving=false;await sleep(200);
 for(let k=1;k>0;k-=.1){char.scale.setScalar(k);char.position.x=-1.5+(1-k)*.8;await sleep(25)}
 char.visible=false;$('cmsg').textContent='Starting engine...';crank();shake=true;await sleep(1700);shake=false;
 $('cmsg').textContent='Ready, '+esc(nick)+'!';$('drive').style.display='block'}
$('drive').onclick=async()=>{AC();
 if(window.DeviceOrientationEvent&&typeof DeviceOrientationEvent.requestPermission=='function'){try{await DeviceOrientationEvent.requestPermission()}catch(e){}}
 begin()};
addEventListener('deviceorientation',e=>{if(e.gamma==null)return;if(!tiltOn&&running&&SET.steer=='tilt'&&!window._tiltOff)tiltOn=true;if(running&&tiltOn){targetX=Math.max(-4,Math.min(4,e.gamma/22*4))}});
function introMove(dx,dy){if(!introOn||ch.ent)return;if(dy<0&&Math.abs(dy)>=Math.abs(dx))ch.tz=Math.max(2,ch.tz-3.2);else if(dx)ch.tx=Math.max(-3.8,Math.min(3.8,ch.tx+(dx>0?1.4:-1.4)))}
function move(d){if(introOn){introMove(d,0);return}if(!running)return;tiltOn=false;window._tiltOff=true;lane=Math.max(0,Math.min(2,Math.round((targetX+3)/3)+d));targetX=LANES[lane]}
addEventListener('keydown',e=>{if(e.key=='h'||e.key=='H')honk();if(['ArrowUp','w','W'].includes(e.key)){introMove(0,-1);gas=1}if(['ArrowDown','s','S',' '].includes(e.key))brake=1;if(['ArrowLeft','a','A'].includes(e.key)){if(SET.steer=='wheel'&&running)keyS=-1;else move(-1)}if(['ArrowRight','d','D'].includes(e.key)){if(SET.steer=='wheel'&&running)keyS=1;else move(1)}});
addEventListener('keyup',e=>{if(['ArrowLeft','a','A','ArrowRight','d','D'].includes(e.key))keyS=0;if(['ArrowUp','w','W'].includes(e.key))gas=0;if(['ArrowDown','s','S',' '].includes(e.key))brake=0});
addEventListener('contextmenu',e=>e.preventDefault());
let tx=null,ty=null,tid=null;
addEventListener('touchstart',e=>{if(e.target.closest&&e.target.closest('.ped,#wheel'))return;const t=e.changedTouches[0];tx=t.clientX;ty=t.clientY;tid=t.identifier});
addEventListener('touchend',e=>{if(tx==null)return;const t=[...e.changedTouches].find(q=>q.identifier==tid);if(!t)return;const dx=t.clientX-tx,dy=t.clientY-ty;tx=null;
 if(introOn){if(Math.abs(dx)>25||Math.abs(dy)>25)introMove(Math.abs(dx)>25?dx:0,dy);return}
 if(Math.abs(dx)>40&&SET.steer!='wheel')move(dx>0?1:-1)});
const hold=(id,f)=>{const e=$(id);e.addEventListener('pointerdown',v=>{v.preventDefault();try{e.setPointerCapture(v.pointerId)}catch(x){}f(1)});for(const t of['pointerup','pointercancel','lostpointercapture'])e.addEventListener(t,()=>f(0))};
hold('acc',v=>gas=v);hold('brk',v=>brake=v);
const wEl=$('wheel');let wLast=0;
const wAng=v=>{const r=wEl.getBoundingClientRect();return Math.atan2(v.clientY-(r.top+r.height/2),v.clientX-(r.left+r.width/2))};
wEl.addEventListener('pointerdown',v=>{v.preventDefault();const rc=wEl.getBoundingClientRect();if(Math.hypot(v.clientX-(rc.left+rc.width/2),v.clientY-(rc.top+rc.height/2))<rc.width*.2){honk();return}try{wEl.setPointerCapture(v.pointerId)}catch(x){}wheelDrag=true;wLast=wAng(v)});
wEl.addEventListener('pointermove',v=>{if(!wheelDrag)return;const a=wAng(v);let d=a-wLast;if(d>Math.PI)d-=2*Math.PI;if(d<-Math.PI)d+=2*Math.PI;wLast=a;wheelA=Math.max(-100,Math.min(100,wheelA+d*180/Math.PI))});
for(const t of['pointerup','pointercancel','lostpointercapture'])wEl.addEventListener(t,()=>{wheelDrag=false});
function wheelStep(){if(!wheelDrag){wheelA*=.82;if(Math.abs(wheelA)<.4)wheelA=0}$('wsvg').style.transform='rotate('+wheelA+'deg)'}

$('go1').onclick=async()=>{const n=$('nick').value.trim().replace(/[^\w \-]/g,'').slice(0,14);if(!n){$('err').textContent='Enter a nickname';return}
 try{const r=await fetch('/api/signup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({nickname:n,email:$('email').value})});if(!r.ok){$('err').textContent=(await r.json()).error;return}}catch(e){}
 nick=n;localStorage.setItem('lr_nick',n);if(localStorage.getItem('lr_bank')==null){bank=500000;saveBank()}if(localStorage.getItem('lr_me2'))goHome();else{drawOpts();show('s-av')}};
$('go2').onclick=()=>{localStorage.setItem('lr_me2',JSON.stringify(me));goHome()};
$('again').onclick=cutscene;
$('redo').onclick=()=>{drawOpts();show('s-av')};
function goHome(){$('hwho').textContent='Welcome, '+nick;$('hbank').textContent='Bank '+N(bank);$('hav2').innerHTML=portrait(me);show('s-home')}
function go(x){if(x=='home')goHome();else if(x=='play'){if(localStorage.getItem('lr_seen'))cutscene();else show('s-how')}else if(x=='lb'){boards();show('s-lb')}else if(x=='how')show('s-how');else if(x=='set'){drawSet();show('s-set')}else if(x=='gar'){drawGarage();show('s-gar')}else if(x=='av'){drawOpts();show('s-av')}else if(x=='out'){localStorage.removeItem('lr_nick');nick='';$('nick').value='';show('s-sign')}}
document.querySelectorAll('[data-go]').forEach(b=>b.onclick=()=>{$('drawer').style.display='none';go(b.dataset.go)});
$('burger').onclick=()=>{$('dwho').textContent=nick;$('drawer').style.display='block'};
$('drawer').onclick=e=>{if(e.target.id=='drawer')$('drawer').style.display='none'};
$('howgo').onclick=()=>{localStorage.setItem('lr_seen','1');cutscene()};
let SET={layout:'split',steer:'wheel'};try{Object.assign(SET,JSON.parse(localStorage.getItem('lr_set')||'{}'))}catch(e){}
const LAYOUTS=[['split','Brake left | Gas right'],['flip','Gas left | Brake right'],['stackR','Gas above Brake (right side)'],['stackL','Gas above Brake (left side)']];
function applyLayout(){const a=$('acc'),b=$('brk'),w=$('wheel'),L=SET.layout,B1='calc(env(safe-area-inset-bottom,0px) + 16px)',B2='calc(env(safe-area-inset-bottom,0px) + 118px)';
 const S=Math.max(100,Math.min(160,innerWidth-2*106-8)),S2=Math.max(100,Math.min(160,innerWidth-150));
 const C=me.role=='conductor';for(const e of[a,b])e.style.display=C?'none':'block';$('callb').style.display=C?'block':'none';w.style.display=(!C&&SET.steer=='wheel')?'block':'none';w.style.bottom=B1;w.style.left='auto';w.style.right='auto';w.style.width=w.style.height=S+'px';
 for(const e of[a,b]){e.style.left='auto';e.style.right='auto';e.style.bottom=B1}
 if(L=='split'||L=='flip')w.style.left='calc(50% - '+(S/2)+'px)';
 if(L=='split'){b.style.left='14px';a.style.right='14px'}
 else if(L=='flip'){a.style.left='14px';b.style.right='14px'}
 else if(L=='stackR'){a.style.right='14px';b.style.right='14px';a.style.bottom=B2;w.style.left='14px';w.style.width=w.style.height=S2+'px'}
 else{a.style.left='14px';b.style.left='14px';a.style.bottom=B2;w.style.right='14px';w.style.width=w.style.height=S2+'px'}}
const saveSet=()=>{localStorage.setItem('lr_set',JSON.stringify(SET));applyLayout()};
function drawSet(){const b=$('lay');b.innerHTML='';LAYOUTS.forEach(([k,l])=>{const x=document.createElement('button');x.className='ch'+(SET.layout==k?' sel':'');x.textContent=l;x.style.fontSize='17px';x.onclick=()=>{SET.layout=k;saveSet();drawSet()};b.appendChild(x)});
 const m=$('stm');m.innerHTML='';[['wheel','🎡 Steering wheel'],['tilt','📱 Tilt phone'],['swipe','👆 Swipe screen']].forEach(([k,l])=>{const x=document.createElement('button');x.className='ch'+(SET.steer==k?' sel':'');x.textContent=l;x.style.fontSize='17px';x.onclick=()=>{SET.steer=k;saveSet();drawSet()};m.appendChild(x)})}
applyLayout();
addEventListener('resize',applyLayout);load();init3d();boards();if('serviceWorker'in navigator)navigator.serviceWorker.register('/sw.js').catch(()=>{});
if(nick){$('nick').value=nick;goHome()}