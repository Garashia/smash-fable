// Smash Fable • original chamber score and court sounds, synthesized locally.
(() => {
  'use strict';
  let ac, master, effects, noise, waves;
  let requested='off', muted=false, live=null, clock=null;
  const position={select:0,court:0}, played=Object.create(null);
  const cooldown={tick:.055,step:.23,hit:.055,bounce:.07,roll:.11,charge:.25,smash:.19,
    focus:.26,ready:.18,counter:.18,spring:.18,meteor:.19,fizzle:.19,boing:.13};
  const hz=n=>440*2**((n-69)/12);
  function gain(dst,level=1){
    const g=ac.createGain();g.gain.value=level;g.connect(dst);return g;
  }
  function bus(volume){
    const mid=gain(master,volume);
    function pan(x){
      if(!ac.createStereoPanner)return mid;
      const p=ac.createStereoPanner();p.pan.value=x;p.connect(mid);return p;
    }
    return {mid,left:pan(-.42),right:pan(.42)};
  }
  function wave(a){
    return ac.createPeriodicWave(new Float32Array(a.length+1),new Float32Array([0,...a]));
  }
  function init(){
    const Audio=window.AudioContext||window.webkitAudioContext;
    if(!Audio)return;
    if(!ac){
      try{ac=new Audio({latencyHint:'interactive'});}catch{return;}
      const peak=ac.createDynamicsCompressor();
      peak.threshold.value=-13;peak.knee.value=10;peak.ratio.value=3;
      peak.attack.value=.003;peak.release.value=.13;peak.connect(ac.destination);
      master=gain(peak,muted?0:.85);effects=bus(.82);
      noise=ac.createBuffer(1,ac.sampleRate,ac.sampleRate);
      const a=noise.getChannelData(0);
      for(let i=0;i<a.length;i++)a[i]=Math.random()*2-1;
      waves={
        lute:wave([1,.54,.33,.05,.14,.06,.09,.07,.04,.02,.026]),
        pipe:wave([1,.135,.097,.06,.023,.019,.014]),
        horn:wave([1,.615,.355,.21,.124,.08,.047,.028]),
        cello:wave([1,.41,.315,.145,.11,.06,.031,.021,.003]),
        bell:wave([1,.34,.008,.16,.018,.07,.011,.034])
      };
      ac.onstatechange=sync;
    }
    if(ac.state!=='running')ac.resume().catch(()=>{});
    sync();
  }
  function envelope(dst,t,d,v,attack,hold){
    const g=gain(dst,0),p=g.gain;
    p.setValueAtTime(0,t);
    p.linearRampToValueAtTime(v,t+Math.min(d*.35,attack));
    if(hold>.35)p.linearRampToValueAtTime(v*.81,t+hold*d);
    p.exponentialRampToValueAtTime(.00003,t+d);
    p.linearRampToValueAtTime(0,t+d+.008);
    return g;
  }
  function tone(dst,t,w,f,d,v,attack=.004,hold=0,end=f){
    const osc=ac.createOscillator();
    if(waves[w])osc.setPeriodicWave(waves[w]);else osc.type=w;
    osc.frequency.setValueAtTime(f,t);
    if(f!==end)osc.frequency.exponentialRampToValueAtTime(end,t+d*.8);
    if(w==='pipe'&&d>.32){
      osc.detune.setValueAtTime(-14,t);
      osc.detune.linearRampToValueAtTime(0,t+.043);
      for(let k=0;k*.092<d-.18;k++)
        osc.detune.linearRampToValueAtTime(k%2?-6:6,t+.18+k*.092);
    }
    osc.connect(envelope(dst,t,d,v,attack,hold));
    osc.start(t);osc.stop(t+d+.012);
  }
  function air(dst,t,f,end,d,v,attack=.003,q=.86,hold=0){
    const n=ac.createBufferSource(),b=ac.createBiquadFilter();
    n.buffer=noise;n.loop=true;b.type='bandpass';b.Q.value=q;
    b.frequency.setValueAtTime(f,t);b.frequency.exponentialRampToValueAtTime(end,t+d*.85);
    n.connect(b);b.connect(envelope(dst,t,d,v,attack,hold));
    n.start(t,Math.random()*.3);n.stop(t+d+.012);
  }
  // Harmonic building blocks. First pitch is the bass, followed by four
  // playable string courses. Melodies use zero to hold, -1 for a rest.
  const G=[43,55,59,62,67],D=[38,54,57,62,66],Em=[40,52,55,59,64],
    C=[36,52,55,60,64],Am=[45,57,60,64,69],Bm=[47,54,59,62,66],
    A=[45,52,57,61,64],B=[47,54,59,63,66],Fs=[42,54,57,61,66],
    G6=[47,55,59,62,67],D6=[42,54,57,62,69],Cs=[37,52,57,61,64];
  // The orchard, 6/8. A wooden flute answers a plucked bass and harp.
  const orchard=[
    [G, 74,0,71, 69,0,67], [D6,69,0,0, -1,66,69],
    [Em,71,0,76, 74,0,71], [C, 72,0,0, 67,0,-1],
    [Am,69,0,72, 76,0,79], [Bm,78,0,74, 71,0,69],
    [C, 67,0,69, 71,0,72], [D, 69,0,0, -1,71,72],
    [G, 74,0,79, 78,0,74], [D6,76,0,74, 69,0,-1],
    [Em,71,0,74, 76,0,71], [Bm,74,0,0, -1,0,67],
    [C, 72,0,76, 74,0,72], [G6,71,0,0, 67,0,64],
    [Am,69,0,64, 67,0,69], [D, 66,0,0, 62,0,-1],
    [Em,64,0,67, 71,0,74], [Bm,78,0,0, 74,0,71],
    [C, 76,0,74, 72,0,67], [G, 71,0,0, -1,0,69],
    [Am,72,0,76, 79,0,76], [Em,74,0,71, 67,0,69],
    [C, 67,0,64, 60,0,64], [D, 66,0,0, 69,0,72],
    [G, 71,0,74, 79,0,78], [D, 74,0,69, 66,0,69],
    [Em,71,0,76, 74,0,71], [Bm,66,0,0, -1,0,62],
    [C, 64,0,67, 72,0,71], [D, 69,0,0, 74,0,66],
    [G, 67,0,0, 0,0,0], [G, -1,0,0, -1,0,71]
  ];
  // The tournament, 4/4. Syncopated folk dance in D, with a minor bridge.
  const rally=[
    [D,74,0,69,74, 78,0,76,74], [A,73,0,0,69, -1,73,76,0],
    [Bm,71,0,74,0, 78,0,81,0], [G,79,0,0,76, 74,0,-1,0],
    [D6,69,0,74,76, 78,0,74,0], [G,71,0,74,0, 79,0,78,76],
    [Em,76,0,71,74, 76,0,79,0], [A,76,0,0,0, -1,0,69,73],
    [D,74,0,69,74, 78,0,81,0], [Cs,76,0,73,0, -1,76,81,0],
    [Bm,78,0,76,74, 71,0,69,0], [Fs,66,0,0,0, -1,0,66,69],
    [G,71,0,74,0, 79,0,78,74], [A,76,0,0,73, 69,0,73,0],
    [D,74,0,78,76, 74,0,69,0], [D,-1,0,0,0, -1,69,71,74],
    [Em,76,0,0,0, 71,0,67,69], [Bm,71,0,0,74, -1,78,76,74],
    [C,72,0,0,0, 76,0,72,71], [G,67,0,0,0, -1,0,67,69],
    [Am,72,0,76,0, 79,0,76,0], [Em,74,0,71,0, -1,0,67,64],
    [B,66,0,71,69, 66,0,63,0], [Em,64,0,0,0, -1,0,66,67],
    [G,71,0,0,74, 79,0,78,76], [D6,74,0,69,0, 66,0,-1,69],
    [Em,71,0,74,0, 76,0,79,0], [A,81,0,0,0, -1,0,76,0],
    [Bm,78,0,76,74, 71,0,74,0], [G,79,0,78,76, 74,0,71,0],
    [A,69,0,73,0, 76,0,73,0], [D,74,0,0,0, -1,0,69,0]
  ];
  function beat(s,t){
    const fast=s.name==='court', part=fast?rally:orchard;
    const n=fast?8:6, bar=Math.floor(s.index/n),j=s.index%n;
    const notes=part[bar],h=notes[0],key=notes[j+1],u=s.unit;
    const {mid,left,right}=s.out;
    if(key>0){
      let span=1;
      while(notes[j+1+span]===0)span++;
      const long=span>1;
      const dur=span*u*(long?.98:.91)+.095;
      const bridge=bar>=16&&bar<24;
      tone(mid,t,fast&&!bridge?'horn':'pipe',hz(key),dur,fast&&!bridge?.102:.092,
        fast?.016:.034,long?.74:.55);
      if(long)tone(right,t+.012,'pipe',hz(key-12),dur,.041,.043,.69);
      if((!fast||bridge)&&j===0)air(left,t,1550,2430,.23,.016,.025);
    }
    if(!fast){
      const hand=(j+bar)%2?right:left;
      const pick=(bar%4===3?[1,3,4,3,2,3]:[1,2,3,4,3,2])[j];
      tone(hand,t,'lute',hz(h[pick]),.93,j%3===0?.102:.074);
      if(j===0||j===3){
        tone(mid,t,'cello',hz(j?h[1]-12:h[0]),.99,.118,.028,.42);
        if(!j&&bar>=8)tone(left,t,'pipe',hz(h[2]),u*5.88,.035,.19,.68);
      }
      if(bar%4===3&&j>2)tone(right,t,'bell',hz(h[j-1]+12),.96,.043,.008);
    }else{
      const bass=[h[0],h[0]+7,h[0]+12,h[0]+7][j>>1];
      if(!(j%2)){
        tone(mid,t,'cello',hz(bass),.43,.16,.008);
        if(j%4===0)tone(mid,t,'sine',146,.27,.22,.004,0,46);
        else {
          air(mid,t,2600,780,.21,.098);
          tone(mid,t,'triangle',213,.14,.106,.005,0,143);
        }
      }else{
        const pick=j===3?3:2;
        tone(left,t,'lute',hz(h[pick]),.47,.093);
        tone(right,t+.012,'lute',hz(h[pick+1]),.43,.077);
      }
      air(right,t,6800,4600,j%2?.1:.063,j%2?.044:.025);
      if(bar%4===3&&j>=5){
        const f=[217,178,143][j-5];
        tone(left,t,'triangle',f,.19,.111,.004,0,f*.67);
        air(left,t,1800,600,.13,.055);
      }
    }
    s.index=(s.index+1)%(n*part.length);
    position[s.name]=s.index;
  }
  // The score and the drawn breath stop together just before contact. Only
  // the animation's smash cue can fire the impact, even if a frame is late.
  function swell(dst,t){
    const g=gain(dst,0),p=g.gain;
    p.setValueAtTime(0,t);
    p.linearRampToValueAtTime(.28,t+.17);
    p.exponentialRampToValueAtTime(.64,t+.61);
    p.linearRampToValueAtTime(1,t+.865);
    p.linearRampToValueAtTime(0,t+.925);
    return g;
  }
  function clash({mid,left,right},t){
    const strings=swell(left,t),brass=swell(right,t),pulse=swell(mid,t);
    tone(strings,t,'cello',73.42,1,.18,.04,.95);
    tone(strings,t,'cello',146.1,1,.112,.11,.95,147.4);
    tone(brass,t+.1,'horn',110,.91,.119,.16,.92);
    tone(brass,t+.24,'horn',220,.76,.09,.21,.92);
    // Accelerando from low strings to the suspended upper ninth.
    [50,57,62,64,69,74,76,81].forEach((n,i)=>{
      const a=t+.142+.154*i-.0076*i*i;
      tone(pulse,a,'lute',hz(n),.31,.14,.005);
      tone(pulse,a,'triangle',119+.9*i,.15,.152,.003,0,52);
    });
  }
  function charge({mid,left,right},t){
    const low=swell(mid,t),inward=swell(left,t),breath=swell(right,t);
    // A low intake, then two narrowing bands of wind and a rising overtone.
    tone(mid,t,'sine',126,.39,.24,.012,0,43);
    air(mid,t,1720,315,.41,.21,.017);
    tone(low,t,'sine',44,.99,.206,.016,.96,72);
    tone(low,t+.13,'cello',84,.85,.087,.13,.94,218);
    air(inward,t+.025,420,1570,.97,.265,.17,1.7,.95);
    air(breath,t+.15,3410,920,.85,.137,.2,1.26,.94);
    air(breath,t+.62,650,6200,.36,.165,.09,.75,.89);
    tone(inward,t+.32,'pipe',292,.67,.057,.13,.94,878);
  }
  // A very fast pitch drop provides the punch. The slower tail resonates
  // beneath it, while the cello's upper harmonics carry on phone speakers.
  function slam(dst,t){
    const osc=ac.createOscillator(),f=osc.frequency;
    osc.setPeriodicWave(waves.cello);
    f.setValueAtTime(228,t);
    f.exponentialRampToValueAtTime(83,t+.027);
    f.exponentialRampToValueAtTime(51,t+.117);
    f.exponentialRampToValueAtTime(39,t+.49);
    const body=gain(dst,0),a=body.gain;
    a.setValueAtTime(0,t);
    a.linearRampToValueAtTime(.74,t+.004);
    a.exponentialRampToValueAtTime(.39,t+.094);
    a.exponentialRampToValueAtTime(.27,t+.175);
    a.exponentialRampToValueAtTime(.00003,t+.59);
    osc.connect(body);osc.start(t);osc.stop(t+.6);
  }
  function smash(t){
    // Separate gain staging leaves headroom when the snap and bass coincide.
    const {mid,left,right}=bus(.6);
    // Racket bite, splintered string transients and the low body are one hit.
    slam(mid,t);
    tone(mid,t,'triangle',641,.095,.26,.001,0,116);
    tone(left,t+.006,'lute',217,.22,.146,.002,0,105);
    air(mid,t,5300,740,.115,.49,.001,.66);
    air(right,t+.014,1510,446,.152,.35,.001,.7);
    air(left,t+.033,2610,630,.124,.25,.002,.95);
    // The ball hangs for 110 ms. Its release splits the stereo field with
    // a sharp whip, a second pressure wave and a short, ringing D–A fifth.
    const r=t+.11;
    air(mid,r-.026,680,6200,.035,.24,.009,.82,.79);
    air(mid,r,6980,1240,.092,.462,.001,.6);
    tone(mid,r,'triangle',1330,.062,.136,.001,0,225);
    tone(mid,r+.002,'sine',146,.32,.284,.006,0,49);
    air(left,r+.007,3260,334,.456,.285,.013,.79,.36);
    air(right,r+.026,2160,251,.48,.29,.018,.83,.39);
    tone(left,r+.021,'bell',587.33,.54,.064,.009);
    tone(right,r+.046,'bell',880,.53,.052,.007);
    tone(mid,r+.032,'horn',146.83,.53,.13,.019,.38);
  }
  // A winding spring rings either with a tight upward flick and an answering
  // arpeggio, or with a long, wobbly tail when a golem steps on the pad.
  function coil(t,golem){
    const {mid,left,right}=effects;
    const o=ac.createOscillator(),f=o.frequency;
    o.setPeriodicWave(waves.pipe);
    f.setValueAtTime(golem?242:371,t);
    f.exponentialRampToValueAtTime(golem?76:113,t+.045);
    const rise=golem?.39:.23, pitch=golem?704:880;
    for(let i=1;i<=20;i++){
      const u=i/20;
      const wobble=Math.sin(u*Math.PI*9)*(1-u)*(golem?.65:.23);
      f.exponentialRampToValueAtTime(pitch*2**(wobble+(u-1)*3),t+.045+rise*u);
    }
    f.exponentialRampToValueAtTime(golem?1500:1175,t+rise+.25);
    o.connect(envelope(mid,t,rise+.33,golem?.164:.206,.004,.54));
    o.start(t);o.stop(t+rise+.35);
    tone(mid,t,'triangle',196,.18,.23,.004,0,64);
    air(right,t+.043,380,2950,rise+.18,.155,.042,.84,.51);
    if(golem){
      tone(left,t+.073,'cello',87,.26,.164,.007,0,183);
      tone(right,t+.44,'bell',1568,.36,.08,.008);
    }else{
      [69,74,78,81,86].forEach((n,i)=>
        tone(i%2?right:left,t+.092+.047*i,'bell',hz(n),.36,.082,.006));
    }
  }
  function meteor(t){
    const {mid,left,right}=bus(.49);
    slam(mid,t);
    tone(mid,t,'lute',535,.113,.351,.002,0,144);
    air(mid,t,4850,450,.18,.54,.002,.77);
    // A second, lower impact and a stereo wash follow the falling ball.
    const fall=t+.104;
    tone(mid,fall,'sine',107,.58,.47,.01,.38,36);
    tone(mid,fall,'horn',222,.51,.171,.009,.4,70);
    air(left,fall-.034,680,4050,.07,.275,.019,1.1,.58);
    air(right,fall,3740,145,.63,.42,.007,.92,.51);
    air(left,fall+.025,2630,133,.56,.398,.022,.68,.43);
    [86,81,78,74].forEach((n,i)=>
      tone(i%2?right:left,fall+.053*i,'bell',hz(n),.53,.081,.007));
  }
  function schedule(){
    if(!live||live.name==='clash'||ac.state!=='running')return;
    const now=ac.currentTime;
    if(live.next<now)live.next=now+.009;
    while(live.next<now+.135){
      beat(live,live.next);
      live.next+=live.unit;
    }
  }
  function sync(){
    if(!ac)return;
    const name=muted||ac.state!=='running'?'off':requested;
    if(live?.name===name)return;
    const now=ac.currentTime;
    if(live){
      const g=live.out.mid.gain;
      g.cancelScheduledValues(now);g.setTargetAtTime(0,now,.02);
      clearInterval(clock);clock=null;live=null;
    }
    if(name==='off')return;
    live={name,out:bus(0),unit:name==='select'?60/228:60/288,index:position[name]||0,next:now+.015};
    live.out.mid.gain.setTargetAtTime(name==='clash'?.56:.54,now,.025);
    if(name==='clash')clash(live.out,live.next);
    else {schedule();clock=setInterval(schedule,55);}
  }
  function music(name){
    if(!['off','court','select','clash'].includes(name))return;
    requested=name;sync();
  }
  function mute(value){
    muted=Boolean(value);
    if(!ac)return;
    master.gain.setTargetAtTime(muted?0:.85,ac.currentTime,.007);
    sync();
  }
  function play(name){
    if(!ac||muted)return;
    const t=ac.currentTime+.006;
    if(t-played[name]<cooldown[name])return;
    played[name]=t;
    const {mid,left,right}=effects;
    function flourish(notes,gap,volume=.14){
      notes.forEach((key,i)=>{
        const when=t+gap*i,final=i===notes.length-1;
        tone(i%2?left:right,when,'bell',hz(key),final?.98:.53,volume);
        tone(mid,when,'pipe',hz(key-12),final?.63:gap+.14,volume*.66,.022,.42);
      });
    }
    // Layer the string bed, a short wooden impulse and the rush of the swing.
    function strike(f,force){
      const offset=1+Math.random()*.035;
      air(mid,t,1710,7680,.084,.29*force);
      tone(mid,t,'triangle',f*offset,.18,.44*force,.002,0,f*.44);
      tone(left,t+.003,'sine',f*2.28,.136,.19*force,.002,0,f*1.07);
      tone(right,t+.008,'lute',f*.75,.23,.19*force);
      air(mid,t+.01,970,420,.29,.135*force,.011);
    }
    switch(name){
      case 'tick':
        tone(mid,t,'pipe',784,.105,.105,.003,0,925);break;
      case 'select':
        flourish([74,81],.067,.113);break;
      case 'start':
        flourish([62,66,69,74,81],.102);
        tone(mid,t,'cello',147,.52,.26);break;
      case 'hit':
        strike(348,1.42);break;
      case 'serve':
        strike(303,1.45);
        air(right,t,740,2300,.29,.167,.026);break;
      case 'lob':
        strike(411,1.24);
        tone(right,t+.027,'pipe',381,.37,.103,.035,.52,897);
        air(left,t,1620,4100,.28,.111,.017);break;
      case 'bounce': {
        const f=213+Math.random()*18;
        tone(mid,t,'sine',f,.148,.36,.002,0,f*.53);
        tone(mid,t,'triangle',f*1.88,.087,.137,.002,0,f);
        air(mid,t,2010,360,.088,.212);break;
      }
      case 'net':
        for(let i=0;i<5;i++){
          air(i%2?left:right,t+i*.033,2700-i*240,500,.093,.165-i*.019);
          tone(mid,t+i*.033,'triangle',223-i*24,.098,.153-i*.021,.004,0,82);
        }
        break;
      case 'roll':
        air(left,t,530,3100,.36,.212,.084);
        air(right,t+.095,3240,390,.37,.19,.056);
        tone(mid,t+.215,'triangle',148,.19,.146,.012,0,62);break;
      case 'focus':
        // Leave a pocket in the court music for the timing cue.
        if(live?.name==='court'){
          const g=live.out.mid.gain;
          g.cancelScheduledValues(t);
          g.setTargetAtTime(.16,t,.024);
          g.setTargetAtTime(.54,t+.68,.136);
        }
        tone(mid,t,'sine',184,.62,.285,.014,.4,46);
        tone(right,t,'pipe',581,.41,.101,.026,.38,147);
        air(left,t,4050,230,.55,.216,.022,1.9,.4);
        air(right,t+.069,2140,217,.53,.189,.042,1.2,.4);break;
      case 'ready':
        tone(mid,t,'bell',hz(81),.39,.295,.002);
        tone(mid,t,'sine',hz(69),.24,.116,.004);
        tone(right,t+.036,'sine',hz(86),.33,.166,.005);
        tone(left,t+.038,'sine',hz(86)+5,.25,.096,.008);break;
      case 'counter':
        tone(mid,t,'triangle',486,.146,.34,.002,0,132);
        air(mid,t,4190,1100,.143,.293,.002,.7);
        tone(left,t+.007,'bell',hz(78),.42,.159,.004);
        tone(right,t+.011,'bell',hz(86),.34,.127,.005);
        air(right,t+.013,690,3710,.193,.144,.034,.81,.54);break;
      case 'spring':
      case 'boing':
        coil(t,name==='boing');break;
      case 'fizzle':
        tone(left,t,'lute',349,.169,.18,.004,0,196);
        tone(mid,t+.064,'triangle',223,.254,.163,.009,.39,87);
        air(right,t+.014,2930,327,.28,.156,.019);break;
      case 'summon':
        air(mid,t,236,3290,1.21,.13,.31);
        [50,57,62,65,71,74,81,86].forEach((k,i)=>{
          tone(i%2?right:left,t+.069*i,'bell',hz(k),1.32,.085,.022);
        });
        tone(mid,t+.52,'cello',73,1.07,.22,.016,0,55);
        tone(mid,t+.52,'sine',121,.57,.235,.009,0,43);break;
      case 'step':
        tone(mid,t,'sine',106,.242,.152,.006,0,40);
        air(mid,t,515,216,.194,.124);break;
      case 'taunt':
        flourish([74,76,74,81],.082,.102);break;
      case 'charge':
        charge(live?.name==='clash'?live.out:effects,t);break;
      case 'smash':
      case 'meteor':
        if(live?.name==='clash')live.out.mid.gain.setTargetAtTime(0,t,.005);
        if(name==='meteor')meteor(t);else smash(t);
        break;
      case 'point':
        flourish([74,78,81],.091,.138);break;
      case 'lost':
        tone(mid,t,'lute',330,.35,.237);
        tone(mid,t+.125,'lute',247,.57,.22);break;
      case 'win':
        flourish([62,69,74,78,76,78,81,86],.135,.148);
        [50,54,57,62].forEach((k,i)=>{
          tone(mid,t+.12*i,'horn',hz(k),.62,.13,.036,.61);
          tone(i%2?left:right,t+.945,'horn',hz(k),1.23,.14,.021,.56);
        });
        air(mid,t+.945,5860,2600,1.17,.154);
        break;
      case 'lose':
        flourish([71,69,66,62,59],.18,.11);
        [47,54,62].forEach((k,i)=>tone(mid,t+.69+.05*i,'cello',hz(k),1.12,.125,.068,.54));
        break;
    }
  }
  window.Bard={init,mute,music,play};
})();
