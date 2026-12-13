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
{const S={asOf:'12/12/2026 10:00',project:{ganttStart:'02/11/2026'},gantt:[{id:'TONG',c:[1,84]},{id:'NT01',name:'GĐ1',c:[32,34]}],audit:[]};
 const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const r0=ctx.stageAccept(S,{id:'NT01',end:'05/12/2026',note:'BB01'},{roles:['nt']},'x'),r1=ctx.stageAccept(S,{id:'NT01',end:'05/12/2026'},{roles:['gs']},'x'),r2=ctx.stageAccept(S,{id:'NT01',end:'20/12/2026',note:'a'},{roles:['gs']},'x');
 const r3=ctx.stageAccept(S,{id:'NT01',end:'05/12/2026',note:'BB-NT01'},{roles:['gs']},'GS');
 chk(r0.code===403&&r1.code===422&&r2.code===422&&r3.code===200&&S.gantt[1].a.join()==='32,34'&&ctx.schedStatus(S).done===1&&S.audit.length===1,'Ghi nghiệm thu giai đoạn: nhà thầu bị chặn, thiếu biên bản/ngày tương lai bị chặn, giám sát ghi được (ngày 32→34), lịch tính 1 giai đoạn đã xong');
 const r4=ctx.stageAccept(S,{id:'NT01',clear:1},{roles:['gs']},'x'),r5=ctx.stageAccept(S,{id:'NT01',clear:1},{roles:['cdt']},'x');
 chk(r4.code===403&&r5.code===200&&S.gantt[1].a===null,'Chỉ chủ đầu tư xóa được ghi nhận nghiệm thu');}
{const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const O=(id,code,name,floor)=>({id,code,name,floor,revs:[{f:{'Giá trị BOQ (trước VAT)':1000}}]});
 const S={objects:[O('o1','T6-XD-A1','T6 · Công tác sàn','6'),O('o7','T7-XD-A1','T7 · Công tác sàn','7'),O('o3','T6-XD-A3','T6 · Công tác trần','6'),O('o13','T6-NT-A1','T6 · Nội thất','6'),O('o30','T6-ME-A1','T6 · Tủ điện','6')],
  log:[{id:'TD01',floor:'06+07',trade:'Sàn'},{id:'TD25',floor:'06',trade:'Trần'},{id:'TD18',floor:'07',trade:'MEP điện'},{id:'TD27',floor:'06+07',trade:'Hợp đồng / BOQ'},{id:'TD30',floor:'06',trade:'Sàn',obj:'o30'}],
  todo:[{id:'VC05',related:'TD06, TD15'},{id:'VC02',related:'TD25'}]};
 const ids=id=>S.ctx=ctx.logObjs(S,S.log.find(r=>r.id===id)).ids.join();
 chk(ids('TD01')==='o1,o7'&&ids('TD25')==='o3'&&ids('TD18')===''&&ids('TD27')===''&&ids('TD30')==='o30','Sổ thay đổi tự gắn hạng mục theo tầng + nhóm công tác; gắn tay (obj) thắng');
 chk(ctx.logsOfObj(S,'o1').map(r=>r.id).join()==='TD01'&&ctx.todosOfLog(S,'TD25').map(t=>t.id).join()==='VC02'&&ctx.stagesOfLog(S,S.log[1]).join()==='NT02,NT04'&&ctx.logsOfStage(S,'NT02').map(r=>r.id).join()==='TD25'&&ctx.boqValue(S.objects[0])===1000,'Liên kết hai chiều: hạng mục ⇄ sổ, sổ ⇄ việc chờ, sổ ⇄ giai đoạn, giá trị BOQ');}
{const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const G=()=>[{id:'TONG',c:[1,84]},{id:'CB04',name:'BQL duyệt hồ sơ thi công',c:[24,32]},{id:'NT01',name:'GĐ1',c:[32,34]},{id:'NT02',name:'GĐ2',c:[31,50]},{id:'NT03',name:'GĐ3',c:[31,66]},{id:'NT04',name:'GĐ4',c:[41,50]},{id:'NT05',name:'GĐ5',c:[51,58]},{id:'NT07',name:'GĐ7',c:[65,68]},{id:'NT08',name:'GĐ8',c:[62,74]},{id:'NT10',name:'GĐ10',c:[78,84]}];
 const S={asOf:'12/12/2026 10:00',project:{ganttStart:'02/11/2026',siteStart:'01/12/2026',contractEnd:'24/01/2027',openTarget:'04/01/2027',isDemo:false},baseline:'19/12/2026',forecast:{date:'24/01/2027'},gantt:G(),audit:[],accept:[],reports:[],
  objects:[{id:'o3',code:'T6-XD-A3',name:'T6 · Công tác trần',floor:'6',trade:'Hoàn thiện',w:60,act:0,plan:0},{id:'o30',code:'T6-ME-A1',name:'T6 · Tủ điện',floor:'6',trade:'Cơ điện',w:40,act:0,plan:0}]};
 const sc=ctx.schedStatus(S);
 chk(sc.day===41&&sc.siteDay===12&&sc.total===55&&sc.stages===8&&ctx.stageList(S).every(g=>!/^CB/.test(g.id))&&ctx.prepList(S)[0].state==='late','Đồng hồ thi công tính từ nhận mặt bằng 01/12: ngày 12/55; việc chuẩn bị CB không tính là giai đoạn, CB04 quá lịch chưa ghi');
 const dl=ctx.deadlineStatus(S);chk(dl.vsContract===0&&dl.vsTarget===36&&dl.openLate===20,'Mốc: đúng hạn hợp đồng 24/01, trễ 36 ngày so với mục tiêu 19/12 của Wings, khai trương 04/01 không kịp');
 chk(JSON.stringify(ctx.stageShares(S.objects[0]))==='{"NT02":50,"NT04":40,"NT10":10}'&&ctx.planAuto(S,S.objects[0])===22.5&&JSON.stringify(ctx.stepShares(S,S.objects[0]))==='{"NT02":30,"NT04":60,"NT10":10}','Chia phần giá trị theo bước (trần: khung 30 ở GĐ2, đóng tấm + bả + sơn lót 60 ở GĐ4, sơn hoàn thiện vào GĐ10); kế hoạch tự tính theo lịch = '+ctx.planAuto(S,S.objects[0])+'%');
 const al=ctx.realAlerts(S).map(a=>a.rule+':'+a.target);chk(al.includes('Công việc che khuất chưa nghiệm thu:NT04')&&al.includes('Việc chuẩn bị chưa ghi hoàn thành:CB04')&&!al.some(r=>/hợp đồng/.test(r)),'Cảnh báo che khuất GĐ4 khi GĐ2, GĐ3 chưa có biên bản; cảnh báo CB04');
 const a1=ctx.stageAccept(S,{id:'NT04',end:'12/12/2026',note:'BB',scope:'T6 hành lang'},{roles:['gs']},'GS');
 const a2=ctx.stageAccept(S,{id:'NT02',end:'11/12/2026',note:'BB-NT02-01',scope:'T6 hành lang'},{roles:['gs']},'GS');
 const a3=ctx.stageAccept(S,{id:'NT04',end:'12/12/2026',note:'BB',scope:'T6 hành lang'},{roles:['gs']},'GS');
 const a4=ctx.stageAccept(S,{id:'NT03',end:'11/12/2026',note:'BB-NT03-01',scope:'t6 hành lang'},{roles:['gs']},'GS');
 const a5=ctx.stageAccept(S,{id:'NT04',end:'12/12/2026',note:'BB-NT04-01',scope:'T6 hành lang'},{roles:['gs']},'GS');
 const a6=ctx.stageAccept(S,{id:'NT04',end:'12/12/2026',note:'BB',scope:'T7 pantry',override:'khẩn'},{roles:['gs']},'GS'),a7=ctx.stageAccept(S,{id:'NT04',end:'12/12/2026',note:'BB',scope:'T7 pantry',override:'IWG yêu cầu, có ảnh'},{roles:['cdt']},'CĐT');
 chk(a1.code===422&&a3.code===422&&a3.missing.join()==='NT03'&&a2.code===200&&a4.code===200&&a5.code===200&&a6.code===422&&a7.code===200&&S.accept.length===4&&S.accept[3].override&&!S.gantt.find(g=>g.id==='NT02').a,'Che khuất: GĐ4 bị chặn đến khi GĐ2 và GĐ3 có biên bản cùng khu vực; biên bản một phần không đóng giai đoạn; chỉ Chủ đầu tư ghi vượt kèm lý do');
 chk(!ctx.realAlerts(S).some(a=>a.rule==='Công việc che khuất chưa nghiệm thu'),'Có biên bản khu vực thì hết cảnh báo che khuất');
 ctx.stageAccept(S,{id:'NT02',end:'12/12/2026',note:'BB-NT02 cuối',full:true,scope:'Toàn bộ'},{roles:['gs']},'GS');
 const v=ctx.volumeStatus(S);chk(Math.abs(v.accepted-18)<1e-9&&!v.reached&&v.threshold===80,'Khối lượng nghiệm thu lũy kế: GĐ2 xong = 30% × trọng số 60 = '+v.accepted+'% / mốc 80%');
 const n1=ctx.stageAccept(S,{id:'NT10',end:'12/12/2026',note:'x'},{roles:['gs']},'GS');chk(n1.code===422,'GĐ10 cần GĐ1–GĐ9 đủ biên bản');
 const u2={roles:['nt'],role:'nt',scope:'Cơ điện'},r0=ctx.reportSave(S,{date:'12/12/2026',work:'Lắp khung trần',obj:'o3',pct:40},u2,'2NT'),r1=ctx.reportSave(S,{date:'12/12/2026',work:'Đi ống điện',obj:'o30',pct:25},u2,'2NT');
 const r2=ctx.reportSave(S,{date:'20/12/2026',work:'x'},u2,'2NT'),r3=ctx.reportSave(S,{date:'12/12/2026',work:'x',pct:30},u2,'2NT'),r4=ctx.reportVerify(S,{id:r1.id,ok:true},u2,'2NT');
 const r5=ctx.reportVerify(S,{id:r1.id,ok:false},{roles:['gs']},'GS'),r6=ctx.reportVerify(S,{id:r1.id,ok:true},{roles:['gs']},'GS'),r7=ctx.reportVerify(S,{id:r1.id,ok:true},{roles:['gs']},'GS');
 chk(r0.code===403&&r1.code===200&&r2.code===422&&r3.code===422&&r4.code===403&&r5.code===422&&r6.code===200&&r7.code===409&&S.objects[1].act===25&&S.reports[0].status==='Đã xác nhận','Báo cáo công trường: nhà thầu chỉ báo hạng mục trong phạm vi, % chỉ vào hạng mục khi Giám sát xác nhận (o30 → 25%), không xác nhận hai lần');}
{const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const G=[{id:'TONG',c:[1,84]},{id:'NT01',name:'GĐ1',c:[32,34]},{id:'NT02',name:'GĐ2',c:[31,50]},{id:'NT03',name:'GĐ3',c:[31,66]},{id:'NT04',name:'GĐ4',c:[41,50]},{id:'NT05',name:'GĐ5',c:[51,58]},{id:'NT06',name:'GĐ6',c:[59,65]},{id:'NT07',name:'GĐ7',c:[65,68]},{id:'NT08',name:'GĐ8',c:[62,74]},{id:'NT09',name:'GĐ9',c:[69,77]},{id:'NT10',name:'GĐ10',c:[78,84]}];
 const S={asOf:'13/12/2026 10:00',project:{ganttStart:'02/11/2026',siteStart:'01/12/2026',isDemo:false},gantt:G,audit:[],accept:[],reports:[],stepDone:[],
  floorPlan:[{stage:'NT04',floor:'7',start:'15/12/2026',end:'02/01/2027'},{stage:'NT04',floor:'6',start:'21/12/2026',end:'10/01/2027'},{stage:'NT06',floor:'7',start:'04/01/2027',end:'10/01/2027'}],
  todo:[{id:'VC21',task:'Nghiệm thu che khuất T7',kind:'Nghiệm thu che khuất',floor:'7',blocks:'NT04',due:'12/12/2026',status:'Mở',owner:'Giám sát'},{id:'VC22',task:'Chốt cửa',kind:'Wings chốt',floor:'',blocks:'NT06',due:'18/12/2026',status:'Mở',owner:'Wings'}],
  objects:[{id:'o8',code:'T7-XD-A2',name:'T7 · Công tác vách',floor:'7',trade:'Hoàn thiện',w:60,act:0},{id:'o7',code:'T7-XD-A1',name:'T7 · Công tác sàn',floor:'7',trade:'Hoàn thiện',w:20,act:0},{id:'o10',code:'T7-XD-A4',name:'T7 · Công tác cửa',floor:'7',trade:'Hoàn thiện',w:20,act:0}]};
 const v=ctx.stepsOf(S,S.objects[0]),sn=ctx.stepsOf(S,S.objects[1]);
 chk(v.length===7&&v[6].stage==='NT10'&&v[3].step==='Đóng mặt 2'&&v[3].win.join()==='44,62'&&v[3].blocked.join()==='VC21'&&sn[0].na&&!sn[1].na,'Bước vách T7: lịch GĐ4 theo tầng (15/12–02/01), bị cổng VC21 chặn; T7 không có bước đục sàn');
 const c=ctx.stepsOf(S,S.objects[2]);chk(c[0].win.join()==='45,47'&&c[2].win.join()==='50,63','Bước làm ngoài xưởng lùi trước ngày lắp: duyệt shop drawing 14–16/12, gia công 21/12–03/01');
 const gs={roles:['gs'],role:'gs'},nt={roles:['nt'],role:'nt',scope:'Cơ điện'};
 const r1=ctx.reportSave(S,{date:'12/12/2026',work:'Khung + đóng mặt 1',steps:[{obj:'o8',seq:'1',pct:100},{obj:'o8',seq:'2',pct:100},{obj:'o8',seq:'3',pct:50}]},gs,'GS');
 const bad1=ctx.reportSave(S,{date:'12/12/2026',work:'x',steps:[{obj:'o8',seq:'9',pct:50}]},gs,'GS'),bad2=ctx.reportSave(S,{date:'12/12/2026',work:'x',steps:[{obj:'o8',seq:'1',pct:120}]},gs,'GS'),bad3=ctx.reportSave(S,{date:'12/12/2026',work:'x',steps:[{obj:'o8',seq:'1',pct:50}]},nt,'2NT');
 chk(r1.code===200&&bad1.code===422&&bad2.code===422&&bad3.code===403&&S.objects[0].act===0,'Báo cáo theo bước: kiểm bước và %, nhà thầu ngoài phạm vi bị chặn, chưa xác nhận thì % chưa đổi');
 const r2=ctx.reportVerify(S,{id:r1.id,ok:true},gs,'GS');chk(r2.code===200&&S.objects[0].act===37.5&&S.stepDone.length===3,'Xác nhận báo cáo → % vách = 5+25+7.5 = '+S.objects[0].act+'%');
 const r3=ctx.reportSave(S,{date:'12/12/2026',work:'không áp dụng',steps:[{obj:'o8',seq:'1',pct:-1}]},gs,'GS');ctx.reportVerify(S,{id:r3.id,ok:true},gs,'GS');
 chk(Math.abs(S.objects[0].act-34.2)<0.05,'Bước không áp dụng bị loại khỏi trọng số: 32.5/95 = '+S.objects[0].act+'%');
 const gl=ctx.gateList(S),al=ctx.stepAlerts(S).map(a=>a.rule+':'+a.target);
 chk(gl[0].id==='VC21'&&gl[0].late&&gl[0].stuck.length===0&&gl[1].left===5&&al.join()==='','Cổng: VC21 quá hạn, VC22 còn 5 ngày; chưa bước nào đến lịch thì không cảnh báo chặn');
 S.asOf='16/12/2026 09:00';chk(ctx.stepAlerts(S).some(a=>a.rule==='Việc đến lịch nhưng cổng chưa mở'&&a.target==='VC21'),'Đến lịch đóng mặt 2 mà cổng che khuất chưa mở → cảnh báo Cao');
 S.todo[0].status='Xong';chk(ctx.stepsOf(S,S.objects[0])[3].blocked.length===0,'Đóng cổng thì hết chặn');
 const t0=JSON.parse(JSON.stringify(ctx.stepDefaults())),bad=t0.map(r=>r.grp==='Vách thạch cao'&&r.seq==='1'?{...r,w:10}:r);
 chk(ctx.stepTplSave(S,{rows:bad},{roles:['qlda']},'QLDA').code===422&&ctx.stepTplSave(S,{rows:t0},gs,'GS').code===403,'Trọng số bước: tổng nhóm khác 100 bị chặn; Giám sát không sửa');
 const t1=t0.map(r=>r.grp==='Vách thạch cao'?{...r,w:{'1':10,'2':20,'3':15,'4':20,'5':15,'6':10,'7':10}[r.seq]}:r);
 chk(ctx.stepTplSave(S,{rows:t1},{roles:['cdt']},'CĐT').code===200&&Math.abs(S.objects[0].act-30.6)<0.05,'Chủ đầu tư đổi trọng số → % hạng mục tính lại = '+S.objects[0].act+'%');
 const f1=ctx.floorPlanSave(S,{rows:[{stage:'NT04',floor:'7',start:'20/12/2026',end:'15/12/2026'}]},gs,'GS'),f2=ctx.floorPlanSave(S,{rows:[{stage:'NT04',floor:'7',start:'16/12/2026',end:'03/01/2027'}],source:'Lịch 2NT 15/12'},gs,'GS');
 chk(f1.code===422&&f2.code===200&&S.floorPlan.length===1&&S.floorPlan[0].source==='Lịch 2NT 15/12','Lịch theo tầng: chặn ngày ngược, ghi căn cứ');
 const d1=ctx.diarySave(S,{date:'05/12/2026',kind:'Điện, nước',floor:'06+07',content:'BQL cúp điện 14h–18h',lost:'4 giờ'},gs,'GS'),d2=ctx.diarySave(S,{date:'05/12/2026',kind:'Lạ',content:'x'},gs,'GS'),d3=ctx.diarySave(S,{date:'05/12/2026',kind:'Khác',content:'x'},nt,'2NT');
 chk(d1.code===200&&S.diary[0].id==='NK001'&&d2.code===422&&d3.code===403,'Nhật ký công trường: Giám sát ghi, kiểm loại sự việc, nhà thầu không ghi');}

