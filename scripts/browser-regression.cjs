// Optional Playwright probes. See docs/QA.md for the prerequisites.
const {chromium}=require('playwright');
const assert=require('node:assert/strict');
const path=require('node:path');
const {pathToFileURL}=require('node:url');
const root=path.resolve(__dirname,'..');

async function checkFrames(page){
  // Present local assets under one intercepted origin. File URLs taint Canvas.
  await page.route('http://test.invalid/**',route=>{
    const file=new URL(route.request().url()).pathname.slice(1);
    if(!/^(preview\.html|[a-z]+\.webp)$/.test(file))return route.abort();
    return route.fulfill({path:path.join(root,'assets/animations',file)});
  });
  await page.goto('http://test.invalid/preview.html');
  await page.waitForFunction(()=>document.querySelectorAll('canvas').length===10&&
    [...document.querySelectorAll('canvas')].every(c=>
      c.getContext('2d').getImageData(0,0,96,96).data.some((v,i)=>i%4===3&&v>15)));
  const counts=await page.evaluate(async()=>{
    const nextPaint=()=>new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const masks=[new Set(),new Set()];
    for(let i=0;i<8;i++){
      document.getElementById('clip').selectedIndex=i;
      for(let n=0;n<4;n++){
        document.getElementById('step').click();
        await nextPaint();
        for(const canvas of document.querySelectorAll('canvas')){
          const stadium=Number(canvas.closest('section').id==='env');
          if(stadium&&i>0)continue;
          for(let x=0;x<canvas.width;x+=canvas.height){
            const rgba=canvas.getContext('2d').getImageData(x,0,canvas.height,canvas.height).data;
            let mask='',count=0;
            for(let j=3;j<rgba.length;j+=4){
              if(rgba[j]>15)count++;
              mask+=String.fromCharCode(rgba[j]);
            }
            if(count<8)throw Error('Empty animation cell');
            masks[stadium].add(mask);
          }
        }
      }
    }
    return masks.map(group=>group.size);
  });
  assert.deepEqual(counts,[384,16]);
  console.log('384 distinct player masks and 16 distinct stadium masks');
}

async function checkStudio(page){
  await page.goto(pathToFileURL(path.join(root,'dist/Animation-Room.html')).href);
  await page.click('#rear');
  for(const clip of ['idle','walk','run','serve','drive','slice','lob','ultimate']){
    await page.selectOption('#clip',clip);
    await page.waitForTimeout(100);
    assert.equal(await page.evaluate(()=>[...document.querySelectorAll('canvas')].filter(c=>
      c.getContext('2d').getImageData(260,255,1,1).data[3]>0).length),6);
  }
  console.log('Voxel studio loaded six models and eight animation selections');
}
async function checkPad(page){
  await page.addInitScript(()=>{
    window.qaPad={connected:true,index:0,id:'QA test pad',axes:[0,0,0,0],
      buttons:Array.from({length:17},()=>({pressed:false}))};
    Object.defineProperty(navigator,'getGamepads',{value:()=>window.qaPad.connected?[window.qaPad]:[]});
  });
  const target=pathToFileURL(path.join(root,'dist','match-point-mayhem-offline.html')).href;
  await page.goto(target);
  const visible=id=>page.locator('#screen-'+id+':not(.hidden)').waitFor({state:'visible'});
  const tap=async i=>{
    for(const pressed of [true,false])await page.evaluate(async({i,pressed})=>{
      window.qaPad.buttons[i].pressed=pressed;
      await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    },{i,pressed});
  };
  await visible('title');
  await page.waitForFunction(()=>document.activeElement.id==='btn-start');
  await tap(0);
  await visible('select');
  for(let i=0;i<12&&!await page.locator('#btn-play:focus').count();i++)await tap(13);
  assert.equal(await page.locator('#btn-play:focus').count(),1);
  await tap(0);
  await visible('game');
  await tap(9);
  await visible('pause');
  await tap(9);
  await visible('game');
  await page.evaluate(()=>window.qaPad.connected=false);
  await visible('pause');
  await page.evaluate(async()=>{
    window.qaPad.connected=true;
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
  });
  await tap(9);
  await visible('game');
  console.log('Gamepad title, selection, match, pause, resume, disconnect and reconnect passed');
}

(async()=>{
  const browser=await chromium.launch({executablePath:process.env.BROWSER_PATH||undefined});
  try{
    const errors=[];
    for(const check of [checkFrames,checkStudio,checkPad]){
      const page=await browser.newPage({viewport:{width:1366,height:768}});
      page.setDefaultTimeout(8000);
      page.on('pageerror',e=>errors.push(e.message));
      page.on('requestfailed',r=>errors.push(r.url().slice(0,100)));
      await check(page);
      await page.close();
    }
    assert.deepEqual(errors,[]);
  }finally{await browser.close()}
})();
