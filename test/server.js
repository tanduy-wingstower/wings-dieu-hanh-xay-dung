// Chạy thử máy chủ dữ liệu + cổng giao diện với Apps Script giả: quyền, khóa Sheet, ghi/đọc bền, 409, nhật ký băm, tệp.
const fs=require('fs'),path=require('path'),vm=require('vm');const {makeGas}=require('./gas-mock');
const rd=p=>fs.readFileSync(path.join(__dirname,'../src',p),'utf8');
const g=makeGas({owner:'owner@vi-du.vn'});
const data=vm.createContext({...g,console});['shared/Logic.gs','data/Code.gs','data/DataApi.gs'].forEach(f=>vm.runInContext(rd(f),data,{filename:f}));
data.DB_ID='DB';
const ui=vm.createContext({...g,console,HtmlService:{createTemplateFromFile:n=>({evaluate(){return{name:n,setTitle(){return this;},addMetaTag(){return this;}};}})}});
['shared/Logic.gs','ui/Ui.gs'].forEach(f=>vm.runInContext(rd(f),ui,{filename:f}));
g.__dataHandler=e=>data.doPost(e);
const key=data.setupApiKey();g.__props.DATA_URL='https://data';g.__props.UI_AUDIENCE='ui-aud';
let pass=0,fail=0;const ok=(c,t)=>{c?pass++:fail++;console.log((c?'ĐẠT  ':'LỖI  ')+t);};
const as=email=>{g.__token=g.__mint(email);g.__email=email;g.__eff=null;};
const post=(body)=>JSON.parse(data.doPost({postData:{contents:JSON.stringify(body)}}).getContent());

// 1. Khóa & token
ok(post({key:'sai',token:g.__mint('owner@vi-du.vn'),fn:'whoami'}).code===401,'Sai API_KEY bị chặn');
ok(post({key,token:'gia-mao',fn:'whoami'}).code===401,'Token giả bị chặn');
ok(post({key,token:g.__mint('owner@vi-du.vn','app-khac'),fn:'whoami'}).code===401,'Token cấp cho ứng dụng khác bị chặn');
ok(post({key,public:true,fn:'api',args:['addObject','DEMO',{}]}).code===403&&post({key:'sai',public:true,fn:'bootstrap'}).code===401,'Cổng dữ liệu: chế độ công khai chỉ cho đọc, vẫn cần khóa API');
// 2. Chủ Sheet vào lần đầu → tự thành CĐT, tạo bảng
as('owner@vi-du.vn');let page=ui.doGet();ok(page.name==='Index','Chủ Sheet mở được giao diện');
ok(Object.keys(g.__sheets).includes('ThanhVien')&&!g.__sheets.Sheet1,'Tự tạo các tab dữ liệu');
// 3. Người lạ
as('la@ngoai.vn');{const v=ui.bootstrap(null);ok(ui.doGet().name!=='Denied'&&v.code===200&&v.user.role==='xem'&&!v.members,'Email ngoài danh sách → vào được với quyền chỉ xem');
 ok(ui.api('addObject',v.pid,{code:'X',name:'X'}).code===403&&ui.api('memberSave',v.pid,{rows:[]}).code===403,'Người xem không sửa được gì (403)');}
