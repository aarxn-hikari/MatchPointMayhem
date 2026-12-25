/* Match Point Mayhem — deterministic gameplay core. No renderer or DOM dependencies. */
namespace MPM {
  export type Side = 'player' | 'rival';
  export type ShotType = 'drive' | 'slice' | 'lob';
  export type GamePhase = 'route' | 'serve' | 'rally' | 'pointPause' | 'draft' | 'matchWon' | 'matchLost' | 'runOver' | 'training';
  export type RunMode = 'tour' | 'exhibition' | 'training' | 'local';
  export type Rarity = 'Common' | 'Rare' | 'Epic' | 'Legendary' | 'Cursed';
  export type ItemSlot = 'racket' | 'shoes' | 'charm' | 'ball' | 'consumable';

  export interface InputFrame {
    moveX: number; moveY: number; aimX: number; aimY: number;
    shot?: ShotType; shotPressed?: boolean; shotHeld?: boolean; shotReleased?: boolean;
    dash?: boolean; dashPressed?: boolean; specialPressed?: boolean; abilityPressed?: boolean; pausePressed?: boolean;
    second?: { moveX: number; moveY: number; aimX: number; aimY: number; shot?: ShotType; shotPressed?: boolean; shotHeld?: boolean; shotReleased?: boolean; dashPressed?: boolean; specialPressed?: boolean; abilityPressed?: boolean };
  }
  export interface CharacterDef { id: string; name: string; title: string; description: string; color: number; hair: number; sprite: string; speed: number; power: number; reach: number; passive: string; hypeName: string; abilityName: string; abilityDescription: string; unlock: string; }
  export interface ItemDef { id: string; name: string; slot: ItemSlot; rarity: Rarity; tags: string[]; description: string; icon: string; effect: string; value: number; cost: number; }
  export interface BuildStats { power: number; speed: number; control: number; perfectWindow: number; staminaRegen: number; hypeGain: number; coins: number; reach: number; spin: number; }
  export interface CourtDef { id: string; name: string; surface: string; base: number; line: number; accent: number; atmosphere: number; }
  export interface Fighter { strokeSide?:number; aimX?:number;aimY?:number;contactKind?:'volley'|'smash'|'ground';abilityTime?:number;autoTime?:number;bonusShots?:number;fatigue?:number; dashUntil?:number; motion?: ShotType|'serve'|'ultimate'; motionAt?: number; side: Side; x: number; y: number; vx: number; vy: number; stamina: number; hype: number; charge: number; chargeShot: ShotType; swing: number; dashCooldown: number; abilityCooldown: number; frozen: number; recovery: number; streak: number; facing: number; animTime: number; perfects: number; returns: number; }
  export interface BallTrail { x: number; y: number; z: number; life: number; }
  export interface BallState { shot?:ShotType|'serve'|'ultimate';disguised?:boolean; x: number; y: number; z: number; vx: number; vy: number; vz: number; spin: number; lastHitter: Side; bounces: number; lastBounceSide: Side | null; trail: BallTrail[]; fire: boolean; ghost: number; }
  export interface PointScore { player: number; rival: number; }
  export interface MatchScore { points: PointScore; games: PointScore; sets: PointScore; tiebreak: boolean; tb: PointScore; server: Side; tieServer: Side; serviceSide: number; gamesToWin: number; fullSet: boolean; }
  export interface Particle { x: number; y: number; z: number; vx: number; vy: number; vz: number; life: number; maxLife: number; color: number; size: number; kind: 'spark'|'star'|'ring'|'dust'|'pop'; }
  export interface CourtObject { kind: 'bumper'|'crate'|'trampoline'|'lava'; x: number; y: number; radius: number; timer: number; active: boolean; }
  export interface Challenges {slices:number;net:number;pickups:number}
  export interface RunState { challenges:Challenges; seed: number; mode: RunMode; lives: number; coins: number; trophies: number; circuit: number; node: number; heat: number; wins: number; losses: number; items: ItemDef[]; curses: ItemDef[]; unlocked: string[]; currentOpponent: string; pendingRematch: boolean; retryCount: number; route: string[]; }
  export interface EngineState { phase: GamePhase; court: CourtDef; modifier: string; player: Fighter; rival: Fighter; ball: BallState; score: MatchScore; run: RunState; playerCharacter: CharacterDef; rivalName: string; rivalArchetype: string; rivalCharacter: CharacterDef; mode: RunMode; particles: Particle[]; objects: CourtObject[]; message: string; messageTimer: number; rallyHits: number; pointTimer: number; serveTimer: number; serveTossed: boolean; serveCharge: number; hitStop: number; screenShake: number; flash: number; combo: number; bestCombo: number; lastQuality: string; lastShot: string; draft: ItemDef[]; toast: string; toastTimer: number; nodeType: string; matchType: 'regular'|'elite'|'boss'|'exhibition'|'training'; matchIndex: number; setIndex: number; pointWinner: Side | null; matchResult: Side | null; gameRollId: number; doubleBall: boolean; secondBall: BallState | null; }

