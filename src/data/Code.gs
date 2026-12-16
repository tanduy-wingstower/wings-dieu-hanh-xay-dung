/* Wings Tower · Điều hành xây dựng — PHẦN DỮ LIỆU (Apps Script).
 * Chạy dưới tài khoản chủ Sheet. Sheet và thư mục Hồ sơ KHÔNG chia sẻ cho nhà thầu / đơn vị vận hành.
 * Người dùng chỉ đến đây qua phần GIAO DIỆN, kèm mã đăng nhập Google (ID token) để xác minh email — xem DataApi.gs.
 * Quyền vào = email có dòng active trong tab ThanhVien. */

var DB_ID='1p0qgJINRdsQTE4jEyh2u2W3AeDqrsE4FDin_xaoWPMk';
var TZ='Asia/Ho_Chi_Minh';
var MAX_UPLOAD=15*1024*1024;
var TABLES={
  ThanhVien:['email','name','role','scope','active','note'],
  DuAn:['id','code','name','subtitle','isDemo','phaseCurrent','asOf','lastUpdate','baseline','forecastDate','forecastLateDays','forecastSource','weightsLocked','ganttStart','siteStart','contractEnd','openTarget','openNote'],
  DoiTuong:['projectId','id','code','name','area','floor','trade','act','plan','w','order','orderWarn','received','need','accept','docs','docsWarn','ev','evNote','track','owner','cur'],
  PhienBan:['projectId','obj','rev','date','by','status','fieldsJson'],
  ThayDoi:['projectId','id','obj','at','sev','kind','before','after','impact','cost','days','status','reason','by','decided','dec','note'],
  QuyetDinh:['projectId','id','obj','cr','title','due','dueLabel','urgent','rank','summary','late','by','approver','status','version','current','rec','selected','reason','decidedBy','decidedAt'],
  PhuongAn:['projectId','dec','id','name','desc','price','deliver','maker','origin','color1','color2','scoresJson','ok'],
  DonHang:['projectId','id','obj','ordered','accepted','need','unit'],
  NhanHang:['projectId','po','lot','date','qty','pass','fail'],
  Loi:['projectId','id','obj','status','photo','recheck','docs','closedBy','closedAt'],
  PhatSinh:['projectId','key','amount','note'],
  ChiPhi:['projectId','code','name','base','adj','pending','committed','accepted','paid'],
  TienDo:['projectId','id','name','bStart','bEnd','cStart','cEnd','aStart','aEnd','fStart','fEnd','crit'],
  BOQChuaGan:['projectId','code','name'],
  NhatKy:['projectId','seq','obj','at','entered','actor','email','type','text','hashPrev','hash'],
  TepHoSo:['projectId','id','obj','kind','name','driveId','url','sha256','size','mime','uploadedBy','uploadedAt','verifyStatus','verifiedBy','verifiedAt'],
  SoThayDoi:['projectId','id','date','floor','area','trade','content','source','status','confirmedBy','confirmedAt','ref','mep','costImpact','note','boq','obj','supersededBy','mailUrl'],
  ViecCho:['projectId','id','task','owner','since','due','related','status','note','kind','floor','blocks'],
  HopDong:['projectId','key','value','ref','date','note'],
  BaoCao:['projectId','id','date','floor','area','stage','obj','work','pct','qty','crew','blocker','photo','by','at','status','verifiedBy','verifiedAt','note','slot','steps'],
  BuocViec:['projectId','grp','match','seq','step','w','stage','lead','days','gate'],
  TienDoBuoc:['projectId','obj','seq','pct','date','by','report'],
  KeHoach:['projectId','stage','floor','start','end','source','note'],
  NhatKyCT:['projectId','id','date','kind','floor','content','lost','by','at','source'],
  VatLieu:['projectId','id','key','floor','area','cat','item','value','date','status','source','ref','link','note','photos','stage'],
  NghiemThu:['projectId','id','stage','date','scope','full','ref','by','at','override','status','floor'],
  HinhAnh:['projectId','id','date','floor','area','obj','stage','report','log','todo','kind','caption','source','thumbId','fullId','w','h','by','at','status','mailUrl','kt','ph'],
  KiemTra:['projectId','id','date','floor','area','grp','seq','title','people','result','note','by','at','status'],
  PhatHien:['projectId','id','kt','loc','content','kind','owner','due','status','td','closedBy','closedAt','note'],
  Phong:['projectId','id','floor','name','m2','kind','ms1','ms2','ms3','ms4','ms5','ms6','ms7','note'],
  DongBOQ:['projectId','id','obj','floor','trade','grp','no','name','room','unit','qty','val','stages','act','date','by','note'],
  ChotTuan:['projectId','date','metric','floor','plan','act','acc','done','total'],
  LuaChon:['projectId','id','key','title','floor','area','cat','folderId','need','due','status','note','by','at','chosen','closedBy','closedAt'],
  PhieuChon:['projectId','round','email','name','picks','note','at'],
  CaiDat:['key','value']
};
var NUM={act:1,plan:1,w:1,orderWarn:1,docsWarn:1,cost:1,days:1,urgent:1,rank:1,version:1,price:1,ok:1,ordered:1,accepted:1,need:0,qty:1,pass:1,fail:1,amount:1,base:1,adj:1,pending:1,committed:1,paid:1,crit:1,phaseCurrent:1,forecastLateDays:1,seq:1,size:1,bStart:1,bEnd:1,cStart:1,cEnd:1,aStart:1,aEnd:1,fStart:1,fEnd:1};

/* ---------- người dùng ---------- */
/* Tăng tốc: mỗi lần gọi chỉ mở Sheet một lần, mỗi tab chỉ đọc một lần; ghi vào tab nào thì xóa bản nhớ của tab đó. */
var _SS=null,_SH={},_RAW={},_PRE=false;
/* Đọc tất cả các tab trong MỘT lần gọi (Sheets API, dịch vụ nâng cao "Sheets"): mỗi lần đọc riêng một tab mất ~0,25 giây. */
function preload_(){_PRE=true;if(typeof Sheets==='undefined')return;
  try{var ss=db_(),names=Object.keys(TABLES).filter(function(n){return _SH[n]&&!_RAW[n];});if(!names.length)return;
    var r=Sheets.Spreadsheets.Values.batchGet(DB_ID,{ranges:names.map(function(n){return "'"+n+"'";}),valueRenderOption:'UNFORMATTED_VALUE',dateTimeRenderOption:'FORMATTED_STRING'});
    (r.valueRanges||[]).forEach(function(vr,i){var v=vr.values||[];var w=v.length?v[0].length:0;_RAW[names[i]]=v.map(function(row){row=row.slice();while(row.length<w)row.push('');return row;});});
  }catch(e){}}
