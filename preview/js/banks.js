'use strict';
/* Kuwait bank salary files + WPS/KWPS readiness.
   Rule: a bank-named salary file is produced ONLY where the bank publishes its own template.
   All other banks get a clearly labeled generic report, never a bank-named file. */
const VERIFIED='2026-12-06';
const BANKS=[
 {id:'nbk',ar:'بنك الكويت الوطني',en:'National Bank of Kuwait',mode:'generic',
  src:[['NBK Salary Portal (page)','https://www.nbk.com/kuwait/business/Business-Solutions/salary-portal.html'],['Watani Online Corporate announcement (WPS file rules)','https://wolcorp.nbk.com/WOLCOTP']],
  ar_note:'الملف يُرفع من داخل البوابة (Watani Online Corporate). لم أجد قالباً رسمياً عاماً قابلاً للتحميل. إعلان البنك يذكر قواعد لملف الإكسل: رقم ملف الشؤون (MOSAL) بدون أصفار قبله أو بعده، رقم الشركة 4 خانات (9000 أو 9999 إن لم يتوفر)، اسم الموظف حتى 56 حرفاً وبدون رموز خاصة.',
  en_note:'The file is uploaded inside the portal (Watani Online Corporate). No public official template found. The bank notice lists Excel rules: MOSAL ID with no leading/trailing zeros, 4-digit firm number (9000 or 9999 if unknown), employee name up to 56 characters, no special characters.',
  rules:{nameMax:56,noSpecial:true}},
 {id:'kfh',ar:'بيت التمويل الكويتي',en:'Kuwait Finance House',mode:'generic',
  src:[['KFH eCorp: Salary Upload (user guide)','https://www.kfh.com/en/home/Corporate-Banking/Other-services/eCorp/eCorp-User-Guide/Salary-Upload---Dual-Access.html'],['KFH Wages Protection System page','https://www.kfh.com/en/home/Corporate-Banking/Other-services/Wages-Protection-System.html']],
  ar_note:'القالب يُنزَّل من داخل eCorp (إضافة موظفين من ملف خارجي ثم تنزيل القالب). غير متاح للعموم، لذلك لا ننتج ملفاً باسم KFH.',
  en_note:'The template is downloaded inside eCorp (Add employees from external file, then Download Template). Not public, so no KFH-named file is produced.'},
 {id:'gulf',ar:'بنك الخليج',en:'Gulf Bank',mode:'generic',
  src:[['Gulf Bank: Wages Protection System','https://www.e-gulfbank.com/en/about-us/media/wages-protection-system/'],['Gulf Bank: corporate services guide (salary upload)','https://www.e-gulfbank.com/en/corporate/services-guide/']],
  ar_note:'البنك أعلن أن قالب الإكسل الجديد لنظام حماية الأجور سيُشارَك مع العملاء. دليل الخدمات القديم يذكر ملف نصي. لا قالب رسمي عام.',
  en_note:'The bank says the new WPS Excel template will be shared with customers. The older services guide mentions a text file. No public official template.'},
 {id:'cbk',ar:'بنك الكويت التجاري',en:'Commercial Bank of Kuwait (Al-Tijari)',mode:'generic',
  src:[['CBK Corporate Online Banking','https://www.cbk.com/Corporate-Banking/Corporate-Online-Banking']],
  ar_note:'لم أجد صفحة رسمية عامة تصف صيغة ملف الرواتب أو قالباً.',en_note:'No public official page describing the salary file format or a template.'},
 {id:'boubyan',ar:'بنك بوبيان',en:'Boubyan Bank',mode:'generic',
  src:[['Boubyan digital channels (business)','https://www.bankboubyan.com/en/commercial/digital-channels']],
  ar_note:'لم أجد قالباً أو وصفاً علنياً لصيغة ملف الرواتب.',en_note:'No public template or description of the salary file format found.'},
 {id:'warba',ar:'بنك وربة',en:'Warba Bank',mode:'generic',
  src:[['Warba Corporate Online Banking booklet (PDF)','https://warbabank.blob.core.windows.net/files/Library/Assets/Gallery/OnlineBanking/Emglish/Corporate%20Online%20Banking%20Booklet%20ENG%20Combined.pdf']],
  ar_note:'الكتيب يذكر ملف إكسل لربط الحسابات برقم ملف الشؤون (MOSAL) قبل استخدام رفع الرواتب. هذا ليس ملف الرواتب نفسه ولم أعثر على صيغة ملف الرواتب.',
  en_note:'The booklet mentions an Excel sheet linking accounts to MOSAL IDs before salary upload. That is not the salary file itself; the salary file format was not found.'},
 {id:'kib',ar:'بنك الكويت الدولي',en:'Kuwait International Bank',mode:'official',
  src:[['KIB: New Salaries Format (MOSAL) page','https://www.kib.com.kw/home/Business/Services/Services/New-Salaries-Format--MOSAL-.html'],['Official template file','https://www.kib.com.kw/dam/jcr:0cefad24-5a96-435f-a65d-976a32b5297f/salariesTemplate.xlsx']],
  ar_note:'القالب الرسمي (salariesTemplate.xlsx) منشور على موقع البنك. أعمدته: IBAN, Name, Civil ID, Salary Amt, Salary Frequency (DAILY/WEEKLY/MONTHLY). تنبيه: ورقة التعليمات في القالب قديمة (تذكر نسخ الملف على CD وزراً لتكوين الملف لا يعمل في ملف xlsx). تأكد من البنك أن هذه الصيغة ما زالت مقبولة مع نظام WPS.',
  en_note:'The official template (salariesTemplate.xlsx) is published on the bank site. Columns: IBAN, Name, Civil ID, Salary Amt, Salary Frequency (DAILY/WEEKLY/MONTHLY). Note: the template instruction sheet is dated (mentions burning to CD and a Create Salary File button that an xlsx cannot run). Confirm with the bank that this layout is still accepted under WPS.'},
 {id:'burgan',ar:'بنك برقان',en:'Burgan Bank',mode:'generic',
  src:[['Burgan Transaction Banking Services','https://burgan.com/en/solutions/transaction-banking-services/']],
  ar_note:'لم أجد قالباً أو وصفاً علنياً لصيغة ملف الرواتب.',en_note:'No public template or description of the salary file format found.'},
 {id:'abk',ar:'البنك الأهلي الكويتي',en:'Al Ahli Bank of Kuwait',mode:'generic',
  src:[['ABK: Salary transfer guide (PDF)','https://abk.eahli.com/media/documents/Salary-_English.pdf'],['ABK: WPS update','https://abk.eahli.com/en/wps-imp-update/'],['ABK: WPS FAQ (PDF)','https://abkedigital.eahli.com/en/documents/42/Wages_Protection_System_FAQ.pdf']],
  ar_note:'الدليل يقول إن ملف الإكسل متوفر على موقع البنك بشكل فارغ (حقول: IBAN, Civil ID, Amount, Name, Bank)، لكني لم أجد رابطاً مباشراً قابلاً للتحميل. وللـWPS قال البنك إن نموذج إكسل محدّث سيُزوَّد به العملاء.',
  en_note:'The guide says the Excel file is on the bank site (fields IBAN, Civil ID, Amount, Name, Bank) but I found no direct download link. For WPS the bank says an updated Excel template will be provided to customers.'},
 {id:'aub',ar:'البنك الأهلي المتحد (الكويت)',en:'Ahli United Bank (Kuwait)',mode:'generic',
  src:[],ar_note:'لم أجد أي مصدر رسمي علني لصيغة ملف الرواتب. لم أتحقق من الوضع الحالي للبنك.',en_note:'No public official source for the salary file format found. Current status of the bank entity was not verified.'}
];
const BT={ar:{bankTab:'ملفات البنوك',wpsTab:'WPS / KWPS',b_title:'ملف رواتب للبنك',b_intro:'ننتج ملفاً باسم البنك فقط حين ينشر البنك قالبه الرسمي. غير ذلك: تقرير عام واضح الوسم وليس ملف بنك.',
 s1:'١. اختر البنك',s2:'٢. اختر الشهر',s3:'٣. راجع الموظفين',s4:'٤. التحقق',s5:'٥. المراجعة الداخلية',s6:'٦. التصدير',
 official:'قالب رسمي متاح',generic:'تقرير عام فقط',noRun:'لا يوجد مسير لهذا الشهر. أنشئ المسير أولاً.',next:'التالي',back:'السابق',
 vIban:'IBAN غير صالح',vIbanMissing:'IBAN ناقص',vCivil:'الرقم المدني يجب أن يكون 12 رقماً',vDupIban:'IBAN مكرر',vDupCivil:'رقم مدني مكرر',vNet:'صافي الراتب صفر أو سالب',vName:'الاسم أطول من',vSpecial:'الاسم فيه رموز خاصة',
 errs:'أخطاء',ok:'لا توجد أخطاء',total:'الإجمالي',count:'عدد الموظفين',fixFirst:'صحّح الأخطاء أولاً. التصدير متوقف.',
 prepNote:'هذه مراجعة داخلية للتحضير فقط، وليست موافقة مزدوجة حقيقية (maker/checker). الموافقة الفعلية تتم في بوابة البنك.',
 prepChk:'راجعت الأسماء وIBAN والمبالغ والإجمالي',
 expOfficial:'تنزيل ملف KIB (على قالب البنك الرسمي)',expGeneric:'تنزيل تقرير عام (Excel)',expTplOnly:'تنزيل قالب KIB الأصلي (فارغ)',
 genericLabel:'تقرير عام: ليس ملف بنك ولا يُرفع للبوابة. استخدمه كمرجع لنسخ البيانات داخل قالب البنك.',
 guide:'دليل الرفع',guidePdf:'حفظ الدليل PDF',sources:'المصادر (تاريخ التحقق '+VERIFIED+')',status:'الحالة',
 wTitle:'نظام الكويت لحماية ودفع الأجور (WPS / KWPS)',wCheck:'فحص جاهزية بيانات الشركة والموظفين',wMosal:'رقم ملف الشؤون (MOSAL)',wFirm:'رقم الشركة (4 خانات)',wRun:'فحص',
 wNoFile:'لا ننتج ملف KWPS: صيغة الملف الرسمية لم تُنشر علناً. البنوك توزعها على عملائها المسجلين. هذه الصفحة تفحص جاهزية بياناتك فقط.',
 wMosalBad:'رقم MOSAL فيه أصفار في أوله أو آخره أو غير رقمي',wFirmBad:'رقم الشركة يجب أن يكون 4 أرقام (9000 أو 9999 إن لم يتوفر، حسب إعلان NBK)',wOk:'جاهز من ناحية هذه الفحوص',
 wFacts:['أطلق بنك الكويت المركزي نظام KWPS بتاريخ 28 سبتمبر 2026 (تصريح CBK).','إعلان NBK: الامتثال لمتطلبات WPS مطلوب بحلول 31 ديسمبر 2026.','قال CBK إن البنوك لا تفرض رسوماً على تحويل الرواتب وإرسال البيانات عبر KWPS دون موافقته (Times Kuwait، 30 نوفمبر 2026).','البنوك (ABK، Gulf، KFH) تقول إن التسجيل لمرة واحدة عبر بوابتها مطلوب قبل رفع الرواتب، وإن القالب الجديد يُشارَك مع العملاء.']},
 en:{bankTab:'Bank files',wpsTab:'WPS / KWPS',b_title:'Bank salary file',b_intro:'A bank-named file is produced only when the bank publishes its official template. Otherwise: a clearly labeled generic report, not a bank file.',
 s1:'1. Bank',s2:'2. Month',s3:'3. Employees',s4:'4. Validation',s5:'5. Internal review',s6:'6. Export',
 official:'Official template available',generic:'Generic report only',noRun:'No payroll run for this month. Create it first.',next:'Next',back:'Back',
 vIban:'Invalid IBAN',vIbanMissing:'IBAN missing',vCivil:'Civil ID must be 12 digits',vDupIban:'Duplicate IBAN',vDupCivil:'Duplicate civil ID',vNet:'Net pay is zero or negative',vName:'Name longer than',vSpecial:'Name has special characters',
 errs:'Errors',ok:'No errors',total:'Total',count:'Employees',fixFirst:'Fix the errors first. Export is blocked.',
 prepNote:'This is an internal preparation review only, not a real maker/checker approval. Real approval happens in the bank portal.',
 prepChk:'I reviewed names, IBANs, amounts and the total',
 expOfficial:'Download KIB file (on the bank official template)',expGeneric:'Download generic report (Excel)',expTplOnly:'Download original KIB template (blank)',
 genericLabel:'Generic report: not a bank file and not for portal upload. Use it as a reference when copying data into the bank template.',
 guide:'Upload guide',guidePdf:'Save guide as PDF',sources:'Sources (verified '+VERIFIED+')',status:'Status',
 wTitle:'Kuwait Wage Payment System (WPS / KWPS)',wCheck:'Employer and employee data readiness check',wMosal:'MOSAL (PAM) file number',wFirm:'Firm number (4 digits)',wRun:'Check',
 wNoFile:'We do not produce a KWPS file: the official file format is not public. Banks give it to registered customers. This page only checks your data readiness.',
 wMosalBad:'MOSAL ID has leading/trailing zeros or is not numeric',wFirmBad:'Firm number must be 4 digits (9000 or 9999 if unknown, per NBK notice)',wOk:'Ready for these checks',
 wFacts:['The Central Bank of Kuwait launched KWPS on 28 September 2026 (CBK press release).','NBK notice: WPS compliance is required by 31 December 2026.','CBK told banks not to charge fees for salary transfers and wage data via KWPS without its approval (Times Kuwait, 30 Nov 2026).','Banks (ABK, Gulf, KFH) say a one-time registration through their portal is required before salary upload, and the new template is shared with customers.']}};
