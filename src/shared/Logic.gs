/* Wings Tower · Điều hành xây dựng — nghiệp vụ thuần.
 * Dùng chung cho máy chủ (Apps Script) và trình duyệt (được chèn vào trang qua Function.toString).
 * Không dùng API của Google ở file này. */

function h(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c];});}
function norm(s){return String(s==null?'':s).normalize('NFD').replace(/[̀-ͯ]/g,'').replace(/đ/g,'d').replace(/Đ/g,'D').toLowerCase().trim();}
function tr(n){return Number(n).toLocaleString('vi-VN');}
function money(v){return v==null?'—':(v/1e6).toLocaleString('vi-VN')+' triệu';}
function clone(o){return JSON.parse(JSON.stringify(o));}
function stamp(S){return S.asOf.slice(0,5)+' '+S.asOf.slice(-5);}
function dt(s){s=String(s||'');var p=s.slice(0,5).split('/').map(Number),q=(s.slice(6)||'00:00').split(':').map(Number);return((p[1]*31+p[0])*24+q[0])*60+q[1];}

var CRIT=[['Thẩm mỹ',25],['Chất lượng',25],['Chi phí',20],['Tiến độ',15],['Bảo hành',10],['Uy tín',5]];
var PHASES=['Chuẩn bị đầu tư','Pháp lý','Thiết kế','Dự toán & đấu thầu','Chuẩn bị thi công','Phần ngầm','Phần thân','Cơ điện & hoàn thiện','Thử nghiệm & nghiệm thu','Bàn giao & bảo hành'];
var FLOORS=['G','T2','T3','T4','T5'],TRADES=['Nội thất','Thiết kế','Hoàn thiện','Cơ điện'];
var NA={'G|Cơ điện':1,'T2|Hoàn thiện':1,'T5|Nội thất':1};
var UNREVIEWED={'T4':1,'T3|Hoàn thiện':1};
var ROLES={cdt:'Chủ đầu tư / lãnh đạo',qlda:'Ban QLDA',tk:'Thiết kế',nt:'Nhà thầu',gs:'Giám sát / QA',mh:'Mua hàng',qs:'QS / Kế toán',hq:'Đơn vị vận hành (HQ)',admin:'Quản trị',xem:'Người xem'};

function SEED(){return{
 project:{id:'DEMO',code:'DEMO',name:'Gói hoàn thiện (dữ liệu minh họa)',subtitle:'HQ Wings Tower · Fit-out tầng 06–07 · 521 m² (NIA 500 m²)',isDemo:true,phaseCurrent:8},
 asOf:'12/12/2026 16:00',lastUpdate:'12/12 09:10',baseline:'31/12/2026',forecast:{date:'04/01/2027',lateDays:4,source:'Nhập mẫu · Ban QLDA · chưa có lịch CPM thật'},
 weightsLocked:true,
 objects:[
  {id:'o1',code:'WT01',name:'Quầy lễ tân',area:'Sảnh G',floor:'G',trade:'Nội thất',act:40,plan:60,w:20,order:'Chưa đặt',orderWarn:1,received:'0/12 m²',need:'18/12',accept:'Chưa đến bước',docs:'Thiếu mẫu ký duyệt',docsWarn:1,ev:'Báo giá BG01 · 11/12',evNote:'12 m² × 7 triệu hoặc 10,5 triệu/m². Mua hàng đã nhận báo giá, chưa có xác nhận giữ hàng.',track:'Đề xuất A01 để kịp lắp ngày 19/12. Chốt trước 17:00 ngày 12/12.',owner:'Nhóm Nội thất',
   revs:[{rev:'00',date:'01/12',by:'Thiết kế',status:'Thay thế',f:{'Vật liệu mặt':'Đá nhân tạo A01','Nẹp':'Nẹp bạc','Giá trị':'84 triệu','Giao dự kiến':'18/12'}},
         {rev:'01',date:'08/12',by:'Chủ đầu tư duyệt CR00',status:'Hiệu lực',f:{'Vật liệu mặt':'Đá nhân tạo A01','Nẹp':'Nẹp đen','Giá trị':'84 triệu','Giao dự kiến':'18/12'}},
         {rev:'02',date:'12/12',by:'Đề xuất CR01',status:'Đang trình',f:{'Vật liệu mặt':'Đá tự nhiên M02','Nẹp':'Nẹp đen','Giá trị':'126 triệu','Giao dự kiến':'21/12'}}],cur:'01'},
  {id:'o2',code:'WT02',name:'Vách phòng họp',area:'Tầng 2',floor:'T2',trade:'Thiết kế',act:30,plan:40,w:20,order:'Chờ chốt màu',orderWarn:1,received:'0/20 tấm',need:'22/12',accept:'Chưa đến bước',docs:'Chờ xác nhận mẫu',docsWarn:1,ev:'Phiếu mẫu MA02 · 11/12',evNote:'Xưởng trình hai mã S01 và N02. Chưa có mẫu đối chứng được ký.',track:'Đề xuất N02. Chốt trước 14/12 để giữ lịch giao 22/12.',owner:'Nhóm Thiết kế',
   revs:[{rev:'00',date:'01/12',by:'Thiết kế',status:'Hiệu lực',f:{'Vật liệu':'Laminate sồi S01','Số lượng':'20 tấm','Giá trị':'60 triệu','Giao dự kiến':'22/12'}},
         {rev:'01',date:'11/12',by:'Đề xuất CR02',status:'Đang trình',f:{'Vật liệu':'Laminate óc chó N02','Số lượng':'20 tấm','Giá trị':'60 triệu','Giao dự kiến':'22/12'}}],cur:'00'},
  {id:'o3',code:'WT03',name:'Gạch nền',area:'Sảnh G',floor:'G',trade:'Hoàn thiện',act:80,plan:90,w:20,order:'PO03 · Giao thiếu',orderWarn:1,received:'80/100 m²',need:'11/12',accept:'Đạt 60 m²',docs:'Thiếu phiếu đợt 2',docsWarn:1,ev:'Phiếu giao GH03 · 11/12',evNote:'Kho ghi nhận 80 m² lô A. Giám sát xác nhận 60 m² theo NT03, còn 20 m² đã lát chờ kiểm tra.',track:'Đặt 10/12. Còn 20 m², nhà cung cấp hẹn bù 15/12.',owner:'Nhóm Mua hàng',
   revs:[{rev:'00',date:'01/12',by:'Thiết kế',status:'Thay thế',f:{'Quy cách':'Gạch 800 × 800','Giá trị':'—','Thời gian':'—'}},
         {rev:'01',date:'10/12',by:'Chủ đầu tư duyệt CR03',status:'Hiệu lực',f:{'Quy cách':'Gạch 600 × 1200','Giá trị':'+18 triệu','Thời gian':'+2 ngày'}}],cur:'01'},
  {id:'o4',code:'WT04',name:'Đèn hành lang',area:'Tầng 3',floor:'T3',trade:'Cơ điện',act:100,plan:100,w:20,order:'PO04 · Đã nhận',orderWarn:0,received:'24/24 bộ',need:'08/12',accept:'Chờ kiểm tra lại',docs:'Thiếu ảnh sửa lỗi',docsWarn:1,ev:'Phiếu lỗi PL04 · 12/12',evNote:'Giám sát ghi nhận đèn số 8 lệch trục. Nhà thầu báo đã chỉnh, chưa có ảnh sau sửa và biên bản đóng lỗi.',track:'Đặt 02/12, nhận 08/12. Đội điện bổ sung ảnh và mời kiểm tra ngày 13/12.',owner:'Nhóm Cơ điện',
   revs:[{rev:'00',date:'01/12',by:'Thiết kế',status:'Thay thế',f:{'Vị trí đèn số 8':'Theo bản vẽ gốc','Loại':'LED 4000 K'}},
         {rev:'01',date:'09/12',by:'Chủ đầu tư duyệt CR04',status:'Hiệu lực',f:{'Vị trí đèn số 8':'Dịch trái 5 cm','Loại':'LED 4000 K'}}],cur:'01'},
  {id:'o5',code:'WT05',name:'Sàn văn phòng',area:'Tầng 5',floor:'T5',trade:'Hoàn thiện',act:100,plan:100,w:20,order:'PO05 · Đã nhận',orderWarn:0,received:'150/150 m²',need:'06/12',accept:'Đạt 150 m²',docs:'Đủ theo mẫu',docsWarn:0,ev:'Biên bản NT05 · 11/12',evNote:'Phạm vi 150 m². Đại diện thi công và giám sát xác nhận đạt trong tình huống mẫu. Không còn lỗi mở.',track:'Đặt 01/12, nhận 06/12. Hoàn thành 10/12, nghiệm thu 11/12.',owner:'Nhóm Hoàn thiện',
   revs:[{rev:'00',date:'01/12',by:'Thiết kế',status:'Thay thế',f:{'Hướng lát tại cửa':'Theo bản vẽ gốc','Vật liệu':'Thảm xám T01'}},
         {rev:'01',date:'05/12',by:'Chủ đầu tư duyệt CR05',status:'Hiệu lực',f:{'Hướng lát tại cửa':'Khớp hướng hành lang','Vật liệu':'Thảm xám T01'}}],cur:'01'}],
 changes:[
  {id:'CR00',obj:'o1',at:'07/12 10:30',sev:'Nhỏ',kind:'Vật liệu',before:'Nẹp bạc',after:'Nẹp đen',impact:'0 đồng · 0 ngày',cost:0,days:0,status:'Đã duyệt',reason:'Đồng bộ màu khung cửa',by:'Nhóm Thiết kế',decided:'08/12'},
  {id:'CR01',obj:'o1',at:'12/12 09:10',sev:'Lớn',kind:'Vật liệu',before:'Đá nhân tạo A01',after:'Đá tự nhiên M02',impact:'+42 triệu · +3 ngày',cost:42e6,days:3,status:'Chờ duyệt',reason:'Tăng độ nổi của vân đá',by:'Nhóm Nội thất',dec:'D01'},
  {id:'CR02',obj:'o2',at:'11/12 15:30',sev:'Nhỏ',kind:'Vật liệu',before:'Laminate sồi S01',after:'Óc chó N02',impact:'0 đồng · 0 ngày',cost:0,days:0,status:'Chờ duyệt',reason:'Đồng màu với bàn họp',by:'Nhóm Thiết kế',dec:'D02'},
  {id:'CR03',obj:'o3',at:'10/12 10:20',sev:'Lớn',kind:'Vật liệu',before:'Gạch 800 × 800',after:'Gạch 600 × 1200',impact:'+18 triệu · +2 ngày',cost:18e6,days:2,status:'Đã duyệt',reason:'Giảm số đường ron',by:'Nhóm Mua hàng',decided:'10/12'},
  {id:'CR04',obj:'o4',at:'09/12 14:00',sev:'Nhỏ',kind:'Thiết kế',before:'Đèn số 8 theo bản vẽ',after:'Dịch đèn số 8 sang trái 5 cm',impact:'0 đồng · 0 ngày',cost:0,days:0,status:'Đã duyệt',reason:'Căn giữa trục cửa',by:'Nhóm Cơ điện',decided:'09/12'},
  {id:'CR05',obj:'o5',at:'05/12 08:40',sev:'Nhỏ',kind:'Biện pháp',before:'Hướng lát gốc',after:'Đổi hướng lát tại cửa',impact:'0 đồng · 0 ngày',cost:0,days:0,status:'Đã duyệt',reason:'Khớp hướng hành lang',by:'Nhóm Hoàn thiện',decided:'05/12'}],
 decisions:[
  {id:'D01',obj:'o1',cr:'CR01',title:'Chốt đá quầy lễ tân',due:'12/12 17:00',dueLabel:'Hôm nay',urgent:1,rank:0,summary:'Đá tự nhiên tăng 42 triệu và thêm 3 ngày giao hàng.',late:'Trễ lắp quầy ngày 19/12, kéo theo khai trương sảnh.',by:'Nhóm Nội thất',approver:'Chủ đầu tư',status:'Chờ quyết định',version:3,current:'A01',rec:'A01',
   opts:[{id:'A01',name:'Đá nhân tạo A01',desc:'Giữ phương án hiện hành',price:84e6,deliver:'18/12',maker:'Minh họa',origin:'—',color:['#eee6d8','#afa094'],scores:[3,4,5,5,4,4],ok:1},
         {id:'M02',name:'Đá tự nhiên M02',desc:'Vân đá nổi hơn',price:126e6,deliver:'21/12',maker:'Minh họa',origin:'—',color:['#d6b683','#724933'],scores:[5,4,2,2,4,4],ok:1}]},
  {id:'D02',obj:'o2',cr:'CR02',title:'Chọn màu vách phòng họp',due:'14/12',dueLabel:'Trước 14/12',urgent:0,rank:1,summary:'Hai mẫu cùng giá. Xưởng chờ mã màu để sản xuất.',late:'Xưởng không kịp giao 22/12.',by:'Nhóm Thiết kế',approver:'Chủ đầu tư',status:'Chờ quyết định',version:1,current:'S01',rec:'N02',
   opts:[{id:'S01',name:'Laminate sồi S01',desc:'Sồi sáng',price:60e6,deliver:'22/12',maker:'Minh họa',origin:'—',color:['#eee6d8','#afa094'],scores:[3,4,4,4,4,null],ok:1},
         {id:'N02',name:'Laminate óc chó N02',desc:'Óc chó trầm',price:60e6,deliver:'22/12',maker:'Minh họa',origin:'—',color:['#d6b683','#724933'],scores:[5,4,4,4,4,4],ok:1}]}],
 po:{PO03:{obj:'o3',ordered:100,receipts:[{lot:'A',date:'11/12',qty:80,pass:80,fail:0}],accepted:60,need:100,unit:'m²'}},
 gantt:[{id:'WT05',name:'Sàn văn phòng · T5',b:[2,9],c:[2,10],a:[2,10],f:null,crit:0},{id:'WT04',name:'Đèn hành lang · T3',b:[3,9],c:[3,9],a:[3,9],f:[13,13],crit:0},{id:'WT03',name:'Gạch nền · Sảnh G',b:[5,12],c:[5,14],a:[5,12],f:[13,16],crit:0},{id:'WT01',name:'Quầy lễ tân · Sảnh G',b:[8,19],c:[8,19],a:[8,12],f:[13,19],crit:0},{id:'WT02',name:'Vách phòng họp · T2',b:[10,22],c:[10,22],a:[10,12],f:[13,23],crit:1},{id:'BG',name:'Vệ sinh & bàn giao gói',b:[23,31],c:[23,31],a:null,f:[24,35],crit:1}],
 cost:[{code:'WT01',name:'Quầy lễ tân',base:84,adj:0,pending:42,committed:0,accepted:0,paid:0},{code:'WT02',name:'Vách phòng họp',base:60,adj:0,pending:0,committed:0,accepted:0,paid:0},{code:'WT03',name:'Gạch nền',base:120,adj:18,pending:0,committed:138,accepted:83,paid:60},{code:'WT04',name:'Đèn hành lang',base:36,adj:0,pending:0,committed:36,accepted:0,paid:18},{code:'WT05',name:'Sàn văn phòng',base:90,adj:0,pending:0,committed:90,accepted:90,paid:81}],
 defects:{PL04:{obj:'o4',status:'Mở',photo:false,recheck:false,docs:false}},
 costEvents:[{key:'CR03',amount:18e6,note:'Phát sinh CR03 đã duyệt'}],
 audit:[
  {obj:'o1',at:'08/12 09:00',entered:'08/12 09:02',actor:'Chủ đầu tư',type:'Quyết định',text:'Duyệt CR00 · nẹp bạc → nẹp đen'},
  {obj:'o1',at:'07/12 10:30',entered:'07/12 10:35',actor:'Nhóm Thiết kế',type:'Sửa đổi',text:'Trình CR00 · đổi nẹp'},
  {obj:'o1',at:'12/12 09:10',entered:'12/12 09:12',actor:'Nhóm Nội thất',type:'Sửa đổi',text:'Trình CR01 · đá nhân tạo A01 → đá tự nhiên M02'},
  {obj:'o3',at:'11/12 14:00',entered:'11/12 16:20',actor:'Kho',type:'Đặt hàng',text:'Nhận 80 m² lô A từ PO03'},
  {obj:'o3',at:'11/12 15:00',entered:'11/12 17:05',actor:'Giám sát',type:'Nghiệm thu',text:'NT03 nghiệm thu 60 m²'},
  {obj:'o4',at:'12/12 08:30',entered:'12/12 08:40',actor:'Giám sát',type:'Nghiệm thu',text:'Lập phiếu lỗi PL04 · đèn số 8 lệch trục'},
  {obj:'o5',at:'11/12 10:00',entered:'11/12 10:15',actor:'Giám sát',type:'Nghiệm thu',text:'Biên bản NT05 đạt 150 m²'}]
};}



function curMat(o){var r=o.revs.filter(function(r){return r.rev===o.cur;})[0]||o.revs[0]||{f:{}};var f=r.f;return f['Vật liệu mặt']||f['Vật liệu']||f['Quy cách']||f['Loại']||'';}

