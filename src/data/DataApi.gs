/* Cổng dữ liệu: phần GIAO DIỆN gọi vào đây bằng UrlFetchApp (POST JSON).
 * Mỗi yêu cầu phải có:
 *   key   — khóa chung API_KEY (Script Properties ở cả hai phần), chặn gọi lung tung từ ngoài;
 *   token — ScriptApp.getIdentityToken() của người dùng đang mở giao diện (JWT do Google ký).
 * Máy chủ hỏi Google xác minh token, lấy email đã xác thực, rồi mới đọc Sheet theo quyền trong ThanhVien.
 * Nếu đặt UI_AUDIENCE trong Script Properties thì token phải được cấp cho đúng dự án giao diện. */

var CURRENT_EMAIL='',PUBLIC_VIEW=false;

function doPost(e){
  var out;_SS=null;_SH={};_RAW={};_PRE=false;
  try{
    var req=JSON.parse(e.postData.contents||'{}'),P=PropertiesService.getScriptProperties();
    var key=P.getProperty('API_KEY')||(typeof WINGS_CONFIG!=='undefined'?WINGS_CONFIG.API_KEY:'');
    if(!key||req.key!==key)return json_({code:401,msg:'Sai khóa API giữa hai phần.'});
    PUBLIC_VIEW=false;CURRENT_EMAIL='';var who={aud:''};
    if(req.public){ // link xem công khai (không đăng nhập): chỉ được đọc
      if(['bootstrap','photoGet','fileGet','pickList','pickImg'].indexOf(req.fn)<0)return json_({code:403,msg:'Link xem công khai chỉ để xem.'});
      PUBLIC_VIEW=true;
    }else{
      who=verifyIdToken_(req.token,P.getProperty('UI_AUDIENCE'));
      if(!who.ok)return json_({code:401,msg:who.msg});
      CURRENT_EMAIL=who.email;}
    var a=req.args||[];
    switch(req.fn){
      case 'whoami':var u=currentUser_();out={code:200,ok:u.ok,email:u.email,name:u.name,role:u.role,aud:who.aud};break;
      case 'bootstrap':out=bootstrap(a[0]);if(out.code===200){try{if(snapWeekly_(out.pid))out=bootstrap(out.pid);}catch(e){}}break;
      case 'api':out=api(a[0],a[1],a[2]);break;
      case 'fileGet':out=fileGet_(a[0],a[1]);break;
      case 'photoGet':out=photoGet_(a[0],a[1],a[2]);break;
      case 'pickList':out=pickList_(a[0],a[1]);break;
      case 'pickImg':out=pickImg_(a[0],a[1],a[2],a[3]);break;
      default:out={code:400,msg:'Lệnh không hợp lệ.'};
    }
  }catch(err){out={code:500,msg:'Lỗi máy chủ dữ liệu: '+err.message};}
  return json_(out);
}
function doGet(){return json_({code:200,msg:'Wings Tower · cổng dữ liệu đang chạy. Hãy mở đường dẫn phần giao diện.'});}
function json_(o){return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON);}

function verifyIdToken_(token,aud){
  if(!token)return{ok:false,msg:'Thiếu mã đăng nhập Google.'};
  var cache=CacheService.getScriptCache(),ck='tok_'+sha256Hex_(token).slice(0,40),hit=cache.get(ck);
  if(hit)return JSON.parse(hit);
  var res=UrlFetchApp.fetch('https://oauth2.googleapis.com/tokeninfo?id_token='+encodeURIComponent(token),{muteHttpExceptions:true});
  if(res.getResponseCode()!==200)return{ok:false,msg:'Mã đăng nhập Google không hợp lệ hoặc đã hết hạn. Tải lại trang.'};
  var c=JSON.parse(res.getContentText());
  if(['accounts.google.com','https://accounts.google.com'].indexOf(c.iss)<0)return{ok:false,msg:'Mã đăng nhập không do Google cấp.'};
  if(String(c.email_verified)!=='true'||!c.email)return{ok:false,msg:'Email Google chưa được xác minh.'};
  if(Number(c.exp)*1000<Date.now())return{ok:false,msg:'Mã đăng nhập đã hết hạn. Tải lại trang.'};
  if(aud&&c.aud!==aud)return{ok:false,msg:'Mã đăng nhập không cấp cho ứng dụng Wings Tower.'};
  var r={ok:true,email:String(c.email).toLowerCase(),aud:c.aud};
  cache.put(ck,JSON.stringify(r),Math.max(1,Math.min(600,Number(c.exp)-Math.floor(Date.now()/1000))));
  return r;
}

/* Tải tệp hồ sơ: thư mục Drive không chia sẻ cho người ngoài, nên tệp đi qua đây sau khi kiểm quyền. */
function fileGet_(pid,id){
  var u=currentUser_();if(!u.ok)return{code:401,msg:'Chưa được cấp quyền.'};
  var f=readTable_('TepHoSo').filter(function(x){return String(x.projectId)===String(pid)&&String(x.id)===String(id);})[0];
  if(!f)return{code:404,msg:'Không tìm thấy tệp.'};
  var S=loadState_(pid),o=S.objects.filter(function(x){return x.id===f.obj;})[0];
  if(!o||!canSee(u,o))return{code:404,msg:'Không tìm thấy tệp.'};
  var blob=DriveApp.getFileById(f.driveId).getBlob();
  return{code:200,name:f.name,mime:f.mime||blob.getContentType(),b64:Utilities.base64Encode(blob.getBytes())};
}

/* Chạy một lần trong trình soạn thảo để tạo API_KEY (dán sang phần giao diện). */
function setupApiKey(){var P=PropertiesService.getScriptProperties();var k=P.getProperty('API_KEY');if(!k){k=Utilities.getUuid()+Utilities.getUuid();P.setProperty('API_KEY',k);}Logger.log('API_KEY = '+k);return k;}

/* Đo tốc độ: chạy trong trình soạn thảo (chọn perfTest → Chạy), xem nhật ký thực thi. */
function perfTest(){
  var t0=Date.now(),L=[],a;CURRENT_EMAIL=DriveApp.getFileById(DB_ID).getOwner().getEmail();_SS=null;_SH={};_RAW={};_PRE=false;
  a=Date.now();db_();L.push('mở Sheet '+(Date.now()-a)+' ms');
  a=Date.now();currentUser_();L.push('kiểm quyền '+(Date.now()-a)+' ms');
  Object.keys(TABLES).forEach(function(n){var b=Date.now();var r=readTable_(n);L.push('đọc '+n+' '+(Date.now()-b)+' ms, '+r.length+' dòng');});
  a=Date.now();var S=loadState_('WT0607');L.push('dựng dữ liệu (đã nhớ) '+(Date.now()-a)+' ms');
  a=Date.now();var out=bootstrap('WT0607');L.push('bootstrap (đã nhớ) '+(Date.now()-a)+' ms');
  a=Date.now();var s=JSON.stringify(out);L.push('JSON '+(Date.now()-a)+' ms, '+Math.round(s.length/1024)+' KB');
  L.push('tổng '+(Date.now()-t0)+' ms');Logger.log(L.join('\n'));return L;}