  export const CHARACTERS: CharacterDef[] = [
    { id:'rex', name:'REX', title:'THE ROOKIE', description:'A reliable all-rounder who gets stronger when the crowd gets loud.', color:0x20bfc0, hair:0x151d38, sprite:'rex', speed:1, power:1, reach:1, passive:'SECOND WIND', hypeName:'CANNONBALL', abilityName:'QUICK RESET', abilityDescription:'Instantly recover 35 stamina.', unlock:'Available from the start.' },
    { id:'coco', name:'COCO', title:'THE SPEEDSTER', description:'A blur around the court. Wins points by arriving first.', color:0xff5ca8, hair:0xec3c91, sprite:'coco', speed:1.2, power:0.86, reach:0.94, passive:'DASH CHARGE +30%', hypeName:'BLUR STRIKE', abilityName:'AFTERIMAGE', abilityDescription:'A short burst with a brief dodge window.', unlock:'Available from the start.' },
    { id:'titan', name:'TITAN', title:'THE HEAVY HITTER', description:'Slow feet, enormous power. His clean hits move the rival.', color:0xd77a38, hair:0x202235, sprite:'titan', speed:0.83, power:1.25, reach:1.04, passive:'POWER SHOTS PUSH', hypeName:'EARTHQUAKE SMASH', abilityName:'IRON STANCE', abilityDescription:'Brace for impact and resist the next stun.', unlock:'Available from the start.' },
    { id:'mimi', name:'MIMI', title:'THE TRICKSTER', description:'Deceptive slices, wicked spin and impossible angles.', color:0x9973e9, hair:0x5636a1, sprite:'mimi', speed:1.04, power:0.91, reach:1, passive:'TRICK SPIN', hypeName:'VORTEX CURVE', abilityName:'FAKE OUT', abilityDescription:'Briefly disguise the next shot direction.', unlock:'Unlock: land 20 Perfect slices.' },
    { id:'professor', name:'PROFESSOR NET', title:'THE WALL', description:'Owns the net. Fast hands and an intimidating reach.', color:0x64c9d6, hair:0x27304b, sprite:'professor', speed:0.95, power:0.98, reach:1.28, passive:'VOLLEYS GIVE DOUBLE HYPE', hypeName:'BRICK WALL', abilityName:'CLOSE THE NET', abilityDescription:'A short reach boost and faster recovery.', unlock:'Unlock: win 10 points at the net.' },
    { id:'lucky', name:'LUCKY', title:'THE WILDCARD', description:'The court bends in his favor. Pickups love him.', color:0xa8d84c, hair:0x352b68, sprite:'lucky', speed:1, power:0.95, reach:1, passive:'PICKUPS +50%', hypeName:'JACKPOT', abilityName:'DOUBLE OR NOTHING', abilityDescription:'Trade a little stamina for a burst of Hype.', unlock:'Unlock: collect 25 pickups.' }
  ];
  export const ITEMS: ItemDef[] = [
    {id:'wooden',name:'WOODEN CLASSIC',slot:'racket',rarity:'Common',tags:['Control'],description:'A forgiving sweet spot. Control +10%.',icon:'racket',effect:'control',value:.10,cost:6},
    {id:'power-racket',name:'POWER RACKET',slot:'racket',rarity:'Rare',tags:['Power'],description:'Shot power +18%. Perfect hits hit harder.',icon:'power',effect:'power',value:.18,cost:10},
    {id:'plasma',name:'PLASMA STRINGS',slot:'racket',rarity:'Epic',tags:['Electric','Power'],description:'Perfect hits add a shocking after-burst.',icon:'electric',effect:'shock',value:1,cost:16},
    {id:'sneakers',name:'FRESH SNEAKERS',slot:'shoes',rarity:'Common',tags:['Speed'],description:'Move speed +12%.',icon:'shoe',effect:'speed',value:.12,cost:6},
    {id:'rocket-heels',name:'ROCKET HEELS',slot:'shoes',rarity:'Epic',tags:['Speed','Fire'],description:'Dash farther and leave a hot trail.',icon:'rocket',effect:'dash',value:.28,cost:16},
    {id:'lucky-headband',name:'LUCKY HEADBAND',slot:'charm',rarity:'Common',tags:['Control'],description:'Perfect window +18%.',icon:'headband',effect:'perfect',value:.18,cost:6},
    {id:'sweatband',name:'SWEATBAND OF FURY',slot:'charm',rarity:'Common',tags:['Crowd'],description:'Hype gain +22%.',icon:'hype',effect:'hype',value:.22,cost:6},
    {id:'rally-cap',name:'RALLY CAP',slot:'charm',rarity:'Rare',tags:['Power','Crowd'],description:'Each return in a rally adds 3% power until the point ends.',icon:'cap',effect:'rally',value:.03,cost:10},
    {id:'lucky-penny',name:'LUCKY PENNY',slot:'charm',rarity:'Common',tags:['Coin'],description:'Coin rewards +20%.',icon:'coin',effect:'coins',value:.20,cost:6},
    {id:'fan-club',name:'FAN CLUB CARD',slot:'charm',rarity:'Epic',tags:['Crowd','Chaos'],description:'Crowd cheers grant random short buffs.',icon:'fans',effect:'crowd',value:1,cost:16},
    {id:'fuzzy-ball',name:'FUZZY CLASSIC',slot:'ball',rarity:'Common',tags:['Control'],description:'A reliable ball with balanced flight.',icon:'ball',effect:'control',value:.06,cost:5},
    {id:'fire-ball',name:'FIRE BALL',slot:'ball',rarity:'Rare',tags:['Fire','Power'],description:'Perfect hits leave burning court marks.',icon:'fire',effect:'fire',value:1,cost:12},
    {id:'ice-ball',name:'ICE BALL',slot:'ball',rarity:'Rare',tags:['Ice','Control'],description:'Perfect hits briefly slow the rival.',icon:'ice',effect:'freeze',value:1,cost:12},
    {id:'magnet-ball',name:'MAGNET BALL',slot:'ball',rarity:'Epic',tags:['Chaos','Spin'],description:'Shots curve more aggressively toward your aim.',icon:'magnet',effect:'spin',value:.24,cost:16},
    {id:'golden-ball',name:'GOLDEN BALL',slot:'ball',rarity:'Epic',tags:['Coin','Crowd'],description:'Earn coins every time you return the ball.',icon:'gold',effect:'coins',value:.25,cost:16},
    {id:'energy-gel',name:'ENERGY GEL',slot:'consumable',rarity:'Common',tags:['Speed'],description:'Restore 45 stamina. One use per match.',icon:'gel',effect:'heal',value:45,cost:4},
    {id:'slowmo',name:'SLOW-MO SODA',slot:'consumable',rarity:'Rare',tags:['Chaos'],description:'Slow the rival briefly. One use per match.',icon:'soda',effect:'slow',value:2,cost:8},
    {id:'crowd-wave',name:'CROWD WAVE',slot:'consumable',rarity:'Epic',tags:['Crowd'],description:'Instantly fill 35 Hype. One use per match.',icon:'wave',effect:'hypeBurst',value:35,cost:10},
    {id:'cursed-court',name:'SLIPPERY COURT',slot:'charm',rarity:'Cursed',tags:['Chaos'],description:'Reward +14 coins. Your footwork becomes slippery.',icon:'curse',effect:'curseSlip',value:1,cost:0},
    {id:'stage-fright',name:'STAGE FRIGHT',slot:'charm',rarity:'Cursed',tags:['Chaos'],description:'Reward +18 coins. Hype drains faster when you miss.',icon:'curse',effect:'curseHype',value:1,cost:0}
  ];
  export const COURTS: CourtDef[] = [
    {id:'hard',name:'BLUE NEON ARENA',surface:'HARD COURT',base:0x315fae,line:0xe3faff,accent:0x52dbe6,atmosphere:0x1b1b3d},
    {id:'clay',name:'SUNSET CLAY CLUB',surface:'CLAY',base:0xb85c43,line:0xffe6bb,accent:0xffb45f,atmosphere:0x242244},
    {id:'grass',name:'GREENHOUSE OPEN',surface:'GRASS',base:0x4c914e,line:0xf5ffd2,accent:0xc7f36b,atmosphere:0x19352f},
    {id:'volcano',name:'VOLCANIC SHOWCOURT',surface:'LAVA',base:0x45314d,line:0xffd58b,accent:0xff674e,atmosphere:0x241732}
  ];
  export const MODIFIERS = ['GOLDEN HOUR','WIND GUSTS','LOW GRAVITY','TRAMPOLINE TILES','NIGHT MATCH','PINBALL SIDELINES','MYSTERY CRATE'];
  export const OPPONENTS = [
    {name:'ACE RIVERA',type:'BASELINER',reaction:.20,speed:6.5,aggression:.48,accuracy:.72},
    {name:'VIOLET VOLLEY',type:'SERVE & VOLLEY',reaction:.15,speed:7.2,aggression:.72,accuracy:.67},
    {name:'MOONSHOT MAX',type:'MOONBALLER',reaction:.25,speed:5.7,aggression:.30,accuracy:.64},
    {name:'BRICKHOUSE',type:'POWER HITTER',reaction:.19,speed:5.6,aggression:.70,accuracy:.72},
    {name:'MIRAGE',type:'TRICKSTER',reaction:.12,speed:6.3,aggression:.55,accuracy:.75},
    {name:'THE WALL',type:'COUNTER-PUNCHER',reaction:.10,speed:7.1,aggression:.25,accuracy:.84}
  ];

  export class SeededRNG {
    private state: number;
    constructor(seed: number) { this.state = (seed >>> 0) || 0x9e3779b9; }
    next(): number { let t = this.state = (this.state + 0x6D2B79F5) >>> 0; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }
    int(max: number): number { return Math.floor(this.next() * max); }
    pick<T>(items: readonly T[]): T { return items[this.int(items.length)]; }
    fork(): SeededRNG { return new SeededRNG(Math.floor(this.next() * 0xffffffff)); }
  }
  const clamp = (n:number,min:number,max:number)=>Math.max(min,Math.min(max,n));
  const lerp = (a:number,b:number,t:number)=>a+(b-a)*t;
  const len = (x:number,y:number)=>Math.sqrt(x*x+y*y);
  const makeFighter = (side:Side,x:number,y:number):Fighter => ({side,x,y,vx:0,vy:0,stamina:100,hype:0,charge:0,chargeShot:'drive',swing:0,dashCooldown:0,abilityCooldown:0,frozen:0,recovery:0,streak:0,facing:side==='player'?-1:1,animTime:0,perfects:0,returns:0});
  const scoreEmpty = ():PointScore=>({player:0,rival:0});

