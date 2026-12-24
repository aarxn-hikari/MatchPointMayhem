/// <reference path="../core/Engine.ts" />
// Shared presentation math. Both renderers supply time, neither changes match state.
namespace Motion {
  export const cell = 160;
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
    // Do not flip the shoulder mid-stroke when crossing the centre line.
    const moving=clip==='walk'||clip==='run';
    const retreat=moving&&(far?f.vy<-.35:f.vy>.35)&&Math.abs(f.vy)>Math.abs(f.vx);
    if(retreat)faceCamera=!far;
    const sign=moving||clip==='idle'?f.facing:(f.strokeSide??f.facing);
    if(reduced)lift=0;
    const size=Math.round(p.scale*(c.id==='titan'?202:186));
    const dash=!reduced&&(f.dashUntil??0)>f.animTime&&speed>.15;
    const dx=dash?19*f.vx/speed:0,dy=dash?10*f.vy/speed:0;
    // The atlas includes transparent padding below the soles.
    const footInset=clip==='run'?7:10;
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
    for(let i=0;i<4;i++){
      const phase=Math.floor(time*(cheer?9:3)+i*.7);
      const x=[373,430,850,907][i];
      // Rest the front row just above the stone balcony rail.
      emit(x,175,68,cheer?phase%4:[0,0,0,2,0,0,0,0][phase%8],i>1);
    }
    for(const side of [0,1]){
      emit(side?1104:176,163,82,4+Math.floor(time*5+side)%4,!!side);
      // Line officials stay planted, stand to call the point, then crouch.
      const call=cheer?[1,2,2,1][Math.floor(time*3)%4]:side?3:0;
      emit(side?1025:255,304,86,8+call,!!side);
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
  // The item sheet is six columns by four rows. Draw above the transparent net.
  export function props(s:MPM.EngineState,time:number,reduced:boolean){
    return s.objects.filter(o=>o.active&&o.kind!=='lava').map(o=>{
      const p=project(o.x,o.y);
      const index=o.kind==='bumper'?20:o.kind==='crate'?21:22;
      const bob=reduced||index===22?0:Math.sin(time*4+o.x)*2;
      const size=Math.round(p.scale*(index===22?106:78));
      return {index,x:Math.round(p.x),y:Math.round(p.y+size*(index===22?.27:.1)+bob),size};
    }).sort((a,b)=>a.y-b.y);
  }
  export function groundFx(g:Brush,s:MPM.EngineState,time:number,reduced:boolean){
    // Small courtside signal beside the high chair. Never covers the chair or court.
    if(s.phase==='pointPause'&&s.pointWinner){
      const y=320+(reduced?0:Math.round(9*Math.max(0,1-s.pointTimer*4)));
      const color=s.pointWinner==='player'?cyan:pink;
      g.box(212,y,48,31,ink);g.box(215,y+3,42,25,color);
      const dy=s.pointWinner==='player'?1:-1;
      for(let i=0;i<4;i++)g.box(224+i*3,y+14+dy*(i*3-4),24-i*6,3,ink);
    }
    for(const o of s.objects){
      if(!o.active)continue;
      const p=project(o.x,o.y), pulse=reduced?0:.5+.5*Math.sin(time*7+o.x);
      const color=o.kind==='lava'?0xff633c:o.kind==='trampoline'?cyan:gold;
      const radius=(44+46*o.y/24)*o.radius;
      g.oval(p.x,p.y,radius,radius*.35,ink,.38);
      g.oval(p.x,p.y,radius,radius*.35,color,.9,2);
      g.oval(p.x,p.y,radius+3+pulse*3,radius*.35+2,color,.45,2);
      if(o.kind==='lava'){
        g.oval(p.x,p.y,radius*.93,radius*.31,0x4c1944);
        g.oval(p.x,p.y,radius*.8,radius*.25,0xf54624);
        for(let k=-2;k<=2;k++){
          const x=p.x+k*radius*.24,y=p.y+3*(k%2);
          const h=Math.round((k===0?31:18)+6*(reduced?0:Math.sin(time*6+k*3)));
          g.box(x-6,y-h,12,h+3,0xff5228);g.box(x-3,y-h-6,6,7,0xff8726);
          g.box(x-4,y-h*.62,8,h*.62+2,0xffbb32);g.box(x-2,y-h*.3,4,h*.3,0xfff6a4);
        }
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
      const sign=actor.strokeSide??actor.facing;
      // Cross from the open palm to the racket as the toss reaches its apex.
      const toss=s.serveTossed?Math.min(1,s.serveCharge/.52):0;
      p.x=start.x+sign*start.scale*(-48+91*toss*toss*(3-2*toss));
      p.y=start.y-start.scale*(s.serveTossed?96+Math.max(0,b.z-.8)*36:62);
    }else if(actor.motion==='serve'&&age<.12){
      // Ease from the tossed ball above the racket back onto its projected path.
      const mix=Math.max(0,1-age/.12)**2;
      const start=project(actor.x,actor.y);
      const sign=actor.strokeSide??actor.facing;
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

