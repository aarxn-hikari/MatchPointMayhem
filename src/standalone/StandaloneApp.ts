/// <reference path="../core/Engine.ts" />
declare const MPM_SPRITES: Record<string,string>;
namespace MPMStandalone {
  const W=1280,H=720,$=(id:string)=>document.getElementById(id)!;
  const canvas=$('court') as HTMLCanvasElement,ctx=canvas.getContext('2d',{alpha:false})!;
  const images:Record<string,HTMLImageElement>={};
  let engine:MPM.GameEngine|null=null,screen="title";
  const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
  const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
  const resolution=1.5;
  function boot(){canvas.width=W*resolution;canvas.height=H*resolution;ctx.imageSmoothingEnabled=false;
    for(const [k,url] of Object.entries(MPM_SPRITES)){const im=new Image();im.src=url;images[k]=im;}
    ArcadeUI.start(key=>MPM_SPRITES[key],(game,page)=>{engine=game;screen=page;render()});
  }
  let reduced=false;
  const brush:Motion.Brush={
    box(x,y,w,h,color,alpha=1){
      ctx.globalAlpha=alpha;ctx.fillStyle=hex(color);ctx.fillRect(x,y,w,h);
    },
    oval(x,y,rx,ry,color,alpha=1,stroke=0){
      ctx.globalAlpha=alpha;ctx.beginPath();ctx.ellipse(x,y,rx,ry,0,0,Math.PI*2);
      if(stroke){ctx.strokeStyle=hex(color);ctx.lineWidth=stroke;ctx.stroke()}
      else{ctx.fillStyle=hex(color);ctx.fill()}
    },
    line(x,y,X,Y,width,color,alpha=1){
      ctx.globalAlpha=alpha;ctx.beginPath();ctx.moveTo(x,y);ctx.lineTo(X,Y);ctx.lineWidth=width;ctx.strokeStyle=hex(color);ctx.stroke();
    }
  };
  function render(){
    ctx.setTransform(resolution,0,0,resolution,0,0);ctx.clearRect(0,0,W,H);ctx.globalAlpha=1;
    reduced=document.documentElement.dataset.motion==='reduced';
    if(screen!=='pause')visualTime=performance.now()/1000;
    if(engine&&screen!=='title'&&screen!=='select'){
      const s=engine.stateView,camera=Motion.camera(s,visualTime,reduced);
      ctx.translate(camera.x+W*(1-camera.zoom)/2,camera.y+H*(1-camera.zoom)/2);
      ctx.scale(camera.zoom,camera.zoom);drawWorld(s);
    }else drawMenuBackdrop();
  }
  const project=Motion.project;
  function poly(pts:{x:number;y:number}[],fill:string,stroke?:string,w=2){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
  function ln(a:{x:number;y:number},b:{x:number;y:number},c:string,w=2){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  function drawMenuBackdrop(){ctx.fillStyle='#15142b';ctx.fillRect(0,0,W,H);drawStadium();}
  let visualTime=0;
  const stands=new Motion.Stands();
  function tile(key:string,index:number,x:number,y:number,size:number,flip=false){
    const im=images[key],n=key==='stands'?4:key==='items'?6:8;
    if(!im?.naturalWidth)return;
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    const d=im.naturalWidth/n;
    const t=key==='items'&&index===22?.125:0;
    ctx.drawImage(im,index%n*d,(Math.floor(index/n)+t)*d,d,d*(1-2*t),-size/2,-size*(1-t),size,size*(1-2*t));
    ctx.restore();
  }
  function drawStadium(){
    if(images.arena?.naturalWidth)ctx.drawImage(images.arena,0,0,W,H);
    for(const v of stands.read(visualTime,engine?.stateView.phase==='pointPause',reduced)){
      tile('stands',v.index,v.x,v.y,v.size,v.flip);
    }
  }
  function drawWorld(s:MPM.EngineState){drawStadium();const c=s.court;poly([project(-4.8,0),project(4.8,0),project(4.8,24),project(-4.8,24)],hex(c.base),'#f7e4c1',5);
    for(let y=0;y<24;y+=3){
      poly([project(-4.8,y),project(4.8,y),project(4.8,y+1.5),project(-4.8,y+1.5)],'rgba(255,255,255,.05)');
    }
    const L=hex(c.line),cl=(x:number,y:number,X:number,Y:number,w=3)=>ln(project(x,y),project(X,Y),L,w);cl(-4,1,4,1);cl(-4,23,4,23,4);cl(-4,1,-4,23);cl(4,1,4,23);cl(-4,6,4,6,2);cl(-4,18,4,18,2);cl(0,6,0,18,2);cl(-4,12,4,12,3);for(let i=0;i<20;i++){const p=project(-4.9+i*.515,24);ctx.fillStyle=hex(c.accent);ctx.fillRect(p.x-3,p.y+10,6,4);}
    Motion.groundFx(brush,s,visualTime,reduced);ctx.globalAlpha=1;
    drawFighter(s.rival,s.rivalCharacter);drawNet();
    for(const v of Motion.props(s,visualTime,reduced))tile('items',v.index,v.x,v.y,v.size);
    drawFighter(s.player,s.playerCharacter);
    if(!reduced)drawParticles(s.particles);
    if(s.modifier==='NIGHT MATCH'){
      ctx.fillStyle='rgba(8,12,40,.18)';ctx.fillRect(0,0,W,H);
      const p=project(s.ball.x,s.ball.y,s.ball.z),g=ctx.createRadialGradient(p.x,p.y,25,p.x,p.y,220);
      g.addColorStop(0,'rgba(255,255,220,.22)');g.addColorStop(1,'rgba(10,12,40,0)');
      ctx.fillStyle=g;ctx.fillRect(0,0,W,H);
    }
    if(!reduced&&s.flash>0){ctx.fillStyle='rgba(255,255,255,'+s.flash*.22+')';ctx.fillRect(0,0,W,H)}
    if(s.secondBall)Motion.ballFx(brush,s,s.secondBall,visualTime,reduced);
    Motion.ballFx(brush,s,s.ball,visualTime,reduced);
  }
  function drawNet(){
    const y=Math.round(project(0,12).y);
    ctx.fillStyle='#14154366';ctx.fillRect(305,y-49,670,49);
    ctx.fillStyle='#0d123b99';
    for(let x=305;x<=975;x+=10)ctx.fillRect(x,y-50,3,50);
    for(let k=0;k<7;k++)ctx.fillRect(305,y-48+8*k,670,3);
    ctx.fillStyle='#fff5eb';ctx.fillRect(305,y-53,670,7);
    for(const x of [305,975]){ctx.fillStyle='#171333';ctx.fillRect(x-10,y-58,20,63);ctx.fillStyle='#998bc9';ctx.fillRect(x-6,y-54,10,55)}
  }
  function drawFighter(f:MPM.Fighter,c:MPM.CharacterDef){
    if(!engine)return;
    const v=Motion.pose(engine.stateView,f,c,visualTime,reduced);
    ctx.save();
    Motion.fighterFx(brush,engine.stateView,f,c,v,visualTime,reduced);ctx.globalAlpha=1;
    if(f.frozen>0)ctx.filter='brightness(1.5) saturate(.35)';
    if(v.dash){
      for(let i=3;i>0;i--){ctx.globalAlpha=.48/i;tile(c.id,v.index,v.x-i*v.dx,v.y-i*v.dy,v.size,v.flip)}
      ctx.globalAlpha=1;
    }
    tile(c.id,v.index,v.x,v.y,v.size,v.flip);ctx.restore();
  }

  function drawParticles(ps:MPM.Particle[]){for(const p of ps){const q=project(p.x,p.y,p.z);ctx.globalAlpha=Math.max(0,Math.min(1,p.life/p.maxLife));ctx.fillStyle=hex(p.color);if(p.kind==='ring'){ctx.strokeStyle=hex(p.color);ctx.beginPath();ctx.arc(q.x,q.y,p.size*5,0,Math.PI*2);ctx.stroke();}else if(p.kind==='star'){ctx.font=`bold ${p.size*6}px monospace`;ctx.fillText('✦',q.x,q.y);}else ctx.fillRect(q.x-p.size/2,q.y-p.size/2,p.size,p.size);}ctx.globalAlpha=1;}
  function hex(n:number){return '#'+(n>>>0).toString(16).padStart(6,'0').slice(-6);}

  boot();
}