{const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const S={project:{ganttStart:'02/11/2026',siteStart:'01/12/2026',isDemo:false},asOf:'20/12/2026 10:00',accept:[],todo:[],audit:[],reports:[],log:[],
  gantt:[{id:'TONG',c:[1,84]},{id:'NT02',name:'GĐ2',c:[31,50]},{id:'NT03',name:'GĐ3',c:[31,66]},{id:'NT04',name:'GĐ4',c:[41,62]},{id:'NT10',name:'GĐ10',c:[78,84]}],
  floorPlan:[{stage:'NT04',floor:'7',start:'15/12/2026',end:'02/01/2027'},{stage:'NT04',floor:'6',start:'21/12/2026',end:'10/01/2027'}],
  objects:[{id:'a',code:'T7-XD-A3',name:'T7 · Công tác trần',floor:'7',w:50,act:0},{id:'b',code:'T6-XD-A3',name:'T6 · Công tác trần',floor:'6',w:50,act:0}]};
 const gs={roles:['gs']};
 chk(ctx.projFloors(S).join()==='7,6'&&ctx.realAlerts(S).some(a=>a.rule==='Công việc che khuất chưa nghiệm thu'&&/^Tầng 7/.test(a.text))&&!ctx.realAlerts(S).some(a=>/^Tầng 6/.test(a.text||'')),'Cảnh báo che khuất theo tầng: T7 đã đến lịch GĐ4, T6 chưa');
 const b1=ctx.stageAccept(S,{id:'NT02',end:'16/12/2026',note:'BB-NT02-T7',floor:'7',full:true},gs,'GS');
 const v1=ctx.volumeStatus(S).accepted,g2=S.gantt.find(g=>g.id==='NT02');
 chk(b1.code===200&&S.accept[0].floor==='7'&&!g2.a&&ctx.floorAcc(S,'NT02','7')&&!ctx.floorAcc(S,'NT02','6')&&Math.abs(v1-15)<1e-9&&ctx.stageList(S).find(g=>g.id==='NT02').floors.find(x=>x.f==='7').done,'Nghiệm thu GĐ2 tầng 7: chỉ hạng mục T7 được tính khối lượng ('+v1+'%), giai đoạn chưa đóng');
 const b2=ctx.stageAccept(S,{id:'NT04',end:'18/12/2026',note:'x',floor:'7'},gs,'GS'),b3=ctx.stageAccept(S,{id:'NT03',end:'17/12/2026',note:'BB-NT03-T7',floor:'7',full:true},gs,'GS'),b4=ctx.stageAccept(S,{id:'NT04',end:'18/12/2026',note:'BB-NT04-T7',floor:'7',full:true},gs,'GS'),b5=ctx.stageAccept(S,{id:'NT04',end:'18/12/2026',note:'x',floor:'6'},gs,'GS');
 chk(b2.code===422&&b3.code===200&&b4.code===200&&b5.code===422&&b5.missing.join()==='NT02,NT03','Điều kiện che khuất xét riêng từng tầng: T7 đủ GĐ2+GĐ3 thì ghi GĐ4 được, T6 vẫn bị chặn');
 const b6=ctx.stageAccept(S,{id:'NT02',end:'19/12/2026',note:'BB-NT02-T6',floor:'6',full:true},gs,'GS');
chk(b6.code===200&&g2.a&&g2.a.join()==='31,48'&&ctx.stageAccept(S,{id:'NT02',end:'19/12/2026',note:'x',floor:'5'},gs,'GS').code===422,'Đủ biên bản T7 và T6 thì GĐ2 xong, ngày nghiệm thu 19/12; tầng không có trong dự án bị chặn');
 const c1=ctx.stageAccept(S,{id:'NT02',clear:1,floor:'6'},{roles:['cdt']},'CĐT');
 chk(c1.code===200&&!g2.a&&ctx.floorAcc(S,'NT02','7')&&!ctx.floorAcc(S,'NT02','6'),'Xóa biên bản một tầng giữ biên bản tầng kia');}

