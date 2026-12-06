'use strict';
/* Invoice register: statuses, credit/debit notes linked to an invoice, sales report, Excel + PDF.
   Stored in DB.invoices, so it is encrypted together with the rest when encryption is on. */
const INV_STATUS=['draft','issued','partial','paid','cancelled'];
const RS={ar:{draft:'مسودة',issued:'صادرة',partial:'مدفوعة جزئياً',paid:'مدفوعة',cancelled:'ملغاة',
 reg:'سجل المستندات',none:'لا توجد مستندات محفوظة',saved:'تم الحفظ في السجل',needNo:'رقم المستند مطلوب',needRef:'الإشعار يحتاج رقم الفاتورة المرجعية',refMissing:'الفاتورة المرجعية غير موجودة في السجل',dup:'رقم المستند موجود مسبقاً لنفس النوع',
 open:'فتح',cancel:'إلغاء',del:'حذف',xl:'تصدير Excel',rep:'تقرير المبيعات',from:'من شهر',to:'إلى شهر',pdf:'طباعة / PDF',
 credit:'إشعار دائن (يخفض)',debit:'إشعار مدين (يزيد)',inv:'فاتورة',quote:'عرض سعر',
 sales:'صافي المبيعات',tax:'الضريبة',due:'المتبقي للتحصيل',byClient:'حسب العميل',byType:'حسب النوع',client:'العميل',total:'الإجمالي',status:'الحالة',type:'النوع',no:'الرقم',date:'التاريخ',effect:'الأثر',paidAmt:'المدفوع',confirmDel:'حذف المستند من السجل؟',
 note:'الأثر: الفاتورة والإشعار المدين يزيدان المبيعات، والإشعار الدائن ينقصها. عروض الأسعار والمستندات الملغاة والمسودات لا تدخل التقرير.'},
 en:{draft:'Draft',issued:'Issued',partial:'Partly paid',paid:'Paid',cancelled:'Cancelled',
 reg:'Document register',none:'No saved documents',saved:'Saved to register',needNo:'Document number required',needRef:'A note needs a reference invoice number',refMissing:'Reference invoice not found in the register',dup:'Document number already exists for this type',
 open:'Open',cancel:'Cancel',del:'Delete',xl:'Export Excel',rep:'Sales report',from:'From month',to:'To month',pdf:'Print / PDF',
 credit:'Credit note (reduces)',debit:'Debit note (increases)',inv:'Invoice',quote:'Quotation',
 sales:'Net sales',tax:'Tax',due:'Outstanding',byClient:'By client',byType:'By type',client:'Client',total:'Total',status:'Status',type:'Type',no:'No.',date:'Date',effect:'Effect',paidAmt:'Paid',confirmDel:'Delete this document from the register?',
 note:'Effect: invoices and debit notes increase sales; credit notes reduce them. Quotations, cancelled documents and drafts are excluded from the report.'}};
function rs(k){return (RS[lang()]&&RS[lang()][k])||RS.ar[k]||k}
function docKind(type){return type==='عرض سعر'?'quote':type==='إشعار خصم'?'credit':type==='إشعار إضافة'?'debit':'inv'}
function docEffect(d){const k=d.kind||docKind(d.type);return k==='credit'?-1:k==='debit'?1:k==='inv'?1:0}
function snapTotal(d){const s=d.items.reduce((a,r)=>a+(+r.q||0)*(+r.p||0),0),dd=+d.disc||0,tx=r3((s-dd)*(+d.tax||0)/100);return{sub:r3(s),disc:r3(dd),tax:tx,total:r3(s-dd+tx)}}
function regStatusOf(i){return i.paid==='1'?'paid':i.paid==='2'?'partial':'issued'}
function regValidate(doc,reg){const kind=docKind(doc.type);const errs=[];
 if(!String(doc.no||'').trim())errs.push(rs('needNo'));
 else if(reg.some(x=>x.id!==doc.id&&x.type===doc.type&&String(x.no)===String(doc.no)))errs.push(rs('dup'));
 if(kind==='credit'||kind==='debit'){const ref=String(doc.ref||'').trim();if(!ref)errs.push(rs('needRef'));else if(!reg.some(x=>x.kind==='inv'&&String(x.no)===ref))errs.push(rs('refMissing'))}
 return errs}
function regBuild(){const m=snapTotal(I);const existing=DB.invoices.find(x=>x.type===I.type&&String(x.no)===String(I.no));
 return Object.assign({id:existing?existing.id:uid(),kind:docKind(I.type),status:existing&&existing.status==='cancelled'?'cancelled':regStatusOf(I),createdAt:existing?existing.createdAt:new Date().toISOString()},
  JSON.parse(JSON.stringify({type:I.type,no:I.no,date:I.date,val:I.val,client:I.client,cphone:I.cphone,items:I.items.filter(r=>r.d||r.p),disc:I.disc,tax:I.tax,note:I.note,ref:I.ref||'',paidAmt:I.paid==='1'?m.total:(I.paid==='2'?(+I.paidAmt||0):0)})),{totals:m})}
