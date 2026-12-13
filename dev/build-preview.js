// Dựng bản xem thử chạy hoàn toàn trong trình duyệt: Index.html + Logic.gs + Client.html,
// thay google.script.run bằng máy chủ giả trong bộ nhớ (cùng quy tắc quyền như Code.gs).
// Dùng: node dev/build-preview.js > dist/preview.html
const fs=require('fs'),path=require('path'),vm=require('vm');
const src=p=>fs.readFileSync(path.join(__dirname,'..','src',p),'utf8');
const ctx={};vm.createContext(ctx);vm.runInContext(src('shared/Logic.gs'),ctx);
const logic=ctx.logicSource();
const mock=`
(function(){
const USERS={cdt:{email:'cdt@vi-du.vn',name:'Lãnh đạo CĐT',role:'cdt',scope:'',isAdmin:true},qlda:{email:'qlda@vi-du.vn',name:'Ban QLDA',role:'qlda',scope:'',isAdmin:false},
 gs:{email:'gs@vi-du.vn',name:'Giám sát',role:'gs',scope:'',isAdmin:false},nt:{email:'2nt-me@vi-du.vn',name:'2NT · đội cơ điện',role:'nt',scope:'Cơ điện',isAdmin:false},mh:{email:'mh@vi-du.vn',name:'Mua hàng',role:'mh',scope:'',isAdmin:false}};
const KEY='wings-preview-v3';
function seed(){const S=SEED();S.boqUnlinked=[{code:'BOQ-0412',name:'Len chân tường gỗ'}];S.files=[];S.project.ganttStart='01/12/2026';
  S.cost=S.cost.map(c=>({code:c.code,name:c.name,base:c.base*1e6,adj:c.adj*1e6,pending:c.pending*1e6,committed:c.committed*1e6,accepted:c.accepted*1e6,paid:c.paid*1e6}));
  const E={project:{id:'WT0607',code:'WT0607',name:'Fit-out tầng 06–07',subtitle:'HQ Wings Tower · Fit-out tầng 06–07 · 521 m² (NIA 500 m²)',isDemo:false,phaseCurrent:8,ganttStart:'02/11/2026',siteStart:'01/12/2026',contractEnd:'24/01/2027',openTarget:'04/01/2027'},
   asOf:'12/12/2026 16:00',lastUpdate:'12/12 17:00',baseline:'19/12/2026',forecast:{date:'24/01/2027',lateDays:36,source:'Tiến độ 2NT RV01 (04/12/2026)'},weightsLocked:false,objects:[{id:'o1',code:'T6-XD-A1',name:'T6 · Công tác sàn',area:'Tầng 6',floor:'6',trade:'Hoàn thiện',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]},{id:'o2',code:'T6-XD-A2',name:'T6 · Công tác vách',area:'Tầng 6',floor:'6',trade:'Hoàn thiện',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]},{id:'o13',code:'T6-NT-A1',name:'T6 · Nội thất khu vực Khách chờ',area:'Tầng 6',floor:'6',trade:'Nội thất',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]},{id:'o30',code:'T6-ME-A1',name:'T6 · Tủ điện',area:'Tầng 6',floor:'6',trade:'Cơ điện',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]},{id:'o7',code:'T7-XD-A1',name:'T7 · Công tác sàn',area:'Tầng 7',floor:'7',trade:'Hoàn thiện',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]},{id:'o42',code:'T7-ME-E',name:'T7 · Điều hòa, thông gió (HVAC)',area:'Tầng 7',floor:'7',trade:'Cơ điện',act:0,plan:0,w:null,order:'Chưa đặt',orderWarn:0,accept:'Chưa nghiệm thu',docs:'—',docsWarn:0,owner:'2NT',cur:'00',track:'BOQ 03/12',revs:[{rev:'00',date:'12/12/2026',by:'QS',status:'Hiện hành',f:{'Vật liệu':'Theo BOQ 03/12','Giá trị BOQ (trước VAT)':150000000}}]}],changes:[],decisions:[],po:{},defects:{},costEvents:[],cost:[{code:'HD-2NT',name:'Hợp đồng 2NT',base:3217648886,adj:0,pending:0,committed:3217648886,accepted:0,paid:1287059554}],gantt:[{id:'TONG',name:'Tổng',c:[1,84],crit:0},{id:'CB01',name:'Triển khai thiết kế & bản vẽ thi công',b:null,c:[8,17],a:null,f:null,crit:0},{id:'CB04',name:'BQL tòa nhà duyệt hồ sơ thi công',b:null,c:[24,32],a:null,f:null,crit:0},{id:'NT01',name:'GĐ1 Đục sàn',c:[32,34],crit:0},{id:'NT02',name:'GĐ2 Khung vách',c:[31,50],crit:0},{id:'NT03',name:'GĐ3 MEP',c:[31,66],crit:0},{id:'NT04',name:'GĐ4 Hoàn thiện',c:[41,50],crit:0},{id:'NT05',name:'GĐ5 Cán nền',c:[51,58],crit:0}],boqUnlinked:[],audit:[],files:[],
   log:[{id:'TD02',date:'20/11/2026',floor:'06+07',area:'Sảnh',trade:'Sàn',content:'Kết hợp vinyl + thảm',source:'Họp 20/11',status:'Thay thế',supersededBy:'TD19',ref:'Recap 20/11',mep:'Không',costImpact:'Chưa rõ',note:'',boq:'',obj:'',confirmedBy:'',confirmedAt:'',mailUrl:''},
    {id:'TD19',date:'07/12/2026',floor:'06',area:'Lobby',trade:'Trần, sàn',content:'Trần trang trí nhỏ gọn, sàn chỉ vinyl, backdrop gỗ đậm hơn',source:'Họp phản hồi 3D 07/12',status:'Đã xác nhận',confirmedBy:'Wings (Duy)',confirmedAt:'08/12/2026',ref:'Recap 07/12',mep:'Có (đèn LED)',costImpact:'Chưa rõ',note:'',boq:'',obj:'',supersededBy:'',mailUrl:''},
    {id:'TD25',date:'11/12/2026',floor:'06',area:'Hành lang D6–D14',trade:'Trần',content:'Bổ sung trần thạch cao hành lang từ cửa D6 đến D14',source:'Thực tế công trường',status:'Đã xác nhận',confirmedBy:'Wings (Duy)',confirmedAt:'11/12/2026',ref:'Mail 11/12',mep:'Có (đèn, PCCC, miệng gió)',costImpact:'Có (khối lượng thêm)',note:'',boq:'',obj:'',supersededBy:'',mailUrl:''},
    {id:'TD26',date:'11/12/2026',floor:'06+07',area:'Lobby, phòng họp',trade:'Thiết kế 3D',content:'Bản 3D RV11 và đề xuất duyệt mẫu vật liệu lần 2',source:'2NT',status:'Chờ xác nhận',confirmedBy:'',confirmedAt:'',ref:'RV11',mep:'Có thể',costImpact:'Chưa rõ',note:'',boq:'',obj:'',supersededBy:'',mailUrl:''}],
   todo:[{id:'VC01',task:'Duyệt 3D RV11',owner:'Wings',since:'11/12/2026',due:'',related:'TD26',status:'Mở',note:''},{id:'VC06',task:'Chốt tủ làm đá / tủ mát pantry T7',owner:'Wings (anh Hậu)',since:'08/12/2026',due:'09/12/2026',related:'TD20',status:'Mở',note:''}],
   contract:[{key:'Giá trị trọn gói (gồm VAT 8%)',value:'3217648886',ref:'Mail Wings 03/12',date:'03/12/2026',note:''},{key:'Mốc bàn giao',value:'24/01/2027',ref:'Tiến độ RV01',date:'04/12/2026',note:''}],
   floorPlan:[['NT02','7','27/11/2026','14/12/2026'],['NT02','6','11/12/2026','20/12/2026'],['NT03','7','01/12/2026','16/12/2026'],['NT03','6','14/12/2026','23/12/2026'],['NT04','7','15/12/2026','02/01/2027'],['NT04','6','21/12/2026','10/01/2027'],['NT06','7','04/01/2027','10/01/2027'],['NT06','6','11/01/2027','17/01/2027']].map(([stage,floor,start,end])=>({stage,floor,start,end,source:'Phương án 13/12',note:''})),
   diary:[{id:'NK001',date:'28/11/2026',kind:'Thang máy',floor:'',content:'Thang máy kẹt, chậm vận chuyển vật tư',lost:'Chậm vận chuyển buổi sáng',by:'Giám sát',at:'',source:'Zalo'},{id:'NK002',date:'05/12/2026',kind:'Điện, nước',floor:'06+07',content:'BQL cúp điện 14h–18h',lost:'4 giờ',by:'Giám sát',at:'',source:'Zalo'}],
   stepDone:[],steps:[]};
  E.todo.push({id:'VC21',task:'Nghiệm thu che khuất T7 (ống, dây trong vách và trên trần)',owner:'Giám sát Wings + 2NT',since:'13/12/2026',due:'16/12/2026',related:'',status:'Mở',note:'',kind:'Nghiệm thu che khuất',floor:'7',blocks:'NT04'},
   {id:'VC22',task:'Chốt màu gỗ, quầy lễ tân, bàn',owner:'Wings (anh Hậu)',since:'02/12/2026',due:'16/12/2026',related:'',status:'Mở',note:'',kind:'Wings chốt',floor:'',blocks:'NT09'},
   {id:'VC23',task:'Chốt kích thước cửa, vách kính',owner:'Wings (Duy)',since:'13/12/2026',due:'18/12/2026',related:'',status:'Mở',note:'',kind:'Wings chốt',floor:'',blocks:'NT06'});
  return{DEMO:S,WT0607:E};}
let DB;try{DB=JSON.parse(localStorage.getItem(KEY))}catch(e){}if(!DB)DB=seed();
const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(DB))}catch(e){}};
const role=()=>{const m=location.hash.match(/role=(\\w+)/);return m&&USERS[m[1]]?m[1]:(localStorage.getItem(KEY+'-role')||'cdt');};
function user(){const u=clone(USERS[role()]);u.roleName=ROLES[u.role];return u;}
function viewFor(S,u){const V=clone(S);V.objects=V.objects.filter(o=>canSee(u,o));const ids={};V.objects.forEach(o=>ids[o.id]=1);
  V.changes=V.changes.filter(c=>ids[c.obj]);V.decisions=u.role==='nt'?[]:V.decisions.filter(d=>ids[d.obj]);
  Object.keys(V.po).forEach(k=>{if(!ids[V.po[k].obj])delete V.po[k];});Object.keys(V.defects).forEach(k=>{if(!ids[V.defects[k].obj])delete V.defects[k];});
  V.audit=V.audit.filter(a=>ids[a.obj]);V.files=V.files.filter(f=>ids[f.obj]);
  V.log=(V.log||[]).filter(r=>!r.obj||ids[r.obj]);V.photos=(V.photos||[]).filter(p=>p.status!=='Ẩn'&&photoVisible(S,u,p));
  if(!canSeePrice(u)){V.changes.forEach(c=>{c.cost=null;c.impact='Ẩn theo quyền';});V.costEvents=[];V.cost=[];V.contract=[];V.log.forEach(r=>{r.costImpact='Ẩn theo quyền';});}return V;}
const SERVER={
 bootstrap(pid){const u=user();pid=pid||'DEMO';return{code:200,user:u,projects:[{id:'WT0607',name:'Fit-out tầng 06–07',isDemo:false},{id:'DEMO',name:'Gói hoàn thiện (dữ liệu minh họa)',isDemo:true}],pid,state:viewFor(DB[pid],u)};},
 api(action,pid,a){const u=user(),S=DB[pid],actor=u.name+' ('+ROLES[u.role]+')';let r;
  const objOk=id=>{const o=S.objects.find(x=>x.id===id);return o&&canSee(u,o);};
  switch(action){
   case 'resolve':r=resolve(S,a.decId,{outcome:a.outcome,optionId:a.optionId,reason:a.reason,expectedVersion:a.expectedVersion,actor,role:u.role});break;
   case 'issue':r=canIssue(u)?issue(S,a.crId,actor):{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA được phát hành.'};break;
   case 'receive':r=['qlda','mh','cdt'].includes(u.role)||u.isAdmin?receive(S,a.poId,a,actor):{code:403,msg:'Chỉ Mua hàng hoặc Ban QLDA ghi nhận giao hàng.'};break;
   case 'defect':{const d=S.defects[a.id];r=!d||!objOk(d.obj)?{code:404,msg:'Không tìm thấy phiếu lỗi.'}:defectStep(S,a.id,a.step,u.role,actor);break;}
   case 'saveWeights':if(!['qlda','cdt'].includes(u.role)){r={code:403,msg:'Chỉ Ban QLDA hoặc Chủ đầu tư đổi trọng số.'};break;}
     a.weights.forEach(x=>{const o=S.objects.find(y=>y.id===x.id);if(o)o.w=x.w===''||x.w==null?null:Number(x.w);});r=lockWeights(S);r.code=r.ok?200:422;if(r.ok)audit(S,'',actor,'Sửa đổi','Khóa trọng số');break;
   case 'addObject':r=['qlda','cdt'].includes(u.role)?addObject(S,a,actor):{code:403,msg:'Chỉ Ban QLDA thêm hạng mục.'};break;
   case 'proposeChange':r=['qlda','tk','nt','cdt'].includes(u.role)&&objOk(a.obj)?proposeChange(S,a,actor):{code:403,msg:'Không có quyền trình thay đổi cho hạng mục này.'};break;
   case 'upload':{if(!objOk(a.obj)){r={code:404,msg:'Không tìm thấy hạng mục.'};break;}
     S.files.push({id:'F'+Date.now(),obj:a.obj,kind:a.kind,name:a.name,url:'#',sha256:'(bản xem thử · máy chủ thật tính SHA-256)',size:Math.round(a.b64.length*0.75),mime:a.mime,uploadedBy:u.email,uploadedAt:S.asOf,verifyStatus:'Chờ kiểm'});
     audit(S,a.obj,actor,'Bằng chứng','Tải tệp '+a.name+' · chờ kiểm');r={code:200,msg:'Đã tải tệp (bản xem thử không lưu tệp thật). Trạng thái: chờ kiểm.'};break;}
   case 'verify':{if(!['gs','qlda','cdt'].includes(u.role)){r={code:403,msg:'Chỉ Giám sát hoặc Ban QLDA xác minh hồ sơ.'};break;}const f=S.files.find(x=>x.id===a.id);if(!f){r={code:404,msg:'Không tìm thấy tệp.'};break;}f.verifyStatus='Đã xác minh';f.verifiedBy=u.email;audit(S,f.obj,actor,'Bằng chứng','Đã xác minh tệp '+f.name);r={code:200,msg:'Đã xác minh.'};break;}
   case 'logSave':r=logSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'stageAccept':r=stageAccept(S,a,{...u,roles:[u.role]},actor);break;
   case 'reportSave':r=reportSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'reportVerify':r=reportVerify(S,a,{...u,roles:[u.role]},actor);break;
   case 'todoSave':r=todoSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'stepTplSave':r=stepTplSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'floorPlanSave':r=floorPlanSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'diarySave':r=diarySave(S,a,{...u,roles:[u.role]},actor);break;
   case 'inspSave':r=inspSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'findSave':r=findSave(S,a,{...u,roles:[u.role]},actor);break;
   case 'inspClose':r=inspClose(S,a,{...u,roles:[u.role]},actor);break;
   case 'photoAdd':{const uu={...u,roles:[u.role]},e=photoCheck(S,a,uu);if(e){r=e;break;}const fs=a.photos.map(p=>{const t='t'+Math.random().toString(36).slice(2),f='f'+Math.random().toString(36).slice(2);IMG[t]=p.thumb;IMG[f]=p.full;return{thumbId:t,fullId:f,w:p.w,h:p.h};});r=photoAddRows(S,a,fs,uu,actor);break;}
   case 'photoEdit':r=photoEdit(S,a,{...u,roles:[u.role]},actor);break;
   case 'verifyAudit':r={code:200,ok:true,total:Object.values(DB).reduce((n,p)=>n+p.audit.length,0),msg:'Bản xem thử: chuỗi băm chỉ có trên Google Sheet thật.'};break;
   case 'seedDemo':if(!u.isAdmin){r={code:403,msg:'Chỉ quản trị.'};break;}DB.DEMO=seed().DEMO;r={code:200,msg:'Đã nạp lại dữ liệu minh họa.'};break;
   default:r={code:400,msg:'Thao tác không hợp lệ.'};}
  S.audit.forEach(x=>delete x._new);save();const out=SERVER.bootstrap(pid);out.result=r;return out;}};
function runner(ok,fail){const o={};['bootstrap','api','fileGet','photoGet'].forEach(fn=>o[fn]=(...args)=>setTimeout(()=>{try{ok&&ok(JSON.parse(JSON.stringify(SERVER[fn](...args))));}catch(e){console.error(e);fail&&fail(e);}},120));
  o.withSuccessHandler=f=>runner(f,fail);o.withFailureHandler=f=>runner(ok,f);return o;}
const IMG={};SERVER.photoGet=(pid,ids,size)=>{const S=DB[pid],u=user(),items={};(S.photos||[]).filter(p=>ids.includes(p.id)&&p.status!=='Ẩn'&&photoVisible(S,u,p)).forEach(p=>{const b=IMG[size==='full'?p.fullId:p.thumbId];if(b)items[p.id]='data:image/jpeg;base64,'+b;});return{code:200,items};};
SERVER.fileGet=(pid,id)=>({code:404,msg:'Bản xem thử không lưu tệp thật. Trên hệ thống thật, tệp được tải về sau khi kiểm quyền.'});
window.google={script:{get run(){return runner();}}};
window.__preview={reset(){localStorage.removeItem(KEY);location.reload();},setRole(r){localStorage.setItem(KEY+'-role',r);location.hash='';location.reload();},role};
})();`;
let html=src('ui/Index.html').replace('<?!= logic ?>',()=>logic).replace('<?!= boot ?>','null').replace("<?!= include('Client'); ?>",()=>'<script>'+mock+'</script>\n'+src('ui/Client.html'));
const bar=`<div style="background:#fff0df;color:#7a3a14;font-size:13px;padding:8px 4%;display:flex;gap:10px;flex-wrap:wrap;align-items:center">
<b>Bản xem thử giao diện</b><span>Dữ liệu lưu trong trình duyệt này. Bản thật lưu vào Google Sheet và đăng nhập bằng email được chia sẻ.</span>
<label>Xem với vai trò <select onchange="__preview.setRole(this.value)" id="pvRole"><option value="cdt">Chủ đầu tư (quản trị)</option><option value="qlda">Ban QLDA</option><option value="gs">Giám sát</option><option value="mh">Mua hàng</option><option value="nt">Nhà thầu 2NT · Cơ điện</option></select></label>
<button onclick="__preview.reset()" style="padding:4px 10px">Xóa dữ liệu thử</button></div>
<script>document.addEventListener('DOMContentLoaded',()=>{document.getElementById('pvRole').value=__preview.role();});</script>`;
html=html.replace('<header class="brandbar">',bar+'\n<header class="brandbar">');
process.stdout.write(html);
