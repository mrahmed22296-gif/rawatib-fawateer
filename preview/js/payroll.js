'use strict';
/* Payroll run: monthly register with history, slips, sheet, WhatsApp */
let curRun=null;
const RUN_NUM=['basic','housing','transport','otherAllow','ot','bonus','absDays','late','otherDed','pct'];
function newRunRow(e){return{empId:e.id,name:e.nameAr,job:e.jobTitle,dept:e.dept||'',iban:e.iban,bank:e.bank||'',civilId:e.civilId||'',
 basic:e.basic,housing:e.housing,transport:e.transport,otherAllow:e.otherAllow,ot:'',bonus:'',absDays:'',late:'',otherDed:'',pct:'0'}}
function runOpen(month){if(!month)return;
 curRun=runFor(month);
 if(!curRun){curRun={id:uid(),month,dm:+DB.settings.dm||30,createdAt:new Date().toISOString(),rows:DB.employees.filter(e=>e.status!=='inactive').map(newRunRow)}}
 $('runPanel').style.display='';runRender();runHistRender()}
function runSave(){if(!curRun)return;
 const i=DB.runs.findIndex(r=>r.month===curRun.month);
 curRun.savedAt=new Date().toISOString();
 if(i>=0)DB.runs[i]=curRun;else DB.runs.push(curRun);
 audit('حفظ مسير',curRun.month+' ('+curRun.rows.length+')');dbSave();runHistRender();dashRender();toast(t('runSaved'))}
function runDelete(month){if(!confirm(t('confirmDelRun')))return;
 DB.runs=DB.runs.filter(r=>r.month!==month);
 if(curRun&&curRun.month===month){curRun=null;$('runPanel').style.display='none'}
 audit('حذف مسير',month);dbSave();runHistRender();dashRender()}
function runRender(){if(!curRun)return;
 $('runTitle').textContent=t('payroll')+': '+mname(curRun.month);
 $('runDm').value=curRun.dm;
 const H=`<tr><th>#</th><th>${t('name')}</th><th>${t('basic')}</th><th>${t('housing')}</th><th>${t('transport')}</th><th>${t('otherAllow')}</th><th>${t('ot')}</th><th>${t('bonus')}</th><th>${t('absDays')}</th><th>${t('late')}</th><th>${t('otherDed')}</th><th>${t('pct')}</th><th>${t('absAmt')}</th><th>${t('insAmt')}</th><th>${t('net')}</th><th></th></tr>`;
 $('runTable').innerHTML=`<thead>${H}</thead><tbody>`+curRun.rows.map((r,i)=>{const x=calcRow(r,curRun.dm);
  return`<tr><td>${i+1}</td><td class="n"><b>${esc(r.name)}</b><br><small>${esc(r.job)}</small></td>`+
  RUN_NUM.map(k=>`<td><input type="number" step="0.001" min="0" inputmode="decimal" value="${esc(r[k])}" oninput="runEd(${i},'${k}',this.value)"></td>`).join('')
  +`<td class="n" id="ra${i}">${f(x.a)}</td><td class="n" id="ri${i}">${f(x.ins)}</td><td class="n" id="rn${i}"><b>${f(x.net)}</b></td>
  <td style="white-space:nowrap"><button class="bs" onclick="oneSlip(${i})">${t('slip')}</button> <button class="bw" onclick="waSlip(${i})">${t('wa')}</button> <button class="bd" onclick="runRowDel(${i})">${t('del')}</button></td></tr>`}).join('')+`</tbody>`;
 runTotals()}
function runEd(i,k,v){curRun.rows[i][k]=v;const x=calcRow(curRun.rows[i],curRun.dm);
 $('ra'+i).textContent=f(x.a);$('ri'+i).textContent=f(x.ins);$('rn'+i).innerHTML='<b>'+f(x.net)+'</b>';runTotals()}
function runTotals(){if(!curRun)return;let T={basic:0,housing:0,transport:0,otherAllow:0,ot:0,bonus:0,a:0,late:0,otherDed:0,ins:0,net:0};
 curRun.rows.forEach(r=>{const x=calcRow(r,curRun.dm);T.basic+=+r.basic||0;T.housing+=+r.housing||0;T.transport+=+r.transport||0;T.otherAllow+=+r.otherAllow||0;T.ot+=+r.ot||0;T.bonus+=+r.bonus||0;T.a+=x.a;T.late+=+r.late||0;T.otherDed+=+r.otherDed||0;T.ins+=x.ins;T.net+=x.net});
 const cols=[T.basic,T.housing,T.transport,T.otherAllow,T.ot,T.bonus,null,T.late,T.otherDed,null,T.a,T.ins,T.net];
 let tf=$('runFoot');if(!tf)return;
 tf.innerHTML='<tr><td colspan="2">'+t('totals')+'</td>'+cols.map(v=>`<td class="n">${v==null?'':f(v)}</td>`).join('')+'<td></td></tr>'}
