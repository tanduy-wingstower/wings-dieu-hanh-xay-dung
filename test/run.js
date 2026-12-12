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
// Bảng điều hành khi dự án chưa có hạng mục (dữ liệu thật WT0607).
{const S={asOf:'12/12/2026 17:52',project:{ganttStart:'02/11/2026'},gantt:[{id:'TONG',c:[1,84]},{id:'NT01',name:'GĐ1',c:[32,34]},{id:'NT02',name:'GĐ2',c:[31,50],a:['31','']},{id:'NT05',name:'GĐ5',c:[51,58]}],
  todo:[{id:'VC06',owner:'Wings (anh Hậu)',due:'09/12/2026',status:'Mở'},{id:'VC02',owner:'2NT',status:'Mở'},{id:'VC09',owner:'Wings',status:'Xong'},{id:'VC11',owner:'Wings',due:'20/10/2026',status:'Chưa rõ'},{id:'VC01',owner:'Wings',status:'Mở'}],
  log:[{id:'TD26',status:'Chờ xác nhận',content:'RV11'},{id:'TD16',status:'Đã xác nhận',costImpact:'Có thể tăng'},{id:'TD02',status:'Thay thế',costImpact:'Có (tăng)'},{id:'TD03',status:'Ghi nhận',costImpact:'Chưa rõ'}],
  cost:[{committed:'3217648886',paid:'1287059554'}]};
 const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const w=ctx.ownerWait(S).map(x=>x.id),sc=ctx.schedStatus(S),cs=ctx.contractSum(S);
 chk(JSON.stringify(w)==='["VC11","VC06","VC01","TD26"]','Việc Wings nợ: quá hạn lên đầu, bỏ việc đã xong và việc của 2NT, kèm thay đổi chờ xác nhận ('+w+')');
 chk(sc.day===41&&sc.total===84&&sc.overdue.map(g=>g.id).join()==='NT01'&&sc.running.map(g=>g.id).join()==='NT02'&&sc.next.id==='NT05'&&sc.done===0,'Lịch: ngày 41/84, GĐ1 quá lịch chưa biên bản, GĐ2 đang làm, tiếp theo GĐ5');
 chk(cs.pct===40&&cs.paid===1287059554,'Hợp đồng: đã trả 40%');
 chk(ctx.costRisk(S).map(r=>r.id).join()==='TD16','Ảnh hưởng chi phí: bỏ dòng đã thay thế và dòng "Chưa rõ"');
 const st=o=>ctx.stagesOf(o).join();
 chk(st({code:'T6-XD-A1',name:'T6 · Công tác sàn',floor:'6'})==='NT01,NT05,NT07,NT10'&&st({code:'T7-XD-A1',name:'T7 · Công tác sàn',floor:'7'})==='NT05,NT07,NT10'&&st({code:'T6-ME-C',name:'HVAC'})==='NT03,NT08,NT10'&&st({code:'T7-NT-A1',name:'Nội thất'})==='NT09,NT10'&&st({code:'X',stage:'NT06'})==='NT06,NT10','Gắn hạng mục vào 10 giai đoạn: sàn T6 có GĐ1, cơ điện GĐ3+GĐ8, nội thất GĐ9, cột stage ghi đè');
 const L=ctx.stageList(S);chk(L.map(g=>g.state).join()==='late,cur,'&&L[0].no==='1','Dải giai đoạn: GĐ1 quá lịch, GĐ2 đang làm, GĐ5 chưa đến');
 S.project.isDemo=false;S.objects=[];S.po={};S.defects={};S.decisions=[];S.log.push({id:'TD27',status:'Đề xuất',date:'01/12/2026',content:'Đổi đèn',mep:'Có'});
 const A=ctx.alerts(S),rs=A.map(a=>a.rule+':'+a.target);
 chk(rs.includes('Việc chờ quá hạn:VC06')&&rs.includes('Quá lịch chưa có biên bản:NT01')&&rs.includes('Wings chưa trả lời quá 3 ngày:TD27')&&rs.includes('Ảnh hưởng MEP chưa chốt:TD27')&&!rs.some(r=>/Khu vực chưa rà/.test(r)),'Cảnh báo thật: quá hạn, quá lịch, chờ Wings, MEP; không còn cảnh báo ô ma trận minh họa ('+A.length+')');}
process.exit(fail?1:0);
