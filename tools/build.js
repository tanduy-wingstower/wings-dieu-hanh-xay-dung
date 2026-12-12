// Gom mã thành 2 dự án Apps Script: dist/data (phần dữ liệu) và dist/ui (phần giao diện).
// Nếu có clasp/data.json, clasp/ui.json ({"scriptId":"..."}) thì chép vào thành .clasp.json để `clasp push`.
const fs=require('fs'),path=require('path');const R=p=>path.join(__dirname,'..',p);
for(const part of ['data','ui']){
  const out=R('dist/'+part);fs.rmSync(out,{recursive:true,force:true});fs.mkdirSync(out,{recursive:true});
  for(const dir of ['src/shared','src/'+part])for(const f of fs.readdirSync(R(dir)))fs.copyFileSync(R(dir+'/'+f),out+'/'+f);
  const cfg=R('clasp/'+part+'.json');if(fs.existsSync(cfg))fs.writeFileSync(out+'/.clasp.json',JSON.stringify({...JSON.parse(fs.readFileSync(cfg,'utf8')),rootDir:'.'}));
  console.log(part+': '+fs.readdirSync(out).join(', '));
}