// 4. Thêm thành viên vào Sheet
const tv=g.__sheets.ThanhVien;const hd=tv.rows[0];const add=(o)=>tv.rows.push(hd.map(k=>o[k]??''));
add({email:'qlda@vi-du.vn',name:'Ban QLDA',role:'qlda',active:'TRUE'});add({email:'nt@2nt.vn',name:'2NT Cơ điện',role:'nt',scope:'Cơ điện',active:'TRUE'});
add({email:'gs@vi-du.vn',name:'Giám sát',role:'gs',active:'TRUE'});add({email:'duy@vi-du.vn',name:'Duy',role:'qlda+gs',active:'TRUE'});add({email:'nghi@2nt.vn',name:'Đã nghỉ',role:'nt',active:'FALSE'});
as('nghi@2nt.vn');ok(ui.bootstrap(null).user.role==='xem','Thành viên bỏ tick "Đang dùng" → chỉ còn quyền xem');
// 5. Nạp DEMO
as('owner@vi-du.vn');vm.runInContext('seedDemo',data)({email:'owner@vi-du.vn'});ok(ui.api('seedDemo','DEMO',{}).result?.code!==200,'App không còn lệnh nạp dữ liệu minh họa');let r=ui.bootstrap('DEMO');if(r.code!==200)console.log(JSON.stringify(r).slice(0,300));ok(r.code===200&&r.state.objects.length===5,'Nạp dữ liệu minh họa');
let p=vm.runInContext('progress',data)(r.state);ok(p.act===70&&p.plan===78,'Đọc lại từ Sheet: tiến độ 70/78');
// 6. Phân quyền nhà thầu (lọc ở máy chủ)
as('nt@2nt.vn');r=ui.bootstrap('DEMO');
ok(r.state.objects.map(o=>o.code).join()==='WT04'&&r.state.decisions.length===0&&r.state.cost.length===0,'Nhà thầu chỉ nhận WT04, không có quyết định, không có chi phí');
r=ui.api('resolve','DEMO',{decId:'D01',outcome:'approve',optionId:'M02',reason:'thử quyền',expectedVersion:3});ok(r.result.code===403,'Nhà thầu duyệt D01 → 403');
// 7. Duyệt đồng thời → 409
as('owner@vi-du.vn');const a={decId:'D01',outcome:'approve',optionId:'M02',reason:'Ưu tiên thẩm mỹ',expectedVersion:3};
const r1=ui.api('resolve','DEMO',a),r2=ui.api('resolve','DEMO',a);ok(r1.result.code===200&&r2.result.code===409,'Duyệt 2 lần cùng phiên bản → 200 rồi 409');
r=ui.api('issue','DEMO',{crId:'CR01'});const o1=r.state.objects.find(o=>o.code==='WT01');ok(vm.runInContext('curMat',data)(o1)==='Đá tự nhiên M02','Phát hành CR01 → bản hiện hành M02 (đọc lại từ Sheet)');
r=ui.api('issue','DEMO',{crId:'CR01'});ok(r.state.costEvents.filter(e=>e.key==='CR01').length===1,'Phát hành lại không ghi chi phí lần 2');
// 8. Giao hàng
as('qlda@vi-du.vn');r=ui.api('receive','DEMO',{poId:'PO03',qty:20,pass:15,fail:6});ok(r.result.code===422,'Đạt + loại ≠ nhận → 422');
r=ui.api('receive','DEMO',{poId:'PO03',qty:20,pass:15,fail:5});ok(vm.runInContext('poSum',data)(r.state,'PO03').inputOk===95,'PO03 đạt đầu vào 95');
// 9. Lỗi PL04
as('nt@2nt.vn');ok(ui.api('defect','DEMO',{id:'PL04',step:'close'}).result.code===403,'Nhà thầu tự đóng lỗi → 403');
ok(ui.api('defect','DEMO',{id:'PL04',step:'photo'}).result.code===200,'Nhà thầu ghi ảnh sau sửa');
as('duy@vi-du.vn');ok(ui.bootstrap('DEMO').user.roleName==='Ban QLDA + Giám sát / QA','Một người hai vai trò QLDA + Giám sát');ui.api('defect','DEMO',{id:'PL04',step:'recheck'});r=ui.api('defect','DEMO',{id:'PL04',step:'close'});ok(r.result.code===200&&r.state.defects.PL04.status==='Đã đóng','Giám sát kiểm lại và đóng lỗi');
// 10. Tệp: tải, tải về, xác minh, phát hiện tráo
as('nt@2nt.vn');const b64=Buffer.from('anh-sau-sua').toString('base64');
r=ui.api('upload','DEMO',{obj:'o4',name:'anh.jpg',mime:'image/jpeg',kind:'Ảnh hiện trường',b64});ok(r.result.code===200&&r.state.files.length===1,'Nhà thầu tải ảnh cho WT04');
ok(ui.api('upload','DEMO',{obj:'o1',name:'x.jpg',mime:'image/jpeg',b64}).result.code===404,'Nhà thầu tải tệp vào hạng mục không được xem → 404');
ok(ui.api('upload','DEMO',{obj:'o4',name:'x.exe',mime:'application/x-msdownload',b64}).result.code===422,'Loại tệp lạ bị chặn');
const fid=r.state.files[0].id;let fg=ui.fileGet('DEMO',fid);ok(fg.code===200&&Buffer.from(fg.b64,'base64').toString()==='anh-sau-sua','Tải tệp về qua cổng dữ liệu (không cần chia sẻ Drive)');
as('gs@vi-du.vn');r=ui.api('verify','DEMO',{id:fid});ok(r.result.code===200,'Giám sát xác minh tệp (SHA-256 khớp)');
const f=Object.values(g.__files).find(x=>x._blob&&x._blob.getName&&x._blob.getName()==='anh.jpg');f._blob=g.Utilities.newBlob('da-bi-trao','image/jpeg','anh.jpg');
ok(ui.api('verify','DEMO',{id:fid}).result.code===409,'Tệp bị tráo trên Drive → 409');
// 10b. Ảnh: thu nhỏ ở trình duyệt, lưu Drive không chia sẻ, trả về qua cổng dữ liệu theo quyền
{const ph={full:Buffer.from('anh-lon').toString('base64'),thumb:Buffer.from('anh-nho').toString('base64'),w:1600,h:1200};
as('nt@2nt.vn');ok(ui.api('photoAdd','DEMO',{obj:'o4',photos:[ph]}).result.code===403,'Nhà thầu không tự tải ảnh (gửi qua mail) → 403');
as('gs@vi-du.vn');let q=ui.api('photoAdd','DEMO',{obj:'o4',kind:'Thực tế',caption:'Khung trần',photos:[ph,ph]});
ok(q.result.code===200&&q.state.photos.length===2&&q.result.ids.join()==='HA0001,HA0002','Giám sát thêm 2 ảnh cho WT04');
ok(ui.api('photoAdd','DEMO',{obj:'o4',kind:'Lạ',photos:[ph]}).result.code===422,'Loại ảnh lạ bị chặn');
q=ui.api('photoAdd','DEMO',{obj:'o1',kind:'Mẫu duyệt',photos:[ph]});ok(q.result.code===200&&q.state.photos.length===3,'Ảnh mẫu duyệt cho WT01');
let pg=ui.photoGet('DEMO',['HA0001','HA0003'],'thumb');ok(pg.code===200&&Buffer.from(pg.items.HA0001.split(',')[1],'base64').toString()==='anh-nho','Tải ảnh nhỏ qua cổng dữ liệu');
pg=ui.photoGet('DEMO',['HA0001'],'full');ok(Buffer.from(pg.items.HA0001.split(',')[1],'base64').toString()==='anh-lon','Tải ảnh lớn khi mở');
as('nt@2nt.vn');ok(ui.bootstrap('DEMO').state.photos.length===2&&!ui.photoGet('DEMO',['HA0003'],'thumb').items.HA0003,'Nhà thầu không thấy ảnh hạng mục ngoài phạm vi');
as('gs@vi-du.vn');q=ui.api('photoEdit','DEMO',{id:'HA0002',hide:true});ok(q.result.code===200&&q.state.photos.length===2&&!ui.photoGet('DEMO',['HA0002'],'thumb').items.HA0002,'Ẩn ảnh: không còn hiện, không tải được');}
// 10c. Chọn tranh: thư mục Drive → từng người chọn → chốt thành ảnh Mẫu duyệt + mốc Vật liệu & mẫu
{const fo=g.DriveApp.__mkFolder('Tranh');['b-tranh.jpg','a-tranh.jpg','c-tranh.png'].forEach(n=>fo.createFile(g.Utilities.newBlob('img-'+n,/png$/.test(n)?'image/png':'image/jpeg',n)));fo.createFile(g.Utilities.newBlob('x','application/pdf','ghi-chu.pdf'));
const link='https://drive.google.com/drive/folders/'+fo.getId()+'?usp=sharing';
as('nt@2nt.vn');ok(ui.api('pickRoundSave','DEMO',{title:'Tranh sảnh',folder:link,need:2}).result.code===403,'Nhà thầu không mở đợt chọn');
as('qlda@vi-du.vn');ok(ui.api('pickRoundSave','DEMO',{title:'Tranh sảnh',folder:'abc',need:2}).result.code===422,'Link thư mục sai → 422');
let q=ui.api('pickRoundSave','DEMO',{title:'Tranh sảnh',folder:link,floor:'07',area:'Sảnh',need:2,due:'20/12/2026'});
ok(q.result.code===200&&q.state.rounds.length===1&&q.state.rounds[0].id==='LC001'&&q.state.mats.some(m=>m.ref==='LC001'&&m.status==='Chờ chọn'),'Mở đợt chọn LC001 + mốc Chờ chọn trong Vật liệu');
let L=ui.pickList('DEMO','LC001');ok(L.code===200&&L.files.map(f=>f.name).join()==='a-tranh.jpg,b-tranh.jpg,c-tranh.png','Liệt kê đúng 3 tranh (bỏ tệp không phải ảnh), sắp theo tên');
const [A,B,C]=L.files.map(f=>f.id);let im=ui.pickImg('DEMO','LC001',[A,'lạ'],'thumb');ok(im.code===200&&Object.keys(im.items).join()===A,'Tải ảnh tranh, chặn id ngoài thư mục');
ok(ui.api('pickVote','DEMO',{id:'LC001',picks:[A,B,C]}).result.code===422,'Chọn quá số tranh → 422');
q=ui.api('pickVote','DEMO',{id:'LC001',picks:[A,B]});ok(q.result.code===200&&q.state.votes.length===1,'Ban QLDA chọn 2 tranh');
as('owner@vi-du.vn');q=ui.api('pickVote','DEMO',{id:'LC001',picks:[B]});q=ui.api('pickVote','DEMO',{id:'LC001',picks:[B,C]});ok(q.state.votes.length===2&&q.state.votes.find(v=>v.email==='owner@vi-du.vn').picks===B+','+C,'Chọn lại thì thay phiếu cũ');
as('gs@vi-du.vn');ok(ui.api('pickClose','DEMO',{id:'LC001',picks:[B]}).result.code===403,'Giám sát không chốt');
as('qlda@vi-du.vn');q=ui.api('pickClose','DEMO',{id:'LC001',picks:[B,C]});const rd=q.state.rounds[0],last=q.state.mats.filter(m=>m.key===rd.key).pop(),hs=q.state.photos.filter(p=>p.source==='Chọn trên app · LC001');
ok(q.result.code===200&&rd.status==='Đã chốt'&&last.status==='Đã chốt'&&splitIdsT(last.photos).length===2&&hs.length===2&&hs[0].thumbId===B,'Chốt 2 tranh → 2 ảnh Mẫu duyệt + mốc Đã chốt');
ok(ui.api('pickVote','DEMO',{id:'LC001',picks:[A]}).result.code===409,'Đã chốt thì không chọn nữa');
ok(ui.photoGet('DEMO',[hs[0].id],'thumb').items[hs[0].id],'Ảnh tranh đã chốt tải được như ảnh thường');}
// 11. Trọng số, thêm hạng mục, trình thay đổi ở dự án thật
as('qlda@vi-du.vn');r=ui.bootstrap();ok(r.pid==='WT0607'&&r.state.objects.length===0,'Mặc định mở dự án thật WT0607 (trống)');
r=ui.api('addObject','WT0607',{code:'T06-01',name:'Trần thạch cao',area:'Tầng 06',floor:'06',trade:'Hoàn thiện',w:60,plan:20,act:10});
r=ui.api('addObject','WT0607',{code:'T06-01',name:'Trùng mã'});ok(r.result.code===409,'Trùng mã hạng mục → 409');
r=ui.api('addObject','WT0607',{code:'T07-01',name:'Sàn thảm',area:'Tầng 07',floor:'07',trade:'Hoàn thiện',w:40,plan:10,act:0});if(r.code!==200)console.log(JSON.stringify(r).slice(0,400));
r=ui.api('saveWeights','WT0607',{weights:r.state.objects.map(o=>({id:o.id,w:o.w}))});ok(r.result.code===200&&r.state.weightsLocked,'Khóa trọng số 60/40');
p=vm.runInContext('progress',data)(r.state);ok(Math.abs(p.act-6)<1e-9&&Math.abs(p.plan-16)<1e-9,'Tiến độ dự án thật 6/16');
r=ui.api('proposeChange','WT0607',{obj:r.state.objects[0].id,after:'Trần nhôm',reason:'Chống ẩm',cost:5e6,days:2});ok(r.result.code===200&&r.state.decisions.length===1,'Trình thay đổi tạo quyết định chờ');
ok(ui.api('proposeChange','WT0607',{obj:r.state.objects[0].id,after:'X',reason:'Y'}).result.code===409,'Đang có đề xuất chưa xong → 409');
// 11b. Sổ thay đổi theo khu vực, việc chờ
as('nt@2nt.vn');r=ui.api('logSave','WT0607',{floor:'06',area:'Hành lang',trade:'Trần',content:'Bổ sung trần hành lang D6–D14',status:'Đã xác nhận'});
ok(r.result.code===200&&r.state.log.length===1&&r.state.log[0].status==='Đề xuất'&&r.state.log[0].costImpact==='Ẩn theo quyền','Nhà thầu ghi đề xuất: trạng thái ép về Đề xuất, không thấy chi phí');
const lid=r.state.log[0].id;ok(ui.api('logSave','WT0607',{id:lid,status:'Đã xác nhận'}).result.code===403,'Nhà thầu tự xác nhận → 403');
as('duy@vi-du.vn');r=ui.api('logSave','WT0607',{id:lid,status:'Đã xác nhận',boq:'B.03.12',costImpact:'Tăng'});
ok(r.result.code===200&&r.state.log[0].confirmedBy==='Duy'&&r.state.log[0].boq==='B.03.12','QLDA xác nhận, tự ghi người xác nhận, gắn BOQ');
ok(ui.api('logSave','WT0607',{content:'x',obj:'khong-co'}).result.code===422,'Gắn hạng mục không tồn tại → 422');
r=ui.api('todoSave','WT0607',{task:'2NT trả lời MEP sau khi chốt trần',owner:'2NT',due:'01/01/2020'});ok(r.result.code===200&&vm.runInContext('todoLate',data)(r.state,r.state.todo[0]),'Thêm việc chờ, quá hạn được nhận ra');
as('nt@2nt.vn');ok(ui.api('todoSave','WT0607',{task:'x'}).result.code===403,'Nhà thầu không sửa việc chờ');
ok(g.__sheets.SoThayDoi.rows.length===2&&g.__sheets.NhatKy.rows.some(r=>String(r.join('|')).includes('Sổ thay đổi '+lid)),'Ghi bền vào tab SoThayDoi và nhật ký băm');
// 11c. Ghi nghiệm thu giai đoạn vào TienDo
{as('owner@vi-du.vn');const du=g.__sheets.DuAn,gi=du.rows[0].indexOf('ganttStart'),ii=du.rows[0].indexOf('id');du.rows.forEach((x,i)=>{if(i&&x[ii]==='WT0607')x[gi]='02/11/2026';});
 const td=g.__sheets.TienDo,hd=td.rows[0];const row=hd.map(k=>({projectId:'WT0607',id:'NT01',name:'GĐ1 Đục sàn',cStart:32,cEnd:34}[k]??''));td.rows.push(row);
 as('nt@2nt.vn');ok(ui.api('stageAccept','WT0607',{id:'NT01',end:'05/12/2026',note:'BB'}).result.code===403,'Nhà thầu không ghi nghiệm thu giai đoạn');
 as('duy@vi-du.vn');r=ui.api('stageAccept','WT0607',{id:'NT01',end:'05/12/2026',note:'BB-NT01'});const ai=hd.indexOf('aEnd');
 ok(r.result.code===200&&r.state.gantt.find(x=>x.id==='NT01').a[1]===34&&td.rows.some(x=>x[hd.indexOf('id')]==='NT01'&&String(x[ai])==='34'),'Ghi nghiệm thu GĐ1 → TienDo cột aEnd = ngày 34');
 ok(g.__sheets.NghiemThu.rows.length===2&&g.__sheets.NghiemThu.rows[1].includes('NT01'),'Biên bản ghi bền vào tab NghiemThu');
 const oid=r.state.objects[0].id;as('duy@vi-du.vn');const rp=ui.api('reportSave','WT0607',{date:'05/12/2026',work:'Lắp khung trần',obj:oid,pct:45});
 as('duy@vi-du.vn');const rv=ui.api('reportVerify','WT0607',{id:rp.result.id,ok:true});const dt=g.__sheets.DoiTuong;
 ok(rp.result.code===200&&rv.result.code===200&&rv.state.objects.find(o=>o.id===oid).act===45&&g.__sheets.BaoCao.rows.length===2&&dt.rows.some(x=>String(x[dt.rows[0].indexOf('act')])==='45'),'Báo cáo công trường: ghi, QLDA/GS xác nhận → % vào DoiTuong ('+rp.result.code+'/'+(rv.result&&rv.result.code)+')');}
