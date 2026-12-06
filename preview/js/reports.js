'use strict';
/* Reports: full sheet, by department, single employee, totals, bank transfers, missing bank data */
let repType='full',repEmp='';
function repRun(){const m=$('repMonth').value;return runFor(m)}
function repRenderTypes(){$('repType').innerHTML=[['full','rFull'],['dept','rDept'],['one','rOne'],['totals','rTotals'],['bank','rBank'],['missing','rMissing']].map(([v,k])=>`<option value="${v}" ${v===repType?'selected':''}>${t(k)}</option>`).join('');
 $('repEmpWrap').style.display=repType==='one'?'':'none'}
function repShow(){repType=$('repType').value;repEmp=$('repEmp')?$('repEmp').value:'';
 repRenderTypes();
 if(repType==='one'){$('repEmp').innerHTML=DB.employees.map(e=>`<option value="${e.id}" ${e.id===repEmp?'selected':''}>${esc(e.nameAr)}</option>`).join('')}
 const run=repRun();const el=$('repOut');
 if(repType==='missing'){repMissing(el);return}
 if(!run){el.innerHTML='<p class="note">'+t('noData')+'</p>';return}
 const rows=run.rows.map(r=>({r,x:calcRow(r,run.dm)}));
 if(repType==='full')repFull(el,run,rows);
 else if(repType==='dept')repDept(el,run,rows);
 else if(repType==='one')repOne(el,run,rows);
 else if(repType==='totals')repTotals(el,run,rows);
 else if(repType==='bank')repBank(el,run,rows)}
const TH=(...hs)=>'<thead><tr>'+hs.map(h=>`<th>${h}</th>`).join('')+'</tr></thead>';
function repFull(el,run,rows){el.innerHTML=`<h3>${t('rFull')} - ${mname(run.month)}</h3><div class="tw"><table>${TH('#',t('name'),t('dept'),t('basic'),t('housing'),t('transport'),t('otherAllow'),t('ot'),t('bonus'),t('absAmt'),t('late'),t('otherDed'),t('insAmt'),t('net'))}<tbody>`+
 rows.map(({r,x},i)=>`<tr><td>${i+1}</td><td class="n">${esc(r.name)}</td><td>${esc(r.dept)}</td><td>${f(r.basic)}</td><td>${f(r.housing)}</td><td>${f(r.transport)}</td><td>${f(r.otherAllow)}</td><td>${f(r.ot)}</td><td>${f(r.bonus)}</td><td>${f(x.a)}</td><td>${f(r.late)}</td><td>${f(r.otherDed)}</td><td>${f(x.ins)}</td><td><b>${f(x.net)}</b></td></tr>`).join('')+'</tbody></table></div>'}
function repDept(el,run,rows){const g={};rows.forEach(o=>{const d=o.r.dept||'-';(g[d]=g[d]||[]).push(o)});
 el.innerHTML=`<h3>${t('rDept')} - ${mname(run.month)}</h3>`+Object.keys(g).map(d=>{let n=0;g[d].forEach(o=>n+=o.x.net);
  return`<h4>${esc(d)} (${g[d].length})</h4><div class="tw"><table>${TH('#',t('name'),t('basic'),t('gross'),t('totDed'),t('net'))}<tbody>`+
  g[d].map(({r,x},i)=>`<tr><td>${i+1}</td><td class="n">${esc(r.name)}</td><td>${f(r.basic)}</td><td>${f(x.gross)}</td><td>${f(x.totDed)}</td><td><b>${f(x.net)}</b></td></tr>`).join('')+
  `</tbody><tfoot><tr><td colspan="5">${t('totals')}</td><td>${f(n)}</td></tr></tfoot></table></div>`}).join('')}
function repOne(el,run,rows){const o=rows.find(o=>o.r.empId===repEmp)||rows[0];if(!o){el.innerHTML='<p class="note">'+t('noData')+'</p>';return}
 const r=o.r,x=o.x;
 el.innerHTML=`<h3>${esc(r.name)} - ${mname(run.month)}</h3><div class="tw"><table>${TH(t('basic'),t('housing'),t('transport'),t('otherAllow'),t('ot'),t('bonus'),t('gross'),t('absAmt'),t('late'),t('otherDed'),t('insAmt'),t('totDed'),t('net'))}<tbody><tr>`+
 [r.basic,r.housing,r.transport,r.otherAllow,r.ot,r.bonus,x.gross,x.a,r.late,r.otherDed,x.ins,x.totDed,'<b>'+f(x.net)+'</b>'].map(v=>`<td>${typeof v==='string'&&v[0]==='<'?v:f(v)}</td>`).join('')+'</tr></tbody></table></div>'}
function repTotals(el,run,rows){let T={basic:0,allow:0,ot:0,bonus:0,gross:0,ded:0,net:0};
 rows.forEach(({r,x})=>{T.basic+=+r.basic||0;T.allow+=(+r.housing||0)+(+r.transport||0)+(+r.otherAllow||0);T.ot+=+r.ot||0;T.bonus+=+r.bonus||0;T.gross+=x.gross;T.ded+=x.totDed;T.net+=x.net});
 el.innerHTML=`<h3>${t('rTotals')} - ${mname(run.month)}</h3><div class="tw"><table>${TH(t('empCount'),t('totBasic'),t('totAllow'),t('ot'),t('bonus'),t('gross'),t('totDed'),t('net'))}<tbody><tr><td>${rows.length}</td><td>${f(T.basic)}</td><td>${f(T.allow)}</td><td>${f(T.ot)}</td><td>${f(T.bonus)}</td><td>${f(T.gross)}</td><td>${f(T.ded)}</td><td><b>${f(T.net)}</b></td></tr></tbody></table></div><p class="words">${tafqeet(T.net)}</p>`}
