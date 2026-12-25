import {Application,Sprite,Texture} from 'pixi.js';

export class PixiRenderer{
  private app=new Application();
  private scene=new Voxels.Scene(document.createElement('canvas'));
  private world=new Sprite();
  async init(host:HTMLElement){
    await this.app.init({width:1920,height:1080,preference:'webgl',autoStart:false});
    this.world.texture=Texture.from(this.scene.canvas);
    this.app.stage.addChild(this.world);
    host.appendChild(this.app.canvas);
  }
  render(s:MPM.EngineState,paused=false,menu=false){
    this.scene.draw(s,paused,menu);
    this.world.texture.source.update();
    this.app.render();
  }
}
