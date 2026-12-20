// The landing pad and the launch shot share a single spring in local coordinates.
// One unit of scale is the radius of the launch plate.
(() => {
  'use strict';
  const {cos,sin,PI,max,min}=Math, tau=2*PI;
  const ink='#271234', iv='#fffbd3', gold='#ffc954';
  function spring(c,x,y,scale,extension,time,id){
    if(!(scale>0))return;
    const e=max(0,min(1,extension)), top=-72*(.24+1.51*e);
    const [deep,edge,lit,light,gem]=id===5?
      ['#410c2f','#94143e','#f83252','#ff9d6c','#ff722a']:
      ['#29134e','#6331a9','#aa62ff','#f5baff','#40eeff'];
    c.save();
    c.translate(x,y);c.scale(scale/72,scale/72);
    c.lineCap='round';c.lineJoin='round';
    function paint(fill,stroke,w){
      if(fill){c.fillStyle=fill;c.fill()}
      if(stroke){c.strokeStyle=stroke;c.lineWidth=w;c.stroke()}
    }
    function oval(X,Y,rx,ry,fill,stroke,w){
      c.beginPath();c.ellipse(X,Y,rx,ry,0,0,tau);paint(fill,stroke,w);
    }
    function star(X,Y,r,n,fill,stroke,w,angle=0){
      c.beginPath();
      for(let j=0;j<n*2;j++){
        const a=PI*j/n+angle,d=j%2?r*(n===4?.24:.46):r;
        c.lineTo(X+d*sin(a),Y-d*cos(a));
      }
      c.closePath();paint(fill,stroke,w);
    }
    function glow(Y,r,color){
      const g=c.createRadialGradient(0,Y,0,0,Y,r);
      g.addColorStop(0,color+'cc');g.addColorStop(.45,color+'70');g.addColorStop(1,color+'00');
      c.fillStyle=g;c.fillRect(-r,Y-r,2*r,2*r);
    }
    function enamel(radius,colors){
      const g=c.createLinearGradient(-radius,0,radius,0);
      colors.forEach((s,i)=>g.addColorStop(i/(colors.length-1),s));
      return g;
    }
    // Engraved spell wheel. Rotate the seals in the plane of the court.
    c.save();c.scale(1,.35);
    glow(0,167,lit);
    c.rotate(time*.8);
    oval(0,0,126,126,deep+'bd',lit,7);
    oval(0,0,127,127,null,iv,2.2);
    oval(0,0,114,114,null,light,2.2);
    star(0,0,114,8,lit+'33',light,2.5);
    oval(0,0,84,84,null,iv,2.3);
    for(let j=0;j<16;j++){
      c.rotate(PI/8);
      if(j%2)star(0,121,7,4,gold);
      else star(0,124,17,4,iv,lit,2);
    }
    c.restore();
    const metal=enamel(72,['#8f4230',gold,iv,'#f5aa37','#ac4e2d','#ffe476','#a5522d']);
    const body=enamel(72,[deep,lit,edge,deep,edge,lit,deep]);
    function plate(Y,r,h,cap){
      c.save();c.translate(0,Y);c.scale(r/72,1);
      oval(0,h,72,16,metal,ink,3);
      oval(0,h-3,72,16,body,ink,1.8);
      for(const d of [-1,1]){
        star(d*51,h+6,5,4,gold);
        star(d*30,h+10,4,4,iv);
      }
      oval(0,0,72,16,metal,ink,2.6);
      oval(0,0,63,12.5,edge,iv,1.6);
      oval(0,0,56,10,deep,lit,1.8);
      c.save();c.scale(1,.2);star(0,0,50,8,light,null,0,time);c.restore();
      if(cap){
        star(0,20,15,8,gold,ink,2);
        star(0,20,10,4,gem,deep,2);star(-1,18,5,4,iv);
        // Crescent clasps at either end of the springboard.
        for(const d of [-1,1]){
          c.save();c.translate(d*66,6);c.scale(d,1);
          c.beginPath();c.moveTo(-10,7);c.bezierCurveTo(1,4,6,-4,3,-13);
          c.bezierCurveTo(16,-4,10,11,-10,7);paint(gold,ink,1.7);c.restore();
        }
      }
      c.restore();
    }
    oval(0,4,82,21,'#18082c80');
    plate(0,67,10,false);
    // The same helical centreline goes through the front and rear of the coil.
    // The away-facing half is dark bronze. Offset ink and glints give the wire thickness.
    const pitch=(-top-10)/3;
    if(pitch>3){
      glow(top*.45,85,lit);
      const brass=enamel(42,['#cc6332','#ffaf25','#fff69b',gold,'#f29022','#ffe476']);
      for(const rear of [true,false]){
        for(let j=0;j<3;j++){
          const path=new Path2D();
          for(let i=0;i<=20;i++){
            const v=.5*(i/20+(rear?1:0)),a=tau*v;
            path.lineTo(-42*cos(a),6*sin(a)-pitch*(v+j));
          }
          const width=min(14,pitch*.57);
          for(const [dy,w,col] of [[0,width+3,ink],[0,width,rear?'#a14e34':'#ca6021'],[-.1*width,width*.71,rear?'#e89435':brass],[-.28*width,width*.22,rear?gold:iv]]){
            c.save();c.translate(0,dy);c.lineWidth=w;c.strokeStyle=col;c.stroke(path);c.restore();
          }
        }
      }
      star(-21,-pitch*1.3,8,4,iv);
    }
    plate(top,72,13,true);
    for(let j=0;j<13;j++){
      const u=(j*.617+time*(.52+.12*(j%4)))%1;
      const a=j*2.4+time*.62;
      const X=108*cos(a),Y=31*sin(a)-u*(70+110*e);
      const r=(5+j%6)*sin(u*PI);
      star(X,Y,r,4,j%2?gold:light);star(X,Y,r*.58,4,iv);
    }
    c.restore();
  }
  window.Arcana={spring};
})();
