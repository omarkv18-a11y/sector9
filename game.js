const C=document.getElementById('gl'),MM=document.getElementById('mm'),MX=MM.getContext('2d');
const DEF_UP={hp:0,sh:0,dmg:0,spd:0,mag:0,greed:0,emp:0,regen:0};
let SAVE=JSON.parse(localStorage.getItem('sec9_v2')||'null')||{coins:250,wins:0,kills:0,guns:['g0'],eqGun:'g0',chars:['c0'],eqChar:'c0',up:{...DEF_UP},ach:[]};
SAVE.up=Object.assign({...DEF_UP},SAVE.up);SAVE.kills=SAVE.kills||0;
function save(){localStorage.setItem('sec9_v2',JSON.stringify(SAVE));if(SAVE.coins>=10000)unlockAch('rich');if(SAVE.wins>=10)unlockAch('w10');if(SAVE.kills>=50)unlockAch('kill50');}
function unlockAch(id){if(SAVE.ach.includes(id))return;const a=ACHS.find(x=>x.id===id);if(!a)return;SAVE.ach.push(id);SAVE.coins+=a.rew;save();const t=document.getElementById('toast');t.textContent=`🏆 Достижение: ${a.name} (+${a.rew}💰)`;t.style.display='block';setTimeout(()=>t.style.display='none',3200);}

let ysdk=null,actx=null,run=false,paused=false,termOpen=false,wi=0,mode='camp',diffObj=DIFFS[2],M=[],px=1.5,pz=1.5,py=1.08,vy=0,jumps=0,yaw=0,tYaw=0,pitch=0,tPitch=0,hp=100,maxHp=100,sh=0,maxSh=100,emp=0,shootCd=0,recoil=0,tpCd=0,beaconT=0,gTimer=120,wave=1,streak=0,streakT=0,carry=false,qGen=false,qRid=false,qTest=false,tgt=null,tm=0,walkT=0,kd={},sens=5.5,baseSpd=6.2,lastT=performance.now();
if(window.YaGames)YaGames.init().then(y=>{ysdk=y;y.features?.LoadingAPI?.ready();y.adv?.showBannerAdv?.();}).catch(()=>{});
function gpStart(){ysdk?.features?.GameplayAPI?.start?.();}
function gpStop(){ysdk?.features?.GameplayAPI?.stop?.();}
function beep(f,d,t='sine',v=0.1){if(!actx)return;const o=actx.createOscillator(),g=actx.createGain();o.type=t;o.frequency.value=f;g.gain.setValueAtTime(v,actx.currentTime);g.gain.exponentialRampToValueAtTime(0.001,actx.currentTime+d);o.connect(g);g.connect(actx.destination);o.start();o.stop(actx.currentTime+d);}

const R=new THREE.WebGLRenderer({canvas:C,antialias:false,powerPreference:'high-performance'});R.setPixelRatio(1);R.setSize(innerWidth,innerHeight);
const S=new THREE.Scene(),CAM=new THREE.PerspectiveCamera(75,innerWidth/innerHeight,0.1,55);CAM.rotation.order='YXZ';S.add(CAM);
addEventListener('resize',()=>{CAM.aspect=innerWidth/innerHeight;CAM.updateProjectionMatrix();R.setSize(innerWidth,innerHeight);});

// 3D Руки + 3D Пушка
const HANDS=new THREE.Group();CAM.add(HANDS);
const armM=new THREE.MeshPhongMaterial({color:0x334155,shininess:80}),gloveM=new THREE.MeshPhongMaterial({color:0x0f172a,shininess:100}),bandM=new THREE.MeshBasicMaterial({color:0x38bdf8});
function mkArm(side){const g=new THREE.Group(),arm=new THREE.Mesh(new THREE.BoxGeometry(0.1,0.1,0.42),armM),palm=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.09,0.14),gloveM),band=new THREE.Mesh(new THREE.BoxGeometry(0.12,0.035,0.07),bandM);
palm.position.set(0,0,-0.24);band.position.set(0,0.04,-0.13);g.add(arm,palm,band);g.position.set(side*0.32,-0.27,-0.32);g.rotation.set(0.12,-side*0.12,0);return g;}
const armL=mkArm(-1),armR=mkArm(1);HANDS.add(armL,armR);
const gunMesh=new THREE.Group(),gunBody=new THREE.Mesh(new THREE.BoxGeometry(0.08,0.11,0.34),new THREE.MeshPhongMaterial({color:0x1e293b,shininess:100})),gunCore=new THREE.Mesh(new THREE.BoxGeometry(0.09,0.04,0.22),new THREE.MeshBasicMaterial({color:0x38bdf8}));
gunCore.position.y=0.04;gunMesh.add(gunBody,gunCore);gunMesh.position.set(0,0.06,-0.34);armR.add(gunMesh);
const handCore=new THREE.Mesh(new THREE.OctahedronGeometry(0.085,0),new THREE.MeshBasicMaterial({color:0x38bdf8}));handCore.position.set(0,0.1,-0.26);handCore.visible=false;armL.add(handCore);
CAM.add(new THREE.PointLight(0xffffff,1.55,15));