function runRowDel(i){curRun.rows.splice(i,1);runRender()}
function runAddEmps(){DB.employees.filter(e=>e.status!=='inactive'&&!curRun.rows.find(r=>r.empId===e.id)).forEach(e=>curRun.rows.push(newRunRow(e)));runRender()}
function runHistRender(){const el=$('runHist');
 if(!DB.runs.length){el.innerHTML='<p class="note">'+t('noRuns')+'</p>';return}
 el.innerHTML='<table><thead><tr><th>'+t('month')+'</th><th>'+t('empCount')+'</th><th>'+t('net')+'</th><th></th></tr></thead><tbody>'+
 DB.runs.slice().sort((a,b)=>b.month.localeCompare(a.month)).map(r=>{let n=0;r.rows.forEach(x=>n+=calcRow(x,r.dm).net);
  return`<tr><td>${mname(r.month)}</td><td>${r.rows.length}</td><td class="n">${f(n)}</td><td style="white-space:nowrap"><button class="bs" onclick="runOpen('${r.month}')">${t('open')}</button> <button class="bd" onclick="runDelete('${r.month}')">${t('del')}</button></td></tr>`}).join('')+'</tbody></table>'}
/* Payslips & sheet printing */
const logoH=u=>u?`<img class="logo" src="${u}">`:'';
function slipHtml(r){const x=calcRow(r,curRun.dm);const co=DB.settings;
 return `<div class="slip">${logoH(co.logo)}<h3>${esc(co.co)||t('slip')}</h3><div class="sub">${t('slip')} ${mname(curRun.month)}</div>
 <table><tr><td>${t('name')}</td><td><b>${esc(r.name)}</b></td><td>${t('jobTitle')}</td><td>${esc(r.job)}</td></tr>
 ${r.civilId?`<tr><td>${t('civilId')}</td><td>${esc(r.civilId)}</td><td>${t('dept')}</td><td>${esc(r.dept)}</td></tr>`:''}</table>
 <table><thead><tr><th>${t('gross')}</th><th>${t('rShow')==='Show'?'Amount':'المبلغ'}</th><th>${lang()==='en'?'Deductions':'الخصومات'}</th><th>${lang()==='en'?'Amount':'المبلغ'}</th></tr></thead><tbody>
 <tr><td>${t('basic')}</td><td>${f(r.basic)}</td><td>${t('absDays')} (${esc(r.absDays)||0})</td><td>${f(x.a)}</td></tr>
 <tr><td>${t('housing')}</td><td>${f(r.housing)}</td><td>${t('late')}</td><td>${f(r.late)}</td></tr>
 <tr><td>${t('transport')}</td><td>${f(r.transport)}</td><td>${t('otherDed')}</td><td>${f(r.otherDed)}</td></tr>
 <tr><td>${t('otherAllow')}</td><td>${f(r.otherAllow)}</td><td>${t('insAmt')}</td><td>${f(x.ins)}</td></tr>
 <tr><td>${t('ot')}</td><td>${f(r.ot)}</td><td></td><td></td></tr>
 <tr><td>${t('bonus')}</td><td>${f(r.bonus)}</td><td></td><td></td></tr>
 <tr class="t"><td>${t('gross')}</td><td>${f(x.gross)}</td><td>${t('totDed')}</td><td>${f(x.totDed)}</td></tr></tbody></table>
 <table><tr class="t"><td>${t('net')} (د.ك / KWD)</td><td>${f(x.net)}</td></tr></table>
 <div class="words">${tafqeet(x.net)}</div>
 <div class="sign"><div>${lang()==='en'?'Employee signature':'توقيع الموظف'}</div><div>${lang()==='en'?'Company stamp / signature':'ختم / توقيع المنشأة'}</div></div></div>`}
function doPrint(){window.print()}
function oneSlip(i){$('printArea').innerHTML=slipHtml(curRun.rows[i]);doPrint()}
function printSlips(){const rows=curRun.rows.filter(r=>r.name);
 if(!rows.length){toast(t('empNeeded'),false);return}
 $('printArea').innerHTML=rows.map(slipHtml).join('');doPrint();audit('طباعة قسائم',curRun.month+' ('+rows.length+')')}
function waSlip(i){const r=curRun.rows[i],x=calcRow(r,curRun.dm);
 const emp=DB.employees.find(e=>e.id===r.empId);const p=String((emp&&emp.phone)||'').replace(/\D/g,'');
 const m=`قسيمة راتب ${mname(curRun.month)} - ${DB.settings.co}\nالموظف: ${r.name}\nالإجمالي: ${f(x.gross)}\nالخصومات: ${f(x.totDed)}\nالصافي: ${f(x.net)} د.ك`;
 if(!p){toast(t('waMissing'),false);return}
 window.open('https://wa.me/'+(p.length==8?'965'+p:p)+'?text='+encodeURIComponent(m),'_blank')}
function runExcel(){if(!curRun)return;
 const head=['#',t('name'),t('civilId'),t('jobTitle'),t('dept'),t('basic'),t('housing'),t('transport'),t('otherAllow'),t('ot'),t('bonus'),t('absDays'),t('absAmt'),t('late'),t('otherDed'),t('pct'),t('insAmt'),t('net')];
 const rows=curRun.rows.map((r,i)=>{const x=calcRow(r,curRun.dm);return[i+1,r.name,r.civilId||'',r.job,r.dept,r3(r.basic),r3(r.housing),r3(r.transport),r3(r.otherAllow),r3(r.ot),r3(r.bonus),+r.absDays||0,x.a,r3(r.late),r3(r.otherDed),+r.pct||0,x.ins,r3(x.net)]});
 const ws=XLSX.utils.aoa_to_sheet([head].concat(rows));ws['!dir']='RTL';
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'رواتب '+curRun.month);
 XLSX.writeFile(wb,'payroll-'+curRun.month+'.xlsx');audit('تصدير Excel مسير',curRun.month)}
