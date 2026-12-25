/// <reference path="./InputManager.ts" />
/// <reference path="../render/Motion.ts" />
namespace ArcadeUI {
  export let reducedMotion=false;
  type Screen='title'|'select'|'game'|'draft'|'lost'|'over'|'pause'|'exhibitionEnd'|'settings'|'route';
  export function start(draw:(engine:MPM.GameEngine|null,screen:Screen)=>void){
    const $=(id:string)=>document.getElementById(id)!;
    const text=(id:string,value:string|number)=>{
      const element=$(id);
      if(element&&element.textContent!==String(value))element.textContent=String(value);
    };
    const keys=Array.from(document.querySelectorAll<HTMLElement>('#pad-keys .keycap'));
    const input=new ArcadeUI.InputManager();
    let screen:Screen='title',previous:Screen='title',engine:MPM.GameEngine|null=null;
    let selectedCharacter='rex',rival='coco',pickingRival=false,selectedMode:MPM.RunMode='tour';
    let last=0,settingsPlayer:0|1=0;
    function load(key:string):Record<string,unknown>{
      try{const data=JSON.parse(localStorage.getItem(key)||'{}');if(data&&typeof data==='object')return data}
      catch{/* A local file can have storage disabled. */}
      return {};
    }
    function save(key:string,value:unknown){
      try{localStorage.setItem(key,JSON.stringify(value))}catch{text('input-hint','Changes are session only')}
    }
    const meta=load('mpm-meta'),prefs=load('mpm-controls-v1');
    const savedUnlocked=MPM.CHARACTERS.filter(c=>['rex','coco','titan'].includes(c.id)||Array.isArray(meta.unlocked)&&meta.unlocked.includes(c.id)).map(c=>c.id);
    const count=(key:string)=>{const x=meta[key];return typeof x==='number'&&Number.isSafeInteger(x)&&x>0?x:0};
    const challenges={slices:count('slices'),net:count('net'),pickups:count('pickups')};
    function sync(s:MPM.EngineState){
      let changed=false;
      for(const k of ['slices','net','pickups'] as const){
        if(challenges[k]!==s.run.challenges[k]){challenges[k]=s.run.challenges[k];changed=true}
      }
      for(const id of s.run.unlocked)if(!savedUnlocked.includes(id)){savedUnlocked.push(id);changed=true}
      if(changed)save('mpm-meta',{...meta,unlocked:savedUnlocked,...challenges});
    }
    let muted=prefs.muted===true,slow=prefs.slow===true,contrast=prefs.contrast===true;
    reducedMotion=typeof prefs.motion==='boolean'?prefs.motion:!!window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    input.toggleCharge=prefs.toggle===true;
    if(Array.isArray(prefs.keys))for(const p of [0,1] as const)for(const k of ArcadeUI.actions){
      const code=prefs.keys[p]?.[k];if(typeof code==='string')input.remap(p,k,code);
    }
    let audio:AudioContext|undefined,nextSound=0;
    function unlock(){
      if(muted||!window.AudioContext)return;
      try{audio??=new AudioContext();if(audio.state==='suspended')void audio.resume().catch(()=>{})}catch{muted=true}
    }
    function sound(kind:string){
      const a=audio;if(muted||!a||a.state!=='running'||a.currentTime<nextSound)return;
      const t=a.currentTime;nextSound=t+.028;
      const tones:Record<string,number[]>={perfect:[660,990],special:[393,588,784],loss:[300,195],win:[523,659,784],rival:[230],bounce:[340],ui:[510],dash:[165]};
      (tones[kind]||[445]).forEach((hz,i)=>{
        const start=t+i*.055,o=a.createOscillator(),g=a.createGain();
        o.connect(g);g.connect(a.destination);o.type=i?'sine':'triangle';
        o.frequency.setValueAtTime(hz,start);o.frequency.exponentialRampToValueAtTime(hz*(i?1.05:.61),start+.09);
        g.gain.setValueAtTime(.0001,start);g.gain.exponentialRampToValueAtTime(kind==='ui'?.04:.12,start+.006);
        g.gain.exponentialRampToValueAtTime(.0001,start+.16);o.start(start);o.stop(start+.17);
      });
    }
    function apply(persist=true){
      text('btn-mute',muted?'SOUND OFF':'SOUND ON');
      document.body?.classList.toggle('high-contrast',contrast);
      document.body?.classList.toggle('reduced-motion',reducedMotion);
      if(document.documentElement)document.documentElement.dataset.motion=reducedMotion?'reduced':'full';
      if(persist)save('mpm-controls-v1',{motion:reducedMotion,contrast,slow,muted,toggle:input.toggleCharge,keys:input.bindings});
    }
    const short=(key:string)=>key.replace(/^Key|^Digit/,'').replace('Numpad','Num ').replace('Arrow','');
    function settings(focus=0){
      const root=$('settings-grid');root.innerHTML='';
      const buttons:HTMLButtonElement[]=[];
      function add(label:string,fn:()=>void){
        const b=document.createElement('button');b.className='dark';b.textContent=label;b.onclick=fn;buttons.push(b);root.appendChild(b);return b;
      }
      function toggle(label:string,value:boolean,fn:()=>void){
        const index=buttons.length;add(label+(value?' ON':' OFF'),()=>{fn();apply();settings(index)});
      }
      toggle('SOUND',!muted,()=>{muted=!muted;unlock()});
      toggle('REDUCED MOTION',reducedMotion,()=>reducedMotion=!reducedMotion);
      toggle('HIGH CONTRAST',contrast,()=>contrast=!contrast);
      toggle('TOGGLE CHARGE',input.toggleCharge,()=>input.toggleCharge=!input.toggleCharge);
      toggle('HALF-SPEED TRAINING',slow,()=>slow=!slow);
      add('KEYBOARD P'+(settingsPlayer+1)+' / SWITCH',()=>{settingsPlayer=settingsPlayer===0?1:0;settings(5)});
      for(const k of ArcadeUI.actions){
        const index=buttons.length;
        const b=add(k.toUpperCase()+' · '+short(input.bindings[settingsPlayer][k]),()=>{
          b.textContent='PRESS KEY / ESC CANCEL';
          input.capture=code=>{
            if(code!=='Escape'&&!input.remap(settingsPlayer,k,code)){b.textContent='TRY ANOTHER KEY';return}
            input.capture=undefined;apply();settings(index);
          };
        });
      }
      add('RESET BOTH KEYBOARDS',()=>{input.resetBindings();apply();settings()});
      buttons[focus]?.focus();
    }
    const options=()=>Array.from(document.querySelectorAll<HTMLButtonElement>('.screen:not(.hidden) button:not(:disabled)')).filter(b=>b.getClientRects().length);
    function show(next:Screen){
      screen=next;input.transition();
      document.querySelectorAll<HTMLElement>('.screen').forEach(e=>e.classList.add('hidden'));
      $(next==='exhibitionEnd'?'screen-exhibition-end':'screen-'+next).classList.remove('hidden');
      if(next==='select')buildCharacterCards();
      if(next==='settings')settings();
      if(next==='game'){(document.activeElement as HTMLElement|null)?.blur?.();updateHUD()}
      else options()[0]?.focus();
    }
    function startGame(mode:MPM.RunMode){
      unlock();selectedMode=mode;engine=new MPM.GameEngine(Date.now(),mode,selectedCharacter);
      engine.restoreRoster(savedUnlocked,challenges);
      if(mode==='local')engine.setRivalCharacter(rival);
      show('game');
    }
    function showRoute(){
      if(!engine)return;
      tourPanel(engine,advance);
      show('route');
    }
    function advance(){
      if(!engine)return;
      const s=engine.stateView,phase:string=s.phase;
      sync(s);
      if(phase==='route')return showRoute();
      if(phase==='draft')return showDraft();
      if(phase==='matchLost'&&selectedMode==='tour')return showLoss();
      if(phase==='runOver'||phase==='matchWon'&&selectedMode==='tour')return showRunOver(phase==='matchWon');
      if(phase==='matchWon'||phase==='matchLost')return showExhibitionEnd();
      if(screen!=='game')show('game');
    }
    function buildCharacterCards():void{
      const chosen=pickingRival?rival:selectedCharacter;const root=$('character-grid');root.innerHTML='';
      for(const c of MPM.CHARACTERS){const locked=!savedUnlocked.includes(c.id);const card=document.createElement('button');card.className='character-card'+(locked?' locked':'')+(c.id===chosen?' selected':'');card.disabled=locked;
        card.innerHTML=`<div class="character-art">${Voxels.icon(c.id)}</div><div class="character-copy"><strong>${c.name}</strong><small>${c.title}</small><p>${locked?c.unlock:c.description}</p><span>SPD ${Math.round(c.speed*100)} · PWR ${Math.round(c.power*100)} · REACH ${Math.round(c.reach*100)}</span></div>`;
        card.addEventListener('click',()=>{if(pickingRival)rival=c.id;else selectedCharacter=c.id;buildCharacterCards();$('btn-play').focus();});root.appendChild(card);
      }
      $('selected-character-name').textContent=MPM.CHARACTERS.find(c=>c.id===chosen)?.name||'REX';
      $('selected-mode-name').textContent=selectedMode==='local'?(pickingRival?'PLAYER 2':'PLAYER 1'):selectedMode==='exhibition'?'EXHIBITION':'ROGUE TOUR';text('btn-play',selectedMode==='local'&&!pickingRival?'CHOOSE PLAYER 2':'ENTER THE COURT');
    }
    function showDraft(){
      if(!engine)return;
      tourPanel(engine,advance);
      show('draft');
    }
    function showLoss():void{if(!engine)return;const s=engine.stateView;text('btn-continue',s.run.node===5?'END TOUR':'ACCEPT & CONTINUE');
      const rule=document.querySelector('#screen-lost .muted');
      if(rule)rule.textContent=s.run.node===5?'Defeat the boss to advance. Leaving ends this run.':'Moving on costs up to five coins.';
      text('loss-message',`${s.rivalName} took the match. ${s.run.lives} lives remain. A rematch keeps the first lost life. Losing again costs one more.`);show('lost');}
    function showRunOver(champion=false):void{if(!engine)return;const s=engine.stateView;const heading=document.querySelector('#screen-over .logo');if(heading)heading.textContent=champion?'TOUR CHAMPION!':'RUN OVER';text('run-summary',`${s.run.wins} matches won · ${s.run.coins} coins · ${champion?'All three circuits conquered.':`Circuit ${Math.min(3,s.run.circuit+1)} reached.`}`);show('over');}
    function showExhibitionEnd():void{if(!engine)return;text('exhibition-title',engine.stateView.matchResult==='player'?'VICTORY!':'MATCH OVER');text('exhibition-copy',engine.stateView.matchResult==='player'?'You took the court. Run it back?':'The rival takes this one. Run it back?');show('exhibitionEnd');}
    function updateHUD():void{
      if(!engine)return;const s=engine.stateView,sc=s.score,p=s.player;
      text('hud-player',s.playerCharacter.name);text('hud-rival',s.rivalName);
      text('hud-player-sets',String(sc.sets.player));text('hud-rival-sets',String(sc.sets.rival));text('hud-player-games',String(sc.games.player));text('hud-rival-games',String(sc.games.rival));
      text('hud-player-points',sc.tiebreak?String(sc.tb.player):MPM.scoreLabel(sc.points.player,sc.points.rival,sc.tiebreak));text('hud-rival-points',sc.tiebreak?String(sc.tb.rival):MPM.scoreLabel(sc.points.rival,sc.points.player,sc.tiebreak));
      $('stamina-fill').style.width=`${p.stamina}%`;$('hype-fill').style.width=`${p.hype}%`;text('stamina-number',`${Math.round(p.stamina)}%`);text('hype-number',`${Math.round(p.hype)}%`);
      text('hud-lives',String(s.run.lives));text('hud-coins',String(s.run.coins));text('hud-circuit',`CIRCUIT ${s.run.circuit+1} · NODE ${Math.min(6,s.run.node+1)}/6`);
      text('hud-court',s.court.name);text('hud-modifier',s.modifier);text('status-message',s.messageTimer>0?s.message:'');text('toast',s.toastTimer>0?s.toast:'');
      text('ability-indicator',p.abilityCooldown>0?`ABILITY ${p.abilityCooldown.toFixed(1)}s`:'ABILITY READY');const supply=s.run.items.find(i=>i.slot==='consumable'&&!s.run.spent?.includes(i.id));
      text('special-indicator',p.hype>=100?'HYPE SHOT READY':supply?'SPECIAL · '+supply.name:'BUILD HYPE');
      text('build-indicator',s.run.items.slice(-4).map(i=>i.name).join(' · ')||'');text('rally-indicator',`RALLY × ${s.rallyHits}`);
      const local=s.mode==='local',serving=sc.server==='player'?0:1;
      const controller=input.padCount>(local?1:0)||local&&input.padCount===1&&serving===1;
      const key=controller?'A':short(input.bindings[serving].drive);
      const receiver=s.ball.lastHitter==='player'?'rival':'player';
      const ready=(local||receiver==='player')&&engine.canReturn(receiver);
      $('serve-hint').classList.toggle('contact-ready',ready);
      text('serve-hint',s.phase!=='serve'?(ready?(local?(receiver==='player'?'P1 · ':'P2 · '):'')+(s[receiver].charge?(input.toggleCharge?'TAP NOW':'RELEASE!'):'IN RANGE'):''):serving&&!local?'RIVAL SERVES':s.serveTossed?
        (s.serveCharge<.39?'WAIT':s.serveCharge>.71?'LATE':input.toggleCharge?'TAP NOW':'RELEASE!'):
        (local?'P'+(serving+1)+' · ':'')+(input.toggleCharge?'TAP ':'HOLD ')+key+' TO SERVE');
      const pad=input.padCount>0,page=pad?input.hudPage:0;
      $('pad-keys').hidden=page!==0;
      const bindings=input.bindings[0];
      const labels=pad?['LS','A','B','X','LB','Y','RB','Start']:
        [[bindings.up,bindings.left,bindings.down,bindings.right].map(short).join(''),...[bindings.drive,bindings.slice,bindings.lob,bindings.dash,bindings.ability,bindings.special].map(short),'Esc'];
      keys.forEach((el,i)=>{
        if(el.textContent!==labels[i])el.textContent=labels[i];
        el.classList.toggle('pressed',pad&&(i===0?input.stickActive:input.heldButtons.includes([-1,0,1,2,4,3,5,9][i])));
      });
      text('pad-info',page===1?'GEAR · '+(s.run.items.map(v=>v.name).join(' / ')||'Empty') :page===2?s.playerCharacter.abilityName+' · '+s.playerCharacter.abilityDescription+' / HYPE · '+s.playerCharacter.hypeName:'');
      text('input-hint',pad?'◀  '+['CONTROLS','EQUIPMENT','SKILLS'][page]+'  ▶   ·   D-PAD'+(local?(input.padCount===1?'  /  P2 PAD':'  /  2 PADS'):''):'TFGH · AIM  /  ESC · PAUSE');
      text('p2-status',local?'P2 · STA '+Math.round(s.rival.stamina)+'% · HYPE '+Math.round(s.rival.hype)+'%':'');
    
    }
    
    function pause(){
      if(screen!=='game'||!engine)return;
      engine.cancelCharge();show('pause');
    }
    function home(){engine=null;show('title')}
    function back(){
      if(screen==='settings')show(previous);
      else if(screen==='select'){
        if(pickingRival){pickingRival=false;show('select')}else show('title');
      }else if(screen==='pause')show('game');
      else if(screen==='over'||screen==='exhibitionEnd')home();
    }
    function navigate(action:MenuAction){
      if(input.capture){
        if(action==='back'||action==='accept')input.capture('Escape');
        return;
      }
      if(action==='back'){
        const cancel=options().find(b=>b.textContent==='CANCEL');
        if(cancel)cancel.click();else back();return;
      }
      const list=options();if(!list.length)return;
      const current=list.indexOf(document.activeElement as HTMLButtonElement);
      if(action==='start'&&screen==='pause'){show('game');return}
      if(action==='start'&&screen==='select'){$('btn-play').click();return}
      if(action==='accept'||action==='start'){list[Math.max(0,current)].click();return}
      const direction=action==='left'||action==='up'?-1:1;
      const horizontal=action==='left'||action==='right';
      let target=(current+direction+list.length)%list.length;
      if(current>=0){
        const rect=list[current].getBoundingClientRect();
        let best=Infinity;
        list.forEach((button,i)=>{
          const b=button.getBoundingClientRect();
          const dx=b.x-rect.x+(b.width-rect.width)/2,dy=b.y-rect.y+(b.height-rect.height)/2;
          const ahead=(horizontal?dx:dy)*direction;
          const across=Math.abs(horizontal?dy:dx);
          if(ahead>2&&ahead+across*2<best){best=ahead+across*2;target=i}
        });
      }
      list[target].focus({preventScroll:true});list[target].scrollIntoView({block:'nearest'});sound('ui');
    }
    function select(mode:MPM.RunMode){pickingRival=false;selectedMode=mode;show('select')}
    $('btn-start').onclick=()=>select('tour');
    $('btn-exhibition').onclick=()=>select('exhibition');
    $('btn-local').onclick=()=>select('local');
    $('btn-training').onclick=()=>startGame('training');
    $('btn-back').onclick=back;
    $('btn-play').onclick=()=>{
      if(selectedMode==='local'&&!pickingRival){pickingRival=true;show('select')}
      else startGame(selectedMode);
    };
    $('btn-resume').onclick=()=>show('game');
    $('btn-exit-pause').onclick=home;
    $('btn-retry').onclick=()=>{engine?.retryMatch();advance()};
    $('btn-continue').onclick=()=>{engine?.continueAfterLoss();advance()};
    $('btn-restart').onclick=()=>startGame(selectedMode);
    $('btn-menu').onclick=home;
    $('btn-rematch').onclick=()=>startGame(selectedMode);
    $('btn-home').onclick=home;
    $('btn-mute').onclick=()=>{muted=!muted;unlock();apply()};
    $('btn-settings').onclick=$('btn-options').onclick=()=>{previous=screen;show('settings')};
    $('btn-settings-back').onclick=back;
    input.onBlur=pause;input.attach();
    window.addEventListener('mpm:sfx',e=>sound((e as CustomEvent<string>).detail));
    window.addEventListener('pointerdown',unlock);
    window.addEventListener('keydown',unlock);
    function tick(t:number){
      const dt=Math.min(.05,(t-last)/1000||0);last=t;
      if(screen==='game'&&engine){
        const frame=input.read(selectedMode==='local');
        if(frame.pausePressed)pause();
        else{
          engine.update(slow&&selectedMode==='training'?dt*.5:dt,frame);
          advance();updateHUD();
        }
      }else{
        const action=input.menu();
        if(action)navigate(action);
      }
      draw(engine,screen);requestAnimationFrame(tick);
    }
    apply(false);show('title');requestAnimationFrame(tick);
  }
}
