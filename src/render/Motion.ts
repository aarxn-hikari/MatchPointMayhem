/// <reference path="../core/Engine.ts" />
// Shared presentation math. Both renderers supply time, neither changes match state.
namespace Motion {
  export const cell = 96;
  export const clips = {
    idle: 0, walk: 4, run: 8, serve: 12, drive: 16, slice: 20, lob: 24, ultimate: 28
  } as const;
  export type Clip = keyof typeof clips;
  export const contact = {serve: 2, drive: 2, slice: 2, lob: 2, ultimate: 2};
  // Footwork cadence, idle cycle in seconds, signature duration and launch height.
  export const profiles: Record<string, readonly [number,number,number,number]> = {
    rex: [12,1.35,.52,19], coco: [16,.94,.38,6], titan: [9,1.8,.65,12],
    mimi: [13,1.1,.58,17], professor: [10,1.65,.63,2], lucky: [14,1,.54,18]
  };
  export function project(x:number,y:number,z=0){
    const d=Math.max(0,Math.min(1,y/24));
    return {x:640+x*(44+46*d),y:229+9.3*y+.26*y*y-z*(23+9*d),scale:.56+.51*d};
  }
  export function pose(s:MPM.EngineState,f:MPM.Fighter,c:MPM.CharacterDef,time:number,reduced=false){
    const far=f.side==='rival', speed=Math.hypot(f.vx,f.vy);
    const [cadence,period,duration,leap]=profiles[c.id];
    const elapsed=f.animTime-(f.motionAt??-10);
    let clip:Clip='idle', lift=0, step=0;
    const action=f.motion;
    let faceCamera=far;
    if(s.phase==='pointPause'){
      faceCamera=true;
      if(s.pointWinner===f.side){
        // Celebrate with the raised racket, then ease back to ready.
        const jump=Math.max(0,Math.sin(s.pointTimer*11));
        clip='serve';step=jump>.42?2:1;lift=jump*leap*1.45;
      }else{step=2;lift=-3}
    }
    else if(f.frozen>0){step=2}
    else if(action==='ultimate' && elapsed<duration){
      clip='ultimate';
      step=Math.min(3,Math.floor(elapsed/duration*4));
      lift=Math.sin(Math.PI*elapsed/duration)*leap;
    }else if(action&&action!=='ultimate'&&elapsed<.27){
      const smash=action!=='serve'&&f.contactKind==='smash';
      clip=smash?'serve':action;
      if(action!=='serve'&&f.contactKind==='volley'){
        step=elapsed<.09?2:elapsed<.18?1:0;
        lift=3*Math.sin(elapsed/.27*Math.PI);
      }else{
        step=elapsed<.11?contact[action]:3;
        if(clip==='serve')lift=(smash?34:18)*(1-elapsed/.27);
      }
    }else if(s.phase==='serve' && s.score.server===f.side && s.serveTossed){
      clip='serve';step=s.serveCharge>.17?1:0;
    }else if(f.charge>0){
      clip=f.chargeShot;step=f.charge>.09?1:0;
    }else if(speed>.15){
      clip=speed>4.1?'run':'walk';
      step=Math.floor(time*cadence*(clip==='walk'?.55:1))%4;
      lift=step%2===1?(clip==='walk'?1:4):0;
    }else{
      const t=(time%period)/period;
      step=t<.35?0:t<.62?1:t<.7?2:3;
      lift=step===1?2:0;
    }
    const p=project(f.x,f.y);
    const sign=Math.abs(f.vx)>.15?Math.sign(f.vx):Math.abs(f.x)>.25?(f.x>0?-1:1):f.facing;
    if(reduced)lift=0;
    const size=Math.round(p.scale*(c.id==='titan'?202:186));
    const dash=!reduced&&(f.dashUntil??0)>f.animTime&&speed>.15;
    const dx=dash?19*f.vx/speed:0,dy=dash?10*f.vy/speed:0;
    // The atlas includes transparent padding below the soles.
    const footInset=clip==='run'?4:6;
    return {clip,dash,dx,dy,step,index:(faceCamera?0:32)+clips[clip]+step,flip:faceCamera?sign>0:sign<0,
      x:Math.round(p.x),y:Math.round(p.y+size*footInset/cell-lift*p.scale),ground:p.y,size};
  }