/* Quyền xem: nhà thầu chỉ thấy bộ môn được giao (cột scope trong tab ThanhVien, phân cách bằng dấu phẩy). */
function canSee(user,o){if(!user)return false;if(user.role!=='nt')return true;var sc=String(user.scope||'').split(',').map(function(x){return x.trim();}).filter(String);return sc.indexOf(o.trade)>=0;}
function canSeePrice(user){return user&&user.role!=='nt';}
function canDecide(user){return user&&user.role==='cdt';}
function canIssue(user){return user&&(user.role==='cdt'||user.role==='qlda');}

function progress(S,pred){
  var xs=S.objects.filter(pred||function(){return true;});
  if(!xs.length)return{ok:false,why:'Phạm vi trống'};
  if(xs.some(function(o){return !(o.w>0);}))return{ok:false,why:'Thiếu trọng số, phạm vi chưa đủ dữ liệu'};
  var W=xs.reduce(function(a,o){return a+o.w;},0);
  var auto=S.project&&S.project.isDemo===false,pl=function(o){return auto&&!(Number(o.plan)>0)?planAuto(S,o):o.plan;};
  var act=xs.reduce(function(a,o){return a+o.w*Math.min(100,o.act);},0)/W, plan=xs.reduce(function(a,o){return a+o.w*pl(o);},0)/W;
  return{ok:true,act:act,plan:plan,gap:act-plan,n:xs.length};
}
function lockWeights(S){var sum=S.objects.reduce(function(a,o){return a+(o.w||0);},0);
  if(S.objects.some(function(o){return !(o.w>0);}))return{ok:false,msg:'Có hạng mục chưa có trọng số.'};
  if(Math.abs(sum-100)>1e-9)return{ok:false,msg:'Tổng trọng số là '+tr(sum)+'%, phải bằng 100% trước khi khóa.'};
  S.weightsLocked=true;return{ok:true};}
function score(opt){if(opt.scores.some(function(s){return s==null;}))return null;return opt.scores.reduce(function(a,s,i){return a+s*CRIT[i][1];},0)/100;}
function openDecisions(S){return S.decisions.filter(function(d){return d.status==='Chờ quyết định';}).sort(function(a,b){return b.urgent-a.urgent||a.rank-b.rank;});}
function audit(S,obj,actor,type,text){S.audit.push({obj:obj,at:stamp(S),entered:stamp(S),actor:actor,type:type,text:text,_new:1});}

function resolve(S,decId,a){
  var d=S.decisions.filter(function(x){return x.id===decId;})[0];if(!d)return{code:404,msg:'Không tìm thấy quyết định trong dự án.'};
  if(a.role!=='cdt')return{code:403,msg:'Vai trò hiện tại không có thẩm quyền quyết định.'};
  if(Number(a.expectedVersion)!==Number(d.version))return{code:409,msg:'Hồ sơ đã thay đổi bởi phiên khác (bản '+d.version+'). Tải lại để xem khác biệt trước khi quyết định.'};
  if(d.status!=='Chờ quyết định')return{code:409,msg:'Quyết định đã được ghi trước đó.'};
  var reason=String(a.reason||'').trim();
  if(reason.length<3)return{code:422,msg:'Cần nhập lý do.',fields:['reason']};
  if(a.outcome==='approve'&&!d.opts.some(function(o){return o.id===a.optionId;}))return{code:422,msg:'Chưa chọn phương án.',fields:['optionId']};
  if(a.outcome==='approve'&&a.optionId!==d.rec&&reason.length<10)return{code:422,msg:'Duyệt khác khuyến nghị cần lý do cụ thể hơn.',fields:['reason']};
  var cr=S.changes.filter(function(c){return c.id===d.cr;})[0];
  var o=S.objects.filter(function(x){return x.id===d.obj;})[0];
  var nr=o?o.revs.filter(function(r){return r.status==='Đang trình';})[0]:null;
  d.version=Number(d.version)+1;d.reason=reason;d.decidedBy=a.actor;d.decidedAt=stamp(S);
  if(a.outcome==='approve'){
    d.status='Đã duyệt';d.selected=a.optionId;if(nr)nr.status=a.optionId===d.current?'Bị từ chối':'Đã duyệt, chờ phát hành';
    if(cr){if(a.optionId===d.current){cr.status='Từ chối';cr.note='Giữ phương án hiện hành '+a.optionId;}else cr.status='Đã duyệt · chờ phát hành';}
  }else if(a.outcome==='reject'){if(nr)nr.status='Bị từ chối';d.status='Đã từ chối';if(cr){cr.status='Từ chối';cr.note='Bản gốc còn hiệu lực';}}
  else{d.status='Yêu cầu bổ sung';if(cr)cr.status='Yêu cầu bổ sung';}
  audit(S,d.obj,a.actor,'Quyết định',d.id+' · '+d.status+(d.selected?' '+d.selected:'')+' · '+reason);
  return{code:200};
}
function issue(S,crId,actor){
  var cr=S.changes.filter(function(c){return c.id===crId;})[0];
  if(!cr||cr.status!=='Đã duyệt · chờ phát hành')return{code:422,msg:'Chỉ phát hành thay đổi đã duyệt.'};
  var o=S.objects.filter(function(x){return x.id===cr.obj;})[0];
  var nr=o.revs.filter(function(r){return r.status==='Đã duyệt, chờ phát hành';})[0];
  if(!nr)return{code:422,msg:'Không tìm thấy phiên bản đã duyệt để phát hành.'};
  o.revs.forEach(function(r){if(r.status==='Hiệu lực')r.status='Thay thế';});
  nr.status='Hiệu lực';o.cur=nr.rev;
  cr.status='Đã duyệt';cr.decided=S.asOf.slice(0,5);
  if(cr.cost&&!S.costEvents.some(function(e){return e.key===cr.id;}))S.costEvents.push({key:cr.id,amount:cr.cost,note:'Phát sinh '+cr.id+' đã phát hành',_new:1});
  audit(S,o.id,actor,'Sửa đổi','Phát hành '+cr.id+' · bản '+nr.rev+' có hiệu lực. Ngày bàn giao không tự đổi.');
  return{code:200};
}
function poSum(S,poId){var p=S.po[poId];var del=p.receipts.reduce(function(a,r){return a+Number(r.qty);},0),ok=p.receipts.reduce(function(a,r){return a+Number(r.pass);},0);
  return{delivered:del,inputOk:ok,notDelivered:Math.max(0,p.ordered-del),shortForWork:Math.max(0,p.need-ok),accepted:p.accepted};}
function receive(S,poId,a,actor){
  var p=S.po[poId];if(!p)return{code:404,msg:'Không tìm thấy đơn hàng.'};
  var qty=Number(a.qty),pass=Number(a.pass),fail=Number(a.fail);
  if(!(qty>0)||pass<0||fail<0||pass+fail!==qty)return{code:422,msg:'Số đạt + số loại phải bằng số nhận.'};
  p.receipts.push({lot:String.fromCharCode(65+p.receipts.length),date:S.asOf.slice(0,5),qty:qty,pass:pass,fail:fail,_new:1});
  audit(S,p.obj,actor||'Kho','Đặt hàng',poId+' · nhận '+qty+' '+p.unit+', đạt '+pass+', loại '+fail);
  var r=poSum(S,poId);r.code=200;return r;
}
function poOf(S,objId){var k=Object.keys(S.po).filter(function(k){return S.po[k].obj===objId;});return k;}
function defectsOf(S,objId){return Object.keys(S.defects).filter(function(k){return S.defects[k].obj===objId;});}
function handover(S,objId){var open=defectsOf(S,objId).filter(function(k){return S.defects[k].status!=='Đã đóng';});
  if(open.length)return{code:422,msg:'Bị chặn: phiếu lỗi '+open.join(', ')+' còn mở. Cần ảnh sau sửa, giám sát kiểm tra lại và hồ sơ đầy đủ.'};return{code:200};}
function defectStep(S,id,step,role,actor){var d=S.defects[id];if(!d)return{code:404,msg:'Không tìm thấy phiếu lỗi.'};
  var r;
  if(step==='photo'){if(['nt','qlda'].indexOf(role)<0)return{code:403,msg:'Chỉ nhà thầu hoặc Ban QLDA tải ảnh sau sửa.'};d.photo=true;r={code:200,msg:'Đã ghi nhận ảnh sau sửa. Lỗi vẫn mở, chờ giám sát kiểm tra lại.'};}
  else if(step==='recheck'){if(role!=='gs')return{code:403,msg:'Chỉ giám sát xác nhận kiểm tra lại.'};if(!d.photo)return{code:422,msg:'Chưa có ảnh sau sửa.'};d.recheck=true;r={code:200,msg:'Giám sát xác nhận đạt khi kiểm tra lại.'};}
  else if(step==='close'){if(role!=='gs')return{code:403,msg:'Chỉ giám sát đóng lỗi. Nhà thầu báo xong không tự đóng.'};if(!d.recheck)return{code:422,msg:'Chưa kiểm tra lại.'};d.docs=true;d.status='Đã đóng';d.closedBy=actor;d.closedAt=stamp(S);
    var o=S.objects.filter(function(x){return x.id===d.obj;})[0];if(o&&defectsOf(S,o.id).every(function(k){return S.defects[k].status==='Đã đóng';})){o.docs='Đủ hồ sơ';o.docsWarn=0;if(/kiểm tra lại/i.test(o.accept))o.accept='Đạt sau kiểm tra lại';}
    r={code:200,msg:'Đã kiểm hồ sơ và đóng lỗi. Có thể chuyển bước.'};}
  else return{code:422,msg:'Bước không hợp lệ.'};
  audit(S,d.obj,actor||role,'Nghiệm thu',id+' · '+r.msg);return r;}
function cpm(tasks){var ids=tasks.map(function(t){return t.id;}),by={};tasks.forEach(function(t){by[t.id]=t;});
  var seen={},order=[];function visit(id,stack){if(stack.indexOf(id)>=0)throw new Error('Chu trình phụ thuộc: '+stack.concat([id]).join(' → '));if(seen[id])return;stack.push(id);by[id].pred.forEach(function(p){visit(p,stack);});stack.pop();seen[id]=1;order.push(id);}
  ids.forEach(function(id){visit(id,[]);});
  var ES={},EF={};order.forEach(function(id){ES[id]=Math.max.apply(null,[0].concat(by[id].pred.map(function(p){return EF[p];})));EF[id]=ES[id]+by[id].dur;});
  var T=Math.max.apply(null,ids.map(function(i){return EF[i];})),LF={},LS={};order.slice().reverse().forEach(function(id){var succ=tasks.filter(function(t){return t.pred.indexOf(id)>=0;});LF[id]=succ.length?Math.min.apply(null,succ.map(function(s){return LS[s.id];})):T;LS[id]=LF[id]-by[id].dur;});
  return{total:T,critical:order.filter(function(id){return LS[id]-ES[id]===0;})};}
function costCalc(a){var cur=a.base+a.approvedAdj.reduce(function(x,y){return x+y;},0);return{current:cur,overrun:a.forecast-cur};}
function unreviewedCells(S){var out=[];FLOORS.forEach(function(f){TRADES.forEach(function(t){var k=f+'|'+t;if(!NA[k]&&(UNREVIEWED[f]||UNREVIEWED[k])&&!S.objects.some(function(o){return o.floor===f&&o.trade===t;}))out.push(f+' × '+t);});});return out;}
function cellStatus(S,f,t){var k=f+'|'+t;if(NA[k])return['c-na','Không áp dụng · đã xác nhận'];
  var xs=S.objects.filter(function(o){return o.floor===f&&o.trade===t;});
  if(!xs.length&&S.project&&S.project.isDemo===false)return['c-na','Không có hạng mục BOQ'];
  if(!xs.length)return(UNREVIEWED[f]||UNREVIEWED[k])?['c-unrev','Chưa rà soát']:['c-grey','Chưa đến hạn'];
  var o=xs[0],df=defectsOf(S,o.id).some(function(k2){return S.defects[k2].status!=='Đã đóng';});
  if(df||o.orderWarn&&/thiếu/i.test(o.order))return['c-red','Trễ / lỗi'];
  if(S.decisions.some(function(d){return d.obj===o.id&&d.status==='Chờ quyết định';}))return['c-orange','Chờ quyết định'];
  if(!xs.some(function(x){return Number(x.act)>0;}))return['c-grey','Chưa bắt đầu · '+xs.length+' hạng mục'];
  if(o.act<100)return['c-yellow','Đang làm'];
  return o.docsWarn?['c-orange','Chờ hồ sơ']:['c-green','Hoàn tất đủ hồ sơ'];}
function alerts(S){var A=[];
  openDecisions(S).forEach(function(d){A.push({rule:'Quyết định sắp hết hạn',target:d.id,sev:d.urgent?'Cao':'Trung bình',text:d.title+' · hạn '+d.due,owner:d.approver});});
  Object.keys(S.po).forEach(function(k){var p=S.po[k],s=poSum(S,k);if(s.notDelivered>0)A.push({rule:'Giao thiếu',target:k,sev:'Cao',text:k+' còn thiếu '+s.notDelivered+' '+p.unit,owner:'Mua hàng'});});
  Object.keys(S.defects).forEach(function(k){var d=S.defects[k];if(d.status!=='Đã đóng')A.push({rule:'Lỗi chưa đóng',target:k,sev:'Trung bình',text:k+' · chờ ảnh và kiểm tra lại',owner:'Giám sát'});});
  S.objects.forEach(function(o){if(o.docsWarn)A.push({rule:'Thiếu hồ sơ',target:o.code,sev:'Trung bình',text:o.name+' · '+o.docs,owner:o.owner});});
  S.objects.forEach(function(o){if(o.act>=100&&!/^Đạt/.test(o.accept))A.push({rule:'Làm xong chưa nghiệm thu',target:o.code,sev:'Trung bình',text:o.name+' · '+o.accept,owner:'Giám sát'});});
  if(S.project&&S.project.isDemo===false)realAlerts(S).forEach(function(a){A.push(a);});
  if(!S.project||S.project.isDemo!==false)unreviewedCells(S).forEach(function(c){A.push({rule:'Khu vực chưa rà',target:c,sev:'Thấp',text:'Ô ma trận '+c+' chưa rà soát phạm vi',owner:'Ban QLDA'});});
  (S.boqUnlinked||[]).forEach(function(b){A.push({rule:'BOQ chưa gắn việc',target:b.code,sev:'Thấp',text:'Dòng BOQ “'+b.name+'” chưa gắn công việc',owner:'QS'});});
  var seen={};return A.filter(function(a){var k=a.rule+'|'+a.target;if(seen[k])return false;seen[k]=1;return true;});}