function db_(){if(!_SS){_SS=SpreadsheetApp.openById(DB_ID);_SS.getSheets().forEach(function(x){_SH[x.getName()]=x;});}return _SS;}
function dirty_(n){if(n)delete _RAW[n];else _RAW={};}
function currentUser_(){
  if(typeof PUBLIC_VIEW!=='undefined'&&PUBLIC_VIEW)return{ok:true,email:'',name:'Người xem',role:'xem',roles:['xem'],scope:'',isAdmin:false,viewer:true,isPublic:true};
  var email=String(CURRENT_EMAIL||'').toLowerCase(); // đặt bởi doPost sau khi xác minh ID token
  if(!email)return{ok:false,email:''};
  ensureSetup_();
  var rows=readTable_('ThanhVien');
  if(!rows.length){ // lần đầu: chủ sở hữu Sheet thành Chủ đầu tư + quản trị
    var owner=String(DriveApp.getFileById(DB_ID).getOwner().getEmail()).toLowerCase();
    if(email===owner){appendRows_('ThanhVien',[{email:email,name:'Chủ đầu tư',role:'cdt',scope:'',active:'TRUE',note:'Tạo tự động lần đầu'}]);rows=readTable_('ThanhVien');}
  }
  var r=rows.filter(function(x){return String(x.email).toLowerCase()===email&&String(x.active).toUpperCase()!=='FALSE';})[0];
  if(!r)return{ok:true,email:email,name:email,role:'xem',roles:['xem'],scope:'',isAdmin:false,viewer:true}; // ai có link: chỉ xem
  // Cột role có thể ghi nhiều vai trò, ví dụ "qlda+gs": vai trò đầu là vai trò chính (quyền xem, duyệt…), các vai trò sau cộng thêm quyền riêng.
  var roles=String(r.role||'qlda').split(/[+,;\s]+/).filter(String);
  if(roles[0]==='xem')return{ok:true,email:email,name:r.name||email,role:'xem',roles:['xem'],scope:'',isAdmin:false,viewer:true};
  var canEdit=roles.some(function(x){return['cdt','qlda','gs','nt','mh','tk','admin'].indexOf(x)>=0;}); // IWG, QS… không có phần sửa nào = chỉ xem
  return{ok:true,email:email,name:r.name||email,role:roles[0],roles:roles,scope:r.scope||'',isAdmin:roles.indexOf('cdt')>=0||roles.indexOf('admin')>=0,viewer:!canEdit};
}

/* ---------- bảng ---------- */
function ensureSetup_(){
  var ss=db_(),props=PropertiesService.getScriptProperties();
  if(props.getProperty('setup_v')==='10')return; // tăng số khi thêm bảng mới
  var lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    Object.keys(TABLES).forEach(function(n){
      var sh=ss.getSheetByName(n);
      if(!sh){sh=ss.insertSheet(n);_SH[n]=sh;sh.getRange(1,1,1,TABLES[n].length).setValues([TABLES[n]]).setFontWeight('bold').setBackground('#103646').setFontColor('#ffffff');sh.setFrozenRows(1);}
      else{var hd=sh.getRange(1,1,1,Math.max(1,sh.getLastColumn())).getValues()[0].map(String),add=TABLES[n].filter(function(k){return hd.indexOf(k)<0;});
        if(add.length)sh.getRange(1,hd.filter(String).length+1,1,add.length).setValues([add]).setFontWeight('bold').setBackground('#103646').setFontColor('#ffffff');} // thêm cột mới, không đụng dữ liệu cũ
    });
    var s1=ss.getSheetByName('Sheet1')||ss.getSheetByName('Trang tính1');if(s1&&ss.getSheets().length>1)ss.deleteSheet(s1);
    ss.setSpreadsheetTimeZone(TZ);
    if(!getSetting_('driveFolderId')){
      var parent=DriveApp.getFileById(DB_ID).getParents().next();
      var f=parent.createFolder('Wings - Điều hành xây dựng - Hồ sơ');setSetting_('driveFolderId',f.getId());
    }
    if(!readTable_('DuAn').length){
      appendRows_('DuAn',[{id:'WT0607',code:'WT0607',name:'Fit-out tầng 06–07',subtitle:'HQ Wings Tower · Fit-out tầng 06–07 · 521 m² (NIA 500 m²)',isDemo:'FALSE',phaseCurrent:8,asOf:'',lastUpdate:'',baseline:'',forecastDate:'',forecastLateDays:'',forecastSource:'Chưa có dự báo',weightsLocked:'FALSE'}]);
    }
    dirty_();props.setProperty('setup_v','10');
  }finally{lock.releaseLock();}
}
function sheet_(n){var ss=db_();if(!_SH[n]){var x=ss.getSheetByName(n);if(!x)return null;_SH[n]=x;}return _SH[n];}
function readTable_(n){
  if(!_RAW[n]&&!_PRE)preload_();var v=_RAW[n];if(!v){var sh=sheet_(n);if(!sh)return[];v=_RAW[n]=sh.getDataRange().getValues();}if(v.length<2)return[];
  var hd=v[0];return v.slice(1).filter(function(r){return r.join('')!=='';}).map(function(r){var o={};hd.forEach(function(k,i){var x=r[i];if(x instanceof Date)x=Utilities.formatDate(x,TZ,'dd/MM/yyyy HH:mm');o[k]=NUM[k]&&x!==''&&x!==null?Number(x):x;});return o;});
}
function appendRows_(n,objs){if(!objs.length)return;dirty_(n);var hd=TABLES[n];sheet_(n).getRange(sheet_(n).getLastRow()+1,1,objs.length,hd.length).setNumberFormat('@').setValues(objs.map(function(o){return hd.map(function(k){return o[k]==null?'':o[k];});}));}
function replaceProjectRows_(n,pid,objs){
  var sh=sheet_(n),hd=TABLES[n],all=readTable_(n).filter(function(r){return String(r.projectId)!==String(pid);});dirty_(n);
  objs.forEach(function(o){o.projectId=pid;});all=all.concat(objs);
  var last=sh.getLastRow();if(last>1)sh.getRange(2,1,last-1,hd.length).clearContent();
  if(all.length)sh.getRange(2,1,all.length,hd.length).setNumberFormat('@').setValues(all.map(function(o){return hd.map(function(k){return o[k]==null?'':String(o[k]);});}));
}
function getSetting_(k){var r=readTable_('CaiDat').filter(function(x){return x.key===k;})[0];return r?r.value:'';}
function setSetting_(k,v){var rows=readTable_('CaiDat').filter(function(x){return x.key!==k;});rows.push({key:k,value:v});dirty_('CaiDat');var sh=sheet_('CaiDat'),last=sh.getLastRow();if(last>1)sh.getRange(2,1,last-1,2).clearContent();sh.getRange(2,1,rows.length,2).setValues(rows.map(function(r){return[r.key,r.value];}));}
function writeAll_(n,objs){dirty_(n);var hd=TABLES[n],sh=sheet_(n),last=sh.getLastRow();if(last>1)sh.getRange(2,1,last-1,hd.length).clearContent();
  if(objs.length)sh.getRange(2,1,objs.length,hd.length).setNumberFormat('@').setValues(objs.map(function(o){return hd.map(function(k){return o[k]==null?'':o[k];});}));}
