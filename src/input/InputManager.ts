/// <reference path="../core/Engine.ts" />
namespace ArcadeUI {
  export const actions=['up','down','left','right','aimUp','aimDown','aimLeft','aimRight','drive','slice','lob','dash','ability','special'] as const;
  export type Action=typeof actions[number];
  export type Bindings=Record<Action,string>;
  export type MenuAction='up'|'down'|'left'|'right'|'accept'|'back'|'start';
  const defaultKeys=():Bindings[]=>[
    {up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',aimUp:'KeyT',aimDown:'KeyG',aimLeft:'KeyF',aimRight:'KeyH',
      drive:'KeyJ',slice:'KeyK',lob:'KeyL',dash:'ShiftLeft',special:'Space',ability:'KeyE'},
    {up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',aimUp:'Numpad8',aimDown:'Numpad5',aimLeft:'Numpad4',aimRight:'Numpad6',
      drive:'Numpad1',slice:'Numpad2',lob:'Numpad3',dash:'Numpad0',special:'Numpad9',ability:'Numpad7'}
  ];
  const shotKeys=['drive','slice','lob'] as const;
  const padButton={drive:0,slice:1,lob:2,dash:4,ability:3,special:5};
  const axis=(v:number)=>Math.abs(v)<.18?0:v;
  const bounded=(v:number)=>Math.max(-1,Math.min(1,v));
  const samplePads=():Gamepad[]=>{
    try{return Array.from(navigator.getGamepads?.()??[]).filter((p):p is Gamepad=>!!p&&p.connected!==false).slice(0,2)}
    catch{return []}
  };

  export class InputManager {
    bindings=defaultKeys();
    toggleCharge=false;
    disconnected=false;
    padCount=0;
    capture?: (code:string)=>void;
    onBlur?:()=>void;
    private attached=false;
    private keys=new Set<string>();
    private pressed=new Set<string>();
    private previous=new Set<string>();
    private shots:MPM.ShotType[]=['drive','drive'];
    private charging=[false,false];
    private padIds:string[]=[];
    private menuPrevious=new Set<MenuAction>();
    private padBlocked=false;
    private repeatAt=0;
    private lastDirection?:MenuAction;

