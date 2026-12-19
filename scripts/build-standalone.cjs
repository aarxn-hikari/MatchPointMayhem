const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const shell = fs.readFileSync(path.join(root, 'src/ui/shell.html'), 'utf8');
const runtime = fs.readFileSync(path.join(root, 'build/standalone-runtime.js'), 'utf8');
const names = ['rex_0','rex_1','rex_2','rex_3', ...['coco','titan','mimi'].flatMap(n => [`${n}_0`,`${n}_1`,`${n}_2`,`${n}_3`,n])];
const sprites = {};
for (const name of names) {
  const file = path.join(root, 'assets/characters', `${name}.png`);
  sprites[name] = `data:image/png;base64,${fs.readFileSync(file).toString('base64')}`;
}
const data = `var MPM_SPRITES = ${JSON.stringify(sprites)};`;
const html = shell.replace('/* __SPRITES__ */', data).replace('/* __RUNTIME__ */', runtime);
const dist = path.join(root, 'dist');
fs.mkdirSync(dist, { recursive: true });
const output = path.join(dist, 'match-point-mayhem-offline.html');
fs.writeFileSync(output, html, 'utf8');
console.log(`Standalone build: ${output} (${(Buffer.byteLength(html)/1024).toFixed(1)} KB)`);
