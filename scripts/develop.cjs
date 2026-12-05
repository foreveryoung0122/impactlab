// Optional development only. The shipped HTML has no installation requirements.
const fs = require('node:fs');
const path = require('node:path');
const {spawnSync} = require('node:child_process');
const root = path.resolve(__dirname, '..');
process.chdir(root);
const action = process.argv[2] || 'build';
if (!['build','check','test','portable'].includes(action)) throw new Error('Unknown development action');
function run(command,args) {
  const result=spawnSync(command,args,{cwd:root,stdio:'inherit'});
  if(result.error) throw result.error;
  if(result.status!==0) process.exit(result.status||1);
}
function resolve(module) {try{return require.resolve(module,{paths:[root]});}catch{return null;}}
const required=action==='test'?['typescript/bin/tsc','playwright/cli']:['typescript/bin/tsc'];
if(required.some(module=>!resolve(module))){
  console.log('Installing missing development dependencies in this folder…');
  // Fixed command; no user text is interpolated into the shell.
  if(process.platform==='win32') run(process.env.ComSpec||'cmd.exe',['/d','/s','/c','npm install --include=dev --no-audit --no-fund']);
  else run('npm',['install','--include=dev','--no-audit','--no-fund']);
}
const compiler=resolve('typescript/bin/tsc');
if(!compiler) throw new Error('TypeScript could not be installed. Check your network and npm installation.');
run(process.execPath,[compiler,...(action==='check'?['--noEmit']:[])]);
if(action==='portable')run(process.execPath,[path.join(root,'scripts/portable.cjs')]);
if(action==='test'){
  const cli=resolve('playwright/cli');
  if(!cli)throw new Error('Playwright could not be installed.');
  const {chromium}=require(path.dirname(cli));
  if(!fs.existsSync(chromium.executablePath()))run(process.execPath,[cli,'install','chromium']);
  run(process.execPath,[path.join(root,'tests/browser.cjs')]);
}
