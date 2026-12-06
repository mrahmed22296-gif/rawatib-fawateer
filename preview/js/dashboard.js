'use strict';
/* Dashboard + settings section */
function dashRender(){const el=$('sec-dash');if(!el)return;
 const latest=DB.runs.slice().sort((a,b)=>b.month.localeCompare(a.month))[0];
 let T={basic:0,allow:0,ded:0,net:0,n:0};
 if(latest){latest.rows.forEach(r=>{const x=calcRow(r,latest.dm);T.basic+=+r.basic||0;T.allow+=(+r.housing||0)+(+r.transport||0)+(+r.otherAllow||0);T.ded+=x.totDed;T.net+=x.net;T.n++})}
 const bankFiles=DB.audit.filter(a=>a.act==='تجهيز ملف بنك').length;
 const req=['nameAr','civilId','basic','iban','bank'];
 let complete=0;const act=DB.employees.filter(e=>e.status!=='inactive');
 act.forEach(e=>{if(req.every(k=>e[k]&&String(e[k]).trim()&&(k!=='iban'||ibanValid(e[k]))))complete++});
 const pct=act.length?Math.round(complete/act.length*100):100;
 const card=(k,v,sub)=>`<div class="stat"><div class="statv">${v}</div><div class="statk">${t(k)}</div>${sub?`<div class="statsub">${sub}</div>`:''}</div>`;
 el.innerHTML=`<div class="stats">`+
 card('empCount',DB.employees.length)+
 card('totBasic',f(T.basic),latest?mname(latest.month):'')+
 card('totAllow',f(T.allow))+
 card('totDed',f(T.ded))+
 card('totNet',f(T.net),'د.ك')+
 card('bankFiles',bankFiles)+
 card('complete',pct+'%',complete+'/'+act.length)+
 `</div>
 <div class="card"><h2>${t('latestRun')}</h2>${latest?`<p>${mname(latest.month)}: ${T.n} ${t('emps')} - ${t('totNet')} <b>${f(T.net)}</b> د.ك <button class="bs" onclick="tab('pay');runOpen('${latest.month}')">${t('open')}</button></p>`:'<p class="note">'+t('noRun')+'</p>'}</div>
 <div class="card"><h2>${t('lastOps')}</h2>${DB.audit.length?'<table><tbody>'+DB.audit.slice(0,8).map(a=>`<tr><td style="white-space:nowrap"><small>${a.ts.slice(0,16).replace('T',' ')}</small></td><td>${esc(a.act)}</td><td class="n">${esc(a.detail)}</td></tr>`).join('')+'</tbody></table>':'<p class="note">'+t('noOps')+'</p>'}</div>`}
function settingsRender(){const s=DB.settings;const el=$('sec-set');
 el.innerHTML=`<div class="card"><h2>${t('settings')}</h2><div class="grid">
 <div><label>${t('co')}</label><input id="st_co" value="${esc(s.co)}" placeholder="${t('coPh')}"></div>
 <div><label>${t('coEn')}</label><input id="st_coEn" value="${esc(s.coEn)}" style="direction:ltr"></div>
 <div><label>${t('phone')}</label><input id="st_phone" value="${esc(s.phone)}" inputmode="tel"></div>
 <div><label>${t('email')}</label><input id="st_email" value="${esc(s.email)}" style="direction:ltr"></div>
 <div><label>${t('address')}</label><input id="st_address" value="${esc(s.address)}"></div>
 <div><label>${t('dm')}</label><input id="st_dm" type="number" min="1" max="31" value="${esc(s.dm)}"></div>
 <div><label>${t('logo')}</label><input id="st_logo" type="file" accept="image/*"></div>
 </div>${s.logo?'<img src="'+s.logo+'" style="max-height:60px;margin-top:8px">':''}
 <div class="row"><button class="b1" onclick="settingsSave()">${t('save')}</button></div></div>
 <div class="card"><h2>${t('settingsTab')}</h2><div class="row">
 <button class="b3" onclick="backupAll()">${t('backup')}</button>
 <button class="b3" onclick="$('restFile').click()">${t('restore')}</button><input id="restFile" type="file" accept=".json" style="display:none" onchange="restoreAll(this.files[0]);this.value=''">
 <button class="bd" onclick="wipeAll()">${t('clearAll')}</button>
 </div><p class="note">${lang()==='en'?'Backups include employees, runs, invoices, clients and settings. Keep the file safe: it contains sensitive payroll data.':'النسخة الاحتياطية تشمل الموظفين والمسيرات والفواتير والعملاء والإعدادات. احتفظ بالملف في مكان آمن لأنه يحتوي بيانات رواتب حساسة.'}</p></div>
 <div class="card"><h2>${t('secTitle')}</h2>
 <p class="note">${ENC.key?'🔒 '+t('secOn'):'⚠️ '+t('secOff')}</p>
 ${ENC.key?`<div class="grid">
 <div><label>${t('secOld')}</label><input id="sec_old" type="password" autocomplete="off"></div>
 <div><label>${t('secNew')}</label><input id="sec_new" type="password" autocomplete="off"></div>
 </div><div class="row"><button class="b1" onclick="secDoChange()">${t('secChange')}</button><button class="bd" onclick="secDoDisable()">${t('secDisable')}</button></div>`
 :`<div class="grid">
 <div><label>${t('secPass')}</label><input id="sec_p1" type="password" autocomplete="off"></div>
 <div><label>${t('secPass2')}</label><input id="sec_p2" type="password" autocomplete="off"></div>
 </div><div class="row"><button class="b1" onclick="secDoEnable()">${t('secEnable')}</button></div>`}
 <p class="note">${t('secNote')}</p></div>
 <div class="card"><h2>${t('audit')}</h2>${DB.audit.length?'<div class="tw"><table><tbody>'+DB.audit.slice(0,60).map(a=>`<tr><td style="white-space:nowrap"><small>${a.ts.slice(0,19).replace('T',' ')}</small></td><td>${esc(a.act)}</td><td class="n">${esc(a.detail)}</td></tr>`).join('')+'</tbody></table></div>':'<p class="note">'+t('noOps')+'</p>'}</div>`;
 $('st_logo').onchange=e=>readImg(e.target.files[0],u=>{DB.settings.logo=u;dbSave();settingsRender()})}
function settingsSave(){const s=DB.settings;['co','coEn','phone','email','address','dm'].forEach(k=>{const el=$('st_'+k);if(el)s[k]=el.value.trim()});
 dbSave();audit('حفظ إعدادات','');dashRender();toast(t('saved'))}
async function secDoEnable(){const a=$('sec_p1').value,b=$('sec_p2').value;
 if(!a||a.length<4){toast(t('secShort'),false);return}
 if(a!==b){toast(t('secMismatch'),false);return}
 await secEnable(a);settingsRender();toast(t('saved'))}
async function secDoChange(){const o=$('sec_old').value,n=$('sec_new').value;
 if(!n||n.length<4){toast(t('secShort'),false);return}
 if(await secChange(o,n)){settingsRender();toast(t('saved'))}else toast(t('secWrong'),false)}
async function secDoDisable(){const o=$('sec_old').value;
 if(await secDisable(o)){settingsRender();toast(t('saved'))}else toast(t('secWrong'),false)}
function wipeAll(){if(!confirm(t('confirmClear')))return;
 DB.employees=[];DB.runs=[];DB.invoices=[];DB.audit=[];DB.settings={co:'',coEn:'',logo:'',dm:30,phone:'',email:'',address:''};
 dbSave();audit('مسح كل البيانات','');renderAll();toast(t('saved'))}
