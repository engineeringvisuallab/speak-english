// Frozen rule: the whole app is English only. No Bengali (or other language) text anywhere.
// Run before every release: node tools/check-english-only.js
const fs=require('fs'),path=require('path');
const root=path.join(__dirname,'..'),bad=/[\u0980-\u09FF]/;let n=0;
(function walk(dir){for(const f of fs.readdirSync(dir)){
 if(['node_modules','.git'].includes(f))continue;const p=path.join(dir,f);
 if(fs.statSync(p).isDirectory()){walk(p);continue}
 if(!/\.(html|js|css|md|json|txt)$/.test(f))continue;
 fs.readFileSync(p,'utf8').split('\n').forEach((l,i)=>{if(bad.test(l)){console.log(`${path.relative(root,p)}:${i+1}: Bengali text found`);n++}})}})(root);
if(n){console.log(`FAILED: ${n} line(s). The app must be English only.`);process.exit(1)}
console.log('OK: English only.');
