// The witch's companions. All sprite work is on a 100-pixel design grid.
// The moving parts are painted once, then assembled as nearest-neighbour sprites.
(() => {
  'use strict';
  const {sin,cos,PI,round,floor,min,max,abs} = Math, TAU = 2*PI;
  const clamp = n => min(1,max(n,0));
  const smooth = n => { const q=clamp(n);return q*q*(3-2*q) };
  const ink='#2c1e38',gold='#ffbc52',cream='#fff5be';
  const pixelW=146,pixelH=120,cx=73,cy=110;
  function canvas(w,h=w){
    const c=document.createElement('canvas');c.width=w;c.height=h;
    return c.getContext('2d');
  }
  function dice(seed) {
    let state=seed;
    return n => {
      state=(Math.imul(1664525,state)+1013904223)>>>0;
      return floor(n*(state/4294967296));
    };
  }
  // Integer edges ensure every painted texel stays opaque, even at sharp corners.
  let pen;
  function layer(paint,x=0,y=0) {
    const previous=pen;
    pen=canvas(pixelW,pixelH);
    pen.translate(cx+x,cy-100+y);
    paint();
    const image=pen.canvas;
    pen=previous;
    return image;
  }
  function box(col,x,y,w=1,h=1){pen.fillStyle=col;pen.fillRect(x,y,w,h)}
  function line(col,...p) {
    pen.fillStyle=col;
    for(let k=0;k<p.length-2;k+=2){
      const x=p[k],y=p[k+1],dx=p[k+2]-x,dy=p[k+3]-y,n=max(abs(dx),abs(dy),1);
      for(let i=0;i<=n;i++)pen.fillRect(round(x+i*dx/n),round(y+i*dy/n),1,1);
    }
  }
  function poly(col,...p){
    let y0=500,y1=-500;
    for(let i=1;i<p.length;i+=2){y0=min(y0,p[i]);y1=max(y1,p[i])}
    pen.fillStyle=col;
    const cuts=[];
    for(let y=y0;y<=y1;y++){
      cuts.length=0;
      for(let i=0,j=p.length-2;i<p.length;j=i,i+=2){
        const a=p[i+1],b=p[j+1];
        if((a<=y&&b>y)||(b<=y&&a>y))cuts.push(round(p[i]+(y-a)*(p[j]-p[i])/(b-a)));
      }
      cuts.sort((a,b)=>a-b);
      for(let k=0;k<cuts.length;k+=2)pen.fillRect(cuts[k],y,cuts[k+1]-cuts[k]+1,1);
    }
    line(col,...p,p[0],p[1]);
  }
  function gem(x,y,w,h,col){
    poly(col,x-w,y,x,y-h,x+w,y,x,y+h);
  }
  const rock=['#443952','#615977','#797890','#9b9daf','#c3c4bd','#ece6c2'];
  const grass=['#28423f','#407344','#80ab40','#bfda4f','#f3ef83'];
  const blue=['#174365','#238c9d','#3bece5','#cbfff6'];
  function moss(x,y,w,seed){
    const pick=dice(seed);
    for(let i=0;i<w;i++){
      const j=round(sin(.41*i)),blade=pick(3);
      const base=y+j,depth=1+pick(3);
      box(grass[0],x+i,base,1,depth+1);
      box(grass[1],x+i,base-1,1,depth+1);
      box(grass[2],x+i,base-blade,1,blade+1);
      if(blade)box(grass[pick(4)?3:4],x+i,base-blade);
    }
  }
  // Front, sunlit bevel, shadow facet, edge chips and fissure.
  function block(x,y,w,h,tone=0){
    const r=x+w,b=y+h,w2=round(w*.24),h2=round(h*.26);
    poly(ink,x,y+h2,x+w2,y,r-3,y,r,y+4,r,b-3,r-3,b,x+3,b,x,b-4);
    poly(rock[tone+1],x+2,y+h2,x+w2,y+2,r-4,y+2,r-1,y+5,r-1,b-4,r-4,b-2,x+4,b-2,x+2,b-5);
    poly(rock[tone+3],x+2,y+h2,x+w2,y+1,r-4,y+1,r-3,y+3,x+w2+2,y+h2+1);
    poly(rock[tone+2],x+2,y+h2+1,x+w2+1,y+h2+1,r-4,y+3,r-5,b-5,x+4,b-3,x+2,b-6);
    poly(rock[tone],r-3,y+5,r-1,y+6,r-1,b-4,r-4,b-2,r-6,b-4);
    line(rock[tone+4],x+1,y+h2,x+w2,y+1,r-6,y+1);
    line(rock[tone+3],x+2,y+h2+1,x+2,b-7);
    box(rock[tone+1],x+4,b-6,2);box(rock[tone+2],x+5,y+3);
    if(w>14)line(rock[tone+1],r-7,b-3,r-9,b-7,r-8,b-8,r-10,b-10);
  }
  function golemArt(){
    const torso=layer(()=>{
      block(-21,39,42,32);
      block(-13,60,27,16);
      poly(ink,-18,43,19,43,17,58,8,69,-4,67,-15,60);
      poly(rock[1],-16,45,18,45,15,57,8,66,-3,65,-13,59);
      poly(rock[3],-15,47,14,45,9,57,4,63,-11,58);
      line(rock[4],-14,49,-10,56,1,59);
      line(rock[0],-10,47,-6,54,7,60,15,51);
      line(gold,-10,52,-5,56,6,59,14,52);
      gem(6,56,8,10,ink);gem(6,56,6,8,gold);gem(6,56,5,7,blue[0]);
      gem(6,56,3,5,blue[2]);gem(6,55,1,3,blue[3]);
      line(blue[1],-7,68,-1,70,3,70);
      line(blue[2],-6,68,-1,69,4,69);
      box(rock[4],-11,64,3);
    });
    const head=layer(()=>{
      // Blocky brows and recessed glowing eyes, with a tiny surprised mouth.
      poly(ink,-17,22,-9,15,14,15,22,21,24,31,22,43,16,48,-6,48,-15,44,-18,36);
      poly(rock[0],-16,23,-8,17,14,17,20,21,22,30,20,42,15,46,-5,46,-14,43,-16,37);
      poly(rock[2],-16,22,-11,18,8,18,-5,23,-9,40,-15,37);
      poly(rock[3],-14,22,-8,17,14,17,21,21,21,25,-5,27);
      line(rock[4],-14,22,-6,25,18,23);
      line(rock[0],-15,27,-9,29,-12,31,-11,35,-16,33);
      line(rock[3],-15,28,-11,29);
      poly(ink,-8,26,21,24,23,28,21,39,-6,42,-10,37);
      poly(rock[4],-9,25,-2,23,21,23,21,26,-3,28);
      line(rock[5],-6,25,15,24);
      poly(rock[3],-9,39,-4,40,18,38,21,37,20,42,15,46,-3,46);
      poly(rock[2],-6,42,20,40,15,46,-3,46);
      box(rock[4],-5,42,4);box(rock[3],5,45,6);
      box(ink,9,41,3,3);box('#f4a084',10,43);
      gem(9,23,4,4,ink);gem(9,23,3,3,gold);gem(9,23,1,2,cream);
      moss(-13,18,31,341);moss(-17,21,7,836);
      line(grass[0],-13,19,-13,24,-12,26,-13,27);
      box(grass[2],-12,24);box(grass[3],-14,21,2);
      box('#ff9b6c',13,16,2,2);box(cream,14,16);
    });
    const sprout=layer(()=>{
      line(ink,-1,18,-2,12,-5,8);line(grass[2],0,17,-1,12,-4,8);
      poly(grass[0],-2,15,-10,13,-13,8,-6,9);
      poly(grass[3],-4,13,-9,12,-11,9,-7,10);
      poly(grass[0],-1,14,2,9,9,8,6,13,2,14);
      poly(grass[2],0,13,3,10,8,9,5,12);
      line(grass[4],1,12,6,10);
      for(let i=0;i<5;i++){
        const x=-4+round(3*sin(i*TAU/5)),y=6-round(3*cos(i*TAU/5));
        gem(x,y,2,2,'#ff6c68');box(cream,x-1,y-1,3,2);
      }
      gem(-4,6,2,2,gold);box('#ffed73',-5,5,2,2);
    });
    const eyes=[false,true].map(closed=>layer(()=>{
      for(const x of [2,16]){
        if(closed){box(blue[2],x-3,34,6,1);continue}
        gem(x,33,6,6,'#223952');gem(x,33,5,5,blue[0]);gem(x,33,4,4,blue[1]);
        box(blue[2],x-3,31,7,5);box(blue[2],x-2,30,5,7);
        box(blue[3],x-1,31,4,5);box('#fff',x,31,2,3);
      }
    }));
    const limbs=[-1,1].map(s=>{
      const x=s*23;
      return {
        shoulder:layer(()=>{
          block(x-10,38,20,21,s<0?1:0);
          moss(x-9,41,17,1451+s);
          line(rock[0],x-5,53,x-4,48,x,45);
          box(rock[4],x-4,48,2);
          line('#395b48',x+1,42,x+2,45,x+1,50);
          box(grass[2],x,45,3,2);
        }),
        fist:layer(()=>{
          const l=s*30-10;
          block(l+5,51,12,13);
          block(l,57,21,21,s<0?1:0);
          poly(ink,l+2,61,l+17,59,l+21,62,l+21,66,l+3,68);
          poly(rock[1],l+2,62,l+17,60,l+20,62,l+20,65,l+3,67);
          line(blue[2],l+3,64,l+16,62,l+20,63);
          gem(l+12,63,3,4,ink);gem(l+12,63,2,2,gold);
          for(let j=0;j<3;j++){
            const a=l+1+j*6,b=69-j%2;
            poly(ink,a,b,a+6,b-1,a+6,b+9,a+1,b+10,a,b+8);
            box(rock[j===0?3:2],a+1,b+1,5,7);
            box(rock[4],a+1,b+1,4,1);
            box(rock[1],a+5,b+3,1,5);
          }
          const u=s<0?l+17:l-2;
          poly(ink,u,70,u+1,66,u+6,66,u+7,73,u+4,75,u+1,74);
          box(rock[2],u+1,68,5,5);box(rock[4],u+1,67,4);
        }),
        leg:layer(()=>{
          const l=s*12;
          block(l-6,69,14,20);
          box(blue[1],l-3,84,8);box(blue[2],l-3,83,7);
          block(l-7,71,16,13,s<0?1:0);
          gem(l+3,78,3,3,rock[0]);gem(l+3,78,2,2,gold);
        }),
        foot:layer(()=>{
          const l=s*12;
          block(l-9,85,23,14,s<0?1:0);moss(l-6,87,10,821+s);
          for(let j=0;j<3;j++){
            const a=l-1+j*5;
            box(ink,a,92,6,7);box(rock[1],a+1,93,4,5);
            box(rock[3],a+1,93,4,3);box(rock[4],a+1,93,3);
          }
        })
      };
    });
    return (blit,t)=>{
      const a=t*4.3, stride=sin(a), bounce=round(abs(cos(a))*3)-2;
      const sway=round(sin(a)*2);
      const part=(i,s)=>{
        const f=limbs[i],x=round(s*stride*7),y=round(-max(0,cos(a)*s)*6);
        blit(f.leg,round(x*.5),bounce+round(y*.42));
        blit(f.foot,x,y);
      };
      const arm=(i,s)=>{
        const f=limbs[i],x=-round(s*stride*8);
        blit(f.shoulder,sway+round(x*.28),bounce);
        blit(f.fist,sway+x,bounce-round(abs(x)*.4)+round(s*cos(a)*2));
      };
      part(1,1);arm(1,1);part(0,-1);
      blit(torso,sway,bounce);arm(0,-1);
      const y=bounce+round(.9*sin(2*a-.78));
      blit(head,sway,y);blit(eyes[sin(t*2.35)>.993?1:0],sway,y);
      blit(sprout,sway+round(2*cos(a)),y+round(sin(a)));
    };
  }
  const bark=['#482036','#663040','#944244','#bc6043','#e3844c','#ffba65'];
  const pink=['#5f2346','#8d2d55','#b73966','#d9547a','#f67290','#ff99a7','#ffc6c3','#ffebcf'];
  // Clouds of blossoms. Each cloud is made from overlapping, stepped leaf
  // clusters with its own light gradient, broken silhouette and trailing petals.
  function crown(x,y,w,h,seed,light){
    const pick=dice(seed);
    function bunch(x,y,w,h,tone){
      const dx=max(2,round(w*.34)),dy=round(h*.5);
      const top=round(h*.62);
      const C=n=>pink[min(7,max(0,tone+n))];
      function floret(a,b,r,col) {
        box(col,a-1,b-r,3,2*r+1);box(col,a-r,b-1,2*r+1,3);
      }
      poly(C(-3),x-w,y-2,x-w+dx,y-h+1,x+2,y-h,x+w-dx,y-h+3,x+w,y-1,x+w-1,y+dy,x+dx,y+h,x-dx,y+h-1,x-w+2,y+dy);
      for(let i=0;i<6;i++)floret(x-w+3+pick(2*w-4),y+dy+pick(3),2+pick(2),C(-3+pick(2)));
      poly(C(-1),x-w+1,y,x-w+dx,y-top,x-2,y-h,x+w-dx,y-top+1,x+w-1,y,x+dx,y+dy,x-dx,y+h-2);
      poly(C(0),x-w+1,y,x-w+dx,y-top,x-2,y-h+1,x+w-dx,y-top+1,x+w-4,y+1,x+1,y-1,x-4,y+dy);
      for(let i=0;i<round(w);i++){
        const u=pick(2*w)-w, v=round(abs(u)*.52)+pick(max(1,h-1))-h;
        floret(x+u,y+v,1+pick(2),C((u<1?1:0)-pick(3)));
      }
      for(let i=0;i<w;i++){
        const u=pick(w+dx)-w+1,v=round(abs(u)*.5)+pick(3)-h;
        box(C(1+pick(2)),x+u,y+v,1+pick(3),1+pick(2));
      }
      for(let i=0;i<4;i++){
        const u=x+pick(2*w-2)-w+1,v=y+pick(h+2)-h+2;
        floret(u,v,1+pick(2),C(1));box(C(2),u-1,v-1,1+pick(2));
        box(i%2?gold:cream,u,v);
      }
      for(let i=0;i<w;i++){
        const a=x+pick(w*2+2)-w,b=y+h+pick(4)-2;
        box(C(pick(5)-3),a,b,1+pick(2),1+pick(2));
      }
    }
    for(let j=0;j<2;j++){
      const r=j?w*.68:w;
      const num=max(3,round(r*.24));
      for(let i=0;i<num;i++){
        const u=i/(num-1)*2-1;
        const X=x+round(u*(r-6)),Y=y+round(u*u*h*.43)+(j?-round(h*.34):round(h*.36))+pick(3);
        bunch(X,Y,6+pick(5),5+pick(4),light+j-(i>num*.7?1:0));
      }
    }
    bunch(x-round(w*.16),y-h+4,10,6,light+1);
    for(let i=0;i<6;i++){
      const a=x+pick(w*2)-w,b=y+pick(h);
      line(grass[0],a-1,b+1,a+2,b-1);
      box(grass[2],a,b-1,2,1);box(grass[4],a+1,b-1);
    }
  }
  function treeArt(){
    const branches=layer(()=>{
      // Older narrower roots behind the trunk.
      for(const s of [-1,1]){
        poly(ink,s*8,80,s*23,87,s*30,89,s*37,96,s*31,94,s*22,94,s*17,90,s*6,90);
        line(bark[3],s*12,85,s*22,89,s*29,90,s*34,94);
        moss(s*24-7,91,12,742+s);
      }
      // Rising right branch and split limbs.
      poly(ink,-10,73,-7,42,5,23,16,20,6,39,5,54,21,48,34,35,47,32,51,23,54,33,47,40,35,43,29,56,15,62,5,76);
      poly(bark[1],-7,69,-3,43,6,26,13,23,3,42,3,57,23,49,35,36,47,34,52,29,47,38,34,42,28,55,14,60,2,72);
      poly(bark[3],4,62,23,51,37,37,42,36,30,47,25,55,14,58);
      line(bark[4],8,59,23,51,32,43);
      line(bark[0],13,60,24,55,28,48);
      line(bark[4],33,42,38,39,48,36);
      poly(ink,27,50,30,40,26,32,23,23,31,27,36,35,33,45);
      line(bark[2],30,33,33,39,30,46);
      // Foreground trunk with a twist, branching low on the left.
      poly(ink,-42,93,-38,88,-27,84,-20,80,-14,69,-15,60,-25,56,-38,51,-42,42,-52,35,-49,31,-37,39,-33,46,-24,47,-28,34,-23,19,-18,25,-19,38,-8,45,0,34,12,32,5,53,0,62,11,68,14,80,20,86,35,89,42,95,25,95,18,93,21,99,9,97,1,93,-10,97,-26,100,-21,94,-14,91,-26,90,-33,93);
      poly(bark[0],-39,91,-28,86,-18,80,-12,69,-13,59,-28,53,-36,50,-40,41,-49,34,-38,40,-33,48,-22,49,-26,34,-23,23,-21,38,-8,48,1,36,10,34,1,55,-2,63,9,69,12,81,19,88,35,91,38,93,25,93,15,90,18,97,3,91,-4,92,-22,98,-15,92,-9,89,-26,88,-35,92);
      poly(bark[2],-33,89,-20,83,-10,71,-11,61,-18,50,-23,47,-32,48,-28,50,-18,51,-11,54,-21,42,-25,32,-22,27,-21,40,-11,46,-5,54,-7,65,0,72,-2,79,-10,84,-19,85);
      poly(bark[3],-15,94,-6,84,-5,77,-10,67,-8,55,-16,46,-8,49,-3,56,-4,63,5,75,4,83,-1,88);
      poly(bark[1],1,65,8,70,10,80,13,85,22,89,12,89,6,85,4,71);
      poly(bark[2],6,81,12,89,18,96,9,93,0,87);
      line(bark[5],-28,89,-20,85,-10,81,-8,75,-11,70);
      line(bark[4],-20,96,-11,91,-5,82,-5,76,-8,70);
      line(bark[4],-11,66,-10,56,-14,49,-22,42,-24,34);
      line(bark[3],-4,64,-2,53,5,40);
      line(bark[5],-10,56,-16,52,-30,50,-35,48);
      line(bark[4],6,71,8,81,14,88);
      line(bark[5],17,89,30,91,37,93);
      line(bark[4],9,90,13,94);
      line(bark[0],-13,76,-15,81,-19,82);
      line(bark[0],-22,50,-14,54,-12,59);
      // Glowing cobalt heart and gold knot around the hollow.
      gem(0,72,8,13,ink);gem(0,72,7,12,bark[3]);
      gem(0,72,6,10,'#4d1e39');gem(0,72,5,8,ink);
      line(gold,-6,72,0,62,5,70);
      gem(0,72,3,6,blue[1]);gem(0,71,2,4,blue[2]);gem(0,70,1,2,blue[3]);
      line(gold,0,81,0,85,-3,88);line(gold,0,84,2,87);
      box(cream,-1,85,2,1);box(cream,-5,69,2);
      moss(-28,86,12,12);moss(-20,92,9,152);moss(9,87,12,312);moss(19,90,10,673);
      moss(-37,48,13,433);moss(18,52,8,912);
      for(const [x,y] of [[-27,85],[10,87],[26,88],[-17,91],[-31,48],[-21,86]]){
        gem(x,y,2,2,pink[3]);box(pink[6],x-1,y-1,3,2);box(gold,x,y);
      }
      for(const [x,y,n] of [[-31,51,16],[-24,53,9],[21,55,10],[28,50,21],[32,45,12],[-38,44,11]]){
        line(bark[1],x,y,x,y+n);line(gold,x+1,y,x+1,y+n-1);
        gem(x,y+n,3,5,ink);gem(x,y+n,2,4,gold);gem(x,y+n-1,1,2,cream);
        box(pink[3],x-1,y+n+5,2,4);
      }
    });
    const clouds=[
      [-37,42,22,9,3],[37,38,23,12,3],[5,35,27,12,3],[-18,34,26,13,4],
      [43,41,18,9,4],[-41,32,17,10,4],[24,24,27,10,4],[-22,22,24,10,5],
      [1,17,24,13,5],[-5,37,19,6,4],[10,31,15,6,5]
    ].map(([x,y,w,h,l],i)=>layer(()=>crown(x,y,w,h,775+43*i,l)));
    return (blit,t)=>{
      clouds.forEach((cloud,i)=>{
        if(i===4)blit(branches,0,0);
        const x=round(1.2*sin(t*1.67+i*.18)+.63*sin(t*3.32+i));
        const y=round(.65*sin(t*1.34+i*1.4));
        blit(cloud,x,y);
      });
    };
  }
  function sealLayer(outer){
    const c=canvas(512);c.translate(256,256);
    function ring(r,color,w){
      c.strokeStyle=color;c.lineWidth=w;
      c.beginPath();c.arc(0,0,r,0,TAU);c.stroke();
    }
    function path(color,w,...p){
      c.beginPath();c.moveTo(p[0],p[1]);
      for(let i=2;i<p.length;i+=2)c.lineTo(p[i],p[i+1]);
      c.lineWidth=w;c.strokeStyle=color;c.stroke();
    }
    c.lineJoin='round';
    if(outer){
      const g=c.createRadialGradient(0,0,12,0,0,255);
      g.addColorStop(0,'#fff49d');g.addColorStop(.68,'#a848ffc9');
      g.addColorStop(.9,'#ff55c2c4');g.addColorStop(1,'#ad28ff00');
      c.fillStyle=g;c.fillRect(-256,-256,512,512);
      ring(226,'#b235ff',18);ring(226,'#ffdafa',5);ring(217,'#fde0ff',2);
      ring(183,'#ffffbf',4);ring(173,'#ffaaff',2);
      for(let j=0;j<32;j++){
        c.rotate(PI/16);
        if(j%4===0){
          path('#901050',11,0,189,-12,226,0,246,12,226,0,189);
          path(gold,5,0,189,-12,226,0,246,12,226,0,189);
          path(cream,5,0,204,0,235);
        }else{
          path(cream,4,-7,211,6,202,-6,194);
          path(cream,3,j%3?0:-7,194,j%3?0:-7,209);
          if(j%2===0)path(cream,3,-7,206,7,193,7,208);
        }
      }
    }else{
      c.shadowColor='#fff2ac';c.shadowBlur=10;
      ring(94,'#fcffe2',4);ring(129,'#fff6f5',3);
      for(let i=0;i<2;i++){
        path('#fffba7',5,0,173,-150,-86,150,-86,0,173);c.rotate(PI);
      }
      for(let i=0;i<6;i++){
        c.rotate(PI/3);
        path('#ffffff',4,0,84,10,108,0,139,-10,108,0,84);
      }
    }
    return c.canvas;
  }
  function sparkle(c,x,y,r,k,color){
    c.save();c.translate(x,y);c.rotate(k);
    c.beginPath();c.moveTo(0,-r);c.lineTo(.17*r,-.23*r);c.lineTo(.73*r,0);c.lineTo(.17*r,.23*r);
    c.lineTo(0,r);c.lineTo(-.17*r,.23*r);c.lineTo(-.73*r,0);c.lineTo(-.17*r,-.23*r);c.closePath();
    c.fillStyle=color;c.fill();
    c.restore();
  }
  let seal,makeGolem,makeTree;
  // Prepare static pixel layers during the selection screen when the browser
  // has spare time. The drawing path also works before these callbacks run.
  if (window.requestIdleCallback) {
    requestIdleCallback(()=>{makeGolem ||= golemArt()});
    requestIdleCallback(()=>{makeTree ||= treeArt()});
    requestIdleCallback(()=>{seal ||= [sealLayer(true),sealLayer(false)]});
  }
  const sprite=canvas(pixelW,pixelH);
  function blit(image,x,y){sprite.drawImage(image,x,y)}
  function circle(c,age,tilt){
    if(age>2.15)return;
    if(!seal)seal=[sealLayer(true),sealLayer(false)];
    c.save();c.globalAlpha*=1-smooth((age-1.25)/.9);
    const r=72*(.74+.26*smooth(age*4)+.06*sin(age*6));
    c.scale(1,tilt);c.rotate(age*1.85);
    c.drawImage(seal[0],-r,-r,r*2,r*2);
    c.rotate(-age*3.55);
    c.drawImage(seal[1],-r,-r,r*2,r*2);c.restore();
    const a=smooth(age*3)*(1-smooth((age-.32)/.62));
    if(a>0){
      c.save();c.globalAlpha*=a;
      const shine=c.createLinearGradient(0,-114,0,0);
      shine.addColorStop(0,'#df64ff00');shine.addColorStop(.72,'#ff85f58c');
      shine.addColorStop(1,'#fffee0f5');c.fillStyle=shine;c.fillRect(-44,-114,88,114);
      for(let i=0;i<12;i++){
        const x=42*cos(i*10+age*2.1),h=80+38*sin(i*23);
        c.fillRect(x,-h,1.2,h);
      }
      c.restore();
    }
  }
  function stardust(c,age){
    if(age>=2.15)return;
    for(let i=0;i<24;i++){
      const q=(age-(i%6)*.105)/1.42;
      if(q<0||q>1)continue;
      const a=i*2.4+q*1.77,x=(36+18*cos(i))*cos(a),y=-q*(88+30*sin(i*17))+sin(a)*12;
      const r=(3+i%5)*sin(q*PI);
      sparkle(c,x,y,r,q*2,i%3?'#fcaaff':gold);
      sparkle(c,x,y,r*.7,q*2,cream);
    }
  }
  function draw(ctx,type,x,feetY,height,t,age,dir=1,tilt=.35,airborne=false){
    if(age<0||height<=0)return;
    const tree=type==='tree';
    tilt=min(.7,max(.1,tilt));
    const paint=tree?(makeTree||=treeArt()):(makeGolem||=golemArt());
    const progress=smooth((age-.18)/.74);
    ctx.save();ctx.translate(round(x),round(feetY));ctx.scale(height/100,height/100);
    if(!airborne){
      ctx.fillStyle='rgba(42,21,42,'+(.33*progress)+')';
      ctx.beginPath();ctx.ellipse(0,0,tree?42:32,(tree?23:18)*tilt,0,0,TAU);ctx.fill();
      circle(ctx,age,tilt);
    }
    if(progress>0){
      ctx.save();
      if(progress<1) {
        ctx.beginPath();ctx.rect(-80,-120,160,121);ctx.clip();
        ctx.translate(0,108*(1-progress));
      }
      if(dir<0)ctx.scale(-1,1);
      sprite.clearRect(0,0,pixelW,pixelH);
      paint(blit,t);
      ctx.imageSmoothingEnabled=false;
      ctx.drawImage(sprite.canvas,-cx,-cy);
      if(tree){
        for(let i=0;i<11;i++){
          const v=(t*.24+.618*i)%1;
          const X=55*cos(i*13.9)+7*sin(i+12*v),Y=-65+v*63;
          ctx.fillStyle=i%2?pink[6]:pink[4];
          ctx.fillRect(round(X),round(Y),i%3+1,2);
          if(!(i%3))sparkle(ctx,X,-57+7*sin(i*12),max(0,4*cos(i+t*3)),.1,cream);
        }
        sparkle(ctx,0,-29,3+sin(t*4),0,blue[3]);
      }else if(sin(t*2.35)<.993){
        const a=t*4.3,y=-67+round(abs(cos(a))*3)-2+round(.9*sin(2*a-.78));
        ctx.fillStyle='#5ef7ff44';ctx.shadowBlur=height*.045;ctx.shadowColor='#40fffa';
        for(const u of [2,16])ctx.fillRect(u+round(sin(a)*2)-3,y-2,7,5);
      }
      ctx.restore();
    }
    stardust(ctx,age);ctx.restore();
  }
  function aura(ctx,x,feetY,height,t,age,tilt=.35){
    if(age<0||age>=1.2)return;
    ctx.save();ctx.translate(x,feetY);
    ctx.scale(height/100,height/100);
    const q=age/1.2;
    ctx.save();ctx.globalAlpha*=1-smooth(q*2);
    ctx.beginPath();ctx.ellipse(0,0,25+q*100,(25+q*100)*tilt,0,0,TAU);
    ctx.lineWidth=3;ctx.strokeStyle=cream;ctx.stroke();ctx.restore();
    for(let i=0;i<11;i++){
      const u=clamp((q-(i%4)*.07)*1.3),angle=i*2.4+1.4*u;
      const X=cos(angle)*(38+28*u),Y=-21-80*u+sin(angle)*22;
      const r=(10+i%4)*sin(u*PI);
      sparkle(ctx,X,Y,r,u*2,gold);
      sparkle(ctx,X,Y,r*.66,u*2,cream);
    }
    ctx.restore();
  }
  window.Summons={draw,aura};
})();
