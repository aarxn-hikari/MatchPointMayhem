// Acceptance checks use the same namespace bundle that ships to browsers.
// Test fixtures may seed live state or call internal adjudication functions.
// No DOM shell or graphics device is needed for the simulation checks.
const fs = require('node:fs');
const path = require('node:path');
const vm = require('node:vm');
const assert = require('node:assert/strict');
const { test } = require('node:test');
const source = fs.readFileSync(process.argv[2] || path.resolve(__dirname, '../public/core.js'), 'utf8');
const scope = vm.createContext({});
vm.runInContext(source, scope);
const { MPM, Motion } = scope;
const zero = {moveX:0, moveY:0, aimX:0, aimY:0};
function engine(mode='local', seed=174){
  const e = new MPM.GameEngine(seed,mode,'rex');
  e.stateView.objects=[];
  e.stateView.modifier='NIGHT MATCH';
  return e;
}
function score(e,side){
  e.stateView.phase='rally';
  e.awardPoint(side,'TEST');
}
function ticks(e,n,input={}){
  for(let i=0;i<n;i++) e.update(1/60,{...zero,second:zero,...input});
}
function incoming(e,side='player',height=1.1){
  const s=e.stateView,f=s[side];
  s.phase='rally';
  Object.assign(s.ball,{lastHitter:side==='player'?'rival':'player',
    x:f.x,y:f.y,z:height,vx:0,vy:side==='player'?12:-12,vz:-2,bounces:0});
}
function stroke(e,shot='drive',aim=0,side='player'){
  incoming(e,side);
  e.attemptHit(e.stateView[side],shot,.53,aim,0);
}
test('a five-point game starts the next service game on the first side',()=>{
  const e=engine('tour');
  for(const side of ['player','rival','player','player','player'])score(e,side);
  const sc=e.stateView.score;
  assert.equal(sc.games.player,1);
  assert.equal(sc.server,'rival');
  assert.equal(sc.serviceSide,0);
});
test('tiebreak changes ends of service and requires a two-point lead',()=>{
  const e=engine('tour'),s=e.stateView,sc=s.score;
  for(let i=0;i<6;i++)for(let p=0;p<4;p++)score(e,i%2?'rival':'player');
  assert.equal(sc.tiebreak,true);
  const opener=sc.server;
  for(let i=0;i<16;i++)score(e,i%2?'rival':'player');
  score(e,'player');
  assert.equal(sc.sets.player,0);
  score(e,'player');
  assert.equal(sc.sets.player,1);
  assert.equal(sc.tiebreak,false);
  assert.notEqual(sc.server,opener);
  assert.equal(sc.tb.player+sc.tb.rival,0);
});
test('boss match requires three full sets with no early draft',()=>{
  const e=engine('tour'),s=e.stateView;
  e.startMatch('boss');
  assert.equal(s.score.gamesToWin,6);
  for(let i=0;i<72;i++){
    assert.equal(s.matchResult,null,'premature match result at point '+i);
    score(e,'player');
  }
  assert.equal(s.score.sets.player,3);
  assert.equal(s.matchResult,'player');
});
test('a legal first bounce remains a winner when it leaves the runoff',()=>{
  for(const side of ['player','rival']){
    const e=engine(),s=e.stateView;
    s.phase='rally';
    const sign=side==='player'?-1:1;
    Object.assign(s.ball,{x:0,y:12+sign*10.6,z:.01,vy:18*sign,vx:0,vz:-3,lastHitter:side});
    ticks(e,1);
    assert.equal(s.ball.bounces,1);
    assert.equal(s.phase,'rally');
    ticks(e,18);
    assert.equal(s.pointWinner,side);
  }
});
test('net and wide groundstroke lose the point once, with no post-point Hype exploit',()=>{
  for(const b of [{x:0,y:12.15,z:.42,vy:-18},{x:4.35,y:5,z:.01,vy:0}]){
    const e=engine(),s=e.stateView;
    s.phase='rally';
    Object.assign(s.ball,b,{vx:0,vz:-2,lastHitter:'player'});
    ticks(e,1);
    assert.equal(s.pointWinner,'rival');
    s.player.hype=100;
    ticks(e,1,{specialPressed:true});
    assert.equal(s.phase,'pointPause');
    assert.equal(s.player.hype,100);
    assert.equal(s.score.points.rival,1);
  }
});
test('a perfect drive records one return and one perfect per human',()=>{
  for(const side of ['player','rival']){
    const e=engine(),s=e.stateView;
    stroke(e,'drive',0,side);
    assert.equal(s.ball.lastHitter,side);
    assert.equal(s[side].returns,1);
    assert.equal(s[side].perfects,1);
    assert.ok(s[side].hype>0);
    assert.equal(s.rallyHits,1);
    e.attemptHit(s[side],'drive',.5,0,0);
    assert.equal(s[side].returns,1,'self-return was legal');
  }
});
test('rival input is independent and idle stamina regenerates on both sides',()=>{
  const e=engine(),s=e.stateView;
  s.player.stamina=s.rival.stamina=40;
  const start=s.player.x;
  ticks(e,6,{second:{...zero,moveX:-1}});
  assert.equal(s.player.x,start);
  assert.ok(s.rival.stamina>40&&s.player.stamina>40);
  assert.ok(s.rival.vx<0);
});
test('dash covers more ground than running and diagonal movement is normalized',()=>{
  function distance(x,y,dash){
    const e=engine(),p=e.stateView.player,ox=p.x,oy=p.y;
    ticks(e,1,{moveX:x,moveY:y,dashPressed:dash});
    ticks(e,6,{moveX:x,moveY:y});
    return Math.hypot(p.x-ox,p.y-oy);
  }
  const run=distance(1,0,false);
  assert.ok(distance(1,0,true)>run*1.25);
  assert.ok(distance(1,-1,false)<=run*1.001);
});
test('input frequency does not change one second of movement and cooldown recovery',()=>{
  const replay=hz=>{
    const e=engine(),s=e.stateView;
    for(let i=0;i<hz;i++)e.update(1/hz,{...zero,moveX:.25,second:zero,dashPressed:i===0});
    return [s.player.x,s.player.stamina,s.player.dashCooldown];
  };
  const base=replay(60);
  for(const hz of [30,120,144])replay(hz).forEach((v,i)=>
    assert.ok(Math.abs(v-base[i])<1e-6, 'hz='+hz+' stat='+i+' '+v+' vs '+base[i]));
});
test('legal low-gravity serve bounces in the receiving half',()=>{
  const e=engine(),s=e.stateView;
  s.modifier='LOW GRAVITY';
  ticks(e,1,{shotPressed:true,shotHeld:true});
  ticks(e,32,{shotHeld:true});
  ticks(e,1,{shotReleased:true});
  assert.equal(s.phase,'rally');
  for(let i=0;i<180&&s.phase==='rally'&&!s.ball.bounces;i++)ticks(e,1);
  assert.equal(s.ball.bounces,1);
  assert.ok(s.ball.y>=.7 && s.ball.y<12);
  assert.equal(s.phase,'rally');
});
test('landing preview matches simulated first bounce and respects horizontal aim',()=>{
  for(const shot of ['drive','slice','lob']){
    const landings=[];
    for(const aim of [-.5,.5]){
      const e=engine(),s=e.stateView;
      s.player.x=0;
      stroke(e,shot,aim);
      const snapshot=JSON.stringify(s);
      const predicted=MPM.predictLanding(s);
      assert.equal(JSON.stringify(s),snapshot);
      assert.ok(predicted,shot);
      for(let i=0;i<160&&s.phase==='rally'&&!s.ball.bounces;i++)ticks(e,1);
      assert.equal(s.ball.bounces,1,shot+' must first clear the net');
      assert.equal(s.phase,'rally',shot+' landed outside');
      assert.ok(Math.hypot(s.ball.x-predicted.x,s.ball.y-predicted.y)<.5,shot);
      landings.push(s.ball.x);
    }
    assert.ok(landings[0]<landings[1]-1);
  }
});
test('identical seed and input trace yield identical full game state',()=>{
  function trace(seed){
    const e=new MPM.GameEngine(seed,'tour','rex');
    for(let i=0;i<900;i++){
      const n=i%85;
      e.update(1/60,{...zero,moveX:Math.sin(i*.02),aimX:Math.cos(i*.15),
        shotPressed:n===0,shotHeld:n<33,shotReleased:n===33,dashPressed:i%97===0});
      for(const v of [e.stateView.ball.x,e.stateView.ball.y,e.stateView.ball.z])assert.ok(Number.isFinite(v));
    }
    return JSON.stringify(e.stateView);
  }
  assert.equal(trace(327),trace(327));
});
test('death, rematch and victory do not double-charge or restore lives',()=>{
  const e=engine('tour'),s=e.stateView;
  e.finishMatch('rival');
  assert.equal(s.run.lives,2);
  e.retryMatch();assert.equal(s.run.lives,2);
  e.finishMatch('rival');assert.equal(s.run.lives,1);
  e.retryMatch();assert.equal(s.run.lives,1);
  e.finishMatch('player');assert.equal(s.run.lives,1);
});
test('draft cannot be redeemed twice by stale UI actions',()=>{
  const e=engine('tour'),s=e.stateView;
  e.finishMatch('player');
  const id=s.draft[0].id;
  e.chooseDraft(id);
  const after=JSON.stringify(s);
  e.chooseDraft(id);
  assert.equal(JSON.stringify(s)===after,true);
});
test('depleted item pool terminates with three distinct legal choices',()=>{
  const e=engine('tour'),s=e.stateView;
  s.run.items=MPM.ITEMS.filter(i=>i.rarity!=='Cursed'&&i.slot!=='consumable').slice(1);
  // Bound the old rejection loop so a broken draft cannot hang CI.
  vm.runInNewContext("e.finishMatch('player')",{e},{timeout:500});
  assert.equal(s.draft.length,3);
  assert.equal(new Set(s.draft.map(i=>i.id)).size,3);
  assert.ok(s.draft.every(i=>i.rarity!=='Cursed'));
});
test('item IDs, rarity and reachable three-tag synergy',()=>{
  assert.equal(new Set(MPM.ITEMS.map(i=>i.id)).size,MPM.ITEMS.length);
  for(const i of MPM.ITEMS){
    assert.ok(['Common','Rare','Epic','Legendary','Cursed'].includes(i.rarity));
    assert.ok(i.cost>=0 && Number.isFinite(i.value) && i.tags.length>0);
  }
  const kit=['power-racket','fire-ball','rally-cap'].map(id=>MPM.ITEMS.find(i=>i.id===id));
  const power=items=>MPM.statsForBuild(items,MPM.CHARACTERS[0]).power;
  const additive=kit.reduce((n,it)=>n+power([it])-power([]),power([]));
  assert.ok(power(kit)>additive);
});
test('motion and stadium sampling cannot alter simulation state or return invalid cells',()=>{
  const e=engine(),s=e.stateView;
  const before=JSON.stringify(s);
  for(const c of MPM.CHARACTERS)for(const f of [s.player,s.rival]){
    for(let i=0;i<120;i++){
      const pose=Motion.pose(s,f,c,i/60);
      assert.ok(Number.isInteger(pose.index)&&pose.index>=0&&pose.index<64);
      assert.equal(pose.index>=32,f===s.player);
    }
  }
  for(let i=0;i<100;i++)for(const v of Motion.crowd(i/10,i%2===0))
    assert.ok(v.index>=0&&v.index<16);
  assert.equal(JSON.stringify(s),before);
});

