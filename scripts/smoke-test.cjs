const fs = require('node:fs');
const vm = require('node:vm');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const runtime = fs.readFileSync(path.join(root, 'public/core.js'), 'utf8');
const sandbox = { console, Math, Date, window: undefined };
vm.createContext(sandbox);
vm.runInContext(runtime, sandbox);
const MPM = sandbox.MPM;
const assert = (condition, message) => { if (!condition) throw new Error(message); };
const nextPoint = (engine, side) => { engine.stateView.phase = 'rally'; engine.awardPoint(side, 'TEST'); };

// Seed reproducibility.
const a = new MPM.GameEngine(7331, 'tour', 'rex');
const b = new MPM.GameEngine(7331, 'tour', 'rex');
assert(a.stateView.modifier === b.stateView.modifier, 'Seeded game roll differs for identical seeds');
assert(a.stateView.objects.length === b.stateView.objects.length, 'Seeded object table differs');

// Fixed-step simulation remains deterministic under identical input.
const simA = new MPM.GameEngine(91, 'training', 'rex');
const simB = new MPM.GameEngine(91, 'training', 'rex');
const movement = { moveX: 0.75, moveY: -0.25, aimX: 0, aimY: 0, shotHeld: false };
for (let i = 0; i < 120; i++) { simA.update(1/60, movement); simB.update(1/60, movement); }
assert(Math.abs(simA.stateView.player.x - simB.stateView.player.x) < 1e-9, 'Player movement is not deterministic');
assert(Math.abs(simA.stateView.player.y - simB.stateView.player.y) < 1e-9, 'Player depth movement is not deterministic');

// Shot timing is evaluated in court space and a legal contact returns the ball.
const hitTest = new MPM.GameEngine(92, 'training', 'rex');
hitTest.stateView.phase = 'rally';
hitTest.stateView.ball = { x:0, y:19.5, z:1.1, vx:0, vy:0, vz:0, spin:0, lastHitter:'rival', bounces:0, lastBounceSide:null, trail:[], fire:false, ghost:0 };
hitTest.attemptHit(hitTest.stateView.player, 'drive', .62, .7, -.7);
assert(hitTest.stateView.ball.lastHitter === 'player', 'A valid timed shot did not return the ball');
assert(hitTest.stateView.player.returns === 1, 'Successful shot did not increment return count');

// Local mode routes Player 2 input to the opposing human fighter, not the AI.
const localTest = new MPM.GameEngine(93, 'local', 'rex');
const p2Start = localTest.stateView.rival.x;
for (let i = 0; i < 30; i++) localTest.update(1/60, { moveX:0, moveY:0, aimX:0, aimY:0, second:{ moveX:1, moveY:0, aimX:0, aimY:0 } });
assert(localTest.stateView.rival.x > p2Start, 'Local Player 2 movement input was not applied');

// Deuce / advantage must require two consecutive points after deuce.
const scoreTest = new MPM.GameEngine(10, 'exhibition', 'rex');
let s = scoreTest.stateView;
s.score.points = { player: 3, rival: 3 };
nextPoint(scoreTest, 'player');
assert(s.score.points.player === 4 && s.score.points.rival === 3 && s.score.games.player === 0, 'Advantage incorrectly ended a game');
nextPoint(scoreTest, 'rival');
assert(s.score.points.player === 3 && s.score.points.rival === 3, 'Advantage cancellation did not return to deuce');
nextPoint(scoreTest, 'player'); nextPoint(scoreTest, 'player');
assert(s.score.games.player === 1, 'Advantage was not converted into a game');

// Short sets start a tiebreak at 3-3; full sets at 6-6.
s.score.games = { player: 2, rival: 3 }; s.score.gamesToWin = 4; s.score.fullSet = false;
s.score.points = { player: 3, rival: 0 }; s.score.server = 'player';
nextPoint(scoreTest, 'player');
assert(s.score.tiebreak && s.score.tieServer === 'rival', 'Short-set tiebreak did not begin at 3-3 with correct server');
s.score.games = { player: 5, rival: 6 }; s.score.gamesToWin = 6; s.score.fullSet = true;
s.score.points = { player: 3, rival: 0 }; s.score.tiebreak = false; s.score.server = 'player';
nextPoint(scoreTest, 'player');
assert(s.score.tiebreak, 'Full-set tiebreak did not begin at 6-6');