/* Kiểm thử nghiệm thu (mục 12) chạy trên bản sao dữ liệu mẫu. */
function runAcceptanceTests(){
  var CDT={role:'cdt'},T,r;
  function seedT(){var x=SEED();x.boqUnlinked=[{code:'BOQ-0412',name:'Len chân tường gỗ'}];return x;}
  var out=[];
  function t(id,name,f){var res;try{res=f();}catch(e){res=[false,'Lỗi: '+e.message];}out.push({id:id,name:name,pass:res[0],detail:res[1]});}
  t('T01','Mở seed, lọc phạm vi G',function(){var T=seedT(),a=progress(T),g=progress(T,function(o){return o.area==='Sảnh G';});return[a.act===70&&a.plan===78&&a.gap===-8&&T.forecast.lateDays===4&&g.act===60&&g.plan===75,'Gói '+a.act+'/'+a.plan+', chậm '+(-a.gap)+' điểm, muộn '+T.forecast.lateDays+' ngày; G '+g.act+'/'+g.plan];});
  t('T02','Đổi trọng số thành 40/15/15/15/15',function(){var T=seedT();[40,15,15,15,15].forEach(function(w,i){T.objects[i].w=w;});var p=progress(T);var T2=seedT();T2.objects[1].w=null;var l=lockWeights(T2);return[Math.abs(p.act-62.5)<1e-9&&Math.abs(p.plan-73.5)<1e-9&&!l.ok,'Thực tế '+p.act+'%, KH '+p.plan+'%; khóa khi thiếu: '+l.msg];});
  t('T03','Tìm “nep”, CR00 và WT01',function(){var T=seedT();var hit=T.changes.filter(function(c){return norm([c.id,c.before,c.after].join(' ')).indexOf('nep')>=0;});var w=T.changes.filter(function(c){return c.obj==='o1';});var T2=seedT();resolve(T2,'D01',{outcome:'approve',optionId:'M02',reason:'Ưu tiên thẩm mỹ sảnh chính',expectedVersion:3,actor:'CĐT',role:'cdt'});issue(T2,'CR01','CĐT');var o=T2.objects[0],cur=o.revs.filter(function(r){return r.rev===o.cur;})[0];
    return[hit.some(function(c){return c.id==='CR00';})&&w.some(function(c){return c.sev==='Nhỏ'&&c.at.indexOf('07')===0;})&&w.some(function(c){return c.sev==='Lớn'&&c.at.indexOf('12')===0;})&&cur.f['Nẹp']==='Nẹp đen','Tìm thấy '+hit.map(function(c){return c.id;}).join(', ')+'; sau đổi đá nẹp vẫn là '+cur.f['Nẹp']];});
  t('T04','Mở CR01 và từ chối M02',function(){var T=seedT(),n0=openDecisions(T).length,c0=T.costEvents.reduce(function(a,e){return a+e.amount;},0);resolve(T,'D01',{outcome:'reject',reason:'Không chấp nhận thêm 3 ngày',expectedVersion:3,actor:'CĐT',role:'cdt'});var o=T.objects[0];
    return[o.cur==='01'&&curMat(o)==='Đá nhân tạo A01'&&openDecisions(T).length===n0-1&&T.costEvents.reduce(function(a,e){return a+e.amount;},0)===c0&&T.decisions[0].opts.length===2,'A01 hiệu lực, quyết định chờ '+n0+' → '+openDecisions(T).length+', chi phí không cộng 42 triệu, M02 và lý do được giữ'];});
  t('T05','Duyệt M02 đồng thời từ hai phiên',function(){var T=seedT(),args={outcome:'approve',optionId:'M02',reason:'Ưu tiên thẩm mỹ sảnh chính',expectedVersion:3,actor:'CĐT',role:'cdt'};var r1=resolve(T,'D01',args),r2=resolve(T,'D01',args);var before=curMat(T.objects[0]);issue(T,'CR01','CĐT');issue(T,'CR01','CĐT');var after=curMat(T.objects[0]),cnt=T.costEvents.filter(function(e){return e.key==='CR01';}).length;
    return[r1.code===200&&r2.code===409&&before==='Đá nhân tạo A01'&&after==='Đá tự nhiên M02'&&cnt===1&&T.forecast.date==='04/01/2027','Phiên 1: '+r1.code+', phiên 2: '+r2.code+'; trước phát hành '+before+', sau '+after+'; ghi chi phí '+cnt+' lần; bàn giao giữ '+T.forecast.date];});
  t('T06','PO03 nhận bù 20, đạt 15, loại 5',function(){var T=seedT(),r=receive(T,'PO03',{qty:20,pass:15,fail:5});return[r.delivered===100&&r.inputOk===95&&r.accepted===60,'Đã giao '+r.delivered+', đạt đầu vào '+r.inputOk+', nghiệm thu thi công '+r.accepted];});
  t('T07','WT04 thử bàn giao khi PL04 mở',function(){var T=seedT(),a=handover(T,'o4');defectStep(T,'PL04','photo','nt');var b=handover(T,'o4'),self=defectStep(T,'PL04','close','nt');defectStep(T,'PL04','recheck','gs');defectStep(T,'PL04','close','gs');var c=handover(T,'o4');
    return[a.code===422&&b.code===422&&self.code===403&&c.code===200,'Ban đầu bị chặn; tải ảnh vẫn chặn; nhà thầu tự đóng bị từ chối; sau giám sát + hồ sơ thì cho chuyển bước'];});
  t('T09','BOQ chưa nối việc, ô chưa rà',function(){var T=seedT(),a1=alerts(T).length,a2=alerts(T).length,A=alerts(T);return[A.some(function(a){return a.rule==='BOQ chưa gắn việc';})&&A.some(function(a){return a.rule==='Khu vực chưa rà';})&&a1===a2,'Có cảnh báo BOQ và ô chưa rà; chạy lại không nhân đôi ('+a1+' = '+a2+')'];});
  t('T10','Nhà thầu khác gói mở hồ sơ hoặc duyệt',function(){var T=seedT(),u={role:'nt',scope:'Cơ điện'},r=resolve(T,'D01',{outcome:'approve',optionId:'M02',reason:'thử quyền truy cập',expectedVersion:3,actor:'NT',role:'nt'});return[!canSee(u,T.objects[0])&&canSee(u,T.objects[3])&&r.code===403&&!canSeePrice(u),'Không thấy WT01, thấy WT04, không thấy giá; duyệt trả '+r.code];});
  t('T11','Mạng A 2 → B 3, C 4 độc lập',function(){var r=cpm([{id:'A',dur:2,pred:[]},{id:'B',dur:3,pred:['A']},{id:'C',dur:4,pred:[]}]),cyc='';try{cpm([{id:'A',dur:2,pred:['B']},{id:'B',dur:3,pred:['A']}]);}catch(e){cyc=e.message;}return[r.total===5&&r.critical.join('')==='AB'&&!!cyc,'Tổng '+r.total+' ngày, găng '+r.critical.join('–')+'; thêm B → A: '+cyc];});
  t('T12','Ngân sách 40 tỷ, duyệt +1,7 tỷ, dự báo 42,4 tỷ',function(){var r=costCalc({base:40e9,approvedAdj:[1.7e9],pendingAdj:[0.5e9],forecast:42.4e9});return[r.current===41.7e9&&Math.round(r.overrun)===0.7e9,'Ngân sách hiện tại '+r.current/1e9+' tỷ, vượt '+Math.round(r.overrun/1e6)+' triệu'];});
  t('T15','Dự án trống',function(){var T=seedT();T.objects=[];var p=progress(T);return[!p.ok,'Phạm vi trống báo “'+p.why+'”, không hiện số demo'];});
  return out;
}

/* Danh sách xuất sang trình duyệt. */
var LOGIC_FUNCS=[h,norm,tr,money,clone,stamp,dt,SEED,curMat,canSee,canSeePrice,canDecide,canIssue,progress,lockWeights,score,openDecisions,audit,resolve,issue,poSum,receive,poOf,defectsOf,handover,defectStep,cpm,costCalc,unreviewedCells,cellStatus,alerts,runAcceptanceTests];
var LOGIC_CONSTS={CRIT:CRIT,PHASES:PHASES,FLOORS:FLOORS,TRADES:TRADES,NA:NA,UNREVIEWED:UNREVIEWED,ROLES:ROLES};
function logicSource(){return Object.keys(LOGIC_CONSTS).map(function(k){return 'var '+k+'='+JSON.stringify(LOGIC_CONSTS[k])+';';}).join('\n')+'\n'+LOGIC_FUNCS.map(String).join('\n');}

/* Tạo mới (pure) — máy chủ gọi rồi lưu. */
function nextCode(list,prefix,width){var n=0;list.forEach(function(x){var m=String(x).match(new RegExp('^'+prefix+'(\\d+)$'));if(m)n=Math.max(n,Number(m[1])+1);});return prefix+String(n).padStart(width||2,'0');}
function addObject(S,a,actor){
  var code=String(a.code||'').trim(),name=String(a.name||'').trim();
  if(!code||!name)return{code:422,msg:'Cần mã và tên hạng mục.',fields:['code','name']};
  if(S.objects.some(function(o){return o.code===code;}))return{code:409,msg:'Mã '+code+' đã tồn tại trong dự án.'};
  var id=nextCode(S.objects.map(function(o){return o.id;}),'o',1);
  var o={id:id,code:code,name:name,area:a.area||'',floor:a.floor||'',trade:a.trade||'',act:Number(a.act)||0,plan:Number(a.plan)||0,w:a.w===''||a.w==null?null:Number(a.w),
    order:'Chưa đặt',orderWarn:1,received:'',need:a.need||'',accept:'Chưa đến bước',docs:'Chưa có hồ sơ',docsWarn:1,ev:'',evNote:'',track:'',owner:a.owner||'',
    revs:[{rev:'00',date:S.asOf.slice(0,5),by:actor,status:'Hiệu lực',f:{'Vật liệu':a.material||'—'}}],cur:'00'};
  S.objects.push(o);S.weightsLocked=false;
  audit(S,id,actor,'Sửa đổi','Tạo hạng mục '+code+' · '+name);return{code:200,id:id};
}
function proposeChange(S,a,actor){
  var o=S.objects.filter(function(x){return x.id===a.obj;})[0];if(!o)return{code:404,msg:'Không tìm thấy hạng mục.'};
  if(!String(a.after||'').trim()||!String(a.reason||'').trim())return{code:422,msg:'Cần nội dung mới và lý do.',fields:['after','reason']};
  if(o.revs.some(function(r){return r.status==='Đang trình'||r.status==='Đã duyệt, chờ phát hành';}))return{code:409,msg:'Hạng mục đang có một đề xuất chưa xong. Xử lý đề xuất đó trước.'};
  var crId=nextCode(S.changes.map(function(c){return c.id;}),'CR',2);
  var cost=Math.round(Number(a.cost)||0),days=Math.round(Number(a.days)||0);
  var cur=o.revs.filter(function(r){return r.rev===o.cur;})[0];
  var f=clone(cur.f);var mk=f['Vật liệu mặt']!=null?'Vật liệu mặt':f['Vật liệu']!=null?'Vật liệu':f['Quy cách']!=null?'Quy cách':'Vật liệu';
  var before=a.before||f[mk]||'';f[mk]=a.after;
  var rev=String(Math.max.apply(null,o.revs.map(function(r){return Number(r.rev);}))+1).padStart(2,'0');
  o.revs.push({rev:rev,date:S.asOf.slice(0,5),by:'Đề xuất '+crId,status:'Đang trình',f:f});
  var impact=(cost>=0?'+':'')+(cost/1e6).toLocaleString('vi-VN')+' triệu · '+(days>=0?'+':'')+days+' ngày';
  var cr={id:crId,obj:o.id,at:stamp(S),sev:a.sev==='Lớn'?'Lớn':'Nhỏ',kind:a.kind||'Vật liệu',before:before,after:a.after,impact:impact,cost:cost,days:days,status:'Chờ duyệt',reason:a.reason,by:actor};
  S.changes.push(cr);
  var decId=nextCode(S.decisions.map(function(d){return d.id;}),'D',2);
  var curId=a.curOptId||'HT',newId=a.newOptId||'DX';
  cr.dec=decId;
  S.decisions.push({id:decId,obj:o.id,cr:crId,title:a.title||('Quyết định '+crId+' · '+o.name),due:a.due||'',dueLabel:a.due?('Trước '+a.due):'Chưa đặt hạn',urgent:a.urgent?1:0,rank:S.decisions.length,summary:a.summary||(before+' → '+a.after+' · '+impact),late:a.late||'',by:actor,approver:'Chủ đầu tư',status:'Chờ quyết định',version:1,current:curId,rec:a.rec==='new'?newId:curId,
    opts:[{id:curId,name:before,desc:'Giữ phương án hiện hành',price:Number(a.curPrice)||0,deliver:a.curDeliver||'',maker:'',origin:'',color:['#eee6d8','#afa094'],scores:[null,null,null,null,null,null],ok:1},
          {id:newId,name:a.after,desc:a.reason,price:(Number(a.curPrice)||0)+cost,deliver:a.newDeliver||'',maker:'',origin:'',color:['#d6b683','#724933'],scores:[null,null,null,null,null,null],ok:1}]});
  audit(S,o.id,actor,'Sửa đổi','Trình '+crId+' · '+before+' → '+a.after+' · '+impact);
  return{code:200,id:crId};
}
LOGIC_FUNCS.push(nextCode,addObject,proposeChange);

/* ---------- Sổ thay đổi theo tầng/khu vực (dữ liệu thật từ mail, biên bản họp) ----------
   Mỗi dòng ghi theo khu vực; ô boq/obj để trống được, gắn mã BOQ hoặc hạng mục khi có. */
