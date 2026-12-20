'use strict';
// Spring counter. Work in the attacking player's local view until the
// meteor rejoins the ball's live trajectory above the net.
window.createMeteor=function(c,{image,unit,mix,smooth,star,oval,poly,glow,tennisBall,
  sweep,shatter,comet,halo,palettes}){
  const {sin,cos,PI,min,max,hypot}=Math,TAU=2*PI;
  const sky=image('zenith');
  const ready=sky.decode();
  const noise=i=>{const v=sin(i*18.31+7.4)*46067;return v-Math.floor(v)};
  function camera(S){
    const t=S.modeTime;
    return {f:smooth(.02,.38,t)*(1-smooth(2.01,S.clash.timing.end,t)),
            skyMix:smooth(.435,.678,t)*(1-smooth(2.02,2.31,t))};
  }
  function line(x,y,u,v,w,color){
    c.beginPath();c.moveTo(x,y);c.lineTo(u,v);c.lineWidth=w;c.strokeStyle=color;c.stroke();
  }
  function sigil(x,y,r,t,colors){
    const [,hot,light]=colors;
    c.save();c.translate(x,y);c.scale(r,r);
    c.globalCompositeOperation='lighter';
    halo(0,0,267,t*.45,light+'c8',12);
    halo(0,0,232,-t*.52,hot+'da',8);
    oval(0,0,255,255,light,2);
    oval(0,0,292,292,hot,1.8);
    c.rotate(t*.45);
    for(let k=0;k<12;k++){
      c.rotate(TAU/12);
      for(let j=1;j<10;j++){
        c.rotate(TAU/120);
        line(0,276,0,j===5?289:281,1.8,j===5?light:hot);
      }
      c.rotate(-TAU*9/120);
      poly(light,0,255,9,278,0,301,-9,278);
      poly('#5d2572',0,264,5,278,0,292,-5,278);
      star(0,277,9,light);
      if(k%3===0)star(0,303,35,'#fffae8');
    }
    c.restore();
  }
  // A diagonal brush title, on the side opposite the athlete. Its glyphs
  // always read left-to-right, even in the CPU's reflected view.
  function title(name,t,foe,colors){
    const v=smooth(.78,.99,t)*(1-smooth(1.55,1.66,t));
    if(!v)return;
    const [dark,hot,light]=colors;
    c.save();c.globalAlpha=v;
    c.translate(foe?325:948,422+(1-v)*90);
    c.rotate(-.162);c.transform(1,0,-.11,1,0,0);
    for(let i=0;i<23;i++){
      const y=noise(i)*99-48,x=noise(70+i)*75;
      poly(i%5?'#100f37cb':dark,-334+x,y,325+x*.36,y-22,-270+x,y+28);
    }
    poly(light,-313,67,306,48,-214,70);
    poly(hot,-210,78,289,51,348,57);
    star(249,61,27,'#fff5a4');
    c.textAlign='center';c.textBaseline='middle';c.lineJoin='round';
    c.font='800 35px Regal,serif';
    c.strokeStyle='#130f27';c.lineWidth=8;c.strokeText('C O U N T E R',0,-85);
    c.fillStyle=light;c.fillText('C O U N T E R',0,-85);
    for(const a of [-1,1]){
      star(161*a,-85,13,light);poly(light,177*a,-83,177*a,-87,267*a,-85);
    }
    const size=min(117,Math.floor(615/name.length));
    c.font='400 '+size+'px Ink, Mincho, serif';
    c.strokeStyle='#130e2b';c.lineWidth=10;c.strokeText(name,0,-1,585);
    c.fillStyle=hot;c.fillText(name,1,4,585);
    const metal=c.createLinearGradient(0,-size*.5,0,size*.5);
    metal.addColorStop(0,'#fff');metal.addColorStop(.58,'#fffbd5');metal.addColorStop(1,'#ffc046');
    c.fillStyle=metal;c.fillText(name,0,-1,585);
    c.restore();
  }
  function heavens(t,alpha,col){
    const climb=smooth(.4,1.03,t),fall=smooth(1.76,2.24,t);
    c.save();c.globalAlpha=alpha;
    c.drawImage(sky,-58-22*t-76*fall,-232+169*climb-167*fall,1712,963);
    c.globalCompositeOperation='lighter';
    const speed=1-smooth(.59,.98,t)+fall;
    for(let i=0;i<65;i++){
      const w=noise(i+18),x=noise(i)*1570-145;
      const a=(noise(45+i)+climb*(.6+w)-.74*fall+t*.08)%1;
      const y=1180*(a<0?a+1:a)-220,dy=(2+308*speed)*w;
      poly(i%2?col[1]+'99':'#b4f0ff9f',x,y,x+w*4,y,x+dy*(.13+.6*fall),y+dy);
      if(i%4===0)star(x,y,5+w*11,'#fff1c4');
    }
    // Distant meteor shower at the crest of the ascent.
    for(let i=0;i<9;i++){
      const k=(noise(i*9)+t*(.35+.35*noise(i+40)))%1;
      const x=noise(134+i)*1410+k*430-264,y=k*940-105;
      poly('#ffc47887',x-124,y-211,x+4,y,x-4,y);
      line(x-39,y-66,x,y,2,'#ffedc7');
      star(x,y,10,'#ffdbb5');
    }
    c.restore();
  }
  function fire(X,Y,ax,ay,R,t,colors,id){
    const L=hypot(X-ax,Y-ay);
    if(L<2)return;
    const heat=['#f82739','#ff8116','#fff094'];
    comet(X,Y,ax,ay,R*1.14,heat,t,id);
    c.save();c.translate(X,Y);c.rotate(Math.atan2(Y-ay,X-ax));c.globalCompositeOperation='lighter';
    glow(0,0,R*3.1,'#ff752abb');
    for(let i=0;i<28;i++){
      const u=(noise(i)+4*t)%1;
      const dx=-u*L*.97;
      const dy=R*(.73+noise(i+9)+u*.74)*(i%2?1:-1);
      const width=(1-u)*R*(.05+.14*noise(i));
      poly(i%4?heat[i%3]:colors[1],dx,dy-width,dx,dy+width,dx-3.2*R*noise(i*7),dy*1.1);
    }
    oval(0,0,R*1.13,R*1.13,'#ffe389',R*.1);c.restore();
  }
  function render(S,proj,{f,skyMix}){
    const t=S.modeTime,{p,timing,origin,name}=S.clash;
    const {contact,release,end}=timing,id=p.hero.id,col=palettes[id];
    const nx=x=>p.i?1280-x:x;
    const home=proj(p.x,p.z),b=proj(S.ball.x,S.ball.z,S.ball.h);
    const eject=1-(1-unit((t-.348)/.142))**2;
    const rise=smooth(.47,.94,t),fall=smooth(release,2.185,t);
    const zoom=smooth(.04,.365,t)*(1-smooth(2.014,end,t));
    const h=mix(home.s*2.32,236+71*rise+106*smooth(1.19,1.57,t)-180*fall,zoom);
    const X=mix(nx(home.x),422+28*rise+37*smooth(.98,contact,t)-336*fall,zoom);
    const floor=mix(home.y,544+515*smooth(.48,.82,t)*(1-smooth(.87,1,t)),zoom);
    const springSize=mix(home.s*.88,93,zoom)*smooth(0,.107,t)*(1-smooth(.87,1,t));
    const flex=.63*smooth(0,.138,t)*(1-smooth(.14,.342,t))+eject;
    const feet=floor-springSize*(.24+1.51*flex);
    // The kick sends the athlete above the coiled pad. The camera takes
    // a fraction of a second to catch up, settling as the planet appears.
    const altitude=mix(382,611,rise)-245*fall-82*sin(PI*smooth(.478,.824,t));
    const Y=mix(feet,altitude,smooth(.445,.517,t)*(1-smooth(2.014,end,t)));
    const phase=t<.365?.095*smooth(0,.33,t)
      :t<.84?mix(.095,.28,smooth(.365,.84,t))
      :t<1.43?mix(.28,.45,smooth(.84,1.43,t))
      :t<contact?mix(.45,.55,unit((t-1.43)/(contact-1.43))**2)
      :t<release?.55:t<1.97?mix(.55,.75,1-(1-unit((t-release)/.21))**2):mix(.75,1,smooth(1.97,end,t));
    const side=f>.4,dir=side?'right':p.i?'front':'back';
    const tip=Heroes.tip(id,'smash',.55,487,611,413,'right');
    c.save();
    if(p.i){c.translate(1280,0);c.scale(-1,1)}
    if(skyMix)heavens(t,skyMix,col);
    if(t<.71){
      c.save();c.globalAlpha=1-smooth(.55,.69,t);
      if(t>.324){
        const radius=34+340*eject;
        oval(X,floor,radius,radius*.28,col[2],5);
        glow(X,floor,radius,col[1]);
        for(let i=0;i<27;i++){
          const x=X+(i%2?1:-1)*(.28+noise(i)*.53)*radius,dy=noise(i*5)*eject;
          poly(i%2?col[1]:col[2],x-4,floor,x+4,floor,x,floor-434*dy);
        }
      }
      if(springSize>.1)window.Arcana.spring(c,X,floor,springSize,flex,t,id);
      c.restore();
    }
    const magic=smooth(.585,.89,t)*(1-smooth(release,2.046,t));
    if(magic){
      c.save();c.globalAlpha=magic;
      const cx=X-22,cy=Y-h*.52;
      glow(cx,cy,432,col[0]);
      sigil(cx,cy,.89*magic+.11*smooth(1.12,contact,t),t,col);
      c.restore();
    }
    const echo=smooth(.34,.49,t)*(1-smooth(.5,.85,t))+smooth(1.74,1.825,t)*(1-smooth(1.86,2.03,t));
    if(echo){
      c.save();c.globalCompositeOperation='lighter';
      for(let i=3;i>0;i--){
        c.globalAlpha=.23*echo/i;
        Heroes.draw(c,id,'smash',max(0,phase-i*.032),X-i*14,Y+i*50,h,'right');
      }
      c.restore();
    }
    if(side)sweep(id,phase,X,Y,h,col);
    c.save();c.translate(X,Y);
    if(p.i&&!side)c.scale(-1,1);
    Heroes.draw(c,id,'smash',phase,0,0,h,dir);c.restore();
    if(t>=contact&&t<contact+.35)shatter(t-contact,tip.x-336*fall,tip.y-245*fall,['#ff4327','#ff962c','#fff3ab']);
    const follow=smooth(2,end,t);
    const lift=smooth(.341,.71,t);
    const ascent=t<.341?smooth(.03,.335,t):1;
    const travel=1-(1-unit((t-release)/.335))**1.55;
    const aim=smooth(.99,contact,t);
    const tx=mix(X+springSize*.52,tip.x+58*(1-aim),lift)+travel*322;
    const ty=mix(feet-34,tip.y-51*(1-aim),lift)+travel*407;
    const v=ascent*(1-follow),x=mix(nx(b.x),tx,v),y=mix(b.y,ty,v);
    const radius=mix(max(7.7,b.s*.18),15+lift*10+travel*48,v);
    if(t>release){
      const src=proj(origin.x,origin.z,origin.h);
      const ax=mix(tip.x-336*fall,nx(src.x),follow),ay=mix(tip.y-245*fall,src.y,follow);
      fire(x,y,ax,ay,radius,t,col,id);
    }else if(t>.47){
      glow(x,y,radius*4.6,col[1]);
      star(x,y,radius*(2.1+.68*aim),'#ffda8f');
      c.save();c.translate(x,y);c.rotate(t*2);
      star(0,0,radius*2.17,'#fff6cc');c.restore();
    }
    tennisBall(x,y,radius,col[2],true);
    c.restore();
    title(name,t,p.i,col);
  }
  return {ready,camera,render};
};