function equipGunVisual(){const gn=GUNS.find(x=>x.id===SAVE.eqGun)||GUNS[0];gunCore.material.color.setHex(gn.col);gunBody.scale.set(gn.scale,1,gn.scale);}
function cycleGun(dir){if(SAVE.guns.length<2)return;const idx=SAVE.guns.indexOf(SAVE.eqGun);SAVE.eqGun=SAVE.guns[(idx+dir+SAVE.guns.length)%SAVE.guns.length];save();equipGunVisual();beep(620,0.08);}

document.getElementById('diffSel').innerHTML=DIFFS.map((d,i)=>`<option value="${d.id}" ${i===2?'selected':''}>${d.name}</option>`).join('');
document.getElementById('worldSel').innerHTML=WORLDS.map((w,i)=>`<option value="${i}">${w.name}</option>`).join('');

function showTab(t,el){['Play','Guns','Chars','Up','Ach'].forEach(x=>document.getElementById('tab'+x).style.display=x===t?'block':'none');if(el){document.querySelectorAll('.tab').forEach(b=>b.classList.remove('act'));el.classList.add('act');}renderLobby();}
function claimBonus(){SAVE.coins+=200;save();document.getElementById('bonusBtn').disabled=true;document.getElementById('bonusBtn').textContent='✅ Получено';renderLobby();}
function rewardCoins(){const ok=()=>{SAVE.coins+=500;save();renderLobby();beep(880,0.3);};if(ysdk?.adv?.showRewardedVideo)ysdk.adv.showRewardedVideo({callbacks:{onRewarded:ok}});else ok();}
function buyGun(id){const g=GUNS.find(x=>x.id===id);if(SAVE.guns.includes(id))SAVE.eqGun=id;else if(SAVE.coins>=g.price){SAVE.coins-=g.price;SAVE.guns.push(id);SAVE.eqGun=id;beep(700,0.2);}save();renderLobby();}
function buyChar(id){const c=CHARS.find(x=>x.id===id);if(SAVE.chars.includes(id))SAVE.eqChar=id;else if(SAVE.coins>=c.price){SAVE.coins-=c.price;SAVE.chars.push(id);SAVE.eqChar=id;beep(700,0.2);}save();renderLobby();}
function buyUp(k){const u=UPGRADES.find(x=>x.k===k),lv=SAVE.up[k],cost=Math.round(u.base*Math.pow(u.mult,lv));if(SAVE.coins>=cost&&lv<25){SAVE.coins-=cost;SAVE.up[k]++;save();beep(750,0.2);renderLobby();}}
function renderLobby(){
document.getElementById('lCoins').textContent='💰 '+SAVE.coins.toLocaleString('ru-RU');
document.getElementById('lRank').textContent=`Ранг: ${SAVE.wins>=25?'Бог Сектора':SAVE.wins>=10?'Легенда':SAVE.wins>=3?'Мастер':'Исследователь'} | Побед: ${SAVE.wins} | Убийств: ${SAVE.kills} | Пушек: ${SAVE.guns.length}/100 | Перс: ${SAVE.chars.length}/120`;
const gQ=(document.getElementById('gunSearch')?.value||'').toLowerCase();
document.getElementById('gunsGrid').innerHTML=GUNS.filter(g=>g.name.toLowerCase().includes(gQ)||g.rar[0].toLowerCase().includes(gQ)).map(g=>{
  const own=SAVE.guns.includes(g.id),eq=SAVE.eqGun===g.id;
  return`<div class="item ${eq?'eq':''}"><span class="rar" style="color:${g.rar[1]}">${g.rar[0]}</span><b>🔫 ${g.name}</b><span style="font-size:12px;color:#94a3b8">Урон: ${g.dmg*g.pel} (${g.pel}x) | Скорость: ${(1/g.cd).toFixed(1)}/с</span><button class="btn ${eq?'g':own?'':'y'}" onclick="buyGun('${g.id}')">${eq?'Выбрано':own?'Взять':g.price.toLocaleString('ru-RU')+'💰'}</button></div>`;
}).join('');
const cQ=(document.getElementById('charSearch')?.value||'').toLowerCase();
document.getElementById('charsGrid').innerHTML=CHARS.filter(c=>c.name.toLowerCase().includes(cQ)||c.rar[0].toLowerCase().includes(cQ)||c.perk.label.toLowerCase().includes(cQ)).map(c=>{
  const own=SAVE.chars.includes(c.id),eq=SAVE.eqChar===c.id;
  return`<div class="item ${eq?'eq':''}"><span class="rar" style="color:${c.rar[1]}">${c.rar[0]}</span><b>🦸 ${c.name}</b><span style="font-size:11px;color:#38bdf8">${c.perk.label}</span><span style="font-size:11px;color:#94a3b8">HP: ${c.hp} | Щит: ${c.sh} | Скор: x${c.spd} | Урон: +${c.dmgM}%</span><button class="btn ${eq?'g':own?'':'y'}" onclick="buyChar('${c.id}')">${eq?'Выбран':own?'Выбрать':c.price.toLocaleString('ru-RU')+'💰'}</button></div>`;
}).join('');
document.getElementById('tabUp').innerHTML=UPGRADES.map(u=>{const lv=SAVE.up[u.k],cost=Math.round(u.base*Math.pow(u.mult,lv));return`<div class="item"><b>${u.name}</b><span style="font-size:12px;color:#38bdf8">${u.step} за уровень</span><span>Уровень: <b>${lv}/25</b></span><button class="btn y" onclick="buyUp('${u.k}')">${lv>=25?'МАКС (25)':cost.toLocaleString('ru-RU')+'💰'}</button></div>`;}).join('');
document.getElementById('tabAch').innerHTML=ACHS.map(a=>{const ok=SAVE.ach.includes(a.id);return`<div class="item ${ok?'eq':''}"><b>${ok?'✅':'🔒'} ${a.name}</b><span style="font-size:12px;color:#94a3b8">${a.desc}</span><span style="color:#facc15;font-weight:700">+${a.rew}💰</span></div>`;}).join('');}
renderLobby();

