// The court lives in ground coordinates. Camera changes only reproject the
// same surface, lines, net, and cast shadows.
(() => {
  'use strict';
  const X=8.45,Z=10.55,postX=7.02,TAU=Math.PI*2;
  const clamp=(v,a,b)=>Math.min(b,Math.max(a,v));
  const navy='#1b2543',gold='#f6bf62',sun='#ffefae';
  function polygon(c,fill,...pts){
    c.fillStyle=fill;c.beginPath();
    for(const p of pts)c.lineTo(p.x,p.y);
    c.closePath();c.fill();
  }
  function groundBox(c,p,color,x1,z1,x2,z2){
    polygon(c,color,p(x1,z1),p(x2,z1),p(x2,z2),p(x1,z2));
  }
  function gradient(c,x,y,u,v,...stops){
    const g=c.createLinearGradient(x,y,u,v);
    stops.forEach((s,i)=>g.addColorStop(i/(stops.length-1),s));
    return g;
  }
  function bake(){
    // Tamped clay, footwork scuffs around the baselines, and fine gravel.
    let seed=13967;
    const rand=()=>((seed=Math.imul(seed,1664525)+1013904223)>>>0)/4294967296;
    const sheet=document.createElement('canvas'),W=sheet.width=1014,H=sheet.height=1266;
    const c=sheet.getContext('2d',{alpha:false,willReadFrequently:true});
    c.fillStyle=gradient(c,0,0,W*.64,H,'#faad66','#e88048','#d16b43','#c35539');
    c.fillRect(0,0,W,H);
    function patch(x,y,w,h,color){
      c.save();c.translate(x,y);c.scale(w,h);
      const glow=c.createRadialGradient(0,0,.01,0,0,1);
      glow.addColorStop(0,color);glow.addColorStop(1,color.slice(0,7)+'00');
      c.fillStyle=glow;c.fillRect(-1,-1,2,2);c.restore();
    }
    for(let i=0;i<250;i++)patch(rand()*W,rand()*H,35+rand()*150,22+rand()*92,
      i%2?'#ffe59e24':'#92323918');
    for(const side of [-1,1]){
      const y=H*.5+side*509;
      for(let i=0;i<40;i++){
        const x=W*(.21+rand()*.58), z=y+rand()*95-48;
        patch(x,z,64+rand()*130,9+rand()*29,'#ffd88c2c');
        for(let j=0;j<8;j++){
          const u=x+rand()*66-33,v=z+rand()*25-12;
          c.fillStyle=j%3?'#943f2c33':'#ffe39566';
          c.save();c.translate(u,v);c.rotate((rand()-.5)*.8);c.fillRect(0,0,rand()*38,1+rand()*2);c.restore();
        }
      }
    }
    const grit=document.createElement('canvas');
    grit.width=269;grit.height=251;
    const g=grit.getContext('2d',{willReadFrequently:true});
    for(let i=0;i<5790;i++){
      const v=rand(),x=(rand()*grit.width)|0,y=(rand()*grit.height)|0;
      g.fillStyle=v<.41?'#8a2f291a':v<.97?'#ffefb422':'#ffefb462';
      g.fillRect(x,y,rand()<.96?1+rand()*2:4+rand()*5,1+rand()*1.9);
    }
    c.fillStyle=c.createPattern(grit,'repeat');c.fillRect(0,0,W,H);
    // Deep vermilion perimeter with a faded, hand-stamped border.
    c.translate(W/2,H/2);c.scale(60,60);
    c.fillStyle='#7b1d2f40';c.beginPath();c.rect(-X,-Z,2*X,2*Z);c.rect(-6.65,-9,13.3,18);c.fill('evenodd');
    c.strokeStyle='#742b355c';c.lineWidth=.29;c.strokeRect(-X,-Z,X*2,Z*2);
    c.strokeStyle='#ffd78bba';c.lineWidth=.032;c.strokeRect(-X+.21,-Z+.21,2*X-.42,2*Z-.42);
    function gem(x,z,r){
      c.beginPath();c.moveTo(x,z-r);c.lineTo(x+r*.72,z);c.lineTo(x,z+r);
      c.lineTo(x-r*.72,z);c.closePath();c.fill();
    }
    for(const a of [-1,1]){
      c.save();c.scale(a,1);
      for(const b of [-1,1]){
        c.save();c.scale(1,b);
        c.fillStyle='#ffdc93c2';c.strokeStyle='#ffdc93aa';c.lineWidth=.04;
        c.beginPath();
        c.moveTo(7.16,10.31);c.lineTo(7.16,9.66);c.lineTo(7.53,9.28);c.lineTo(8.24,9.28);
        c.moveTo(7.29,10.34);c.lineTo(7.29,9.73);c.lineTo(7.59,9.41);c.lineTo(8.24,9.41);c.stroke();
        c.translate(7.75,9.84);gem(0,0,.33);c.rotate(TAU/4);gem(0,0,.33);
        c.fillStyle='#a74332';gem(0,0,.13);c.restore();
      }
      for(let n=-8;n<=8;n++){
        if(n===0)continue;
        c.fillStyle='#ffda8d80';gem(8.12,n,.085);
      }
      // Small gilded laurel motifs in the lateral run-off strips only.
      for(const k of [-1,1]){
        c.save();c.translate(7.55,4.8*k);c.rotate(-Math.PI/2);
        c.fillStyle='#ffdc8e73';gem(0,0,.48);c.fillStyle='#ad423460';gem(0,0,.31);
        c.fillStyle='#ffdc8ea6';gem(0,0,.19);
        for(const dir of [-1,1]){
          c.save();c.scale(dir,1);
          for(let n=0;n<6;n++){
            const x=.46+n*.265;
            for(const j of [-1,1]){
              c.fillStyle='#ffda887a';c.beginPath();
              c.ellipse(x,.14*j,.19,.062,j*(.53-.06*n),0,TAU);c.fill();
            }
          }
          c.fillStyle='#ffda88a8';gem(2.16,0,.105);
          c.fillRect(2.36,-.019,1.39,.038);
          c.restore();
        }
        c.restore();
      }
      c.restore();
    }
    return sheet;
  }

  let clay;
  // A small affine mesh approximates perspective for the grain. The precise
  // straight-line geometry is drawn separately with the camera projection.
  function mapClay(c,p){
    if(!clay)clay=bake();
    const a=p(-X,-Z),b=p(X,-Z),d=p(-X,Z);
    // In the side-on orthographic shot one transform covers the whole court.
    if(a.s===b.s && a.s===d.s){
      c.save();
      c.transform((b.x-a.x)/clay.width,(b.y-a.y)/clay.width,
        (d.x-a.x)/clay.height,(d.y-a.y)/clay.height,a.x,a.y);
      c.imageSmoothingEnabled=true;c.drawImage(clay,0,0);c.restore();
      return;
    }
    const cols=4,rows=6,w=clay.width/cols,h=clay.height/rows;
    c.save();c.beginPath();
    for(const q of [a,b,p(X,Z),d])c.lineTo(q.x,q.y);
    c.closePath();c.clip();c.imageSmoothingEnabled=true;
    function tri(a,b,d,px,py,s){
      c.save();
      c.transform((b.x-a.x)/w,(b.y-a.y)/w,(d.x-a.x)/h,(d.y-a.y)/h,a.x,a.y);
      c.beginPath();c.moveTo(-2,-4);c.lineTo(w+9,-4);c.lineTo(-2,h+7);c.closePath();c.clip();
      if(s<0){
        c.translate(w,h);c.scale(-1,-1);
      }
      const l=Math.max(0,px-10),r=Math.min(clay.width,px+w+10),
            t=Math.max(0,py-10),u=Math.min(clay.height,py+h+10);
      c.drawImage(clay,l,t,r-l,u-t,l-px,t-py,r-l,u-t);c.restore();
    }
    const row=i=>Array.from({length:cols+1},(_,j)=>p(X*(2*j/cols-1),Z*(2*i/rows-1)));
    let prev=row(0);
    for(let i=0;i<rows;i++){
      const next=row(i+1);
      for(let j=0;j<cols;j++){
        tri(prev[j],prev[j+1],next[j],j*w,i*h,1);
        tri(next[j+1],next[j],prev[j+1],j*w,i*h,-1);
      }
      prev=next;
    }
    c.restore();
  }
  function netTop(x){
    return 1.1+.14*(x/postX)**2;
  }
  function netShadow(c,p){
    const shade=(x,h)=>p(x+h*.68,h*.6);
    polygon(c,'#52152e32',p(-postX,0),p(postX,0),shade(postX,1.22),shade(-postX,1.22));
    polygon(c,'#48152b35',shade(-postX,1.21),shade(postX,1.21),shade(postX,1.09),shade(-postX,1.09));
    for(const x of [-postX,postX]){
      polygon(c,'#45123373',p(x-.17,0),p(x+.17,0),shade(x+.13,1.69),shade(x-.13,1.69));
      groundBox(c,p,'#421a2fc4',x-.18,-.12,x+.28,.32);
    }
  }
  function paintGround(c,p){
    c.save();
    groundBox(c,p,'#4c341c45',-X-.27,-Z-.23,X+.41,Z+.45);
    groundBox(c,p,'#81482a',-X-.22,-Z-.22,X+.26,Z+.32);
    groundBox(c,p,'#ffe7ac',-X-.22,-Z-.22,X+.22,Z+.22);
    groundBox(c,p,'#c98543',-X-.12,-Z-.12,X+.12,Z+.12);
    for(const k of [-1,1]){
      for(let j=-9;j<=9;j++)groundBox(c,p,'#985130',k*X,j-.013,k*(X+.22),j+.013);
      for(let j=-8;j<=8;j++)groundBox(c,p,'#985130',j-.014,k*Z,j+.014,k*(Z+.22));
    }
    mapClay(c,p);
    for(const d of [0.026,0]){
      const light=d?'#86402780':'#fff7de';
      const rect=(x,z,u,v)=>groundBox(c,p,light,x+d,z+d,u+d,v+d);
      for(const k of [-1,1]){
        for(const x of [k*6.65,k*5.65])rect(x-.04,-9,x+.04,9);
        rect(-6.69,k*9-.073,6.69,k*9+.073);
        rect(-5.65,k*5.35-.058,5.65,k*5.35+.058);
        rect(-.047,k*9,.047,k*8.64);
      }
      rect(-.037,-5.35,.037,5.35);
    }
    netShadow(c,p);
    c.restore();
  }
  // Cache the ordinary gameplay view. The camera is free to pan and zoom
  // without having to send the mesh to the canvas every frame.
  let base,origin;
  function ground(c,p,t,side=0){
    if(side!==0){paintGround(c,p);return}
    const a=p(0,0);
    if(!base){
      base=document.createElement('canvas');
      base.width=1280;base.height=720;
      origin=a;
      paintGround(base.getContext('2d',{willReadFrequently:true}),p);
    }
    const scale=a.s/origin.s;
    c.drawImage(base,a.x-origin.x*scale,a.y-origin.y*scale,
      base.width*scale,base.height*scale);
  }
  function post(c,p,x,t){
    const a=p(x,0);
    c.save();
    c.translate(a.x,a.y);c.scale(a.s,a.s);
    const prism=(y,w,h,paint)=>{
      c.fillStyle=navy;c.fillRect(-w/2-.022,-y-h-.019,w+.044,h+.04);
      c.fillStyle=paint;c.fillRect(-w/2,-y-h,w,h);
    };
    const gilding=gradient(c,-.2,0,.2,0,'#804416','#ffd373','#fff8c3','#e18421','#874019');
    const lapis=gradient(c,-.12,0,.12,0,'#1d3365','#396992','#112247');
    prism(.04,.23,1.36,lapis);prism(0,.45,.11,gilding);prism(.1,.37,.09,lapis);
    prism(.19,.31,.073,gilding);prism(.97,.27,.044,gilding);
    prism(1.22,.36,.095,gilding);prism(1.315,.29,.056,lapis);prism(1.37,.36,.046,gilding);
    c.fillStyle=sun;
    c.beginPath();c.moveTo(0,-.83);c.lineTo(.074,-.64);c.lineTo(0,-.45);c.lineTo(-.074,-.64);c.fill();
    c.beginPath();c.arc(0,-1.53,.129,0,TAU);c.fillStyle=gilding;c.fill();
    c.lineWidth=.024;c.strokeStyle='#6f3d26';c.stroke();
    const r=.21*Math.max(0,Math.sin(t*2+x*.4))**16;
    if(r>.01){
      c.translate(-.052,-1.61);c.beginPath();
      for(let n=0;n<8;n++){const angle=TAU*n/8,R=n%2?r*.22:r;c.lineTo(Math.cos(angle)*R,Math.sin(angle)*R)}
      c.fillStyle='#ffffe8';c.fill();
    }
    c.restore();
  }
  function crest(c,p){
    const a=p(0,0,1.08);
    c.save();c.translate(a.x,a.y);c.scale(a.s,a.s);
    c.beginPath();c.moveTo(-.24,-.07);c.lineTo(.24,-.07);c.lineTo(.21,.23);
    c.quadraticCurveTo(.19,.34,0,.45);c.quadraticCurveTo(-.19,.34,-.21,.23);
    c.closePath();c.fillStyle=navy;c.fill();
    c.lineWidth=.036;c.strokeStyle=gold;c.stroke();
    c.fillStyle=sun;c.beginPath();
    for(let n=0;n<8;n++){
      const angle=TAU*n/8,r=n%2?.049:.149;
      c.lineTo(Math.cos(angle)*r,.156+Math.sin(angle)*r);
    }
    c.fill();c.restore();
  }
  function net(c,p,t,side=0){
    const top=p(-postX,0),end=p(postX,0);
    const back=top.y<end.y?-postX:postX,front=-back;
    const visibility=clamp(Math.abs(end.x-top.x)/(top.s*7),0,1);
    c.save();
    c.globalAlpha*=.16+.84*visibility;
    post(c,p,back,t);
    if(visibility>.025){
      c.save();
      c.globalAlpha*=visibility;
      const strip=(from,to,color)=>{
        c.beginPath();
        for(let i=0;i<=24;i++){
          const x=postX*(i/12-1),v=p(x,0,netTop(x)*from);c.lineTo(v.x,v.y);
        }
        for(let i=24;i>=0;i--){
          const x=postX*(i/12-1),v=p(x,0,netTop(x)*to);c.lineTo(v.x,v.y);
        }
        c.fillStyle=color;c.fill();
      };
      strip(.01,.975,'#102a4f32');
      c.beginPath();
      function line(a,b){c.moveTo(a.x,a.y);c.lineTo(b.x,b.y)}
      for(let i=1;i<96;i++){
        const x=postX*(i/48-1);line(p(x,0,.02),p(x,0,netTop(x)-.065));
      }
      for(let j=1;j<=7;j++){
        for(let i=-12;i<=12;i++){
          const x=postX*i/12,v=p(x,0,netTop(x)*j/8);
          if(i===-12)c.moveTo(v.x,v.y);else c.lineTo(v.x,v.y);
        }
      }
      c.strokeStyle='#20223999';c.lineWidth=Math.min(1.45,.018*top.s);c.stroke();
      strip(0,.039,'#21284bb8');
      strip(.89,1.02,navy);strip(.91,.948,'#e2b060');strip(.95,1.02,'#fff9dc');
      const a=p(0,0),b=p(0,0,1.1);
      c.beginPath();line(a,b);c.lineWidth=a.s*.061;c.strokeStyle='#fff4c9';c.stroke();
      crest(c,p);
      c.restore();
    }
    post(c,p,front,t);
    c.restore();
  }
  window.Court={ground,net};
})();
