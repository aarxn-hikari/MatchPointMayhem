const fs=require('node:fs');
const assert=require('node:assert/strict');
const vm=require('node:vm');
const path=require('node:path');
const root=path.resolve(__dirname,'..');
const scope={};
vm.runInNewContext(fs.readFileSync(path.join(root,'public/core.js'),'utf8'),scope);
const {MPM,Motion}=scope;
const input={moveX:0,moveY:0,aimX:0,aimY:0};
const raw=fs.readFileSync(path.join(root,'dist/match-point-mayhem-offline.html'),'utf8');
for(const id of [...MPM.CHARACTERS.map(c=>c.id),'arena','stands','items']){
  const bytes=fs.readFileSync(path.join(root,'assets/animations',id+'.webp'));
  assert(bytes.length>0&&!raw.includes(bytes.toString('base64')),id+' leaked into voxel build');
}
for(const c of MPM.CHARACTERS){
  assert(Motion.profiles[c.id]);
  // Isolate opponents. An ultimate can freeze the other side of the court.
  for(const side of ['player','rival']){
    const e=new MPM.GameEngine(7,'local',c.id),s=e.stateView;
    s.rivalCharacter=c;
    const f=s[side];
    const pose=()=>Motion.pose(s,f,c,.3);
    const offset=f===s.player?32:0;
    assert.equal(pose().clip,'idle');
    f.vx=2;assert.equal(pose().clip,'walk');f.vx=6;assert.equal(pose().clip,'run');
    for(const shot of ['drive','slice','lob']){
      f.motion=undefined;f.charge=.2;f.chargeShot=shot;
      assert.equal(pose().index,offset+Motion.clips[shot]+1);
      s.phase='rally';Object.assign(s.ball,{x:f.x,y:f.y,z:1,lastHitter:f===s.player?'rival':'player'});
      f.recovery=0;e.attemptHit(f,shot,.4,0,0);f.charge=0;
      assert.equal(pose().index,offset+Motion.clips[shot]+2);
    }
    f.hype=100;e.useHype(f);
    for(let i=0;i<4;i++){
      f.animTime=f.motionAt+(i+.1)*Motion.profiles[c.id][2]/4;
      assert.equal(pose().index,offset+28+i);
    }
  }
}
for(const hz of [30,60,120,144]){
  const e=new MPM.GameEngine(7,'training','rex');
  for(let i=0;i<=Math.round(hz*.55)+4;i++){
    const t=Math.round(hz*.55);
    e.update(1/hz,{...input,shotPressed:i===0,shotHeld:i<t,shotReleased:i===t});
  }
  assert.equal(e.stateView.player.motion,'serve');
  assert.equal(e.stateView.phase,'rally');
}
assert.equal(new Set(Array.from({length:100},(_,i)=>Motion.crowd(i*.1,i%2===0).map(v=>v.index)).flat()).size,16);
console.log('PASS: six players, both directions, all clips, serve edges, stadium frames and archived pixel art isolation');