function bool_(x){return String(x).toUpperCase()==='TRUE'||x===true||x===1||x==='1';}
function pair_(a,b){return a===''||a==null?null:[Number(a),Number(b)];}

/* ---------- trạng thái dự án ⇄ bảng ---------- */
function loadState_(pid){
  var p=readTable_('DuAn').filter(function(x){return String(x.id)===String(pid);})[0];if(!p)throw new Error('Không tìm thấy dự án '+pid);
  var by=function(n){return readTable_(n).filter(function(r){return String(r.projectId)===String(pid);});};
  var revs=by('PhienBan'),opts=by('PhuongAn'),rec=by('NhanHang');
  var S={project:{id:p.id,code:p.code,name:p.name,subtitle:p.subtitle,isDemo:bool_(p.isDemo),phaseCurrent:Number(p.phaseCurrent)||8,ganttStart:p.ganttStart||'',siteStart:p.siteStart||'',contractEnd:p.contractEnd||'',openTarget:p.openTarget||'',openNote:p.openNote||''},
    asOf:bool_(p.isDemo)&&p.asOf?p.asOf:Utilities.formatDate(new Date(),TZ,'dd/MM/yyyy HH:mm'),lastUpdate:p.lastUpdate||'',baseline:p.baseline||'',
    forecast:{date:p.forecastDate||'',lateDays:p.forecastLateDays===''?null:Number(p.forecastLateDays),source:p.forecastSource||'Chưa có dự báo'},weightsLocked:bool_(p.weightsLocked)};
  S.objects=by('DoiTuong').map(function(o){o.w=o.w===''?null:Number(o.w);o.revs=revs.filter(function(r){return r.obj===o.id;}).map(function(r){return{rev:String(r.rev).padStart(2,'0'),date:r.date,by:r.by,status:r.status,f:JSON.parse(r.fieldsJson||'{}')};});o.cur=String(o.cur).padStart(2,'0');delete o.projectId;return o;});
  S.changes=by('ThayDoi').map(function(c){delete c.projectId;return c;});
  S.decisions=by('QuyetDinh').map(function(d){d.opts=opts.filter(function(x){return x.dec===d.id;}).map(function(x){return{id:x.id,name:x.name,desc:x.desc,price:Number(x.price)||0,deliver:x.deliver,maker:x.maker,origin:x.origin,color:[x.color1||'#eee6d8',x.color2||'#afa094'],scores:JSON.parse(x.scoresJson||'[null,null,null,null,null,null]'),ok:Number(x.ok)};});delete d.projectId;return d;});
  S.po={};by('DonHang').forEach(function(x){S.po[x.id]={obj:x.obj,ordered:Number(x.ordered),accepted:Number(x.accepted)||0,need:Number(x.need),unit:x.unit,receipts:rec.filter(function(r){return r.po===x.id;}).map(function(r){return{lot:r.lot,date:r.date,qty:r.qty,pass:r.pass,fail:r.fail};})};});
  S.defects={};by('Loi').forEach(function(x){S.defects[x.id]={obj:x.obj,status:x.status,photo:bool_(x.photo),recheck:bool_(x.recheck),docs:bool_(x.docs),closedBy:x.closedBy,closedAt:x.closedAt};});
  S.costEvents=by('PhatSinh').map(function(x){return{key:x.key,amount:Number(x.amount),note:x.note};});
  S.cost=by('ChiPhi');
  S.gantt=by('TienDo').map(function(x){return{id:x.id,name:x.name,b:pair_(x.bStart,x.bEnd),c:pair_(x.cStart,x.cEnd),a:pair_(x.aStart,x.aEnd),f:pair_(x.fStart,x.fEnd),crit:Number(x.crit)||0};});
  S.boqUnlinked=by('BOQChuaGan');
  S.audit=by('NhatKy').map(function(a){return{obj:a.obj,at:a.at,entered:a.entered,actor:a.actor,type:a.type,text:a.text};});
  S.files=by('TepHoSo');
  S.log=by('SoThayDoi').map(function(r){delete r.projectId;return r;});
  S.todo=by('ViecCho').map(function(r){delete r.projectId;return r;});
  S.contract=by('HopDong').map(function(r){delete r.projectId;return r;});
  S.reports=by('BaoCao').map(function(r){delete r.projectId;return r;});
  S.accept=by('NghiemThu').map(function(r){delete r.projectId;return r;});
  S.photos=by('HinhAnh').map(function(r){delete r.projectId;return r;});
  S.steps=by('BuocViec').map(function(r){delete r.projectId;return r;});
  S.stepDone=by('TienDoBuoc').map(function(r){delete r.projectId;r.seq=String(r.seq);return r;});
  S.floorPlan=by('KeHoach').map(function(r){delete r.projectId;r.floor=String(r.floor);return r;});
  S.mats=by('VatLieu').map(function(r){delete r.projectId;r.floor=/^\d$/.test(String(r.floor))?'0'+r.floor:String(r.floor==null?'':r.floor);return r;});
  S.diary=by('NhatKyCT').map(function(r){delete r.projectId;return r;});
  S.insp=by('KiemTra').map(function(r){delete r.projectId;r.seq=r.grp?String(r.seq):'';r.floor=r.floor===''||r.floor==null?'':String(r.floor);return r;});
  S.finds=by('PhatHien').map(function(r){delete r.projectId;return r;});
  S.rooms=by('Phong').map(function(r){delete r.projectId;r.floor=String(r.floor);r.m2=Number(String(r.m2).replace(',','.'))||0;return r;});
  S.snaps=by('ChotTuan').map(function(r){delete r.projectId;['plan','act','acc','done','total'].forEach(function(k){r[k]=r[k]===''||r[k]==null?null:Number(r[k]);});r.floor=String(r.floor);return r;});
  S.lines=by('DongBOQ').map(function(r){delete r.projectId;r.floor=String(r.floor);r.val=Number(r.val)||0;r.act=r.act===''||r.act==null?0:Number(String(r.act).replace(',','.'))||0;return r;});
  S.rounds=by('LuaChon').map(function(r){delete r.projectId;r.floor=String(r.floor==null?'':r.floor);r.need=String(r.need);return r;});
  S.votes=by('PhieuChon').map(function(r){delete r.projectId;return r;});
  syncLineActs(S);
  return S;
}
function saveState_(pid,S,tables,email){
  var w={
    DoiTuong:function(){return S.objects.map(function(o){var r={};TABLES.DoiTuong.forEach(function(k){r[k]=o[k];});return r;});},
    PhienBan:function(){var out=[];S.objects.forEach(function(o){o.revs.forEach(function(r){out.push({obj:o.id,rev:r.rev,date:r.date,by:r.by,status:r.status,fieldsJson:JSON.stringify(r.f)});});});return out;},
    ThayDoi:function(){return S.changes.map(function(c){var r={};TABLES.ThayDoi.forEach(function(k){r[k]=c[k];});return r;});},
    QuyetDinh:function(){return S.decisions.map(function(d){var r={};TABLES.QuyetDinh.forEach(function(k){r[k]=d[k];});return r;});},
    PhuongAn:function(){var out=[];S.decisions.forEach(function(d){d.opts.forEach(function(x){out.push({dec:d.id,id:x.id,name:x.name,desc:x.desc,price:x.price,deliver:x.deliver,maker:x.maker,origin:x.origin,color1:x.color[0],color2:x.color[1],scoresJson:JSON.stringify(x.scores),ok:x.ok});});});return out;},
    DonHang:function(){return Object.keys(S.po).map(function(k){var p=S.po[k];return{id:k,obj:p.obj,ordered:p.ordered,accepted:p.accepted,need:p.need,unit:p.unit};});},
    NhanHang:function(){var out=[];Object.keys(S.po).forEach(function(k){S.po[k].receipts.forEach(function(r){out.push({po:k,lot:r.lot,date:r.date,qty:r.qty,pass:r.pass,fail:r.fail});});});return out;},
    Loi:function(){return Object.keys(S.defects).map(function(k){var d=S.defects[k];return{id:k,obj:d.obj,status:d.status,photo:d.photo?'TRUE':'FALSE',recheck:d.recheck?'TRUE':'FALSE',docs:d.docs?'TRUE':'FALSE',closedBy:d.closedBy||'',closedAt:d.closedAt||''};});},
    PhatSinh:function(){return S.costEvents.map(function(e){return{key:e.key,amount:e.amount,note:e.note};});},
    ChiPhi:function(){return S.cost||[];},
    TienDo:function(){return(S.gantt||[]).map(function(g){return{id:g.id,name:g.name,bStart:g.b?g.b[0]:'',bEnd:g.b?g.b[1]:'',cStart:g.c?g.c[0]:'',cEnd:g.c?g.c[1]:'',aStart:g.a?g.a[0]:'',aEnd:g.a?g.a[1]:'',fStart:g.f?g.f[0]:'',fEnd:g.f?g.f[1]:'',crit:g.crit};});},
    BOQChuaGan:function(){return S.boqUnlinked||[];},
    SoThayDoi:function(){return S.log||[];},
    ViecCho:function(){return S.todo||[];},
    HopDong:function(){return S.contract||[];},
    BaoCao:function(){return S.reports||[];},
    NghiemThu:function(){return S.accept||[];},
    HinhAnh:function(){return S.photos||[];},
    BuocViec:function(){return S.steps||[];},
    TienDoBuoc:function(){return S.stepDone||[];},
    KeHoach:function(){return S.floorPlan||[];},
    NhatKyCT:function(){return S.diary||[];},
    KiemTra:function(){return S.insp||[];},
    PhatHien:function(){return S.finds||[];},
    Phong:function(){return S.rooms||[];},
    ChotTuan:function(){return S.snaps||[];},
    DongBOQ:function(){return S.lines||[];},
    LuaChon:function(){return S.rounds||[];},
    PhieuChon:function(){return S.votes||[];}
  };
  tables.forEach(function(n){if(w[n])replaceProjectRows_(n,pid,w[n]());}); // DuAn ghi riêng bên dưới
  if(tables.indexOf('DuAn')>=0||tables.indexOf('DoiTuong')>=0){
    var all=readTable_('DuAn');all.forEach(function(p){if(String(p.id)===String(pid)){p.weightsLocked=S.weightsLocked?'TRUE':'FALSE';p.lastUpdate=Utilities.formatDate(new Date(),TZ,'dd/MM HH:mm');}});
    dirty_('DuAn');var sh=sheet_('DuAn'),hd=TABLES.DuAn;sh.getRange(2,1,all.length,hd.length).setNumberFormat('@').setValues(all.map(function(o){return hd.map(function(k){return o[k]==null?'':String(o[k]);});}));
  }
  appendAudit_(pid,S.audit.filter(function(a){return a._new;}),email);
}
/* Nhật ký chỉ thêm, mỗi dòng mang hash nối với dòng trước để phát hiện chỉnh sửa trực tiếp trên Sheet. */
function appendAudit_(pid,items,email){
  if(!items.length)return;
  var rows=readTable_('NhatKy').filter(function(r){return String(r.projectId)===String(pid);}),last=rows[rows.length-1],prev=last?String(last.hash):'GENESIS',seq=last?Number(last.seq):0,out=[];
  items.forEach(function(a){seq++;var r={projectId:pid,seq:seq,obj:a.obj,at:a.at,entered:Utilities.formatDate(new Date(),TZ,'dd/MM/yyyy HH:mm:ss'),actor:a.actor,email:email,type:a.type,text:a.text,hashPrev:prev};
    r.hash=sha256Hex_(prev+'|'+[r.projectId,r.seq,r.obj,r.at,r.entered,r.actor,r.email,r.type,r.text].join('|'));prev=r.hash;out.push(r);});
  appendRows_('NhatKy',out);
}
function sha256Hex_(s){var b=Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256,typeof s==='string'?Utilities.newBlob(s).getBytes():s);return b.map(function(x){return('0'+(x&255).toString(16)).slice(-2);}).join('');}
function verifyAudit(){ // mỗi dự án một chuỗi băm riêng: sửa hay xóa một dòng làm gãy chuỗi từ dòng đó
  var rows=readTable_('NhatKy'),prev={},bad=[];rows.forEach(function(r){var p=String(r.projectId),pv=prev[p]||'GENESIS';var hsh=sha256Hex_(pv+'|'+[r.projectId,r.seq,r.obj,r.at,r.entered,r.actor,r.email,r.type,r.text].join('|'));if(String(r.hashPrev)!==pv||String(r.hash)!==hsh)bad.push(p+'#'+r.seq);prev[p]=String(r.hash);});
  return{total:rows.length,broken:bad,ok:!bad.length,msg:bad.length?'Dòng bị sửa hoặc mất: '+bad.slice(0,10).join(', '):'Chuỗi nhật ký nguyên vẹn.'};}

