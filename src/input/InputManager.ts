/// <reference path="../core/Engine.ts" />

export class InputManager {
  private keys = new Set<string>();
  private previousKeys = new Set<string>();
  private previousPadButtons: boolean[][] = [];
  private lastShot: MPM.ShotType = 'drive';
  private lastShot2: MPM.ShotType = 'drive';
  private attached = false;

  attach(): void {
    if (this.attached) return;
    this.attached = true;
    window.addEventListener('keydown', e => {
      if (['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code)) e.preventDefault();
      this.keys.add(e.code);
    }, { passive: false });
    window.addEventListener('keyup', e => this.keys.delete(e.code));
    window.addEventListener('blur', () => this.keys.clear());
  }

  read(local = false): MPM.InputFrame {
    const pads = navigator.getGamepads ? Array.from(navigator.getGamepads()) : [];
    const p0 = this.readPlayer(0, pads[0] || null, {
      up:'KeyW',down:'KeyS',left:'KeyA',right:'KeyD',aimUp:'KeyT',aimDown:'KeyG',aimLeft:'KeyF',aimRight:'KeyH',
      drive:'KeyJ',slice:'KeyK',lob:'KeyL',dash:'ShiftLeft',special:'Space',ability:'KeyE',pause:'Escape'
    }, this.previousPadButtons[0] || []);
    const p1 = local ? this.readPlayer(1, pads[1] || null, {
      up:'ArrowUp',down:'ArrowDown',left:'ArrowLeft',right:'ArrowRight',aimUp:'Numpad8',aimDown:'Numpad5',aimLeft:'Numpad4',aimRight:'Numpad6',
      drive:'Numpad1',slice:'Numpad2',lob:'Numpad3',dash:'Numpad0',special:'Numpad9',ability:'Numpad7',pause:''
    }, this.previousPadButtons[1] || []) : undefined;
    this.previousKeys = new Set(this.keys);
    return { ...p0, second: p1 };
  }

  private readPlayer(index:number, pad:Gamepad|null, map:Record<string,string>, previous:boolean[]): MPM.InputFrame {
    const key=(code:string)=>!!code&&this.keys.has(code);
    const keyPressed=(code:string)=>key(code)&&!this.previousKeys.has(code);
    const axis=(i:number)=>pad?.axes[i] ?? 0;
    const button=(i:number)=>!!pad?.buttons[i]?.pressed;
    const padConnected=!!pad;
    const moveX=dead(axis(0)) + (key(map.right)?1:0) - (key(map.left)?1:0);
    const moveY=dead(axis(1)) + (key(map.down)?1:0) - (key(map.up)?1:0);
    const aimX=dead(axis(2)) + (key(map.aimRight)?1:0) - (key(map.aimLeft)?1:0);
    const aimY=dead(axis(3)) + (key(map.aimDown)?1:0) - (key(map.aimUp)?1:0);
    const drive=key(map.drive)||button(0), slice=key(map.slice)||button(1), lob=key(map.lob)||button(2);
    const active:MPM.ShotType|undefined=drive?'drive':slice?'slice':lob?'lob':undefined;
    const pDrive=keyPressed(map.drive)||(button(0)&&!previous[0]);
    const pSlice=keyPressed(map.slice)||(button(1)&&!previous[1]);
    const pLob=keyPressed(map.lob)||(button(2)&&!previous[2]);
    let last = index===0?this.lastShot:this.lastShot2;
    if(pDrive)last='drive';else if(pSlice)last='slice';else if(pLob)last='lob';
    const wasHeld=previous[0]||previous[1]||previous[2]||this.previousKeys.has(map.drive)||this.previousKeys.has(map.slice)||this.previousKeys.has(map.lob);
    const shotPressed=!!(pDrive||pSlice||pLob);
    const shotHeld=drive||slice||lob;
    const shotReleased=wasHeld&&!shotHeld;
    if(index===0)this.lastShot=last;else this.lastShot2=last;
    const buttons=pad?[...pad.buttons].map(b=>b.pressed):[];this.previousPadButtons[index]=buttons;
    return {
      moveX:clampAxis(moveX),moveY:clampAxis(moveY),aimX:clampAxis(aimX),aimY:clampAxis(aimY),
      shot:last,shotPressed,shotHeld,shotReleased,
      dash:padConnected?button(4):key(map.dash),dashPressed:(keyPressed(map.dash)||(button(4)&&!previous[4])),
      specialPressed:keyPressed(map.special)||(button(5)&&!previous[5]),abilityPressed:keyPressed(map.ability)||(button(3)&&!previous[3]),
      pausePressed:keyPressed(map.pause)||(button(9)&&!previous[9])
    };
  }
}
function dead(v:number):number{return Math.abs(v)<.18?0:v;}
function clampAxis(v:number):number{return Math.max(-1,Math.min(1,v));}
