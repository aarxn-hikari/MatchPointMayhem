const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const shell = fs.readFileSync(path.join(root, 'src/ui/shell.html'), 'utf8');
const runtime = fs.readFileSync(path.join(root, 'build/standalone-runtime.js'), 'utf8');
const css = fs.readFileSync(path.join(root,'src/style.css'),'utf8');
const html = shell.replace('/* __STYLE__ */', () => css).replace('/* __RUNTIME__ */', runtime);
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
const output = path.join(dist, 'match-point-mayhem-offline.html');
fs.writeFileSync(output, html, 'utf8');
console.log(`Standalone build: ${output} (${(Buffer.byteLength(html)/1024).toFixed(1)} KB)`);

const room=fs.readFileSync(path.join(root,'src/ui/voxel-room.html'),'utf8');
const core=runtime.split('var MPMStandalone;')[0];
if(core===runtime)throw Error('Missing standalone boundary');
fs.writeFileSync(path.join(dist,'Animation-Room.html'),room.replace('/* __CORE__ */',()=>core));