// The input adapter consumes browser-shaped records, without requiring USB hardware.
function controller(index){
  return {index,id:'test-'+index,connected:true,axes:[0,0,0,0],
    buttons:Array.from({length:17},()=>({pressed:false}))};
}
function inputFixture(...pads){
  const handlers = new Map();
  const window={
    addEventListener(type,fn){handlers.set(type,fn)},
    removeEventListener(type,fn){if(handlers.get(type)===fn)handlers.delete(type)}
  };
  const inputs=vm.createContext({window,navigator:{getGamepads:()=>pads}});
  vm.runInContext(source,inputs);
  const manager=new inputs.ArcadeUI.InputManager();
  manager.attach();
  const send=(kind,code)=>handlers.get(kind)({code,repeat:false,preventDefault(){}});
  manager.menu();
  manager.transition();
  return {manager,pads,handlers,send};
}
test('controller edges, single-stick aim, two pads, hot unplug and held-menu suppression',()=>{
  const a=controller(0),b=controller(2),{manager,pads,handlers}=inputFixture(a,null,b);
  a.axes=[.55,-.1,-.75,.8];
  b.axes=[-.6,.7,1,0];
  a.buttons[0].pressed=true;
  b.buttons[1].pressed=true;
  let frame=manager.read(true);
  assert.equal(frame.moveY,0);assert.ok(frame.moveX>0&&frame.aimX===frame.moveX&&frame.aimY===0);
  assert.ok(frame.second.moveX<0&&frame.second.moveY>0&&frame.second.aimX===frame.second.moveX&&frame.second.aimY===frame.second.moveY);
  assert.equal(frame.shot,'drive');assert.equal(frame.second.shot,'slice');
  assert.ok(frame.shotPressed&&frame.second.shotPressed);
  frame=manager.read(true);
  assert.ok(!frame.shotPressed&&frame.shotHeld&&frame.second.shotHeld);
  a.buttons[0].pressed=false;frame=manager.read(true);
  assert.ok(frame.shotReleased&&!frame.second.shotReleased);
  pads[2]=null;
  frame=manager.read(true);
  assert.ok(frame.pausePressed&&!frame.shotReleased&&!frame.second?.shotReleased);
  b.buttons[1].pressed=false;pads[2]=b;
  manager.menu();
  a.axes.fill(0);b.axes.fill(0);manager.menu();
  b.buttons[0].pressed=true;
  assert.equal(manager.menu(),'accept');
  manager.transition();
  frame=manager.read(true);
  assert.ok(!frame.shotPressed&&!frame.second.shotPressed);
  b.buttons[0].pressed=false;
  frame=manager.read(true);
  assert.ok(!frame.second.shotReleased);
  b.buttons[9].pressed=true;
  assert.ok(manager.read(true).pausePressed);
  manager.detach();
  assert.equal(handlers.size,0);
});
test('keyboard plus pad, tap capture, conflict-free remapping, toggle-charge and blur',()=>{
  const a=controller(0),{manager,send}=inputFixture(a);
  a.buttons[2].pressed=true;
  send('keydown','KeyJ');send('keyup','KeyJ');
  let frame=manager.read(true);
  assert.ok(frame.shotPressed&&frame.shotReleased);
  assert.ok(frame.second.shotHeld&&frame.second.shot==='lob');
  a.buttons[2].pressed=false;manager.read(true);
  assert.equal(manager.remap(0,'drive','Escape'),false);
  assert.equal(manager.remap(0,'drive','KeyK'),true);
  assert.equal(manager.bindings[0].slice,'KeyJ');
  manager.toggleCharge=true;
  send('keydown','KeyK');frame=manager.read(true);
  assert.ok(frame.shotPressed&&frame.shot==='drive'&&frame.shotHeld);
  send('keyup','KeyK');assert.ok(manager.read(true).shotHeld);
  send('keydown','KeyK');assert.ok(manager.read(true).shotReleased);
  send('blur');
  frame=manager.read(true);
  assert.ok(!frame.shotHeld&&!frame.shotReleased);
  manager.detach();
});
test('draft, shop and route commands validate cost and phase before mutating state',()=>{
  const e=engine('tour'),s=e.stateView;
  e.finishMatch('player');
  e.chooseDraft(s.draft[0].id);
  assert.equal(s.phase,'route');
  assert.equal(e.chooseRoute('qa-invalid-id'),false);
  const opts=e.routeChoices();
  assert.ok(opts.length>=2);
  assert.equal(JSON.stringify(opts),JSON.stringify(e.routeChoices()));
  const stock=e.shopStock();
  assert.ok(stock.length>0);
  const offer=stock.find(i=>i.cost>0&&!MPM.replacements(s.run,i).length);
  assert.ok(offer,'expected affordable non-replacement option with empty build');
  s.run.coins=0;
  assert.equal(e.buyItem(offer.id),false);
  s.run.coins=offer.cost;
  assert.equal(e.buyItem(offer.id),true);
  assert.equal(s.run.coins,0);
  assert.equal(e.buyItem('qa-invalid-id'),false);
  const free=opts.find(o=>o.cost===0);
  assert.ok(free);
  assert.equal(e.chooseRoute(free.id),true);
  assert.equal(e.chooseRoute(free.id),false);
  assert.equal(e.buyItem(offer.id),false);
});
test('three circuits can be completed with slot limits and no stale shop actions',()=>{
  function complete(){
    const e=engine('tour'),s=e.stateView,log=[];
    for(let i=0;i<18;i++){
      assert.equal(s.phase,'serve');
      assert.equal(s.run.circuit,Math.floor(i/6));
      assert.equal(s.run.node,i%6);
      if(i%6===5)assert.equal(s.matchType,'boss');
      e.finishMatch('player');
      if(s.phase==='draft'){
        assert.equal(s.draft.length,3);
        const item=s.draft[0],replace=MPM.replacements(s.run,item);
        log.push([s.run.circuit,s.run.node,item.id]);
        e.chooseDraft(item.id,replace[0]?.id);
      }
      for(const slot of ['racket','shoes','ball']){
        assert.ok(s.run.items.filter(it=>it.slot===slot).length<=1);
      }
      if(i===17)break;
      assert.equal(s.phase,'route');
      const option=e.routeChoices().find(o=>o.cost===0);
      assert.ok(option);assert.equal(e.chooseRoute(option.id),true);
    }
    assert.equal(s.phase,'matchWon');
    return JSON.stringify(log);
  }
  assert.equal(complete(),complete());
});
test('a lost last boss cannot be bypassed for championship credit',()=>{
  const e=engine('tour'),s=e.stateView;
  s.run.circuit=2;s.run.node=5;e.startMatch('boss');
  e.finishMatch('rival');
  e.continueAfterLoss();
  assert.notEqual(s.phase,'matchWon');
});