  export function statsForBuild(items: ItemDef[], character: CharacterDef): BuildStats {
    const s:BuildStats={power:character.power,speed:character.speed,control:1,perfectWindow:1,staminaRegen:1,hypeGain:1,coins:1,reach:character.reach,spin:1};
    const tags:Record<string,number>={};
    for(const it of items){ for(const t of it.tags) tags[t]=(tags[t]||0)+1;
      switch(it.effect){case 'power':s.power+=it.value;break;case 'speed':s.speed+=it.value;break;case 'control':s.control+=it.value;break;case 'perfect':s.perfectWindow+=it.value;break;case 'hype':s.hypeGain+=it.value;break;case 'coins':s.coins+=it.value;break;case 'spin':s.spin+=it.value;break;case 'dash':s.speed+=it.value*.35;s.staminaRegen+=.05;break;}
    }
    applySets(s,tags);
    return s;
  }
  export function scoreLabel(points:number, rival:number, tiebreak:boolean):string {
    if(tiebreak)return `${points} — ${rival}`;
    if(points>=3&&rival>=3){if(points===rival)return 'DEUCE';return points>rival?'AD':'40';}
    return (['0','15','30','40'][Math.min(3,points)]||'40');
  }

  const other=(side:Side):Side=>side==='player'?'rival':'player';
  const neutral:InputFrame={moveX:0,moveY:0,aimX:0,aimY:0};
  const gravity=(s:EngineState)=>(s.modifier==='LOW GRAVITY'?10.44:18)*(s.ball.shot==='slice'?.88:s.ball.shot==='drive'?1.08:1);
  // The solver, preview and live integrator share the same drag and acceleration.
  const drag=.095;
  const travel=(t:number)=>-Math.expm1(-drag*t)/drag;
  const curve=(t:number,spin:number)=>spin*(t-travel(t))/drag;
  function atTime(b:BallState,t:number,g:number){
    return {x:b.x+b.vx*travel(t)+curve(t,b.spin),y:b.y+b.vy*travel(t),z:b.z+b.vz*t-g*t*t/2};
  }
  function landingTime(b:BallState,g:number){
    return Math.max(0,(b.vz+Math.sqrt(Math.max(0,b.vz*b.vz+2*g*b.z)))/g);
  }
  export function predictLanding(s:EngineState):{x:number;y:number}|null{
    const b=s.ball;
    if((s.phase!=='rally'&&s.phase!=='training')||b.bounces||b.disguised)return null;
    const g=gravity(s),p=atTime(b,landingTime(b,g),g);
    return {x:p.x,y:p.y};
  }
  function launch(s:EngineState,x:number,y:number,t:number,spin:number){
    const b=s.ball,g=gravity(s);
    for(let i=0;i<3;i++){
      b.vx=(x-b.x-curve(t,spin))/travel(t);b.vy=(y-b.y)/travel(t);
      b.vz=g*t/2-b.z/t;b.spin=spin;
      const cross=-Math.log1p(-drag*(12-b.y)/b.vy)/drag;
      if(!(cross>0&&cross<t))break;
      const z=atTime(b,cross,g).z;
      if(z>=1.23)break;
      t=Math.min(2.1,t*Math.sqrt(1+(1.3-z)/(.5*g*cross*(t-cross))));
    }
    b.bounces=0;b.lastBounceSide=null;b.trail.length=0;
  }

  export class GameEngine {
    readonly fixedStep = 1/60;
    state: EngineState;
    rng: SeededRNG;
    private accumulator = 0;
    private buffered:Partial<Record<Side,{shot:ShotType;charge:number;x:number;y:number;ticks:number}>>={};
    // Human inputs can precede a legal contact by six simulation steps.
    private swingInput(f:Fighter,q:InputFrame,dt:number){
      const s=this.state;
      if(q.shotPressed&&f.charge<=0){
        delete this.buffered[f.side];
        f.strokeSide=f.facing;f.chargeShot=q.shot||'drive';f.charge=.001;
      }
      if(q.shotHeld&&f.charge>0)f.charge=clamp(f.charge+dt,0,1.05);
      if(q.shotReleased&&f.charge>0){
        if(s.ball.lastHitter!==f.side&&f.frozen<=0&&f.recovery<=0)
          this.buffered[f.side]={shot:f.chargeShot,charge:f.charge,x:q.aimX,y:q.aimY,ticks:6};
        f.charge=0;
      }
      const request=this.buffered[f.side];if(!request)return;
      if(f.frozen>0||f.recovery>0||s.ball.lastHitter===f.side){delete this.buffered[f.side];return}
      this.attemptHit(f,request.shot,request.charge,request.x,request.y,request.ticks>0);
      if(s.ball.lastHitter===f.side||--request.ticks<0)delete this.buffered[f.side];
    }
    private rivalReaction = 0;
    private rivalServeWait = 0;
    private style=OPPONENTS[0];
    private readonly fx:SeededRNG;
    private pending?: InputFrame;
    private rallyPower = 0;


    constructor(seed = Date.now(), mode:RunMode='tour', characterId='rex') {
      this.rng = new SeededRNG(seed);this.fx=new SeededRNG(seed^0x77ca);
      const playerCharacter = CHARACTERS.find(c=>c.id===characterId) || CHARACTERS[0];
      const rivalCharacter = CHARACTERS[1];
      this.state = {
        phase:'serve',court:COURTS[0],modifier:'WIND GUSTS',player:makeFighter('player',0,20.2),rival:makeFighter('rival',0,3.8),
        ball:{x:0,y:20,z:0.7,vx:0,vy:0,vz:0,spin:0,lastHitter:'player',bounces:0,lastBounceSide:null,trail:[],fire:false,ghost:0},
        score:{points:scoreEmpty(),games:scoreEmpty(),sets:scoreEmpty(),tiebreak:false,tb:scoreEmpty(),server:'player',tieServer:'player',serviceSide:0,gamesToWin:4,fullSet:false},
        run:{challenges:{slices:0,net:0,pickups:0},seed,lives:3,coins:0,trophies:0,circuit:0,node:0,heat:0,wins:0,losses:0,items:[],curses:[],unlocked:['rex','coco','titan'],currentOpponent:'ACE RIVERA',pendingRematch:false,retryCount:0,route:[],mode,},
        playerCharacter,rivalName:'ACE RIVERA',rivalArchetype:'BASELINER',rivalCharacter,mode,particles:[],objects:[],message:'READY?',messageTimer:1.2,rallyHits:0,pointTimer:0,serveTimer:0.8,serveTossed:false,serveCharge:0,hitStop:0,screenShake:0,flash:0,combo:0,bestCombo:0,lastQuality:'',lastShot:'',draft:[],toast:'',toastTimer:0,nodeType:'MATCH',matchType:mode==='training'?'training':mode==='exhibition'?'exhibition':'regular',matchIndex:0,setIndex:0,pointWinner:null,matchResult:null,gameRollId:0,doubleBall:false,secondBall:null
      };
      this.startMatch(mode==='training'?'training':mode==='exhibition'?'exhibition':'regular');
    }

    get stats(): BuildStats { return statsForBuild(this.state.run.items,this.state.playerCharacter); }
    get stateView(): EngineState { return this.state; }
    setRivalCharacter(id:string):void{
      const c=CHARACTERS.find(ch=>ch.id===id);
      if(c&&this.state.mode==='local'){this.state.rivalCharacter=c;this.state.rivalName=c.name;}
    }
    private progress(key:keyof Challenges):void{
      const r=this.state.run;
      const [id,n]=({slices:['mimi',20],net:['professor',10],pickups:['lucky',25]} as const)[key];
      r.challenges[key]=Math.min(n,r.challenges[key]+1);
      if(r.challenges[key]>=n&&!r.unlocked.includes(id)){
        r.unlocked.push(id);this.toast(id.toUpperCase()+' UNLOCKED!');
      }
    }
    cancelCharge():void{
      this.buffered={};
      const s=this.state;
      this.pending=undefined;
      s.player.charge=s.rival.charge=s.serveCharge=0;s.serveTossed=false;
      if(s.phase==='serve'){s.ball.z=.65;s.toastTimer=0;}
    }
    restoreRoster(ids:readonly string[],progress?:Partial<Challenges>):void {
      for(const key of ['slices','net','pickups'] as const){
        const n=progress?.[key];
        if(typeof n==='number'&&Number.isSafeInteger(n)&&n>=0)this.state.run.challenges[key]=n;
      }
      this.state.run.unlocked=CHARACTERS.filter(c=>ids.includes(c.id)||['rex','coco','titan'].includes(c.id)).map(c=>c.id);
    }
    setCharacter(id:string): void { const c=CHARACTERS.find(x=>x.id===id); if(c && this.state.run.unlocked.includes(id)){this.state.playerCharacter=c;} }
    setMode(mode:RunMode):void {this.state.mode=mode;this.state.run.mode=mode;this.startMatch(mode==='training'?'training':mode==='exhibition'?'exhibition':'regular');}

