/// <reference path="../core/Engine.ts" />
import { Application, Assets, Container, Graphics, Sprite, Texture } from 'pixi.js';

const W = 1280, H = 720;
const clampN = (n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
const lerpN = (a:number,b:number,t:number)=>a+(b-a)*t;

export class PixiRenderer {
  readonly app = new Application();
  private root = new Container();
  private backdrop = new Graphics();
  private court = new Graphics();
  private farPlayer = new Sprite();
  private nearPlayer = new Sprite();
  private foreground = new Graphics();
  private actors = new Container();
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
    this.root.addChild(this.backdrop,this.court,this.actors,this.foreground);this.app.stage.addChild(this.root);
    const paths=['rex_0','rex_1','rex_2','rex_3',...['coco','titan','mimi'].flatMap(name=>[`${name}_0`,`${name}_1`,`${name}_2`,`${name}_3`])];
    const loaded=await Promise.all(paths.map(async key=>[key,await Assets.load<Texture>(new URL(`./assets/characters/${key}.png`, document.baseURI).href)] as const));
    for(const [key,texture] of loaded){texture.source.scaleMode='nearest';this.textures.set(key,texture);}
    this.nearPlayer.anchor.set(.5,1);this.farPlayer.anchor.set(.5,1);this.nearPlayer.roundPixels=true;this.farPlayer.roundPixels=true;
    this.actors.addChild(this.farPlayer,this.nearPlayer);
    this.initialized=true;this.resize();window.addEventListener('resize',()=>this.resize());
  }

  resize():void {
    const w=this.app.screen.width,h=this.app.screen.height,scale=Math.min(w/W,h/H);
    this.root.scale.set(scale);this.root.position.set((w-W*scale)/2,(h-H*scale)/2);
  }

  render(s:MPM.EngineState):void {
    if(!this.initialized)return;this.frame++;
    this.backdrop.clear();this.court.clear();this.foreground.clear();
    this.drawBackdrop(this.backdrop,s.court.atmosphere,s.court.accent);
    this.drawCourt(this.court,s);
    this.drawFighterSprite(this.farPlayer,s.rival,s.rivalCharacter,true);
    this.drawNet(this.foreground);
    this.drawObjects(this.foreground,s);
    this.drawLandingMarker(this.foreground,s.ball);
    this.drawFighterSprite(this.nearPlayer,s.player,s.playerCharacter,false);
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
  private project(x:number,y:number,z=0):{x:number;y:number;scale:number}{const d=clampN(y/24,0,1),half=lerpN(182,500,d);return{x:640+(x/4.5)*half,y:120+y*20.1-z*27,scale:.56+.48*d};}
  private polygon(g:Graphics,pts:{x:number;y:number}[],fill:number,stroke?:number,width=2):void{if(!pts.length)return;g.moveTo(pts[0].x,pts[0].y);for(let i=1;i<pts.length;i++)g.lineTo(pts[i].x,pts[i].y);g.closePath();g.fill({color:fill});if(stroke!==undefined)g.stroke({color:stroke,width});}
  private drawBackdrop(g:Graphics,atmosphere:number,accent:number):void{
    g.rect(0,0,W,H).fill({color:0x15142c});
    g.rect(35,90,1210,190).fill({color:0x282449});g.rect(35,90,1210,190).stroke({color:0x514d7d,width:5});
    const colors=[0xff6fae,0xffe078,0x58dbe4,0xa89bff,0xf2b28b];
    for(let r=0;r<5;r++)for(let i=0;i<72;i++){const x=Math.round(52+i*16),y=Math.round(112+r*24+Math.sin(i*.7+r)*3);g.rect(x,y,5,7).fill({color:colors[(i*7+r*11)%5]});g.rect(x+1,y-4,4,4).fill({color:0xf8c49e});}
    for(let i=0;i<9;i++){const x=90+i*137;g.rect(x,58,54,4).fill({color:0xffffff,alpha:.09});g.rect(x+20,69,4,6).fill({color:0xffe7a0});}
    g.rect(50,250,1180,18).fill({color:0x39345e});g.rect(54,268,1172,12).fill({color:0x16152e});
    for(let i=0;i<4;i++){const x=145+i*330;g.roundRect(x,285,180,42,4).fill({color:0x29264b});g.roundRect(x,285,180,42,4).stroke({color:accent,width:3});}
  }
  private drawCourt(g:Graphics,s:MPM.EngineState):void{
    const c=s.court;
    this.polygon(g,[this.project(-5.25,0),this.project(5.25,0),this.project(5.25,24),this.project(-5.25,24)],0x111126,0x080817,12);
    this.polygon(g,[this.project(-4.95,0),this.project(4.95,0),this.project(4.95,24),this.project(-4.95,24)],0xd5a16a,0x211b3e,4);
    this.polygon(g,[this.project(-4.5,0),this.project(4.5,0),this.project(4.5,24),this.project(-4.5,24)],c.base,0xf7e4c1,5);
    for(let y=0;y<24;y+=1.5)for(let x=-4.5;x<4.5;x+=1.5){const a=this.project(x,y),b=this.project(x+1.5,y+1.5);g.rect(a.x,a.y,b.x-a.x,b.y-a.y).fill({color:((Math.floor(y/1.5+((x+4.5)/1.5))%2)===0?0xffffff:0x000000),alpha:.025});}
    const L=c.line;const line=(x:number,y:number,X:number,Y:number,w=3)=>g.moveTo(this.project(x,y).x,this.project(x,y).y).lineTo(this.project(X,Y).x,this.project(X,Y).y).stroke({color:L,width:w});
    line(-4,1,4,1);line(-4,23,4,23,4);line(-4,1,-4,23);line(4,1,4,23);line(-4,6,4,6,2);line(-4,18,4,18,2);line(0,6,0,18,2);line(-4,12,4,12,3);
    for(let i=0;i<20;i++){const p=this.project(-4.9+i*.515,24);g.rect(p.x-3,p.y+10,6,4).fill({color:c.accent});}
  }
  private drawNet(g:Graphics):void{const a=this.project(-4.1,12),b=this.project(4.1,12);g.moveTo(a.x,a.y-3).lineTo(b.x,b.y-3).stroke({color:0xf7f0dc,width:8});g.moveTo(a.x,a.y-1).lineTo(b.x,b.y-1).stroke({color:0x17203c,width:3});for(let i=0;i<=32;i++){const x=lerpN(a.x,b.x,i/32);g.moveTo(x,a.y-2).lineTo(x,a.y+18).stroke({color:0x91a2be,width:1});}g.moveTo(a.x,a.y).lineTo(a.x,a.y+18).stroke({color:0xfff0d7,width:5});g.moveTo(b.x,b.y).lineTo(b.x,b.y+18).stroke({color:0xfff0d7,width:5});}
  private drawObjects(g:Graphics,s:MPM.EngineState):void{for(const o of s.objects){if(!o.active)continue;const p=this.project(o.x,o.y);if(o.kind==='bumper'){g.ellipse(p.x,p.y,22,10).fill({color:0x1b183a}).stroke({color:0xffd46e,width:5});g.circle(p.x,p.y-7,7).fill({color:0xfff1a7});}else if(o.kind==='crate'){g.rect(p.x-13,p.y-22,26,25).fill({color:0xb87535}).stroke({color:0xffdb85,width:3});g.moveTo(p.x-10,p.y-18).lineTo(p.x+10,p.y).stroke({color:0x6c3e35,width:3});g.moveTo(p.x+10,p.y-18).lineTo(p.x-10,p.y).stroke({color:0x6c3e35,width:3});}else if(o.kind==='trampoline'){g.ellipse(p.x,p.y,26,11).fill({color:0x1d2341}).stroke({color:0x58e6e4,width:5});}else g.circle(p.x,p.y,22).fill({color:0xe74943}).stroke({color:0xffb05b,width:4});}}
  private drawFighterSprite(sprite:Sprite,f:MPM.Fighter,c:MPM.CharacterDef,far:boolean):void{const p=this.project(f.x,f.y),scale=p.scale*(far?.84:1),frame=Math.floor(f.animTime*(far?4.2:6.2))%4,base=c.sprite==='professor'?'titan':c.sprite==='lucky'?'mimi':c.sprite,key=`${base}_${frame}`,texture=this.textures.get(key)||this.textures.get('rex_0')!;sprite.texture=texture;sprite.anchor.set(.5,1);sprite.position.set(Math.round(p.x),Math.round(p.y+Math.sin(f.animTime*9+(far?1.5:0))*1.5));sprite.scale.set(far?-scale:scale,scale);sprite.alpha=1;if(f.frozen>0)sprite.tint=0x83f3ff;else sprite.tint=0xffffff;}
  private drawLandingMarker(g:Graphics,b:MPM.BallState):void{if(!((b.lastHitter==='player'&&b.y<12)||(b.lastHitter==='rival'&&b.y>12)))return;const t=(b.vz+Math.sqrt(Math.max(0,b.vz*b.vz+18*b.z)))/18,p=this.project(clampN(b.x+b.vx*t,-4.4,4.4),clampN(b.y+b.vy*t,.2,23.8));g.ellipse(p.x,p.y,16,7).stroke({color:0xfff0a5,width:2,alpha:.84});g.moveTo(p.x-10,p.y).lineTo(p.x+10,p.y).stroke({color:0xfff0a5,width:2});g.moveTo(p.x,p.y-7).lineTo(p.x,p.y+7).stroke({color:0xfff0a5,width:2});}
  private drawBall(g:Graphics,b:MPM.BallState):void{const ground=this.project(b.x,b.y),p=this.project(b.x,b.y,b.z);g.ellipse(ground.x,ground.y,7,4).fill({color:0x070817,alpha:.45});for(let i=0;i<b.trail.length;i++){const t=b.trail[i],q=this.project(t.x,t.y,t.z);g.circle(q.x,q.y,2+i*.32).fill({color:b.fire?0xff844a:0xe7ff84,alpha:i/b.trail.length*.48});}g.circle(p.x,p.y,7).fill({color:b.fire?0xff7b39:0xd9ff5b}).stroke({color:0xfff8c9,width:2});g.rect(p.x-2,p.y-2,3,3).fill({color:0xffffff});if(b.z>2)g.circle(p.x,p.y,12+Math.sin(this.frame/7)*2).stroke({color:b.fire?0xff9d5a:0xfff0a7,width:2,alpha:.85});}
  private drawParticles(g:Graphics,ps:MPM.Particle[]):void{for(const p of ps){const q=this.project(p.x,p.y,p.z),alpha=clampN(p.life/p.maxLife,0,1);if(p.kind==='ring')g.circle(q.x,q.y,p.size*5).stroke({color:p.color,width:2,alpha});else if(p.kind==='star')g.star(q.x,q.y,4,p.size*2,p.size).fill({color:p.color,alpha});else g.rect(q.x-p.size/2,q.y-p.size/2,p.size,p.size).fill({color:p.color,alpha});}}
}
