/* Wings Tower · Điều hành xây dựng — PHẦN GIAO DIỆN (Apps Script).
 * Chạy dưới tài khoản của chính người dùng, chỉ xin quyền: biết email + gọi ra ngoài.
 * Không đọc Sheet. Mọi dữ liệu đi qua phần DỮ LIỆU (DataApi.gs), kèm mã đăng nhập Google của người dùng.
 * Cấu hình: DATA_URL (đường dẫn web app phần dữ liệu) và API_KEY (giống phần dữ liệu), lấy từ Script Properties
 * hoặc từ tệp Config.gs (biến WINGS_CONFIG) do tools/Installer.gs tạo. */

function callData_(fn,args){
  var P=PropertiesService.getScriptProperties(),C=typeof WINGS_CONFIG!=='undefined'?WINGS_CONFIG:{},url=P.getProperty('DATA_URL')||C.DATA_URL,key=P.getProperty('API_KEY')||C.API_KEY;
  if(!url||!key)return{code:503,msg:'Phần giao diện chưa cấu hình DATA_URL / API_KEY.'};
  var res=UrlFetchApp.fetch(url,{method:'post',contentType:'application/json',muteHttpExceptions:true,
    payload:JSON.stringify({key:key,token:ScriptApp.getIdentityToken(),fn:fn,args:args||[]})});
  if(res.getResponseCode()!==200)return{code:502,msg:'Máy chủ dữ liệu trả lỗi '+res.getResponseCode()+'.'};
  try{return JSON.parse(res.getContentText());}catch(e){return{code:502,msg:'Máy chủ dữ liệu chưa triển khai đúng (truy cập phải là “Bất kỳ ai”).'};}
}

/* Mở trang: một lần gọi phần dữ liệu (kiểm quyền + lấy dữ liệu), dữ liệu nhúng sẵn vào trang để không phải chờ thêm một vòng. */
function doGet(){
  var b=callData_('bootstrap',[null]);
  if(b.code!==200){
    var t=tpl_('Denied');t.email=b.email||'';t.reason=b.code===401&&b.email?'':b.msg;
    return t.evaluate().setTitle('Wings Tower · Không có quyền').addMetaTag('viewport','width=device-width,initial-scale=1');}
  var t2=tpl_('Index');t2.logic=logicSource();t2.boot=JSON.stringify(b).replace(/</g,'\\u003c').replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');
  return t2.evaluate().setTitle('Wings Tower • Điều hành xây dựng').addMetaTag('viewport','width=device-width,initial-scale=1');
}
/* Bản gộp một tệp (tools/single.js) đặt HTML trong biến HTML_FILES thay vì tệp .html riêng. */
function tpl_(name){return typeof HTML_FILES!=='undefined'?HtmlService.createTemplate(HTML_FILES[name]):HtmlService.createTemplateFromFile(name);}
function include(name){return typeof HTML_FILES!=='undefined'?HTML_FILES[name]:HtmlService.createHtmlOutputFromFile(name).getContent();}

/* Hàm trình duyệt gọi qua google.script.run */
function bootstrap(pid){return callData_('bootstrap',[pid||null]);}
function api(action,pid,args){return callData_('api',[action,pid,args||{}]);}
function fileGet(pid,id){return callData_('fileGet',[pid,id]);}
function photoGet(pid,ids,size){return callData_('photoGet',[pid,ids,size]);}

/* Chạy một lần trong trình soạn thảo: in ra UI_AUDIENCE để dán sang phần dữ liệu (khóa token với đúng ứng dụng này). */
function showAudience(){var t=ScriptApp.getIdentityToken().split('.')[1];var c=JSON.parse(Utilities.newBlob(Utilities.base64DecodeWebSafe(t)).getDataAsString());Logger.log('UI_AUDIENCE = '+c.aud+'   (email: '+c.email+')');return c.aud;}
