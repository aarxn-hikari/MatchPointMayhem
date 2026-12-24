import { art } from './render/art';
/// <reference path="./core/Engine.ts" />

import { PixiRenderer } from './render/PixiRenderer';

async function boot(){
  const renderer=new PixiRenderer();
  const preview=new MPM.GameEngine(20261219,'training','rex');
  await renderer.init(document.getElementById('stage')!);
  document.body.classList.remove('starting');
  ArcadeUI.start(art,(engine,page)=>renderer.render(engine?.stateView??preview.stateView,page==='pause'||page==='settings',!engine||page==='title'||page==='select'));
}
boot().catch(err=>{
  console.error(err);
  document.body.classList.remove('starting');
  document.getElementById('screen-title')!.style.display='none';
  document.getElementById('stage')!.textContent='Unable to initialize PixiJS. Try the offline HTML edition.';
});
