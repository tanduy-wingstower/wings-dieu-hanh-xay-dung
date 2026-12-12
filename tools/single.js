// Gộp mỗi phần thành MỘT tệp .gs (HTML nằm trong biến HTML_FILES) để dán nhanh vào trình soạn thảo Apps Script.
// Ra: dist/single/data.gs, dist/single/ui.gs (+ manifest). Cấu hình dán thêm: var WINGS_CONFIG={DATA_URL:'…',API_KEY:'…'};
const fs=require('fs'),path=require('path');const R=p=>path.join(__dirname,'..',p);const rd=p=>fs.readFileSync(R(p),'utf8');
fs.mkdirSync(R('dist/single'),{recursive:true});
const data=['src/shared/Logic.gs','src/data/Code.gs','src/data/DataApi.gs'].map(rd).join('\n\n');
const html={};for(const f of ['Index','Client','Denied'])html[f]=rd('src/ui/'+f+'.html');
const ui=['src/shared/Logic.gs','src/ui/Ui.gs'].map(rd).join('\n\n')+'\n\nvar HTML_FILES='+JSON.stringify(html)+';\n';
fs.writeFileSync(R('dist/single/data.gs'),data);fs.writeFileSync(R('dist/single/ui.gs'),ui);
const out={data,ui,dataManifest:rd('src/data/appsscript.json'),uiManifest:rd('src/ui/appsscript.json')};
fs.writeFileSync(R('dist/single/bundle.json'),JSON.stringify(out));
console.log('data.gs',data.length,'ui.gs',ui.length);
