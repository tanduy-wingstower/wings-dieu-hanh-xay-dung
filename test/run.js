// Chạy: node test/run.js  — tải src/shared/Logic.gs vào sandbox và chạy bộ kiểm thử nghiệm thu.
const fs=require('fs'),vm=require('vm'),path=require('path');
const ctx={console};vm.createContext(ctx);
vm.runInContext(fs.readFileSync(path.join(__dirname,'../src/shared/Logic.gs'),'utf8'),ctx);
const res=vm.runInContext('runAcceptanceTests()',ctx);
let fail=0;for(const r of res){console.log((r.pass?'ĐẠT ':'LỖI ')+r.id+' '+r.name+' — '+r.detail);if(!r.pass)fail++;}
// Kiểm tra mã chèn vào trình duyệt chạy được độc lập.
const ctx2={console};vm.createContext(ctx2);vm.runInContext(vm.runInContext('logicSource()',ctx),ctx2);
const r2=vm.runInContext('runAcceptanceTests().filter(r=>r.pass).length',ctx2);
console.log('Mã chèn trình duyệt: '+r2+'/'+res.length+' phép đạt');
if(r2!==res.length)fail++;
process.exit(fail?1:0);
