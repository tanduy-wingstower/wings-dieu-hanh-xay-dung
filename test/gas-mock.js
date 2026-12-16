// Môi trường Apps Script giả (đủ cho Code.gs + DataApi.gs + Ui.gs) để chạy thử máy chủ bằng Node.
const crypto=require('crypto');
function makeGas(opts){
  opts=opts||{};const OWNER=opts.owner||'owner@vi-du.vn';
  const sheets={},props={},cache={},files={},folders={};let idn=0;const nid=p=>p+(++idn);
  const cellStr=v=>v;
  function Range(sh,r,c,nr,nc){return{
    setValues(v){for(let i=0;i<nr;i++){sh.rows[r-1+i]=sh.rows[r-1+i]||[];for(let j=0;j<nc;j++)sh.rows[r-1+i][c-1+j]=v[i][j]===undefined?'':v[i][j];}return this;},
    getValues(){const o=[];for(let i=0;i<nr;i++){o.push([]);for(let j=0;j<nc;j++)o[i].push(((sh.rows[r-1+i]||[])[c-1+j])??'');}return o;},
    clearContent(){for(let i=0;i<nr;i++)for(let j=0;j<nc;j++)if(sh.rows[r-1+i])sh.rows[r-1+i][c-1+j]='';return this;},
    setNumberFormat(){return this;},setFontWeight(){return this;},setFontColor(){return this;},setBackground(){return this;}};}
  function Sheet(name){const sh={name,rows:[]};Object.assign(sh,{
    getName:()=>name,
    getLastRow(){let n=sh.rows.length;while(n>0&&(sh.rows[n-1]||[]).every(x=>x===''||x==null))n--;return n;},
    getLastColumn(){return Math.max(0,...sh.rows.map(r=>r.length));},
    getDataRange(){const nr=Math.max(1,sh.getLastRow()),nc=Math.max(1,sh.getLastColumn());return Range(sh,1,1,nr,nc);},
    getRange(r,c,nr,nc){return Range(sh,r,c,nr||1,nc||1);},setFrozenRows(){},
    deleteRows(start,n){sh.rows.splice(start-1,n);}});return sh;}
  const ss={getSheetByName:n=>sheets[n]||null,insertSheet:n=>(sheets[n]=Sheet(n)),getSheets:()=>Object.values(sheets),deleteSheet:s=>{delete sheets[s.name];},setSpreadsheetTimeZone(){}};
  sheets['Sheet1']=Sheet('Sheet1');
  function Blob(bytes,mime,name){return{getBytes:()=>bytes,getContentType:()=>mime,getName:()=>name,getDataAsString:()=>Buffer.from(bytes.map(b=>b&255)).toString('utf8')};}
  function File(blob,folder){const id=nid('file');const f={getId:()=>id,getUrl:()=>'https://drive/'+id,setDescription(){},getName:()=>blob.getName(),getMimeType:()=>blob.getContentType(),getSize:()=>blob.getBytes().length,getThumbnail:()=>null,getBlob:()=>f._blob,_blob:blob,getParents:()=>it([folder]),getOwner:()=>({getEmail:()=>OWNER})};files[id]=f;return f;}
  function it(a){let i=0;return{hasNext:()=>i<a.length,next:()=>a[i++]};}
  function Folder(name){const id=nid('fold');const fo={name,getId:()=>id,kids:[],createFolder(n){const k=Folder(n);fo.kids.push(k);return k;},getFoldersByName:n=>it(fo.kids.filter(k=>k.name===n)),createFile:b=>{const f=File(b,fo);fo.files.push(f);return f;},files:[],getFiles:()=>it(fo.files.slice())};folders[id]=fo;return fo;}
  const root=Folder('Wings - QLCV');files['DB']={getOwner:()=>({getEmail:()=>OWNER}),getParents:()=>it([root])};
  const signed=b=>Array.from(b).map(x=>x>127?x-256:x);
  const tokens={};
  const g={
    SpreadsheetApp:{openById:()=>ss},
    DriveApp:{getFileById:id=>files[id]||files['DB'],getFolderById:id=>folders[id],__mkFolder:n=>Folder(n)},
    Utilities:{DigestAlgorithm:{SHA_256:'sha256'},computeDigest:(a,v)=>signed(crypto.createHash('sha256').update(Buffer.from(v.map(b=>b&255))).digest()),
      newBlob:(s,mime,name)=>Blob(typeof s==='string'?signed(Buffer.from(s,'utf8')):s,mime,name),
      base64Decode:s=>signed(Buffer.from(s,'base64')),base64Encode:b=>Buffer.from(b.map(x=>x&255)).toString('base64'),
      base64DecodeWebSafe:s=>signed(Buffer.from(s,'base64url')),getUuid:()=>crypto.randomUUID(),
      formatDate:(d,tz,f)=>{const p=n=>String(n).padStart(2,'0');return f.replace('yyyy',d.getFullYear()).replace('yy',String(d.getFullYear()).slice(2)).replace('MM',p(d.getMonth()+1)).replace('dd',p(d.getDate())).replace('HH',p(d.getHours())).replace('mm',p(d.getMinutes())).replace('ss',p(d.getSeconds()));}},
    LockService:{getScriptLock:()=>({waitLock(){},releaseLock(){},tryLock:()=>true})},
    PropertiesService:{getScriptProperties:()=>({getProperty:k=>props[k]??null,setProperty:(k,v)=>{props[k]=String(v);}})},
    CacheService:{getScriptCache:()=>({get:k=>cache[k]??null,put:(k,v)=>{cache[k]=v;}})},
    ContentService:{MimeType:{JSON:'json'},createTextOutput:t=>({setMimeType(){return this;},getContent:()=>t})},
    UrlFetchApp:{fetch:(url,o)=>{
      if(url.startsWith('https://oauth2.googleapis.com/tokeninfo')){const t=decodeURIComponent(url.split('id_token=')[1]);const c=tokens[t];return{getResponseCode:()=>c?200:400,getContentText:()=>JSON.stringify(c||{error:'invalid'})};}
      if(g.__dataHandler&&url===props.DATA_URL){const out=g.__dataHandler({postData:{contents:o.payload}});return{getResponseCode:()=>200,getContentText:()=>out.getContent()};}
      throw new Error('fetch '+url);}},
    Logger:{log:()=>{}},
    Session:{getActiveUser:()=>({getEmail:()=>g.__email||''}),getEffectiveUser:()=>({getEmail:()=>g.__eff==null?(g.__email||''):g.__eff})},
    ScriptApp:{getIdentityToken:()=>g.__token||''},
    __sheets:sheets,__props:props,__files:files,
    __mint(email,aud){const t='tok.'+Buffer.from(JSON.stringify({email,aud:aud||'ui-aud'})).toString('base64url')+'.sig'+Object.keys(tokens).length;tokens[t]={iss:'https://accounts.google.com',email,email_verified:'true',aud:aud||'ui-aud',exp:String(Math.floor(Date.now()/1000)+3600)};return t;}
  };
  return g;
}
module.exports={makeGas};
