const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const shell = fs.readFileSync(path.join(root, 'src/ui/shell.html'), 'utf8');
const runtime = fs.readFileSync(path.join(root, 'build/standalone-runtime.js'), 'utf8');
const names = ['rex','coco','titan','mimi','professor','lucky','arena','stands','items'];
const sprites = {};
for (const name of names) {
  const file = path.join(root, 'assets/animations', `${name}.webp`);
  sprites[name] = `data:image/webp;base64,${fs.readFileSync(file).toString('base64')}`;
}
const data = `var MPM_SPRITES = ${JSON.stringify(sprites)};`;
const css = fs.readFileSync(path.join(root,'src/style.css'),'utf8');
const html = shell.replace('/* __STYLE__ */', () => css).replace('/* __SPRITES__ */', data).replace('/* __RUNTIME__ */', runtime);
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
const output = path.join(dist, 'match-point-mayhem-offline.html');
fs.writeFileSync(output, html, 'utf8');
console.log(`Standalone build: ${output} (${(Buffer.byteLength(html)/1024).toFixed(1)} KB)`);

const room=fs.readFileSync(path.join(root,'assets/animations/preview.html'),'utf8');
const roomArt=Object.fromEntries(Object.entries(sprites).filter(([key])=>key!=='items'&&key!=='arena'));
fs.writeFileSync(path.join(dist,'Animation-Room.html'),room.replace("im.src=id+'.webp'",()=> 'im.src='+JSON.stringify(roomArt)+'[id]'));