{const chk=(c,m)=>{console.log((c?'ĐẠT ':'LỖI ')+m);if(!c)fail++;};
 const S={project:{ganttStart:'02/11/2026',siteStart:'01/12/2026',isDemo:false},asOf:'13/12/2026 10:00',accept:[],todo:[],audit:[],reports:[],log:[],stepDone:[],insp:[],finds:[],photos:[],
  gantt:[{id:'TONG',c:[1,84]},{id:'NT02',name:'GĐ2',c:[26,50]},{id:'NT04',name:'GĐ4',c:[41,62]},{id:'NT10',name:'GĐ10',c:[78,84]}],
  objects:[{id:'a',code:'T6-XD-A2',name:'T6 · Công tác vách',floor:'6',w:50,act:0},{id:'b',code:'T7-XD-A2',name:'T7 · Công tác vách',floor:'7',w:50,act:0}]};
 const gs={roles:['gs'],name:'GS'},q={roles:['qlda','gs'],name:'QLDA'},nt={roles:['nt']};
 const k0=ctx.inspSave(S,{date:'11/12/2026',floor:'6',title:'x'},nt,'2NT'),k1=ctx.inspSave(S,{date:'20/12/2026',floor:'6',title:'x'},gs,'GS'),k2=ctx.inspSave(S,{date:'11/12/2026',floor:'6',grp:'Vách thạch cao',seq:'9',title:'x'},gs,'GS');
 const k3=ctx.inspSave(S,{date:'11/12/2026',floor:'6',area:'Toàn tầng',grp:'Vách thạch cao',seq:'1',title:'Nghiệm thu layout vách tầng 6',people:'Wings, 2NT'},gs,'GS');
 chk(k0.code===403&&k1.code===422&&k2.code===422&&k3.code===200&&k3.id==='KT001'&&ctx.inspList(S)[0].stepName==='Vách thạch cao · Định vị'&&ctx.inspList(S)[0].objs.join()==='a','Lập phiếu kiểm tra: nhà thầu bị chặn, ngày tương lai/bước sai bị chặn; phiếu gắn bước Định vị vách tầng 6');
 chk(ctx.stepsOf(S,S.objects[0])[1].blocked.join()==='KT001'&&!ctx.stepsOf(S,S.objects[1])[1].blocked.length,'Phiếu đang mở chặn bước sau (Khung) của tầng 6, không chặn tầng 7');
 const f1=ctx.findSave(S,{kt:'KT001',loc:'Trục C-4',content:'Vạch vách lệch 50mm',kind:'Sửa theo bản vẽ',due:'12/12/2026'},gs,'GS');
 const f2=ctx.findSave(S,{kt:'KT001',loc:'P3',content:'Bỏ cửa D14, D15',kind:'Thay đổi thiết kế',toLog:true},gs,'GS'),f3=ctx.findSave(S,{kt:'KT001',loc:'P3',content:'Bỏ cửa D14, D15',kind:'Thay đổi thiết kế',toLog:true},q,'QLDA');
 chk(f1.code===200&&f2.code===403&&f3.code===200&&S.log.length===1&&S.finds.length===2&&S.finds[1].td===S.log[0].id&&/KT001/.test(S.log[0].source)&&S.log[0].floor==='06','Phát hiện: thay đổi thiết kế ghi luôn vào Sổ thay đổi (gắn mã TD, nguồn KT001); giám sát không có quyền sổ thì bị chặn');
 chk(ctx.realAlerts(S).some(a=>a.rule==='Phát hiện kiểm tra quá hạn xử lý'),'Phát hiện quá hạn → cảnh báo');
 const c1=ctx.inspClose(S,{id:'KT001',result:'Đạt'},gs,'GS');
 chk(c1.code===422&&/PH001/.test(c1.msg)&&!/PH002/.test(c1.msg),'Chưa đóng phát hiện sửa theo bản vẽ thì chưa kết luận đạt; thay đổi đã có mã TD không chặn');
 const p1=ctx.photoAddRows(S,{kt:'KT001',ph:S.finds[0].id,kind:'Sau khi sửa',photos:[{}]},[{thumbId:'t',fullId:'f'}],gs,'GS');
 ctx.findSave(S,{id:S.finds[0].id,status:'Đã sửa'},gs,'GS');ctx.findSave(S,{id:S.finds[0].id,status:'Đóng'},gs,'GS');
 const c2=ctx.inspClose(S,{id:'KT001',result:'Đạt',note:'2NT bật mực lại'},gs,'GS');
 const k=S.insp[0];
 chk(p1.code===200&&S.photos[0].kt==='KT001'&&S.photos[0].floor==='6'&&c2.code===200&&k.status==='Đóng'&&k.result==='Đạt có điều chỉnh'&&ctx.stepRow(S,'a','1').pct==='100'&&!ctx.stepRow(S,'b','1')&&S.objects[0].act===5&&!ctx.stepsOf(S,S.objects[0])[1].blocked.length,'Ảnh sau khi sửa gắn vào phát hiện; kết luận → phiếu đóng, "Đạt có điều chỉnh", bước Định vị T6 = 100% (vách 5%), mở khóa bước Khung');
 chk(ctx.inspClose(S,{id:'KT001',result:'Đạt'},gs,'GS').code===409&&ctx.findSave(S,{kt:'KT001',content:'y'},gs,'GS').code===409,'Phiếu đã đóng không sửa được');}