function bt(k){return (BT[lang()]&&BT[lang()][k])||BT.ar[k]||k}
const BK={step:1,bank:'',month:'',ack:false};
function bankById(id){return BANKS.find(b=>b.id===id)}
function bkRows(){const run=DB.runs.find(r=>r.month===BK.month);if(!run)return null;
 return run.rows.map(r=>{const x=calcRow(r,run.dm);return{name:r.name||'',civil:String(r.civilId||'').replace(/\s/g,''),iban:String(r.iban||'').replace(/\s/g,'').toUpperCase(),net:r3(x.net)}})}
function bkValidate(rows,b){const errs=[];const seenI={},seenC={};
 rows.forEach((r,i)=>{const p=(i+1)+' '+r.name+': ';
  if(!r.iban)errs.push(p+bt('vIbanMissing'));else if(!ibanValid(r.iban))errs.push(p+bt('vIban'));
  if(!/^\d{12}$/.test(r.civil))errs.push(p+bt('vCivil'));
  if(r.net<=0)errs.push(p+bt('vNet'));
  if(r.iban){if(seenI[r.iban]!=null)errs.push(p+bt('vDupIban'));seenI[r.iban]=i}
  if(r.civil){if(seenC[r.civil]!=null)errs.push(p+bt('vDupCivil'));seenC[r.civil]=i}
  if(b&&b.rules){if(b.rules.nameMax&&r.name.length>b.rules.nameMax)errs.push(p+bt('vName')+' '+b.rules.nameMax);
   if(b.rules.noSpecial&&/[^\p{L}\p{N} ]/u.test(r.name))errs.push(p+bt('vSpecial'))}});
 return errs}