/* ---------- lọc theo quyền trước khi gửi xuống trình duyệt ---------- */
function viewFor_(S,u){
  var V=clone(S);V.objects=V.objects.filter(function(o){return canSee(u,o);});
  var ids={};V.objects.forEach(function(o){ids[o.id]=1;});
  V.changes=V.changes.filter(function(c){return ids[c.obj];});
  V.decisions=u.role==='nt'?[]:V.decisions.filter(function(d){return ids[d.obj];});
  Object.keys(V.po).forEach(function(k){if(!ids[V.po[k].obj])delete V.po[k];});
  Object.keys(V.defects).forEach(function(k){if(!ids[V.defects[k].obj])delete V.defects[k];});
  V.audit=V.audit.filter(function(a){return ids[a.obj];});
  V.files=V.files.filter(function(f){return ids[f.obj];});
  V.log=(V.log||[]).filter(function(r){return!r.obj||ids[r.obj];});
  V.lines=(V.lines||[]).filter(function(l){return ids[l.obj];});
  V.reports=(V.reports||[]).filter(function(r){return!r.obj||ids[r.obj];});
  if(u.viewer)V.votes=(V.votes||[]).map(function(v){return{round:v.round,email:'',name:v.name,picks:v.picks,note:v.note,at:v.at};});
  V.photos=(V.photos||[]).filter(function(p){return p.status!=='Ẩn'&&photoVisible(S,u,p);});
  if(!canSeePrice(u)){V.changes.forEach(function(c){c.cost=null;c.impact='Ẩn theo quyền';});V.costEvents=[];V.cost=[];V.contract=[];V.log.forEach(function(r){r.costImpact='Ẩn theo quyền';});}
  return V;
}
function bootstrap(pid){
  var u=currentUser_();if(!u.ok)return{code:401,email:u.email,msg:'Email '+u.email+' chưa được cấp quyền.'};
  var projects=readTable_('DuAn').map(function(p){return{id:p.id,name:p.name,isDemo:bool_(p.isDemo)};});
  pid=pid||(projects.filter(function(p){return !p.isDemo;})[0]||projects[0]||{}).id;
  var S=loadState_(pid);
  var out={code:200,user:{email:u.email,name:u.name,role:u.role,roles:u.roles,scope:u.scope,isAdmin:u.isAdmin,viewer:!!u.viewer,roleName:u.roles.map(function(x){return ROLES[x]||x;}).join(' + ')},projects:projects,pid:pid,state:viewFor_(S,u)};
  if(u.isAdmin)out.members=readTable_('ThanhVien').map(function(r){return{email:String(r.email),name:String(r.name||''),role:String(r.role||''),scope:String(r.scope||''),active:String(r.active).toUpperCase()!=='FALSE',note:String(r.note||'')};});
  return out;
}

