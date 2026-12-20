// One projection for the whole rally, including the 90-degree smash dolly.
(() => {
'use strict';
const c=document.getElementById('screen').getContext('2d',{alpha:false,willReadFrequently:true});
const image=src=>{const im=new Image();im.src='assets/'+src+'.webp';return im};
const land=image('land'),faces=image('portraits');
const ready=Promise.all([land.decode(),faces.decode()]);
const {min,max,cos,sin,PI,abs,hypot}=Math, TAU=PI*2;
const unit=t=>max(0,min(1,t)),mix=(a,b,f)=>a+(b-a)*f;
const smooth=(a,b,x)=>{const f=unit((x-a)/(b-a));return f*f*(3-2*f)};
function oval(x,y,w,h,color,stroke=0,rotation=0){
  c.beginPath();c.ellipse(x,y,w,h,rotation,0,TAU);
  if(stroke){c.lineWidth=stroke;c.strokeStyle=color;c.stroke()}
  else{c.fillStyle=color;c.fill()}
}
function poly(color,...pts){
  c.beginPath();for(let i=0;i<pts.length;i+=2)c.lineTo(pts[i],pts[i+1]);
  c.closePath();c.fillStyle=color;c.fill();
}
function star(x,y,r,col){
  poly(col,x-r*.76,y,x-.16*r,y-.16*r,x,y-r,x+.16*r,y-.16*r,x+r*.76,y,x+.16*r,y+.16*r,x,y+r,x-.16*r,y+.16*r);
}
function glow(x,y,r,col){
  const g=c.createRadialGradient(x,y,0,x,y,r);
  g.addColorStop(0,col);g.addColorStop(1,col.slice(0,7)+'00');
  c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);
}
function projection(side){
  const a=side*PI*.5,cs=cos(a),sn=sin(a);
  return (x,z,h=0)=>{
    const X=x*cs-z*sn,Z=z*cs+x*sn;
    const s=(48+9*side)/(1-(1-side)*.018*Z);
    return {x:640+X*s,y:365+143*side+Z*s*(.48-.34*side)-h*s,s};
  };
}
function scenery(ctx,side){
  const y=153+262*side,wide=1280+side*185;
  ctx.drawImage(land,0,0,land.naturalWidth,550,-side*153,0,wide,y);
  ctx.drawImage(land,0,550,land.naturalWidth,land.naturalHeight-550,-side*153,y,wide,720-y);
}
let background;
function stage(S,proj,f){
  if(!f){
    if(!background){
      background=document.createElement('canvas');background.width=1280;background.height=720;
      scenery(background.getContext('2d'),0);
    }
    c.drawImage(background,0,0);
  }else scenery(c,f);
  Court.ground(c,proj,S.time,f);
  for(let i=0;i<34;i++){
    const t=(S.time*(.11+.02*(i%3))+i*.47)%1;
    const x=((i*169.38+t*140)%1460)-106,y=410+305*sin(i*77.1)-210*t;
    c.globalAlpha=sin(t*PI)*.8;
    star(x,y,i%6?2:6,'#fffbac');
  }
  c.globalAlpha=1;
}
function target(S,b,proj){
  const {x,y,s}=proj(b.tx,b.tz);
  const high=b.kind==='lob',t=S.time;
  const color=high?'#ffdf46':'#66faff';
  c.save();c.translate(x,y);c.scale(s*.021,s*.0098);
  const r=high?49:36;
  oval(0,0,r,r,'#10283a77');
  oval(0,0,r,r,'#07314b',6);
  oval(0,0,r,r,color,3.5);
  oval(0,0,r*(1-b.t/b.duration),r*(1-b.t/b.duration),'#ffffffbb',2);
  c.rotate(t*.8);star(0,0,17,color);
  for(let i=0;i<4;i++){
    c.rotate(PI/2);
    poly(color,-7,-r-15,0,-r-6,7,-r-15,0,-r-11);
  }
  c.restore();
}
function pulse(v,proj){
  const {x,y,s}=proj(v.x,v.z,v.h),u=unit(v.age/.54),dust=v.type==='dust';
  c.save();c.globalAlpha=(1-u)**1.68;
  if(!dust)oval(x,y,1+s*u*1.65,1+s*u*1.65,'#fffac3',s*.12*(1-u));
  for(let j=0;j<13;j++){
    const a=j*2.4,r=s*(1.13+j%3*.37)*(1-(1-u)**3);
    const X=x+r*cos(a),Y=y+r*sin(a)*(dust?.29:.8)+s*u*(u-.66);
    if(dust)oval(X,Y,s*(.07+.16*u),s*(.06+.14*u),v.color);
    else star(X,Y,s*(.15+(j%3)*.14)*(1-u),j%2?'#ffffcf':v.color);
  }
  c.restore();
}
function tennisBall(x,y,r,color,hot){
  if(hot)glow(x,y,r*4.4,color+'ce');
  oval(x,y,r+2,r+2,'#271737');
  oval(x,y,r,r,'#fbff9b');
  oval(x,y,r*.87,r*.87,hot?'#fff9c4':'#c4f423');
  c.save();c.translate(x,y);c.rotate(.6);
  c.beginPath();
  for(const d of [-1,1]){
    c.moveTo(r*.65*d,-r*.78);
    c.quadraticCurveTo(-r*.28*d,0,r*.65*d,r*.78);
  }
  c.strokeStyle='white';c.lineWidth=max(1.5,r*.24);c.stroke();c.restore();
}
function shot(S,proj,f,impact){
  const b=S.ball;
  if(!b){
    const p=S.ps[S.server],pt=proj(p.x-p.dir*.62,p.z,1.02+.17*sin(S.time*5));
    tennisBall(pt.x,pt.y,.17*pt.s,'#fff149',false);return;
  }
  const lob=b.kind==='lob',hot=b.kind==='smash',T=S.modeTime;
  const mid=proj(b.x,b.z,b.h);
  let x=mid.x,y=mid.y,r=mix(max(7.7,mid.s*.18),22,f);
  const color=b.color;
  if(impact){
    const v=smooth(1.45,2.04,T);
    const n=unit((T-1.4)/.64);
    const d=S.clash.p.dir;
    const X=impact.x+d*570*n,Y=impact.y+165*n*n;
    const weight=smooth(.05,.57,T)*(1-v);
    x=mix(x,X+d*110*(1-smooth(.55,1.28,T)),weight);
    y=mix(y,Y-23*(1-smooth(.55,1.28,T)),weight);
    if(hot){
      const len=min(335,hypot(x-impact.x,y-impact.y)+28);
      poly(color+'92',x,y-r*1.6,x-d*len,y-90*n,x,y+r*1.6);
      poly('#ffffde',x,y-r,x-d*len*.8,y-73*n,x,y+r);
    }
  }
  if(!impact||f<.94){
    const list=S.trail;
    c.save();c.lineCap='round';c.globalAlpha=(1-f)*.94;
    for(let i=list.length-1;i>0;i--){
      const t=list[i],u=list[i-1],w=(1-i/list.length);
      const a=proj(t.x,t.z,t.h),b=proj(u.x,u.z,u.h);
      c.beginPath();c.moveTo(a.x,a.y);c.lineTo(b.x,b.y);
      c.strokeStyle=color;c.lineWidth=w*r*(hot?3:lob?1.7:1.15);c.stroke();
      c.strokeStyle='#ffffd1';c.lineWidth=w*r*.68;c.stroke();
    }
    c.restore();
  }
  tennisBall(x,y,r,color,lob||hot);
}
function fighter(S,p,proj,f){
  const ground=proj(p.x,p.z),t=S.modeTime;
  const lead=S.clash?.p===p, d=p.dir;
  const q=lead?smooth(.54,1.2,t)*(1-smooth(1.35,1.99,t)):0;
  const ease=smooth(.18,1,f);
  const x=mix(ground.x,640-d*(369-68*q),ease),y=mix(ground.y,571,ease);
  const feet=y-q*90;
  const h=mix(ground.s*2.14,lead?230:203,ease);
  const sideways=f>.59;
  const dir=sideways?'right':p.i?'front':'back';
  let pose=p.pose,phase=pose==='idle'?(S.time*.94)%1:pose==='run'?p.run%1:pose==='win'?unit(t/1.29):1-p.poseLeft/p.duration;
  if(S.clash){
    phase=lead?(t<1.18?.38*smooth(.4,1.18,t):t<1.28?.38+1.7*(t-1.18):.55+.45*smooth(1.3,1.89,t)):(S.time*.7)%1;
    pose=lead?'smash':'idle';
  }
  oval(x,y+1,h*.39,h*.079,'#32133155');
  oval(x,y,h*.28,h*.051,'#27123066');
  if(p.taunt>0&&p.hero.id!==0)Summons.aura(c,x,y,h,S.time,.96-p.taunt,.38);
  if(p.roll>0&&!S.clash){
    for(let k=3;k>0;k--){
      const back=proj(p.x-p.ux*.36*k,p.z-p.uz*.36*k);
      c.globalAlpha=.32/k;
      Heroes.draw(c,p.hero.id,'roll',unit(phase-.06*k),back.x,back.y,h,dir);
    }
    c.globalAlpha=1;
  }
  if(lead&&q>0){
    glow(x,feet-h*.5,h*1.05,p.hero.color+'c5');
    c.save();c.globalAlpha=q;
    for(let i=0;i<25;i++){
      const w=((t*.97+.619*i)%1),a=i*15.3;
      const X=x+sin(a)*(85+61*w),Y=y-w*375;
      poly(i%2?p.hero.color:'#fff9a4',X-2,Y,X+2,Y,X+sin(a)*14,Y-86*w);
    }
    c.restore();
  }
  c.save();c.translate(x,feet);if(sideways)c.scale(d,1);
  Heroes.draw(c,p.hero.id,pose,phase,0,0,h,dir);
  c.restore();
  if(!p.i&&f<.4){
    c.save();c.globalAlpha=1-f*2.5;
    const Y=feet-h-14+sin(S.time*4)*3;
    poly('#142543',x-14,Y-10,x+14,Y-10,x,Y+6);
    poly('#55efff',x-10,Y-8,x+10,Y-8,x,Y+2);
    c.restore();
  }
  if(lead){
    const tip=Heroes.tip(p.hero.id,'smash',.55,0,0,230,'right');
    return {x:640+d*(tip.x-301),y:481+tip.y};
  }
}
// A sliding portrait and the named skill share the same clock as racket contact.
function cutIn(S,f){
  const p=S.clash.p,{id,color,name,move}=p.hero,t=S.modeTime;
  const slide=smooth(.16,.57,t)*(1-smooth(1.38,1.78,t));
  c.save();
  c.fillStyle='#08132c';c.fillRect(0,0,1280,40*f);c.fillRect(0,720-40*f,1280,40*f);
  c.fillStyle='#ffe299';c.fillRect(0,40*f-3,1280,3);c.fillRect(0,720-40*f,1280,3);
  if(slide>0){
    c.globalAlpha=slide;c.translate(0,9);c.scale(1,.83);
    const cpu=p.i, w=faces.naturalWidth/4,h=faces.naturalHeight/2;
    c.save();if(cpu){c.translate(1280,0);c.scale(-1,1)}
    c.translate(-630*(1-slide),0);
    const g=c.createLinearGradient(470,0,1270,0);
    g.addColorStop(0,'#04112e');g.addColorStop(.57,'#091432de');g.addColorStop(1,'#08142c00');
    poly(g,0,85,1280,30,1280,188,0,253);
    for(let i=0;i<13;i++){
      const x=565+(i*187+t*540)%718,y=i%2?55:213;
      poly(i%3?'#fff2b0':color,x,y-24*(x-565)/600,x+192,y-7-24*(x-565)/600,x,y-24*(x-565)/600+i%4+1);
    }
    poly('#fff9cb',0,58,618,38,506,226,0,260);
    poly(color,0,68,602,45,483,225,0,251);
    c.save();c.beginPath();c.moveTo(0,72);c.lineTo(587,45);c.lineTo(472,217);c.lineTo(0,246);c.closePath();c.clip();
    const offset=[.452,.412,.473,.375,.389,.405,.407,.425][id];
    c.drawImage(faces,(id%4)*w+1,(id>>2)*h+1,w-2,h-2,-50+t*15,143-offset*799,663,799);
    c.restore();c.restore();
    c.translate(cpu?449:825,0);
    c.translate((1-slide)*315*p.dir,0);
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.fillStyle=color;c.font='900 23px Round, sans-serif';
    c.fillText(name,0,90);star(-93,90,10,'#ffdb7c');star(93,90,10,'#ffdb7c');
    c.font='900 58px Mincho,serif';
    c.lineWidth=8;c.strokeStyle='#071026';c.strokeText(move,0,149);
    const gradient=c.createLinearGradient(0,122,0,179);
    gradient.addColorStop(0,'#ffffff');gradient.addColorStop(.7,'#fff6c5');gradient.addColorStop(1,'#ffcf69');
    c.shadowColor=color;c.shadowBlur=12;c.fillStyle=gradient;c.fillText(move,0,149);
  }
  c.restore();
}
function rush(S,f){
  const {p}=S.clash, t=S.modeTime;
  c.save();
  c.globalAlpha=f;
  c.fillStyle='#0c103e55';c.fillRect(0,0,1280,720);
  const v=unit(t*.87);
  for(let i=0;i<96;i++){
    const a=i*2.4,cosA=cos(a),sinA=sin(a);
    const frac=(i*.67+t*(t>1.28?-2.1:1.42)+8)%1;
    const dist=.65+frac*.8;
    const x=640+cosA*620*dist,y=379+sinA*357*dist;
    const w=i%4+1;
    c.globalAlpha=f*frac*(.41+.56*v);
    poly(i%3?'#fffacb':p.hero.color,x-w*sinA,y+w*cosA,x+w*sinA,y-w*cosA,x-cosA*182*frac,y-sinA*119*frac);
  }
  c.restore();
}
function shock(S,pt){
  const {p}=S.clash,T=S.modeTime-1.28;
  const u=unit(T/.59),col=p.hero.color;
  c.save();c.translate(pt.x,pt.y);
  if(T<0){
    const power=smooth(-.63,0,T);
    c.globalAlpha=power;
    const r=185*(1-power)+33;
    oval(0,0,r,r,col,4);oval(0,0,r+10,r+10,'#fff8b4',1);
    for(let i=0;i<10;i++){
      const a=T*4+i*TAU/10;
      star(r*cos(a),r*sin(a),7+power*11,i%2?'white':col);
    }
  }else{
    const spread=1-(1-u)**2;
    if(T<.12){
      c.fillStyle='rgba(255,253,207,'+(.74*(1-T/.12))+')';
      c.fillRect(-1280,-720,2560,1440);
    }
    c.globalAlpha=1-u;
    glow(0,0,284,col);
    for(let i=0;i<44;i++){
      const a=i*2.4,r=99+spread*(175+i%6*59);
      const X=cos(a)*r,Y=sin(a)*r;
      const w=(1-u)*(4+i%8);
      poly(i%2?'#fffcb0':col,X,Y,X*.32-w*sin(a),Y*.32+w*cos(a),X*.3+w*sin(a),Y*.3-w*cos(a));
      star(X,Y,w*1.9,'#fffffe');
    }
    for(let i=0;i<3;i++){
      const r=(38+spread*355)*(1-i*.17);
      oval(0,0,r,r*(.47+i*.24),i%2?col:'#fff9da',1+(1-u)*11,1.78);
    }
    star(0,0,215*(1-u),'#fffff8');
  }
  c.restore();
}
function draw(S){
  const t=S.modeTime,f=S.clash?smooth(0,.55,t)*(1-smooth(1.5,2.04,t)):0;
  const proj=projection(f),b=S.ball;
  c.save();
  const shake=45*S.shake;
  if(shake){
    c.translate(640+shake*sin(S.time*142),360+shake*cos(S.time*179));
    const z=1+.004*shake;c.scale(z,z);c.translate(-640,-360);
  }
  stage(S,proj,f);
  if(b&&!f&&S.mode==='rally'&&b.owner&&!b.bounces)target(S,b,proj);
  if(b){
    const a=proj(b.x,b.z);
    oval(a.x,a.y,a.s*.21,a.s*.084,'#301a347a');
  }
  if(f)rush(S,f);
  const actors=[...S.ps,...S.props];
  actors.sort((a,b)=>proj(a.x,a.z).y-proj(b.x,b.z).y);
  let net=false,contact;
  for(const a of actors){
    const pt=proj(a.x,a.z);
    if(!net&&pt.y>=proj(0,0).y){
      Court.net(c,proj,S.time,f);net=true;
    }
    if(a.hero){
      const hit=fighter(S,a,proj,f);
      if(hit)contact=hit;
    }else if(f<.88){
      const tree=a.type==='tree',height=tree?4.8*(1-smooth(9.05,9.5,a.age)):3.32;
      c.save();c.globalAlpha=1-smooth(0,.88,f);
      Summons.draw(c,a.type,pt.x,pt.y,height*pt.s,S.time,a.age,a.dir,.42-f*.24);
      c.restore();
    }
  }
  if(!net)Court.net(c,proj,S.time,f);
  for(const v of S.bursts)pulse(v,proj);
  if(contact)shock(S,contact);
  shot(S,proj,f,contact);
  c.restore();
  if(f)cutIn(S,f);
}
window.Vista={ready,draw};
})();