function bankRender(){const el=$('sec-bank');const s=BK.step,b=bankById(BK.bank);
 const steps=['s1','s2','s3','s4','s5','s6'].map((k,i)=>`<span style="padding:4px 10px;border-radius:14px;margin:2px;display:inline-block;background:${i+1===s?'var(--blue)':'var(--line)'};color:${i+1===s?'#fff':'var(--text)'}">${bt(k)}</span>`).join('');
 let body='';
 if(s===1){body=`<p class="note">${bt('b_intro')}</p><div class="grid">`+BANKS.map(x=>`<div class="card" style="margin:0;cursor:pointer;border:2px solid ${x.id===BK.bank?'var(--blue)':'var(--line)'}" onclick="bkPick('${x.id}')"><b>${esc(lang()==='en'?x.en:x.ar)}</b><br><small style="color:${x.mode==='official'?'#0a7a3d':'#a15c00'}">${x.mode==='official'?'✔ '+bt('official'):'• '+bt('generic')}</small></div>`).join('')+'</div>'}
 if(s===2){body=`<div class="grid"><div><label>${bt('s2')}</label><input type="month" id="bk_month" value="${BK.month||thisMonth()}" onchange="BK.month=this.value"></div></div>`}
 if(s===3||s===4||s===5||s===6){const rows=bkRows();
  if(!rows||!rows.length)body=`<p class="note">${bt('noRun')}</p>`;
  else{const tot=r3(rows.reduce((a,r)=>a+r.net,0));const errs=bkValidate(rows,b);BK.errs=errs.length;
   if(s===3)body=`<div class="tw"><table><thead><tr><th>#</th><th>${t('name')}</th><th>${t('civilId')}</th><th>IBAN</th><th>${lang()==='en'?'Net':'الصافي'}</th></tr></thead><tbody>${rows.map((r,i)=>`<tr><td>${i+1}</td><td class="n">${esc(r.name)}</td><td>${esc(r.civil)}</td><td style="direction:ltr">${esc(r.iban)}</td><td>${f(r.net)}</td></tr>`).join('')}</tbody></table></div><p><b>${bt('count')}: ${rows.length} | ${bt('total')}: ${f(tot)}</b></p>`;
   if(s===4)body=errs.length?`<p class="note" style="color:#b42318"><b>${bt('errs')}: ${errs.length}</b></p><ul>${errs.map(e=>`<li>${esc(e)}</li>`).join('')}</ul>`:`<p class="note" style="color:#0a7a3d"><b>✔ ${bt('ok')}</b> (${bt('count')}: ${rows.length}, ${bt('total')}: ${f(tot)})</p>`;
   if(s===5)body=`<div class="card" style="background:#fff3cd"><b>⚠️ ${bt('prepNote')}</b></div><p>${bt('count')}: <b>${rows.length}</b> | ${bt('total')}: <b>${f(tot)}</b></p><label><input type="checkbox" id="bk_ack" ${BK.ack?'checked':''} onchange="BK.ack=this.checked"> ${bt('prepChk')}</label>`;
   if(s===6){if(errs.length)body=`<p class="note" style="color:#b42318">${bt('fixFirst')}</p>`;
    else body=(b.mode==='official'?`<div class="row"><button class="b1" onclick="bkExportKib()">${bt('expOfficial')}</button><button class="bs" onclick="bkTplOnly()">${bt('expTplOnly')}</button></div>`:`<p class="note">${bt('genericLabel')}</p><div class="row"><button class="b1" onclick="bkExportGeneric()">${bt('expGeneric')}</button></div>`)+`<p class="note">${bt('prepNote')}</p>`}}}
 const nav=`<div class="row">${s>1?`<button class="bs" onclick="bkGo(${s-1})">${bt('back')}</button>`:''}${s<6?`<button class="b1" onclick="bkGo(${s+1})">${bt('next')}</button>`:''}</div>`;
 el.innerHTML=`<div class="card"><h2>${bt('b_title')}${b?': '+esc(lang()==='en'?b.en:b.ar):''}</h2><div>${steps}</div></div><div class="card">${body}${nav}</div>`+(b?bankGuideHtml(b):'')}