/* Chốt số tuần: lần mở app đầu tiên mỗi tuần ghi thêm một bộ số vào ChotTuan (không chặn nếu hệ thống đang bận ghi). */
function snapWeekly_(pid){if(!pid)return false;var S=loadState_(pid);if(!snapDue(S))return false;
  var lock=LockService.getScriptLock();if(!lock.tryLock(5000))return false;
  try{dirty_('ChotTuan');S=loadState_(pid);if(!snapDue(S))return false;var rows=snapRows(S);rows.forEach(function(r){r.projectId=pid;});appendRows_('ChotTuan',rows);return rows.length>0;}
  finally{lock.releaseLock();}}

/* ---------- ghi: mọi thao tác chạy trong khóa, kiểm quyền ở máy chủ ---------- */
function api(action,pid,args){
  var u=currentUser_();if(!u.ok)return{code:401,msg:'Chưa đăng nhập hoặc chưa được cấp quyền.'};
  if(u.viewer)return{code:403,msg:'Bạn chỉ có quyền xem. Liên hệ quản trị để được cấp quyền sửa.'};
  args=args||{};
  if(action==='memberSave'){if(!u.isAdmin)return{code:403,msg:'Chỉ Quản trị hoặc Chủ đầu tư sửa danh sách quyền.'};
    var mr=memberCheck(readTable_('ThanhVien'),args.rows,u.email);if(mr.code!==200)return mr;
    var lk=LockService.getScriptLock();try{lk.waitLock(30000);}catch(e){return{code:409,msg:'Hệ thống đang bận ghi, thử lại sau vài giây.'};}
    try{writeAll_('ThanhVien',mr.rows);}finally{lk.releaseLock();}
    var ob=bootstrap(pid);ob.result={code:200,msg:'Đã lưu '+mr.rows.length+' tài khoản.'};return ob;}
  var lock=LockService.getScriptLock();
  try{lock.waitLock(30000);}catch(e){return{code:409,msg:'Hệ thống đang bận ghi, thử lại sau vài giây.'};}
  try{
    var S=loadState_(pid),r,tables=[];
    var actor=u.name+' ('+(ROLES[u.role]||u.role)+')';
    var objOk=function(id){var o=S.objects.filter(function(x){return x.id===id;})[0];return o&&canSee(u,o);};
    switch(action){
      case 'resolve':r=resolve(S,args.decId,{outcome:args.outcome,optionId:args.optionId,reason:args.reason,expectedVersion:args.expectedVersion,actor:actor,role:u.role});tables=['QuyetDinh','ThayDoi','PhienBan'];break;
      case 'issue':if(!canIssue(u)){r={code:403,msg:'Chỉ Chủ đầu tư hoặc Ban QLDA được phát hành.'};break;}r=issue(S,args.crId,actor);tables=['ThayDoi','PhienBan','DoiTuong','PhatSinh'];break;
      case 'receive':if(['qlda','mh','cdt','admin'].indexOf(u.role)<0){r={code:403,msg:'Chỉ Mua hàng hoặc Ban QLDA ghi nhận giao hàng.'};break;}if(!S.po[args.poId]||!objOk(S.po[args.poId].obj)){r={code:404,msg:'Không tìm thấy đơn hàng.'};break;}r=receive(S,args.poId,args,actor);tables=['NhanHang'];break;
      case 'defect':var d=S.defects[args.id];if(!d||!objOk(d.obj)){r={code:404,msg:'Không tìm thấy phiếu lỗi.'};break;}var need=args.step==='photo'?['nt','qlda']:['gs'];var dr=u.roles.filter(function(x){return need.indexOf(x)>=0;})[0]||(u.role==='admin'?'qlda':u.role);r=defectStep(S,args.id,args.step,dr,actor);tables=['Loi','DoiTuong'];break;
      case 'saveWeights':if(['qlda','cdt','admin'].indexOf(u.role)<0){r={code:403,msg:'Chỉ Ban QLDA hoặc Chủ đầu tư đổi trọng số.'};break;}
        (args.weights||[]).forEach(function(x){var o=S.objects.filter(function(y){return y.id===x.id;})[0];if(o)o.w=x.w===''||x.w==null?null:Number(x.w);});
        r=lockWeights(S);if(r.ok){r.code=200;audit(S,'',actor,'Sửa đổi','Khóa trọng số: '+S.objects.map(function(o){return o.code+' '+o.w+'%';}).join(', '));tables=['DoiTuong','DuAn'];}else r.code=422;break;
      case 'addObject':if(['qlda','cdt','admin'].indexOf(u.role)<0){r={code:403,msg:'Chỉ Ban QLDA thêm hạng mục.'};break;}r=addObject(S,args,actor);tables=['DoiTuong','PhienBan','DuAn'];break;
      case 'proposeChange':if(['qlda','tk','nt','cdt','admin'].indexOf(u.role)<0||!objOk(args.obj)){r={code:403,msg:'Không có quyền trình thay đổi cho hạng mục này.'};break;}r=proposeChange(S,args,actor);tables=['ThayDoi','QuyetDinh','PhuongAn','PhienBan'];break;
      case 'logSave':r=logSave(S,args,u,actor);tables=['SoThayDoi'];break;
      case 'stageAccept':r=stageAccept(S,args,u,actor);tables=['TienDo','NghiemThu'];break;
      case 'reportSave':r=reportSave(S,args,u,actor);tables=['BaoCao'];break;
      case 'reportVerify':r=reportVerify(S,args,u,actor);tables=['BaoCao','DoiTuong','TienDoBuoc','DongBOQ'];break;
      case 'stepTplSave':r=stepTplSave(S,args,u,actor);tables=['BuocViec','DoiTuong'];break;
      case 'floorPlanSave':r=floorPlanSave(S,args,u,actor);tables=['KeHoach','DoiTuong'];break;
      case 'diarySave':r=diarySave(S,args,u,actor);tables=['NhatKyCT'];break;
      case 'inspSave':r=inspSave(S,args,u,actor);tables=['KiemTra'];break;
      case 'findSave':r=findSave(S,args,u,actor);tables=['PhatHien','SoThayDoi'];break;
      case 'inspClose':r=inspClose(S,args,u,actor);tables=['KiemTra','PhatHien','TienDoBuoc','DoiTuong'];break;
      case 'lineMark':r=lineMark(S,args,u,actor);tables=['DongBOQ','DoiTuong'];break;
      case 'roomMark':r=roomMark(S,args,u,actor);tables=['Phong'];break;
      case 'todoSave':r=todoSave(S,args,u,actor);tables=['ViecCho'];break;
      case 'photoAdd':r=photoAdd_(S,pid,u,args,actor);if(r.code===200)tables=['HinhAnh'];break;
      case 'pickRoundSave':var pe=pickRoundCheck(S,args,u);if(pe){r=pe;break;}var pf=pickFiles_(pickFolderId(args.folder||args.folderId));if(pf.code!==200){r=pf;break;}r=pickRoundSave(S,args,u,actor);if(r.code===200){r.files=pf.files.length;tables=['LuaChon'];if(r.isNew)appendRows_('VatLieu',[Object.assign(pickMatRow(S,r.round,{value:'Mở đợt chọn: chọn '+r.round.need+' trong '+pf.files.length+' tranh',status:'Chờ chọn',stage:'Trình mẫu'}),{projectId:pid})]);delete r.round;}break;
      case 'pickVote':var rv=(S.rounds||[]).filter(function(x){return x.id===args.id;})[0];var pv=rv?pickFiles_(rv.folderId):{code:404,msg:'Không tìm thấy đợt chọn.'};if(pv.code!==200){r=pv;break;}r=pickVote(S,args,u,actor,pv.files);tables=['PhieuChon'];break;
      case 'pickClose':var rc=(S.rounds||[]).filter(function(x){return x.id===args.id;})[0];var pc=rc&&!args.reopen?pickFiles_(rc.folderId):{code:200,files:[]};if(pc.code!==200){r=pc;break;}r=pickClose(S,args,u,actor,pc.files);if(r.code===200){tables=['LuaChon'];if(r.files)pickFinish_(S,pid,r.round,r.files,actor);delete r.round;delete r.files;}break;
      case 'photoEdit':r=photoEdit(S,args,u,actor);tables=['HinhAnh'];break;
      case 'upload':r=upload_(S,pid,u,args,actor);break;
      case 'verify':r=verify_(S,pid,u,args,actor);break;
      case 'verifyAudit':r=verifyAudit();r.code=200;break;
      default:r={code:400,msg:'Thao tác không hợp lệ.'};
    }
    if(r.code===200&&tables.length)saveState_(pid,S,tables,u.email);
    else if(r.code===200&&S.audit.some(function(a){return a._new;}))appendAudit_(pid,S.audit.filter(function(a){return a._new;}),u.email);
    var out=bootstrap(pid);out.result=r;return out;
  }catch(e){return{code:500,msg:'Lỗi máy chủ: '+e.message};}
  finally{try{lock.releaseLock();}catch(e){}}
}