test('single-slot gear, charm stacking, expanded capacity and illegal swaps',()=>{
  const r=engine('tour').stateView.run;
  const byId=id=>MPM.ITEMS.find(i=>i.id===id);
  assert.ok(MPM.equip(r,byId('wooden')));
  assert.equal(MPM.equip(r,byId('power-racket')),false);
  assert.equal(MPM.equip(r,byId('power-racket'),'sneakers'),false);
  assert.equal(r.items[0].id,'wooden');
  assert.ok(MPM.equip(r,byId('power-racket'),'wooden'));
  for(let i=0;i<3;i++)assert.ok(MPM.equip(r,byId('sweatband')));
  assert.ok(MPM.buildBonuses(r.items).some(x=>x.includes('Crowd')));
  assert.equal(MPM.equip(r,byId('lucky-penny')),false);
  r.extraCharm=true;
  assert.ok(MPM.equip(r,byId('lucky-penny')));
  assert.equal(MPM.equip(r,byId('stage-fright')),false);
  assert.equal(r.items.length,5);
});
test('elite rewards include a non-common item while inspecting offers preserves match RNG',()=>{
  for(let seed=0;seed<80;seed++){
    const a=engine('tour',seed),b=engine('tour',seed);
    a.startMatch('elite');b.startMatch('elite');
    const choices=MPM.offers(a.stateView);
    assert.ok(choices.some(item=>['Rare','Epic','Legendary'].includes(item.rarity)));
    MPM.routes(a.stateView.run);MPM.offers(a.stateView,true);
    assert.equal(a.rng.next(),b.rng.next());
  }
});
test('reduced motion pins stadium activity and drops dash echoes',()=>{
  const s=engine().stateView,p=s.player;
  assert.equal(JSON.stringify(Motion.crowd(0,false,true)),JSON.stringify(Motion.crowd(12.34,true,true)));
  p.vx=7;p.dashUntil=p.animTime+.15;
  assert.ok(Motion.pose(s,p,s.playerCharacter,0).dash);
  assert.ok(!Motion.pose(s,p,s.playerCharacter,0,true).dash);
});