function repBank(el,run,rows){const g={};rows.forEach(o=>{const b=o.r.bank||(lang()==='en'?'(no bank)':'(بدون بنك)');(g[b]=g[b]||[]).push(o)});let total=0;
 el.innerHTML=`<h3>${t('rBank')} - ${mname(run.month)}</h3>`+Object.keys(g).map(b=>{let n=0;g[b].forEach(o=>n+=o.x.net);total+=n;
  return`<h4>${esc(b)} (${g[b].length})</h4><div class="tw"><table>${TH('#',t('name'),t('civilId'),'IBAN',t('net'))}<tbody>`+
  g[b].map(({r,x},i)=>`<tr><td>${i+1}</td><td class="n">${esc(r.name)}</td><td>${esc(r.civilId||'')}</td><td style="direction:ltr">${esc(r.iban)||'<span class="badge bad">-</span>'}</td><td><b>${f(x.net)}</b></td></tr>`).join('')+
  `</tbody><tfoot><tr><td colspan="4">${t('totals')}</td><td>${f(n)}</td></tr></tfoot></table></div>`}).join('')+
 `<p class="words">${t('totals')}: ${f(total)} د.ك</p>`}
function repMissing(el){const bad=DB.employees.filter(e=>e.status!=='inactive').map(e=>{const miss=[];if(!e.iban)miss.push('IBAN');else if(!ibanValid(e.iban))miss.push('IBAN؟');if(!e.bank)miss.push(t('bank'));if(!e.civilId)miss.push(t('civilId'));return{e,miss}}).filter(o=>o.miss.length);
 el.innerHTML=`<h3>${t('rMissing')}</h3>`+(bad.length?`<div class="tw"><table>${TH('#',t('name'),t('empNo'),t('badData'))}<tbody>`+
 bad.map((o,i)=>`<tr><td>${i+1}</td><td class="n">${esc(o.e.nameAr)}</td><td>${esc(o.e.empNo)}</td><td><span class="badge bad">${o.miss.join('، ')}</span></td></tr>`).join('')+'</tbody></table></div>'
 :'<p class="note">'+t('okData')+' ✓</p>')}
function repPrint(){const run=repRun();
 if(repType==='missing'){$('printArea').innerHTML='<div class="slip">'+$('repOut').innerHTML+'</div>';doPrint();return}
 if(!run){toast(t('noData'),false);return}
 $('printArea').innerHTML=`<div class="slip sheetp">${logoH(DB.settings.logo)}<h3 style="text-align:center;margin:0">${esc(DB.settings.co)}</h3><p style="text-align:center">${$('repOut h3')?$('repOut h3').textContent:''} - دينار كويتي</p>`+$('repOut').innerHTML.replace(/<h3>[\s\S]*?<\/h3>/,'')+'<div class="sign"><div>'+(lang()==='en'?'Accountant':'المحاسب')+'</div><div>'+(lang()==='en'?'Manager':'المدير')+'</div></div></div>';
 doPrint();audit('طباعة تقرير',t('r'+repType[0].toUpperCase()+repType.slice(1)))}
function repExcel(){const run=repRun();const out=$('repOut');
 if(repType==='missing'){const bad=DB.employees.filter(e=>!e.iban||!e.bank||!ibanValid(e.iban||'')||!e.civilId);
  const ws=XLSX.utils.aoa_to_sheet([[t('empNo'),t('name'),t('civilId'),t('bank'),'IBAN']].concat(bad.map(e=>[e.empNo,e.nameAr,e.civilId,e.bank,e.iban])));ws['!dir']='RTL';
  const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'نواقص');XLSX.writeFile(wb,'missing-bank-data-'+today()+'.xlsx');return}
 if(!run){toast(t('noData'),false);return}
 const rows=run.rows.map((r,i)=>{const x=calcRow(r,run.dm);return[i+1,r.name,r.civilId||'',r.job,r.dept,r.bank,r.iban,r3(r.basic),r3(r.housing),r3(r.transport),r3(r.otherAllow),r3(r.ot),r3(r.bonus),x.a,r3(r.late),r3(r.otherDed),x.ins,r3(x.net)]});
 const ws=XLSX.utils.aoa_to_sheet([['#',t('name'),t('civilId'),t('jobTitle'),t('dept'),t('bank'),'IBAN',t('basic'),t('housing'),t('transport'),t('otherAllow'),t('ot'),t('bonus'),t('absAmt'),t('late'),t('otherDed'),t('insAmt'),t('net')]].concat(rows));ws['!dir']='RTL';
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'report');
 XLSX.writeFile(wb,'report-'+repType+'-'+run.month+'.xlsx');audit('تصدير Excel تقرير',repType+' '+run.month)}