/* ---------- tệp hồ sơ: lưu Drive, ghi SHA-256 ---------- */
function upload_(S,pid,u,a,actor){
  var o=S.objects.filter(function(x){return x.id===a.obj;})[0];if(!o||!canSee(u,o))return{code:404,msg:'Không tìm thấy hạng mục.'};
  var bytes=Utilities.base64Decode(a.b64||'');if(!bytes.length)return{code:422,msg:'Tệp trống.'};if(bytes.length>MAX_UPLOAD)return{code:422,msg:'Tệp vượt 15 MB.'};
  var okMime=/^(image\/(png|jpeg|webp|heic)|application\/pdf|video\/mp4|application\/vnd\.openxmlformats|application\/msword|application\/vnd\.ms-excel)/.test(a.mime||'');
  if(!okMime)return{code:422,msg:'Loại tệp chưa được phép: '+a.mime};
  var sha=sha256Hex_(bytes);
  var root=DriveApp.getFolderById(getSetting_('driveFolderId'));
  var sub=root.getFoldersByName(pid+' · '+o.code);var folder=sub.hasNext()?sub.next():root.createFolder(pid+' · '+o.code);
  var file=folder.createFile(Utilities.newBlob(bytes,a.mime,a.name));file.setDescription('SHA-256 '+sha+' · tải bởi '+u.email);
  var id='F'+Utilities.formatDate(new Date(),TZ,'yyMMddHHmmss')+Math.floor(Math.random()*90+10);
  appendRows_('TepHoSo',[{projectId:pid,id:id,obj:o.id,kind:a.kind||'Ảnh',name:a.name,driveId:file.getId(),url:file.getUrl(),sha256:sha,size:bytes.length,mime:a.mime,uploadedBy:u.email,uploadedAt:Utilities.formatDate(new Date(),TZ,'dd/MM/yyyy HH:mm'),verifyStatus:'Chờ kiểm',verifiedBy:'',verifiedAt:''}]);
  audit(S,o.id,actor,'Bằng chứng','Tải tệp '+a.name+' · SHA-256 '+sha.slice(0,12)+'… · chờ kiểm');
  return{code:200,msg:'Đã tải tệp. Trạng thái: chờ kiểm.'};
}
function verify_(S,pid,u,a,actor){
  if(!u.roles.some(function(x){return['gs','qlda','cdt','admin'].indexOf(x)>=0;}))return{code:403,msg:'Chỉ Giám sát hoặc Ban QLDA xác minh hồ sơ.'};
  var sh=sheet_('TepHoSo'),v=sh.getDataRange().getValues(),hd=v[0],iId=hd.indexOf('id');
  for(var i=1;i<v.length;i++){if(String(v[i][iId])===String(a.id)&&String(v[i][hd.indexOf('projectId')])===String(pid)){
    var f=DriveApp.getFileById(v[i][hd.indexOf('driveId')]),sha=sha256Hex_(f.getBlob().getBytes());
    if(sha!==String(v[i][hd.indexOf('sha256')])){return{code:409,msg:'Nội dung tệp đã đổi so với lúc tải lên (SHA-256 khác). Không xác minh.'};}
    var st=a.status==='reject'?'Bị bác':'Đã xác minh';
    dirty_('TepHoSo');sh.getRange(i+1,hd.indexOf('verifyStatus')+1,1,3).setValues([[st,u.email,Utilities.formatDate(new Date(),TZ,'dd/MM/yyyy HH:mm')]]);
    audit(S,v[i][hd.indexOf('obj')],actor,'Bằng chứng',st+' tệp '+v[i][hd.indexOf('name')]+(a.reason?' · '+a.reason:''));
    return{code:200,msg:st+'.'};}}
  return{code:404,msg:'Không tìm thấy tệp.'};
}

