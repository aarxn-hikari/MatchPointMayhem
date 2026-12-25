namespace MPMStandalone{
  function boot(){
    const scene=new Voxels.Scene(document.getElementById('court') as HTMLCanvasElement);
    const preview=new MPM.GameEngine(20261219,'training','rex');
    ArcadeUI.start((engine,page)=>scene.draw(engine?.stateView??preview.stateView,
      page==='pause'||page==='settings',!engine||page==='title'||page==='select'));
  }
  boot();
}
