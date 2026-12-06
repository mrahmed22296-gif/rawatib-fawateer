'use strict';
/* Employees: CRUD, search/filter, bulk edit, Excel import/export */
let empEditing=null,empQuery='',empDeptF='',empStatusF='';
const XLSX_COLS=['empNo','nameAr','nameEn','civilId','jobTitle','dept','hireDate','basic','housing','transport','otherAllow','iban','bank','phone','status'];
const XLSX_HEAD=['الرقم الوظيفي','الاسم بالعربية','الاسم بالإنجليزية','الرقم المدني','المسمى الوظيفي','القسم','تاريخ التعيين','الراتب الأساسي','بدل السكن','بدل المواصلات','بدلات أخرى','IBAN','البنك','الهاتف','الحالة'];
function empDepts(){return[...new Set(DB.employees.map(e=>e.dept).filter(Boolean))]}
function empFiltered(){const q=empQuery.trim().toLowerCase();
 return DB.employees.filter(e=>{
  if(empDeptF&&e.dept!==empDeptF)return false;
  if(empStatusF&&e.status!==empStatusF)return false;
  if(q&&!(e.nameAr+' '+e.nameEn+' '+e.empNo+' '+e.civilId).toLowerCase().includes(q))return false;
  return true})}
function bankBadge(e){const ok=e.iban&&ibanValid(e.iban);const miss=!e.iban||!e.bank;
 return miss?`<span class="badge bad">${t('badData')}</span>`:ok?`<span class="badge ok">${t('okData')}</span>`:`<span class="badge warn">IBAN?</span>`}
function empRender(){
 $('empSearch').value=empQuery;
 $('empDeptF').innerHTML=`<option value="">${t('filterDept')}</option>`+empDepts().map(d=>`<option ${d===empDeptF?'selected':''}>${esc(d)}</option>`).join('');
 $('empStatusF').value=empStatusF;
 const list=empFiltered();
 $('empTable').innerHTML=`<thead><tr><th><input type="checkbox" id="chkAll"></th><th>${t('empNo')}</th><th>${t('name')}</th><th>${t('civilId')}</th><th>${t('jobTitle')}</th><th>${t('dept')}</th><th>${t('basic')}</th><th>${t('bank')}</th><th>IBAN</th><th>${t('status')}</th><th>${t('settings')==='Settings'?'Data':'البيانات'}</th><th></th></tr></thead><tbody>`+
 list.map(e=>`<tr><td><input type="checkbox" class="chk" data-id="${e.id}"></td><td>${esc(e.empNo)}</td><td class="n"><b>${esc(e.nameAr)}</b>${e.nameEn?'<br><small>'+esc(e.nameEn)+'</small>':''}</td><td>${esc(e.civilId)}</td><td>${esc(e.jobTitle)}</td><td>${esc(e.dept)}</td><td class="n">${f(e.basic)}</td><td>${esc(e.bank)}</td><td style="font-size:11px;direction:ltr">${esc(e.iban)}</td><td>${e.status==='inactive'?t('inactive'):t('active')}</td><td>${bankBadge(e)}</td><td style="white-space:nowrap"><button class="bs" onclick="empForm('${e.id}')">${t('edit')}</button> <button class="bd" onclick="empDel('${e.id}')">${t('del')}</button></td></tr>`).join('')+
 `</tbody>`;
 const ca=$('chkAll');if(ca)ca.onchange=ev=>document.querySelectorAll('.chk').forEach(c=>c.checked=ev.target.checked)}
function empForm(id){empEditing=id||null;
 const e=id?DB.employees.find(x=>x.id===id):newEmp();
 if(!id)e.empNo=nextEmpNo();
 $('empFormTitle').textContent=id?t('editEmp'):t('addEmp');
 const v=k=>esc(e[k]||'');
 $('empForm').innerHTML=`<div class="grid">
 <div><label>${t('empNo')}</label><input id="ef_empNo" value="${v('empNo')}"></div>
 <div><label>${t('nameAr')}</label><input id="ef_nameAr" value="${v('nameAr')}"></div>
 <div><label>${t('nameEn')}</label><input id="ef_nameEn" value="${v('nameEn')}" style="direction:ltr"></div>
 <div><label>${t('civilId')}</label><input id="ef_civilId" value="${v('civilId')}" inputmode="numeric"></div>
 <div><label>${t('jobTitle')}</label><input id="ef_jobTitle" value="${v('jobTitle')}"></div>
 <div><label>${t('dept')}</label><input id="ef_dept" value="${v('dept')}" list="deptList"><datalist id="deptList">${empDepts().map(d=>`<option value="${esc(d)}">`).join('')}</datalist></div>
 <div><label>${t('hireDate')}</label><input id="ef_hireDate" type="date" value="${v('hireDate')}"></div>
 <div><label>${t('basic')}</label><input id="ef_basic" type="number" step="0.001" min="0" inputmode="decimal" value="${v('basic')}"></div>
 <div><label>${t('housing')}</label><input id="ef_housing" type="number" step="0.001" min="0" inputmode="decimal" value="${v('housing')}"></div>
 <div><label>${t('transport')}</label><input id="ef_transport" type="number" step="0.001" min="0" inputmode="decimal" value="${v('transport')}"></div>
 <div><label>${t('otherAllow')}</label><input id="ef_otherAllow" type="number" step="0.001" min="0" inputmode="decimal" value="${v('otherAllow')}"></div>
 <div><label>IBAN</label><input id="ef_iban" value="${v('iban')}" style="direction:ltr"></div>
 <div><label>${t('bank')}</label><input id="ef_bank" value="${v('bank')}"></div>
 <div><label>${t('phone')}</label><input id="ef_phone" value="${v('phone')}" inputmode="tel"></div>
 <div><label>${t('status')}</label><select id="ef_status"><option value="active" ${e.status!=='inactive'?'selected':''}>${t('active')}</option><option value="inactive" ${e.status==='inactive'?'selected':''}>${t('inactive')}</option></select></div>
 </div><div class="row"><button class="b1" onclick="empSave()">${t('save')}</button><button class="b3" onclick="$('empFormWrap').style.display='none'">✕</button></div>`;
 $('empFormWrap').style.display='';$('empFormWrap').scrollIntoView({behavior:'smooth'})}