  type Extra={x:number;y:number;size:number;index:number;flip:boolean};
  // The fastest ambient strip is 10 Hz. Reuse its placement list between ticks.
  export class Stands {
    private tick=-1;
    private cheering=false;
    private list:Extra[]=[];
    read(time:number,cheer:boolean,reduced:boolean){
      const tick=reduced?-2:Math.floor(time*30);
      if(tick!==this.tick||this.cheering!==cheer){
        this.tick=tick;this.cheering=cheer;
        this.list=crowd(time,cheer,reduced);
      }
      return this.list;
    }
  }
  export function crowd(time:number,cheer:boolean,reduced=false){
    if(reduced){time=0;cheer=false}
    const a:Extra[]=[];
    function emit(x:number,y:number,size:number,index:number,flip=false){a.push({x,y,size,index,flip})}
    for(let i=0;i<12;i++){
      const phase=Math.floor(time*(cheer?9:3)+i*.7);
      const x=i<6?45+i*66:1235-(i-6)*66;
      emit(x,Math.round(180-Math.min(i%6,4)*13),70,cheer?phase%4:[0,0,2,0,0,3][phase%6]);
    }
    for(const side of [0,1]){
      emit(side?1024:256,178,84,4+Math.floor(time*8+side)%4,!!side);
      emit(side?1138:226,321,70,8+(cheer?Math.floor(time*6)%4:Math.floor(time*.55+side)%2),!!side);
    }
    const beat=Math.floor(time*10);
    for(let i=0;i<6;i++){
      const t=(beat+i*13)%(cheer?13:37);
      if(!reduced&&t<4)emit(70+i*219,100+(i%3)*21,38,12+t);
    }
    return a;
  }
  export function portrait(url:string){
    return `<span style="display:block;width:auto;height:100%;aspect-ratio:1;background:url('${url}') 0 0 / 800% 800% no-repeat;image-rendering:pixelated"></span>`;
  }
  export function item(url:string,key:string){
    const i=Math.max(0,'racket power electric shoe rocket headband hype cap coin fans ball fire ice magnet gold gel soda wave curse crown bumper crate trampoline target'.split(' ').indexOf(key));
    return `<span style="display:inline-block;width:64px;height:64px;background:url('${url}') ${i%6*20}% ${Math.floor(i/6)*100/3}% / 600% 400% no-repeat;image-rendering:pixelated"></span>`;
  }