    remap(player:0|1,action:Action,code:string):boolean{
      if(!actions.includes(action)||!/^(Key[A-Z]|Digit\d|Numpad\d|Arrow(Up|Down|Left|Right)|Shift(Left|Right)|Space|Comma|Period|Slash|Semicolon|Quote|Minus|Equal|Bracket(Left|Right))$/.test(code))return false;
      const old=this.bindings[player][action];
      for(const map of this.bindings)for(const k of actions)if(map[k]===code)map[k]=old;
      this.bindings[player][action]=code;
      return true;
    }
    resetBindings():void{this.bindings=defaultKeys()}
    private keyDown=(e:KeyboardEvent)=>{
      if(e.altKey||e.metaKey||e.ctrlKey)return;
      if(this.capture){
        e.preventDefault();if(!e.repeat)this.capture(e.code);return;
      }
      if(['Escape','Space','Enter','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();
      if(!e.repeat&&!this.keys.has(e.code)){this.keys.add(e.code);this.pressed.add(e.code)}
    };
    private keyUp=(e:KeyboardEvent)=>{this.keys.delete(e.code)};
    private blur=()=>{this.transition();this.onBlur?.()};
    attach():void{
      if(this.attached)return;
      this.attached=true;
      window.addEventListener('keydown',this.keyDown);
      window.addEventListener('keyup',this.keyUp);
      window.addEventListener('blur',this.blur);
    }
    detach():void{
      if(!this.attached)return;
      this.attached=false;
      window.removeEventListener('keydown',this.keyDown);
      window.removeEventListener('keyup',this.keyUp);
      window.removeEventListener('blur',this.blur);
      this.transition();
    }
    transition():void{
      // Never let the button that entered a screen select a reward or serve.
      this.keys.clear();this.pressed.clear();this.previous.clear();
      this.charging=[false,false];this.capture=undefined;
      this.padBlocked=samplePads().some(p=>p.buttons.some(b=>b?.pressed));
      this.menuPrevious.clear();
    }
    private pads():Gamepad[]{
      const pads=samplePads();
      const ids=pads.map((p,i)=>(p.index??i)+'/'+p.id);
      this.disconnected=this.padIds.some(id=>!ids.includes(id));
      this.padIds=ids;this.padCount=ids.length;
      if(this.padBlocked&&!pads.some(p=>p.buttons.some(b=>b?.pressed)))this.padBlocked=false;
      return pads;
    }
    menu():MenuAction|undefined{
      const next=new Set<MenuAction>(),pads=this.pads();
      if(!this.padBlocked)for(const p of pads){
        const down=(i:number)=>p.buttons[i]?.pressed;
        if(down(1))next.add('back');
        if(down(9))next.add('start');
        if(down(0))next.add('accept');
        if(down(12)||p.axes[1]<-.55)next.add('up');
        if(down(13)||p.axes[1]>.55)next.add('down');
        if(down(14)||p.axes[0]<-.55)next.add('left');
        if(down(15)||p.axes[0]>.55)next.add('right');
      }
      let action:MenuAction|undefined;
      for(const value of next)if(!this.menuPrevious.has(value)){action=value;break}
      const direction=Array.from(next).find(k=>k==='left'||k==='right'||k==='up'||k==='down');
      if(direction){
        const now=Date.now();
        if(direction!==this.lastDirection)this.repeatAt=now+390;
        else if(!action&&now>=this.repeatAt){action=direction;this.repeatAt=now+150}
      }
      this.lastDirection=direction;
      this.menuPrevious=next;
      const keys:Record<string,MenuAction>={ArrowUp:'up',ArrowDown:'down',ArrowLeft:'left',ArrowRight:'right',Escape:'back',Enter:'accept',Space:'accept'};
      for(const code of this.pressed)if(keys[code])action=keys[code];
      this.pressed.clear();
      return action;
    }
    hudPage=0;
    private hudDirection=0;
    heldButtons:number[]=[];
    stickActive=false;
    read(local=false):MPM.InputFrame{
      const oldCount=this.padCount,pads=this.pads();
      // Losing a pad or changing local slots mid-point must not create a release.
      if(this.disconnected||local&&oldCount===1&&pads.length===2){
        this.transition();
        return {moveX:0,moveY:0,aimX:0,aimY:0,pausePressed:true,shotReleased:false};
      }
      const held=this.heldButtons;
      held.length=0;
      this.stickActive=false;
      if(!this.padBlocked)for(const pad of pads){
        pad.buttons.forEach((b,i)=>{if(b?.pressed)held.push(i)});
        this.stickActive ||= Math.hypot(pad.axes[0]||0,pad.axes[1]||0)>.18;
      }
      const dir=held.includes(14)?-1:held.includes(15)?1:0;
      if(dir&&dir!==this.hudDirection)this.hudPage=(this.hudPage+dir+3)%3;
      this.hudDirection=dir;
      const next=new Set<string>();
      const player=(i:number,pad?:Gamepad):MPM.InputFrame=>{
        const map=this.bindings[i],key=(k:Action)=>Number(this.keys.has(map[k]));
        const stick=(n:number)=>axis(pad?.axes[n]??0);
        const button=(n:number)=>!this.padBlocked&&!!pad?.buttons[n]?.pressed;
        const edge=(a:keyof typeof padButton)=>{
          const tag=i+a,down=key(a)||button(padButton[a]);
          if(down)next.add(tag);
          return !this.previous.has(tag)&&(!!down||this.pressed.has(map[a]));
        };
        const start=button(9);
        if(start)next.add(i+'pause');
        let held=false,trigger:MPM.ShotType|undefined;
        for(const shot of shotKeys){
          if(edge(shot))trigger=shot;
          if(key(shot)||button(padButton[shot]))held=true;
        }
        const was=this.charging[i];
        const pressed=!was&&!!trigger;
        if(pressed&&trigger)this.shots[i]=trigger;
        if(this.toggleCharge)held=trigger?!was:was;
        this.charging[i]=held;
        return {
          moveX:bounded(stick(0)+key('right')-key('left')),moveY:bounded(stick(1)+key('down')-key('up')),
          aimX:bounded(stick(0)+key('aimRight')-key('aimLeft')),aimY:bounded(stick(1)+key('aimDown')-key('aimUp')),
          shot:this.shots[i],shotPressed:pressed,shotHeld:held,shotReleased:(was||pressed)&&!held,
          dash:!!key('dash')||button(4),dashPressed:edge('dash'),abilityPressed:edge('ability'),specialPressed:edge('special'),
          pausePressed:this.pressed.has('Escape')||start&&!this.previous.has(i+'pause')
        };
      };
      const mixed=local&&pads.length===1;
      const first=player(0,mixed?undefined:pads[0]);
      const second=local?player(1,pads[mixed?0:1]):undefined;
      this.previous=next;this.pressed.clear();
      return {...first,pausePressed:!!(first.pausePressed||second?.pausePressed),second};
    }
  }
}