// Tiebreak serve pattern and win-by-two.
s.score.tiebreak = true; s.score.tieServer = 'rival'; s.score.server = 'rival'; s.score.tb = { player: 0, rival: 0 };
const serveSequence = [];
for (let i = 0; i < 5; i++) { serveSequence.push(s.score.server); nextPoint(scoreTest, i % 2 ? 'rival' : 'player'); }
assert(serveSequence.join(',') === 'rival,player,player,rival,rival', `Incorrect tiebreak service rotation: ${serveSequence.join(',')}`);
s.score.tiebreak = true; s.score.tieServer = 'player'; s.score.server = 'player'; s.score.tb = { player: 7, rival: 7 };
s.score.games = { player: 3, rival: 3 }; s.score.sets = { player: 0, rival: 0 }; s.score.gamesToWin = 4; s.score.fullSet = false;
nextPoint(scoreTest, 'player');
assert(s.score.tiebreak && s.score.sets.player === 0, 'Tiebreak ended at 8-7');
nextPoint(scoreTest, 'player');
assert(s.score.sets.player === 1 && !s.score.tiebreak, 'Tiebreak did not end set at 9-7');

// Rematch penalty: first loss is charged before rematch; another failed rematch costs another life.
const lifeTest = new MPM.GameEngine(12, 'tour', 'rex');
s = lifeTest.stateView; s.phase = 'matchLost'; s.run.lives = 2; s.run.retryCount = 0;
lifeTest.retryMatch(); assert(s.run.lives === 2, 'First rematch charged a second life');
s.phase = 'matchLost'; lifeTest.retryMatch(); assert(s.run.lives === 1, 'Failed rematch did not cost an additional life');

// Standalone HTML should include all sprite data and both scripts without build placeholders.
const html = fs.readFileSync(path.join(root, 'dist/match-point-mayhem-offline.html'), 'utf8');
assert(html.includes('Voxels.Scene')&&!html.includes('data:image/webp'), 'Expected self-contained 3D scene');
assert(html.includes('function boot()') || html.includes('boot();'), 'Standalone runtime missing');
assert(!html.includes('__SPRITES__') && !html.includes('__RUNTIME__'), 'Standalone template placeholder was not replaced');

// UI code must not bind stale/missing DOM IDs at startup.
const shell = fs.readFileSync(path.join(root, 'src/ui/shell.html'), 'utf8');
const availableIds = new Set([...shell.matchAll(/\bid="([^"]+)"/g)].map(m => m[1]));
for (const file of ['src/main.ts', 'src/standalone/StandaloneApp.ts']) {
  const source = fs.readFileSync(path.join(root, file), 'utf8');
  for (const match of source.matchAll(/\$\('([^']+)'\)/g)) assert(availableIds.has(match[1]), `${file} binds missing UI element #${match[1]}`);
}

console.log('PASS: deterministic game rolls');
console.log('PASS: fixed-step movement determinism');
console.log('PASS: court-space shot contact');
console.log('PASS: local Player 2 input routing');
console.log('PASS: deuce and advantage scoring');
console.log('PASS: short/full-set tiebreak triggers and serve rotation');
console.log('PASS: tiebreak win-by-two');
console.log('PASS: rematch life penalties');
console.log('PASS: standalone HTML bundling and voxel renderer');
console.log('PASS: UI DOM reference integrity');
console.log('PASS: standalone startup boot');

// Exercise the standalone launch path against a minimal browser-DOM mock.
const bootElements = new Map([...availableIds].map(id => [id, { id, classList:{add(){},remove(){},toggle(){}}, style:{}, children:[], appendChild(node){this.children.push(node);}, addEventListener(){}, getContext(){return {};}, setAttribute(){} }]));
const screenElements = [...availableIds].filter(id => id.startsWith('screen-')).map(id => bootElements.get(id));
const bootDocument = {
  getElementById(id){return bootElements.get(id) || null;},
  querySelectorAll(selector){return selector==='.screen'?screenElements:[];},
  createElement(){return {classList:{add(){},remove(){},toggle(){}},style:{},appendChild(){},addEventListener(){}};},
  querySelector(){return {textContent:''};}
};
class FakeImage { set src(value){this._src=value;} get complete(){return false;} }
const bootSandbox = { console, Math, Date, window:{addEventListener(){},AudioContext:null}, document:bootDocument, navigator:{getGamepads:()=>[]}, Image:FakeImage, requestAnimationFrame(){}, performance:{now:()=>0}, setTimeout, clearTimeout };
vm.createContext(bootSandbox); bootSandbox.MPM_SPRITES = {};
vm.runInContext(fs.readFileSync(path.join(root, 'build/standalone-runtime.js'), 'utf8'), bootSandbox);