// 11d. Phương án tiến độ: bước công việc, lịch theo tầng, nhật ký công trường ghi bền vào tab riêng
{as('duy@vi-du.vn');const st=ui.bootstrap('WT0607').state,o=st.objects[0];
 const tdr=g.__sheets.TienDo;tdr.rows.push(tdr.rows[0].map(k=>({projectId:'WT0607',id:'NT02',name:'GĐ2',cStart:31,cEnd:50}[k]??'')));
 const ad=ui.api('addObject','WT0607',{code:'T7-XD-A2',name:'T7 · Công tác vách',area:'Tầng 7',floor:'7',trade:'Hoàn thiện'});
 as('duy@vi-du.vn');const ov=ad.state.objects.find(x=>x.code==='T7-XD-A2');
 const r1=ui.api('reportSave','WT0607',{date:'12/12/2026',work:'Khung vách',steps:[{obj:ov.id,seq:'2',pct:100}]}),r2=ui.api('reportVerify','WT0607',{id:r1.result.id,ok:true});
 ok(r2.result.code===200&&r2.state.objects.find(x=>x.id===ov.id).act===25&&g.__sheets.TienDoBuoc.rows.length===2,'Báo cáo theo bước → TienDoBuoc + % hạng mục (25%)');
 const f=ui.api('floorPlanSave','WT0607',{rows:[{stage:'NT02',floor:'7',start:'27/11/2026',end:'14/12/2026'}]});ok(f.result.code===200&&g.__sheets.KeHoach.rows.length===2&&f.state.floorPlan[0].floor==='7','Lịch theo tầng ghi vào KeHoach');
 const d=ui.api('diarySave','WT0607',{date:'05/12/2026',kind:'Điện, nước',content:'Cúp điện 14h–18h'});ok(d.result.code===200&&g.__sheets.NhatKyCT.rows.length===2,'Nhật ký công trường ghi vào NhatKyCT');
 const t=ui.api('stepTplSave','WT0607',{rows:vm.runInContext('stepDefaults',data)()});ok(t.result.code===200&&g.__sheets.BuocViec.rows.length>30,'Trọng số bước lưu vào BuocViec');
 const k=ui.api('inspSave','WT0607',{date:'11/12/2026',floor:'7',grp:'Vách thạch cao',seq:'1',title:'Layout vách T7'}),ph=ui.api('findSave','WT0607',{kt:k.result.id,content:'Lệch trục',loc:'C-4'});
 ui.api('findSave','WT0607',{id:ph.result.id,status:'Đóng'});const c=ui.api('inspClose','WT0607',{id:k.result.id,result:'Đạt'});
 ok(c.result.code===200&&g.__sheets.KiemTra.rows.length===2&&g.__sheets.PhatHien.rows.length===2&&c.state.insp[0].status==='Đóng'&&c.state.insp[0].seq==='1'&&c.state.finds.every(x=>x.status==='Đóng')&&c.state.objects.find(x=>x.id===ov.id).act===30,'Phiếu kiểm tra + phát hiện ghi vào KiemTra/PhatHien; kết luận đạt → bước Định vị 100% (vách 30%)');}