let worldGrp=new THREE.Group(),mons=[],chests=[],meds=[],bullets=[],eBullets=[],drops=[],parts=[],tps=[],coreMesh=null,genMesh=null,doorMesh=null,beaconBeam=null;S.add(worldGrp);
function spawnExplosion(x,y,z,col,cnt=14){for(let i=0;i<cnt;i++){const m=new THREE.Mesh(new THREE.BoxGeometry(0.11,0.11,0.11),new THREE.MeshBasicMaterial({color:col}));m.position.set(x,y,z);worldGrp.add(m);parts.push({m,vx:(Math.random()-0.5)*7,vy:Math.random()*5+1,vz:(Math.random()-0.5)*7,life:0.55});}}

function buildWorld(idx){wi=idx;kd={};const W=WORLDS[wi],B=W.bio,ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0];
bandM.color.setHex(ch.glove);equipGunVisual();
M=W.map.map(r=>r.split('').map(Number));px=W.sx;pz=W.sz0;py=1.08;vy=0;jumps=0;yaw=tYaw=0;pitch=tPitch=0;carry=false;handCore.visible=false;qGen=qRid=qTest=false;genMesh=null;doorMesh=null;
maxHp=ch.hp+SAVE.up.hp*30;hp=maxHp;maxSh=ch.sh+SAVE.up.sh*20;sh=maxSh;emp=0;beaconT=0;gTimer=120;wave=1;streak=0;streakT=0;
S.remove(worldGrp);worldGrp=new THREE.Group();S.add(worldGrp);S.background=new THREE.Color(B.fog);S.fog=new THREE.FogExp2(B.fog,0.062);
worldGrp.add(new THREE.AmbientLight(0xffffff,0.85),new THREE.HemisphereLight(0xffffff,B.fog,0.9));
const mw=M[0].length,mh=M.length,fl=new THREE.Mesh(new THREE.PlaneGeometry(mw,mh),new THREE.MeshPhongMaterial({map:B.floor,shininess:70}));B.floor.repeat.set(mw,mh);fl.rotation.x=-Math.PI/2;fl.position.set(mw/2,0,mh/2);worldGrp.add(fl);
const cl=new THREE.Mesh(new THREE.PlaneGeometry(mw,mh),new THREE.MeshBasicMaterial({map:B.ceil}));B.ceil.repeat.set(mw,mh);cl.rotation.x=Math.PI/2;cl.position.set(mw/2,2.2,mh/2);worldGrp.add(cl);
const wMat=new THREE.MeshPhongMaterial({map:B.wall,shininess:65}),boxG=new THREE.BoxGeometry(1,2.2,1);tps=[];
for(let z=0;z<mh;z++)for(let x=0;x<mw;x++){const v=M[z][x];if(v===1){const m=new THREE.Mesh(boxG,wMat);m.position.set(x+0.5,1.1,z+0.5);worldGrp.add(m);}
else if(v===8){const p=new THREE.Mesh(new THREE.CylinderGeometry(0.42,0.42,0.08,16),new THREE.MeshBasicMaterial({color:0x06b6d4}));p.position.set(x+0.5,0.04,z+0.5);worldGrp.add(p);tps.push({x:x+0.5,z:z+0.5});}
else if(v>1&&mode==='camp'){const col=v===3?0xef4444:v===4?0x0284c7:v===5?0x9333ea:0xef4444;const m=new THREE.Mesh(boxG,new THREE.MeshPhongMaterial({color:col,emissive:col,emissiveIntensity:0.6}));m.position.set(x+0.5,1.1,z+0.5);worldGrp.add(m);if(v===3)genMesh=m;if(v===6)doorMesh=m;}}
coreMesh=new THREE.Mesh(new THREE.OctahedronGeometry(0.28,0),new THREE.MeshPhongMaterial({color:0x38bdf8,emissive:0x0284c7,emissiveIntensity:1.6}));coreMesh.position.set(W.cx,0.8,W.cz);coreMesh.visible=(mode==='camp');worldGrp.add(coreMesh);
beaconBeam=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,18,12),new THREE.MeshBasicMaterial({color:0x38bdf8,transparent:true,opacity:0.65}));beaconBeam.visible=false;worldGrp.add(beaconBeam);
meds=W.meds.map(o=>{const m=new THREE.Mesh(new THREE.BoxGeometry(0.38,0.28,0.38),new THREE.MeshPhongMaterial({color:0x22c55e,emissive:0x16a34a,emissiveIntensity:1.2}));m.position.set(o.x,0.6,o.z);worldGrp.add(m);return{m,x:o.x,z:o.z,on:true};});
chests=W.chests.map(o=>{const g=new THREE.Group(),base=new THREE.Mesh(new THREE.BoxGeometry(0.55,0.3,0.4),new THREE.MeshPhongMaterial({color:0x78350f})),lid=new THREE.Mesh(new THREE.BoxGeometry(0.57,0.14,0.42),new THREE.MeshPhongMaterial({color:0xfacc15}));lid.position.y=0.22;g.add(base,lid);g.position.set(o.x,0.15,o.z);worldGrp.add(g);return{g,lid,x:o.x,z:o.z,open:false};});
bullets=[];eBullets=[];drops=[];parts=[];mons=[];const wScale=1+wi*0.24;
if(mode==='camp'||mode==='surv')W.mons.forEach(o=>spawnMon(o.x,o.z,o.kind,wScale));
document.getElementById('wName').textContent=W.name;document.getElementById('bossBox').style.display='none';}

