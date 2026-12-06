'use strict';
/* Data store: localStorage, migration from v1 keys, audit log, backup/restore */
const DB_KEY='rawatib_db_v1';
const DB={settings:{co:'',coEn:'',logo:'',dm:30,phone:'',email:'',address:''},employees:[],runs:[],invoices:[],invDraft:null,clients:[],audit:[],counters:{inv:1001}};
let saveQ=Promise.resolve();
let memWarned=false;
/* Persistence rule: employee, payroll, invoice and client data is written to localStorage ONLY as AES-GCM ciphertext.
   Without a key (the Skip branch) nothing is persisted: data lives in memory and is lost on close. */
function persistOn(){return typeof ENC!=='undefined'&&!!ENC.key}
function dbSave(){saveQ=saveQ.then(async()=>{try{
 if(persistOn()){const b=await encStoreObj(DB);localStorage.setItem(DB_KEY,JSON.stringify(b))}
 else if(!memWarned){memWarned=true;toast(t('memOnly'),false)}}catch(e){toast(t('errImg'),false)}});return saveQ}
function audit(act,detail){DB.audit.unshift({ts:new Date().toISOString(),act,detail:detail||''});if(DB.audit.length>300)DB.audit.length=300;dbSave()}
const EMP_FIELDS=['empNo','nameAr','nameEn','civilId','jobTitle','dept','hireDate','basic','housing','transport','otherAllow','iban','bank','phone','status'];
function newEmp(){return{id:uid(),empNo:'',nameAr:'',nameEn:'',civilId:'',jobTitle:'',dept:'',hireDate:'',basic:'',housing:'',transport:'',otherAllow:'',iban:'',bank:'',phone:'',status:'active'}}
function nextEmpNo(){let m=1000;DB.employees.forEach(e=>{const n=parseInt(String(e.empNo).replace(/\D/g,''));if(!isNaN(n)&&n>m)m=n});return 'E'+(m+1)}
/* Payroll calc: absence = basic/dm*days, insurance = basic*pct/100 */
function calcRow(r,dm){const b=+r.basic||0;
 const gross=b+(+r.housing||0)+(+r.transport||0)+(+r.otherAllow||0)+(+r.ot||0)+(+r.bonus||0);
 const a=r3(b/(+dm||30)*(+r.absDays||0));
 const ins=r3(b*(+r.pct||0)/100);
 const totDed=a+ins+(+r.late||0)+(+r.otherDed||0);
 return{gross,a,ins,totDed,net:gross-totDed}}
function runFor(month){return DB.runs.find(r=>r.month===month)}
function migrateFrom(old){
 if(old){
  if(old.co)DB.settings.co=old.co;
  if(old.dm)DB.settings.dm=old.dm;
  if(old.logo)DB.settings.logo=old.logo;
  const rows=Array.isArray(old.rows)?old.rows.filter(r=>r&&(r.name||r.basic)):[];
  rows.forEach((r,i)=>{const e=newEmp();e.empNo='E'+(1001+i);e.nameAr=r.name||'';e.jobTitle=r.job||'';e.basic=r.basic||'';e.otherAllow=r.allow||'';e.phone=r.wa||'';e.iban=r.iban||'';DB.employees.push(e)});
  if(old.mo&&rows.length){
   const run={id:uid(),month:old.mo,dm:+old.dm||30,createdAt:new Date().toISOString(),rows:rows.map((r,i)=>{const e=DB.employees[i];return{empId:e.id,name:e.nameAr,job:e.jobTitle,dept:'',iban:e.iban,bank:'',basic:r.basic||'',housing:'',transport:'',otherAllow:r.allow||'',ot:r.ot||'',bonus:'',absDays:r.abs||'',late:'',otherDed:r.ded||'',pct:r.pct||'0'}})};
   DB.runs.push(run)}
  audit('ترحيل','تم نقل بيانات النسخة السابقة ('+rows.length+' موظف)');
 }
 }
/* Reads the old plaintext v1 key only when a key exists (encryption on). Called from secEnable/encUnlock. */
function legacyRaw(){return localStorage.getItem('rawatib_v2')}
function migrateLegacy(){
 if(!persistOn())return;
 if(localStorage.getItem('rawatib_migrated'))return;
 let old=null;try{old=JSON.parse(legacyRaw())}catch(e){}
 migrateFrom(old);localStorage.setItem('rawatib_migrated','1');dbSave()}
function dbLoad(){let d=null;try{d=JSON.parse(localStorage.getItem(DB_KEY))}catch(e){}
 if(d&&d.enc)return 'locked';
 if(d){Object.assign(DB.settings,d.settings||{});DB.employees=d.employees||[];DB.runs=d.runs||[];DB.invoices=d.invoices||[];DB.invDraft=d.invDraft||null;DB.clients=d.clients||[];DB.audit=d.audit||[];Object.assign(DB.counters,d.counters||{});DB._plainLeft=true}
 return 'ok'}
/* Backup & restore. Accepts {v,DB,inv,clients}, encrypted {v,enc,...}, and legacy {S,I,C}.
   When encryption is on, the whole backup file is encrypted with the same passphrase. */
async function backupAll(){const payload={v:1,DB,inv:invGet(),clients:clientsGet(),ts:new Date().toISOString()};
 if(typeof ENC!=='undefined'&&ENC.key){const b=await encStoreObj(payload);b.v=1;dl('rawatib-backup-'+today()+'.json',JSON.stringify(b),'application/json')}
 else{if(!confirm(t('plainBackupWarn')))return;dl('rawatib-backup-'+today()+'.json',JSON.stringify(payload,null,1),'application/json')}
 audit('نسخة احتياطية','')}
function applyDb(d){Object.assign(DB.settings,d.settings||{});DB.employees=d.employees||[];DB.runs=d.runs||[];DB.invoices=d.invoices||[];DB.invDraft=d.invDraft||DB.invDraft;DB.clients=d.clients||DB.clients;DB.audit=d.audit||[];Object.assign(DB.counters,d.counters||{})}
function restoreAll(file){const fr=new FileReader();fr.onload=async()=>{try{let d=JSON.parse(fr.result);
 if(d&&d.enc){const pass=await passModal(t('secBackupPass'),false);if(!pass)return;
  const key=await encKey(pass,unb64(d.salt));let plain;try{plain=await encDecryptBlob(d,key)}catch(e){toast(t('secWrong'),false);return}
  ENC.key=key;ENC.salt=unb64(d.salt);applyDb(plain.DB||{});if(plain.inv)invSet(plain.inv);if(plain.clients)clientsSet(plain.clients)}
 else if(d&&d.DB){applyDb(d.DB);if(d.inv)invSet(d.inv);if(d.clients)clientsSet(d.clients)}
 else if(d&&(d.S||d.I)){if(d.S)migrateFrom(d.S);if(d.I)invSet(d.I);if(d.C)clientsSet(d.C)}
 else throw 0;
 isave();csave();dbSave();audit('استرجاع نسخة','');renderAll();toast(t('restored'))}catch(e){toast(t('badFile'),false)}};fr.readAsText(file)}
