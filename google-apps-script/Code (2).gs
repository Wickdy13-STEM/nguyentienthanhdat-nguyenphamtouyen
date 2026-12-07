// Google Sheets bound Apps Script. Replace entire old Code.gs; run setupWedding once.
const SHEET_ID = '1bIw1HOtPKgEgU4rQbUeo0l6w5x134R9LTnNE5FTln9o';
const SITE = 'https://wickdy13-stem.github.io/thiep-cuoi/';
const GUEST_TAB = 'DANH SÁCH';
const RSVP_TAB = 'XÁC NHẬN THAM GIA';
const GH = ['STT','NAME','LINK','TOKEN','SỐ NGƯỜI TỐI ĐA'];
const RH = ['TOKEN','TÊN KHÁCH MỜI','TRẠNG THÁI','SỐ NGƯỜI','LỜI CHÚC','CẬP NHẬT LÚC'];
const TOKEN_RE = /^[a-f0-9]{64}$/;
const VERSION = 'wedding-v6';
function db_(){return SpreadsheetApp.openById(SHEET_ID);}
function sheet_(ss,name){const sh=ss.getSheetByName(name);if(!sh)throw new Error('Thiếu tab '+name);return sh;}
function headers_(sh,expected){const row=sh.getRange(1,1,1,expected.length).getDisplayValues()[0];if(row.join('|')!==expected.join('|'))throw new Error('Sai tiêu đề tab '+sh.getName()+'.');}
function locked_(fn){const lock=LockService.getScriptLock();lock.waitLock(10000);try{const v=fn();SpreadsheetApp.flush();return v;}finally{lock.releaseLock();}}
function setupWedding(){locked_(()=>{
  const ss=db_(),g=sheet_(ss,GUEST_TAB),r=sheet_(ss,RSVP_TAB);
  const old=g.getRange(1,1,1,5).getDisplayValues()[0];
  if(old.slice(0,3).join('|')!==GH.slice(0,3).join('|'))throw new Error('Cột A–C phải là STT, NAME, LINK.');
  for(let i=3;i<5;i++){
    if(old[i]&&old[i]!==GH[i])throw new Error('Không ghi đè cột '+(i+1)+' có tiêu đề khác.');
    if(!old[i]&&g.getLastRow()>1&&g.getRange(2,i+1,g.getLastRow()-1,1).getDisplayValues().some(x=>x[0]!==''))throw new Error('Cột '+(i+1)+' đã có dữ liệu.');
  }
  if(r.getLastRow()>0)headers_(r,RH);
  g.getRange(1,4,1,2).setValues([GH.slice(3)]);
  if(r.getLastRow()===0)r.getRange(1,1,1,6).setValues([RH]);
  g.setFrozenRows(1);r.setFrozenRows(1);
  r.getRange('F2:F').setNumberFormat('dd/MM/yyyy HH:mm:ss');
  generate_(g);
});}
function generateGuestLinks(){locked_(()=>generate_(sheet_(db_(),GUEST_TAB)));}
function generate_(sh,first,last){
  headers_(sh,GH);const n=sh.getLastRow()-1;if(n<1)return;
  const rows=sh.getRange(2,2,n,4).getValues(),seen=new Set();
  for(let i=0;i<n;i++){const t=String(rows[i][2]||'');if(!t)continue;if(!TOKEN_RE.test(t)||seen.has(t))throw new Error('TOKEN không hợp lệ hoặc trùng tại dòng '+(i+2));seen.add(t);}
  const start=Math.max(2,first||2),end=Math.min(n+1,last||n+1);if(start>end)return;
  const out=[];
  for(let i=start-2;i<=end-2;i++){
    const row=rows[i],name=String(row[0]||'').trim();let t=String(row[2]||''),max=row[3];
    if(!name){out.push(['',t,max]);continue;}
    if(!t){do{t=(Utilities.getUuid()+Utilities.getUuid()).replace(/-/g,'').toLowerCase();}while(seen.has(t));seen.add(t);}
    max=max===''?3:Number(max);
    if(!Number.isInteger(max)||max<1||max>20)throw new Error('Số người tối đa 1–20 tại dòng '+(i+2));
    out.push([SITE+'?id='+t,t,max]);
  }
  sh.getRange(start,3,out.length,3).setValues(out);
}
// Simple trigger: uses the bound spreadsheet event, not openById (requires authorization).
function onEdit(e){
  if(!e||!e.source||e.source.getId()!==SHEET_ID)return;
  const range=e.range,sh=range.getSheet();
  if(sh.getName()!==GUEST_TAB||range.getLastRow()<2||range.getColumn()>2||range.getLastColumn()<2)return;
  try{locked_(()=>generate_(sh,range.getRow(),range.getLastRow()));}catch(err){e.source.toast(String(err.message),'Không tạo được link',8);console.error(err);}
}
function guest_(ss,token){
  if(!TOKEN_RE.test(token))return null;
  const sh=sheet_(ss,GUEST_TAB);headers_(sh,GH);if(sh.getLastRow()<2)return null;
  const rows=sh.getRange(2,2,sh.getLastRow()-1,4).getDisplayValues();
  const matches=rows.filter(r=>r[2]===token&&r[0].trim());if(matches.length!==1)return null;
  const r=matches[0],max=Number(r[3]);if(!Number.isInteger(max)||max<1||max>20)return null;
  return {token,name:r[0].trim(),max};
}
function rsvpSheet_(ss){const sh=sheet_(ss,RSVP_TAB);headers_(sh,RH);return sh;}
function rsvpRow_(sh,token){if(sh.getLastRow()<2)return 0;const cell=sh.getRange(2,1,sh.getLastRow()-1,1).createTextFinder(token).matchEntireCell(true).matchCase(true).findNext();return cell?cell.getRow():0;}
function prior_(sh,token){const row=rsvpRow_(sh,token);if(!row)return null;const r=sh.getRange(row,1,1,6).getValues()[0];return {attendance:r[2]==='Tham dự'?'yes':'no',count:Number(r[3]),message:sh.getRange(row,5).getDisplayValue(),updatedAt:r[5] instanceof Date?r[5].getTime():0};}
// Read-only JSONP fallback, restricted callback names, no list endpoint or GET writes.
function output_(obj,callback){const data=JSON.stringify(obj).replace(/\u2028/g,'\\u2028').replace(/\u2029/g,'\\u2029');if(/^weddingCb_[a-zA-Z0-9_]{1,100}$/.test(callback||''))return ContentService.createTextOutput(callback+'('+data+');').setMimeType(ContentService.MimeType.JAVASCRIPT);return ContentService.createTextOutput(data).setMimeType(ContentService.MimeType.JSON);}
function doGet(e){const p=(e&&e.parameter)||{};let out;try{
  if(p.action==='health')out={ok:true,version:VERSION};
  else if(p.action==='guest'){
    const ss=db_(),g=guest_(ss,String(p.id||''));
    out=g?{ok:true,version:VERSION,guest:{name:g.name,max:g.max},rsvp:prior_(rsvpSheet_(ss),g.token)}:{ok:false,error:'Thư mời không hợp lệ. Vui lòng mở link riêng.'};
  }else out={ok:false,error:'Yêu cầu không hợp lệ.'};
}catch(err){console.error(err);out={ok:false,error:'Không thể tải thư mời. Kiểm tra cấu trúc Google Sheets.'};}return output_(out,p.callback);}
function safeCell_(s){s=String(s||'');return /^[\s]*[=+\-@]/.test(s)?"'"+s:s;}
function doPost(e){let out;try{const p=(e&&e.parameter)||{};if(p.action!=='rsvp')return output_({ok:false,error:'Yêu cầu không hợp lệ.'});out=locked_(()=>{
  const ss=db_(),g=guest_(ss,String(p.id||''));if(!g)return {ok:false,error:'Thư mời không hợp lệ.'};
  const status=String(p.attendance||''),yes=status==='yes',count=Number(p.count),message=String(p.message||'').trim();
  if((!yes&&status!=='no')||!Number.isInteger(count)||(yes?(count<1||count>g.max):count!==0)||message.length>500)return {ok:false,error:'Kiểm tra trạng thái, số người hoặc lời chúc.'};
  const sh=rsvpSheet_(ss),row=rsvpRow_(sh,g.token)||sh.getLastRow()+1;
  sh.getRange(row,1,1,6).setValues([[g.token,safeCell_(g.name),yes?'Tham dự':'Không tham dự',count,safeCell_(message),new Date()]]);
  return {ok:true,version:VERSION};
});}catch(err){console.error(err);out={ok:false,error:'Chưa ghi được xác nhận. Vui lòng thử lại.'};}return output_(out);}
