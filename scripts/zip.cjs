// Use Python's standard-library zip writer and preserve macOS launcher permissions.
const {spawnSync}=require('node:child_process');
const path=require('node:path');
const result=spawnSync(process.platform==='win32'?'python':'python3',[path.join(__dirname,'zip.py')],{stdio:'inherit'});
process.exit(result.status??1);