    startMatch(type:'regular'|'elite'|'boss'|'exhibition'|'training'='regular', opponentIndex?:number):void {
      const s=this.state;
      s.run.spent=[];s.matchType=type;s.matchResult=null;s.setIndex=0;s.score={points:scoreEmpty(),games:scoreEmpty(),sets:scoreEmpty(),tiebreak:false,tb:scoreEmpty(),server:'player',tieServer:'player',serviceSide:0,gamesToWin:(type==='boss'||type==='exhibition')?6:4,fullSet:type==='boss'||type==='exhibition'};
      s.player=makeFighter('player',0,20.5);s.rival=makeFighter('rival',0,3.5);
      s.playerCharacter=CHARACTERS.find(c=>c.id===s.playerCharacter.id)||CHARACTERS[0];
      const op=OPPONENTS[(opponentIndex??(s.run.node+s.run.circuit*2))%OPPONENTS.length];s.rivalName=type==='boss'?['COACH CANNONBALL','THE UMPIRE','ZENITH, ETERNAL CHAMPION'][s.run.circuit%3]:op.name;s.rivalArchetype=type==='boss'?'BOSS: '+op.type:op.type;s.run.currentOpponent=s.rivalName;
      this.style=op;
      if(s.mode==='local')s.rivalName=s.rivalCharacter.name;
      else s.rivalCharacter=type==='boss'?[CHARACTERS[2],CHARACTERS[4],CHARACTERS[3]][s.run.circuit%3]:CHARACTERS[(OPPONENTS.indexOf(op)+1)%CHARACTERS.length];
      s.combo=0;s.particles.length=0;s.hitStop=s.flash=s.screenShake=0;
      this.pending=undefined;this.accumulator=0;
      s.court=COURTS[s.run.nextCourt??((s.run.circuit+s.run.node)%COURTS.length)];
      this.rollGame();this.resetPoint();s.phase='serve';s.message='MATCH POINT MAYHEM';s.messageTimer=1.7;
      this.rivalReaction=0.2;
    }
    private rollGame():void {
      const s=this.state;s.gameRollId++;s.modifier=this.rng.pick(MODIFIERS);
      s.objects=[];s.doubleBall=s.modifier==='DOUBLE BALL';
      if(this.rng.next()<.42){const kind=this.rng.pick(['bumper','crate','trampoline'] as const);s.objects.push({kind,x:this.rng.next()*5.4-2.7,y:7+this.rng.next()*9,radius:kind==='bumper'?.65:.75,timer:1,active:true});}
      if(s.modifier==='MYSTERY CRATE'&&!s.objects.some(o=>o.kind==='crate'))s.objects.push({kind:'crate',x:0,y:10,radius:.85,timer:1,active:true});
      if(s.run.circuit>=2&&this.rng.next()<.36)s.objects.push({kind:'lava',x:this.rng.next()*5-2.5,y:7+this.rng.next()*9,radius:.8,timer:1,active:true});
      s.message=`GAME ROLL · ${s.modifier}`;s.messageTimer=1.5;
    }
    private resetPoint():void {
      this.buffered={};
      const s=this.state;s.player.strokeSide=s.rival.strokeSide=undefined;s.player.motion=s.rival.motion=undefined;s.player.dashUntil=s.rival.dashUntil=0;s.player.x=(s.score.serviceSide===0?-1.9:1.9);s.player.facing=s.player.x<0?1:-1;s.rival.facing=-s.player.facing;s.player.y=20.5;s.player.vx=s.player.vy=0;s.player.charge=0;s.player.swing=0;s.player.dashCooldown=0;s.player.recovery=0;
      s.rival.x=-s.player.x*.45;s.rival.y=3.5;s.rival.vx=s.rival.vy=0;s.rival.swing=0;s.rival.charge=0;s.rival.frozen=0;
      s.ball={x:s.score.server==='player'?s.player.x:s.rival.x,y:s.score.server==='player'?20.3:3.7,z:.65,vx:0,vy:0,vz:0,spin:0,lastHitter:s.score.server,bounces:0,lastBounceSide:null,trail:[],fire:s.run.items.some(i=>i.effect==='fire'),ghost:0};
      for(const f of [s.player,s.rival]){
        f.frozen=f.recovery=f.dashCooldown=f.autoTime=f.abilityTime=f.bonusShots=0;
        f.contactKind=undefined;
      }
      s.secondBall=null;s.toastTimer=0;s.hitStop=0;
      s.serveTossed=false;s.serveCharge=0;s.serveTimer=s.score.server==='rival'?0.65:.0;s.rallyHits=0;s.pointWinner=null;s.phase='serve';
      this.rivalServeWait=.55;this.rivalReaction=.18;this.rallyPower=0;
    }

