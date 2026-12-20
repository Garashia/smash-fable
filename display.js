// One projection for the whole rally, including the 90-degree smash dolly.
(() => {
'use strict';
const c=document.getElementById('screen').getContext('2d',{alpha:false,willReadFrequently:true});
const image=src=>{const im=new Image();im.src='assets/'+src+'.webp';return im};
const land=image('land');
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
const finish=createFinisher(c,{image,mix,unit,smooth,oval,star,poly,glow,tennisBall});
const ready=Promise.all([land.decode(),finish.ready]);
function shot(S,proj){
  const b=S.ball;
  if(!b){
    const p=S.ps[S.server],pt=proj(p.x-p.dir*.62,p.z,1.23+.17*sin(S.time*5));
    tennisBall(pt.x,pt.y,.17*pt.s,'#fff149',false);return;
  }
  const lob=b.kind==='lob',hot=b.kind==='smash';
  const mid=proj(b.x,b.z,b.h);
  const {x,y}=mid,r=max(7.7,mid.s*.18),color=b.color;
  if(hot)finish.liveTrail(S,proj,mid,r);
  else{
    const list=S.trail;
    c.save();c.lineCap='round';c.globalAlpha=.94;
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
  const x=ground.x,y=ground.y,feet=y,h=ground.s*2.32;
  const dir=p.i?'front':'back';
  let pose=p.pose,phase=pose==='idle'?(S.time*.94)%1:pose==='run'?p.run%1:pose==='win'?unit(t/1.29):1-p.poseLeft/p.duration;
  oval(x,y+1,h*.326,h*.064,'#32133155');
  oval(x,y,h*.217,h*.045,'#27123066');
  if(p.taunt>0&&p.hero.id!==0)Summons.aura(c,x,y,h,S.time,.96-p.taunt,.38);
  if(p.roll>0&&!S.clash){
    for(let k=3;k>0;k--){
      const back=proj(p.x-p.ux*.36*k,p.z-p.uz*.36*k);
      c.globalAlpha=.32/k;
      Heroes.draw(c,p.hero.id,'roll',unit(phase-.06*k),back.x,back.y,h,dir);
    }
    c.globalAlpha=1;
  }
  c.save();c.translate(x,feet);
  Heroes.draw(c,p.hero.id,pose,phase,0,0,h,dir);
  c.restore();
  if(!p.i&&S.mode!=='serve'){
    c.save();c.globalAlpha=1-f;
    const Y=feet-h*1.11-14+sin(S.time*4)*3;
    poly('#142543',x-14,Y-10,x+14,Y-10,x,Y+6);
    poly('#55efff',x-10,Y-8,x+10,Y-8,x,Y+2);
    c.restore();
  }
}
function draw(S){
  const cam=finish.camera(S),{f,skyMix}=cam;
  const proj=projection(f),b=S.ball;
  c.save();
  const shake=45*S.shake;
  if(shake){
    c.translate(640+shake*sin(S.time*142),360+shake*cos(S.time*179));
    const z=1+.004*shake;c.scale(z,z);c.translate(-640,-360);
  }
  if(skyMix<1){
    stage(S,proj,f);
    if(b&&!f&&S.mode==='rally'&&b.owner&&!b.bounces)target(S,b,proj);
    if(b&&!S.clash){
      const a=proj(b.x,b.z);
      oval(a.x,a.y,a.s*.21,a.s*.084,'#301a347a');
    }
    for(const v of S.bursts)if(v.type==='crater')finish.groundHit(v,proj);
    const actors=[...S.ps,...S.props];
    actors.sort((a,b)=>proj(a.x,a.z).y-proj(b.x,b.z).y);
    let net=false;
    for(const a of actors){
      const pt=proj(a.x,a.z);
      if(!net&&pt.y>=proj(0,0).y){
        Court.net(c,proj,S.time,f);net=true;
      }
      if(a===S.clash?.p)continue;
      if(a.hero){
        c.save();c.globalAlpha=1-skyMix;
        fighter(S,a,proj,f);c.restore();
      }else if(f<.88){
        const tree=a.type==='tree',height=tree?4.8*(1-smooth(9.05,9.5,a.age)):3.32;
        c.save();c.globalAlpha=1-smooth(0,.88,f);
        Summons.draw(c,a.type,pt.x,pt.y,height*pt.s,S.time,a.age,a.dir,.42-f*.24);
        c.restore();
      }
    }
    if(!net)Court.net(c,proj,S.time,f);
    for(const v of S.bursts)if(v.type!=='crater')pulse(v,proj);
  }
  if(S.clash)finish.render(S,proj,cam);
  else shot(S,proj);
  c.restore();
}
window.Vista={ready,draw};
})();
