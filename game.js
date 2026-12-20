// Smash Fable — positive z is the near court. All simulation units are independent of the screen.
(()=>{
'use strict';
const $=id=>document.getElementById(id),all=q=>[...document.querySelectorAll(q)];
const {min,max,abs,sin,cos,hypot,PI,random,sign}=Math;
const clamp=(x,l,h)=>min(h,max(l,x));
const timing={contact:1.04,release:1.15,end:1.72};
const meteorTiming={contact:1.62,release:1.76,end:2.43};
// Variants share the rally physics. Curve peaks midway and vanishes at the target.
const counters=[
  {name:'メテオスマッシュ',meteor:true,flight:.43},
  {name:'陽光の盾',radius:2.22,flight:.41},
  {name:'疾風返し',curve:1.15,flight:.39},
  {name:'砕岩逆襲',bounce:.42,flight:.41},
  {name:'風切りの矢',wide:5.3,flight:.405},
  {name:'紅蓮メテオ',meteor:true,curve:-.85,flight:.45},
  {name:'天雷返し',flight:.355},
  {name:'影縫い',curve:-1.6,flight:.43}
];
const cast=[
  ['ルナ','星詠みの魔女','星降りの魔球','#c78aff',8,6,7,9],
  ['レオン','陽光の騎士','暁の聖剣','#4ad3ff',8,8,8,6],
  ['フィア','森の盗賊','翠風の一閃','#55ffd3',5,10,6,9],
  ['ガルド','山岳の豪傑','山砕き','#ff7655',10,5,10,5],
  ['カイ','風読みの狩人','蒼天の流星','#4de4f3',7,8,9,6],
  ['モルド','骸の魔導師','紅蓮の隕石','#ff5290',8,5,7,10],
  ['バロン','不死の戦士','雷神の一撃','#ffaf22',10,6,9,5],
  ['ノクス','影の暗殺者','残月無双','#7ee8ff',6,10,5,9]
].map(([name,job,move,color,power,speed,reach,spin],id)=>({id,name,job,move,color,power,speed,reach,spin,counter:counters[id]}));
const chosen=[0,1],keys=new Set(),active=new Map(),stick={x:0,y:0};
let page='title',tab=0,level=1,paused=false,muted=false,s=null,prev=0,uiTime=0,loaded=false,loading=false;
let heldShot='',buffer='',bufferTime=0;
let touch=matchMedia('(pointer:coarse)').matches;
function inputMode(){document.body.classList.toggle('mobile',touch)}
inputMode();
for(const [x,y,w,delay] of [[50,6,4,2],[30,23,2,3],[61,26,3,1],[49,36,3.5,1.6],[67,18,2,0],[39,10,2.7,3.6],[9,23,2.5,1],[88,57,2,2.5],[43,34,2.4,4],[53,65,1.4,3],[80,36,2.4,2.2]]){
  $('sparks').insertAdjacentHTML('beforeend','<i style="left:'+x+'%;top:'+y+'%;--size:'+w+'em;animation-delay:-'+delay+'s"><svg><use href="#gem"/></svg></i>');
}
function icon(id){return '<i class="face" style="background-position:'+((id%4)*100/3)+'% '+(id<4?0:100)+'%"></i>'}
function playFX(name){Bard.play(name)}
function interact(){Bard.init();playFX('select')}
function show(id){
  page=id;$('game').dataset.state=id;
  for(const elem of ['title','select','match'])$(elem).hidden=elem!==id;
  $('stop').hidden=id!=='match';$('back').hidden=id!=='select';
  paused=false;modal(null);resetInput();
  Bard.music(id==='match'?'court':id==='select'?'select':'off');
}
function modal(id){
  $('dialog').hidden=!id;
  for(const elem of ['paused','result','guide'])$(elem).hidden=id!==elem;
  if(id)$(id).scrollTop=0;
}
function select(){interact();show('select');tab=0;fillRoster()}
function home(){interact();show('title');s=null}
function help(){interact();modal('guide')}
function pause(){
  if(page!=='match'||paused||s.mode==='end'||!$('dialog').hidden)return;
  paused=true;resetInput();Bard.music('off');modal('paused');
}
function resume(){
  interact();paused=false;modal(null);prev=performance.now();
  Bard.music(s.mode==='smash'?'clash':'court');
}
function toggleAudio(){
  Bard.init();muted=!muted;Bard.mute(muted);
  $('audio').querySelector('use').setAttribute('href',muted?'#quiet':'#speaker');
  $('audio').setAttribute('aria-label',muted?'音を出す':'音を消す');playFX('tick');
}
$('audio').onclick=toggleAudio;
$('fullscreen').hidden=!document.fullscreenEnabled;
$('fullscreen').onclick=async()=>{try{if(document.fullscreenElement)await document.exitFullscreen();else await document.documentElement.requestFullscreen()}catch{$('fullscreen').hidden=true}};
document.addEventListener('fullscreenchange',()=>$('fullscreen').querySelector('use').setAttribute('href',document.fullscreenElement?'#contract':'#expand'));
$('start').onclick=select;$('how').onclick=$('instructions').onclick=help;
$('closeGuide').onclick=()=>{interact();modal(paused?'paused':null)};
$('stop').onclick=pause;$('resume').onclick=resume;
$('back').onclick=home;
all('.home').forEach(b=>b.onclick=home);all('.returnSelect').forEach(b=>b.onclick=select);
$('play').onclick=$('again').onclick=begin;
function choose(id){
  playFX('tick');
  if(chosen[1-tab]===id)chosen[1-tab]=chosen[tab];
  chosen[tab]=id;fillRoster();
}
for(const hero of cast){
  const btn=document.createElement('button');
  btn.className='pickHero';btn.setAttribute('aria-label',hero.job+' '+hero.name);
  btn.onclick=()=>choose(hero.id);$('roster').append(btn);
}
for(const b of all('[data-tab]'))b.onclick=()=>{tab=+b.dataset.tab;playFX('tick');fillRoster()};
for(const b of all('[data-level]'))b.onclick=()=>{level=+b.dataset.level;playFX('tick');fillRoster()};
function fillRoster(){
  all('[data-tab]').forEach((b,i)=>b.classList.toggle('active',tab===i));
  all('[data-level]').forEach((b,i)=>b.classList.toggle('active',level===i));
  all('.pickHero').forEach((b,i)=>{
    const at=chosen.indexOf(i);
    b.classList.toggle('chosen',at>=0);
    b.style.setProperty('--c',at?'var(--pink)':'var(--blue)');
    b.innerHTML=icon(i)+'<label>'+cast[i].name+'</label>'+(at>=0?'<b>'+(at?'CPU':'1P')+'</b>':'');
  });
  for(let i=0;i<2;i++){
    const hero=cast[chosen[i]];
    $('player'+i).innerHTML='<h3>'+(i?'CPU':'PLAYER')+'</h3><canvas width="384" height="346"></canvas><h4>'+hero.name+'</h4><p>'+hero.job+'</p>'+
    ['パワー','速さ','リーチ','回転力'].map((txt,k)=>'<div class="stat">'+txt+'<i style="--v:'+([hero.power,hero.speed,hero.reach,hero.spin][k]*10)+'%"></i></div>').join('');
  }
  drawRoster();
}
function drawRoster(){
  for(let i=0;i<2;i++){
    const c=$('player'+i).querySelector('canvas').getContext('2d');
    Lineup.draw(c,cast[chosen[i]],i,uiTime);
  }
}
let ready=Promise.all([Heroes.ready,Vista.ready]).then(()=>loaded=true);
async function begin(){
  if(loading)return;interact();loading=true;
  if(!loaded)$('play').querySelector('span').textContent='読み込み中…';
  try{await ready}catch{loading=false;$('play').querySelector('span').textContent='再読み込み';$('play').onclick=()=>location.reload();return}
  loading=false;$('play').querySelector('span').innerHTML='<svg><use href="#racket"/></svg>試合開始';
  if(page==='title')return;
  s={ps:chosen.map((id,i)=>({hero:cast[id],i,dir:i?-1:1,score:0,rollCD:0,spellCD:0})),
    time:0,level,mode:'serve',ball:null,server:0,round:0,streak:0,best:0,smashes:0,
    nextMagic:2.5,props:[],springs:[],special:0,counters:0,bursts:[],trail:[],shake:0,flip:1};
  show('match');setupPoint();playFX('start');
}
function setupPoint(){
  for(const p of s.ps)Object.assign(p,{x:0,z:p.dir*7.55,vx:0,vz:0,pose:'idle',poseLeft:0,run:0,roll:0,rollCD:0,think:0,taunt:0,counterUsed:false});
  s.guard=null;
  s.mode='serve';s.modeTime=0;s.streak=0;s.server=s.round%2;s.chance=false;s.aiTarget=null;s.shake=0;
  s.ball=null;s.trail=[];s.bursts=[];s.lobs=0;s.clash=null;bufferTime=0;scorePanel();
}
function scorePanel(){
  const [p,c]=s.ps;
  $('score').innerHTML=icon(p.hero.id)+'<div><small>1P</small>'+p.hero.name+'</div><b>'+p.score+'</b><strong>–</strong><b>'+c.score+'</b><div><small>CPU</small>'+c.hero.name+'</div>'+icon(c.hero.id);
  $('appeal').lastElementChild.textContent=p.hero.id?'アピール':'召喚';
  document.querySelector('[data-ctrl=special]').textContent=p.hero.id?'アピール':'召喚';
}
function pose(p,kind,duration){p.pose=kind;p.poseLeft=p.duration=duration}
function burst(x,z,h,color,type='hit'){
  s.bursts.push({x,z,h,color,type,age:0});
}
function input(){
  let x=stick.x+Number(keys.has('ArrowRight')||keys.has('KeyD'))-Number(keys.has('ArrowLeft')||keys.has('KeyA'));
  let z=stick.y+Number(keys.has('ArrowDown')||keys.has('KeyS'))-Number(keys.has('ArrowUp')||keys.has('KeyW'));
  const l=max(1,hypot(x,z));return [x/l,z/l];
}
function makeRoll(p,x,z){
  if(p.rollCD>0||p.roll>0)return;
  if(hypot(x,z)<.16){
    const t=s.ball;
    if(s.guard?.i===p.i){
      x=t.tx-p.x;z=t.tz-p.z;
      if(hypot(x,z)<.1)return;
      s.guard.guided=true;
    }else{
      x=t&&t.owner!==p.i?sign(t.tx-p.x)||1:p.x>0?-1:1;z=0;
    }
  }
  const len=hypot(x,z);
  p.ux=x/len;p.uz=z/len;p.roll=.34;p.rollCD=1.12;
  pose(p,'roll',.34);burst(p.x,p.z,.1,'#ffdb98','dust');playFX('roll');
}
function perform(p){
  if(p.spellCD>0||p.roll>0)return;
  const witch=p.hero.id===0;
  p.spellCD=witch?3.6:1.75;pose(p,'taunt',.78);p.taunt=.96;
  if(!witch){playFX('taunt');return}
  const tree=s.special++%2===1;
  if(tree)s.props=s.props.filter(o=>o.type!=='tree');
  const x=clamp(p.x+(p.x>0?-1:1)*(tree?2.6:1.88),-5.2,5.2);
  const z=p.dir*clamp(abs(p.z)-1.8,2,7.6);
  s.props.push({type:tree?'tree':'golem',x,z,age:0,dir:x>0?-1:1,rate:1.45+.5*random(),v:(random()>.5?1:-1)*(.65+random()*.52)});
  playFX('summon');
}
function creatures(dt){
  for(const pad of s.springs){
    pad.age+=dt;
    if(pad.launched)pad.launched+=dt;
  }
  s.springs=s.springs.filter(pad=>pad.age<20&&pad.launched<.9);
  for(const o of s.props){
    o.age+=dt;
    if(o.type==='tree'||o.age<1.7)continue;
    if(o.air){o.air+=dt;continue}
    // Wandering golems investigate nearby misfires, even between points.
    const pad=s.springs.find(a=>!a.launched&&hypot(a.x-o.x,a.z-o.z)<4.25);
    if(pad){
      const dx=pad.x-o.x,dz=pad.z-o.z,r=hypot(dx,dz);
      if(r<.43){
        o.x=pad.x;o.z=pad.z;pad.launched=o.air=.001;
        burst(o.x,o.z,.3,'#ffdd66','hit');playFX('boing');
      }else{
        o.dir=sign(dx)||o.dir;
        o.x+=dx*o.rate*dt/r;o.z+=dz*o.rate*dt/r;
      }
      continue;
    }
    o.x+=o.rate*dt*o.dir;o.z+=o.v*dt;
    if(abs(o.x)>7.3){o.dir=-sign(o.x);o.x=7.3*sign(o.x)}
    if(abs(o.z)>8.6){o.v=-sign(o.z)*abs(o.v);o.z=8.6*sign(o.z)}
    if(o.age%1.05<dt&&abs(o.x-s.ps[0].x)<2.8&&abs(o.z-s.ps[0].z)<2.8)playFX('step');
  }
  s.props=s.props.filter(o=>o.type==='tree'?o.age<9.5:!o.air||o.air<1.32);
}
function act(cmd){
  if(page!=='match'||paused||!['rally','serve'].includes(s.mode))return;
  const p=s.ps[0];
  const g=s.guard;
  if(cmd==='roll'){
    if(g?.armed)return;
    const canRoll=p.rollCD<=0&&p.roll<=0;
    makeRoll(p,...input());
    if(canRoll&&g?.i===0&&p.roll>0)g.dive=true;
  }
  else if(cmd==='special'){
    if(g?.i===0)attemptCounter(p,g);
    else perform(p);
  }
  else if(cmd==='hit'||cmd==='lob'){
    buffer=cmd;
    // A tap as soon as the lob prompt appears must survive until the strike window.
    bufferTime=s.chance&&s.ball?max(.37,s.ball.duration*.93-s.ball.t):.37;
  }
}
function move(p,x,z,dt){
  const speed=(4.5+p.hero.speed*.55)*(p.i?[.57,.75,.99][level]:1);
  if(p.roll>0){
    p.roll=max(0,p.roll-dt);
    const v=6+9*sin(PI*p.roll/.34);
    p.vx=p.ux*v;p.vz=p.uz*v;
    if(s.guard?.guided&&s.guard.i===p.i&&hypot(s.ball.tx-p.x,s.ball.tz-p.z)<.13){
      p.roll=p.vx=p.vz=0;
    }
  }else{
    const f=min(1,dt*22),l=max(1,hypot(x,z));
    p.vx+=(x*speed/l-p.vx)*f;p.vz+=(z*speed/l-p.vz)*f;
  }
  p.x=clamp(p.x+dt*p.vx,-7.1,7.1);p.z=clamp(p.z*p.dir+p.vz*dt*p.dir,1.05,10.38)*p.dir;
  p.run+=dt*hypot(p.vx,p.vz)*.34;
  p.rollCD=max(0,p.rollCD-dt);p.spellCD=max(0,p.spellCD-dt);p.taunt=max(0,p.taunt-dt);
  p.poseLeft=max(0,p.poseLeft-dt);
  if(!p.poseLeft)p.pose=hypot(p.vx,p.vz)>.48?'run':'idle';
}
function cpu(dt){
  const p=s.ps[1],b=s.ball;
  const g=s.guard;
  if(g?.i===1&&g.cpuTry){
    const dx=b.tx-p.x,dz=b.tz-p.z;
    if(g.elapsed>.08&&abs(dx)>3.6)makeRoll(p,dx,dz);
    move(p,clamp(dx*2,-1,1),clamp(dz*2,-1,1),dt);
    return;
  }
  let x=0,z=-7.26;
  if(s.mode==='rally'&&b.owner===0&&b.t>p.think){
    x=b.tx*.92+p.miss;z=b.kind==='lob'?-6.75:-7.35;
    if(!p.gaveUp&&level>0&&abs(x-p.x)>4.38&&b.t>b.duration*.37)makeRoll(p,x-p.x,0);
    if(p.gaveUp)x*=.25;
  }
  move(p,clamp((x-p.x)*2,-1,1),clamp((z-p.z)*2,-1,1),dt);
  if(s.mode==='rally'&&!g&&!p.hero.id&&!p.roll&&s.time>=s.nextMagic){perform(p);s.nextMagic=s.time+8}
}
// Calculate both endpoints once. The spin curve reaches zero exactly at the landing mark.
function targetFor(p,kind){
  const high=kind==='lob',smash=kind==='smash';
  let x;
  if(p.i){
    const opening=s.streak===1&&s.round===0;
    const openSide=s.ps[0].x>0?-1:1;
    if(opening)x=.38;
    else if(smash)x=openSide*4.6;
    else if(level>0&&random()<(level===1?.48:.74)){
      // Mix in wide targets and, on hard, favor the side the player left open.
      const side=level===2&&abs(s.ps[0].x)>1.2&&random()<.6?openSide:random()<.5?1:-1;
      x=side*(3.35+random()*(level===1?1.36:1.78));
    }else x=(random()-.5)*[6.6,9.2,10.25][level];
  }else{
    const [dx]=input();
    const d=abs(dx)>.2?sign(dx):s.ps[1].x>.7?-1:s.ps[1].x<-.7?1:s.flip;
    x=d*(abs(dx)>.2?4.82:smash?4.55:2.5+random()*.9);
    s.flip*=-1;
  }
  return {x,z:-p.dir*(high?6.9:smash?6.3:6.25+random()*.65)};
}
function fly(p,kind,origin,dest,special){
  const power=p.hero.power;
  const smash=kind==='smash',high=kind==='lob',serve=kind==='serve';
  const dist=hypot(origin.x-dest.x,origin.z-dest.z);
  const duration=special?special.flight:smash?.59-power*.02:high?1.57:clamp(.67+dist*.038-power*.035-(serve?0:min(.12,.016*s.streak)),.65,1.15);
  const net=origin.z/(origin.z-dest.z);
  const arc=max(smash?.38:high?4.45:1.38,(1.23-origin.h*(1-net))/(4*net*(1-net)));
  const curve=(kind==='hit'||high?p.hero.spin*.104:special?.curve||0)*(dest.x>0?-1:1);
  s.ball={...origin,ox:origin.x,oz:origin.z,oh:origin.h,tx:dest.x,tz:dest.z,owner:p.i,kind,
    t:0,duration,arc,curve,bounces:0,counter:!!special,meteor:!!special?.meteor,
    rebound:special?.bounce??.79,color:special?.meteor?'#ff801d':smash?p.hero.color:high?'#ffe165':'#dbff55'};
  s.trail=[];s.streak++;s.best=max(s.streak,s.best);
  const rival=s.ps[1];
  rival.think=[.35,.23,.12][level];rival.miss=(random()-.5)*[2,1.45,.74][level];
  rival.gaveUp=!serve&&s.streak>2&&random()<[.24,.1,.025][level];
  // The opening lob exchange doubles as a reliable way to try either attack.
  if(high&&!p.i&&!s.round&&s.streak===3)rival.gaveUp=false;
}
function strike(p,kind,special=null){
  s.guard=null;
  const origin=kind==='serve'?{x:p.x+.51*p.dir,z:p.z-.15*p.dir,h:1.46}:{x:s.ball.x,z:s.ball.z,h:max(.92,s.ball.h)};
  if(kind==='smash'){
    const meteor=!!special?.meteor;
    origin.h=meteor?7:3.24;origin.z=p.z-p.dir*.55;
    const dest=targetFor(p,kind);
    if(special){
      // A parry aims back into the gap, independent of the defender's movement keys.
      dest.x=(s.ps[1-p.i].x>0?-1:1)*(special.wide||4.7);
      if(!p.i)s.counters++;
    }
    s.mode='smash';s.modeTime=0;
    s.clash={p,origin,timing:meteor?meteorTiming:timing,dest,struck:false,
      counter:!!special,meteor,name:special?.name};
    s.trail=[];s.chance=false;if(!p.i)s.smashes++;
    bufferTime=0;
    Bard.music('clash');playFX(special?'counter':'charge');return;
  }
  s.chance=false;if(kind==='lob')s.lobs++;
  s.mode='rally';s.modeTime=0;
  pose(p,'swing',.41);p.poseLeft=.25;p.roll=0;
  fly(p,kind,origin,targetFor(p,kind));playFX(kind);
  burst(origin.x,origin.z,origin.h,p.hero.color);s.shake=kind==='serve'?.08:.054;
}
function score(i){
  s.guard=null;
  const p=s.ps[i];p.score++;s.winner=i;s.round++;s.mode='point';s.modeTime=0;
  s.chance=false;s.shake=.08;pose(p,'win',1.24);playFX(i?'lost':'point');scorePanel();
}
function advanceBall(dt){
  const b=s.ball;
  b.t+=dt;
  const u=b.t/b.duration;
  if(u<1){
    b.x=b.ox+(b.tx-b.ox)*u+b.curve*4*u*(1-u);
    b.z=b.oz+(b.tz-b.oz)*u;b.h=b.oh*(1-u)+4*u*(1-u)*b.arc;
  }else{
    if(!b.bounces){
      b.bounces=1;
      if(b.kind==='smash'){
        burst(b.tx,b.tz,.05,b.color,'crater');s.shake=.116;
      }else burst(b.tx,b.tz,.05,'#ffda89','dust');
      playFX('bounce');
      if(abs(b.tx)>5.65||abs(b.tz)>9){score(1-b.owner);return}
    }
    // Slightly slow the rebound on the near court, preserving the landing mark.
    const near=b.owner===1&&level>0;
    const rebound=b.kind==='smash'?(near?.47:.38):(near?.77:.65);
    const v=(b.t-b.duration)/rebound;
    b.x=b.tx+v*(b.tx-b.ox)*.22;b.z=b.tz+v*(b.tz-b.oz)*.33;
    b.h=max(0,4*v*(1-v)*(b.kind==='smash'?b.rebound:1.21));
    if(v>=1){score(b.owner);return}
  }
  if(!s.trail.length||b.t-s.trail[0].t>.012)s.trail.unshift({x:b.x,z:b.z,h:b.h,t:b.t});
  if(s.trail.length>13)s.trail.pop();
}
// There is only one ball. Slow its remaining flight, leaving footwork, roll
// cooldowns and controls in real time. Each defender may commit once per point.
function startDefense(){
  const b=s.ball,i=1-b.owner,p=s.ps[i];
  const cpuTry=i===1&&!p.counterUsed&&random()<[.06,.23,.46][level];
  const span=i?(cpuTry?1.04:.46):1.36;
  if(i){
    p.gaveUp=!cpuTry&&random()<[.91,.74,.43][level];
    p.think=0;
  }else playFX('focus');
  s.guard={i,cpuTry,span,rate:(b.duration-b.t)/span,elapsed:0,progress:0,
    radius:p.hero.counter.radius||1.82,ready:false,dive:false,armed:false,reason:''};
}
function attemptCounter(p,g){
  if(p.counterUsed||g.armed)return;
  const b=s.ball;
  p.counterUsed=true;
  if(!g.ready){
    g.reason=g.elapsed>g.span?'遅すぎた':g.progress<.56?'早すぎた':'届かない';
    if(p.hero.counter.meteor){
      s.springs.push({x:b.tx,z:b.tz,age:0,id:p.hero.id,launched:0});
    }
    playFX('fizzle');
    return;
  }
  g.armed=true;g.ready=false;
  g.fromX=p.x;g.fromZ=p.z;g.lockedAt=g.elapsed;
  p.vx=p.vz=p.roll=p.poseLeft=0;
  pose(p,'swing',.35);
  burst(b.tx,b.tz,.1,p.hero.color,'hit');
}
function defend(g,dt){
  const b=s.ball,p=s.ps[g.i];
  g.elapsed+=dt;
  g.progress=min(1,g.elapsed/g.span);
  const near=hypot(b.tx-p.x,b.tz-p.z)<=g.radius;
  const available=near&&!p.counterUsed&&g.progress>=.56&&g.elapsed<=g.span+.095;
  if(available&&!g.ready&&!g.i&&!g.signaled){
    playFX('ready');g.signaled=true;
  }
  g.near=near;g.ready=available;
  if(g.cpuTry&&g.ready&&g.progress>=.73)attemptCounter(p,g);
  if(g.armed){
    // Complete the short step onto the pad before takeoff. An early press
    // cannot intercept a distant ball or jump to the far side of the court.
    const k=1-(1-min(1,(g.elapsed-g.lockedAt)/.145))**2;
    p.x=g.fromX+(b.tx-g.fromX)*k;p.z=g.fromZ+(b.tz-g.fromZ)*k;
    if(g.progress>=1){
      b.x=b.tx;b.z=b.tz;b.h=.11;
      if(k>=1){
        p.x=b.tx;p.z=b.tz;
        strike(p,'smash',p.hero.counter);
      }
      return;
    }
  }
  advanceBall(g.elapsed<=g.span?dt*g.rate:g.elapsed<g.span+.1?dt*.48:dt);
}
function rally(dt,shot){
  const g=s.guard;
  if(g)defend(g,dt);
  else advanceBall(dt);
  if(s.mode!=='rally')return;
  if(g?.armed||g?.cpuTry&&!s.ps[1].counterUsed&&g.elapsed<g.span)return;
  const b=s.ball,p=s.ps[1-b.owner],u=b.t/b.duration;
  const dz=abs(p.z-b.z),dx=abs(p.x-b.x);
  const dive=g?.dive&&g.i===0;
  const reach=.98+.115*p.hero.reach+((p.roll>0||dive) ? .55 : 0);
  s.chance=!p.i&&b.kind==='lob'&&!b.bounces&&u>.19;
  if(p.dir*b.z<.35||u<.24)return;
  const smash=b.kind==='lob'&&!b.bounces&&u>.77&&b.h>1.4&&dz<3.85&&dx<reach+.64;
  const regular=dz<1.98&&dx<=reach&&b.h<2.33;
  if(!smash&&!regular)return;
  if(p.i){
    if(p.gaveUp&&dx>.62)return;
    const lob=s.streak===1||s.streak%5===0||random()<.13;
    strike(p,smash?'smash':lob?'lob':'hit');
  }else if(shot||dive&&g.progress>=.985){
    bufferTime=0;
    strike(p,smash&&shot!=='lob'?'smash':shot||'hit');
  }
}
function endMatch(){
  s.mode='end';Bard.music('off');playFX(s.winner?'lose':'win');resetInput();
  $('resultEn').textContent=s.winner?'Defeat':'Victory';
  $('verdict').textContent=s.winner?'敗北':'勝利！';
  const [p,c]=s.ps;
  $('total').innerHTML=icon(p.hero.id)+p.score+' – '+c.score+icon(c.hero.id);
  $('summary').textContent='最長ラリー '+s.best+' 打　スマッシュ '+s.smashes+' 回　反撃 '+s.counters+' 回';
  modal('result');
}
function update(dt){
  s.modeTime+=dt;s.time+=dt;
  s.shake=max(0,s.shake-dt);
  for(const v of s.bursts)v.age+=dt;
  s.bursts=s.bursts.filter(v=>v.age<.54);
  if(s.mode==='smash'){
    const q=s.clash,clock=q.timing;
    if(q.meteor&&!q.launched&&s.modeTime>=.348){q.launched=true;playFX('spring')}
    if(!q.struck&&s.modeTime>=clock.contact){
      q.struck=true;playFX(q.meteor?'meteor':'smash');
      fly(q.p,'smash',q.origin,q.dest,q.counter?q.p.hero.counter:null);s.shake=.32;
    }
    if(q.struck&&s.modeTime>clock.release)advanceBall(dt*.315);
    if(s.modeTime>=clock.end){
      s.mode='rally';s.modeTime=0;s.clash=null;Bard.music('court');
      for(const p of s.ps){p.pose='idle';p.poseLeft=0;p.roll=p.vx=p.vz=0}
      startDefense();
    }
    return;
  }
  creatures(dt);
  if(s.mode==='point'){
    if(s.modeTime>1.47){
      if(s.ps[s.winner].score>=5)endMatch();else setupPoint();
    }
    return;
  }
  const p=s.ps[0];
  bufferTime=max(0,bufferTime-dt);
  const shot=bufferTime>0?buffer:heldShot;
  if(!s.guard?.armed||s.guard.i!==0)move(p,...input(),dt);
  if(!s.guard?.armed||s.guard.i!==1)cpu(dt);
  if(s.mode==='serve'){
    if(s.server?s.modeTime>1.16:(shot&&s.modeTime>.21)){
      bufferTime=0;strike(s.ps[s.server],'serve');
    }
  }else rally(dt,shot);
}
function hud(){
  const p=s.ps[0],smash=s.mode==='smash';
  $('hud').classList.toggle('clash',smash);
  const g=s.guard?.i===0?s.guard:null;
  const special=document.querySelector('[data-ctrl=special]');
  const command=g?(g.armed?'成功':p.counterUsed?'使用済':'反撃'):p.hero.id?'アピール':'召喚';
  if(special.textContent!==command){
    special.textContent=command;
    $('appeal').lastElementChild.textContent=command;
  }
  $('hud').classList.toggle('guard',!!g);
  $('hud').classList.toggle('lit',!!g?.ready);
  let text='';
  if(s.mode==='serve')text=s.server?'相手のサーブ':touch?'「打つ」でサーブ':'SPACE でサーブ';
  if(s.mode==='point')text=s.winner?'相手のポイント':'ポイント！';
  if(s.chance)text=touch?'スマッシュ！　打つ':'スマッシュ！　SPACE';
  if(g){
    if(g.armed)text=p.hero.counter.name+'！';
    else if(g.reason)text=g.reason+'！　返球を狙え';
    else if(p.counterUsed||g.elapsed>g.span+.095)text=touch?'打つ・回転で返球':'SPACE で返球';
    else if(g.ready)text=touch?'今だ！　反撃':'今だ！　E で反撃';
    else if(g.near)text='金色に光ったら '+(touch?'反撃':'E');
    else text=touch?'青い輪へ！　回転':'青い輪へ！　Shift';
  }
  const el=$('prompt');el.hidden=!text;
  if(text!==el.textContent)el.textContent=text;
  el.classList.toggle('chance',s.chance);el.classList.toggle('won',s.mode==='point');
  for(const [id,key,value] of [['rolling','roll',p.rollCD/1.12],['appeal','special',g?Number(p.counterUsed):p.spellCD/(p.hero.id?1.75:3.6)]]){
    $(id).style.setProperty('--cd',value);
    document.querySelector('[data-ctrl='+key+']').classList.toggle('cool',value>0);
  }
}
function resetInput(){
  keys.clear();heldShot='';bufferTime=0;active.clear();stick.x=stick.y=0;$('joy').firstElementChild.style.transform='';
}
function updateHeld(){
  const a=[...active.values()];
  heldShot=(a.includes('lob')||keys.has('KeyK'))?'lob':(a.includes('hit')||keys.has('Space')||keys.has('KeyJ'))?'hit':'';
}
window.addEventListener('keydown',e=>{
  if(e.ctrlKey||e.metaKey||e.altKey)return;
  const key=e.code;
  if(!e.repeat&&key==='KeyM'){toggleAudio();return}
  if(!e.repeat&&key==='Escape'){
    if(!$('guide').hidden)$('closeGuide').click();
    else if(paused)resume();else if(page==='select')home();else pause();
    return;
  }
  if(!e.repeat&&key==='KeyP'&&page==='match'&&$('guide').hidden){if(paused)resume();else pause();return}
  if(!$('dialog').hidden)return;
  if(page!=='match'){
    if(e.repeat)return;
    if(page==='select'&&key.startsWith('Arrow')){
      e.preventDefault();choose((chosen[tab]+({ArrowLeft:7,ArrowRight:1,ArrowUp:4,ArrowDown:4}[key]))%8);return;
    }
    if(key==='Enter'&&document.activeElement.tagName!=='BUTTON'){e.preventDefault();if(page==='title')select();else begin()}
    return;
  }
  if(e.repeat&&['Space','Enter'].includes(key)){e.preventDefault();return}
  if(key.startsWith('Arrow')||key==='Space')e.preventDefault();
  keys.add(key);updateHeld();
  if(!e.repeat)act(({KeyJ:'hit',Space:'hit',KeyK:'lob',KeyE:'special',ShiftLeft:'roll',ShiftRight:'roll'})[key]);
});
window.addEventListener('keyup',e=>{keys.delete(e.code);updateHeld()});
function dragStick(e){
  const box=$('joy').getBoundingClientRect(),x=e.clientX-box.x-box.width*.5,y=e.clientY-box.y-box.height*.5;
  const n=max(hypot(x,y),box.width*.37);
  stick.x=x/n;stick.y=y/n;$('joy').firstElementChild.style.transform='translate('+stick.x*70+'%,'+stick.y*70+'%)';
}
document.addEventListener('pointerdown',e=>{
  if(e.pointerType==='touch'&&!touch){touch=true;inputMode()}
  const el=e.target.closest('#joy,[data-ctrl]');
  if(!el||page!=='match'||paused)return;
  e.preventDefault();const cmd=el.dataset.ctrl||'move';
  active.set(e.pointerId,cmd);el.setPointerCapture(e.pointerId);
  if(cmd==='move')dragStick(e);else act(cmd);
  updateHeld();
},{passive:false});
document.addEventListener('pointermove',e=>{if(active.get(e.pointerId)==='move')dragStick(e)});
function release(e){
  if(active.get(e.pointerId)==='move'){stick.x=stick.y=0;$('joy').firstElementChild.style.transform=''}
  active.delete(e.pointerId);updateHeld();
}
for(const type of ['pointerup','pointercancel','lostpointercapture'])document.addEventListener(type,release);
window.addEventListener('blur',pause);document.addEventListener('visibilitychange',()=>{if(document.hidden)pause()});
function frame(now){
  let dt=min(.15,max(0,(now-prev)/1000));prev=now;uiTime+=dt;
  if(page==='select')drawRoster();
  if(page==='match'&&!paused&&s.mode!=='end'){
    while(dt>0&&s.mode!=='end'){const sub=min(dt,1/120);update(sub);dt-=sub}
    Vista.draw(s);hud();
  }
  requestAnimationFrame(frame);
}
requestAnimationFrame(frame);
})();