test('restored challenges unlock each character once and reject invalid saved IDs',()=>{
  const e=engine('tour'),s=e.stateView;
  e.restoreRoster(['missing','rex','rex'],{slices:19,net:9,pickups:24});
  assert.equal(s.run.unlocked.length,3);
  e.setCharacter('mimi');
  assert.equal(s.playerCharacter.id,'rex');
  stroke(e,'slice');
  assert.ok(s.run.unlocked.includes('mimi'));
  e.spawnPickup(0,0);
  e.spawnPickup(0,0);
  assert.ok(s.run.unlocked.includes('lucky'));
  s.player.y=14;
  score(e,'player');
  assert.ok(s.run.unlocked.includes('professor'));
  assert.equal(s.run.unlocked.length,6);
  e.setCharacter('mimi');
  assert.equal(s.playerCharacter.id,'mimi');
});
test('volley, smash and ground contact select the expected impact poses',()=>{
  for(const [y,z,kind] of [[14,1,'volley'],[14,3.2,'smash'],[20,1,'ground']]){
    const e=engine(),s=e.stateView,p=s.player;
    p.y=y;incoming(e,'player',z);
    e.attemptHit(p,'drive',.45,0,0);
    assert.equal(p.contactKind,kind);
    const pose=Motion.pose(s,p,s.playerCharacter,0);
    assert.equal(pose.step,2);
    assert.equal(pose.clip,kind==='smash'?'serve':'drive');
  }
});
test('shot effects give distinct trail colors and keep the ball in reduced motion',()=>{
  const colors=new Set();
  for(const shot of ['drive','lob','slice']){
    const e=engine(),s=e.stateView;
    stroke(e,shot);
    const b=s.ball;
    b.trail=Array.from({length:12},(_,i)=>({x:0,y:b.y+i/10,z:1}));
    const before=JSON.stringify(s);
    function render(reduced){
      const lines=[],ovals=[];
      Motion.ballFx({line:(...args)=>lines.push(args),oval:(...args)=>ovals.push(args)},s,b,.1,reduced);
      assert.ok([...lines,...ovals].flat().every(Number.isFinite));
      return {lines,ovals};
    }
    const normal=render(false),quiet=render(true);
    colors.add(normal.lines[0][5]);
    assert.ok(normal.lines.length>quiet.lines.length);
    assert.deepEqual(normal.ovals.slice(-3),quiet.ovals.slice(-3));
    assert.equal(JSON.stringify(s),before);
  }
  assert.equal(colors.size,3);
});