function spawnMon(x,z,kind,wScale){const isBoss=kind===2,isElite=kind===1,g=new THREE.Group(),sc=isBoss?1.55:isElite?1.2:1;
const body=new THREE.Mesh(new THREE.ConeGeometry(0.35*sc,1.15*sc,6),new THREE.MeshPhongMaterial({color:isBoss?0x450a0a:isElite?0x311042:0x18181b,shininess:100}));
const head=new THREE.Mesh(new THREE.OctahedronGeometry(0.26*sc,0),new THREE.MeshBasicMaterial({color:isBoss?0xfacc15:isElite?0xc084fc:0xef4444}));
const ring=new THREE.Mesh(new THREE.TorusGeometry(0.45*sc,0.035,8,24),new THREE.MeshBasicMaterial({color:isBoss?0xef4444:isElite?0xa855f7:0xf97316}));
body.position.y=0.65*sc;head.position.y=1.4*sc;ring.position.y=1.0*sc;ring.rotation.x=Math.PI/2;g.add(body,head,ring);g.position.set(x,0,z);worldGrp.add(g);
const baseHp=isBoss?520:isElite?210:120;
const mhp=Math.round(baseHp*wScale*diffObj.hpM);
mons.push({g,ring,head,x,z,kind,b:isBoss,hp:mhp,max:mhp,st:0,fireCd:1.2+Math.random()*1.5});}

function startGame(){if(!actx)actx=new(AudioContext||webkitAudioContext)();mode=document.getElementById('modeSel').value;diffObj=DIFFS.find(x=>x.id===document.getElementById('diffSel').value)||DIFFS[2];wi=+document.getElementById('worldSel').value;
document.getElementById('lobbyM').style.display='none';document.getElementById('endM').style.display='none';buildWorld(wi);run=true;paused=false;lastT=performance.now();gpStart();C.requestPointerLock?.();}
function openPause(){if(!run||termOpen)return;paused=true;kd={};gpStop();document.getElementById('pauseM').style.display='flex';if(document.pointerLockElement===C)document.exitPointerLock?.();}
function resumeGame(){paused=false;kd={};document.getElementById('pauseM').style.display='none';lastT=performance.now();gpStart();C.requestPointerLock?.();}
function toLobby(){run=false;paused=false;termOpen=false;kd={};gpStop();document.getElementById('pauseM').style.display='none';document.getElementById('endM').style.display='none';document.getElementById('termM').style.display='none';document.getElementById('lobbyM').style.display='flex';if(document.pointerLockElement===C)document.exitPointerLock?.();renderLobby();}

C.addEventListener('mousedown',e=>{if(!run||paused||termOpen)return;if(document.pointerLockElement!==C)C.requestPointerLock?.();if(e.button===0)shoot();});
addEventListener('wheel',e=>{if(run&&!paused&&!termOpen)cycleGun(e.deltaY>0?1:-1);});
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement!==C&&run&&!paused&&!termOpen)openPause();});
addEventListener('mousemove',e=>{if(run&&!paused&&!termOpen&&(document.pointerLockElement===C||e.buttons===1)){tYaw-=e.movementX*(0.0013*sens);tPitch=Math.max(-0.65,Math.min(0.65,tPitch-e.movementY*(0.001*sens)));}});
addEventListener('keydown',e=>{kd[e.code]=1;if(e.code==='Escape'){if(termOpen)closeTerm();else if(run)(paused?resumeGame():openPause());}
if(!run||paused||termOpen)return;if(e.code==='KeyF'||e.code==='KeyE')interact();if(e.code==='KeyQ')fireEmp();if(e.code==='KeyV'){beaconT=4.5;beep(760,0.2);}
if(e.code==='Space'&&jumps<2){vy=5.1;jumps++;beep(340,0.08);}
if(e.code==='KeyZ'||e.code==='BracketLeft')cycleGun(-1);if(e.code==='KeyX'||e.code==='BracketRight')cycleGun(1);
if(e.code.startsWith('Digit')){const idx=+e.code[5]-1;if(SAVE.guns[idx]){SAVE.eqGun=SAVE.guns[idx];save();equipGunVisual();}}});
addEventListener('keyup',e=>kd[e.code]=0);

