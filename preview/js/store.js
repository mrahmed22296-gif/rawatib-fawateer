'use strict';
/* Data store: localStorage, migration from v1 keys, audit log, backup/restore */
const DB_KEY='rawatib_db_v1';
const DB={settings:{co:'',coEn:'',logo:'',dm:30,phone:'',email:'',address:''},employees:[],runs:[],audit:[],counters:{inv:1001}};
function dbSave(){try{localStorage.setItem(DB_KEY,JSON.stringify(DB))}catch(e){toast(t('errImg'),false)}}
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
function migrateLegacy(){
 if(localStorage.getItem('rawatib_migrated'))return;
 let old=null;try{old=JSON.parse(localStorage.getItem('rawatib_v2'))}catch(e){}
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
 localStorage.setItem('rawatib_migrated','1');
 dbSave()}
function dbLoad(){try{const d=JSON.parse(localStorage.getItem(DB_KEY));if(d){Object.assign(DB.settings,d.settings||{});DB.employees=d.employees||[];DB.runs=d.runs||[];DB.audit=d.audit||[];Object.assign(DB.counters,d.counters||{})}}catch(e){}
 migrateLegacy()}
/* Backup & restore. Accepts new format {v,DB,inv,clients} and legacy {S,I,C} */
function backupAll(){dl('rawatib-backup-'+today()+'.json',JSON.stringify({v:1,DB,inv:invGet(),clients:clientsGet(),ts:new Date().toISOString()},null,1),'application/json');audit('نسخة احتياطية','')}
function restoreAll(file){const fr=new FileReader();fr.onload=()=>{try{const d=JSON.parse(fr.result);
 if(d&&d.DB){Object.assign(DB.settings,d.DB.settings||{});DB.employees=d.DB.employees||[];DB.runs=d.DB.runs||[];DB.audit=d.DB.audit||[];Object.assign(DB.counters,d.DB.counters||{});if(d.inv)invSet(d.inv);if(d.clients)clientsSet(d.clients)}
 else if(d&&(d.S||d.I)){localStorage.removeItem('rawatib_migrated');if(d.S)localStorage.setItem('rawatib_v2',JSON.stringify(d.S));if(d.I)invSet(d.I);if(d.C)clientsSet(d.C);migrateLegacy()}
 else throw 0;
 dbSave();audit('استرجاع نسخة','');renderAll();toast(t('restored'))}catch(e){toast(t('badFile'),false)}};fr.readAsText(file)}
