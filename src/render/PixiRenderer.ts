/// <reference path="../core/Engine.ts" />
import { art } from './art';
import { Rectangle, Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';

const W = 1280, H = 720;
const clampN = (n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const lerpN = (a:number,b:number,t:number)=>a+(b-a)*t;

export class PixiRenderer {
  readonly app = new Application();
  private root = new Container();
  private backdrop = new Sprite();
  private extras = new Container();
  private crowdSprites:Sprite[]=[];
  private trails=[new Sprite(),new Sprite(),new Sprite(),new Sprite(),new Sprite(),new Sprite()];
  private mesh = new Graphics();
  private time=0;
  private court = new Graphics();
  private farPlayer = new Sprite();
  private nearPlayer = new Sprite();
  private foreground = new Graphics();

  private textures = new Map<string,Texture>();
  private frame = 0;
  private initialized = false;

  async init(host:HTMLElement):Promise<void> {
    await this.app.init({
      width:W,height:H,backgroundColor:0x15142c,antialias:false,autoDensity:true,
      resolution:Math.min(window.devicePixelRatio||1,2),preference:'webgl',
      resizeTo:window,roundPixels:true,clearBeforeRender:true
    });
    this.app.canvas.style.width='100%';this.app.canvas.style.height='100%';this.app.canvas.style.display='block';
    host.appendChild(this.app.canvas);
    this.root.addChild(this.backdrop,this.extras,this.court,...this.trails.slice(0,3),this.farPlayer,this.mesh,...this.trails.slice(3),this.nearPlayer,this.foreground);
    this.app.stage.addChild(this.root);
    await Promise.all(['arena','stands',...MPM.CHARACTERS.map(c=>c.id)].map(async key=>{
      const sheet=await Assets.load<Texture>(art(key));
      sheet.source.scaleMode='nearest';
      if(key==='arena'){this.backdrop.texture=sheet;this.backdrop.width=W;this.backdrop.height=H;return}
      const columns=key==='stands'?4:8;
      for(let i=0;i<columns*columns;i++){
        const frame=new Rectangle(i%columns*96,Math.floor(i/columns)*96,96,96);
        this.textures.set(key+i,new Texture({source:sheet.source,frame}));
      }
    }));
    this.nearPlayer.anchor.set(.5,1);this.farPlayer.anchor.set(.5,1);this.nearPlayer.roundPixels=true;this.farPlayer.roundPixels=true;

    this.initialized=true;this.resize();window.addEventListener('resize',()=>this.resize());
  }

  resize():void {
    const w=this.app.screen.width,h=this.app.screen.height,scale=Math.min(w/W,h/H);
    this.root.scale.set(scale);this.root.position.set((w-W*scale)/2,(h-H*scale)/2);
  }

  render(s:MPM.EngineState,paused=false):void {
    if(!this.initialized)return;this.frame++;
    this.mesh.clear();this.court.clear();this.foreground.clear();
    if(!paused)this.time=performance.now()/1000;
    this.drawBackdrop(s.phase==='pointPause');
    this.drawCourt(this.court,s);
    this.drawFighterSprite(s,this.farPlayer,s.rival,s.rivalCharacter,true);
    this.drawNet(this.mesh);
    this.drawObjects(this.foreground,s);
    this.drawLandingMarker(this.foreground,s.ball);
    this.drawFighterSprite(s,this.nearPlayer,s.player,s.playerCharacter,false);
    this.drawBall(this.foreground,s.ball);
    if(s.secondBall)this.drawBall(this.foreground,s.secondBall);
    this.drawParticles(this.foreground,s.particles);
    if(s.modifier==='NIGHT MATCH'){
      this.foreground.rect(0,0,W,H).fill({color:0x071029,alpha:.18});
      const p=this.project(s.ball.x,s.ball.y,s.ball.z);this.foreground.circle(p.x,p.y,150).fill({color:0xfff6ca,alpha:.035});
    }
    if(s.flash>0)this.foreground.rect(0,0,W,H).fill({color:0xffffff,alpha:s.flash*.22});
    this.applyScreenShake(s.screenShake);
  }

  private applyScreenShake(amount:number):void {this.resize();if(amount>0){this.root.position.x+=Math.sin(this.frame*19)*amount*.45;this.root.position.y+=Math.cos(this.frame*17)*amount*.3;}}
  private project=Motion.project;
  private polygon(g:Graphics,pts:{x:number;y:number}[],fill:number,stroke?:number,width=2):void{if(!pts.length)return;g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fill({color:fill});if(stroke!==undefined)g.stroke({color:stroke,width});}
  private drawBackdrop(cheer:boolean):void{
    const list=Motion.crowd(this.time,cheer);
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
    for(let y=0;y<24;y+=1.5)for(let x=-4.5;x<4.5;x+=1.5){const a=this.project(x,y),b=this.project(x+1.5,y+1.5);g.rect(a.x,a.y,b.x-a.x,b.y-a.y).fill({color:((Math.floor(y/1.5+((x+4.5)/1.5))%2)===0?0xffffff:0x000000),alpha:.025});}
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
  private drawObjects(g:Graphics,s:MPM.EngineState):void{for(const o of s.objects){if(!o.active)continue;const p=this.project(o.x,o.y);if(o.kind==='bumper'){g.ellipse(p.x,p.y,22,10).fill({color:0x1b183a}).stroke({color:0xffd46e,width:5});g.circle(p.x,p.y-7,7).fill({color:0xfff1a7});}else if(o.kind==='crate'){g.rect(p.x-13,p.y-22,26,25).fill({color:0xb87535}).stroke({color:0xffdb85,width:3});g.moveTo(p.x-10,p.y-18).lineTo(p.x+10,p.y).stroke({color:0x6c3e35,width:3});g.moveTo(p.x+10,p.y-18).lineTo(p.x-10,p.y).stroke({color:0x6c3e35,width:3});}else if(o.kind==='trampoline'){g.ellipse(p.x,p.y,26,11).fill({color:0x1d2341}).stroke({color:0x58e6e4,width:5});}else g.circle(p.x,p.y,22).fill({color:0xe74943}).stroke({color:0xffb05b,width:4});}}
  private drawFighterSprite(s:MPM.EngineState,sprite:Sprite,f:MPM.Fighter,c:MPM.CharacterDef,far:boolean):void{
    const v=Motion.pose(s,f,c,this.time);
    this.court.ellipse(v.x,v.ground,v.size*.31,v.size*.06).fill({color:0x100e36,alpha:.42});
    if(!far)this.court.ellipse(v.x,v.ground,v.size*.31,v.size*.06).stroke({color:0xa7faff,width:3});
    sprite.texture=this.textures.get(c.id+v.index)!;
    sprite.position.set(v.x,v.y);
    sprite.scale.set((v.flip?-1:1)*v.size/96,v.size/96);
    for(let i=0;i<3;i++){
      const ghost=this.trails[(far?0:3)+i];
      ghost.visible=!!v.dash;
      if(!v.dash)continue;
      ghost.texture=sprite.texture;ghost.anchor.set(.5,1);
      ghost.position.set(v.x-(i+1)*v.dash*19,v.y);ghost.scale.copyFrom(sprite.scale);
      ghost.alpha=.48/(i+1);
    }
    sprite.tint=f.frozen>0?0x83f3ff:0xffffff;
  }
  private drawLandingMarker(g:Graphics,b:MPM.BallState):void{if(!((b.lastHitter==='player'&&b.y<12)||(b.lastHitter==='rival'&&b.y>12)))return;const t=(b.vz+Math.sqrt(Math.max(0,b.vz*b.vz+18*b.z)))/18,p=this.project(clampN(b.x+b.vx*t,-4.4,4.4),clampN(b.y+b.vy*t,.2,23.8));g.ellipse(p.x,p.y,16,7).stroke({color:0xfff0a5,width:2,alpha:.84});g.moveTo(p.x-10,p.y).lineTo(p.x+10,p.y).stroke({color:0xfff0a5,width:2});g.moveTo(p.x,p.y-7).lineTo(p.x,p.y+7).stroke({color:0xfff0a5,width:2});}
  private drawBall(g:Graphics,b:MPM.BallState):void{const ground=this.project(b.x,b.y),p=this.project(b.x,b.y,b.z);g.ellipse(ground.x,ground.y,7,4).fill({color:0x070817,alpha:.45});for(let i=0;i<b.trail.length;i++){const t=b.trail[i],q=this.project(t.x,t.y,t.z);g.circle(q.x,q.y,2+i*.32).fill({color:b.fire?0xff844a:0xe7ff84,alpha:i/b.trail.length*.48});}g.circle(p.x,p.y,7).fill({color:b.fire?0xff7b39:0xd9ff5b}).stroke({color:0xfff8c9,width:2});g.rect(p.x-2,p.y-2,3,3).fill({color:0xffffff});if(b.z>2)g.circle(p.x,p.y,12+Math.sin(this.frame/7)*2).stroke({color:b.fire?0xff9d5a:0xfff0a7,width:2,alpha:.85});}
  private drawParticles(g:Graphics,ps:MPM.Particle[]):void{for(const p of ps){const q=this.project(p.x,p.y,p.z),alpha=clampN(p.life/p.maxLife,0,1);if(p.kind==='ring')g.circle(q.x,q.y,p.size*5).stroke({color:p.color,width:2,alpha});else if(p.kind==='star')g.star(q.x,q.y,4,p.size*2,p.size).fill({color:p.color,alpha});else g.rect(q.x-p.size/2,q.y-p.size/2,p.size,p.size).fill({color:p.color,alpha});}}
}