    update(realDt:number,input:InputFrame):void {
      const s=this.state;if(s.phase==='route'||s.phase==='draft'||s.phase==='matchWon'||s.phase==='matchLost'||s.phase==='runOver')return;
      const dt=clamp(realDt,0,.05);this.accumulator+=dt;
      // Retain edge events across high-refresh frames and consume them only once.
      const edges=['shotPressed','shotReleased','dashPressed','specialPressed','abilityPressed'] as const;
      const merge=(now:InputFrame,previous?:InputFrame):InputFrame=>{
        const copy={...now};
        for(const key of edges)copy[key]=!!(now[key]||previous?.[key]);
        return copy;
      };
      const frame=merge(input,this.pending);
      if(input.second)frame.second=merge(input.second,this.pending?.second);
      this.pending=frame;
      let ticks=0;
      while(this.accumulator+1e-10>=this.fixedStep&&ticks<5){
        if(!this.playing()){this.accumulator=0;this.pending=undefined;break;}
        this.advanceTimers(this.fixedStep);
        this.step(this.fixedStep,frame);
        this.pending=undefined;
        for(const key of edges){frame[key]=false;if(frame.second)frame.second[key]=false;}
        this.accumulator-=this.fixedStep;ticks++;
      }
    }
    private playing():boolean{
      return ['rally','serve','training','pointPause'].includes(this.state.phase);
    }
    private advanceTimers(dt:number):void{
      const s=this.state;
      s.messageTimer=Math.max(0,s.messageTimer-dt);s.toastTimer=Math.max(0,s.toastTimer-dt);s.hitStop=Math.max(0,s.hitStop-dt);s.screenShake=Math.max(0,s.screenShake-dt*18);s.flash=Math.max(0,s.flash-dt*2.2);
      for(let i=s.particles.length-1;i>=0;i--){const p=s.particles[i];p.x+=p.vx*dt;p.y+=p.vy*dt;p.z+=p.vz*dt;p.vz-=8*dt;p.life-=dt;if(p.life<=0)s.particles.splice(i,1);}
      for(const p of [s.player,s.rival]){p.animTime+=dt;p.abilityTime=Math.max(0,(p.abilityTime??0)-dt);p.fatigue=Math.max(0,(p.fatigue??0)-dt);p.autoTime=Math.max(0,(p.autoTime??0)-dt);p.swing=Math.max(0,p.swing-dt);p.dashCooldown=Math.max(0,p.dashCooldown-dt);p.abilityCooldown=Math.max(0,p.abilityCooldown-dt);p.frozen=Math.max(0,p.frozen-dt);p.recovery=Math.max(0,p.recovery-dt);}
      if(s.phase==='pointPause'){s.pointTimer-=dt;if(s.pointTimer<=0)this.resetPoint();}
    }
    private step(dt:number,input:InputFrame):void {
      const s=this.state;const p=s.player;const r=s.rival;const stats=this.stats;
      if(input.pausePressed||s.phase==='pointPause')return;
      const handle=(f:Fighter,q:InputFrame,build:BuildStats)=>{
        f.aimX=q.aimX;f.aimY=q.aimY;
        if(q.abilityPressed)this.useAbility(f);
        this.moveFighter(f,q.moveX,q.moveY,dt,build,true,q.dashPressed);
        if(s.phase==='serve')return;
        if(q.specialPressed&&f.side==='player'&&f.hype<100){this.useSupply();}
        else if(q.specialPressed&&f.hype>=100&&s.ball.lastHitter!==f.side&&f.frozen<=0){
          this.useHype(f);f.charge=0;
        }
        if(f.autoTime&&s.ball.lastHitter!==f.side&&Math.abs(f.y-12)<5&&len(f.x-s.ball.x,f.y-s.ball.y)<2&&s.ball.z<3.7){
          this.attemptHit(f,'drive',.7,q.aimX,q.aimY);
        }
      };
      handle(p,input,stats);
      if(s.mode==='local')handle(r,input.second??neutral,statsForBuild([],s.rivalCharacter));
      else this.updateAI(dt);
      if(s.phase==='serve')this.updateServe(dt,input,stats);
      else if(s.phase==='rally'||s.phase==='training'){
        this.swingInput(p,input,dt);
        if(s.mode==='local'&&input.second)this.swingInput(r,input.second,dt);
        this.updateBall(dt);
      }
    }
    private moveFighter(f:Fighter,mx:number,my:number,dt:number,stats:BuildStats,human:boolean,dash=false):void{
      const s=this.state,c=f.side==='player'?s.playerCharacter:s.rivalCharacter;
      if(f.frozen>0||f.recovery>0){f.vx=f.vy=0;return;}
      const mag=len(mx,my),speed=6.25*stats.speed*(f.fatigue?.68:1);
      if(dash&&mag>.1&&f.dashCooldown<=0&&f.stamina>=18){
        const rocket=f.side==='player'&&s.run.items.some(i=>i.effect==='dash');
        f.dashUntil=f.animTime+(rocket?.19:.14);
        f.vx=mx/mag*speed*2.15;f.vy=my/mag*speed*2.15;
        f.dashCooldown=c.id==='coco'?.826:1.18;f.stamina-=18;
        this.burst(f.x,f.y,0,rocket?0xff8045:c.color,9);this.sfx('dash');
      }else if((f.dashUntil??0)<=f.animTime){
        const slip=f.side==='player'&&s.run.curses.some(i=>i.effect==='curseSlip');
        const factor=speed/Math.max(1,mag);
        f.vx=lerp(f.vx,mx*factor,slip?.2:1);f.vy=lerp(f.vy,my*factor,slip?.2:1);
        f.stamina=clamp(f.stamina+dt*(mag<.1?17:8)*stats.staminaRegen,0,100);
      }
      if(f.stamina<=0)f.fatigue=2;
      f.x=clamp(f.x+f.vx*dt,-4.35,4.35);
      f.y=clamp(f.y+f.vy*dt,f.side==='player'?12.8:1,f.side==='player'?23:11.2);
      if(f.vx)f.facing=Math.sign(f.vx);
    }
    private updateServe(dt:number,input:InputFrame,stats:BuildStats):void{
      const s=this.state,side=s.score.server,f=s[side],b=s.ball;
      b.x=f.x;b.y=f.y;
      const ai=side==='rival'&&s.mode!=='local';
      const q=side==='player'?input:input.second??neutral;
      if(ai)this.rivalServeWait-=dt;
      if((q.shotPressed||ai)&&!s.serveTossed){
        f.strokeSide=f.facing;s.serveTossed=true;s.serveCharge=0;
        if(!ai)this.toast('TOSS! RELEASE AT THE APEX');
      }
      if(!s.serveTossed)return;
      s.serveCharge=Math.min(1.2,s.serveCharge+dt);
      b.z=.8+Math.max(0,1-((s.serveCharge-.55)/.55)**2)*2.7;
      if(ai?this.rivalServeWait<=0:q.shotReleased){
        this.launchServe(side,s.serveCharge,ai?(this.rng.next()-.5)*1.35:q.aimX,ai?.25:q.aimY);
        s.serveTossed=false;
      }
    }
    private launchServe(side:Side,charge:number,aimX:number,aimY:number):void{
      const s=this.state,f=s[side],b=s.ball;
      const perfect=Math.abs(charge-.55)<.16;
      const pace=perfect?.95:1.14;
      const dir=side==='player'?-1:1;
      const x=clamp(-f.x*.5+aimX*3.35,-3.75,3.75);
      f.motion='serve';f.motionAt=f.animTime;f.swing=.29;f.contactKind=undefined;
      b.x=f.x;b.y=f.y;b.z=clamp(b.z,1.4,3.5);b.shot='serve';b.lastHitter=side;
      launch(s,x,12+dir*6.6+aimY*3,pace*(side==='rival'&&s.matchType==='boss'?.85:1),0);
      s.phase='rally';s.message=perfect?'PERFECT SERVE!':'SERVE!';s.messageTimer=.7;s.toastTimer=0;
      if(perfect){
        f.hype=clamp(f.hype+10*(side==='player'?this.stats.hypeGain:1),0,100);
        this.perfectBurst(f.x,f.y,0);
      }
      this.sfx(perfect?'perfect':'hit');this.rivalReaction=this.style.reaction;
    }
    private contact(f:Fighter,shot:ShotType){
      const s=this.state,b=s.ball,near=f.side==='player',dir=near?-1:1,c=near?s.playerCharacter:s.rivalCharacter;
      const stats=near?this.stats:statsForBuild([],c);
      const d=len(b.x-f.x,b.y-f.y),atNet=Math.abs(f.y-12)<4.5;
      const smash=shot==='drive'&&b.z>2.45,volley=atNet&&!b.bounces&&!smash;
      const human=near||s.mode==='local';
      const reach=(human?3:2.25)*stats.reach*(c.id==='professor'&&f.abilityTime?1.4:1)*(volley?.94:1);
      const tooHigh=b.z>(smash?(human?5.3:4.8):(human?3.6:3.1));
      const legal=(s.phase==='rally'||s.phase==='training')&&f.frozen<=0&&f.recovery<=0&&
        b.lastHitter!==f.side&&(b.y-12)*dir<=.05&&d<=reach&&!tooHigh;
      return {legal,tooHigh,near,dir,c,stats,d,atNet,smash,volley,human};
    }
    canReturn(side:Side):boolean{
      const f=this.state[side];
      return this.contact(f,f.charge?f.chargeShot:'drive').legal;
    }
    private attemptHit(f:Fighter,shot:ShotType,charge:number,aimX:number,aimY:number,waiting=false):void {
      const s=this.state;const b=s.ball;if(s.phase!=='rally'&&s.phase!=='training')return;
      const {legal,tooHigh,near,dir,c,stats,d,atNet,smash,volley,human}=this.contact(f,shot);
      if(!legal){
        if(human&&!waiting){s.message=tooHigh?'TOO HIGH!':'TOO FAR!';s.messageTimer=.35;}
        return;
      }
      f.contactKind=smash?'smash':volley?'volley':'ground';
      if(!f.charge&&!this.buffered[f.side])f.strokeSide=f.facing;f.motion=shot;f.motionAt=f.animTime;f.swing=.28;
      const timing=(d/stats.reach+Math.abs(b.z-(smash?3.25:1.15))*.32)/stats.control;
      const quality=f.autoTime?'PERFECT':charge<.07?'EARLY':timing<.81*stats.perfectWindow?'PERFECT':timing<1.65?'GOOD':b.bounces?'LATE':'EARLY';
      const perfect=quality==='PERFECT',powerCharge=Math.min(charge,.85,f.stamina/13);
      f.stamina=Math.max(0,f.stamina-powerCharge*13);
      if(f.stamina<.01)f.fatigue=2;
      const pace=clamp((1+powerCharge*.23)*stats.power*(near?1+this.rallyPower:1)*(perfect?1.08:quality==='GOOD'?1:.85)*(f.bonusShots?1.2:1),.73,1.65);
      if(f.bonusShots)f.bonusShots--;
      const drop=atNet&&shot==='slice'&&aimY*dir<-.25;
      const depth=drop?2.15:clamp((shot==='lob'?8.5:6.55)+aimY*dir*3.6,2.2,10.55);
      const miss=quality==='EARLY'||quality==='LATE'?(this.rng.next()-.5)*1.8/stats.control:0;
      const x=clamp(aimX*3.8+f.x*.09,-3.87,3.87)+miss;
      const base=smash?.77:volley?.91:shot==='lob'?1.77:shot==='slice'?1.22:1.09;
      const time=base/(shot==='lob'?Math.sqrt(pace):pace)*(s.modifier==='LOW GRAVITY'?1.12:1);
      let spin=(shot==='slice'?-4.6:shot==='drive'?1.9:.6)*stats.spin*(aimX<0?-1:1);
      if(c.id==='mimi'&&shot==='slice')spin*=1.65;
      if(s.modifier==='WIND GUSTS')spin+=Math.sin(s.gameRollId+s.rallyHits)*2.4;
      b.shot=shot;b.lastHitter=f.side;b.disguised=c.id==='mimi'&&!!f.abilityTime;
      if(b.disguised)f.abilityTime=0;
      b.fire=near&&s.run.items.some(i=>i.effect==='fire');
      launch(s,x,12+dir*depth,time,spin);
      f.returns++;s.rallyHits++;
      s.lastQuality=quality;s.lastShot=(drop?'drop':smash?'smash':volley?'volley':shot).toUpperCase();
      const gain=(perfect?19:quality==='GOOD'?9:4)+Math.min(6,s.rallyHits/3);
      f.hype=clamp(f.hype+gain*stats.hypeGain*(c.id==='professor'&&volley?2:1),0,100);
      const opponent=s[other(f.side)];
      if(perfect){
        f.perfects++;
        this.perfectBurst(b.x,b.y,b.z);
        s.hitStop=.055;s.screenShake=3.8;s.flash=.12;
        if(c.id==='titan'){
          opponent.y=clamp(opponent.y+dir*.75,near?1:12.8,near?11.2:23);
          opponent.recovery=.15;
        }
      }
      if(near){
        this.rivalReaction=this.style.reaction+(b.disguised?.26:0);
        s.combo=perfect?s.combo+1:0;s.bestCombo=Math.max(s.combo,s.bestCombo);
        if(perfect&&shot==='slice')this.progress('slices');
        if(s.run.items.some(i=>i.effect==='rally'))this.rallyPower=Math.min(.28,this.rallyPower+.03);
        if(perfect&&s.run.items.some(i=>i.effect==='shock'||i.effect==='freeze'))this.stun(opponent,.45);
        if(s.run.items.some(i=>i.id==='golden-ball'))s.run.coins++;
      }
      this.sfx(perfect?'perfect':near?'hit':'rival');
      s.message=!near&&s.mode!=='local'?'RIVAL '+s.lastShot:quality+' '+s.lastShot+'!';
      s.messageTimer=.48;
    }
    private updateAI(dt:number):void{
      const s=this.state,r=s.rival,b=s.ball,style=this.style;
      if(s.phase==='serve')return;
      this.rivalReaction=Math.max(0,this.rivalReaction-dt);
      const active=b.lastHitter==='player'&&this.rivalReaction<=0;
      const stats=statsForBuild([],s.rivalCharacter);
      stats.speed=(style.speed+s.run.circuit*.25+(s.matchType==='boss'?.6:0))/6.25;
      let tx=s.player.x*-.12,ty=style.type==='SERVE & VOLLEY'?9.3:3.2;
      if(active){
        const t=clamp(landingTime(b,gravity(s)),0,.42);
        const goal=atTime(b,t,gravity(s));
        tx=clamp(goal.x,-4,4);ty=clamp(goal.y,1.1,10.9);
      }
      this.moveFighter(r,clamp((tx-r.x)*2,-1,1),clamp((ty-r.y)*2,-1,1),dt,stats,false);
      if(!active||r.frozen>0||r.recovery>0||b.y>12||b.z>3.4)return;
      const d=len(b.x-r.x,b.y-r.y);
      if(d>1.65*s.rivalCharacter.reach)return;
      if(d>.95&&this.rng.next()>style.accuracy+(s.matchType==='boss'?.1:0)){
        this.rivalReaction=.13;return;
      }
      const angle=s.player.x>0?-1:1;
      const aggressive=this.rng.next()<style.aggression+s.run.circuit*.08;
      const aim=aggressive?angle*(.48+this.rng.next()*.44):this.rng.next()-.5;
      const lob=style.type==='MOONBALLER'||(s.player.y<15.7&&aggressive);
      const shot=b.z>2.45?'drive':lob?'lob':style.type==='TRICKSTER'||this.rng.next()<.14?'slice':'drive';
      if(s.matchType==='boss'&&r.hype>=100){r.aimX=aim;this.useHype(r);return;}
      this.attemptHit(r,shot,aggressive?.65:.3,aim,style.type==='TRICKSTER'?-.78:.39);
    }
    private updateBall(dt:number):void {
      const s=this.state,b=s.ball;if(s.phase!=='rally'&&s.phase!=='training')return;if(s.hitStop>0)return;
      const g=gravity(s),time=Math.min(dt,landingTime(b,g));
      const next=atTime(b,time,g);
      const cross=-Math.log1p(-drag*(12-b.y)/b.vy)/drag;
      if(cross>=0&&cross<=time&&atTime(b,cross,g).z<1.12){
        this.awardPoint(b.bounces?b.lastHitter:other(b.lastHitter),'INTO THE NET');return;
      }
      const decay=Math.exp(-drag*time);
      b.x=next.x;b.y=next.y;b.z=time<dt?0:next.z;
      b.vx=b.vx*decay+b.spin*travel(time);b.vy*=decay;b.vz-=g*time;
      b.trail.push({x:b.x,y:b.y,z:b.z,life:.32});if(b.trail.length>13)b.trail.shift();for(const t of b.trail)t.life-=dt;b.trail=b.trail.filter(t=>t.life>0);
      // Net collision is resolved in court-space, never screen-space.
      if(b.z<=0){b.z=0;const surface=s.court.id;
        b.vz=Math.abs(b.vz)*(surface==='grass'?.62:surface==='clay'?.72:.78)*(b.shot==='slice'?.61:1);
        this.sfx('bounce');b.bounces++;const side:Side=b.y>=12?'player':'rival';
        if(b.bounces===1){b.lastBounceSide=side;const inBounds=Math.abs(b.x)<=4.05&&b.y>=.7&&b.y<=23.3;const correctHalf=(b.lastHitter==='player'&&side==='rival')||(b.lastHitter==='rival'&&side==='player');
          if(!inBounds||!correctHalf){this.awardPoint(b.lastHitter==='player'?'rival':'player','OUT!');return;}
          if(s.modifier==='TRAMPOLINE TILES'||s.objects.some(o=>o.kind==='trampoline'&&Math.hypot(o.x-b.x,o.y-b.y)<o.radius)){b.vz=9.2;this.burst(b.x,b.y,0,0x62efff,8);}
          if(s.modifier==='PINBALL SIDELINES'&&Math.abs(b.x)>3.5){b.vx*=-1.15;s.run.coins+=2;}
        }else if(b.bounces>=2){this.awardPoint(b.lastHitter==='player'?'player':'rival','SECOND BOUNCE');return;}
        const friction=(surface==='clay'?.80:surface==='grass'?.92:.90)*(b.shot==='slice'?.82:1);
        b.vx*=friction;b.vy*=friction;b.spin*=.35;
      }
      if(Math.abs(b.x)>4.55||b.y<.1||b.y>23.9){this.awardPoint(b.bounces?b.lastHitter:other(b.lastHitter),b.bounces?'WINNER!':'OUT!');return;}
      // Interactables.
      for(const o of s.objects){if(!o.active||b.shot==='ultimate'||b.z>1.4)continue;if(o.kind==='bumper'&&Math.hypot(o.x-b.x,o.y-b.y)<o.radius){b.vx+=(b.x-o.x)*5;b.vy+=(b.y-o.y)*5;o.active=false;s.run.coins+=3;this.burst(b.x,b.y,0,0xffcb65,10);}
        if(o.kind==='crate'&&Math.hypot(o.x-b.x,o.y-b.y)<o.radius){o.active=false;s.run.coins+=5;this.spawnPickup(b.x,b.y);}
        if(o.kind==='lava'&&Math.hypot(o.x-b.x,o.y-b.y)<o.radius&&o.timer<=0){o.timer=1.1;this.burst(o.x,o.y,0,0xff6b48,12);}}
      for(const o of s.objects)o.timer=Math.max(0,o.timer-dt);
      if(s.doubleBall&&!s.secondBall){s.secondBall={...b,x:b.x+.35,y:b.y,z:b.z+1,trail:[]};}
      if(s.secondBall){const b2=s.secondBall;b2.x+=b2.vx*dt;b2.y+=b2.vy*dt;b2.z+=b2.vz*dt;b2.vz-=18*dt;if(b2.z<=0){b2.z=0;b2.vz=Math.abs(b2.vz)*.4;}if(b2.z===0&&b2.vz<1.2)s.secondBall=null;}
    }
    private awardPoint(winner:Side,reason:string):void {
      const s=this.state;if(s.phase==='pointPause'||s.phase==='matchWon'||s.phase==='matchLost')return;
      s.pointWinner=winner;s.message=winner==='player'?'POINT!':reason;s.messageTimer=1.0;s.phase='pointPause';s.pointTimer=.9;s.combo=winner==='player'?s.combo:0;
      if(winner==='player'){if(s.player.y<16.5)this.progress('net');s.run.coins+=Math.max(1,Math.round(1*this.stats.coins));s.player.hype=clamp(s.player.hype+6*this.stats.hypeGain,0,100);if(s.playerCharacter.id==='rex')s.player.stamina=clamp(s.player.stamina+12,0,100);s.player.streak++;s.rival.streak=0;}
      else{s.rival.hype=Math.min(100,s.rival.hype+6);s.player.hype=Math.max(0,s.player.hype-(s.run.curses.some(i=>i.effect==='curseHype')?16:8));s.player.streak=0;s.rival.streak++;}
      if(s.matchType==='training'){s.pointTimer=.2;return;}
      const sc=s.score;
      if(sc.tiebreak){
        if(winner==='player')sc.tb.player++;else sc.tb.rival++;
        const a=sc.tb.player,b=sc.tb.rival,total=a+b;
        if((a>=7||b>=7)&&Math.abs(a-b)>=2){this.finishGame(a>b?'player':'rival',true);}
        else {
          // Tiebreak service: first server serves one point, then each player serves two.
          const block=total===0?0:Math.floor((total+1)/2);
          sc.server=block===0||block%2===0?sc.tieServer:(sc.tieServer==='player'?'rival':'player');
          s.pointTimer=1.0;
        }
      } else {
        const v=sc.points[winner];sc.points[winner]=v+1;
        const a=sc.points.player,b=sc.points.rival;
        if(a>=3&&b>=3){
          if(a===b){sc.points.player=3;sc.points.rival=3;}
          else if(Math.abs(a-b)>=2){this.finishGame(a>b?'player':'rival',false);}
          // 4–3 is advantage, not game. The next point either closes it or returns to deuce.
        } else if(a>=4)this.finishGame('player',false);else if(b>=4)this.finishGame('rival',false);
      }
      sc.serviceSide=sc.points.player+sc.points.rival+sc.tb.player+sc.tb.rival===0?0:1-sc.serviceSide;
    }
    private finishGame(winner:Side,fromTiebreak:boolean):void {
      const s=this.state,sc=s.score;s.phase='pointPause';s.pointTimer=1.35;
      if(winner==='player')sc.games.player++;else sc.games.rival++;
      sc.points=scoreEmpty();sc.tb=scoreEmpty();sc.tiebreak=false;
      const target=sc.gamesToWin;const gp=sc.games.player,gr=sc.games.rival;
      if(fromTiebreak){this.finishSet(winner,true);return;}
      const setWon=(gp>=target||gr>=target)&&Math.abs(gp-gr)>=2;
      if(setWon){this.finishSet(gp>gr?'player':'rival',false);return;}
      const tieAt=sc.fullSet?target:target-1;
      if(gp===tieAt&&gr===tieAt){sc.tiebreak=true;s.message='TIEBREAK!';s.messageTimer=1.4;}
      else{s.message=winner==='player'?'GAME!':'GAME TO RIVAL';s.messageTimer=1.0;}
      sc.server=sc.server==='player'?'rival':'player';
      if(sc.tiebreak)sc.tieServer=sc.server;
      this.rollGame();
    }
    private finishSet(winner:Side,afterTiebreak=false):void {
      const s=this.state,sc=s.score;if(winner==='player')sc.sets.player++;else sc.sets.rival++;
      const previousServer=afterTiebreak?sc.tieServer:sc.server;
      const nextServer:Side=previousServer==='player'?'rival':'player';
      s.setIndex++;sc.games=scoreEmpty();sc.points=scoreEmpty();sc.tb=scoreEmpty();sc.tiebreak=false;sc.gamesToWin=sc.fullSet?6:4;sc.server=nextServer;sc.tieServer=nextServer;
      const needed=s.matchType==='boss'?3:2;
      if(sc.sets.player>=needed||sc.sets.rival>=needed){this.finishMatch(sc.sets.player>sc.sets.rival?'player':'rival');return;}
      s.message=winner==='player'?'SET WON!':'SET LOST';s.messageTimer=1.5;this.rollGame();
    }
    private finishMatch(winner:Side):void {
      const s=this.state;s.matchResult=winner;s.phase=winner==='player'?'matchWon':'matchLost';
      if(winner==='player'){s.message='MATCH WON!';if(s.mode==='tour'){s.run.wins++;s.run.coins+=s.matchType==='boss'?45:s.matchType==='elite'?26:18;this.generateDraft();}else{s.phase='matchWon';}this.sfx('win');}
      else{s.message='MATCH LOST';this.sfx('loss');if(s.mode==='tour'){s.run.lives--;s.run.losses++;s.run.pendingRematch=true;s.run.retryCount=0;if(s.run.lives<=0)s.phase='runOver';}}
      s.messageTimer=99;
    }
    private generateDraft():void {
      const s=this.state,r=s.run;
      if(r.sponsor&&s.player.perfects>=3)r.coins+=25;
      r.sponsor=false;
      r.rerolls=0;
      s.draft=offers(s);
      s.phase='draft';
    }
    reroll():boolean{
      const s=this.state,r=s.run;
      if(s.phase!=='draft'||r.coins<8||r.rerolls)return false;
      r.coins-=8;r.rerolls=1;s.draft=offers(s);
      return true;
    }
    chooseDraft(id:string,remove?:string):boolean{
      const s=this.state,r=s.run;
      if(s.phase!=='draft')return false;
      if(id==='bank')r.coins+=8;
      else{
        const it=s.draft.find(i=>i.id===id);
        if(!it||!equip(r,it,remove))return false;
        r.coins+=4;
      }
      s.draft=[];this.openRoute();
      return true;
    }
    private openRoute():void{
      const s=this.state,r=s.run;
      r.pendingRematch=false;r.retryCount=0;r.sold=[];r.spent=[];r.sponsor=false;
      r.node++;
      if(r.node===6){
        r.node=0;r.circuit++;
        if(r.circuit===3){s.phase='matchWon';s.message='TOUR CHAMPION!';return;}
      }
      s.phase='route';
    }
    routeChoices():RouteChoice[]{return this.state.phase==='route'?routes(this.state.run):[]}
    shopStock():ItemDef[]{
      const s=this.state;
      if(s.phase!=='route')return [];
      return (s.run.stock??=offers(s,true)).filter(it=>!s.run.sold?.includes(it.id));
    }
    chooseRoute(id:string):boolean{
      const s=this.state,r=s.run,option=this.routeChoices().find(c=>c.id===id);
      if(!option||option.cost>r.coins)return false;
      r.coins-=option.cost;
      if(id==='physio')r.lives=Math.min(3,r.lives+1);
      r.sponsor=id==='sponsor';r.nextCourt=option.court;
      r.route.push([r.circuit,r.node,id,option.court].join('/'));
      if(option.match==='boss')r.heat++;
      r.stock=undefined;
      this.startMatch(option.match);
      return true;
    }
    expandCharms():boolean{
      const r=this.state.run;
      if(this.state.phase!=='route'||r.extraCharm||r.coins<45||r.node!==5)return false;
      r.coins-=45;r.extraCharm=true;return true;
    }
    buyItem(id:string,remove?:string):boolean{
      const r=this.state.run,it=this.shopStock().find(i=>i.id===id);
      if(!it||r.coins<it.cost||!equip(r,it,remove))return false;
      r.coins-=it.cost;(r.sold??=[]).push(id);return true;
    }
    useSupply():boolean{
      const s=this.state,r=s.run;
      if(s.mode!=='tour'||(s.phase!=='serve'&&s.phase!=='rally'))return false;
      const it=r.items.find(i=>i.slot==='consumable'&&!r.spent?.includes(i.id)&&
        (i.effect!=='heal'||s.player.stamina<100)&&(i.effect!=='slow'||s.phase==='rally'));
      if(!it)return false;
      if(it.effect==='heal')s.player.stamina=Math.min(100,s.player.stamina+it.value);
      else if(it.effect==='slow')s.rival.frozen=Math.max(s.rival.frozen,it.value);
      else s.player.hype=Math.min(100,s.player.hype+it.value);
      (r.spent??=[]).push(it.id);this.toast(it.name);return true;
    }
    continueAfterLoss():void{
      const s=this.state;
      if(s.mode!=='tour'||s.phase!=='matchLost')return;
      if(s.run.node===5){s.phase='runOver';s.message='TOUR ENDED';return;}
      s.run.coins=Math.max(0,s.run.coins-5);
      this.openRoute();
    }
    retryMatch():void {const s=this.state;if(s.phase!=='matchLost'&&s.phase!=='runOver')return;if(s.run.retryCount>0&&s.run.lives<=0){s.phase='runOver';return;}s.run.retryCount++;if(s.run.retryCount>1)s.run.lives--;if(s.run.lives<=0){s.phase='runOver';return;}this.startMatch(s.matchType);s.message='REMATCH!';s.messageTimer=1.2;}
    useAbility(f:Fighter=this.state.player):void {const s=this.state;if(f.abilityCooldown>0||!this.playing()||s.phase==='pointPause')return;f.abilityTime=2;const id=f.side==='player'?s.playerCharacter.id:s.rivalCharacter.id;
      if(id==='rex'){f.stamina=clamp(f.stamina+35,0,100);this.toast('QUICK RESET');}
      else if(id==='coco'){f.dashUntil=f.animTime+.19;f.dashCooldown=0;f.vx*=1.8;f.vy*=1.8;f.stamina=clamp(f.stamina-8,0,100);this.burst(f.x,f.y,0,0xff6db3,12);this.toast('AFTERIMAGE');}
      else if(id==='titan'){f.frozen=0;f.stamina=clamp(f.stamina+12,0,100);this.toast('IRON STANCE');}
      else if(id==='mimi'){f.abilityTime=3;this.toast('FAKE OUT');}
      else if(id==='professor'){f.abilityTime=3;this.toast('CLOSE THE NET');}
      else {f.hype=clamp(f.hype+18,0,100);f.stamina=clamp(f.stamina-8,0,100);this.toast('DOUBLE OR NOTHING');}
      f.abilityCooldown=7.0;
    }
    private stun(f:Fighter,duration:number):void{
      const c=f.side==='player'?this.state.playerCharacter:this.state.rivalCharacter;
      if(f.abilityTime&&(c.id==='titan'||c.id==='coco')){f.abilityTime=0;return;}
      f.frozen=Math.max(f.frozen,duration);
    }
    useHype(f:Fighter=this.state.player):void{
      const s=this.state,b=s.ball,near=f.side==='player',id=near?s.playerCharacter.id:s.rivalCharacter.id;
      if(f.hype<100||s.phase!=='rally'||f.frozen>0)return;
      f.strokeSide=f.facing;f.motion='ultimate';f.motionAt=f.animTime;f.contactKind=undefined;f.hype=0;
      b.x=clamp(f.x,-3.8,3.8);b.y=f.y;b.z=1.7;b.shot='ultimate';b.disguised=false;
      b.lastHitter=f.side;b.fire=id==='titan'||id==='rex';
      launch(s,clamp((f.aimX??0)*3.7,-3.7,3.7),near?4:20,id==='rex'?.6:.78,id==='mimi'?17:0);
      s.message=(near?s.playerCharacter:s.rivalCharacter).hypeName+'!!';
      s.messageTimer=1.4;s.flash=.3;s.screenShake=7;this.perfectBurst(b.x,b.y,0);this.sfx('special');
      if(id==='titan')this.stun(s[other(f.side)],.68);
      if(id==='professor')f.autoTime=3;
      if(id==='coco'){f.dashUntil=f.animTime+.2;f.vx+=(f.aimX??0)*7;}
      if(id==='lucky')this.spawnPickup(f.x,f.y,f);
      this.rivalReaction=.32;
    }
    private spawnPickup(x:number,y:number,f:Fighter=this.state.player):void{
      const pick=this.rng.int(4);
      if(f.side==='player')this.progress('pickups');
      if(pick===0)f.bonusShots=3;
      if(pick===1)f.stamina=100;
      if(pick===2)f.hype=Math.min(100,f.hype+20);
      if(pick===3)this.stun(this.state[other(f.side)],.65);
      this.burst(x,y,0,0xf8e36f,13);
    }
    private toast(text:string):void {this.state.toast=text;this.state.toastTimer=1.2;}
    private burst(x:number,y:number,z:number,color:number,count:number):void {for(let i=0;i<count;i++){const a=this.fx.next()*Math.PI*2;const sp=1.2+this.fx.next()*4;this.state.particles.push({x,y,z,vx:Math.cos(a)*sp,vy:Math.sin(a)*sp,vz:1+this.fx.next()*5,life:.32+this.fx.next()*.3,maxLife:.62,color,size:1+this.fx.next()*3,kind:this.fx.next()<.2?'star':'spark'});}}
    private perfectBurst(x:number,y:number,z:number):void {this.burst(x,y,z,0xffe17a,20);this.burst(x,y,z,0x72f3eb,8);}
    private sfx(kind:string):void {if(typeof window!=='undefined')window.dispatchEvent(new CustomEvent('mpm:sfx',{detail:kind}));}
  }

}