var LOG_FIELDS=['date','floor','area','trade','content','source','status','confirmedBy','confirmedAt','ref','mep','costImpact','note','boq','obj','supersededBy','mailUrl'];
var LOG_STATUS=['Đề xuất','Chờ thông tin','Chờ xác nhận','Đang đề xuất','Đã xác nhận','Ghi nhận','Đã cập nhật bản vẽ','Đã chốt','Thay thế','Từ chối'];
var TODO_FIELDS=['task','owner','since','due','related','status','note','kind','floor','blocks'];
function hasRole(u,list){return!!u&&(u.roles||[u.role]).some(function(x){return list.indexOf(x)>=0;});}
function logDone(r){return /Đã xác nhận|Ghi nhận|Đã cập nhật|Đã chốt|Thay thế|Từ chối/.test(String(r.status||''))&&!/\(.*chờ/.test(String(r.status||''));}
function logSummary(S){var L=S.log||[];return{total:L.length,done:L.filter(logDone).length,open:L.filter(function(r){return!logDone(r);}).length,
  mep:L.filter(function(r){return!logDone(r)&&/^(Có|Chờ)/.test(String(r.mep||''));}).length,unlinked:L.filter(function(r){return!r.boq&&!logObjs(S,r).ids.length&&!/Thay thế/.test(String(r.status));}).length};}
function logSave(S,a,u,actor){
  S.log=S.log||[];a=a||{};
  var mgr=hasRole(u,['cdt','qlda','admin']);
  if(!mgr&&!hasRole(u,['nt','tk']))return{code:403,msg:'Vai trò này chỉ xem sổ thay đổi.'};
  var row=a.id?S.log.filter(function(r){return r.id===a.id;})[0]:null;
  if(a.id&&!row)return{code:404,msg:'Không tìm thấy '+a.id+'.'};
  if(row&&!mgr)return{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA sửa dòng đã ghi. Nhà thầu ghi đề xuất mới.'};
  if(a.obj&&!S.objects.some(function(o){return o.id===a.obj;}))return{code:422,msg:'Hạng mục gắn kèm không tồn tại.'};
  if(a.status&&LOG_STATUS.indexOf(a.status)<0&&!/^Đã xác nhận/.test(a.status))return{code:422,msg:'Trạng thái không hợp lệ.'};
  var today=S.asOf.slice(0,10),before=row?row.status:'';
  if(!row){
    if(!String(a.content||'').trim())return{code:422,msg:'Cần nội dung thay đổi.',fields:['content']};
    var n=S.log.reduce(function(m,r){var k=Number(String(r.id).replace(/\D/g,''))||0;return Math.max(m,k);},0)+1;
    row={id:'TD'+String(n).padStart(2,'0')};LOG_FIELDS.forEach(function(k){row[k]='';});row.date=today;S.log.push(row);
    if(!mgr)a.status='Đề xuất';
  }
  LOG_FIELDS.forEach(function(k){if(a[k]!=null)row[k]=String(a[k]);});
  if(!row.status)row.status='Đề xuất';
  if(/^Đã xác nhận/.test(row.status)&&before!==row.status&&!a.confirmedBy){row.confirmedBy=u.name||u.email;row.confirmedAt=today;}
  audit(S,row.obj||'',actor,'Sửa đổi',(before?'Sổ thay đổi '+row.id+': '+before+' → '+row.status:'Ghi '+row.id+' ('+row.status+')')+' · '+String(row.content).slice(0,80)+(row.boq?' · BOQ '+row.boq:''));
  return{code:200,id:row.id,msg:'Đã ghi '+row.id+'.'};
}
function todoSave(S,a,u,actor){
  S.todo=S.todo||[];a=a||{};
  if(!hasRole(u,['cdt','qlda','admin','gs']))return{code:403,msg:'Chỉ Chủ đầu tư, Ban QLDA hoặc Giám sát cập nhật việc chờ.'};
  var row=a.id?S.todo.filter(function(r){return r.id===a.id;})[0]:null;
  if(a.id&&!row)return{code:404,msg:'Không tìm thấy '+a.id+'.'};
  if(!row){if(!String(a.task||'').trim())return{code:422,msg:'Cần nội dung việc.'};
    var n=S.todo.reduce(function(m,r){return Math.max(m,Number(String(r.id).replace(/\D/g,''))||0);},0)+1;
    row={id:'VC'+String(n).padStart(2,'0')};TODO_FIELDS.forEach(function(k){row[k]='';});row.since=S.asOf.slice(0,10);row.status='Mở';S.todo.push(row);}
  TODO_FIELDS.forEach(function(k){if(a[k]!=null)row[k]=String(a[k]);});
  audit(S,'',actor,'Sửa đổi','Việc chờ '+row.id+' · '+row.status+' · '+String(row.task).slice(0,80));
  return{code:200,id:row.id,msg:'Đã ghi '+row.id+'.'};
}
function todoLate(S,r){if(/Đóng|Xong/.test(String(r.status)))return false;var m=String(r.due||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/),n=String(S.asOf).match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);if(!m||!n)return false;
  return new Date(+m[3],+m[2]-1,+m[1])<new Date(+n[3],+n[2]-1,+n[1]);}
LOGIC_FUNCS.push(hasRole,logDone,logSummary,logSave,todoSave,todoLate);
LOGIC_CONSTS.LOG_FIELDS=LOG_FIELDS;LOGIC_CONSTS.LOG_STATUS=LOG_STATUS;LOGIC_CONSTS.TODO_FIELDS=TODO_FIELDS;

/* ---------- bảng điều hành khi chưa có hạng mục: dùng sổ thay đổi, việc chờ, lịch, hợp đồng ---------- */
function dmy(s){var m=String(s||'').match(/(\d{1,2})\/(\d{1,2})\/(\d{4})/);return m?new Date(+m[3],+m[2]-1,+m[1]):null;}
function ownerWait(S){
  var out=[];
  (S.todo||[]).forEach(function(r){if(/Đóng|Xong/.test(String(r.status))||!/Wings/i.test(String(r.owner))||(typeof isGate==='function'&&isGate(r)))return;
    out.push({kind:'todo',id:r.id,title:r.task,who:r.owner,since:r.since,due:r.due,late:todoLate(S,r),related:r.related});});
  (S.log||[]).forEach(function(r){if(!/^(Đề xuất|Chờ xác nhận|Đang đề xuất)$/.test(String(r.status)))return;
    out.push({kind:'log',id:r.id,title:r.content,who:'Wings cần trả lời 2NT',since:r.date,due:'',late:false,related:(r.floor?'T'+r.floor+' · ':'')+r.area});});
  var t=function(x){var d=dmy(x.due);return d?d.getTime():9e15;},s=function(x){var d=dmy(x.since);return d?d.getTime():0;};
  return out.sort(function(a,b){return(b.late-a.late)||(t(a)-t(b))||(s(a)-s(b));});
}
function schedStatus(S){
  var G=S.gantt||[],st=dmy(S.project&&S.project.ganttStart),now=dmy(S.asOf);if(!G.length||!st||!now)return null;
  var day=Math.round((now-st)/864e5)+1,T=G.filter(function(g){return g.id==='TONG';})[0],stages=G.filter(function(g){return isStage(g);});
  var span=T&&T.c?T.c.slice():[1,Math.max.apply(null,stages.map(function(g){return g.c[1];}).concat([1]))];
  var ss=dmy(S.project&&S.project.siteStart);if(ss)span[0]=Math.round((ss-st)/864e5)+1;
  var pct=Math.max(0,Math.min(100,Math.round((day-span[0]+1)/(span[1]-span[0]+1)*1000)/10));
  var done=stages.filter(function(g){return g.a&&g.a[1];}),
      overdue=stages.filter(function(g){return!(g.a&&g.a[1])&&g.c[1]<day;}),
      running=stages.filter(function(g){return!(g.a&&g.a[1])&&g.c[0]<=day&&g.c[1]>=day;}),
      next=stages.filter(function(g){return g.c[0]>day;}).sort(function(a,b){return a.c[0]-b.c[0];})[0]||null;
  return{day:day,siteDay:day-span[0]+1,start:span[0],total:span[1]-span[0]+1,pct:pct,stages:stages.length,done:done.length,overdue:overdue,running:running,next:next};
}
function contractSum(S){var C=S.cost||[];if(!C.length)return null;
  var v=C.reduce(function(a,r){return a+(Number(r.committed)||Number(r.base)||0);},0),p=C.reduce(function(a,r){return a+(Number(r.paid)||0);},0);
  return{value:v,paid:p,pct:v?Math.round(p/v*100):0};}
function costRisk(S){return(S.log||[]).filter(function(r){return/tăng|Có \(|^Có|phát sinh/i.test(String(r.costImpact||''))&&!/Thay thế|Từ chối/.test(String(r.status));});}
LOGIC_FUNCS.push(dmy,ownerWait,schedStatus,contractSum,costRisk);

/* ---------- 10 giai đoạn nghiệm thu thật (tab TienDo NT01–NT10) ---------- */
/* Hạng mục BOQ gắn vào giai đoạn theo nhóm công tác; cột stage trên DoiTuong (nếu có) ghi đè. GĐ10 kiểm tra tổng thể gồm mọi hạng mục. */
function stagesOf(o){
  var n=String(o.name||'').toLowerCase(),c=String(o.code||''),fl=String(o.floor||'').replace(/^0/,''),s=[];
  if(o.stage)s=String(o.stage).split(/[,+; ]+/).filter(String);
  else if(/-NT-/.test(c))s=['NT09'];
  else if(/-ME-/.test(c))s=['NT03','NT08'];
  else if(/sàn/.test(n))s=(fl==='6'?['NT01']:[]).concat(['NT05','NT07']);
  else if(/vách|trần/.test(n))s=['NT02','NT04'];
  else if(/cửa/.test(n))s=['NT06'];
  else if(/chuẩn bị/.test(n))s=['NT01'];
  else s=['NT09'];
  if(s.indexOf('NT10')<0)s.push('NT10');return s;}
function stageList(S){var sc=schedStatus(S),day=sc?sc.day:0;
  return(S.gantt||[]).filter(isStage).map(function(g,i){
    var st=g.a&&g.a[1]?'done':g.c[1]<day?'late':g.c[0]<=day?'cur':'';
    return{id:g.id,name:g.name,short:String(g.name).replace(/^GĐ\d+\s*/,''),no:(String(g.name).match(/^GĐ(\d+)/)||[])[1]||String(i+1),c:g.c,a:g.a,state:st,
      items:(S.objects||[]).filter(function(o){return stagesOf(o).indexOf(g.id)>=0;}).length,
      floors:projFloors(S).map(function(f){return{f:f,done:floorAcc(S,g.id,f)};})};});}
function realAlerts(S){var A=siteAlerts(S).concat(typeof stepAlerts==='function'?stepAlerts(S):[]).concat(typeof inspAlerts==='function'?inspAlerts(S):[]),now=dmy(S.asOf),sc=schedStatus(S);
  (S.todo||[]).forEach(function(r){if(todoLate(S,r))A.push({rule:'Việc chờ quá hạn',target:r.id,sev:'Cao',text:String(r.task).slice(0,140)+' · hạn '+r.due,owner:r.owner||'—'});});
  if(sc)sc.overdue.forEach(function(g){A.push({rule:'Quá lịch chưa có biên bản',target:g.id,sev:'Trung bình',text:g.name+' · lịch xong '+dayLbl(S,g.c[1])+', chưa ghi biên bản',owner:'Giám sát'});});
  (S.log||[]).forEach(function(r){if(!/^(Đề xuất|Chờ xác nhận|Đang đề xuất)$/.test(String(r.status)))return;var d=dmy(r.date);
    if(d&&now&&(now-d)/864e5>3)A.push({rule:'Wings chưa trả lời quá 3 ngày',target:r.id,sev:'Trung bình',text:String(r.content).slice(0,140)+' · từ '+r.date,owner:'Wings'});});
  (S.log||[]).forEach(function(r){if(!logDone(r)&&/^(Có|Chờ)/.test(String(r.mep||'')))A.push({rule:'Ảnh hưởng MEP chưa chốt',target:r.id,sev:'Trung bình',text:String(r.content).slice(0,140),owner:'Thiết kế / 2NT'});});
  costRisk(S).forEach(function(r){A.push({rule:'Có thể phát sinh chi phí',target:r.id,sev:'Thấp',text:String(r.content).slice(0,140)+' · '+r.costImpact,owner:'QS'});});
  return A;}
LOGIC_FUNCS.push(stagesOf,stageList,realAlerts);

/* Ghi nghiệm thu một giai đoạn: lưu ngày bắt đầu và ngày nghiệm thu thực tế (đổi sang số ngày tính từ ganttStart) vào TienDo, ghi nhật ký kèm số biên bản. */
function stageAccept(S,a,u,actor){
  a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư ghi nghiệm thu giai đoạn.'};
  var g=(S.gantt||[]).filter(function(x){return x.id===a.id&&x.id!=='TONG';})[0];if(!g)return{code:404,msg:'Không tìm thấy giai đoạn.'};
  var st=dmy(S.project&&S.project.ganttStart);if(!st)return{code:422,msg:'Dự án chưa có ngày bắt đầu lịch (ganttStart).'};
  S.accept=S.accept||[];
  var fl=floorsOf(a.floor)[0]||'';if(fl&&projFloors(S).indexOf(fl)<0)return{code:422,msg:'Dự án không có tầng '+fl+'.'};
  if(a.clear){if(!hasRole(u,['cdt','admin']))return{code:403,msg:'Chỉ Chủ đầu tư được xóa ghi nhận nghiệm thu.'};
    g.a=null;S.accept.forEach(function(r){if(r.stage===g.id&&r.status!=='Đã hủy'&&(!fl||String(r.floor||'')===fl))r.status='Đã hủy';});
    audit(S,'',actor,'Nghiệm thu','Xóa ghi nhận nghiệm thu '+g.name+(a.note?' · '+a.note:''));return{code:200,msg:'Đã xóa ghi nhận nghiệm thu '+g.id+'.'};}
  var e=dmy(a.end),b=dmy(a.start)||null;if(!e)return{code:422,msg:'Nhập ngày nghiệm thu dạng dd/mm/yyyy.'};
  if(!String(a.note||'').trim())return{code:422,msg:'Nhập số biên bản hoặc ghi chú nghiệm thu.'};
  var day=function(d){return Math.round((d-st)/864e5)+1;},de=day(e),db=b?day(b):(g.c?g.c[0]:de);
  if(db>de)return{code:422,msg:'Ngày bắt đầu sau ngày nghiệm thu.'};
  var now=dmy(S.asOf);if(now&&e>now)return{code:422,msg:'Ngày nghiệm thu không được sau hôm nay.'};
  var scope=String(a.scope||'').trim(),full=isStage(g)?(a.full===true||a.full==='TRUE'||!scope):true;
  var miss=isStage(g)?prereqMissing(S,g.id,scope,fl):[];
  if(miss.length){
    if(!hasRole(u,['cdt','admin'])||!String(a.override||'').trim())return{code:422,msg:'Chưa thể ghi nghiệm thu '+stageNo(g.id)+(fl?' tầng '+fl:'')+': '+miss.map(stageNo).join(', ')+' (công việc che khuất / điều kiện trước) chưa có biên bản'+(scope?' cho khu vực "'+scope+'"':'')+'. Chỉ Chủ đầu tư được ghi vượt, kèm lý do.',missing:miss};
  }
  var n=S.accept.reduce(function(m,r){return Math.max(m,Number(String(r.id).replace(/\D/g,''))||0);},0)+1;
  S.accept.push({id:'BB'+String(n).padStart(3,'0'),stage:g.id,date:a.end,scope:scope||(fl?'Tầng '+fl:'Toàn bộ'),full:full?'TRUE':'FALSE',ref:String(a.note).slice(0,300),by:actor,at:S.asOf,override:miss.length?String(a.override):'',status:'Hiệu lực',floor:fl});
  if(full&&!fl)g.a=[db,de];
  if(full&&fl&&projFloors(S).every(function(f){return floorAcc(S,g.id,f);})){var ds=acceptsOf(S,g.id).filter(function(r){return String(r.full).toUpperCase()==='TRUE';}).map(function(r){return day(dmy(r.date));}).filter(function(x){return x;});
    g.a=[Math.min.apply(null,[db].concat(ds)),Math.max.apply(null,[de].concat(ds))];}
  audit(S,'',actor,'Nghiệm thu','Nghiệm thu '+g.name+(fl?' tầng '+fl:'')+(full?'':' (một phần: '+scope+')')+' ngày '+a.end+' · '+String(a.note).slice(0,200)+(miss.length?' · GHI VƯỢT điều kiện '+miss.join(',')+': '+a.override:''));
  return{code:200,msg:'Đã ghi nghiệm thu '+stageNo(g.id)+(fl?' tầng '+fl:'')+(full?'':' một phần ('+scope+')')+' ngày '+a.end+'.'};}
LOGIC_FUNCS.push(stageAccept);

/* ---------- Liên kết giữa các bảng: sổ thay đổi ⇄ hạng mục BOQ ⇄ giai đoạn ⇄ việc chờ ---------- */
/* Dòng sổ có cột obj (gắn tay) thì dùng obj; nếu trống thì tự gắn theo tầng + nhóm công tác. Gắn tay luôn thắng. */
function floorsOf(f){return(String(f||'').match(/\d+/g)||[]).map(function(x){return String(Number(x));});}
function linkRules(){return[[/sàn|thảm|vinyl/i,function(o){return/Công tác sàn/i.test(o.name);}],[/vách/i,function(o){return/Công tác vách/i.test(o.name);}],
  [/trần/i,function(o){return/Công tác trần/i.test(o.name);}],[/cửa/i,function(o){return/Công tác cửa/i.test(o.name);}],
  [/nội thất|vật liệu/i,function(o){return/-NT-/.test(o.code);}],[/mep|điện/i,function(o){return/-ME-/.test(o.code);}]];}
function logObjs(S,r){
  var objs=S.objects||[];
  if(r.obj){var ids=String(r.obj).split(/[,;+ ]+/).filter(String);return{auto:false,ids:objs.filter(function(o){return ids.indexOf(o.id)>=0||ids.indexOf(o.code)>=0;}).map(function(o){return o.id;})};}
  var fl=floorsOf(r.floor),tr=String(r.trade||''),tests=linkRules().filter(function(x){return x[0].test(tr);}).map(function(x){return x[1];});
  if(!tests.length||!fl.length)return{auto:true,ids:[]};
  return{auto:true,ids:objs.filter(function(o){return fl.indexOf(String(Number(o.floor)))>=0&&tests.some(function(t){return t(o);});}).map(function(o){return o.id;})};}
function refIds(t){return String(t||'').match(/\b(TD|VC)\d{2,}\b/g)||[];}
function logsOfObj(S,id){return(S.log||[]).filter(function(r){return logObjs(S,r).ids.indexOf(id)>=0;});}
function todosOfLog(S,id){return(S.todo||[]).filter(function(t){return refIds(t.related).indexOf(id)>=0;});}
function stagesOfLog(S,r){var out=[];logObjs(S,r).ids.forEach(function(id){var o=(S.objects||[]).filter(function(x){return x.id===id;})[0];if(o)stagesOf(o).forEach(function(g){if(g!=='NT10'&&out.indexOf(g)<0)out.push(g);});});return out.sort();}
function logsOfStage(S,g){return(S.log||[]).filter(function(r){return stagesOfLog(S,r).indexOf(g)>=0;});}
function boqValue(o){var r=(o.revs||[])[0];var v=r&&r.f?r.f['Giá trị BOQ (trước VAT)']:null;return Number(String(v==null?'':v).replace(/[^\d.-]/g,''))||0;}
LOGIC_FUNCS.push(linkRules,floorsOf,logObjs,refIds,logsOfObj,todosOfLog,stagesOfLog,logsOfStage,boqValue);

/* ---------- Ưu tiên 1+2 (12/12): mốc hợp đồng ⇄ mục tiêu khai trương, việc chuẩn bị, báo cáo công trường, khối lượng nghiệm thu, che khuất ---------- */
/* TienDo: TONG = tổng; NTxx = 10 giai đoạn nghiệm thu; CBxx = việc chuẩn bị trước khi nhận mặt bằng (không tính là giai đoạn). */
function isStage(g){return!!g&&!!g.c&&g.id!=='TONG'&&!/^CB/.test(g.id);}
function prepList(S){var sc=schedStatus(S),day=sc?sc.day:0;return(S.gantt||[]).filter(function(g){return/^CB/.test(g.id)&&g.c;}).map(function(g){
  return{id:g.id,name:g.name,c:g.c,a:g.a,state:g.a&&g.a[1]?'done':g.c[1]<day?'late':g.c[0]<=day?'cur':''};});}
function stageNo(id){return /^NT\d+/.test(id)?'GĐ'+Number(String(id).slice(2)):id;}
function dayLbl(S,d){var st=dmy(S.project&&S.project.ganttStart);if(!st||d==null)return'';var x=new Date(st.getTime());x.setDate(x.getDate()+Number(d)-1);return('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2);}
function dayDiff(a,b){var x=dmy(a),y=dmy(b);return x&&y?Math.round((x-y)/864e5):null;}
/* Hai cách so: hợp đồng (trách nhiệm 2NT) và mục tiêu của Wings (khai trương). Không suy ra từ % chênh. */
function deadlineStatus(S){var P=S.project||{},F=S.forecast||{},fc=F.date||'';
  return{forecast:fc,source:F.source||'',contractEnd:P.contractEnd||'',vsContract:P.contractEnd&&fc?dayDiff(fc,P.contractEnd):null,
    target:S.baseline||'',vsTarget:S.baseline&&fc?dayDiff(fc,S.baseline):null,openTarget:P.openTarget||'',openNote:P.openNote||'',
    openLate:P.openTarget&&fc?dayDiff(fc,P.openTarget):null};}
/* Điều kiện trước khi nghiệm thu: đóng trần/vách (GĐ4) cần khung (GĐ2) và MEP âm (GĐ3); thảm/vinyl (GĐ7) cần cán nền + đo ẩm (GĐ5); GĐ10 cần GĐ1–GĐ9 đủ. */
function stagePrereq(){return{NT04:['NT02','NT03'],NT07:['NT05'],NT10:['NT01','NT02','NT03','NT04','NT05','NT06','NT07','NT08','NT09']};}
function acceptsOf(S,id){return(S.accept||[]).filter(function(r){return r.stage===id&&r.status!=='Đã hủy';});}
function stageCovered(S,id,scope){var g=(S.gantt||[]).filter(function(x){return x.id===id;})[0];if(g&&g.a&&g.a[1])return true;
  var sc=String(scope||'').trim().toLowerCase();if(!sc)return false;
  return acceptsOf(S,id).some(function(r){return String(r.full).toUpperCase()==='TRUE'||String(r.scope).trim().toLowerCase()===sc;});}
function prereqMissing(S,id,scope,fl){var P=stagePrereq()[id]||[];
  if(id==='NT10')return P.filter(function(p){var g=(S.gantt||[]).filter(function(x){return x.id===p;})[0];return g&&!(g.a&&g.a[1])&&!(fl&&floorAcc(S,p,fl));});
  return P.filter(function(p){return!stageCovered(S,p,scope)&&!(fl&&floorAcc(S,p,fl));});}
/* Nghiệm thu theo tầng: mỗi giai đoạn có biên bản riêng T7, T6; giai đoạn xong khi mọi tầng có biên bản đủ (hoặc một biên bản chung). */
function projFloors(S){var f=[];(S.objects||[]).forEach(function(o){floorsOf(o.floor).forEach(function(x){if(f.indexOf(x)<0)f.push(x);});});
  (S.floorPlan||[]).forEach(function(r){floorsOf(r.floor).forEach(function(x){if(f.indexOf(x)<0)f.push(x);});});return f.sort(function(a,b){return b-a;});}
function floorAcc(S,id,f){var g=(S.gantt||[]).filter(function(x){return x.id===id;})[0];if(g&&g.a&&g.a[1])return true;f=String(Number(f)||'');
  return acceptsOf(S,id).some(function(r){return String(r.full).toUpperCase()==='TRUE'&&(!String(r.floor||'')||(f&&String(r.floor)===f));});}
/* Mỗi hạng mục chia phần giá trị theo giai đoạn; GĐ10 giữ 10%. Nghiệm thu đủ một giai đoạn thì phần đó được tính là khối lượng nghiệm thu. */
function stageShares(o){var s=stagesOf(o),m=s.filter(function(x){return x!=='NT10';}),k=m.join(',');
  var P={'NT01,NT05,NT07':[10,40,40],'NT05,NT07':[45,45],'NT02,NT04':[50,40],'NT03,NT08':[50,40]}[k];
  var out={};m.forEach(function(x,i){out[x]=P?P[i]:90/m.length;});out.NT10=10;return out;}
function acceptedPct(S,o){var sh=stepShares(S,o)||stageShares(o),f=floorsOf(o.floor)[0]||'';return Math.round(Object.keys(sh).reduce(function(a,id){return a+(floorAcc(S,id,f)?sh[id]:0);},0)*1000)/1000;}
/* Kế hoạch tự tính: theo lịch từng giai đoạn của hạng mục, tuyến tính trong khoảng ngày (khi tab DoiTuong không có cột plan). */
function planAuto(S,o){var sc=schedStatus(S);if(!sc)return 0;var lp=linePlanObj(S,o,sc.day);if(lp!=null)return lp;var sp=stepPlan(S,o);if(sp!=null)return sp;var sh=stageShares(o),G=S.gantt||[];
  return Math.round(Object.keys(sh).reduce(function(a,id){var g=G.filter(function(x){return x.id===id;})[0];if(!g||!g.c)return a;
    var f=Math.max(0,Math.min(1,(sc.day-g.c[0]+1)/(g.c[1]-g.c[0]+1)));return a+sh[id]*f;},0)*10)/10;}
/* Khối lượng nghiệm thu lũy kế toàn gói, theo trọng số giá trị BOQ; mốc thanh toán đợt 2 = 80%. */
function volumeStatus(S){var xs=(S.objects||[]).filter(function(o){return o.w>0;});if(!xs.length)return null;var W=xs.reduce(function(a,o){return a+o.w;},0);
  var acc=xs.reduce(function(a,o){return a+o.w*acceptedPct(S,o);},0)/W,ver=xs.reduce(function(a,o){return a+o.w*Math.min(100,Number(o.act)||0);},0)/W,
      plan=xs.reduce(function(a,o){return a+o.w*planAuto(S,o);},0)/W;
  return{accepted:Math.round(acc*10)/10,verified:Math.round(ver*10)/10,plan:Math.round(plan*10)/10,threshold:80,reached:acc>=80};}
/* Báo cáo công trường (tab BaoCao): nhà thầu hoặc giám sát ghi; Giám sát / Ban QLDA / Chủ đầu tư xác nhận thì % lũy kế mới vào hạng mục. */
function reportSave(S,a,u,actor){
  S.reports=S.reports||[];a=a||{};
  if(!hasRole(u,['nt','gs','qlda','cdt','admin']))return{code:403,msg:'Vai trò này chỉ xem báo cáo công trường.'};
  var d=dmy(a.date),now=dmy(S.asOf);if(!d)return{code:422,msg:'Nhập ngày báo cáo dạng dd/mm/yyyy.',fields:['date']};
  if(now&&d>now)return{code:422,msg:'Ngày báo cáo không được sau hôm nay.',fields:['date']};
  if(!String(a.work||'').trim())return{code:422,msg:'Cần mô tả công việc đã làm.',fields:['work']};
  var o=null;if(a.obj){o=(S.objects||[]).filter(function(x){return x.id===a.obj;})[0];if(!o)return{code:422,msg:'Hạng mục không tồn tại.'};
    if(!canSee(u,o))return{code:403,msg:'Hạng mục này ngoài phạm vi được giao.'};}
  var pct=a.pct===''||a.pct==null?'':Number(a.pct);if(pct!==''&&(isNaN(pct)||pct<0||pct>100))return{code:422,msg:'% lũy kế phải từ 0 đến 100.',fields:['pct']};
  if(pct!==''&&!o)return{code:422,msg:'Muốn báo % lũy kế thì chọn hạng mục BOQ.',fields:['obj']};
  var steps=parseSteps(a.steps);if(steps===null)return{code:422,msg:'Danh sách bước không hợp lệ.'};var se=checkSteps(S,u,steps);if(se)return typeof se==='string'?{code:422,msg:se}:se;
  var n=S.reports.reduce(function(m,r){return Math.max(m,Number(String(r.id).replace(/\D/g,''))||0);},0)+1;
  var r={id:'BC'+String(n).padStart(3,'0'),date:a.date,floor:String(a.floor||(o?o.floor:'')),area:String(a.area||''),stage:String(a.stage||''),obj:o?o.id:'',work:String(a.work).slice(0,500),
    pct:pct===''?'':String(pct),qty:String(a.qty||''),crew:String(a.crew||''),blocker:String(a.blocker||''),photo:String(a.photo||''),by:actor,at:S.asOf,status:'Chờ xác nhận',verifiedBy:'',verifiedAt:'',note:'',slot:String(a.slot||''),steps:steps.length?JSON.stringify(steps.map(function(x){return{obj:x.obj,seq:String(x.seq),pct:Number(x.pct)};})):''};
  S.reports.push(r);audit(S,r.obj,actor,'Báo cáo công trường','Ghi '+r.id+' · '+r.work.slice(0,80)+(pct!==''?' · '+pct+'% lũy kế':''));
  return{code:200,id:r.id,msg:'Đã ghi '+r.id+'. Chờ Giám sát xác nhận.'};}
function reportVerify(S,a,u,actor){
  a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư xác nhận báo cáo.'};
  var r=(S.reports||[]).filter(function(x){return x.id===a.id;})[0];if(!r)return{code:404,msg:'Không tìm thấy báo cáo.'};
  if(r.status!=='Chờ xác nhận')return{code:409,msg:r.id+' đã '+String(r.status).toLowerCase()+'.'};
  var ok=a.ok===true||a.ok==='true';if(!ok&&!String(a.note||'').trim())return{code:422,msg:'Trả lại báo cáo cần ghi lý do.',fields:['note']};
  r.status=ok?'Đã xác nhận':'Trả lại';r.verifiedBy=actor;r.verifiedAt=S.asOf;r.note=String(a.note||'');
  var o=r.obj?(S.objects||[]).filter(function(x){return x.id===r.obj;})[0]:null,msg2='';
  if(ok&&o&&r.pct!==''&&!r.steps){var before=Number(o.act)||0;setObjAct(S,o,r.pct,actor);msg2=' · '+o.code+' '+before+'% → '+o.act+'%';}
  if(ok&&r.steps){var ch=applySteps(S,r,actor);if(ch.length)msg2=' · '+ch.join(', ');}
  audit(S,r.obj,actor,'Báo cáo công trường',(ok?'Xác nhận ':'Trả lại ')+r.id+msg2+(a.note?' · '+a.note:''));
  return{code:200,msg:(ok?'Đã xác nhận ':'Đã trả lại ')+r.id+msg2+'.'};}
function siteAlerts(S){var A=[],sc=schedStatus(S),now=dmy(S.asOf);if(!sc)return A;
  var G=S.gantt||[],gg=function(id){return G.filter(function(x){return x.id===id;})[0];};
  var FL=projFloors(S);['NT04','NT07'].forEach(function(id){var g=gg(id);if(!g||!g.c||(g.a&&g.a[1]))return;
    (FL.length?FL:['']).forEach(function(f){var w=f?stageWin(S,id,f):g.c;if(!w||sc.day<w[0]||(f&&floorAcc(S,id,f)))return;
      var miss=(stagePrereq()[id]||[]).filter(function(p){return!(gg(p)&&gg(p).a&&gg(p).a[1])&&!acceptsOf(S,p).some(function(r){return!f||!String(r.floor||'')||String(r.floor)===f;});});
      if(miss.length)A.push({rule:'Công việc che khuất chưa nghiệm thu',target:id,sev:'Cao',text:(f?'Tầng '+f+' · ':'')+stageNo(id)+' đã đến lịch nhưng '+miss.map(stageNo).join(', ')+' chưa có biên bản. Không đóng trần/vách, không trải sàn ở khu vực chưa nghiệm thu.',owner:'Giám sát'});});});
  prepList(S).forEach(function(p){if(p.state==='late')A.push({rule:'Việc chuẩn bị chưa ghi hoàn thành',target:p.id,sev:'Trung bình',text:p.name+' · lịch xong '+dayLbl(S,p.c[1])+', chưa ghi ngày hoàn thành / văn bản',owner:'Ban QLDA'});});
  (S.reports||[]).forEach(function(r){var d=dmy(r.at)||dmy(r.date);if(r.status==='Chờ xác nhận'&&d&&now&&(now-d)/864e5>2)A.push({rule:'Báo cáo chờ xác nhận quá 2 ngày',target:r.id,sev:'Trung bình',text:String(r.work).slice(0,140),owner:'Giám sát'});});
  var dl=deadlineStatus(S);if(dl.vsContract!=null&&dl.vsContract>0)A.push({rule:'Dự báo trễ so với hợp đồng',target:'TONG',sev:'Cao',text:'Dự báo '+dl.forecast+', hợp đồng '+dl.contractEnd+' (trễ '+dl.vsContract+' ngày lịch)',owner:'2NT'});
  return A;}
LOGIC_FUNCS.push(isStage,prepList,stageNo,dayLbl,dayDiff,deadlineStatus,stagePrereq,acceptsOf,stageCovered,prereqMissing,projFloors,floorAcc,stageShares,acceptedPct,planAuto,volumeStatus,reportSave,reportVerify,siteAlerts);

/* ---------- Hình ảnh (tab HinhAnh): mỗi ảnh lưu một lần, gắn được vào nhiều chỗ (hạng mục, giai đoạn, báo cáo, thay đổi, việc chờ). ---------- */
function photoKinds(){return['Thực tế','Thiết kế','Mẫu duyệt','Biên bản','Hiện trạng','Trước khi sửa','Sau khi sửa'];}
function splitIds(v){return String(v==null?'':v).split(/[,;\s]+/).filter(String);}
function photoVisible(S,u,p){var ids=splitIds(p.obj);if(!ids.length)return true;
  return ids.some(function(id){var o=(S.objects||[]).filter(function(x){return x.id===id;})[0];return!!o&&canSee(u,o);});}
function photoCheck(S,a,u){a=a||{};
  if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư thêm ảnh.'};
  var n=(a.photos||[]).length;if(!n)return{code:422,msg:'Chưa chọn ảnh.'};if(n>6)return{code:422,msg:'Mỗi lần gửi tối đa 6 ảnh.'};
  var bad=splitIds(a.obj).filter(function(id){var o=(S.objects||[]).filter(function(x){return x.id===id;})[0];return!o||!canSee(u,o);});
  if(bad.length)return{code:404,msg:'Không tìm thấy hạng mục '+bad.join(', ')+'.'};
  if(a.report&&!(S.reports||[]).some(function(r){return r.id===a.report;}))return{code:404,msg:'Không tìm thấy báo cáo '+a.report+'.'};
  if(a.kt&&!(S.insp||[]).some(function(r){return r.id===a.kt;}))return{code:404,msg:'Không tìm thấy phiếu kiểm tra '+a.kt+'.'};
  if(a.ph&&!(S.finds||[]).some(function(r){return r.id===a.ph&&(!a.kt||r.kt===a.kt);}))return{code:404,msg:'Không tìm thấy phát hiện '+a.ph+'.'};
  if(a.kind&&photoKinds().indexOf(a.kind)<0)return{code:422,msg:'Loại ảnh không hợp lệ.'};
  if(a.date&&!dmy(a.date))return{code:422,msg:'Ngày ảnh dạng dd/mm/yyyy.'};
  return null;}
function photoAddRows(S,a,files,u,actor){
  var e=photoCheck(S,a,u);if(e)return e;S.photos=S.photos||[];
  var n=S.photos.reduce(function(m,p){return Math.max(m,Number(String(p.id).replace(/\D/g,''))||0);},0),ids=[];
  var objs=splitIds(a.obj),o=objs.length?(S.objects||[]).filter(function(x){return x.id===objs[0];})[0]:null;
  var rp=a.report?(S.reports||[]).filter(function(r){return r.id===a.report;})[0]:null,kt=a.kt?(S.insp||[]).filter(function(r){return r.id===a.kt;})[0]:null;if(!rp&&kt)rp={floor:kt.floor,area:kt.area,stage:''};
  files.forEach(function(f){n++;var id='HA'+String(n).padStart(4,'0');ids.push(id);
    S.photos.push({id:id,date:a.date||String(S.asOf).slice(0,10),floor:String(a.floor||(rp&&rp.floor)||(o?o.floor:'')),area:String(a.area||(rp&&rp.area)||''),
      obj:objs.join(','),stage:splitIds(a.stage||(rp&&rp.stage)).join(','),report:a.report||'',log:splitIds(a.log).join(','),todo:splitIds(a.todo).join(','),
      kind:a.kind||'Thực tế',caption:String(a.caption||'').slice(0,200),source:String(a.source||'Tải lên'),thumbId:f.thumbId,fullId:f.fullId,w:f.w||'',h:f.h||'',
      by:actor,at:S.asOf,status:'',mailUrl:String(a.mailUrl||''),kt:String(a.kt||''),ph:String(a.ph||'')});});
  audit(S,o?o.id:'',actor,'Bằng chứng','Thêm '+files.length+' ảnh '+(a.kind||'Thực tế').toLowerCase()+(a.report?' · '+a.report:'')+(a.kt?' · '+a.kt+(a.ph?'/'+a.ph:''):'')+' · '+ids.join(', '));
  return{code:200,msg:'Đã thêm '+files.length+' ảnh.',ids:ids};}
function photoEdit(S,a,u,actor){a=a||{};
  if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư sửa ảnh.'};
  var p=(S.photos||[]).filter(function(x){return x.id===a.id;})[0];if(!p||!photoVisible(S,u,p))return{code:404,msg:'Không tìm thấy ảnh.'};
  if(a.kind!=null&&photoKinds().indexOf(a.kind)<0)return{code:422,msg:'Loại ảnh không hợp lệ.'};
  var ch=[];if(a.caption!=null){p.caption=String(a.caption).slice(0,200);ch.push('chú thích');}if(a.kind!=null){p.kind=a.kind;ch.push('loại '+a.kind);}
  if(a.hide!=null){p.status=a.hide?'Ẩn':'';ch.push(a.hide?'ẩn':'hiện lại');}
  audit(S,splitIds(p.obj)[0]||'',actor,'Bằng chứng','Ảnh '+p.id+': '+ch.join(', '));
  return{code:200,msg:(a.hide?'Đã ẩn ':'Đã cập nhật ')+p.id+'.'};}
LOGIC_FUNCS.push(photoKinds,splitIds,photoVisible,photoCheck,photoAddRows,photoEdit);

/* ---------- Phương án tiến độ 13/12: lịch theo tầng, % theo bước công việc, cổng và hạn chót, nhật ký công trường ---------- */
/* BuocViec = mẫu bước theo nhóm việc (Chủ đầu tư / Ban QLDA tự sửa trọng số); TienDoBuoc = % từng bước của từng hạng mục;
   KeHoach = ngày bắt đầu/kết thúc của mỗi giai đoạn trên từng tầng; ViecCho có kind/floor/blocks thì là "cổng" chặn giai đoạn. */
var STEP_FIELDS=['grp','match','seq','step','w','stage','lead','days','gate'];
var DIARY_KINDS=['Thang máy','Điện, nước','An toàn','Vệ sinh, rác','Yêu cầu BQL','Thời tiết','Khác'];
var GATE_KINDS=['Wings chốt','Nghiệm thu che khuất','BQL','IWG, IT','Thay đổi'];
function stepDefaults(){var R=[],add=function(grp,match,rows){rows.forEach(function(x,i){R.push({grp:grp,match:match,seq:String(i+1),step:x[0],w:x[1],stage:x[2],lead:x[3]||0,days:x[4]||0,gate:x[5]||''});});};
  add('Sàn','cong tac san',[['Đục, xử lý bề mặt',20,'NT01'],['Cán nền',30,'NT05'],['Bảo dưỡng, đo ẩm',10,'NT05'],['Đặt hàng thảm, vinyl',10,'NT07',2,14,'Wings chốt mẫu thảm, vinyl'],['Trải thảm, vinyl',25,'NT07',0,0,'Sàn đạt độ ẩm, sơn xong'],['Vệ sinh, nghiệm thu',5,'NT07']]);
  add('Vách thạch cao','cong tac vach',[['Định vị',5,'NT02'],['Khung',25,'NT02'],['Bông, đóng mặt 1',15,'NT02'],['Đóng mặt 2',20,'NT04',0,0,'Nghiệm thu che khuất'],['Bả',15,'NT04'],['Sơn lót',10,'NT04'],['Sơn hoàn thiện',10,'NT10',0,0,'Cửa, thiết bị đã lắp']]);
  add('Trần thạch cao','cong tac tran',[['Ty treo, khung',30,'NT02'],['Đóng tấm',30,'NT04',0,0,'Nghiệm thu MEP trên trần'],['Bả',20,'NT04'],['Sơn lót',10,'NT04'],['Sơn hoàn thiện',10,'NT10',0,0,'Thiết bị trần đã lắp']]);
  add('Cửa, vách kính','cong tac cua',[['Duyệt shop drawing',10,'NT06',17,3,'Wings chốt layout, kích thước'],['Đo thực tế',5,'NT06',15,2],['Gia công',35,'NT06',1,14],['Lắp đặt',40,'NT06'],['Phụ kiện, hoàn thiện',10,'NT06']]);
  add('Công tác khác','cong tac khac',[['Chuẩn bị vật tư',20,'NT09',1,7],['Thi công',80,'NT09']]);
  add('Chuẩn bị','chuan bi',[['Che chắn, bảo vệ',50,'NT01'],['Dọn dẹp, vận chuyển',50,'NT10']]);
  add('Nội thất','-nt-',[['Duyệt mẫu màu',5,'NT09',24,3,'Wings chốt màu gỗ, quầy, bàn'],['Shop drawing',10,'NT09',21,3],['Gia công',40,'NT09',1,20],['Lắp đặt',35,'NT09'],['Hoàn thiện',10,'NT09']]);
  add('Điện, mạng','tu dien|chieu sang|o cam|mang cap|dien thoai|tivi',[['Ống, hộp âm',25,'NT03'],['Kéo dây',25,'NT03'],['Lắp thiết bị',35,'NT08',0,0,'Trần, vách đã sơn lót'],['Chạy thử',15,'NT10']]);
  add('Điều hòa, PCCC, nước','-me-',[['Ống gió, ống âm trần',40,'NT03'],['Lắp thiết bị, miệng gió',40,'NT08'],['Chạy thử',20,'NT10']]);
  return R;}
function stepTpl(S){return(S.steps&&S.steps.length)?S.steps:stepDefaults();}
function stepGroups(S){var out=[],by={};stepTpl(S).forEach(function(r){var g=by[r.grp];if(!g){g=by[r.grp]={grp:r.grp,match:r.match,steps:[]};out.push(g);}
  g.steps.push({seq:String(r.seq),step:r.step,w:Number(r.w)||0,stage:r.stage,lead:Number(r.lead)||0,days:Number(r.days)||0,gate:r.gate||''});});
  out.forEach(function(g){g.steps.sort(function(a,b){return Number(a.seq)-Number(b.seq);});});return out;}
function stepGroupOf(S,o){var k=norm(o.name)+' '+String(o.code||'').toLowerCase(),G=stepGroups(S);
  for(var i=0;i<G.length;i++){try{if(G[i].match&&new RegExp(G[i].match,'i').test(k))return G[i];}catch(e){}}return null;}
function stepRow(S,obj,seq){return(S.stepDone||[]).filter(function(r){return r.obj===obj&&String(r.seq)===String(seq);})[0]||null;}
function stepsOf(S,o){var g=stepGroupOf(S,o);if(!g)return null;var st=stagesOf(o);
  return g.steps.map(function(s){var d=stepRow(S,o.id,s.seq),p=d?Number(d.pct):0,na=(d&&p<0)||st.indexOf(s.stage)<0;
    var x={seq:s.seq,step:s.step,w:s.w,stage:s.stage,lead:s.lead,days:s.days,gate:s.gate,pct:na?0:Math.max(0,Math.min(100,p||0)),na:na,date:d?d.date:'',report:d?d.report:''};
    x.win=stepWin(S,o,x);x.blocked=gatesBlocking(S,x.stage,o.floor).concat(inspBlocking(S,o,g.grp,x.seq));return x;});}
function stepAct(S,o){var L=stepsOf(S,o);if(!L)return null;var W=0,A=0;L.forEach(function(x){if(x.na)return;W+=x.w;A+=x.w*x.pct/100;});return W?Math.round(A/W*1000)/10:0;}
function dayNo(S,d){var st=dmy(S.project&&S.project.ganttStart),x=dmy(d);return st&&x?Math.round((x-st)/864e5)+1:null;}
function stageWin(S,stage,floor){var fl=String(Number(floor)||'');
  var r=(S.floorPlan||[]).filter(function(x){return x.stage===stage&&String(Number(x.floor))===fl;})[0];
  if(r){var a=dayNo(S,r.start),b=dayNo(S,r.end);if(a&&b)return[a,b];}
  var g=(S.gantt||[]).filter(function(x){return x.id===stage;})[0];return g&&g.c?g.c.slice():null;}
function stepWin(S,o,s){var w=stageWin(S,s.stage,o.floor);if(!w)return null;if(s.lead>0){var e=w[0]-s.lead,d=Math.max(1,s.days||5);return[e-d+1,e];}return w;}
function stepPlan(S,o){var L=stepsOf(S,o),sc=schedStatus(S);if(!L||!sc)return null;var W=0,A=0;
  L.forEach(function(x){if(x.na)return;W+=x.w;if(!x.win)return;A+=x.w*Math.max(0,Math.min(1,(sc.day-x.win[0]+1)/(x.win[1]-x.win[0]+1)));});
  return W?Math.round(A/W*1000)/10:0;}
function stepShares(S,o){var L=stepsOf(S,o);if(!L)return null;var by={},W=0;L.forEach(function(x){if(x.na||x.stage==='NT10')return;by[x.stage]=(by[x.stage]||0)+x.w;W+=x.w;});
  var out={};Object.keys(by).forEach(function(k){out[k]=W?Math.round(by[k]/W*90*1000)/1000:0;});out.NT10=10;return out;}
/* Cổng: việc chờ có cột blocks (mã giai đoạn) chặn các bước của giai đoạn đó trên tầng ghi ở cột floor (trống = cả 2 tầng). */
function isGate(r){return!!String(r.kind||'').trim()||!!String(r.blocks||'').trim();}
function gateOpen(r){return!/Đóng|Xong|Đã qua/.test(String(r.status||''));}
function gatesBlocking(S,stage,floor){var fl=String(Number(floor)||'');return(S.todo||[]).filter(function(r){if(!isGate(r)||!gateOpen(r))return false;
  var bs=String(r.blocks||'').split(/[,;+ ]+/).filter(String);if(bs.indexOf(stage)<0)return false;var fs=floorsOf(r.floor);return!fs.length||!fl||fs.indexOf(fl)>=0;}).map(function(r){return r.id;});}
function gateList(S){var now=dmy(S.asOf),sc=schedStatus(S);return(S.todo||[]).filter(isGate).map(function(r){var d=dmy(r.due),left=d&&now?Math.round((d-now)/864e5):null;
  var bs=String(r.blocks||'').split(/[,;+ ]+/).filter(String),fs=floorsOf(r.floor),due=[];
  (S.objects||[]).forEach(function(o){if(fs.length&&fs.indexOf(String(Number(o.floor)))<0)return;(stepsOf(S,o)||[]).forEach(function(x){if(!x.na&&x.pct<100&&bs.indexOf(x.stage)>=0&&x.win&&sc&&x.win[0]<=sc.day)due.push(o.code+' · '+x.step);});});
  return{id:r.id,title:r.task,kind:r.kind||'',owner:r.owner||'',floor:r.floor||'',due:r.due||'',left:left,open:gateOpen(r),blocks:bs,late:gateOpen(r)&&left!=null&&left<0,soon:gateOpen(r)&&left!=null&&left>=0&&left<=3,stuck:gateOpen(r)?due:[]};})
  .sort(function(a,b){return(b.open-a.open)||((a.left==null?999:a.left)-(b.left==null?999:b.left));});}
function stepAlerts(S){var A=[];gateList(S).forEach(function(g){if(!g.open)return;
  if(g.stuck.length)A.push({rule:'Việc đến lịch nhưng cổng chưa mở',target:g.id,sev:'Cao',text:g.title+' · đang chặn '+g.stuck.length+' bước: '+g.stuck.slice(0,4).join(', ')+(g.stuck.length>4?'…':''),owner:g.owner||'—'});
  else if(g.soon)A.push({rule:'Cổng sắp đến hạn',target:g.id,sev:'Cao',text:g.title+' · còn '+g.left+' ngày ('+g.due+')',owner:g.owner||'—'});});return A;}
/* Báo cáo theo bước: steps = [{obj,seq,pct}] (pct -1 = không áp dụng). Xác nhận báo cáo thì ghi vào TienDoBuoc và tính lại % hạng mục. */
function parseSteps(v){if(!v)return[];if(typeof v==='string'){try{v=JSON.parse(v);}catch(e){return null;}}return Array.isArray(v)?v:null;}
function checkSteps(S,u,list){for(var i=0;i<list.length;i++){var x=list[i],o=(S.objects||[]).filter(function(y){return y.id===x.obj;})[0];
  if(!o)return'Hạng mục '+x.obj+' không tồn tại.';if(!canSee(u,o))return{code:403,msg:'Hạng mục '+o.code+' ngoài phạm vi được giao.'};
  var L=stepsOf(S,o);if(!L||!L.some(function(s){return s.seq===String(x.seq);}))return o.code+' không có bước '+x.seq+'.';
  var p=Number(x.pct);if(isNaN(p)||(p!==-1&&(p<0||p>100)))return'% của bước phải từ 0 đến 100 (−1 = không áp dụng).';}return'';}
function applySteps(S,r,actor){var list=parseSteps(r.steps)||[],touched={};S.stepDone=S.stepDone||[];
  list.forEach(function(x){var row=stepRow(S,x.obj,x.seq);if(!row){row={obj:x.obj,seq:String(x.seq)};S.stepDone.push(row);}
    row.pct=String(Number(x.pct));row.date=r.date;row.by=actor;row.report=r.id;touched[x.obj]=1;});
  var out=[];Object.keys(touched).forEach(function(id){var o=(S.objects||[]).filter(function(y){return y.id===id;})[0];if(!o||linesOf(S,o).length)return;var b=Number(o.act)||0;o.act=stepAct(S,o);out.push(o.code+' '+b+'% → '+o.act+'%');});return out;}
function stepName(S,obj,seq){var o=(S.objects||[]).filter(function(y){return y.id===obj;})[0];var L=o?stepsOf(S,o):null;var s=L?L.filter(function(x){return x.seq===String(seq);})[0]:null;return(o?o.code:obj)+' · '+(s?s.step:'bước '+seq);}
function stepTplSave(S,a,u,actor){if(!hasRole(u,['cdt','qlda','admin']))return{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA sửa trọng số bước.'};
  var rows=(a&&a.rows)||[];if(!rows.length)return{code:422,msg:'Không có dòng nào.'};var sum={};
  for(var i=0;i<rows.length;i++){var r=rows[i];if(!r.grp||!r.step)return{code:422,msg:'Mỗi dòng cần nhóm và tên bước.'};var w=Number(r.w);if(isNaN(w)||w<0)return{code:422,msg:'Trọng số không hợp lệ ở '+r.grp+' · '+r.step+'.'};
    if(['lead','days'].some(function(k){return r[k]!==''&&r[k]!=null&&(isNaN(Number(r[k]))||Number(r[k])<0);}))return{code:422,msg:'Số ngày không hợp lệ ở '+r.grp+' · '+r.step+'.'};sum[r.grp]=(sum[r.grp]||0)+w;}
  var bad=Object.keys(sum).filter(function(k){return Math.abs(sum[k]-100)>0.01;});if(bad.length)return{code:422,msg:'Tổng trọng số mỗi nhóm phải bằng 100: '+bad.map(function(k){return k+' = '+Math.round(sum[k]*10)/10;}).join(', ')+'.'};
  S.steps=rows.map(function(r){var o={};STEP_FIELDS.forEach(function(k){o[k]=r[k]==null?'':String(r[k]);});return o;});
  (S.objects||[]).forEach(function(o){var v=stepAct(S,o);if(v!=null&&!linesOf(S,o).length&&(S.stepDone||[]).some(function(d){return d.obj===o.id;}))o.act=v;});
  audit(S,'',actor,'Sửa đổi','Sửa trọng số bước công việc ('+rows.length+' dòng)');return{code:200,msg:'Đã lưu trọng số bước. % các hạng mục đã tính lại.'};}
function floorPlanSave(S,a,u,actor){if(!hasRole(u,['cdt','qlda','gs','admin']))return{code:403,msg:'Chỉ Chủ đầu tư, Ban QLDA hoặc Giám sát sửa lịch theo tầng.'};
  var rows=(a&&a.rows)||[];for(var i=0;i<rows.length;i++){var r=rows[i];if(!r.start&&!r.end)continue;var x=dmy(r.start),y=dmy(r.end);
    if(!x||!y)return{code:422,msg:'Ngày dạng dd/mm/yyyy ở '+stageNo(r.stage)+' tầng '+r.floor+'.'};if(x>y)return{code:422,msg:'Ngày bắt đầu sau ngày kết thúc ở '+stageNo(r.stage)+' tầng '+r.floor+'.'};}
  var src=String(a.source||'').trim();
  S.floorPlan=rows.filter(function(r){return r.start&&r.end;}).map(function(r){var old=(S.floorPlan||[]).filter(function(x){return x.stage===r.stage&&String(Number(x.floor))===String(Number(r.floor));})[0];
    var same=old&&old.start===r.start&&old.end===r.end;return{stage:r.stage,floor:String(r.floor),start:r.start,end:r.end,source:same?old.source:(src||'Sửa trên app '+S.asOf.slice(0,10)),note:r.note!=null?String(r.note):(old?old.note:'')};});
  (S.objects||[]).forEach(function(o){var v=stepAct(S,o);if(v!=null&&!linesOf(S,o).length&&(S.stepDone||[]).some(function(d){return d.obj===o.id;}))o.act=v;});
  audit(S,'',actor,'Sửa đổi','Sửa lịch theo tầng'+(src?' · '+src:''));return{code:200,msg:'Đã lưu lịch theo tầng.'};}
function diarySave(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư ghi nhật ký công trường.'};
  var d=dmy(a.date),now=dmy(S.asOf);if(!d)return{code:422,msg:'Nhập ngày dạng dd/mm/yyyy.',fields:['date']};if(now&&d>now)return{code:422,msg:'Ngày không được sau hôm nay.'};
  if(DIARY_KINDS.indexOf(a.kind)<0)return{code:422,msg:'Chọn loại sự việc.'};if(!String(a.content||'').trim())return{code:422,msg:'Cần nội dung sự việc.'};
  S.diary=S.diary||[];var n=S.diary.reduce(function(m,r){return Math.max(m,Number(String(r.id).replace(/\D/g,''))||0);},0)+1;
  var r={id:'NK'+String(n).padStart(3,'0'),date:a.date,kind:a.kind,floor:String(a.floor||''),content:String(a.content).slice(0,500),lost:String(a.lost||''),by:actor,at:S.asOf,source:String(a.source||'')};
  S.diary.push(r);audit(S,'',actor,'Nhật ký công trường','Ghi '+r.id+' · '+r.kind+' · '+r.content.slice(0,80));return{code:200,id:r.id,msg:'Đã ghi '+r.id+'.'};}
LOGIC_FUNCS.push(stepDefaults,stepTpl,stepGroups,stepGroupOf,stepRow,stepsOf,stepAct,dayNo,stageWin,stepWin,stepPlan,stepShares,isGate,gateOpen,gatesBlocking,gateList,stepAlerts,parseSteps,checkSteps,applySteps,stepName,stepTplSave,floorPlanSave,diarySave);
LOGIC_CONSTS.STEP_FIELDS=STEP_FIELDS;LOGIC_CONSTS.DIARY_KINDS=DIARY_KINDS;LOGIC_CONSTS.GATE_KINDS=GATE_KINDS;

/* ---------- Kiểm tra hiện trường (điểm dừng): phiếu KT + các phát hiện PH; đạt thì bước được kiểm lên 100% cho cả tầng ---------- */
var INSP_FIELDS=['date','floor','area','grp','seq','title','people','result','note','by','at','status'];
var FIND_FIELDS=['kt','loc','content','kind','owner','due','status','td','closedBy','closedAt','note'];
var INSP_RESULTS=['Đạt','Đạt có điều chỉnh','Không đạt'];
var FIND_KINDS=['Sửa theo bản vẽ','Thay đổi thiết kế','Ghi nhận'];
var FIND_STATUS=['Mở','Đã sửa','Đóng'];
function nextId(L,pre,w){return pre+String(L.reduce(function(m,r){return Math.max(m,Number(String(r.id).replace(/\D/g,''))||0);},0)+1).padStart(w,'0');}
function inspObjs(S,k){if(!k.grp)return[];var f=String(Number(k.floor)||'');return(S.objects||[]).filter(function(o){if(f&&floorsOf(o.floor).indexOf(f)<0)return false;var g=stepGroupOf(S,o);return!!g&&g.grp===k.grp;});}
function findBlocking(r){return r.status!=='Đóng'&&r.kind!=='Ghi nhận'&&!(r.kind==='Thay đổi thiết kế'&&r.td);}
function inspBlocking(S,o,grp,seq){var f=String(Number(o.floor)||'');return(S.insp||[]).filter(function(k){return k.status!=='Đóng'&&k.grp===grp&&Number(k.seq)<Number(seq)&&(!f||!k.floor||String(Number(k.floor))===f);}).map(function(k){return k.id;});}
function inspSave(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư lập phiếu kiểm tra.'};
  S.insp=S.insp||[];var k=a.id?S.insp.filter(function(r){return r.id===a.id;})[0]:null;if(a.id&&!k)return{code:404,msg:'Không tìm thấy '+a.id+'.'};
  if(k&&k.status==='Đóng'&&!hasRole(u,['cdt','admin']))return{code:409,msg:k.id+' đã đóng. Chỉ Chủ đầu tư sửa phiếu đã đóng.'};
  var date=a.date!=null?a.date:(k?k.date:''),d=dmy(date),now=dmy(S.asOf);if(!d)return{code:422,msg:'Nhập ngày kiểm tra dạng dd/mm/yyyy.',fields:['date']};if(now&&d>now)return{code:422,msg:'Ngày kiểm tra không được sau hôm nay.'};
  var title=a.title!=null?String(a.title).trim():(k?k.title:'');if(!title)return{code:422,msg:'Cần nội dung kiểm tra.',fields:['title']};
  var fl=a.floor!=null?(floorsOf(a.floor)[0]||''):(k?k.floor:'');var PF=projFloors(S);if(fl&&PF.length&&PF.indexOf(fl)<0)return{code:422,msg:'Dự án không có tầng '+fl+'.'};
  var grp=a.grp!=null?String(a.grp):(k?k.grp:''),seq=a.seq!=null?String(a.seq):(k?k.seq:'');
  if(grp){var G=stepGroups(S).filter(function(g){return g.grp===grp;})[0];if(!G||!G.steps.some(function(x){return x.seq===seq;}))return{code:422,msg:'Bước kiểm tra không có trong danh mục bước.'};}else seq='';
  if(!k){k={id:nextId(S.insp,'KT',3)};INSP_FIELDS.forEach(function(f){k[f]='';});k.by=actor;k.at=S.asOf;k.status='Mở';S.insp.push(k);}
  k.date=date;k.title=title.slice(0,200);k.floor=fl;k.grp=grp;k.seq=seq;['area','people','note'].forEach(function(f){if(a[f]!=null)k[f]=String(a[f]).slice(0,300);});
  audit(S,'',actor,'Kiểm tra hiện trường',(a.id?'Sửa ':'Lập ')+k.id+' · '+(fl?'tầng '+fl+' · ':'')+k.title.slice(0,80));return{code:200,id:k.id,msg:'Đã ghi '+k.id+'.'};}
function findSave(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư ghi phát hiện.'};
  S.finds=S.finds||[];var r=a.id?S.finds.filter(function(x){return x.id===a.id;})[0]:null;if(a.id&&!r)return{code:404,msg:'Không tìm thấy '+a.id+'.'};
  var k=(S.insp||[]).filter(function(x){return x.id===(r?r.kt:a.kt);})[0];if(!k)return{code:404,msg:'Không tìm thấy phiếu kiểm tra.'};
  if(k.status==='Đóng'&&!hasRole(u,['cdt','admin']))return{code:409,msg:k.id+' đã đóng.'};
  if(a.kind!=null&&FIND_KINDS.indexOf(a.kind)<0)return{code:422,msg:'Loại phát hiện không hợp lệ.'};
  if(a.status!=null&&FIND_STATUS.indexOf(a.status)<0)return{code:422,msg:'Trạng thái không hợp lệ.'};
  if(a.due&&!dmy(a.due))return{code:422,msg:'Hạn xử lý dạng dd/mm/yyyy.'};
  if(a.td&&!(S.log||[]).some(function(x){return x.id===a.td;}))return{code:404,msg:'Không tìm thấy '+a.td+' trong Sổ thay đổi.'};
  if(a.toLog&&(a.kind||(r&&r.kind))==='Thay đổi thiết kế'&&!(r&&r.td)&&!hasRole(u,['cdt','qlda','admin']))return{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA ghi vào Sổ thay đổi. Bỏ chọn ghi sổ để lưu phát hiện.'};
  if(!r){if(!String(a.content||'').trim())return{code:422,msg:'Cần nội dung phát hiện.',fields:['content']};
    r={id:nextId(S.finds,'PH',3)};FIND_FIELDS.forEach(function(f){r[f]='';});r.kt=k.id;r.kind=a.kind||'Sửa theo bản vẽ';r.status='Mở';S.finds.push(r);}
  ['loc','content','kind','owner','due','td','note'].forEach(function(f){if(a[f]!=null)r[f]=String(a[f]).slice(0,500);});
  var msg2='';
  if(a.toLog&&r.kind==='Thay đổi thiết kế'&&!r.td){var lg=logSave(S,{date:k.date,floor:k.floor?String(k.floor).padStart(2,'0'):'',area:r.loc||k.area||'',content:r.content,source:'Kiểm tra '+k.id+' · '+k.title,status:'Đề xuất'},u,actor);
    if(lg.code!==200)return lg;r.td=lg.id;msg2=' · tạo '+lg.id+' trong Sổ thay đổi';}
  if(a.status!=null&&a.status!==r.status){r.status=a.status;if(a.status==='Đóng'){r.closedBy=actor;r.closedAt=S.asOf;}else{r.closedBy='';r.closedAt='';}}
  audit(S,'',actor,'Kiểm tra hiện trường',k.id+'/'+r.id+' · '+r.status+' · '+String(r.content).slice(0,80)+msg2);return{code:200,id:r.id,msg:'Đã ghi '+r.id+msg2+'.'};}
function inspClose(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư kết luận phiếu kiểm tra.'};
  var k=(S.insp||[]).filter(function(x){return x.id===a.id;})[0];if(!k)return{code:404,msg:'Không tìm thấy phiếu kiểm tra.'};if(k.status==='Đóng')return{code:409,msg:k.id+' đã đóng.'};
  if(INSP_RESULTS.indexOf(a.result)<0)return{code:422,msg:'Chọn kết quả kiểm tra.'};
  var F=(S.finds||[]).filter(function(r){return r.kt===k.id;}),open=F.filter(findBlocking);
  if(a.result==='Đạt'&&F.some(function(r){return r.kind==='Thay đổi thiết kế';}))a.result='Đạt có điều chỉnh';
  k.result=a.result;if(a.note!=null)k.note=String(a.note).slice(0,300);
  if(a.result==='Không đạt'){audit(S,'',actor,'Kiểm tra hiện trường',k.id+' không đạt'+(a.note?' · '+a.note:''));return{code:200,msg:k.id+' không đạt. Phiếu vẫn mở để kiểm tra lại.'};}
  if(open.length){k.result='';return{code:422,msg:'Còn '+open.length+' phát hiện chưa đóng: '+open.map(function(r){return r.id;}).join(', ')+'. Đóng các phát hiện, hoặc chuyển thay đổi thiết kế sang Sổ thay đổi, rồi kết luận.'};}
  k.status='Đóng';var out=[];F.forEach(function(r){if(r.status!=='Đóng'){r.status='Đóng';r.closedBy=actor;r.closedAt=S.asOf;if(r.td&&!r.note)r.note='Theo dõi tiếp tại '+r.td;}});
  if(k.grp&&k.seq){S.stepDone=S.stepDone||[];inspObjs(S,k).forEach(function(o){var L=stepsOf(S,o)||[],st=L.filter(function(x){return x.seq===k.seq;})[0];if(!st||st.na)return;
    var row=stepRow(S,o.id,k.seq);if(!row){row={obj:o.id,seq:k.seq};S.stepDone.push(row);}row.pct='100';row.date=k.date;row.by=actor;row.report=k.id;
    if(linesOf(S,o).length)return;var b=Number(o.act)||0;o.act=stepAct(S,o);out.push(o.code+' '+b+'% → '+o.act+'%');});}
  audit(S,'',actor,'Kiểm tra hiện trường','Kết luận '+k.id+': '+k.result+(out.length?' · '+out.join(', '):''));
  return{code:200,msg:'Đã đóng '+k.id+' ('+k.result+')'+(out.length?' · '+out.join(', '):'')+'.'};}
function inspList(S){var now=dmy(S.asOf);return(S.insp||[]).map(function(k){var F=(S.finds||[]).filter(function(r){return r.kt===k.id;}).map(function(r){var d=dmy(r.due);
    return Object.assign({},r,{late:r.status!=='Đóng'&&d&&now&&d<now,block:findBlocking(r)});});
  var G=k.grp?stepGroups(S).filter(function(g){return g.grp===k.grp;})[0]:null,st=G?G.steps.filter(function(x){return x.seq===k.seq;})[0]:null;
  return Object.assign({},k,{finds:F,open:F.filter(function(r){return r.block;}).length,stepName:st?k.grp+' · '+st.step:'',stage:st?st.stage:'',objs:inspObjs(S,k).map(function(o){return o.id;})});})
  .sort(function(a,b){return((a.status==='Đóng')-(b.status==='Đóng'))||((dmy(b.date)||0)-(dmy(a.date)||0));});}
function inspAlerts(S){var A=[];inspList(S).forEach(function(k){k.finds.forEach(function(r){if(r.late&&r.block)A.push({rule:'Phát hiện kiểm tra quá hạn xử lý',target:k.id,sev:'Cao',text:k.id+'/'+r.id+' · '+(r.loc?r.loc+': ':'')+String(r.content).slice(0,120)+' · hạn '+r.due,owner:r.owner||'2NT'});});
  if(k.status!=='Đóng'&&k.result==='Không đạt')A.push({rule:'Kiểm tra không đạt, chờ kiểm lại',target:k.id,sev:'Cao',text:k.id+' · '+k.title,owner:'Giám sát + 2NT'});});return A;}
LOGIC_FUNCS.push(nextId,inspObjs,findBlocking,inspBlocking,inspSave,findSave,inspClose,inspList,inspAlerts);
LOGIC_CONSTS.INSP_FIELDS=INSP_FIELDS;LOGIC_CONSTS.FIND_FIELDS=FIND_FIELDS;LOGIC_CONSTS.INSP_RESULTS=INSP_RESULTS;LOGIC_CONSTS.FIND_KINDS=FIND_KINDS;LOGIC_CONSTS.FIND_STATUS=FIND_STATUS;

/* ---------- Dashboard (13/12): đo khối lượng theo giá trị BOQ, theo m², theo số phòng; mốc từng phòng; chốt số mỗi tuần ---------- */
/* Mỗi phòng/khu vực (tab Phong) có 7 mốc; cột ms1…ms7 ghi ngày xong. Trọng số mốc cộng 100. Mốc gắn với giai đoạn để lấy lịch kế hoạch theo tầng. */
var ROOM_MS=[['ms1','Khung vách, trần','NT02',20],['ms2','Đóng mặt 2, bả, sơn lót','NT04',20],['ms3','Cửa, kính','NT06',10],['ms4','Sàn thảm, vinyl','NT07',10],['ms5','Điện, đèn, điều hòa','NT08',15],['ms6','Nội thất, decal','NT09',15],['ms7','Hoàn thiện, bàn giao','NT10',10]];
var ROOM_FIELDS=['id','floor','name','m2','kind','ms1','ms2','ms3','ms4','ms5','ms6','ms7','note'];
function roomDone(r,k){return!!dmy(r[k]);}
function roomPct(r){return ROOM_MS.reduce(function(a,m){return a+(roomDone(r,m[0])?m[3]:0);},0);}
function dayDate(S,d){var st=dmy(S.project&&S.project.ganttStart);if(!st)return'';var x=new Date(st.getTime());x.setDate(x.getDate()+Number(d)-1);return('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2)+'/'+x.getFullYear();}
function sAt(S,day){var o={};Object.keys(S).forEach(function(k){o[k]=S[k];});o.asOf=dayDate(S,day)+' 12:00';return o;}
function frac(w,day){return w?Math.max(0,Math.min(1,(day-w[0]+1)/(w[1]-w[0]+1))):0;}
function roomPlan(S,r,day){return ROOM_MS.reduce(function(a,m){return a+m[3]*frac(stageWin(S,m[2],r.floor),day);},0);}
function roomsOf(S,fl,onlyRooms){return(S.rooms||[]).filter(function(r){return(!fl||fl==='all'||String(Number(r.floor))===String(fl))&&(!onlyRooms||r.kind==='Phòng');});}
/* metric: gt = giá trị BOQ, m2 = diện tích, phong = số phòng. Trả về % kế hoạch, thực hiện, nghiệm thu (gt) và phần đã xong. */
function dashMeasure(S,metric,fl){var sc=schedStatus(S),day=sc?sc.day:0;
  if(metric==='m2'||metric==='phong'){var R=roomsOf(S,fl,metric==='phong'),wt=function(r){return metric==='m2'?Number(r.m2)||0:1;},W=R.reduce(function(a,r){return a+wt(r);},0);
    if(!W)return{metric:metric,plan:0,act:0,acc:null,done:0,total:0,empty:true};
    var done=R.filter(function(r){return roomPct(r)>=100;});
    return{metric:metric,plan:Math.round(R.reduce(function(a,r){return a+wt(r)*roomPlan(S,r,day);},0)/W*10)/10,act:Math.round(R.reduce(function(a,r){return a+wt(r)*roomPct(r);},0)/W*10)/10,acc:null,
      done:Math.round(done.reduce(function(a,r){return a+wt(r);},0)*10)/10,total:Math.round(W*10)/10};}
  var xs=(S.objects||[]).filter(function(o){return o.w>0&&(!fl||fl==='all'||String(Number(o.floor))===String(fl));}),V=xs.reduce(function(a,o){return a+o.w;},0);
  if(!V)return{metric:'gt',plan:0,act:0,acc:0,empty:true};
  return{metric:'gt',plan:Math.round(xs.reduce(function(a,o){return a+o.w*planAuto(S,o);},0)/V*10)/10,act:Math.round(xs.reduce(function(a,o){return a+o.w*Math.min(100,Number(o.act)||0);},0)/V*10)/10,
    acc:Math.round(xs.reduce(function(a,o){return a+o.w*acceptedPct(S,o);},0)/V*10)/10,share:V};}
/* Đường kế hoạch lũy kế theo ngày (từ ngày nhận mặt bằng đến ngày kết thúc hợp đồng). */
function dashCurve(S,metric,fl){var sc=schedStatus(S);if(!sc)return[];var out=[];for(var d=sc.start;d<=sc.start+sc.total-1;d++)out.push([d,dashMeasure(sAt(S,d),metric,fl).plan]);return out;}
/* Chốt số mỗi tuần (tab ChotTuan): lần mở app đầu tiên trong tuần (thứ Hai–Chủ nhật) ghi một bộ số cho mọi cách đo và mọi tầng. */
function weekKey(d){var x=new Date(d.getFullYear(),d.getMonth(),d.getDate());x.setDate(x.getDate()-((x.getDay()+6)%7));return x.getTime();}
function snapDue(S){var now=dmy(S.asOf);if(!now||!schedStatus(S))return false;var k=weekKey(now);return!(S.snaps||[]).some(function(r){var d=dmy(r.date);return d&&weekKey(d)===k;});}
function snapRows(S){var date=String(S.asOf).slice(0,10),out=[];['gt','m2','phong'].forEach(function(m){['all'].concat(projFloors(S)).forEach(function(f){var x=dashMeasure(S,m,f);if(x.empty)return;
  out.push({date:date,metric:m,floor:f,plan:x.plan,act:x.act,acc:x.acc==null?'':x.acc,done:x.done==null?'':x.done,total:x.total==null?'':x.total});});});return out;}
function roomMark(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư đánh dấu mốc phòng.'};
  var r=(S.rooms||[]).filter(function(x){return x.id===a.id;})[0];if(!r)return{code:404,msg:'Không tìm thấy phòng.'};
  var m=ROOM_MS.filter(function(x){return x[0]===a.m;})[0];if(!m)return{code:422,msg:'Mốc không hợp lệ.'};
  var k=m[0],d=String(a.date||'').trim();
  if(d){var x=dmy(d),now=dmy(S.asOf);if(!x)return{code:422,msg:'Nhập ngày dạng dd/mm/yyyy.'};if(now&&x>now)return{code:422,msg:'Ngày không được sau hôm nay.'};d=('0'+x.getDate()).slice(-2)+'/'+('0'+(x.getMonth()+1)).slice(-2)+'/'+x.getFullYear();}
  var before=r[k]||'';r[k]=d;audit(S,'',actor,'Tiến độ phòng',r.name+' tầng '+r.floor+' · '+m[1]+': '+(d?'xong '+d:'bỏ đánh dấu'+(before?' (trước '+before+')':'')));
  return{code:200,msg:d?'Đã ghi '+r.name+' · '+m[1]+' xong ngày '+d+'.':'Đã bỏ đánh dấu '+r.name+' · '+m[1]+'.'};}
LOGIC_FUNCS.push(roomDone,roomPct,dayDate,sAt,frac,roomPlan,roomsOf,dashMeasure,dashCurve,weekKey,snapDue,snapRows,roomMark);
LOGIC_CONSTS.ROOM_MS=ROOM_MS;LOGIC_CONSTS.ROOM_FIELDS=ROOM_FIELDS;

/* ---------- Dòng BOQ (13/12): mỗi hạng mục gồm nhiều dòng BOQ; Giám sát nhập % từng dòng, % hạng mục = bình quân theo giá trị ---------- */
var LINE_FIELDS=['id','obj','floor','trade','grp','no','name','room','unit','qty','val','stages','act','date','by','note'];
var LINE_STAGES=['NT01','NT02','NT03','NT04','NT05','NT06','NT07','NT08','NT09','NT10'];
function linesOf(S,o){var id=typeof o==='string'?o:o.id;return(S.lines||[]).filter(function(l){return l.obj===id;});}
function lineStages(l){return String(l.stages||'').split(/[,+; ]+/).filter(String);}
function lineWins(S,l){var fl=l.floor;return lineStages(l).map(function(s){if(s==='ALL'){var W=LINE_STAGES.map(function(g){return stageWin(S,g,fl);}).filter(Boolean);
    return W.length?[Math.min.apply(null,W.map(function(w){return w[0];})),Math.max.apply(null,W.map(function(w){return w[1];}))]:null;}return stageWin(S,s,fl);}).filter(Boolean);}
function linePlan(S,l,day){var W=lineWins(S,l),n=W.reduce(function(a,w){return a+w[1]-w[0]+1;},0);if(!n)return 0;
  return Math.min(100,W.reduce(function(a,w){return a+Math.max(0,Math.min(day,w[1])-w[0]+1);},0)/n*100);}
function lineAct(S,o){var L=linesOf(S,o);if(!L.length)return null;var V=L.reduce(function(a,l){return a+(Number(l.val)||0);},0);if(!V)return null;
  return Math.round(L.reduce(function(a,l){return a+(Number(l.val)||0)*Math.min(100,Number(l.act)||0);},0)/V*10)/10;}
function linePlanObj(S,o,day){var L=linesOf(S,o),V=L.reduce(function(a,l){return a+(Number(l.val)||0);},0);if(!V)return null;
  return Math.round(L.reduce(function(a,l){return a+(Number(l.val)||0)*linePlan(S,l,day);},0)/V*10)/10;}
/* Chia % lũy kế của cả hạng mục xuống các dòng: theo phần kế hoạch đến hôm nay, dòng nào vượt 100% thì phần dư chuyển sang dòng bắt đầu sớm hơn. */
function lineSpread(S,o,v,actor){var L=linesOf(S,o);if(!L.length)return false;var sc=schedStatus(S),day=sc?sc.day:0;
  var V=L.reduce(function(a,l){return a+(Number(l.val)||0);},0);if(!V)return false;var need=V*Math.max(0,Math.min(100,Number(v)||0))/100;
  var P=L.map(function(l){return linePlan(S,l,day);}),pv=L.reduce(function(a,l,i){return a+(Number(l.val)||0)*P[i]/100;},0);
  var A=L.map(function(l,i){return pv>0?Math.min(100,P[i]*need/pv):0;}),got=L.reduce(function(a,l,i){return a+(Number(l.val)||0)*A[i]/100;},0);
  var ord=L.map(function(l,i){var W=lineWins(S,l);return[i,W.length?Math.min.apply(null,W.map(function(w){return w[0];})):999];}).sort(function(a,b){return a[1]-b[1];});
  ord.forEach(function(x){var i=x[0],val=Number(L[i].val)||0;if(got>=need-1||!val)return;var add=Math.min(100-A[i],(need-got)/val*100);A[i]+=add;got+=add*val/100;});
  L.forEach(function(l,i){l.act=String(Math.round(A[i]*10)/10);l.date=String(S.asOf).slice(0,10);l.by=actor||l.by;});return true;}
/* Đặt % hạng mục: có dòng BOQ thì chia xuống dòng rồi tính lại. */
function setObjAct(S,o,v,actor){if(lineSpread(S,o,v,actor))o.act=lineAct(S,o);else o.act=Math.min(100,Number(v)||0);return o.act;}
function syncLineActs(S){(S.objects||[]).forEach(function(o){var v=lineAct(S,o);if(v!=null)o.act=v;});}
function lineMark(S,a,u,actor){a=a||{};if(!hasRole(u,['gs','qlda','cdt','admin']))return{code:403,msg:'Chỉ Giám sát, Ban QLDA hoặc Chủ đầu tư nhập % dòng việc.'};
  var rows=a.rows||[];if(!rows.length)return{code:422,msg:'Chưa có dòng nào.'};var touched={},out=[];
  for(var i=0;i<rows.length;i++){var x=rows[i],l=(S.lines||[]).filter(function(y){return y.id===x.id;})[0];if(!l)return{code:404,msg:'Không tìm thấy dòng '+x.id+'.'};
    var o=(S.objects||[]).filter(function(y){return y.id===l.obj;})[0];if(!o||!canSee(u,o))return{code:403,msg:'Dòng '+l.name+' ngoài phạm vi được giao.'};
    var p=Number(String(x.act).replace(',','.'));if(String(x.act).trim()===''||isNaN(p)||p<0||p>100)return{code:422,msg:'% của "'+l.name+'" phải từ 0 đến 100.'};}
  rows.forEach(function(x){var l=(S.lines||[]).filter(function(y){return y.id===x.id;})[0],p=Math.round(Number(String(x.act).replace(',','.'))*10)/10,b=Number(l.act)||0;if(p===b)return;
    l.act=String(p);l.date=String(S.asOf).slice(0,10);l.by=actor;touched[l.obj]=1;out.push('T'+l.floor+' '+l.name+' '+b+'% → '+p+'%');});
  if(!out.length)return{code:200,msg:'Không có thay đổi.'};
  var objs=Object.keys(touched).map(function(id){var o=(S.objects||[]).filter(function(y){return y.id===id;})[0],b=Number(o.act)||0;o.act=lineAct(S,o);return o.code+' '+b+'% → '+o.act+'%';});
  audit(S,Object.keys(touched).length===1?Object.keys(touched)[0]:'',actor,'Tiến độ dòng việc',out.join('; ')+' · '+objs.join(', '));
  return{code:200,msg:'Đã ghi '+out.length+' dòng. '+objs.join(', ')+'.'};}
LOGIC_FUNCS.push(linesOf,lineStages,lineWins,linePlan,lineAct,linePlanObj,lineSpread,setObjAct,syncLineActs,lineMark);
LOGIC_CONSTS.LINE_FIELDS=LINE_FIELDS;LOGIC_CONSTS.LINE_STAGES=LINE_STAGES;

/* ---------- Cài đặt quyền (14/12): ai có link chỉ xem; danh sách email + quyền do Quản trị sửa ---------- */
var ROLE_ORDER=['cdt','qlda','gs','qs','mh','tk','nt','hq','admin','xem'];
function memberCheck(old,rows,me){
  if(!Array.isArray(rows)||!rows.length)return{code:422,msg:'Danh sách trống.'};
  var seen={},out=[],prev={};(old||[]).forEach(function(r){prev[String(r.email).toLowerCase()]=r;});
  for(var i=0;i<rows.length;i++){var r=rows[i]||{},em=String(r.email||'').trim().toLowerCase();
    if(!em&&!(r.roles||[]).length)continue;
    if(!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(em))return{code:422,msg:'Email không hợp lệ: '+(em||'(trống)')};
    if(seen[em])return{code:422,msg:'Email bị trùng: '+em};seen[em]=1;
    var rl=ROLE_ORDER.filter(function(k){return(r.roles||[]).indexOf(k)>=0;});
    if(rl.length>1)rl=rl.filter(function(k){return k!=='xem';});if(!rl.length)rl=['xem']; // không tick quyền sửa nào = chỉ xem
    var p=prev[em]||{},sc=String(r.scope!=null?r.scope:(p.scope||''));
    if(rl[0]==='nt'&&!sc)sc=TRADES.join(',');
    out.push({email:em,name:String(r.name||p.name||'').trim(),role:rl.join('+'),scope:sc,active:r.active===false?'FALSE':'TRUE',note:String(p.note||r.note||'')});}
  var adm=function(x){return x.active==='TRUE'&&/(^|\+)(cdt|admin)(\+|$)/.test(x.role);};
  if(!out.some(adm))return{code:422,msg:'Phải còn ít nhất một tài khoản Quản trị hoặc Chủ đầu tư.'};
  var mine=out.filter(function(x){return x.email===String(me||'').toLowerCase();})[0];
  if(me&&!(mine&&adm(mine)))return{code:422,msg:'Không thể tự bỏ quyền Quản trị của chính mình.'};
  return{code:200,rows:out};}
LOGIC_FUNCS.push(memberCheck);LOGIC_CONSTS.ROLE_ORDER=ROLE_ORDER;

/* ---------- Đợt chọn tranh (LuaChon + PhieuChon): mở một thư mục Drive ảnh, từng người chọn vài tranh, người có quyền chốt ---------- */
/* Chốt xong: tranh được chọn thành ảnh "Mẫu duyệt" (HinhAnh) và thêm một mốc vào Vật liệu & mẫu cùng key. */
var PICK_MAKERS=['cdt','qlda','admin'],PICK_VOTERS=['cdt','qlda','gs','tk','hq','admin'];
function pickFolderId(v){var s=String(v||'').trim(),m=s.match(/folders\/([\w-]{5,})/)||s.match(/[?&]id=([\w-]{10,})/)||s.match(/^([\w-]{20,})$/);return m?m[1]:'';}
function pickRoundCheck(S,a,u){a=a||{};
  if(!hasRole(u,PICK_MAKERS))return{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA mở đợt chọn.'};
  if(!String(a.title||'').trim())return{code:422,msg:'Nhập tên đợt chọn.'};
  if(!pickFolderId(a.folder||a.folderId))return{code:422,msg:'Dán đường dẫn thư mục Google Drive chứa tranh.'};
  var n=Number(a.need);if(!(n>=1&&n<=50))return{code:422,msg:'Số tranh cần chọn từ 1 đến 50.'};
  if(a.due&&!dmy(a.due))return{code:422,msg:'Hạn chọn dạng dd/mm/yyyy.'};
  return null;}
function pickRoundSave(S,a,u,actor){var e=pickRoundCheck(S,a,u);if(e)return e;S.rounds=S.rounds||[];
  var r=a.id?S.rounds.filter(function(x){return x.id===a.id;})[0]:null;if(a.id&&!r)return{code:404,msg:'Không tìm thấy đợt chọn '+a.id+'.'};
  var isNew=!r;if(!r){r={id:nextId(S.rounds,'LC',3),status:'Đang chọn',by:actor,at:S.asOf,chosen:'',closedBy:'',closedAt:''};S.rounds.push(r);}
  r.title=String(a.title).trim().slice(0,120);r.key=String(a.key||r.key||('TRANH-'+r.id)).toUpperCase().replace(/[^A-Z0-9-]/g,'-').slice(0,40);
  r.floor=String(a.floor||'');r.area=String(a.area||'').slice(0,80);r.cat=String(a.cat||'Tranh, trang trí').slice(0,40);
  r.folderId=pickFolderId(a.folder||a.folderId);r.need=String(Number(a.need));r.due=String(a.due||'');r.note=String(a.note||'').slice(0,300);
  audit(S,'',actor,'Vật liệu',(isNew?'Mở ':'Sửa ')+'đợt chọn '+r.id+' · '+r.title+' · chọn '+r.need);
  return{code:200,msg:(isNew?'Đã mở ':'Đã lưu ')+'đợt chọn '+r.id+'.',id:r.id,isNew:isNew,round:r};}
function pickMatRow(S,r,o){return{id:nextId(S.mats||[],'VL',3),key:r.key,floor:r.floor,area:r.area,cat:r.cat,item:r.title,value:o.value,date:String(S.asOf).slice(0,10),status:o.status,source:'Chọn trên app',ref:r.id,link:'https://drive.google.com/drive/folders/'+r.folderId,note:o.note||'',photos:o.photos||'',stage:o.stage};}
function pickVote(S,a,u,actor,files){a=a||{};
  if(!hasRole(u,PICK_VOTERS))return{code:403,msg:'Bạn chỉ có quyền xem đợt chọn này.'};
  var r=(S.rounds||[]).filter(function(x){return x.id===a.id;})[0];if(!r)return{code:404,msg:'Không tìm thấy đợt chọn.'};
  if(r.status!=='Đang chọn')return{code:409,msg:'Đợt chọn đã '+String(r.status).toLowerCase()+'.'};
  var ok={};(files||[]).forEach(function(f){ok[f.id]=1;});
  var picks=(a.picks||[]).filter(function(x,i,L){return L.indexOf(x)===i;});
  if(picks.some(function(x){return!ok[x];}))return{code:422,msg:'Có tranh không nằm trong thư mục của đợt chọn.'};
  if(picks.length>Number(r.need))return{code:422,msg:'Chỉ chọn tối đa '+r.need+' tranh.'};
  S.votes=(S.votes||[]).filter(function(v){return!(v.round===r.id&&String(v.email).toLowerCase()===String(u.email).toLowerCase());});
  S.votes.push({round:r.id,email:u.email,name:u.name||u.email,picks:picks.join(','),note:String(a.note||'').slice(0,300),at:S.asOf});
  audit(S,'',actor,'Vật liệu','Chọn '+picks.length+'/'+r.need+' tranh · '+r.id);
  return{code:200,msg:'Đã lưu '+picks.length+'/'+r.need+' tranh bạn chọn.'};}
function pickClose(S,a,u,actor,files){a=a||{};
  if(!hasRole(u,PICK_MAKERS))return{code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA chốt đợt chọn.'};
  var r=(S.rounds||[]).filter(function(x){return x.id===a.id;})[0];if(!r)return{code:404,msg:'Không tìm thấy đợt chọn.'};
  if(a.reopen){if(r.status==='Đang chọn')return{code:409,msg:'Đợt chọn đang mở.'};r.status='Đang chọn';r.closedBy='';r.closedAt='';audit(S,'',actor,'Vật liệu','Mở lại đợt chọn '+r.id);return{code:200,msg:'Đã mở lại '+r.id+'.'};}
  if(r.status!=='Đang chọn')return{code:409,msg:'Đợt chọn đã chốt.'};
  var by={};(files||[]).forEach(function(f){by[f.id]=f;});
  var picks=(a.picks||[]).filter(function(x,i,L){return L.indexOf(x)===i;});
  if(!picks.length)return{code:422,msg:'Chưa chọn tranh nào để chốt.'};
  if(picks.some(function(x){return!by[x];}))return{code:422,msg:'Có tranh không nằm trong thư mục của đợt chọn.'};
  r.status='Đã chốt';r.chosen=picks.join(',');r.closedBy=actor;r.closedAt=S.asOf;
  audit(S,'',actor,'Vật liệu','Chốt '+picks.length+' tranh · '+r.id+' · '+r.title);
  return{code:200,msg:'Đã chốt '+picks.length+' tranh.',round:r,files:picks.map(function(x){return by[x];})};}
LOGIC_FUNCS.push(pickFolderId,pickRoundCheck,pickRoundSave,pickMatRow,pickVote,pickClose);LOGIC_CONSTS.PICK_MAKERS=PICK_MAKERS;LOGIC_CONSTS.PICK_VOTERS=PICK_VOTERS;
