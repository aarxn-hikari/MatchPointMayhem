/// <reference path="../core/Engine.ts" />
declare const MPM_SPRITES: Record<string,string>;
namespace MPMStandalone {
  const W=1280,H=720,$=(id:string)=>document.getElementById(id)!;
  const canvas=$('court') as HTMLCanvasElement,ctx=canvas.getContext('2d',{alpha:false})!;
  const images:Record<string,HTMLImageElement>={};
  let engine:MPM.GameEngine|null=null,keys=new Set<string>(),oldKeys=new Set<string>(),oldPads:boolean[][]=[];
  let screen='title',selectedChar='rex',mode:MPM.RunMode='tour',last=0,currentShot:MPM.ShotType='drive',p2Shot:MPM.ShotType='drive';
  let audio:AudioContext|null=null,muted=false,lastSfx=0;
  const clamp=(n:number,a:number,b:number)=>Math.max(a,Math.min(b,n));
  const lerp=(a:number,b:number,t:number)=>a+(b-a)*t;
  function boot(){canvas.width=W;canvas.height=H;ctx.imageSmoothingEnabled=false;
    for(const [k,url] of Object.entries(MPM_SPRITES)){const im=new Image();im.src=url;images[k]=im;}
    window.addEventListener('keydown',e=>{if(['Space','ArrowUp','ArrowDown','ArrowLeft','ArrowRight'].includes(e.code))e.preventDefault();keys.add(e.code);if(e.code==='Escape')show(screen==='pause'?'game':'pause');},{passive:false});window.addEventListener('keyup',e=>keys.delete(e.code));window.addEventListener('blur',()=>keys.clear());window.addEventListener('mpm:sfx',e=>sfx((e as CustomEvent).detail));
    $('btn-start').onclick=()=>{mode='tour';show('select')};$('btn-exhibition').onclick=()=>{mode='exhibition';show('select')};$('btn-training').onclick=()=>startGame('training');$('btn-local').onclick=()=>{mode='local';show('select')};$('btn-back').onclick=()=>show('title');$('btn-play').onclick=()=>startGame(mode);$('btn-resume').onclick=()=>show('game');$('btn-exit-pause').onclick=()=>{engine=null;show('title')};$('btn-retry').onclick=()=>{engine?.retryMatch();show('game')};$('btn-continue').onclick=()=>{engine?.continueAfterLoss();show('game')};$('btn-rematch').onclick=()=>startGame(mode);$('btn-home').onclick=()=>{engine=null;show('title')};$('btn-menu').onclick=()=>{engine=null;show('title')};$('btn-mute').onclick=()=>{muted=!muted;$('btn-mute').textContent=muted?'SOUND OFF':'SOUND ON'};
    buildCharacters();show('title');requestAnimationFrame(frame);
  }
  function buildCharacters(){const root=$('character-grid');root.innerHTML='';for(const c of MPM.CHARACTERS){const locked=!['rex','coco','titan'].includes(c.id);const b=document.createElement('button');b.className='character-card'+(locked?' locked':'')+(c.id===selectedChar?' selected':'');b.disabled=locked;b.innerHTML=`<div class="character-art">${Motion.portrait(MPM_SPRITES[c.id])}</div><div class="character-copy"><strong>${c.name}</strong><small>${c.title}</small><p>${locked?c.unlock:c.description}</p><span>SPD ${Math.round(c.speed*100)} · PWR ${Math.round(c.power*100)}</span></div>`;b.onclick=()=>{selectedChar=c.id;buildCharacters()};root.appendChild(b);}$('selected-character-name').textContent=MPM.CHARACTERS.find(c=>c.id===selectedChar)?.name||'REX';$('selected-mode-name').textContent=mode==='local'?'LOCAL VERSUS':mode==='exhibition'?'EXHIBITION':mode==='training'?'TRAINING':'ROGUE TOUR';}
  function startGame(m:MPM.RunMode){mode=m;engine=new MPM.GameEngine(Date.now(),m,selectedChar);show('game');warmAudio();}
  function show(next:string){screen=next;document.querySelectorAll<HTMLElement>('.screen').forEach(e=>e.classList.add('hidden'));const map:Record<string,string>={title:'screen-title',select:'screen-select',game:'screen-game',draft:'screen-draft',lost:'screen-lost',over:'screen-over',pause:'screen-pause',exhibitionEnd:'screen-exhibition-end'};$(map[next]||'screen-title').classList.remove('hidden');if(next==='select')buildCharacters();}
  function frame(t:number){const dt=Math.min(.05,(t-last)/1000||0);last=t;if(screen==='game'&&engine){const f=readInput(engine.stateView.mode==='local');if(f.pausePressed)show('pause');else{engine.update(dt,f);const p=engine.stateView.phase;if(p==='draft')showDraft();else if(p==='matchLost')showLoss();else if(p==='runOver')showOver(false);else if(p==='matchWon'&&mode==='tour')showOver(true);else if(p==='matchWon'&&mode!=='tour')showExhibitionEnd();updateHUD();}}render();requestAnimationFrame(frame);}
  function readInput(local:boolean):MPM.InputFrame{
    const pads=navigator.getGamepads?Array.from(navigator.getGamepads()):[];
    const read=(i:number,pad:Gamepad|null,k:Record<string,string>,prev:boolean[])=>{const key=(v:string)=>!!v&&keys.has(v),kp=(v:string)=>key(v)&&!oldKeys.has(v),axis=(n:number)=>pad?.axes[n]||0,btn=(n:number)=>!!pad?.buttons[n]?.pressed,dz=(v:number)=>Math.abs(v)<.18?0:v;
      const mx=dz(axis(0))+Number(key(k.r))-Number(key(k.l)),my=dz(axis(1))+Number(key(k.d))-Number(key(k.u)),ax=dz(axis(2))+Number(key(k.ar))-Number(key(k.al)),ay=dz(axis(3))+Number(key(k.ad))-Number(key(k.au));
      const drive=key(k.a)||btn(0),slice=key(k.b)||btn(1),lob=key(k.x)||btn(2),pa=kp(k.a)||(btn(0)&&!prev[0]),pb=kp(k.b)||(btn(1)&&!prev[1]),px=kp(k.x)||(btn(2)&&!prev[2]);let shot=i===0?currentShot:p2Shot;if(pa)shot='drive';else if(pb)shot='slice';else if(px)shot='lob';if(i===0)currentShot=shot;else p2Shot=shot;
      const was=prev[0]||prev[1]||prev[2]||oldKeys.has(k.a)||oldKeys.has(k.b)||oldKeys.has(k.x),held=drive||slice||lob;oldPads[i]=pad?[...pad.buttons].map(x=>x.pressed):[];
      return {moveX:clamp(mx,-1,1),moveY:clamp(my,-1,1),aimX:clamp(ax,-1,1),aimY:clamp(ay,-1,1),shot,shotPressed:pa||pb||px,shotHeld:held,shotReleased:was&&!held,dash:btn(4)||key(k.dash),dashPressed:kp(k.dash)||(btn(4)&&!prev[4]),specialPressed:kp(k.special)||(btn(5)&&!prev[5]),abilityPressed:kp(k.ability)||(btn(3)&&!prev[3]),pausePressed:kp(k.pause)||(btn(9)&&!prev[9])};};
    const a=read(0,pads[0]||null,{u:'KeyW',d:'KeyS',l:'KeyA',r:'KeyD',au:'KeyT',ad:'KeyG',al:'KeyF',ar:'KeyH',a:'KeyJ',b:'KeyK',x:'KeyL',dash:'ShiftLeft',special:'Space',ability:'KeyE',pause:'Escape'},oldPads[0]||[]);
    const b=local?read(1,pads[1]||null,{u:'ArrowUp',d:'ArrowDown',l:'ArrowLeft',r:'ArrowRight',au:'Numpad8',ad:'Numpad5',al:'Numpad4',ar:'Numpad6',a:'Numpad1',b:'Numpad2',x:'Numpad3',dash:'Numpad0',special:'Numpad9',ability:'Numpad7',pause:''},oldPads[1]||[]):undefined;
    oldKeys=new Set(keys);return {...a,second:b};
  }
  function showDraft(){if(!engine)return;const s=engine.stateView,root=$('reward-cards');root.innerHTML='';for(const it of s.draft){const b=document.createElement('button');b.className='reward-card '+it.rarity.toLowerCase();b.innerHTML=`<span class="rarity">${it.rarity} · ${it.slot.toUpperCase()}</span><div class="item-icon">${icon(it.icon)}</div><strong>${it.name}</strong><p>${it.description}</p><span class="card-action">TAKE ITEM →</span>`;b.onclick=()=>{engine?.chooseDraft(it.id);show('game')};root.appendChild(b);}$('draft-coins').textContent=String(s.run.coins);$('draft-lives').textContent=String(s.run.lives);show('draft');}
  function showLoss(){if(!engine)return;const s=engine.stateView;$('loss-message').textContent=`${s.rivalName} took the match. ${s.run.lives} lives remain. A rematch keeps the first lost life; losing again costs another.`;show('lost');}
  function showOver(champion=false){if(!engine)return;const s=engine.stateView;const h=document.querySelector('#screen-over .logo');if(h)h.textContent=champion?'TOUR CHAMPION!':'RUN OVER';$('run-summary').textContent=`${s.run.wins} matches won · ${s.run.coins} coins · ${champion?'All three circuits conquered.':`Circuit ${Math.min(3,s.run.circuit+1)} reached.`}`;show('over');}
  function showExhibitionEnd(){if(!engine)return;$('exhibition-title').textContent=engine.stateView.matchResult==='player'?'VICTORY!':'MATCH OVER';$('exhibition-copy').textContent=engine.stateView.matchResult==='player'?'You took the court. Run it back?':'The rival takes this one. Run it back?';show('exhibitionEnd');}
  function updateHUD(){if(!engine)return;const s=engine.stateView,sc=s.score,p=s.player;$('hud-player').textContent=s.playerCharacter.name;$('hud-rival').textContent=s.rivalName;$('hud-player-sets').textContent=String(sc.sets.player);$('hud-rival-sets').textContent=String(sc.sets.rival);$('hud-player-games').textContent=String(sc.games.player);$('hud-rival-games').textContent=String(sc.games.rival);$('hud-player-points').textContent=MPM.scoreLabel(sc.points.player,sc.points.rival,sc.tiebreak);$('hud-rival-points').textContent=MPM.scoreLabel(sc.points.rival,sc.points.player,sc.tiebreak);$('stamina-fill').style.width=`${p.stamina}%`;$('hype-fill').style.width=`${p.hype}%`;$('stamina-number').textContent=`${Math.round(p.stamina)}%`;$('hype-number').textContent=`${Math.round(p.hype)}%`;$('hud-lives').textContent=String(s.run.lives);$('hud-coins').textContent=String(s.run.coins);$('hud-circuit').textContent=`CIRCUIT ${s.run.circuit+1} · NODE ${Math.min(6,s.run.node+1)}/6`;$('hud-court').textContent=s.court.name;$('hud-modifier').textContent=s.modifier;$('status-message').textContent=s.messageTimer>0?s.message:'';$('toast').textContent=s.toastTimer>0?s.toast:'';$('ability-indicator').textContent=p.abilityCooldown>0?`ABILITY ${p.abilityCooldown.toFixed(1)}s`:'ABILITY READY';$('special-indicator').textContent=p.hype>=100?'HYPE SHOT READY':'BUILD HYPE';$('build-indicator').textContent=s.run.items.slice(-4).map(i=>i.name).join(' · ')||'NO GEAR YET';$('rally-indicator').textContent=`RALLY × ${s.rallyHits}`;}
  function icon(n:string){return Motion.item(MPM_SPRITES.items,n);}
  function render(){ctx.setTransform(1,0,0,1,0,0);ctx.clearRect(0,0,W,H);if(engine&&screen!=='title'&&screen!=='select')drawWorld(engine.stateView);else drawMenuBackdrop();}
  const project=Motion.project;
  function poly(pts:{x:number;y:number}[],fill:string,stroke?:string,w=2){ctx.beginPath();pts.forEach((p,i)=>i?ctx.lineTo(p.x,p.y):ctx.moveTo(p.x,p.y));ctx.closePath();ctx.fillStyle=fill;ctx.fill();if(stroke){ctx.strokeStyle=stroke;ctx.lineWidth=w;ctx.stroke();}}
  function ln(a:{x:number;y:number},b:{x:number;y:number},c:string,w=2){ctx.beginPath();ctx.moveTo(a.x,a.y);ctx.lineTo(b.x,b.y);ctx.strokeStyle=c;ctx.lineWidth=w;ctx.stroke();}
  function drawMenuBackdrop(){ctx.fillStyle='#15142b';ctx.fillRect(0,0,W,H);drawStadium();}
  let visualTime=0;
  function tile(key:string,index:number,x:number,y:number,size:number,flip=false){
    const im=images[key],n=key==='stands'?4:8;
    if(!im?.naturalWidth)return;
    ctx.save();ctx.translate(x,y);if(flip)ctx.scale(-1,1);
    ctx.drawImage(im,index%n*96,Math.floor(index/n)*96,96,96,-size/2,-size,size,size);
    ctx.restore();
  }
  function drawStadium(){
    if(screen!=='pause')visualTime=performance.now()/1000;
    if(images.arena?.naturalWidth)ctx.drawImage(images.arena,0,0,W,H);
    for(const v of Motion.crowd(visualTime,engine?.stateView.phase==='pointPause')){
      tile('stands',v.index,v.x,v.y,v.size,v.flip);
    }
  }
  function drawWorld(s:MPM.EngineState){drawStadium();const c=s.court;poly([project(-4.8,0),project(4.8,0),project(4.8,24),project(-4.8,24)],hex(c.base),'#f7e4c1',5);
    for(let y=0;y<24;y+=1.5)for(let x=-4.5;x<4.5;x+=1.5){const a=project(x,y),b=project(x+1.5,y+1.5);ctx.fillStyle=(Math.floor(y/1.5+((x+4.5)/1.5))%2===0)?'rgba(255,255,255,.04)':'rgba(0,0,0,.035)';ctx.fillRect(a.x,a.y,b.x-a.x,b.y-a.y);}
    const L=hex(c.line),cl=(x:number,y:number,X:number,Y:number,w=3)=>ln(project(x,y),project(X,Y),L,w);cl(-4,1,4,1);cl(-4,23,4,23,4);cl(-4,1,-4,23);cl(4,1,4,23);cl(-4,6,4,6,2);cl(-4,18,4,18,2);cl(0,6,0,18,2);cl(-4,12,4,12,3);for(let i=0;i<20;i++){const p=project(-4.9+i*.515,24);ctx.fillStyle=hex(c.accent);ctx.fillRect(p.x-3,p.y+10,6,4);}
    drawObjects(s);
    drawFighter(s.rival,s.rivalCharacter,true);drawNet();drawMarker(s.ball);drawFighter(s.player,s.playerCharacter,false);drawBall(s.ball);if(s.secondBall)drawBall(s.secondBall);drawParticles(s.particles);
    if(s.modifier==='NIGHT MATCH'){ctx.fillStyle='rgba(8,12,40,.2)';ctx.fillRect(0,0,W,H);const p=project(s.ball.x,s.ball.y,s.ball.z),g=ctx.createRadialGradient(p.x,p.y,25,p.x,p.y,220);g.addColorStop(0,'rgba(255,255,220,.22)');g.addColorStop(1,'rgba(10,12,40,0)');ctx.fillStyle=g;ctx.fillRect(0,0,W,H);}if(s.flash>0){ctx.fillStyle=`rgba(255,255,255,${s.flash*.25})`;ctx.fillRect(0,0,W,H);}}
  function drawNet(){
    const y=Math.round(project(0,12).y);
    ctx.fillStyle='#14154366';ctx.fillRect(305,y-49,670,49);
    ctx.fillStyle='#0d123b99';
    for(let x=305;x<=975;x+=10)ctx.fillRect(x,y-50,3,50);
    for(let k=0;k<7;k++)ctx.fillRect(305,y-48+8*k,670,3);
    ctx.fillStyle='#fff5eb';ctx.fillRect(305,y-53,670,7);
    for(const x of [305,975]){ctx.fillStyle='#171333';ctx.fillRect(x-10,y-58,20,63);ctx.fillStyle='#998bc9';ctx.fillRect(x-6,y-54,10,55)}
  }
  function drawObjects(s:MPM.EngineState){for(const o of s.objects){if(!o.active)continue;const p=project(o.x,o.y);ctx.save();ctx.translate(p.x,p.y);if(o.kind==='bumper'){ctx.fillStyle='#1b183a';ctx.beginPath();ctx.ellipse(0,0,22,10,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffd46e';ctx.lineWidth=5;ctx.stroke();}else if(o.kind==='crate'){ctx.fillStyle='#b87535';ctx.fillRect(-13,-22,26,25);ctx.strokeStyle='#ffdb85';ctx.lineWidth=3;ctx.strokeRect(-13,-22,26,25);ln({x:-10,y:-18},{x:10,y:0},'#6c3e35',3);ln({x:10,y:-18},{x:-10,y:0},'#6c3e35',3);}else if(o.kind==='trampoline'){ctx.fillStyle='#1d2341';ctx.beginPath();ctx.ellipse(0,0,26,11,0,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#58e6e4';ctx.lineWidth=5;ctx.stroke();}else{ctx.fillStyle='#e74943';ctx.beginPath();ctx.arc(0,0,22,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#ffb05b';ctx.lineWidth=4;ctx.stroke();}ctx.restore();}}
  function drawFighter(f:MPM.Fighter,c:MPM.CharacterDef,far:boolean){
    if(!engine)return;
    const v=Motion.pose(engine.stateView,f,c,visualTime);
    ctx.save();ctx.beginPath();ctx.ellipse(v.x,v.ground,v.size*.31,v.size*.06,0,0,2*Math.PI);
    ctx.fillStyle='rgba(16,14,54,.42)';ctx.fill();
    if(!far){ctx.strokeStyle='#a7faff';ctx.lineWidth=3;ctx.stroke()}
    if(f.frozen>0)ctx.filter='brightness(1.5) saturate(.35)';
    if(v.dash){
      for(let i=3;i>0;i--){ctx.globalAlpha=.48/i;tile(c.id,v.index,v.x-i*v.dash*19,v.y,v.size,v.flip)}
      ctx.globalAlpha=1;
    }
    tile(c.id,v.index,v.x,v.y,v.size,v.flip);ctx.restore();
  }
  function drawMarker(b:MPM.BallState){if(!((b.lastHitter==='player'&&b.y<12)||(b.lastHitter==='rival'&&b.y>12)))return;const t=(b.vz+Math.sqrt(Math.max(0,b.vz*b.vz+18*b.z)))/18,p=project(clamp(b.x+b.vx*t,-4.4,4.4),clamp(b.y+b.vy*t,.2,23.8));ctx.save();ctx.globalAlpha=.78;ctx.strokeStyle='#fff0a5';ctx.lineWidth=2;ctx.setLineDash([5,5]);ctx.beginPath();ctx.ellipse(p.x,p.y,16,7,0,0,Math.PI*2);ctx.stroke();ctx.setLineDash([]);ln({x:p.x-10,y:p.y},{x:p.x+10,y:p.y},'#fff0a5',2);ln({x:p.x,y:p.y-7},{x:p.x,y:p.y+7},'#fff0a5',2);ctx.restore();}
  function drawBall(b:MPM.BallState){const ground=project(b.x,b.y),p=project(b.x,b.y,b.z);ctx.fillStyle='rgba(7,8,23,.45)';ctx.beginPath();ctx.ellipse(ground.x,ground.y,7,4,0,0,Math.PI*2);ctx.fill();for(let i=0;i<b.trail.length;i++){const tr=b.trail[i],q=project(tr.x,tr.y,tr.z);ctx.globalAlpha=i/b.trail.length*.48;ctx.fillStyle=b.fire?'#ff844a':'#e7ff84';ctx.beginPath();ctx.arc(q.x,q.y,2+i*.32,0,Math.PI*2);ctx.fill();}ctx.globalAlpha=1;ctx.fillStyle=b.fire?'#ff7b39':'#d9ff5b';ctx.beginPath();ctx.arc(p.x,p.y,7,0,Math.PI*2);ctx.fill();ctx.strokeStyle='#fff8c9';ctx.lineWidth=2;ctx.stroke();ctx.fillStyle='#fff';ctx.fillRect(p.x-2,p.y-2,3,3);if(b.z>2){ctx.strokeStyle=b.fire?'#ff9d5a':'#fff0a7';ctx.beginPath();ctx.arc(p.x,p.y,12+Math.sin(performance.now()/40)*2,0,Math.PI*2);ctx.stroke();}}
  function drawParticles(ps:MPM.Particle[]){for(const p of ps){const q=project(p.x,p.y,p.z);ctx.globalAlpha=clamp(p.life/p.maxLife,0,1);ctx.fillStyle=hex(p.color);if(p.kind==='ring'){ctx.strokeStyle=hex(p.color);ctx.beginPath();ctx.arc(q.x,q.y,p.size*5,0,Math.PI*2);ctx.stroke();}else if(p.kind==='star'){ctx.font=`bold ${p.size*6}px monospace`;ctx.fillText('✦',q.x,q.y);}else ctx.fillRect(q.x-p.size/2,q.y-p.size/2,p.size,p.size);}ctx.globalAlpha=1;}
  function hex(n:number){return '#'+(n>>>0).toString(16).padStart(6,'0').slice(-6);}
  function warmAudio(){if(!audio){const C=window.AudioContext||((window as any).webkitAudioContext as typeof AudioContext);if(C)audio=new C();}audio?.resume();}
  function sfx(kind:string){if(muted||!audio)return;const now=audio.currentTime;if(now-lastSfx<.045)return;lastSfx=now;const o=audio.createOscillator(),g=audio.createGain();o.connect(g);g.connect(audio.destination);const freq=kind==='perfect'?880:kind==='special'?520:kind==='win'?990:kind==='loss'?160:kind==='rival'?260:430;o.type=kind==='perfect'?'triangle':'square';o.frequency.setValueAtTime(freq,now);o.frequency.exponentialRampToValueAtTime(freq*(kind==='perfect'?1.7:.64),now+.11);g.gain.setValueAtTime(.055,now);g.gain.exponentialRampToValueAtTime(.001,now+.14);o.start(now);o.stop(now+.15);}
  boot();
}
