const {chromium}=require('playwright'),assert=require('node:assert/strict');
const {pathToFileURL}=require('node:url'),path=require('node:path');
(async()=>{
 const server=await (await import('vite')).preview({preview:{host:'127.0.0.1',open:false}});
 const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH,args:['--enable-unsafe-swiftshader']});
 try{
 for(const [name,url] of [['offline',pathToFileURL(path.resolve('dist/match-point-mayhem-offline.html')).href],['pixi',server.resolvedUrls.local[0]]]){
 const page=await browser.newPage({viewport:{width:1920,height:1080}});
 const errors=[];page.on('pageerror',e=>{errors.push(e.message);console.log(e.message)});
 page.setDefaultTimeout(7500);
 await page.addInitScript(()=>{
   window.pad={connected:true,index:0,id:'test',axes:[0,0,0,0],buttons:Array.from({length:17},()=>({pressed:false}))};
   Object.defineProperty(navigator,'getGamepads',{value:()=>[window.pad]});
 });
 const tap=async i=>{for(const pressed of [true,false])await page.evaluate(async a=>{
   pad.buttons[a.i].pressed=a.pressed;await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
 },{i,pressed})};
 const capture=async id=>{if(process.env.COURT_SHOTS)await page.screenshot({path:path.join(process.env.COURT_SHOTS,name+id+'.png')})};
 await page.goto(url);
 await page.waitForFunction(()=>document.activeElement.id==='btn-start');
 await page.waitForTimeout(450);
 await capture('title');
 await page.evaluate(()=>{MPM.GameEngine=class extends MPM.GameEngine{constructor(...args){super(...args);window.game=this}}});
 await tap(0);await capture('select');await tap(9);
 await page.waitForSelector('#screen-game:not(.hidden)');
 await page.evaluate(()=>{
   const s=game.stateView;
   s.objects=['bumper','trampoline','crate','lava'].map((kind,i)=>({kind,x:i*1.7-2.6,y:i*2+8,active:true,radius:.72,timer:1}));
   s.messageTimer=0;
 });
 await page.waitForTimeout(300);await capture('game');
 assert.deepEqual(await page.evaluate(()=>Motion.props(game.stateView,0,true).map(x=>x.index)),[20,22,21]);
 assert.ok(await page.evaluate(()=>{
   const colors=[];
   Motion.groundFx({oval(){},line(){},box(x,y,w,h,c){colors.push(c)}},game.stateView,0,true);
   return colors.includes(0xff5228);
 }));
 await tap(15);assert.match(await page.innerText('#pad-info'),/GEAR/);
 await tap(15);assert.match(await page.innerText('#pad-info'),/HYPE/);
 await tap(15);
 await page.evaluate(()=>{pad.axes=[.7,-.4,-1,1];pad.buttons[0].pressed=true});
 await page.waitForFunction(()=>game.stateView.serveCharge>.22);
 assert.deepEqual(await page.evaluate(()=>[game.stateView.player.aimX,game.stateView.player.aimY]),[.7,-.4]);
 assert.equal(await page.locator('.keycap.pressed').count(),2);
 await capture('serve');
 await page.evaluate(()=>{pad.buttons[0].pressed=false;pad.axes=[0,0,0,0]});
 await tap(9);await tap(15);
 assert.equal(await page.evaluate(()=>document.activeElement.id),'btn-options');
 await tap(0);await page.waitForSelector('#screen-settings:not(.hidden)');await tap(1);await tap(9);
 await page.waitForSelector('#screen-game:not(.hidden)');
 assert.deepEqual(errors,[]);
 console.log(name,'1080p single stick, HUD, four object types, pause and settings passed');
 await page.close();
 }
 }finally{await browser.close();await server.close()}
})();