function regSave(){const d=regBuild();const errs=regValidate(d,DB.invoices);if(errs.length){toast(errs[0],false);return}
 if(I.paid==='2'&&!(+I.paidAmt>0&&+I.paidAmt<d.totals.total)){toast(lang()==='en'?'Partial amount must be above 0 and below the total':'مبلغ الدفع الجزئي يجب أن يكون أكبر من صفر وأقل من الإجمالي',false);return}
 const i=DB.invoices.findIndex(x=>x.id===d.id);if(i>=0)DB.invoices[i]=d;else DB.invoices.push(d);
 dbSave();audit('حفظ مستند في السجل',d.type+' '+d.no);toast(rs('saved'));regRender()}
function regSet(id,k,v){const d=DB.invoices.find(x=>x.id===id);if(!d)return;d[k]=v;if(k==='status'){if(v==='paid')d.paidAmt=d.totals.total;if(v==='issued'||v==='draft')d.paidAmt=0;
  if(v==='partial'&&!(+d.paidAmt>0&&+d.paidAmt<d.totals.total)){const a=+prompt(lang()==='en'?'Amount paid so far':'المبلغ المدفوع حتى الآن');if(!(a>0&&a<d.totals.total)){toast(lang()==='en'?'Invalid amount':'مبلغ غير صالح',false);regRender();return}d.paidAmt=r3(a)}}
 dbSave();audit('تغيير حالة مستند',d.type+' '+d.no+' → '+v);regRender()}
function regDel(id){if(!confirm(rs('confirmDel')))return;const d=DB.invoices.find(x=>x.id===id);DB.invoices=DB.invoices.filter(x=>x.id!==id);dbSave();audit('حذف مستند من السجل',d?d.type+' '+d.no:'');regRender()}
function regOpen(id){const d=DB.invoices.find(x=>x.id===id);if(!d)return;invSet({type:d.type,no:d.no,date:d.date,val:d.val||'',client:d.client,cphone:d.cphone||'',items:JSON.parse(JSON.stringify(d.items.length?d.items:[{d:'',q:'1',p:''}])),disc:d.disc,tax:d.tax,note:d.note,ref:d.ref||'',paid:d.status==='paid'?'1':d.status==='partial'?'2':'',paidAmt:d.paidAmt||''});isave();invRender();window.scrollTo(0,0)}
/* Sales report: pure function so it can be tested */
function salesReport(docs,from,to){const inRange=d=>(!from||d.date.slice(0,7)>=from)&&(!to||d.date.slice(0,7)<=to);
 const use=docs.filter(d=>d.kind!=='quote'&&d.status!=='cancelled'&&d.status!=='draft'&&inRange(d));
 const R={net:0,tax:0,due:0,count:use.length,byType:{inv:0,debit:0,credit:0},byClient:{}};
 use.forEach(d=>{const e=docEffect(d);const amt=e*d.totals.total;R.net+=amt;R.tax+=e*d.totals.tax;R.byType[d.kind]+=d.totals.total;
  const c=d.client||'—';R.byClient[c]=r3((R.byClient[c]||0)+amt);
  if(d.kind==='inv')R.due+=d.totals.total-(+d.paidAmt||0)});
 R.net=r3(R.net);R.tax=r3(R.tax);R.due=r3(R.due);Object.keys(R.byType).forEach(k=>R.byType[k]=r3(R.byType[k]));return R}