/* ---------- ảnh: trình duyệt đã thu nhỏ (ảnh lớn ≤1600 px, ảnh nhỏ ≤360 px); lưu cả hai vào thư mục Drive không chia sẻ ---------- */
function photoFolder_(){
  var id=getSetting_('photoFolderId');if(id){try{return DriveApp.getFolderById(id);}catch(e){}}
  var root=DriveApp.getFolderById(getSetting_('driveFolderId')),f=root.createFolder('Ảnh công trình');setSetting_('photoFolderId',f.getId());return f;}
function photoAdd_(S,pid,u,a,actor){
  var e=photoCheck(S,a,u);if(e)return e;
  var month=Utilities.formatDate(new Date(),TZ,'yyyy-MM'),root=photoFolder_(),it=root.getFoldersByName(pid+' · '+month),folder=it.hasNext()?it.next():root.createFolder(pid+' · '+month);
  var stamp=Utilities.formatDate(new Date(),TZ,'yyMMdd-HHmmss'),files=[];
  for(var i=0;i<a.photos.length;i++){var p=a.photos[i],full=Utilities.base64Decode(p.full||''),th=Utilities.base64Decode(p.thumb||'');
    if(!full.length||!th.length)return{code:422,msg:'Ảnh thứ '+(i+1)+' trống.'};if(full.length>4*1024*1024)return{code:422,msg:'Ảnh thứ '+(i+1)+' quá lớn sau khi thu nhỏ.'};
    var nm=stamp+'-'+(i+1),fF=folder.createFile(Utilities.newBlob(full,'image/jpeg',nm+'.jpg')),fT=folder.createFile(Utilities.newBlob(th,'image/jpeg',nm+'-nho.jpg'));
    fF.setDescription('Tải bởi '+u.email);files.push({fullId:fF.getId(),thumbId:fT.getId(),w:p.w,h:p.h});}
  return photoAddRows(S,a,files,u,actor);}
/* Trả ảnh cho người đã đăng nhập, sau khi kiểm quyền theo hạng mục gắn với ảnh. */
function photoGet_(pid,ids,size){
  var u=currentUser_();if(!u.ok)return{code:401,msg:'Chưa được cấp quyền.'};
  ids=(ids||[]).slice(0,size==='full'?1:40);var want={};ids.forEach(function(x){want[x]=1;});
  var rows=readTable_('HinhAnh').filter(function(r){return String(r.projectId)===String(pid)&&want[r.id]&&r.status!=='Ẩn';});
  var S={objects:readTable_('DoiTuong').filter(function(o){return String(o.projectId)===String(pid);})},items={};
  rows.forEach(function(r){if(!photoVisible(S,u,r))return;try{items[r.id]=blobUrl_(DriveApp.getFileById(size==='full'?r.fullId:r.thumbId),size!=='full'&&r.thumbId===r.fullId);}catch(e){}});
  return{code:200,items:items};}

