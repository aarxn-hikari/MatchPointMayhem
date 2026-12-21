/// <reference path="Engine.ts" />
namespace MPM {
  export interface RouteChoice {
    id:string; label:string; detail:string; cost:number;
    court:number; match:'regular'|'elite'|'boss'; 
  }
  export interface RunState {
    stock?:ItemDef[];sold?:string[]; rerolls?:number; extraCharm?:boolean;
    nextCourt?:number; spent?:string[]; sponsor?:boolean;
  }
  export const slotLimits:Record<ItemSlot,number>={racket:1,shoes:1,ball:1,charm:3,consumable:3};
  export function replacements(run:RunState,item:ItemDef):ItemDef[]{
    const group=run.items.filter(i=>i.slot===item.slot);
    const limit=slotLimits[item.slot]+Number(item.slot==='charm'&&!!run.extraCharm);
    return group.length>=limit?group:[];
  }
  export function equip(run:RunState,item:ItemDef,remove?:string):boolean {
    if(item.rarity==='Cursed'||(item.slot!=='charm'&&run.items.some(i=>i.id===item.id)))return false;
    const full=replacements(run,item);
    if(full.length){
      const old=full.find(i=>i.id===remove);
      if(!old)return false;
      run.items.splice(run.items.indexOf(old),1);
    }else if(remove)return false;
    run.items.push(item);
    return true;
  }

  type Synergy={tag:string;count:number;stat:keyof BuildStats;value:number;label:string};
  const sets:Synergy[]=[
    {tag:'Power',count:3,stat:'power',value:.16,label:'Power ×3 · +16% power'},
    {tag:'Crowd',count:3,stat:'hypeGain',value:.25,label:'Crowd ×3 · +25% Hype'},
    {tag:'Coin',count:2,stat:'coins',value:.15,label:'Coin ×2 · +15% coins'},
    {tag:'Speed',count:2,stat:'speed',value:.14,label:'Speed ×2 · +14% speed'},
    {tag:'Fire',count:2,stat:'staminaRegen',value:.3,label:'Fire ×2 · +30% stamina regen'},
    {tag:'Control',count:2,stat:'perfectWindow',value:.12,label:'Control ×2 · +12% timing window'},
    {tag:'Chaos',count:2,stat:'spin',value:.28,label:'Chaos ×2 · +28% spin'}
  ];
  export function applySets(stats:BuildStats,counts:Record<string,number>):void {
    for(const rule of sets)if(counts[rule.tag]>=rule.count)stats[rule.stat]+=rule.value;
  }
  export function buildBonuses(items:ItemDef[]):string[]{
    return sets.filter(r=>items.filter(i=>i.tags.includes(r.tag)).length>=r.count).map(r=>r.label);
  }

  // Separate streams keep inspections and purchases from consuming match RNG.
  function stream(r:RunState,salt:number){
    return new SeededRNG(r.seed^Math.imul(1+r.circuit*6+r.node,0x45d9f3b)^salt);
  }
  export function offers(s:EngineState,shop=false):ItemDef[]{
    const run=s.run,rng=stream(run,shop?7201:329+(run.rerolls||0));
    const pool=ITEMS.filter(i=>i.rarity!=='Cursed'&&(i.slot==='charm'||!run.items.some(v=>i.id===v.id)));
    const luck=run.circuit+Number(run.items.some(i=>i.id==='lucky-penny'))+Number(s.playerCharacter.id==='lucky');
    const weight:Record<Rarity,number>={Common:11,Rare:5+luck*2,Epic:2+luck,Legendary:1+luck,Cursed:0};
    const result:ItemDef[]=[];
    for(let n=0;n<3&&pool.length;n++){
      const choices=pool.filter(i=>n>0||(shop?i.slot==='charm':s.matchType==='regular'||i.rarity!=='Common'));
      const eligible=choices.length?choices:pool;
      let roll=rng.next()*eligible.reduce((sum,i)=>sum+weight[i.rarity],0);
      const picked=eligible.find(i=>(roll-=weight[i.rarity])<=0)??eligible[0];
      result.push(picked);
      pool.splice(pool.indexOf(picked),1);
    }
    return result;
  }
  export function routes(run:RunState):RouteChoice[]{
    const rng=stream(run,877),a=rng.int(COURTS.length),b=(a+1+rng.int(COURTS.length-1))%COURTS.length;
    const boss=run.node===5;
    const stop:RouteChoice={id:'standard',label:boss?'Boss court':'Open draw',cost:0,
      detail:boss?'Best of five · win three sets':'Standard opponent · full draft',court:a,match:boss?'boss':'regular'};
    const alt:RouteChoice={id:'elite',label:'Elite draw',cost:0,detail:'Stronger opponent · guaranteed Rare or better choice',court:b,match:'elite'};
    if(boss)return [stop,{...stop,id:'sponsor',court:b,label:'Sponsor challenge',detail:'Win with 3 perfect returns for 25 bonus coins'}];
    const event:RouteChoice=run.lives<3?
      {...stop,id:'physio',label:'Physio',cost:18,detail:'Restore one life before the match'}:
      {...stop,id:'sponsor',label:'Sponsor challenge',detail:'Win with 3 perfect returns for 25 bonus coins',court:(b+1)%COURTS.length};
    return [stop,alt,event];
  }
}