function shoot(){if(shootCd>0)return;const gn=GUNS.find(x=>x.id===SAVE.eqGun)||GUNS[0],ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0];
shootCd=ch.perk.id==='fury'?gn.cd*0.75:gn.cd;recoil=1;beep(460-(gn.num%10)*20,0.1,'sawtooth',0.1);
const dmgMult=(1+SAVE.up.dmg*0.18)*(1+ch.dmgM/100);
for(let i=0;i<gn.pel;i++){const ay=yaw+(Math.random()-0.5)*gn.spr,ap=pitch+(Math.random()-0.5)*gn.spr*0.5;
const crit=(ch.perk.id==='crit'&&Math.random()<0.25)?2:1;
const mesh=new THREE.Mesh(new THREE.SphereGeometry(crit>1?0.09:0.06,6,6),new THREE.MeshBasicMaterial({color:crit>1?0xfacc15:gn.col}));
mesh.position.set(px-Math.sin(ay)*0.4,py-0.05,pz-Math.cos(ay)*0.4);worldGrp.add(mesh);
bullets.push({mesh,vx:-Math.sin(ay)*Math.cos(ap)*26,vy:Math.sin(ap)*26,vz:-Math.cos(ay)*Math.cos(ap)*26,dmg:Math.round(gn.dmg*dmgMult*crit),life:1.3});}}

function fireEmp(){if(emp>0)return;const ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0];emp=Math.max(0.8,ch.empCd*(1-SAVE.up.emp*0.04));beep(240,0.35,'sawtooth',0.2);mons.forEach(m=>{if(Math.hypot(m.x-px,m.z-pz)<6.5)m.st=3.5;});}
function closeTerm(){termOpen=false;paused=false;kd={};document.getElementById('termM').style.display='none';lastT=performance.now();gpStart();C.requestPointerLock?.();}
function openRiddle(){termOpen=true;paused=true;kd={};gpStop();document.exitPointerLock?.();const r=WORLDS[wi].rid;document.getElementById('tTitle').textContent='ТЕРМИНАЛ ШИФРА';document.getElementById('tText').textContent=r.q;
document.getElementById('tBody').innerHTML='<input type="text" id="rIn" placeholder="Введи ответ..."><br><button class="btn" onclick="checkRid()">ОТПРАВИТЬ</button>';document.getElementById('termM').style.display='flex';setTimeout(()=>document.getElementById('rIn')?.focus(),50);}
function checkRid(){const v=document.getElementById('rIn').value.trim().toLowerCase();if(WORLDS[wi].rid.a.includes(v)){qRid=true;beep(700,0.2);closeTerm();}else{beep(120,0.3,'square',0.2);document.getElementById('rIn').style.borderColor='#ef4444';}}
let qStep=0,qPool=[];function openQuiz(){termOpen=true;paused=true;kd={};gpStop();document.exitPointerLock?.();qStep=0;qPool=[...QUIZ].sort(()=>Math.random()-0.5).slice(0,3);renderQuiz();}
function renderQuiz(){const cur=qPool[qStep];document.getElementById('tTitle').textContent=`ТЕСТ ДОСТУПА (${qStep+1} из 3)`;document.getElementById('tText').textContent=cur.q;
document.getElementById('tBody').innerHTML=cur.o.map((o,i)=>`<button class="btn" style="display:block;width:100%" onclick="ansQuiz(${i})">${o}</button>`).join('');document.getElementById('termM').style.display='flex';}
function ansQuiz(i){if(i===qPool[qStep].c){beep(620,0.15);qStep++;if(qStep>=3){qTest=true;beep(880,0.3);closeTerm();}else renderQuiz();}else{beep(110,0.3,'square',0.2);openQuiz();}}

function coinMult(){const ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0];return diffObj.rew*ch.goldM*(ch.perk.id==='rich'?1.35:1)*(1+SAVE.up.greed*0.18)*(1+wi*0.14);}
function interact(){if(!tgt)return;if(tgt.open===false){tgt.open=true;tgt.lid.rotation.x=-1.1;tgt.lid.position.z=-0.16;spawnExplosion(tgt.x,0.4,tgt.z,0xfacc15,12);
const gain=Math.round((80+Math.floor(Math.random()*70))*coinMult());SAVE.coins+=gain;sh=Math.min(maxSh,sh+35);hp=Math.min(maxHp,hp+30);save();unlockAch('chest1');beep(820,0.25);}
else if(tgt==='core'){coreMesh.visible=false;carry=true;handCore.visible=true;beep(540,0.15);}
else if(tgt.on===true){tgt.on=false;tgt.m.visible=false;hp=Math.min(maxHp,hp+65);beep(660,0.15);}
else if(tgt===3&&carry&&!qGen){carry=false;handCore.visible=false;qGen=true;if(genMesh){genMesh.material.color.setHex(0x22c55e);genMesh.material.emissive.setHex(0x16a34a);}beep(780,0.3);}
else if(tgt===4&&!qRid)openRiddle();else if(tgt===5&&!qTest)openQuiz();
else if(tgt===6&&qGen&&qRid&&qTest){SAVE.wins++;const rew=Math.round(350*coinMult());SAVE.coins+=rew;save();unlockAch('win1');beep(950,0.4);if(wi+1<WORLDS.length)buildWorld(wi+1);else finishRun('🏆 ПОБЕДА! ВСЕ 50 МИРОВ ПРОЙДЕНЫ!',`Ты покорил все 50 огромных миров и заработал +${rew}💰!`);}}

