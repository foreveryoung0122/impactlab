// Cross-platform packaging. Runtime files use relative paths and need no Node.js.
const fs = require('node:fs');
const path = require('node:path');
const root = path.resolve(__dirname, '..');
const destination = path.join(root, 'release', 'ImpactLab');
fs.mkdirSync(destination, {recursive:true});
for(const file of ['Start-Windows.cmd','Start-macOS.command','index.html','assets','style.css','dist','怪物.png','锤.png','剑.png','棒.png','铁球.png','README.md','src','tsconfig.json','package.json','pnpm-lock.yaml','server.cjs','scripts','tests','.gitignore']) {
  fs.cpSync(path.join(root,file),path.join(destination,file),{recursive:true});
}
console.log('Portable project: '+destination);
console.log('Zip this folder and extract it on Windows or macOS. Open index.html in a current browser.');