function bkPick(id){BK.bank=id;bankRender()}
function bkGo(n){if(n>=2&&!BK.bank){toast(bt('s1'),false);return}
 if(n>=3){const m=$('bk_month');if(m)BK.month=m.value;if(!BK.month)BK.month=thisMonth()}
 if(n===6&&!BK.ack){toast(bt('prepChk'),false);return}
 BK.step=n;bankRender()}
function bankGuideHtml(b){const note=lang()==='en'?b.en_note:b.ar_note;
 return `<div class="card" id="bkGuide"><h2>${bt('guide')}: ${esc(lang()==='en'?b.en:b.ar)}</h2><p><b>${bt('status')}:</b> ${b.mode==='official'?bt('official'):bt('generic')}</p><p>${esc(note)}</p>${guideSteps(b)}<p><b>${bt('sources')}</b></p><ul>${b.src.length?b.src.map(s=>`<li><a href="${s[1]}" target="_blank" rel="noopener">${esc(s[0])}</a></li>`).join(''):'<li>—</li>'}</ul><div class="row"><button class="bs" onclick="bkGuidePrint()">${bt('guidePdf')}</button></div></div>`}
function guideSteps(b){const ar=lang()!=='en';
 const S=b.mode==='official'?(ar?['سجّل الدخول لبوابة KIB للشركات أو سلّم الملف حسب تعليمات البنك.','عبّئ ورقة Salary Details: IBAN, Name, Civil ID, Salary Amt, Salary Frequency.','لا تترك صفوفاً فارغة في آخر الورقة.','أرفق خطاب تحويل الرواتب كما يطلب البنك. تأكد من البنك أن الصيغة ما زالت مقبولة مع WPS.']:['Log in to KIB corporate portal or submit the file as the bank instructs.','Fill the Salary Details sheet: IBAN, Name, Civil ID, Salary Amt, Salary Frequency.','Leave no blank rows at the end of the sheet.','Attach the salary transfer letter as the bank requires. Confirm with the bank that the layout is still accepted under WPS.'])
 :(ar?['نزّل التقرير العام من هنا واستخدمه كمرجع فقط.','سجّل في بوابة البنك للشركات وأكمل تسجيل WPS لمرة واحدة (رقم ملف الشؤون).','احصل على قالب البنك الرسمي من البوابة أو من مدير العلاقة.','انسخ البيانات (IBAN، الاسم، الرقم المدني، المبلغ) إلى قالب البنك دون تغيير أعمدته.','ارفع الملف وتابع حالة التحقق داخل البوابة.']:['Download the generic report here and use it only as a reference.','Register in the bank corporate portal and complete the one-time WPS registration (MOSAL ID).','Get the bank official template from the portal or your relationship manager.','Copy the data (IBAN, name, civil ID, amount) into the bank template without changing its columns.','Upload the file and follow the validation status in the portal.']);
 return '<ol>'+S.map(x=>`<li>${x}</li>`).join('')+'</ol>'}