let REGF={from:'',to:'',type:'',status:''};
function regRender(){const box=$('regBox');if(!box)return;
 const list=DB.invoices.filter(d=>(!REGF.type||d.kind===REGF.type)&&(!REGF.status||d.status===REGF.status)&&(!REGF.from||d.date.slice(0,7)>=REGF.from)&&(!REGF.to||d.date.slice(0,7)<=REGF.to)).sort((a,b)=>b.date.localeCompare(a.date)||String(b.no).localeCompare(String(a.no)));
 const R=salesReport(list,'','');
 box.innerHTML=`<div class="card"><h2>${rs('reg')}</h2><div class="grid">
 <div><label>${rs('from')}</label><input type="month" value="${REGF.from}" onchange="REGF.from=this.value;regRender()"></div>
 <div><label>${rs('to')}</label><input type="month" value="${REGF.to}" onchange="REGF.to=this.value;regRender()"></div>
 <div><label>${rs('type')}</label><select onchange="REGF.type=this.value;regRender()"><option value="">—</option>${['inv','quote','credit','debit'].map(k=>`<option value="${k}" ${REGF.type===k?'selected':''}>${rs(k)}</option>`).join('')}</select></div>
 <div><label>${rs('status')}</label><select onchange="REGF.status=this.value;regRender()"><option value="">—</option>${INV_STATUS.map(k=>`<option value="${k}" ${REGF.status===k?'selected':''}>${rs(k)}</option>`).join('')}</select></div></div>
 ${list.length?`<div class="tw"><table><thead><tr><th>${rs('no')}</th><th>${rs('type')}</th><th>${rs('date')}</th><th>${rs('client')}</th><th>${rs('total')}</th><th>${rs('paidAmt')}</th><th>${rs('status')}</th><th></th></tr></thead><tbody>${list.map(d=>`<tr><td>${esc(d.no)}${d.ref?'<br><small>↩ '+esc(d.ref)+'</small>':''}</td><td>${rs(d.kind)}</td><td>${esc(d.date)}</td><td class="n">${esc(d.client)}</td><td>${docEffect(d)<0?'-':''}${f(d.totals.total)}</td><td>${d.kind==='inv'?f(d.paidAmt):''}</td><td><select onchange="regSet('${d.id}','status',this.value)">${INV_STATUS.map(k=>`<option value="${k}" ${d.status===k?'selected':''}>${rs(k)}</option>`).join('')}</select></td><td style="white-space:nowrap"><button class="bs" onclick="regOpen('${d.id}')">${rs('open')}</button> <button class="bd" onclick="regDel('${d.id}')">${rs('del')}</button></td></tr>`).join('')}</tbody></table></div>`:`<p class="note">${rs('none')}</p>`}
 <p class="note">${rs('note')}</p>
 <h3 style="color:var(--dark)">${rs('rep')}: ${rs('sales')} <b>${f(R.net)}</b> | ${rs('tax')} <b>${f(R.tax)}</b> | ${rs('due')} <b>${f(R.due)}</b> (د.ك)</h3>
 <div class="row"><button class="b1" onclick="regExcel()">${rs('xl')}</button><button class="b2" onclick="regPdf()">${rs('pdf')}</button></div></div>`}
function regFiltered(){return DB.invoices.filter(d=>(!REGF.type||d.kind===REGF.type)&&(!REGF.status||d.status===REGF.status)&&(!REGF.from||d.date.slice(0,7)>=REGF.from)&&(!REGF.to||d.date.slice(0,7)<=REGF.to))}
function regExcel(){const L=regFiltered().sort((a,b)=>a.date.localeCompare(b.date));const R=salesReport(L,'','');
 const ws1=XLSX.utils.aoa_to_sheet([[rs('no'),rs('type'),rs('date'),rs('client'),'ref',rs('effect'),rs('total'),rs('tax'),rs('paidAmt'),rs('status')]].concat(L.map(d=>[d.no,rs(d.kind),d.date,d.client,d.ref||'',docEffect(d),d.totals.total,d.totals.tax,d.paidAmt||0,rs(d.status)])));
 const ws2=XLSX.utils.aoa_to_sheet([[rs('rep')],[rs('sales'),R.net],[rs('tax'),R.tax],[rs('due'),R.due],[],[rs('byType')],[rs('inv'),R.byType.inv],[rs('debit'),R.byType.debit],[rs('credit'),-R.byType.credit],[],[rs('byClient')]].concat(Object.entries(R.byClient)));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws1,'register');XLSX.utils.book_append_sheet(wb,ws2,'sales');XLSX.writeFile(wb,'invoice-register-'+today()+'.xlsx');audit('تصدير سجل الفواتير','')}
function regPdf(){const L=regFiltered().sort((a,b)=>a.date.localeCompare(b.date));const R=salesReport(L,'','');
 $('printArea').innerHTML=`<div class="slip"><h3>${rs('rep')}</h3><div class="sub">${esc(REGF.from||'…')} → ${esc(REGF.to||'…')}</div><table><thead><tr><th>${rs('no')}</th><th>${rs('type')}</th><th>${rs('date')}</th><th>${rs('client')}</th><th>${rs('total')}</th><th>${rs('status')}</th></tr></thead><tbody>${L.map(d=>`<tr><td>${esc(d.no)}</td><td>${rs(d.kind)}</td><td>${esc(d.date)}</td><td>${esc(d.client)}</td><td>${docEffect(d)<0?'-':''}${f(d.totals.total)}</td><td>${rs(d.status)}</td></tr>`).join('')}</tbody></table><table><tr><td>${rs('sales')}</td><td>${f(R.net)}</td></tr><tr><td>${rs('tax')}</td><td>${f(R.tax)}</td></tr><tr class="t"><td>${rs('due')}</td><td>${f(R.due)}</td></tr></table></div>`;doPrint();audit('طباعة تقرير المبيعات','')}
