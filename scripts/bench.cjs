// Run after npm run build with Playwright available and BROWSER_PATH set.
const {chromium}=require('playwright');
const {pathToFileURL}=require('node:url');
const path=require('node:path');
(async()=>{
 const server=await (await import('vite')).preview({preview:{host:'127.0.0.1',open:false}});
 let browser;
 try {
  browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined,args:['--enable-unsafe-swiftshader']});
  for(const url of [server.resolvedUrls.local[0],pathToFileURL(path.resolve('dist/match-point-mayhem-offline.html')).href]){
   const p=await browser.newPage({viewport:{width:1366,height:768}});
   p.setDefaultTimeout(12000);
   const errors=[];
   p.on('pageerror',e=>{errors.push(e.message);console.error(e.message)});
   p.on('console',m=>{if(m.type()==='error')console.error(m.location().url,m.text().slice(0,160))});
   p.on('response',r=>{if(r.status()>=400)console.error(r.status(),r.url())});
   await p.goto(url);
   await p.waitForSelector('#stage canvas');
   await p.waitForFunction(()=>!!document.getElementById('btn-start').onclick);await p.evaluate(()=>{MPM.GameEngine=class extends MPM.GameEngine{constructor(...args){super(...args);window.probe=this}}});
   await p.click('#btn-start');await p.click('#btn-play');
   await p.keyboard.down('j');await p.waitForTimeout(550);await p.keyboard.up('j');
   await p.keyboard.down('d');
   const result=await p.evaluate(async()=>{
    const frames=[];
    let prev=performance.now();
    for(let i=0;i<101;i++){
     const now=await new Promise(requestAnimationFrame);
     if(i)frames.push(now-prev);
     prev=now;
    }
    frames.sort((a,b)=>a-b);
    return {phase:window.probe.stateView.phase,fps:100000/frames.reduce((a,b)=>a+b),p95ms:frames[94]};
   });
   console.log(url.split(':')[0],result);
   await p.keyboard.up('d');
   await p.evaluate(()=>window.probe.finishMatch('player'));
   await p.click('#reward-cards button');
   await p.click('#route-cards button:enabled');
   await p.waitForFunction(()=>window.probe.stateView.phase==='serve');
   if(errors.length)throw Error(errors.join(', '));
   console.log('Draft and route passed');
   await p.close();
  }
 }finally{await browser?.close();await server.close()}
})()