function bkGuidePrint(){const g=$('bkGuide');if(!g)return;const w=window.open('','_blank');if(!w){toast('popup blocked',false);return}
 w.document.write(`<html dir="${lang()==='en'?'ltr':'rtl'}"><head><meta charset="utf-8"><title>guide</title><style>body{font-family:Tajawal,Arial,sans-serif;padding:24px;line-height:1.8}button{display:none}</style></head><body>${g.innerHTML}<p style="color:#666;font-size:12px">${VERIFIED}</p></body></html>`);w.document.close();setTimeout(()=>w.print(),400)}
function bkTplOnly(){const bin=atob(KIB_TPL_B64),u=new Uint8Array(bin.length);for(let i=0;i<bin.length;i++)u[i]=bin.charCodeAt(i);dl('KIB-salariesTemplate-original.xlsx',new Blob([u],{type:'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'}))}
function bkExportKib(){const rows=bkRows();if(!rows||bkValidate(rows,bankById('kib')).length){toast(bt('fixFirst'),false);return}
 const wb=XLSX.read(KIB_TPL_B64,{type:'base64'});const ws=wb.Sheets['Salary Details'];
 if(!ws){toast('template sheet missing',false);return}
 /* clear old sample rows below the header, then write data from row 2 with the template headers kept */
 Object.keys(ws).filter(k=>/^[A-E](\d+)$/.test(k)&&+k.slice(1)>1).forEach(k=>delete ws[k]);
 rows.forEach((r,i)=>{const n=i+2;ws['A'+n]={t:'s',v:r.iban};ws['B'+n]={t:'s',v:r.name};ws['C'+n]={t:'s',v:r.civil};ws['D'+n]={t:'n',v:r.net,z:'0.000'};ws['E'+n]={t:'s',v:'MONTHLY'}});
 ws['!ref']='A1:E'+(rows.length+1);
 XLSX.writeFile(wb,'KIB-salaries-'+BK.month+'.xlsx');audit('تصدير ملف KIB',BK.month+' / '+rows.length)}
