/// <reference path="../core/Engine.ts" />
import { art } from './art';
import { Rectangle, Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';

const W = 1280, H = 720;
function brush(g:Graphics):Motion.Brush{
  return {
    box(x,y,w,h,color,alpha=1){g.rect(x,y,w,h).fill({color,alpha})},
    oval(x,y,rx,ry,color,alpha=1,stroke=0){
      g.ellipse(x,y,rx,ry);
      if(stroke)g.stroke({color,alpha,width:stroke});else g.fill({color,alpha});
    },
    line(x,y,X,Y,width,color,alpha=1){g.moveTo(x,y).lineTo(X,Y).stroke({width,color,alpha})}
  };
}
export class PixiRenderer {
  readonly app = new Application();
  private root = new Container();
  private backdrop = new Sprite();
  private extras = new Container();
  private crowdSprites:Sprite[]=[];
  private stands=new Motion.Stands();
  private trails=[new Sprite(),new Sprite(),new Sprite(),new Sprite(),new Sprite(),new Sprite()];
  private props=new Container();
  private mesh = new Graphics();
  private time=0;
  private court = new Graphics();
  private farPlayer = new Sprite();
  private nearPlayer = new Sprite();
  private foreground = new Graphics();

  private textures = new Map<string,Texture>();
  private surface='';
  private effects=new Graphics();
  private floorBrush=brush(this.effects);
  private frontBrush=brush(this.foreground);
  private reduced=false;
  private initialized = false;

  async init(host:HTMLElement):Promise<void> {
    await this.app.init({
      width:W,height:H,backgroundColor:0x15142c,antialias:false,autoDensity:true,
      resolution:Math.min(window.devicePixelRatio||1,2),preference:'webgl',
      resizeTo:window,roundPixels:true,clearBeforeRender:true
    });
    this.app.canvas.style.width='100%';this.app.canvas.style.height='100%';this.app.canvas.style.display='block';
    host.appendChild(this.app.canvas);
    this.root.addChild(this.backdrop,this.extras,this.court,this.effects,...this.trails.slice(0,3),this.farPlayer,this.mesh,this.props,...this.trails.slice(3),this.nearPlayer,this.foreground);
    this.app.stage.addChild(this.root);
    await Promise.all(['arena','stands','items',...MPM.CHARACTERS.map(c=>c.id)].map(async key=>{
      const sheet=await Assets.load<Texture>(art(key));
      sheet.source.scaleMode='nearest';
      if(key==='arena'){this.backdrop.texture=sheet;this.backdrop.width=W;this.backdrop.height=H;return}
      const columns=key==='stands'?4:key==='items'?6:8;
      const d=sheet.width/columns;
      for(let i=0;i<columns*(key==="items"?4:columns);i++){
        const t=key==="items"&&i===22?16:0;
        const frame=new Rectangle(i%columns*d,Math.floor(i/columns)*d+t,d,d-t*2);
        this.textures.set(key+i,new Texture({source:sheet.source,frame}));
      }
    }));
    this.nearPlayer.anchor.set(.5,1);this.farPlayer.anchor.set(.5,1);this.nearPlayer.roundPixels=true;this.farPlayer.roundPixels=true;

    this.drawNet(this.mesh);this.initialized=true;this.resize();
  }

  resize():void {
    const w=this.app.screen.width,h=this.app.screen.height,scale=Math.min(w/W,h/H);
    this.root.scale.set(scale);this.root.position.set((w-W*scale)/2,(h-H*scale)/2);
  }

  render(s:MPM.EngineState,paused=false,menu=false):void {
    if(!this.initialized)return;
    this.reduced=document.documentElement.dataset.motion==='reduced';
    if(!paused)this.time=performance.now()/1000;
    for(const layer of [this.court,this.effects,this.props,this.nearPlayer,this.farPlayer,this.mesh,this.foreground])layer.visible=!menu;
    if(menu){
      for(const ghost of this.trails)ghost.visible=false;
      this.drawBackdrop(false);this.resize();return;
    }
    if(this.surface!==s.court.id){
      this.court.clear();this.drawCourt(this.court,s);this.surface=s.court.id;
    }
    this.effects.clear();this.foreground.clear();
    const list=Motion.props(s,this.time,this.reduced);
    while(this.props.children.length<list.length){
      const sprite=new Sprite();sprite.anchor.set(.5,1);this.props.addChild(sprite);
    }
    this.props.children.forEach((child,i)=>{
      const sprite=child as Sprite,v=list[i];
      sprite.visible=!!v;
      if(v){
        sprite.texture=this.textures.get('items'+v.index)!;
        sprite.position.set(v.x,v.y);sprite.width=v.size;sprite.height=v.size*(v.index===22?.75:1);if(v.index===22)sprite.y-=v.size*.125;
      }
    });
    this.drawBackdrop(s.phase==='pointPause');
    Motion.groundFx(this.floorBrush,s,this.time,this.reduced);
    this.drawFighterSprite(s,this.farPlayer,s.rival,s.rivalCharacter,true);
    this.drawFighterSprite(s,this.nearPlayer,s.player,s.playerCharacter,false);
    if(!this.reduced)this.drawParticles(this.foreground,s.particles);
    if(s.modifier==='NIGHT MATCH'){
      this.foreground.rect(0,0,W,H).fill({color:0x071029,alpha:.18});
      const p=this.project(s.ball.x,s.ball.y,s.ball.z);
      this.foreground.circle(p.x,p.y,150).fill({color:0xfff6ca,alpha:.065});
    }
    if(!this.reduced&&s.flash>0)this.foreground.rect(0,0,W,H).fill({color:0xffffff,alpha:s.flash*.22});
    if(s.secondBall)Motion.ballFx(this.frontBrush,s,s.secondBall,this.time,this.reduced);
    Motion.ballFx(this.frontBrush,s,s.ball,this.time,this.reduced);
    const camera=Motion.camera(s,this.time,this.reduced);
    this.resize();
    const scale=this.root.scale.x;
    this.root.scale.set(scale*camera.zoom);
    this.root.position.x+=scale*(camera.x+W*(1-camera.zoom)/2);
    this.root.position.y+=scale*(camera.y+H*(1-camera.zoom)/2);
  }

  private project=Motion.project;
  private polygon(g:Graphics,pts:{x:number;y:number}[],fill:number,stroke?:number,width=2):void{if(!pts.length)return;g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fill({color:fill});if(stroke!==undefined)g.stroke({color:stroke,width});}
  private drawBackdrop(cheer:boolean):void{
    const list=this.stands.read(this.time,cheer,this.reduced);
    while(this.crowdSprites.length<list.length){
      const sprite=new Sprite();
      sprite.anchor.set(.5,1);
      this.extras.addChild(sprite);
      this.crowdSprites.push(sprite);
    }
    this.crowdSprites.forEach((sprite,i)=>{
      const v=list[i];
      sprite.visible=!!v;
      if(!v)return;
      sprite.texture=this.textures.get('stands'+v.index)!;
      sprite.position.set(v.x,v.y);
      sprite.scale.set((v.flip?-1:1)*v.size/96,v.size/96);
    });
  }
  private drawCourt(g:Graphics,s:MPM.EngineState):void{
    const c=s.court;
    this.polygon(g,[this.project(-4.8,0),this.project(4.8,0),this.project(4.8,24),this.project(-4.8,24)],c.base,0xf7e4c1,5);
    for(let y=0;y<24;y+=3){
      const p=this.project;
      g.moveTo(p(-4.8,y).x,p(-4.8,y).y).lineTo(p(4.8,y).x,p(4.8,y).y)
        .lineTo(p(4.8,y+1.5).x,p(4.8,y+1.5).y).lineTo(p(-4.8,y+1.5).x,p(-4.8,y+1.5).y)
        .closePath().fill({color:0xffffff,alpha:.05});
    }
    const L=c.line;const line=(x:number,y:number,X:number,Y:number,w=3)=>g.moveTo(this.project(x,y).x,this.project(x,y).y).lineTo(this.project(X,Y).x,this.project(X,Y).y).stroke({color:L,width:w});
    line(-4,1,4,1);line(-4,23,4,23,4);line(-4,1,-4,23);line(4,1,4,23);line(-4,6,4,6,2);line(-4,18,4,18,2);line(0,6,0,18,2);line(-4,12,4,12,3);
    for(let i=0;i<20;i++){const p=this.project(-4.9+i*.515,24);g.rect(p.x-3,p.y+10,6,4).fill({color:c.accent});}
  }
  private drawNet(g:Graphics):void{
    const y=Math.round(this.project(0,12).y);
    g.rect(305,y-49,670,49).fill({color:0x141543,alpha:.4});
    for(let x=305;x<=975;x+=10)g.rect(x,y-50,3,50);
    for(let i=0;i<7;i++)g.rect(305,y-48+8*i,670,3);
    g.fill({color:0x0d123b,alpha:.6});
    g.rect(305,y-53,670,7).fill(0xfff5eb);
    for(const x of [305,975])g.rect(x-10,y-58,20,63).fill(0x171333).rect(x-6,y-54,10,55).fill(0x998bc9);
  }

  private drawFighterSprite(s:MPM.EngineState,sprite:Sprite,f:MPM.Fighter,c:MPM.CharacterDef,far:boolean):void{
    const v=Motion.pose(s,f,c,this.time,this.reduced);
    Motion.fighterFx(this.floorBrush,s,f,c,v,this.time,this.reduced);
    sprite.texture=this.textures.get(c.id+v.index)!;
    sprite.position.set(v.x,v.y);
    sprite.scale.set((v.flip?-1:1)*v.size/Motion.cell,v.size/Motion.cell);
    for(let i=0;i<3;i++){
      const ghost=this.trails[(far?0:3)+i];
      ghost.visible=!!v.dash;
      if(!v.dash)continue;
      ghost.texture=sprite.texture;ghost.anchor.set(.5,1);
      ghost.position.set(v.x-(i+1)*v.dx,v.y-(i+1)*v.dy);ghost.scale.copyFrom(sprite.scale);
      ghost.alpha=.48/(i+1);
    }
    sprite.tint=f.frozen>0?0x83f3ff:0xffffff;
  }

  private drawParticles(g:Graphics,ps:MPM.Particle[]):void{for(const p of ps){const q=this.project(p.x,p.y,p.z),alpha=Math.max(0,Math.min(1,p.life/p.maxLife));if(p.kind==='ring')g.circle(q.x,q.y,p.size*5).stroke({color:p.color,width:2,alpha});else if(p.kind==='star')g.star(q.x,q.y,4,p.size*2,p.size).fill({color:p.color,alpha});else g.rect(q.x-p.size/2,q.y-p.size/2,p.size,p.size).fill({color:p.color,alpha});}}
}
