// Rendered from KayKit's CC0 Adventurers and Skeletons models. Each sprite is
// cropped independently. Frame metadata is [u,v,w,h,offsetX,offsetY,netX,netY,scaleHeight].
(() => {
  'use strict';
  const ranges=__poses__;
  const counts=__counts__;
  const heights=__heights__;
  const frames=__frames__;
  const images=heights.map((_,id)=>{
    const image=new Image();
    image.src='assets/hero'+id+'.webp?v=5';
    return image;
  });
  const ready=Promise.all(images.map(image=>image.decode()));
  function select(id,pose,t,dir) {
    const [base,n,loops]=ranges[pose]||ranges.idle;
    const s=Math.max(0,Math.min(1,t||0));
    const k=loops?Math.min(n-1,Math.floor(s*n)):Math.round(s*(n-1));
    if(dir==='right' && pose==='smash')return frames[id][2*counts+k];
    return frames[id][(dir==='back'?counts:0)+base+k];
  }
  function draw(ctx,id,pose,phase,x,feetY,height,dir='front') {
    const img=images[id];
    if (!img||!img.naturalWidth) return;
    const [u,v,w,h,ox,oy,,,sourceHeight]=select(id,pose,phase,dir);
    const scale=height/sourceHeight;
    const smooth=ctx.imageSmoothingEnabled;
    ctx.imageSmoothingEnabled=scale<1 || (dir==='right' && pose==='smash' && scale<1.2);
    ctx.drawImage(img,u,v,w,h,Math.round(x+ox*scale),Math.round(feetY+oy*scale),Math.round(w*scale),Math.round(h*scale));
    ctx.imageSmoothingEnabled=smooth;
  }
  function tip(id,pose,phase,x,feetY,height,dir='front') {
    const f=select(id,pose,phase,dir);
    const scale=height/f[8];
    return {x:x+f[6]*scale,y:feetY+f[7]*scale};
  }
  window.Heroes={ready,draw,tip};
})();