// Dashboard: đo theo giá trị / m² / số phòng, mốc phòng, chốt số tuần (dữ liệu dạng thật 13/12)
{const chk=(c,m)=>{console.log((c?"ĐẠT ":"LỖI ")+m);if(!c)fail++;};const st=JSON.parse(fs.readFileSync(path.join(__dirname,"fixtures/state-1312.json"),"utf8"));const S=st;
 const L0=S.lines;S.lines=[];const g=ctx.dashMeasure(S,'gt','all');chk(g.act===3.2&&g.plan===16.7&&g.acc===3.3,'Dashboard giá trị BOQ khớp số Điều hành khi chưa có dòng BOQ (3,2% / 16,7% / 3,3%)');S.lines=L0;
 ctx.syncLineActs(S);const o1=S.objects.find(o=>o.id==='o1'),o8=S.objects.find(o=>o.id==='o8');
 chk(S.lines.length===225&&Math.round(S.lines.reduce((a,l)=>a+l.val,0))===2979304525,'225 dòng BOQ, tổng 2.979.304.525 đ trước VAT');
 chk(o1.act===24.1&&o8.act===23.8,'% hạng mục = bình quân % dòng theo giá trị (T6 sàn 24,1% vì đục sàn xong; T7 vách giữ 23,8%)');
 const gl=ctx.dashMeasure(S,'gt','all');chk(gl.plan>0&&gl.plan<100&&gl.act>3.2,'Dashboard theo dòng BOQ: kế hoạch '+gl.plan+'%, thực hiện '+gl.act+'%');
 {const gs={email:'g',role:'gs',roles:['gs']},hq={email:'i',role:'hq',roles:['hq']},l=S.lines.find(x=>x.obj==='o2');
  chk(ctx.lineMark(S,{rows:[{id:l.id,act:50}]},hq,'IWG').code===403&&ctx.lineMark(S,{rows:[{id:l.id,act:120}]},gs,'GS').code===422&&ctx.lineMark(S,{rows:[{id:'X',act:1}]},gs,'GS').code===404,'Nhập % dòng: IWG bị chặn, >100% và dòng không có bị chặn');
  const r=ctx.lineMark(S,{rows:[{id:l.id,act:'50'}]},gs,'GS'),o2=S.objects.find(o=>o.id==='o2');chk(r.code===200&&o2.act===Math.round(l.val*50/S.lines.filter(x=>x.obj==='o2').reduce((a,x)=>a+x.val,0)*10)/10&&l.by==='GS','Nhập 50% một dòng → % hạng mục tính lại theo giá trị ('+o2.act+'%)');
  ctx.setObjAct(S,o2,40,'GS');const V=S.lines.filter(x=>x.obj==='o2');chk(Math.abs(o2.act-40)<0.2&&V.every(x=>x.act>=0&&x.act<=100),'Báo cáo % cả hạng mục (40%) được chia xuống các dòng, tổng khớp ('+o2.act+'%)');
  const w=ctx.lineWins(S,S.lines.find(x=>x.stages==='NT02,NT04'));chk(w.length===2,'Dòng thuộc 2 giai đoạn có 2 khoảng thời gian');}
 const m=ctx.dashMeasure(S,'m2','all'),p=ctx.dashMeasure(S,'phong','6');chk(m.total===530&&m.done===0&&p.total===20&&p.act===0,'Đo theo m² (530 m²) và số phòng tầng 6 (20 phòng)');
 const c=ctx.dashCurve(S,'gt','all');chk(c.length===55&&c[c.length-1][1]===100,'Đường kế hoạch 55 ngày, kết thúc 100%');
 const gs={email:'g',role:'gs',roles:['gs']},hq={email:'i',role:'hq',roles:['hq']},id=S.rooms.find(r=>r.floor==='6').id;
 chk(ctx.roomMark(S,{id,m:'ms1',date:'13/12/2026'},hq,'IWG').code===403&&ctx.roomMark(S,{id,m:'ms1',date:'20/12/2026'},gs,'GS').code===422,'Mốc phòng: IWG không ghi được, ngày tương lai bị chặn');
 const r1=ctx.roomMark(S,{id,m:'ms1',date:'13/12/2026'},gs,'GS');chk(r1.code===200&&ctx.roomPct(S.rooms.find(r=>r.id===id))===20,'Đánh dấu Khung vách xong → phòng 20%');
 S.snaps=[];chk(ctx.snapDue(S)&&ctx.snapRows(S).length===9,'Chốt số tuần: 3 cách đo × (cả dự án + 2 tầng)');
 S.snaps=[{date:'06/12/2026'}];chk(ctx.snapDue(S),'Tuần mới (13/12, tuần trước chốt 06/12) cần chốt');S.snaps=[{date:'08/12/2026'}];chk(!ctx.snapDue(S),'Đã chốt trong tuần thì không chốt lại');}
process.exit(fail?1:0);