/* ---------- đợt chọn tranh: đọc ảnh trong thư mục Drive (chủ Sheet có quyền xem), trả ảnh qua cổng dữ liệu ---------- */
function pickFiles_(fid){if(!fid)return{code:422,msg:'Thiếu thư mục Drive.'};
  var c=CacheService.getScriptCache(),ck='pk_'+fid,hit=c.get(ck);if(hit)return{code:200,files:JSON.parse(hit)};
  var fo;try{fo=DriveApp.getFolderById(fid);}catch(e){fo=null;}if(!fo)return{code:404,msg:'Không mở được thư mục Drive. Kiểm tra đường dẫn và quyền của tài khoản chủ Sheet.'};
  var it=fo.getFiles(),out=[];while(it.hasNext()&&out.length<300){var f=it.next(),m=String(f.getMimeType()||'');if(/^image\//.test(m))out.push({id:f.getId(),name:f.getName(),size:f.getSize()});}
  if(!out.length)return{code:422,msg:'Thư mục chưa có ảnh tranh nào.'};
  out.sort(function(a,b){return String(a.name).localeCompare(String(b.name),'vi',{numeric:true});});
  try{c.put(ck,JSON.stringify(out),300);}catch(e){}return{code:200,files:out};}
function pickRound_(pid,id){return readTable_('LuaChon').filter(function(x){return String(x.projectId)===String(pid)&&x.id===id;})[0];}
function pickList_(pid,id){var u=currentUser_();if(!u.ok)return{code:401,msg:'Chưa được cấp quyền.'};var r=pickRound_(pid,id);if(!r)return{code:404,msg:'Không tìm thấy đợt chọn.'};
  var f=pickFiles_(r.folderId);if(f.code!==200)return f;return{code:200,files:f.files.map(function(x){return{id:x.id,name:x.name};})};}
function pickImg_(pid,id,ids,size){var u=currentUser_();if(!u.ok)return{code:401,msg:'Chưa được cấp quyền.'};var r=pickRound_(pid,id);if(!r)return{code:404,msg:'Không tìm thấy đợt chọn.'};
  var f=pickFiles_(r.folderId);if(f.code!==200)return f;var ok={};f.files.forEach(function(x){ok[x.id]=x;});
  var items={};(ids||[]).slice(0,size==='full'?1:12).forEach(function(x){if(!ok[x])return;try{items[x]=blobUrl_(DriveApp.getFileById(x),size!=='full'?2:false);}catch(e){}});return{code:200,items:items};}
/* Ảnh nhỏ: ô chọn tranh luôn dùng ảnh thu nhỏ; ảnh khác lớn hơn 600 KB dùng ảnh thu nhỏ của Drive cho nhanh. */
function blobUrl_(file,thumb){var b=null;if(thumb===2||(thumb&&file.getSize&&file.getSize()>600000)){try{b=file.getThumbnail();}catch(e){b=null;}}if(!b)b=file.getBlob();
  return'data:'+(b.getContentType()||'image/jpeg')+';base64,'+Utilities.base64Encode(b.getBytes());}
/* Chốt: mỗi tranh chọn thành một ảnh Mẫu duyệt (dùng luôn tệp trong thư mục, không chép), thêm mốc Vật liệu & mẫu. */
function pickFinish_(S,pid,r,files,actor){
  var n=readTable_('HinhAnh').filter(function(x){return String(x.projectId)===String(pid);}).reduce(function(m,p){return Math.max(m,Number(String(p.id).replace(/\D/g,''))||0);},0),ids=[],rows=[];
  files.forEach(function(f){n++;var hid='HA'+String(n).padStart(4,'0');ids.push(hid);
    rows.push({projectId:pid,id:hid,date:String(S.asOf).slice(0,10),floor:r.floor,area:r.area,kind:'Mẫu duyệt',caption:(r.title+' · '+String(f.name).replace(/\.[^.]+$/,'')).slice(0,200),source:'Chọn trên app · '+r.id,thumbId:f.id,fullId:f.id,by:actor,at:S.asOf,mailUrl:'https://drive.google.com/file/d/'+f.id+'/view'});});
  appendRows_('HinhAnh',rows);
  appendRows_('VatLieu',[Object.assign(pickMatRow(S,r,{value:'Chốt '+files.length+' tranh: '+files.map(function(f){return String(f.name).replace(/\.[^.]+$/,'');}).join(', '),status:'Đã chốt',stage:'Duyệt',photos:ids.join(',')}),{projectId:pid})]);}

/* ---------- dữ liệu minh họa: chỉ dùng cho bộ kiểm thử (test/server.js), không có nút gọi trên app ---------- */
function seedDemo(u){
  var lock=LockService.getScriptLock();lock.waitLock(30000);
  try{
    var S=SEED(),pid='DEMO';
    var ps=readTable_('DuAn').filter(function(p){return p.id!==pid;});
    ps.push({id:pid,code:'DEMO',name:S.project.name,subtitle:S.project.subtitle,isDemo:'TRUE',phaseCurrent:8,asOf:S.asOf,lastUpdate:S.lastUpdate,baseline:S.baseline,forecastDate:S.forecast.date,forecastLateDays:S.forecast.lateDays,forecastSource:S.forecast.source,weightsLocked:'TRUE',ganttStart:'01/12/2026'});
    dirty_('DuAn');var sh=sheet_('DuAn'),hd=TABLES.DuAn,last=sh.getLastRow();if(last>1)sh.getRange(2,1,last-1,hd.length).clearContent();
    sh.getRange(2,1,ps.length,hd.length).setNumberFormat('@').setValues(ps.map(function(o){return hd.map(function(k){return o[k]==null?'':String(o[k]);});}));
    S.boqUnlinked=[{code:'BOQ-0412',name:'Len chân tường gỗ'}];
    S.cost=S.cost.map(function(c){return{code:c.code,name:c.name,base:c.base*1e6,adj:c.adj*1e6,pending:c.pending*1e6,committed:c.committed*1e6,accepted:c.accepted*1e6,paid:c.paid*1e6};});
    S.audit.forEach(function(a){a._new=1;});
    replaceProjectRows_('NhatKy',pid,[]); // nhật ký demo được tạo lại; nhật ký dự án thật không bị đụng
    saveState_(pid,S,['DoiTuong','PhienBan','ThayDoi','QuyetDinh','PhuongAn','DonHang','NhanHang','Loi','PhatSinh','ChiPhi','TienDo','BOQChuaGan'],u?u.email:'');
  }finally{lock.releaseLock();}
  var out=bootstrap('DEMO');out.result={code:200,msg:'Đã nạp lại dữ liệu minh họa.'};return out;
}
function runTests(){return runAcceptanceTests();}
