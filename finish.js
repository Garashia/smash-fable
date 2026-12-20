'use strict';
// Compose the overhead shot in the attacker's local coordinates.
// The same racket socket drives the ball, the stroke ribbon and the contact flash.
window.createFinisher=function(c,{image,mix,unit,smooth,oval,star,poly,glow,tennisBall}){
const {min,max,sin,cos,abs,hypot,atan2,PI}=Math, TAU=PI*2;
const atlas=[image('finish0'),image('finish1')],sky=image('tempest');
document.fonts?.load('400 96px Ink','星降りの魔球').catch(()=>{});
const palettes=[
 ['#9950ff','#e593ff','#ffe8aa'],['#1460ff','#4addff','#ffef94'],
 ['#03985f','#44ffc6','#dfff82'],['#ed3513','#ff7726','#ffe57f'],
 ['#0377ba','#36eaff','#f0ffee'],['#ca053c','#ff176c','#ffb451'],
 ['#ea5b04','#ffb70c','#fff990'],['#3732e8','#35b1ff','#91fffa']
];
const meteor=createMeteor(c,{image,unit,mix,smooth,star,oval,poly,glow,tennisBall,
  sweep,shatter,comet,halo,palettes});
const ready=Promise.all([...atlas.map(a=>a.decode()),sky.decode(),meteor.ready]);
const hash=i=>{const n=sin(i*15.52+8.71)*6371;return n-Math.floor(n)};
const dot=(x,y,r,col)=>oval(x,y,r,r,col);
const line=(x,y,X,Y,w,col)=>{
  c.beginPath();c.moveTo(x,y);c.lineTo(X,Y);c.lineWidth=w;c.strokeStyle=col;c.stroke();
};
// Crisp trails with tapered, irregular edges.
function shard(x,y,X,Y,w,col){
  const dx=X-x,dy=Y-y,k=w/max(1,hypot(dx,dy));
  poly(col,x-dy*k,y+dx*k,X,Y,x+dy*k,y-dx*k);
}
function bolt(x,y,X,Y,w,col,seed){
  const n=11;c.beginPath();c.moveTo(x,y);
  for(let i=1;i<n;i++){
    const u=i/n,off=(hash(seed+i)-.5)*.24;
    c.lineTo(mix(x,X,u)+(Y-y)*off,mix(y,Y,u)-(X-x)*off);
  }
  c.lineTo(X,Y);c.lineWidth=4*w;c.strokeStyle=col+'64';c.stroke();
  c.lineWidth=w;c.strokeStyle='#fffddc';c.stroke();
}
function arc(x,y,r,a,b,w,col){
  c.beginPath();c.arc(x,y,r,a,b);c.strokeStyle=col;c.lineWidth=w;c.stroke();
}
function crescent(x,y,r,angle,color){
  c.save();c.translate(x,y);c.rotate(angle);
  c.beginPath();c.arc(0,0,r,.21*PI,1.79*PI);
  c.bezierCurveTo(-.81*r,-r,-.81*r,r,.79*r,.61*r);
  c.fillStyle=color;c.fill();c.restore();
}
function halo(x,y,r,t,col,ring){
  c.save();c.translate(x,y);c.rotate(t);
  arc(0,0,r,0,TAU,1.4,col);
  for(let i=0;i<ring;i++){
    c.rotate(TAU/ring);
    arc(0,0,r+8,0,TAU/ring*.63,3,col);
    star(0,r,14,col);
    line(0,r,r*sin(.667*PI),r*cos(.667*PI),1,col);
  }
  c.restore();
}
// Resolve each elemental effect in the space behind the player's silhouette.
function element(id,t,x,y,colors){
  const [dark,hot,light]=colors, u=smooth(.25,1.03,t);
  const r=204+42*u;
  c.save();
  c.globalCompositeOperation='lighter';
  glow(x,y,381,dark+'ad');
  c.globalAlpha=.75;
  if(id===0){
    halo(x,y,r,t*.63,'#d37aff',12);
    crescent(x-115,y-90,168,-.86,'#ffda82');
    for(let i=0;i<10;i++){
      const a=i*2.4+t*.4,d=r+64*sin(i*12);
      star(x+d*cos(a),y+d*sin(a),11+8*sin(a*4),'#fff8c0');
    }
  }else if(id===1){
    glow(x,y-92,348,'#ffb045');
    for(const dir of [-1,1]){
      for(let i=0;i<9;i++){
        const w=197+165*(1-i/9),a=i*.145-.98-.23*u;
        const X=x+dir*cos(a)*w,Y=y+sin(a)*w;
        poly(i%2?'#ffe280':'#e1ffff',x,y,X,Y,X-dir*75,Y+100);
      }
    }
    arc(x,y,227,0,TAU,4,light);arc(x,y,234,0,TAU,1,light);
  }else if(id===2){
    for(let j=0;j<5;j++){
      c.save();c.translate(x,y);c.rotate(-.4+j*.086);c.scale(1,.25+j*.05);
      const a=t*4+j*2;arc(0,0,364-j*22,a,a+4,3+j,hot);arc(0,0,352-j*22,a,a+3.8,2,light);c.restore();
    }
    for(let i=0;i<28;i++){
      const a=t*3+hash(i)*TAU,rad=205+90*hash(i+44);
      oval(x+rad*cos(a),y+rad*sin(a)*.9,6,17,i%2?light:hot,0,a+.45);
    }
  }else if(id===3){
    for(let i=0;i<41;i++){
      const u=(i*.79+t*.77)%1,X=-32+735*hash(i),Y=863-u*970;
      const r=4+hash(46+i)*35;
      shard(X,Y,X-157,Y+259,r,hot+'88');c.save();c.translate(X,Y);c.rotate(t+i);
      poly(light,-r,-.6*r,.39*r,-r,r,.32*r,-.76*r,.72*r);
      c.restore();
    }
  }else if(id===4){
    for(let i=0;i<35;i++){
      const u=(hash(i)+t*.99)%1,X=-50+hash(i*31)*990-u*371,Y=u*890-140;
      const r=1+8*hash(i*7);
      shard(X,Y,X+157,Y-350,r,hot);shard(X,Y,X+133,Y-306,r*.4,light);
      star(X,Y,r*2.5,light);
    }
  }else if(id===5){
    for(let i=0;i<7;i++){
      const a=t*1.9+i*TAU/7;
      c.save();c.translate(x,y);c.rotate(a);
      c.beginPath();c.moveTo(0,-94);c.bezierCurveTo(132,-331,321,-280,366,39);
      c.quadraticCurveTo(222,-236,156,-103);c.quadraticCurveTo(215,-177,0,-94);
      c.fillStyle=i%2?dark:hot;c.fill();c.restore();
    }
    halo(x,y,r*.88,-t,light,6);
  }else if(id===6){
    for(let i=0;i<13;i++){
      const a=i*2.4+t*.25;
      bolt(x+cos(a)*50,y+sin(a)*55,x+cos(a)*470,y+sin(a)*470,1.6+3*hash(i),hot,i*21+Math.floor(t*14));
    }
    arc(x,y,r,0,TAU,3,hot);
  }else{
    crescent(x,y,r,t-1.8,'#69faff');crescent(x,y,r*1.27,t+1.11,'#5d6dff');
    for(let i=0;i<16;i++){
      const Y=-49+hash(i+98)*888;
      shard(-130,Y,918,Y-293,5,hot+'99');
    }
  }
  c.restore();
}
function rush(t,x,y,colors){
  const v=unit((t-.15)*1.32);
  c.save();
  for(let j=0;j<100;j++){
    const a=hash(j)*TAU,dx=cos(a),dy=sin(a),h=hash(j*24+3);
    const u=(hash(j*7+1)+t*(t>1.04?-2.33:1.23))%1;
    const r=500+(u<0?1+u:u)*260,dist=r-(109+h*192);
    c.globalAlpha=(.11+.55*h)*v;
    shard(x+dx*r*1.4,y+dy*r,x+dx*dist*1.4,y+dy*dist,1+4*h,j%3?colors[1]:'#ffffff');
  }
  c.restore();
}
function signature(p,t,v,colors,counterName){
  const {id}=p.hero,move=counterName||p.hero.move;
  const [dark,hot,light]=colors;
  const slide=(1-v)*845;
  c.save();c.translate(slide,0);
  const X=726-(t-.36)*52,tilt=206;
  // Diagonal ink cut, mirrored artwork for the opponent.
  c.save();c.beginPath();c.moveTo(X,-2);c.lineTo(1295,-2);c.lineTo(1295,722);c.lineTo(X-tilt,722);c.closePath();c.clip();
  const img=atlas[id>>2],s=img.width*.5,u=img.height*.5;
  const sz=784,sx=(id%2)*s+2,sy=((id>>1)%2)*u+2;
  // Keep the face inside the diagonal. Reflect the edge into the lower corner.
  c.save();c.translate(644+(t-.35)*38,0);
  c.drawImage(img,sx,sy,s-4,u-4,-sz,-32,sz+1,sz);
  c.scale(-1,1);c.drawImage(img,sx,sy,s-4,u-4,-sz,-32,sz,sz);
  c.restore();
  const shade=c.createLinearGradient(0,371,0,716);
  shade.addColorStop(0,'#04072900');shade.addColorStop(.7,'#0605239e');shade.addColorStop(1,'#030620de');
  c.fillStyle=shade;c.fillRect(468,354,835,373);
  c.restore();
  c.save();c.translate(X,0);c.transform(1,0,-tilt/720,1,0,0);
  for(const [d,w,col] of [[-14,27,'#0a0620'],[-6,10,dark],[4,5,'#fff9cf'],[11,3,hot],[-19,3,hot]]){
    c.fillStyle=col;c.fillRect(d,-3,w,730);
  }
  for(let i=0;i<54;i++){
    const y=((hash(i)*1332+670*t)%1250)-315,d=35*hash(i*48)-17;
    shard(d,y,d+hash(i)*9,y-72-225*hash(i+51),1+hash(i+31)*6,i%3?hot:'#fffdc4');
  }
  c.restore();
  c.translate(917,563);if(p.i)c.scale(-1,1);
  c.rotate(-.115);c.transform(1,0,-.135,1,0,0);
  if(counterName){
    c.font='800 36px Regal,serif';c.textAlign='center';c.textBaseline='middle';
    c.strokeStyle='#170727';c.lineWidth=9;c.strokeText('C O U N T E R',0,-101);
    c.fillStyle=light;c.fillText('C O U N T E R',0,-101);
    for(const i of [-1,1])star(i*164,-101,15,hot);
  }
  const w=move.length>5?655:move.length>4?575:521;
  for(let i=0;i<25;i++){
    const y=113*hash(i*57)-53,x=70*hash(i*31);
    shard(-w*.49+x,y,w*.53+hash(i+51)*85,y-12*hash(i+1),5+24*hash(i+30),i%4?'#070518d9':dark+'bf');
  }
  shard(-w*.53,73,w*.63,46,11,hot);
  shard(w*.53,52,-w*.55,84,3,light);
  const size=min(138,Math.floor((w+28)/move.length));
  c.font='400 '+size+'px Ink, Mincho, serif';c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
  c.strokeStyle='#100b21';c.lineWidth=9;c.strokeText(move,0,0,w);
  c.fillStyle=hot;c.fillText(move,2,6,w);
  const g=c.createLinearGradient(0,-42,0,64);
  g.addColorStop(0,'white');g.addColorStop(.62,'#fffdda');g.addColorStop(1,'#ffce68');
  c.strokeStyle=g;c.lineWidth=1.4;c.strokeText(move,0,0,w);c.fillStyle=g;c.fillText(move,0,0,w);
  star(-w*.46,74,26,'#ffffba');
  c.restore();
}
function sweep(id,phase,x,y,h,colors){
  if(phase<.45||phase>.88)return;
  // Interpolate the discrete, pre-rendered string centers with a smooth curve.
  const points=[];
  for(let i=7;i<=16;i++)points.push(Heroes.tip(id,'smash',i/20,x,y,h,'right'));
  function at(z){
    const u=max(1,min(7.999,z*20-7)),i=Math.floor(u),k=u-i;
    const [a,b,d,e]=points.slice(i-1,i+3);
    return ['x','y'].map(s=>b[s]+.5*k*((d[s]-a[s])+k*((2*a[s]-5*b[s]+4*d[s]-e[s])+k*(3*(b[s]-d[s])+e[s]-a[s]))));
  }
  const path=[];
  const to=min(.75,phase),from=max(.4,phase-.24);
  for(let i=0;i<=27;i++){
    const v=i/27,u=mix(from,to,v),[X,Y]=at(u),[x1,y1]=at(u-.002),[x2,y2]=at(u+.002);
    const k=1/max(.01,hypot(x2-x1,y2-y1)),nx=(y2-y1)*k,ny=(x1-x2)*k;
    path.push({X,Y,nx,ny,r:sin(v*2.09)*h*.16});
  }
  function blade(near,far,col){
    c.fillStyle=col;c.beginPath();
    for(let j=0;j<56;j++){
      const {X,Y,nx,ny,r}=path[j<28?j:55-j];
      const d=(j<28?near:far)*r;
      c.lineTo(X+d*nx,Y+d*ny);
    }
    c.closePath();c.fill();
  }
  c.save();
  c.globalAlpha=1-smooth(.63,.84,phase);
  blade(-1.21,1.34,colors[0]+'88');blade(-.59,.93,colors[1]);blade(-.15,.81,'#fffdec');
  blade(1.1,1.19,colors[2]);blade(-.85,-.78,'#ffffff');
  c.restore();
}
function shatter(t,x,y,col){
  const f=unit(t/.35),v=1-(1-f)**3;
  c.save();c.translate(x,y);c.rotate(.44);
  const blink=t<.047;
  if(blink){
    c.fillStyle='#120823e8';c.fillRect(-2000,-2000,4000,4000);
  }
  c.globalAlpha=1-f;
  for(let i=0;i<70;i++){
    const a=i*2.4,r=145+595*hash(i+73),d=r*(.2+v);
    const dx=cos(a),dy=sin(a);
    const w=2+12*hash(i*39);
    const color=i%4===0?'#ffffff':col[i%3];
    const z=blink?23:d*(.27+hash(i+31)*.6);
    shard(dx*z,dy*z,dx*d,dy*d,w,color);
    if(!blink)poly(color,dx*d-w,dy*d-3*w,dx*d+w,dy*d+2*w,dx*d+w*1.6,dy*d-w);
  }
  for(let i=0;i<4;i++){
    const a=i*1.5+.5;bolt(0,0,cos(a)*(185+105*v),sin(a)*(204+163*v),3,col[1],i*9+Math.floor(t*17));
  }
  c.globalCompositeOperation='lighter';
  const r=88+380*v;
  oval(0,0,r*.48,r,col[1],25*(1-v)+2);oval(0,0,r*.44,r*.93,'white',9*(1-v)+1);
  oval(0,0,r,r*.92,col[2],5);
  glow(0,0,311,col[1]+'cc');
  star(0,0,365,'#ffffff');c.rotate(.8);star(0,0,166,col[2]);c.restore();
}
// Pointed comet and split wake in the ball's tangent frame, including during live play.
function comet(x,y,ax,ay,r,col,t,id){
  const L=hypot(x-ax,y-ay);
  if(L<1)return;
  const a=atan2(y-ay,x-ax),w=min(r*1.56,L*.21);
  c.save();c.translate(x,y);c.rotate(a);
  glow(0,0,5*r,col[0]);
  for(let i=0;i<13;i++){
    const d=hash(i*3)*.74+.35,s=i%2?1:-1;
    const k=(i*.43+t*3)%1;
    const off=s*(.3+hash(i))*w;
    c.beginPath();c.moveTo(0,off);c.lineTo(-L*k,off*(1.01+hash(i)));
    c.lineTo(-L*d,off*(1.4+hash(i))+.25*w*sin(i+t*20));c.lineTo(0,0);c.closePath();
    c.fillStyle=col[i%2]+'96';c.fill();
    shard(-L*k,off*(1.4+k),-L*k-81,off*(1.85+k),2+k,col[1]);
  }
  shard(0,0,-L*1.16,0,w,col[1]);shard(0,0,-L*.95,0,w*.72,col[2]);shard(0,0,-L*.85,0,w*.52,'#fff');
  if(id===6||id===1){
    bolt(-L*.9,0,0,-w*.68,r*.14,col[2],Math.floor(t*36));
  }else if(id===0||id===7){
    for(let i=0;i<11;i++)star(-L*hash(i+13),w*(hash(i)*6-3),r*hash(i)*.7,col[i%3]);
  }
  if(r>14)for(let i=0;i<3;i++){
    const k=(i*.333+t*3)%1;
    c.globalAlpha=unit(1-k);oval(-k*L,0,.96*w,w*(1.4+2.95*k),i===0?col[1]:'#fffee5',5-4*k);
  }
  c.restore();
}
function groundHit(v,proj){
  const {x,y,s}=proj(v.x,v.z),u=unit(v.age/.54),k=1-(1-u)**3;
  c.save();c.globalAlpha=1-u;
  oval(x,y,s*1.3*k,s*.59*k,'#692942ba');
  for(let j=0;j<15;j++){
    const a=j*2.4,d=s*(.82+hash(j*8))*k,X=x+d*cos(a),Y=y+d*sin(a)*.52;
    shard(x,y,X,Y,4,'#3c1934');
    const height=sin(PI*u)*s*(.58+1.4*hash(j*6));
    shard(X,Y,X+s*cos(a)*.45,Y-height,5,j%2?v.color:'#ffe19d');
    const r=s*.17*hash(j+10);
    poly('#954729',X-r,Y-height-r,X+r,Y-height,X+r,Y-height+r,X-r,Y-height+.4*r);
  }
  oval(x,y,s*2.4*k,s*1.08*k,v.color,s*.18*(1-u));
  oval(x,y,s*2.8*k,s*1.26*k,'#ffedbf',s*.07*(1-u));
  c.restore();
}
function camera(S){
  if(!S.clash)return {f:0,skyMix:0};
  if(S.clash.meteor)return meteor.camera(S);
  const t=S.modeTime,{end}=S.clash.timing;
  return {f:smooth(0,.405,t)*(1-smooth(1.32,end,t)),skyMix:smooth(.16,.385,t)*(1-smooth(1.295,1.58,t))};
}
function render(S,proj,view){
  if(S.clash.meteor)return meteor.render(S,proj,view);
  const {f,skyMix}=view;
  const {p,timing,origin}=S.clash, {contact,release,end}=timing;
  const t=S.modeTime,d=p.dir,id=p.hero.id,b=S.ball,colors=palettes[id];
  const nx=x=>d===1?x:1280-x;
  const kJump=smooth(.19,.675,t)*(1-smooth(1.17,1.64,t));
  const phase=t<.26?.17*smooth(0,.26,t):t<.81?mix(.17,.405,smooth(.26,.81,t))
    :t<.947?mix(.405,.49,smooth(.81,.947,t))
    :t<contact?mix(.49,.55,((t-.947)/(contact-.947))**2.4)
    :t<release?.55:t<1.32?mix(.55,.75,1-(1-unit((t-release)/.17))**2):mix(.75,1,smooth(1.32,end,t));
  const side=f>.43,dir=side?'right':p.i?'front':'back';
  const base=proj(p.x,p.z),blend=smooth(.14,.99,f);
  const height=mix(base.s*2.32,306+35*kJump,blend);
  const travel=1-(1-unit((t-release)/.212))**2;
  const pan=455*(1-smooth(1.34,1.56,t))*unit((t-release)/.265)**1.6;
  const x=mix(nx(base.x),334+68*smooth(.17,contact,t)+107*smooth(release,1.48,t)-pan,blend);
  const y=mix(base.y,675,blend)-106*kJump;
  const tip=Heroes.tip(id,'smash',.55,402,569,341,'right');
  const world=proj(b.x,b.z,b.h);
  const follow=smooth(1.318,end,t);
  c.save();
  if(p.i){c.translate(1280,0);c.scale(-1,1)}
  // Move in as the illustrated panel leaves. Keep the eyes, string bed
  // and ball in one camera transform right through contact.
  const push=smooth(.72,.993,t)*(1-smooth(1.145,1.405,t));
  c.save();
  if(push){
    const zoom=1+.29*push;
    c.translate(315+110*push,334);
    c.scale(zoom,zoom);
    c.translate(-315,-334);
  }
  if(skyMix){
    c.save();c.globalAlpha=skyMix;
    c.drawImage(sky,-16-t*80-.21*pan,-130+90*kJump,1534,867);
    c.restore();
    c.save();c.globalAlpha=skyMix; // entrance wipe
    if(skyMix<1)glow(x,y-height*.6,500,colors[0]+'ac');
    if(skyMix>.72){
      c.save();c.globalAlpha=(skyMix-.72)/.28;
      element(id,t,x,y-height*.55,colors);rush(t,tip.x,tip.y+142,colors);
      c.restore();
    }
    for(let i=0;i<64;i++){
      const X=hash(i)*1280,Y=780-((hash(i*75)+t*.54)%1)*845,r=hash(i+42);
      shard(X,Y,X-49*r,Y+118*r,1+3*r,colors[i%3]+'b8');
      if(i%3===0)star(X,Y,9*r,'#fffcc1');
    }
    c.restore();
  }
  if(skyMix<1){
    c.save();c.globalAlpha=1-skyMix;
    oval(x,mix(base.y,672,blend),height*.34,height*.066,'#240e2266');c.restore();
  }
  if(t>.2&&t<1.46){
    glow(x,y-height*.53,height*.72,colors[0]+'91');
    // Short exposures during takeoff and follow-through.
    const tail=smooth(.23,.37,t)*(1-smooth(.43,.7,t))+.82*smooth(1.14,1.2,t)*(1-smooth(1.23,1.42,t));
    if(tail>0){
      c.save();c.globalCompositeOperation='lighter';
      for(let j=3;j>0;j--){
        c.globalAlpha=.17*tail/j;
        Heroes.draw(c,id,'smash',max(0,phase-j*.039),x-j*42,y+j*33*(t<1?1:-1),height,dir);
      }
      c.restore();
    }
  }
  if(side)sweep(id,phase,x,y,height,colors);
  c.save();c.translate(x,y);if(p.i&&!side)c.scale(-1,1);
  Heroes.draw(c,id,'smash',phase,0,0,height,dir);
  c.restore();
  if(t>=contact&&t<1.39)shatter(t-contact,tip.x-pan,tip.y-pan*.42,colors);
  // The camera starts following the ball just beyond contact and rejoins the real trajectory.
  
  const localX=tip.x+85*(1-smooth(.41,contact,t))+travel*211;
  const localY=tip.y-65*(1-smooth(.38,contact,t))+travel*216;
  const hold=smooth(.07,.39,t)*(1-follow);
  const X=mix(nx(world.x),localX,hold),Y=mix(world.y,localY,hold);
  const R=mix(max(7.7,world.s*.18),t<contact?19+6*smooth(.48,1,t):27+32*travel,hold);
  if(t>release){
    const src=proj(origin.x,origin.z,origin.h);
    comet(X,Y,mix(tip.x-pan,nx(src.x),follow),mix(tip.y-pan*.42,src.y,follow),R,colors,t,id);
  }else if(t>.32){
    const charge=smooth(.32,.95,t);
    glow(X,Y,112*charge+1,colors[1]);
    for(let j=0;j<18;j++){
      const a=j*2.4+t*4.31,r=R+128*((t*1.65+hash(j))%1)*(1-charge*.93);
      const dx=cos(a),dy=sin(a);
      shard(X+r*dx,Y+r*dy,X+(r+29)*dx,Y+(r+29)*dy,2.1,colors[(j+2)%3]);
    }
    star(X,Y,R*(2+charge),'#ffffbb');
  }
  tennisBall(X,Y,R,colors[2],true);
  c.restore();
  const v=smooth(.203,.355,t)*(1-smooth(.765,.923,t));
  if(v>0)signature(p,t,v,colors,S.clash.name);
  c.restore();
}
function liveTrail(S,proj,pt,r){
  if(!S.trail.length)return;
  const p=S.ps[S.ball.owner],tail=S.trail[S.trail.length-1],a=proj(tail.x,tail.z,tail.h);
  comet(pt.x,pt.y,a.x,a.y,r*1.36,S.ball.meteor?['#e72820','#ff8525','#fff4a8']:palettes[p.hero.id],S.time,p.hero.id);
}
return {ready,camera,render,groundHit,liveTrail};
};