// 11b. Cài đặt quyền
{as('owner@vi-du.vn');const b=ui.bootstrap(null);ok(Array.isArray(b.members)&&b.members.length>0,'Quản trị thấy danh sách quyền');
 const rows=b.members.map(m=>({email:m.email,name:m.name,roles:m.role.split('+'),active:m.active}));
 ok(ui.api('memberSave',b.pid,{rows:rows.map(r=>r.email==='owner@vi-du.vn'?Object.assign({},r,{roles:['qlda']}):r)}).code===422,'Không tự bỏ quyền Quản trị của mình');
 const n=ui.api('memberSave',b.pid,{rows:rows.concat([{email:'Moi@Vi-Du.vn',name:'Người mới',roles:['gs','qlda'],active:true}])});
 ok(n.code===200&&n.members.some(m=>m.email==='moi@vi-du.vn'&&m.role==='qlda+gs'),'Thêm email + tick quyền → lưu ThanhVien (vai trò xếp theo thứ tự)');
 as('moi@vi-du.vn');ok(ui.bootstrap(null).user.role==='qlda','Tài khoản mới vào với quyền đã tick');
 as('owner@vi-du.vn');ui.api('memberSave',b.pid,{rows:n.members.map(m=>({email:m.email,name:m.name,roles:m.email==='moi@vi-du.vn'?[]:m.role.split('+'),active:m.active}))});as('moi@vi-du.vn');{const v=ui.bootstrap(null);ok(v.user.role==='xem'&&ui.api('addObject',v.pid,{code:'Y',name:'Y'}).code===403,'Bỏ hết tick → chỉ xem');}as('owner@vi-du.vn');}
