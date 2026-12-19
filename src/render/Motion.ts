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
  export function pose(s:MPM.EngineState,f:MPM.Fighter,c:MPM.CharacterDef,time:number){
    const far=f.side==='rival', speed=Math.hypot(f.vx,f.vy);
    const [cadence,period,duration,leap]=profiles[c.id];
    const elapsed=f.animTime-(f.motionAt??-10);
    let clip:Clip='idle', lift=0, step=0;
    const action=f.motion;
    if(f.frozen>0){step=2}
    else if(action==='ultimate' && elapsed<duration){
      clip='ultimate';
      step=Math.min(3,Math.floor(elapsed/duration*4));
      lift=Math.sin(Math.PI*elapsed/duration)*leap;
    }else if(action&&action!=='ultimate'&&elapsed<.27){
      clip=action;
      step=elapsed<.11?contact[action]:3;
      if(action==='serve')lift=18*(1-elapsed/.27);
    }else if(s.phase==='serve' && s.score.server===f.side && s.serveTossed){
      clip='serve';step=s.serveCharge>.17?1:0;
    }else if(f.charge>0){
      clip=f.chargeShot;step=f.charge>.09?1:0;
    }else if(speed>.15 && s.phase!=='pointPause'){
      clip=speed>4.1?'run':'walk';
      step=Math.floor(time*cadence*(clip==='walk'?.55:1))%4;
      lift=step%2===1?(clip==='walk'?1:4):0;
    }else{
      const t=(time%period)/period;
      step=t<.35?0:t<.62?1:t<.7?2:3;
      lift=step===1?2:0;
    }
    const p=project(f.x,f.y);
    const sign=Math.abs(f.vx)>.2?Math.sign(f.vx):(f.x>0?-1:1);
    const size=Math.round(p.scale*(c.id==='titan'?202:186));
    const dash=(f.dashUntil??0)>f.animTime?sign:0;
    return {clip,dash,step,index:(far?0:32)+clips[clip]+step,flip:far?sign>0:sign<0,
      x:Math.round(p.x),y:Math.round(p.y-lift*p.scale),ground:p.y,size};
  }

  export function crowd(time:number,cheer:boolean){
    const a:{x:number;y:number;size:number;index:number;flip:boolean}[]=[];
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
      if(t<4)emit(70+i*219,100+(i%3)*21,38,12+t);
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
}