  type Pose=ReturnType<typeof pose>;
  type Point={x:number;y:number};
  const ink=0x110f2a, cream=0xfffbeb, gold=0xffce44, cyan=0x82f9ff, pink=0xff5996;
  /** The same primitive stream goes to Pixi Graphics and the offline canvas. */
  export interface Brush {
    oval(x:number,y:number,rx:number,ry:number,color:number,alpha?:number,stroke?:number):void;
    line(x:number,y:number,X:number,Y:number,width:number,color:number,alpha?:number):void;
    box(x:number,y:number,w:number,h:number,color:number,alpha?:number):void;
  }
  export function camera(s:MPM.EngineState,time:number,reduced:boolean){
    if(reduced)return {x:0,y:0,zoom:1};
    const actor=s[s.ball.lastHitter], age=actor.animTime-(actor.motionAt??-1);
    const pulse=actor.motion==='ultimate'&&age<.38?Math.sin(Math.PI*age/.38):0;
    const shake=Math.min(4,s.screenShake*.52);
    return {x:Math.sin(time*97)*shake,y:Math.sin(time*73)*shake*.7,zoom:1+.026*pulse+.004*shake};
  }
  export function groundFx(g:Brush,s:MPM.EngineState,time:number,reduced:boolean){
    // The umpire is baked into the arena. Signal which side won from the chair.
    if(s.phase==='pointPause'&&s.pointWinner){
      const frame=reduced?0:Math.sin(s.pointTimer*9)*4;
      const y=228+(s.pointWinner==='player'?12:-12)+frame;
      g.line(188,292,216,y,6,ink);
      g.line(188,292,216,y,2,cream);
      g.box(214,y-2,36,23,ink);
      g.box(216,y,32,19,s.pointWinner==='player'?cyan:pink);
      g.line(224,y+9,231,y+14,3,ink);
      g.line(231,y+14,241,y+4,3,ink);
    }
    for(const o of s.objects){
      if(!o.active)continue;
      const p=project(o.x,o.y), pulse=reduced?0:.5+.5*Math.sin(time*7+o.x);
      const color=o.kind==='lava'?0xff633c:o.kind==='trampoline'?cyan:gold;
      const radius=(44+46*o.y/24)*o.radius;
      g.oval(p.x,p.y,radius,radius*.35,ink,.38);
      g.oval(p.x,p.y,radius,radius*.35,color,.9,2);
      if(o.kind==='trampoline'||o.kind==='bumper'){
        g.oval(p.x,p.y-6-pulse*4,radius*.78,radius*.27,ink,.98);
        g.oval(p.x,p.y-6-pulse*4,radius*.78,radius*.27,color,1,4);
        for(let j=-1;j<=1;j++)g.box(p.x+j*8-2,p.y-9-pulse*4,4,4,cream);
      }else if(o.kind==='crate'){
        g.box(p.x-15,p.y-30,30,32,ink);
        g.box(p.x-12,p.y-27,24,26,0xac6041);
        g.line(p.x-11,p.y-26,p.x+11,p.y-2,4,gold);
        g.line(p.x-11,p.y-2,p.x+11,p.y-26,4,gold);
        g.box(p.x-12,p.y-27,24,4,cream,.7+.3*pulse);
      }else{
        g.oval(p.x,p.y,radius*.83,radius*.27,0xda302b,.85);
        for(let j=-2;j<=2;j++)g.box(p.x+j*9,p.y-10-pulse*(4+j*2),4,6,gold);
      }
    }
    if(s.phase!=='rally'&&s.phase!=='training')return;
    const mark=MPM.predictLanding(s);
    if(mark){
      const p=project(mark.x,mark.y),r=19+(reduced?0:2*Math.sin(time*8));
      const color=s.ball.lastHitter==='rival'?cream:gold;
      g.oval(p.x,p.y,r,r*.45,ink,.92,6);
      g.oval(p.x,p.y,r,r*.45,color,1,3);
      g.line(p.x-7,p.y,p.x+7,p.y,3,color);
      g.line(p.x,p.y-5,p.x,p.y+5,3,color);
    }
  }
  export function fighterFx(g:Brush,s:MPM.EngineState,f:MPM.Fighter,c:MPM.CharacterDef,v:Pose,time:number,reduced:boolean){
    const far=f.side==='rival',color=far?pink:cyan;
    const x=v.x,y=v.ground,r=v.size*.32;
    g.oval(x+6,y,r,r*.19,ink,.43);
    if(!far||s.mode==='local')g.oval(x,y,r*1.12,r*.29,color,1,3);
    if(f.hype>=100||f.frozen>0||f.abilityTime||f.autoTime){
      const aura=f.frozen>0?cyan:f.hype>=100||f.autoTime?gold:c.color;
      const rad=r*(reduced?1.2:1.25+.09*Math.sin(time*12));
      g.oval(x,y,rad,rad*.24,aura,.9,3);
      if(!reduced)for(let i=0;i<6;i++){
        const t=(time*1.4+i/6)%1;
        g.box(x+Math.cos(i*5)*r,y-t*v.size*.65,4,7,aura,1-t);
      }
    }
    const serving=s.phase==='serve'&&s.score.server===f.side&&s.serveTossed;
    if(serving||f.charge>0){
      const q=Math.min(1,serving?s.serveCharge:f.charge/.85);
      const Y=y+Math.max(15,r*.32);
      g.box(x-53,Y-2,106,13,ink);
      g.box(x-50,Y+1,100,7,0x453860);
      g.box(x-50,Y+1,100*q,7,color);
      if(serving)g.box(x-11,Y+1,32,7,gold);
      g.box(x-52+q*100,Y-4,4,17,cream);
      const dx=f.aimX??0,dy=f.aimY??0;
      if(Math.hypot(dx,dy)>.15){
        const ax=x+31*dx,ay=Y+22+10*dy;
        g.line(x,Y+22,ax,ay,3,ink);
        g.oval(ax,ay,5,5,cream);
        g.oval(ax,ay,5,5,ink,1,2);
      }
    }
    if(s.phase==='pointPause'&&s.pointWinner===f.side){
      for(let i=-1;i<=1;i++){
        const X=x+i*11,Y=v.y-v.size-5+Math.abs(i)*6;
        g.line(X,Y-6,X,Y+6,4,gold);
        g.line(X-5,Y,X+5,Y,4,cream);
      }
    }
  }
  export function ballFx(g:Brush,s:MPM.EngineState,b:MPM.BallState,time:number,reduced:boolean){
    const actor=s[b.lastHitter],age=actor.animTime-(actor.motionAt??-5);
    const ground=project(b.x,b.y),p=project(b.x,b.y,b.z);
    const radius=Math.round(9+ground.scale*3);
    const color=b.fire?0xff7336:actor.motion==='slice'?cyan:actor.motion==='lob'?pink:gold;
    const serving=s.phase==='serve';
    if(serving){
      const start=project(actor.x,actor.y);
      const sign=Math.abs(actor.x)>.25?(actor.x>0?-1:1):actor.facing;
      p.x=start.x+sign*start.scale*43;
      p.y=start.y-start.scale*(s.serveTossed?72+Math.max(0,b.z-.8)*38:62);
    }else if(actor.motion==='serve'&&age<.12){
      // Ease from the tossed ball above the racket back onto its projected path.
      const mix=Math.max(0,1-age/.12)**2;
      const start=project(actor.x,actor.y);
      const sign=Math.abs(actor.x)>.25?(actor.x>0?-1:1):actor.facing;
      p.x+=(start.x+sign*start.scale*43-p.x)*mix;
      p.y+=(start.y-start.scale*171-p.y)*mix;
    }
    g.oval(p.x,ground.y,12,5,ink,.68);
    g.oval(p.x,ground.y,12,5,cream,.85,1);
    if(!serving&&(actor.motion!=='serve'||age>=.12)){
      const count=b.trail.length;
      let prior:Point|undefined;
      for(let i=Math.max(0,count-(reduced?4:12));i<count;i++){
        const t=b.trail[i],q=project(t.x,t.y,t.z),f=(i+1)/count;
        if(prior){
          g.line(prior.x,prior.y,q.x,q.y,14*f,color,.76*f);
          g.line(prior.x,prior.y,q.x,q.y,5*f,cream,.88*f);
        }
        prior=q;
      }
    }
    if(!reduced&&s.phase==='rally'&&age>=0&&age<.22){
      const u=age/.22;
      const center=project(actor.x,actor.y,actor.contactKind==='smash'?3:1.1);
      const size=12+u*(actor.contactKind==='volley'?29:55);
      g.oval(center.x,center.y,size,size*.68,color,1-u,4);
      for(let i=0;i<8;i++){
        const x=Math.cos(i*Math.PI/4)*size,y=Math.sin(i*Math.PI/4)*size*.68;
        g.line(center.x+x,center.y+y,center.x+x*1.5,center.y+y*1.5,3,cream,1-u);
      }
    }
    if(b.z>2)g.oval(p.x,p.y,radius+4+(reduced?0:Math.sin(time*14)),radius+4,color,.92,2);
    g.oval(p.x,p.y,radius,radius,ink);
    g.oval(p.x,p.y,radius-3,radius-3,b.fire?0xff9321:0xc8ff33);
    g.oval(p.x-3,p.y-3,4,3,cream);
    g.line(p.x,p.y+6,p.x+6,p.y-1,2,cream);
  }
}