function bkExportGeneric(){const rows=bkRows();const b=bankById(BK.bank);if(!rows||bkValidate(rows,b).length){toast(bt('fixFirst'),false);return}
 const head=[['GENERIC REPORT - NOT A BANK FILE / تقرير عام وليس ملف بنك'],[(b.en)+' | '+BK.month],[]];
 const ws=XLSX.utils.aoa_to_sheet(head.concat([['#','Name','Civil ID','IBAN','Net (KWD)']]).concat(rows.map((r,i)=>[i+1,r.name,r.civil,r.iban,r.net])).concat([[],['','','','Total',r3(rows.reduce((a,r)=>a+r.net,0))]]));
 const wb=XLSX.utils.book_new();XLSX.utils.book_append_sheet(wb,ws,'generic-report');
 XLSX.writeFile(wb,'generic-salary-report-'+b.id+'-'+BK.month+'.xlsx');audit('تقرير رواتب عام',b.id+' '+BK.month)}
function bankInit(){if(!BK.month)BK.month=curRun?curRun.month:thisMonth();bankRender()}
/* WPS / KWPS readiness: checks only, no file */
function wpsRender(){const el=$('sec-wps');
 el.innerHTML=`<div class="card"><h2>${bt('wTitle')}</h2><div class="card" style="background:#fff3cd"><b>⚠️ ${bt('wNoFile')}</b></div><ul>${bt('wFacts').map(x=>`<li>${esc(x)}</li>`).join('')}</ul>
 <p class="note">${lang()==='en'?'Sources':'المصادر'} (${VERIFIED}): <a href="https://www.cbk.gov.kw/ar/cbk-news/announcements-and-press-releases/press-releases/2026/09/202609280825-cbk-launches-kuwait-wage-payment-system-kwps" target="_blank" rel="noopener">CBK</a> · <a href="https://wolcorp.nbk.com/WOLCOTP" target="_blank" rel="noopener">NBK</a> · <a href="https://timeskuwait.com/cbk-tightens-rules-on-bank-fees-as-kuwait-shifts-private-sector-salaries-to-kwps/" target="_blank" rel="noopener">Times Kuwait</a> · <a href="https://abk.eahli.com/en/wps-imp-update/" target="_blank" rel="noopener">ABK</a> · <a href="https://www.e-gulfbank.com/en/about-us/media/wages-protection-system/" target="_blank" rel="noopener">Gulf</a> · <a href="https://www.kfh.com/en/home/Corporate-Banking/Other-services/Wages-Protection-System.html" target="_blank" rel="noopener">KFH</a></p></div>
 <div class="card"><h2>${bt('wCheck')}</h2><div class="grid"><div><label>${bt('wMosal')}</label><input id="w_mosal" inputmode="numeric" style="direction:ltr"></div><div><label>${bt('wFirm')}</label><input id="w_firm" inputmode="numeric" style="direction:ltr"></div></div><div class="row"><button class="b1" onclick="wpsCheck()">${bt('wRun')}</button></div><div id="w_out"></div></div>`}