function empSave(){const e=empEditing?DB.employees.find(x=>x.id===empEditing):newEmp();
 EMP_FIELDS.forEach(k=>{const el=$('ef_'+k);if(el)e[k]=el.value.trim()});
 if(e.iban&&!ibanValid(e.iban)&&!confirm('IBAN غير صالح حسب الفحص (mod-97). حفظ على أي حال؟'))return;
 if(!empEditing){DB.employees.push(e);audit('إضافة موظف',e.nameAr)}else audit('تعديل موظف',e.nameAr);
 dbSave();empEditing=null;$('empFormWrap').style.display='none';empRender();dashRender();toast(t('saved'))}
function empDel(id){const e=DB.employees.find(x=>x.id===id);if(!confirm(t('confirmDelEmp')))return;
 DB.employees=DB.employees.filter(x=>x.id!==id);audit('حذف موظف',e?e.nameAr:'');dbSave();empRender();dashRender()}
function empBulkApply(){const field=$('bulkField').value,val=$('bulkVal').value.trim();
 const ids=[...document.querySelectorAll('.chk:checked')].map(c=>c.dataset.id);
 if(!ids.length)return;
 DB.employees.forEach(e=>{if(ids.includes(e.id))e[field]=val});
 audit('تعديل جماعي',ids.length+' × '+t('bulkField')+'='+field);dbSave();empRender();dashRender();toast(t('bulkDone'))}
function empExport(){const rows=DB.employees.map(e=>XLSX_COLS.map(k=>e[k]));
 const ws=XLSX.utils.aoa_to_sheet([XLSX_HEAD].concat(rows));ws['!dir']='RTL';
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'الموظفون');
 XLSX.writeFile(wb,'employees-'+today()+'.xlsx');audit('تصدير Excel موظفين',DB.employees.length+'')}
function empTemplate(){const ws=XLSX.utils.aoa_to_sheet([XLSX_HEAD]);ws['!dir']='RTL';
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'الموظفون');XLSX.writeFile(wb,'employees-template.xlsx')}
function empImport(file){const fr=new FileReader();fr.onload=()=>{try{
 const wb=XLSX.read(fr.result,{type:'array'});const ws=wb.Sheets[wb.SheetNames[0]];
 const aoa=XLSX.utils.sheet_to_json(ws,{header:1,defval:''});
 if(!aoa.length)throw 0;
 const head=aoa[0].map(h=>String(h).trim());
 const map=XLSX_HEAD.map((h,i)=>({col:i,field:XLSX_COLS[i],idx:head.indexOf(h)}));
 let added=0,upd=0;
 aoa.slice(1).forEach(row=>{
  const get=h=>{const m=map.find(m=>m.field===h);return m&&m.idx>=0?String(row[m.idx]==null?'':row[m.idx]).trim():''};
  const name=get('nameAr');if(!name&&!get('civilId')&&!get('empNo'))return;
  let e=DB.employees.find(x=>get('civilId')&&x.civilId===get('civilId'))||DB.employees.find(x=>get('empNo')&&x.empNo===get('empNo'));
  if(!e){e=newEmp();if(!get('empNo'))e.empNo=nextEmpNo();DB.employees.push(e);added++}else upd++;
  EMP_FIELDS.forEach(k=>{const v=get(k);if(v!==''||k==='status')e[k]=k==='status'?(v==='موقوف'||v==='inactive'?'inactive':'active'):(v!==''?v:e[k])});
  if(!e.status)e.status='active'});
 audit('استيراد Excel موظفين',added+'+ / '+upd+'~');dbSave();empRender();dashRender();
 toast(t('impResult').replace('{a}',added).replace('{u}',upd))}catch(e){toast(t('impBad'),false)}};
 fr.readAsArrayBuffer(file)}
