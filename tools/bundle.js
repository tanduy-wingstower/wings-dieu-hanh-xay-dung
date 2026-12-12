// Gói mã 2 phần thành dist/wings-bundle.json (định dạng tệp của Apps Script API) cho tools/Installer.gs.
const fs=require('fs'),path=require('path'),cp=require('child_process');require('./build.js');
const R=p=>path.join(__dirname,'..',p);
const files=dir=>fs.readdirSync(R(dir)).filter(f=>!f.startsWith('.')).map(f=>{const src=fs.readFileSync(R(dir+'/'+f),'utf8');
  if(f==='appsscript.json')return{name:'appsscript',type:'JSON',source:src};
  const ext=path.extname(f);return{name:path.basename(f,ext),type:ext==='.html'?'HTML':'SERVER_JS',source:src};});
let commit='';try{commit=cp.execSync('git rev-parse --short HEAD',{cwd:R('.')}).toString().trim();}catch(e){}
fs.writeFileSync(R('dist/wings-bundle.json'),JSON.stringify({commit,data:files('dist/data'),ui:files('dist/ui')}));
console.log('dist/wings-bundle.json',fs.statSync(R('dist/wings-bundle.json')).size,'bytes');