function wpsCheck(){const m=$('w_mosal').value.trim(),fm=$('w_firm').value.trim();const out=[];
 if(!/^[1-9]\d*[1-9]$|^[1-9]$/.test(m))out.push(bt('wMosalBad'));
 if(!/^\d{4}$/.test(fm))out.push(bt('wFirmBad'));
 const nbk=bankById('nbk');const bad=DB.employees.filter(e=>e.status!=='inactive').flatMap(e=>{const p=(e.nameAr||e.nameEn||e.empNo)+': ';const r=[];
  if(!e.iban||!ibanValid(e.iban))r.push(p+bt('vIban'));if(!/^\d{12}$/.test(String(e.civilId||'').replace(/\s/g,'')))r.push(p+bt('vCivil'));
  const n=e.nameAr||'';if(n.length>nbk.rules.nameMax)r.push(p+bt('vName')+' '+nbk.rules.nameMax);if(/[^\p{L}\p{N} ]/u.test(n))r.push(p+bt('vSpecial'));return r});
 const all=out.concat(bad);$('w_out').innerHTML=all.length?`<ul style="color:#b42318">${all.map(x=>`<li>${esc(x)}</li>`).join('')}</ul>`:`<p style="color:#0a7a3d"><b>✔ ${bt('wOk')}</b></p>`}

Object.assign(T.ar,{bankTab:BT.ar.bankTab,wpsTab:BT.ar.wpsTab});Object.assign(T.en,{bankTab:BT.en.bankTab,wpsTab:BT.en.wpsTab});
