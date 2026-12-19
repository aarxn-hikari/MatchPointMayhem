/// <reference path="./core/Engine.ts" />
import { InputManager } from './input/InputManager';
import { PixiRenderer } from './render/PixiRenderer';

const $=(id:string)=>document.getElementById(id)!;
let engine:MPM.GameEngine|null=null;
let screen:'title'|'select'|'game'|'draft'|'lost'|'over'|'pause'|'exhibitionEnd'='title';
let selectedCharacter='rex';
let selectedMode:MPM.RunMode='tour';
let savedUnlocked:string[]=[];
let last=0;
const input=new InputManager();
const renderer=new PixiRenderer();
// Keep a live, seeded court scene behind the title and character-select screens.
// It is never stepped, so the attract court is deterministic and has no gameplay side effects.
const menuPreview=new MPM.GameEngine(20261219,'training','rex');

function loadMeta():void{
  try{const data=JSON.parse(localStorage.getItem('mpm-meta')||'{}');savedUnlocked=Array.isArray(data.unlocked)?data.unlocked:['rex','coco','titan'];}
  catch{savedUnlocked=['rex','coco','titan'];}
  if(!savedUnlocked.includes('rex'))savedUnlocked.push('rex');
}
function saveMeta():void{try{localStorage.setItem('mpm-meta',JSON.stringify({unlocked:savedUnlocked}));}catch{/* private browsing may block persistence */}}
function buildCharacterCards():void{
  const root=$('character-grid');root.innerHTML='';
  for(const c of MPM.CHARACTERS){const locked=!savedUnlocked.includes(c.id);const card=document.createElement('button');card.className='character-card'+(locked?' locked':'')+(c.id===selectedCharacter?' selected':'');card.disabled=locked;
    card.innerHTML=`<div class="character-art"><img src="./assets/characters/${c.sprite==='rex'?'rex_0':c.sprite==='professor'?'titan':c.sprite==='lucky'?'mimi':c.sprite}.png" alt="${c.name}"></div><div class="character-copy"><strong>${c.name}</strong><small>${c.title}</small><p>${locked?c.unlock:c.description}</p><span>SPD ${Math.round(c.speed*100)} · PWR ${Math.round(c.power*100)} · REACH ${Math.round(c.reach*100)}</span></div>`;
    card.addEventListener('click',()=>{selectedCharacter=c.id;buildCharacterCards();});root.appendChild(card);
  }
  $('selected-character-name').textContent=MPM.CHARACTERS.find(c=>c.id===selectedCharacter)?.name||'REX';
  $('selected-mode-name').textContent=selectedMode==='local'?'LOCAL VERSUS':selectedMode==='exhibition'?'EXHIBITION':'ROGUE TOUR';
}
function show(next:typeof screen):void{
  screen=next;document.querySelectorAll<HTMLElement>('.screen').forEach(e=>e.classList.add('hidden'));
  const ids:Record<typeof screen,string>={title:'screen-title',select:'screen-select',game:'screen-game',draft:'screen-draft',lost:'screen-lost',over:'screen-over',pause:'screen-pause',exhibitionEnd:'screen-exhibition-end'};
  $(ids[next]).classList.remove('hidden');if(next==='select')buildCharacterCards();
}
function startGame(mode:MPM.RunMode):void{
  selectedMode=mode;engine=new MPM.GameEngine(Date.now(),mode,selectedCharacter);engine.stateView.run.unlocked=[...savedUnlocked];
  show('game');updateHUD();
}
function showDraft():void{
  if(!engine)return;const s=engine.stateView,root=$('reward-cards');root.innerHTML='';
  for(const item of s.draft){const card=document.createElement('button');card.className='reward-card '+item.rarity.toLowerCase();card.innerHTML=`<span class="rarity">${item.rarity} · ${item.slot.toUpperCase()}</span><div class="item-icon">${itemIcon(item.icon)}</div><strong>${item.name}</strong><p>${item.description}</p><span class="card-action">TAKE ITEM →</span>`;card.onclick=()=>{engine?.chooseDraft(item.id);show('game');updateHUD();};root.appendChild(card);}
  $('draft-coins').textContent=String(s.run.coins);$('draft-lives').textContent=String(s.run.lives);show('draft');
}
function showLoss():void{if(!engine)return;const s=engine.stateView;$('loss-message').textContent=`${s.rivalName} took the match. ${s.run.lives} lives remain. A rematch keeps the first lost life; losing again costs one more.`;show('lost');}
function showRunOver(champion=false):void{if(!engine)return;const s=engine.stateView;const heading=document.querySelector('#screen-over .logo');if(heading)heading.textContent=champion?'TOUR CHAMPION!':'RUN OVER';$('run-summary').textContent=`${s.run.wins} matches won · ${s.run.coins} coins · ${champion?'All three circuits conquered.':`Circuit ${Math.min(3,s.run.circuit+1)} reached.`}`;show('over');}
function showExhibitionEnd():void{if(!engine)return;$('exhibition-title').textContent=engine.stateView.matchResult==='player'?'VICTORY!':'MATCH OVER';$('exhibition-copy').textContent=engine.stateView.matchResult==='player'?'You took the court. Run it back?':'The rival takes this one. Run it back?';show('exhibitionEnd');}
function itemIcon(n:string):string{const m:Record<string,string>={racket:'🎾',power:'⚡',electric:'⚡',shoe:'👟',rocket:'🔥',headband:'✦',hype:'♫',cap:'★',coin:'🪙',fans:'♥',ball:'🟢',fire:'🔥',ice:'❄',magnet:'🌀',gold:'◎',gel:'⚡',soda:'◉',wave:'✺',curse:'☠'};return m[n]||'✦';}
function updateHUD():void{
  if(!engine)return;const s=engine.stateView,sc=s.score,p=s.player;
  $('hud-player').textContent=s.playerCharacter.name;$('hud-rival').textContent=s.rivalName;
  $('hud-player-sets').textContent=String(sc.sets.player);$('hud-rival-sets').textContent=String(sc.sets.rival);$('hud-player-games').textContent=String(sc.games.player);$('hud-rival-games').textContent=String(sc.games.rival);
  $('hud-player-points').textContent=MPM.scoreLabel(sc.points.player,sc.points.rival,sc.tiebreak);$('hud-rival-points').textContent=MPM.scoreLabel(sc.points.rival,sc.points.player,sc.tiebreak);
  $('stamina-fill').style.width=`${p.stamina}%`;$('hype-fill').style.width=`${p.hype}%`;$('stamina-number').textContent=`${Math.round(p.stamina)}%`;$('hype-number').textContent=`${Math.round(p.hype)}%`;
  $('hud-lives').textContent=String(s.run.lives);$('hud-coins').textContent=String(s.run.coins);$('hud-circuit').textContent=`CIRCUIT ${s.run.circuit+1} · NODE ${Math.min(6,s.run.node+1)}/6`;
  $('hud-court').textContent=s.court.name;$('hud-modifier').textContent=s.modifier;$('status-message').textContent=s.messageTimer>0?s.message:'';$('toast').textContent=s.toastTimer>0?s.toast:'';
  $('ability-indicator').textContent=p.abilityCooldown>0?`ABILITY ${p.abilityCooldown.toFixed(1)}s`:'ABILITY READY';$('special-indicator').textContent=p.hype>=100?'HYPE SHOT READY':'BUILD HYPE';
  $('build-indicator').textContent=s.run.items.slice(-4).map(i=>i.name).join(' · ')||'NO GEAR YET';$('rally-indicator').textContent=`RALLY × ${s.rallyHits}`;
  if(s.run.unlocked.some(id=>!savedUnlocked.includes(id))){savedUnlocked=[...s.run.unlocked];saveMeta();}
}
function bindUI():void{
  $('btn-start').onclick=()=>{selectedMode='tour';show('select')};
  $('btn-exhibition').onclick=()=>{selectedMode='exhibition';show('select')};$('btn-local').onclick=()=>{selectedMode='local';show('select')};
  $('btn-training').onclick=()=>startGame('training');$('btn-back').onclick=()=>show('title');$('btn-play').onclick=()=>startGame(selectedMode);
  $('btn-resume').onclick=()=>show('game');$('btn-exit-pause').onclick=()=>{engine=null;show('title')};
  $('btn-retry').onclick=()=>{engine?.retryMatch();show('game')};$('btn-continue').onclick=()=>{engine?.continueAfterLoss();show('game')};
  $('btn-restart').onclick=()=>startGame(selectedMode);$('btn-menu').onclick=()=>{engine=null;show('title')};
  $('btn-rematch').onclick=()=>startGame(selectedMode);$('btn-home').onclick=()=>{engine=null;show('title')};
  $('btn-mute').onclick=()=>{window.dispatchEvent(new CustomEvent('mpm:mute-toggle'));const b=$('btn-mute');b.textContent=b.textContent==='SOUND ON'?'SOUND OFF':'SOUND ON';};
}
function frame(t:number):void{
  const dt=Math.min(.05,(t-last)/1000||0);last=t;
  if(engine&&screen==='game'){
    const frame=input.read(engine.stateView.mode==='local');
    if(frame.pausePressed)show('pause');else engine.update(dt,frame);
    const phase=engine.stateView.phase;
    if(screen==='game'&&phase==='draft')showDraft();
    else if(screen==='game'&&phase==='matchLost'){if(selectedMode==='tour')showLoss();else showExhibitionEnd();}
    else if(screen==='game'&&phase==='runOver')showRunOver(false);
    else if(screen==='game'&&phase==='matchWon'&&selectedMode==='tour')showRunOver(true);
    else if(screen==='game'&&phase==='matchWon'&&selectedMode!=='tour')showExhibitionEnd();
    updateHUD();
  }
  renderer.render(engine?.stateView ?? menuPreview.stateView);
  requestAnimationFrame(frame);
}

async function boot():Promise<void>{
  loadMeta();bindUI();input.attach();await renderer.init($('stage'));show('title');requestAnimationFrame(frame);
}
boot().catch(err=>{console.error(err);const stage=$('stage');stage.innerHTML='<div style="color:#fff;padding:24px;font:16px monospace">Unable to initialize PixiJS. Run <b>npm install</b> and <b>npm run dev</b>, or open the offline standalone build.</div>';});