function finishRun(title,desc){run=false;kd={};gpStop();document.exitPointerLock?.();document.getElementById('endTitle').textContent=title;document.getElementById('endDesc').textContent=desc;document.getElementById('endM').style.display='flex';}
function isW(x,z){return(M[Math.floor(z)]?.[Math.floor(x)]||0)===1;}
function canM(x,z){const r=0.25;return!isW(x-r,z-r)&&!isW(x+r,z-r)&&!isW(x-r,z+r)&&!isW(x+r,z+r);}
function drawMM(){MX.fillStyle='#020617';MX.fillRect(0,0,152,152);const s=6,ox=76-px*s,oz=76-pz*s;
for(let z=0;z<M.length;z++)for(let x=0;x<M[0].length;x++){const v=M[z][x];MX.fillStyle=v===0?'#1e293b':v===3?'#ef4444':v===4?'#0284c7':v===5?'#9333ea':v===6?'#22c55e':v===8?'#06b6d4':'#475569';MX.fillRect(ox+x*s,oz+z*s,s-0.6,s-0.6);}
if(coreMesh?.visible){MX.fillStyle='#38bdf8';MX.fillRect(ox+coreMesh.position.x*s-3,oz+coreMesh.position.z*s-3,6,6);}
chests.forEach(c=>{if(!c.open){MX.fillStyle='#facc15';MX.fillRect(ox+c.x*s-2.5,oz+c.z*s-2.5,5,5);}});
mons.forEach(m=>{MX.fillStyle=m.b?'#facc15':'#ef4444';MX.beginPath();MX.arc(ox+m.x*s,oz+m.z*s,m.b?4.5:2.8,0,7);MX.fill();});
MX.fillStyle='#fff';MX.beginPath();MX.arc(76,76,3.5,0,7);MX.fill();MX.strokeStyle='#fff';MX.beginPath();MX.moveTo(76,76);MX.lineTo(76-Math.sin(yaw)*12,76-Math.cos(yaw)*12);MX.stroke();}

function takeDamage(raw){const ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0];let dmg=raw*(ch.perk.id==='tank'?0.8:1);if(sh>0){const ab=Math.min(sh,dmg);sh-=ab;dmg-=ab;}hp-=dmg;
const fl=document.getElementById('dmgFlash');fl.style.opacity=1;setTimeout(()=>fl.style.opacity=0,110);
if(hp<=0)finishRun('💀 ТЕБЯ ПОБЕДИЛИ','Карта стала опаснее! Прокачай оружие, броню или возьми нового персонажа в Лобби.');}