test('larger contact zone for both humans keeps Perfect, net and height restrictions',()=>{
  for(const side of ['player','rival'])for(const [dx,z,shot,ok] of [[2.9,1,'drive',true],[3.1,1,'drive',false],[2.5,3.5,'lob',true],[1,3.7,'slice',false],[2.7,5.1,'drive',true],[0,5.4,'drive',false]]){
    const e=engine(),s=e.stateView,f=s[side];
    s.phase='rally';
    Object.assign(s.ball,{x:f.x+dx*(side==='player'?s.playerCharacter:s.rivalCharacter).reach,y:f.y,z,lastHitter:side==='player'?'rival':'player'});
    f.charge=.45;f.chargeShot=shot;assert.equal(e.canReturn(side),ok);
    e.attemptHit(f,shot,.45,0,0);
    assert.equal(f.returns,Number(ok));assert.equal(f.perfects,0);
    f.recovery=0;Object.assign(f,{y:side==='player'?12.9:11.1});
    Object.assign(s.ball,{x:f.x,y:side==='player'?11.8:12.2,z:1,lastHitter:side==='player'?'rival':'player'});
    e.attemptHit(f,shot,.5,0,0);assert.equal(f.returns,Number(ok));
  }
});
test('early swing expires after six follow-up ticks and cancels on pause',()=>{
  for(const delay of [6,7,-1]){
    const e=engine(),s=e.stateView,p=s.player;s.phase='rally';
    Object.assign(s.ball,{x:p.x,y:p.y-3.5,z:1,lastHitter:'rival'});
    p.charge=.44;e.swingInput(p,{...zero,shotReleased:true},1/60);
    if(delay<0)e.cancelCharge();
    for(let i=1;i<delay;i++)e.swingInput(p,zero,1/60);
    s.ball.y=p.y-2.8;e.swingInput(p,zero,1/60);e.swingInput(p,zero,1/60);
    assert.equal(p.returns,Number(delay===6));
  }
});
