/* Trình cài đặt một lần (dán vào Apps Script của Sheet dữ liệu, chạy hàm install).
 * Cần: bật "Google Apps Script API" tại https://script.google.com/home/usersettings
 * và gói mã wings-bundle.json trên Drive (tools/bundle.js tạo).
 * Làm: ghi mã phần dữ liệu vào chính dự án này, tạo dự án phần giao diện, triển khai cả hai, nối khóa API. */
var BUNDLE_ID='__BUNDLE_ID__';
function install(){
  var H={Authorization:'Bearer '+ScriptApp.getOAuthToken()},API='https://script.googleapis.com/v1/projects';
  function call(method,url,body){
    var r=UrlFetchApp.fetch(url,{method:method,headers:H,contentType:'application/json',payload:body?JSON.stringify(body):undefined,muteHttpExceptions:true});
    if(r.getResponseCode()>=300)throw new Error(method.toUpperCase()+' '+url+' → '+r.getResponseCode()+' '+r.getContentText().slice(0,400));
    return JSON.parse(r.getContentText()||'{}');}
  function deploy(id,desc,depKey){
    var v=call('post',API+'/'+id+'/versions',{description:desc});
    var old=P.getProperty(depKey),d;
    if(old)d=call('put',API+'/'+id+'/deployments/'+old,{deploymentConfig:{versionNumber:v.versionNumber,manifestFileName:'appsscript',description:desc}});
    else{d=call('post',API+'/'+id+'/deployments',{versionNumber:v.versionNumber,manifestFileName:'appsscript',description:desc});P.setProperty(depKey,d.deploymentId);}
    var w=(d.entryPoints||[]).filter(function(e){return e.entryPointType==='WEB_APP';})[0];
    if(!w)throw new Error('Không tạo được ứng dụng web cho '+desc);return w.webApp.url;}
  var P=PropertiesService.getScriptProperties();
  var B=JSON.parse(DriveApp.getFileById(BUNDLE_ID).getBlob().getDataAsString());
  var key=P.getProperty('API_KEY');if(!key){key=Utilities.getUuid()+Utilities.getUuid();P.setProperty('API_KEY',key);}
  var me=ScriptApp.getScriptId();
  call('put',API+'/'+me+'/content',{files:B.data});
  var dataUrl=deploy(me,'Phần dữ liệu '+B.commit,'DATA_DEPLOYMENT');P.setProperty('DATA_URL',dataUrl);
  var ui=P.getProperty('UI_SCRIPT_ID');
  if(!ui){ui=call('post',API,{title:'Wings · Điều hành xây dựng'}).scriptId;P.setProperty('UI_SCRIPT_ID',ui);}
  call('put',API+'/'+ui+'/content',{files:B.ui.concat([{name:'Config',type:'SERVER_JS',source:'var WINGS_CONFIG={DATA_URL:'+JSON.stringify(dataUrl)+',API_KEY:'+JSON.stringify(key)+'};'}])});
  var uiUrl=deploy(ui,'Phần giao diện '+B.commit,'UI_DEPLOYMENT');P.setProperty('UI_URL',uiUrl);
  Logger.log('XONG\nGiao diện (gửi cho mọi người): '+uiUrl+'\nDự án giao diện: https://script.google.com/d/'+ui+'/edit\nPhần dữ liệu: '+dataUrl);
  return uiUrl;
}