function loop(now){requestAnimationFrame(loop);const dt=Math.min(0.05,(now-lastT)/1000);lastT=now;if(!run||paused)return;tm+=dt*2;if(emp>0)emp=Math.max(0,emp-dt);if(shootCd>0)shootCd=Math.max(0,shootCd-dt);if(tpCd>0)tpCd=Math.max(0,tpCd-dt);
if(streakT>0){streakT-=dt;if(streakT<=0){streak=0;document.getElementById('streakBox').style.opacity=0;}}
const ch=CHARS.find(x=>x.id===SAVE.eqChar)||CHARS[0],gn=GUNS.find(x=>x.id===SAVE.eqGun)||GUNS[0];
if(SAVE.up.regen>0&&hp<maxHp)hp=Math.min(maxHp,hp+SAVE.up.regen*1.5*dt);
if(ch.perk.id==='shreg'&&sh<maxSh)sh=Math.min(maxSh,sh+3*dt);

// Луч-маяк [V] указывает на энергоядро или выход
if(beaconT>0){beaconT-=dt;beaconBeam.visible=true;const W=WORLDS[wi];let bx=W.cx,bz=W.cz;
if(!coreMesh?.visible){for(let z=0;z<M.length;z++)for(let x=0;x<M[0].length;x++){if((!qGen&&M[z][x]===3)||(!qRid&&M[z][x]===4)||(!qTest&&M[z][x]===5)||(qGen&&qRid&&qTest&&M[z][x]===6)){bx=x+0.5;bz=z+0.5;}}}
beaconBeam.position.set(bx,9,bz);beaconBeam.rotation.y=tm*3;}else if(beaconBeam)beaconBeam.visible=false;

if(mode==='gold'){gTimer-=dt;document.getElementById('timerHud').textContent='⏱️ '+Math.ceil(gTimer)+'с';if(gTimer<=0)return finishRun('⏱️ ВРЕМЯ ВЫШЛО!','Отличный сбор золота на большой карте!');}else document.getElementById('timerHud').textContent=mode==='surv'?'🌊 Волна '+wave:'';
if(mode==='surv'&&mons.length===0){wave++;const ws=(1+wi*0.24)*(1+wave*0.25);for(let k=0;k<4+wave;k++){const c=chests[k%chests.length];spawnMon(c.x,c.z,k===0&&wave%2===0?2:(k%3===0?1:0),ws);}}

const dyaw=tYaw-yaw;yaw+=dyaw*0.75;pitch+=(tPitch-pitch)*0.75;
const fx=-Math.sin(yaw),fz=-Math.cos(yaw),rx=Math.cos(yaw),rz=-Math.sin(yaw),sp=(kd.ShiftLeft?baseSpd*1.45:baseSpd)*ch.spd*(1+SAVE.up.spd*0.03)*dt;let vx=0,vz=0;
if(kd.KeyW||kd.ArrowUp){vx+=fx;vz+=fz;}if(kd.KeyS||kd.ArrowDown){vx-=fx;vz-=fz;}if(kd.KeyA){vx-=rx;vz-=rz;}if(kd.KeyD){vx+=rx;vz+=rz;}
const len=Math.hypot(vx,vz);if(len>0){vx=(vx/len)*sp;vz=(vz/len)*sp;walkT+=dt*13;if(canM(px+vx,pz))px+=vx;if(canM(px,pz+vz))pz+=vz;}
vy-=14*dt;py+=vy*dt;if(py<=1.08){py=1.08;vy=0;jumps=0;}
CAM.position.set(px,py+Math.sin(walkT)*0.03,pz);CAM.rotation.y=yaw;CAM.rotation.x=pitch;
recoil=Math.max(0,recoil-dt*6);armR.position.z=-0.32+recoil*0.1;armR.rotation.x=0.12+recoil*0.25;
if(tpCd<=0&&M[Math.floor(pz)]?.[Math.floor(px)]===8&&tps.length>1){const dst=tps.find(t=>Math.hypot(t.x-px,t.z-pz)>2.5);if(dst){px=dst.x;pz=dst.z;tpCd=3;beep(900,0.25);}}

// Пули игрока
for(let i=bullets.length-1;i>=0;i--){const b=bullets[i];b.life-=dt;b.mesh.position.x+=b.vx*dt;b.mesh.position.y+=b.vy*dt;b.mesh.position.z+=b.vz*dt;
let hit=isW(b.mesh.position.x,b.mesh.position.z)||b.life<=0;
mons.forEach(m=>{if(!hit&&Math.hypot(m.x-b.mesh.position.x,m.z-b.mesh.position.z)<(m.b?0.85:0.6)){hit=true;m.hp-=b.dmg;document.getElementById('hitm').style.opacity=1;setTimeout(()=>document.getElementById('hitm').style.opacity=0,90);beep(320,0.06,'square',0.1);}});
if(hit){worldGrp.remove(b.mesh);bullets.splice(i,1);}}

// Вражеские плазменные снаряды
for(let i=eBullets.length-1;i>=0;i--){const eb=eBullets[i];eb.life-=dt;eb.mesh.position.x+=eb.vx*dt;eb.mesh.position.z+=eb.vz*dt;
if(Math.hypot(px-eb.mesh.position.x,pz-eb.mesh.position.z)<0.45&&py<1.6){worldGrp.remove(eb.mesh);eBullets.splice(i,1);takeDamage(eb.dmg);if(!run)return;continue;}
if(isW(eb.mesh.position.x,eb.mesh.position.z)||eb.life<=0){worldGrp.remove(eb.mesh);eBullets.splice(i,1);}}

// Монстры, Стрелки и Боссы
let boss=null;
for(let i=mons.length-1;i>=0;i--){const m=mons[i];if(m.b)boss=m;
if(m.hp<=0){worldGrp.remove(m.g);spawnExplosion(m.x,0.8,m.z,m.b?0xfacc15:0xef4444,m.b?24:12);
SAVE.kills++;streak++;streakT=4.5;if(ch.perk.id==='vamp')hp=Math.min(maxHp,hp+8);
if(streak>=2){const sb=document.getElementById('streakBox');sb.textContent=`🔥 СЕРИЯ x${streak}! (+${streak*15}💰)`;sb.style.opacity=1;SAVE.coins+=streak*15;}
const dMesh=new THREE.Mesh(new THREE.CylinderGeometry(0.18,0.18,0.05,12),new THREE.MeshBasicMaterial({color:0xfacc15}));dMesh.rotation.x=Math.PI/2;dMesh.position.set(m.x,0.4,m.z);worldGrp.add(dMesh);
drops.push({mesh:dMesh,x:m.x,z:m.z,val:Math.round((m.b?260:m.kind===1?95:55)*coinMult())});unlockAch('kill1');if(m.b)unlockAch('boss1');save();beep(600,0.25);mons.splice(i,1);continue;}
m.ring.rotation.z=tm*2;if(m.st>0){m.st=Math.max(0,m.st-dt);m.head.material.color.setHex(0x38bdf8);continue;}m.head.material.color.setHex(m.b?0xfacc15:m.kind===1?0xc084fc:0xef4444);
const d=Math.hypot(px-m.x,pz-m.z),msp=2.1*diffObj.spdM*dt;
if(d<11.5&&d>0.6){const mx=((px-m.x)/d)*msp,mz=((pz-m.z)/d)*msp;if(!isW(m.x+mx*2,m.z))m.x+=mx;if(!isW(m.x,m.z+mz*2))m.z+=mz;}
m.g.position.set(m.x,Math.sin(tm*2)*0.05,m.z);m.g.lookAt(px,0,pz);
// Стрельба Элитных врагов и Боссов
if(m.kind>=1&&d<10.5){m.fireCd-=dt;if(m.fireCd<=0){m.fireCd=m.b?1.3:2.1;const em=new THREE.Mesh(new THREE.SphereGeometry(m.b?0.16:0.11,8,8),new THREE.MeshBasicMaterial({color:m.b?0xfacc15:0xc084fc}));em.position.set(m.x,0.9,m.z);worldGrp.add(em);
const spd=m.b?11:8.5;eBullets.push({mesh:em,vx:((px-m.x)/d)*spd,vz:((pz-m.z)/d)*spd,dmg:Math.round((m.b?24:14)*diffObj.dmgM),life:2.2});}}
if(d<0.75){takeDamage((m.b?42:24)*diffObj.dmgM*dt);if(!run)return;}}

// Частицы взрывов
for(let i=parts.length-1;i>=0;i--){const p=parts[i];p.life-=dt;p.vy-=12*dt;p.m.position.x+=p.vx*dt;p.m.position.y+=p.vy*dt;p.m.position.z+=p.vz*dt;if(p.life<=0){worldGrp.remove(p.m);parts.splice(i,1);}}

if(boss){document.getElementById('bossBox').style.display='block';document.getElementById('bossBar').style.width=Math.max(0,(boss.hp/boss.max)*100)+'%';}else document.getElementById('bossBox').style.display='none';

const magR=1.5+SAVE.up.mag*0.7;
for(let i=drops.length-1;i>=0;i--){const d=drops[i];d.mesh.rotation.y=tm*3;const dist=Math.hypot(px-d.x,pz-d.z);
if(dist<magR){d.x+=(px-d.x)*6*dt;d.z+=(pz-d.z)*6*dt;d.mesh.position.set(d.x,0.4,d.z);}
if(dist<0.6){SAVE.coins+=d.val;save();worldGrp.remove(d.mesh);drops.splice(i,1);beep(920,0.1);}}

if(coreMesh?.visible)coreMesh.rotation.y=tm*1.5;meds.forEach(md=>{if(md.on)md.m.rotation.y=-tm;});
if(qGen&&qRid&&qTest&&doorMesh){doorMesh.material.color.setHex(0x22c55e);doorMesh.material.emissive.setHex(0x16a34a);}

tgt=null;let pr='';chests.forEach(c=>{if(!c.open&&Math.hypot(c.x-px,c.z-pz)<1.4){tgt=c;pr='[E / F] Открыть сундук с сокровищами';}});
if(!tgt&&coreMesh?.visible&&Math.hypot(coreMesh.position.x-px,coreMesh.position.z-pz)<1.3){tgt='core';pr='[E / F] Взять Энергоядро';}
if(!tgt)meds.forEach(md=>{if(md.on&&Math.hypot(md.x-px,md.z-pz)<1.3){tgt=md;pr='[E / F] Взять аптечку (+65 HP)';}});
const fw=M[Math.floor(pz+fz*1.05)]?.[Math.floor(px+fx*1.05)]||0;if(!tgt&&mode==='camp'&&fw>2&&fw<8){tgt=fw;pr=fw===3?(carry?'[E / F] Установить Энергоядро':'Принеси синее Энергоядро!'):fw===4?(qRid?'Шифр разгадан':'[E / F] Терминал Шифра'):fw===5?(qTest?'Тест сдан':'[E / F] Тест на 3 вопроса'):fw===6?(qGen&&qRid&&qTest?'[E / F] Портал в следующий мир':'Выполни все 3 задачи!'):'';}
const pe=document.getElementById('prompt');pe.style.display=pr?'block':'none';pe.textContent=pr;

document.getElementById('hpTxt').textContent=Math.ceil(hp)+' HP';document.getElementById('shTxt').textContent='🛡️ '+Math.ceil(sh);
document.getElementById('hpBar').style.width=(hp/maxHp)*100+'%';document.getElementById('shBar').style.width=maxSh>0?(sh/maxSh)*100+'%':'0%';document.getElementById('empBar').style.width=Math.min(100,(1-emp/ch.empCd)*100)+'%';
document.getElementById('coinsHud').textContent='💰 '+SAVE.coins.toLocaleString('ru-RU');document.getElementById('wepHud').textContent='🔫 '+gn.name;document.getElementById('monHud').textContent='👾 '+mons.length;
document.getElementById('tsk').textContent=mode==='camp'?`Генератор ${qGen?'✅':'❌'} | Шифр ${qRid?'✅':'❌'} | Тест ${qTest?'✅':'❌'}`:`Режим: ${mode.toUpperCase()}`;
drawMM();R.render(S,CAM);}requestAnimationFrame(loop);