// 11c. Link xem công khai (bản chạy dưới quyền chủ sở hữu, người lạ không đăng nhập)
{as('owner@vi-du.vn');g.__email='';g.__eff='owner@vi-du.vn';const v=ui.bootstrap(null);
 ok(v.code===200&&v.user.role==='xem'&&!v.members&&v.state.objects.length>0,'Người lạ không đăng nhập: xem được dữ liệu, không dùng quyền chủ sở hữu');
 ok(ui.api('addObject',v.pid,{code:'Z',name:'Z'}).code===403&&ui.doGet().name!=='Denied','Link công khai không sửa được gì');as('owner@vi-du.vn');}
// 12. Nhật ký băm
as('owner@vi-du.vn');r=ui.api('verifyAudit','DEMO',{});ok(r.result.ok&&r.result.total>10,'Chuỗi nhật ký nguyên vẹn ('+r.result.total+' dòng)');
const nk=g.__sheets.NhatKy;const ti=nk.rows[0].indexOf('text');nk.rows[3][ti]='sửa lén';
r=ui.api('verifyAudit','DEMO',{});ok(!r.result.ok,'Sửa lén 1 dòng nhật ký → phát hiện ('+r.result.msg+')');
function splitIdsT(v){return String(v||'').split(/[,;\s]+/).filter(String);}
console.log('\nTổng: '+pass+' đạt, '+fail+' lỗi');process.exit(fail?1:0);
