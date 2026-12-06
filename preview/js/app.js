'use strict';
/* App shell: tabs, sections, boot */
const TABS=[['dash','dash'],['emps','emps'],['pay','payroll'],['rep','reports'],['bank','bankTab'],['wps','wpsTab'],['inv','invs'],['set','settingsTab']];
let curTab='dash';
function tab(id){curTab=id;
 TABS.forEach(([tid])=>{const s=$('sec-'+tid);if(s)s.style.display=tid===id?'':'none'});
 document.querySelectorAll('.tabbtn').forEach(b=>b.classList.toggle('on',b.dataset.tab===id));
 if(id==='dash')dashRender();if(id==='emps')empRender();if(id==='pay'){runHistRender()}if(id==='rep'){repInit()}if(id==='bank')bankInit();if(id==='wps')wpsRender();if(id==='set')settingsRender()}
function repInit(){const m=$('repMonth');if(m&&!m.value)m.value=curRun?curRun.month:(DB.runs.length?DB.runs.slice().sort((a,b)=>b.month.localeCompare(a.month))[0].month:thisMonth());
 repRenderTypes();repShow()}
function renderAll(){applyShell();tab(curTab);if(curTab==='pay'&&curRun)runRender()}
function applyShell(){document.title=t('appTitle');
 $('hdrTitle').textContent=t('appTitle');$('hdrSub').textContent=t('appSub');
 $('navTabs').innerHTML=TABS.map(([id,k])=>`<button class="tabbtn ${id===curTab?'on':''}" data-tab="${id}" onclick="tab('${id}')">${t(k)}</button>`).join('');
 $('btnLang').textContent=t('lang');
 const eb=$('encBanner');if(eb){eb.style.display=ENC.key?'none':'block';eb.innerHTML='⚠️ '+t('secBanner')+' <a href="#" onclick="tab(\'set\');return false">'+t('secEnable')+'</a>'}
 $('btnTheme').textContent=document.documentElement.dataset.theme==='dark'?t('light'):t('dark');
 $('footNote').textContent=t('footer');
 /* employees section static chrome */
 $('sec-emps').innerHTML=`<div class="card"><div class="row" style="margin-top:0;justify-content:space-between">
 <div class="row" style="margin-top:0"><button class="b1" onclick="empForm()">${t('addEmp')}</button>
 <button class="b3" onclick="empExport()">${t('expExcel')}</button>
 <button class="b3" onclick="$('impFile').click()">${t('impExcel')}</button><input id="impFile" type="file" accept=".xlsx,.xls,.csv" style="display:none" onchange="empImport(this.files[0]);this.value=''">
 <button class="b3" onclick="empTemplate()">${t('tmplExcel')}</button></div>
 <div class="row" style="margin-top:0"><input id="empSearch" placeholder="${t('search')}" style="width:220px" oninput="empQuery=this.value;empRender()">
 <select id="empDeptF" onchange="empDeptF=this.value;empRender()"></select>
 <select id="empStatusF" onchange="empStatusF=this.value;empRender()"><option value="">${t('filterStatus')}</option><option value="active">${t('active')}</option><option value="inactive">${t('inactive')}</option></select></div></div>
 <div class="row"><select id="bulkField"><option value="dept">${t('dept')}</option><option value="bank">${t('bank')}</option><option value="housing">${t('housing')}</option><option value="transport">${t('transport')}</option><option value="otherAllow">${t('otherAllow')}</option><option value="status">${t('status')}</option></select>
 <input id="bulkVal" placeholder="${t('bulkVal')}"><button class="b3" onclick="empBulkApply()">${t('bulkApply')} (${t('bulkEdit')})</button></div>
 <div class="tw"><table id="empTable" style="min-width:1100px"></table></div></div>
 <div class="card" id="empFormWrap" style="display:none"><h2 id="empFormTitle"></h2><div id="empForm"></div></div>`;
 /* payroll section chrome */
 $('sec-pay').innerHTML=`<div class="card"><h2>${t('payroll')}</h2><div class="row" style="margin-top:0">
 <input id="runMonth" type="month">
 <button class="b1" onclick="runOpen($('runMonth').value)">${t('newRun')}</button>
 <button class="b3" onclick="runAddEmps()">${t('addEmp')} →</button>
 <button class="b3" onclick="runSave()">${t('saveRun')}</button>
 <button class="b1" onclick="sheetPrintRun()">${t('sheetPdf')}</button>
 <button class="b2" onclick="printSlips()">${t('allSlips')}</button>
 <button class="b3" onclick="runExcel()">${t('rExcel')}</button>
 </div><p class="note">${t('note1')}</p></div>
 <div class="card" id="runPanel" style="display:none"><h2 id="runTitle"></h2>
 <div class="row" style="margin-top:0"><label style="align-self:center">${t('dm')}</label><input id="runDm" type="number" min="1" max="31" style="width:80px" oninput="if(curRun){curRun.dm=this.value;runRender()}"></div>
 <div class="tw"><table id="runTable" style="min-width:1400px"></table><table style="min-width:1400px"><tfoot id="runFoot"></tfoot></table></div></div>
 <div class="card"><h2>${t('runHist')}</h2><div class="tw" id="runHist"></div></div>`;
 const rm=$('runMonth');if(rm&&!rm.value)rm.value=thisMonth();
 /* reports section chrome */
 $('sec-rep').innerHTML=`<div class="card"><h2>${t('reports')}</h2><div class="row" style="margin-top:0">
 <input id="repMonth" type="month">
 <select id="repType" onchange="repShow()"></select>
 <span id="repEmpWrap"><select id="repEmp" onchange="repShow()"></select></span>
 <button class="b1" onclick="repShow()">${t('rShow')}</button>
 <button class="b3" onclick="repPrint()">${t('rPrint')}</button>
 <button class="b3" onclick="repExcel()">${t('rExcel')}</button>
 </div><div id="repOut" style="margin-top:12px"></div></div>`;
 invRender()}
function sheetPrintRun(){if(!curRun){toast(t('noData'),false);return}
 const rows=curRun.rows.map((r,i)=>{const x=calcRow(r,curRun.dm);return`<tr><td>${i+1}</td><td class="n">${esc(r.name)}</td><td>${esc(r.job)}</td><td>${f(r.basic)}</td><td>${f(+r.housing+(+r.transport||0)+(+r.otherAllow||0))}</td><td>${f(+r.ot+(+r.bonus||0))}</td><td>${f(x.a)}</td><td>${f(x.ins)}</td><td>${f(+r.late+(+r.otherDed||0))}</td><td><b>${f(x.net)}</b></td></tr>`}).join('');
 let tt=[0,0,0,0,0,0,0];curRun.rows.forEach(r=>{const x=calcRow(r,curRun.dm);tt[0]+=+r.basic||0;tt[1]+=(+r.housing||0)+(+r.transport||0)+(+r.otherAllow||0);tt[2]+=(+r.ot||0)+(+r.bonus||0);tt[3]+=x.a;tt[4]+=x.ins;tt[5]+=(+r.late||0)+(+r.otherDed||0);tt[6]+=x.net});
 $('printArea').innerHTML=`<div class="slip sheetp">${logoH(DB.settings.logo)}<h3 style="text-align:center;margin:0">${t('payroll')} ${esc(DB.settings.co)}</h3><p style="text-align:center">${mname(curRun.month)} - دينار كويتي KWD</p><table><thead><tr><th>#</th><th>${t('name')}</th><th>${t('jobTitle')}</th><th>${t('basic')}</th><th>${t('totAllow')}</th><th>${t('ot')}/${t('bonus')}</th><th>${t('absAmt')}</th><th>${t('insAmt')}</th><th>${t('totDed')==='Total deductions'?'Other':'أخرى'}</th><th>${t('net')}</th></tr></thead><tbody>${rows}</tbody><tfoot><tr><td colspan="3">${t('totals')}</td>${tt.map(v=>`<td>${f(v)}</td>`).join('')}</tr></tfoot></table><p class="words">${tafqeet(tt[6])}</p><div class="sign"><div>${lang()==='en'?'Accountant':'المحاسب'}</div><div>${lang()==='en'?'Manager':'المدير'}</div></div></div>`;
 doPrint();audit('طباعة كشف',curRun.month)}
function toggleLang(){setLang(lang()==='ar'?'en':'ar');applyShell();tab(curTab);if(curRun&&curTab==='pay')runRender()}
function toggleTheme(){const d=document.documentElement.dataset.theme==='dark';document.documentElement.dataset.theme=d?'':'dark';localStorage.setItem('rawatib_theme',d?'':'dark');applyShell()}
function passModal(title,allowErase){return new Promise(res=>{const o=document.createElement('div');o.className='pmodal';
 o.innerHTML=`<div class="pbox"><h3>${title}</h3><input type="password" id="pm1" autocomplete="off"><p class="note" id="pmerr"></p><div class="row"><button class="b1" id="pmok">${t('open')}</button>${allowErase?`<button class="bd" id="pmerase">${t('eraseData')}</button>`:''}</div></div>`;
 document.body.appendChild(o);const inp=o.querySelector('#pm1');inp.focus();
 const done=v=>{o.remove();res(v)};
 o.querySelector('#pmok').onclick=()=>done(inp.value);
 if(allowErase)o.querySelector('#pmerase').onclick=()=>{if(confirm(t('confirmErase')))done('__erase__')};
 inp.onkeydown=e=>{if(e.key==='Enter')done(inp.value)}})}
function passErr(msg){const e=document.getElementById('pmerr');if(e)e.textContent=msg}
async function firstUseSetup(){
 for(;;){
  const r=await new Promise(res=>{const o=document.createElement('div');o.className='pmodal';
   o.innerHTML=`<div class="pbox"><h3>${t('secSetupTitle')}</h3><p class="note">${t('secSetupNote')}</p><input type="password" id="pm1" placeholder="${t('secPass')}" autocomplete="off"><input type="password" id="pm2" placeholder="${t('secPass2')}" autocomplete="off" style="margin-top:8px"><p class="note" id="pmerr" style="color:#c0392b"></p><div class="row"><button class="b1" id="pmok">${t('secEnable')}</button><button class="bd" id="pmskip">${t('secSkip')}</button></div></div>`;
   document.body.appendChild(o);o.querySelector('#pm1').focus();
   o.querySelector('#pmskip').onclick=()=>{o.remove();res('skip')};
   o.querySelector('#pmok').onclick=()=>{const a=o.querySelector('#pm1').value,b=o.querySelector('#pm2').value;
    if(!a||a.length<4){o.querySelector('#pmerr').textContent=t('secShort');return}
    if(a!==b){o.querySelector('#pmerr').textContent=t('secMismatch');return}
    o.remove();res(a)}});
  if(r==='skip'){sessionStorage.setItem('rawatib_enc_skip','1');return}
  try{await secEnable(r);await saveQ;return}catch(e){toast(t('errImg'),false)}}}
async function boot(){setLang(lang());document.documentElement.dataset.theme=localStorage.getItem('rawatib_theme')||'';
 if(dbLoad()==='locked'){
  for(;;){
   const p=await new Promise(res=>{const o=document.createElement('div');o.className='pmodal';
    o.innerHTML=`<div class="pbox"><h3>${t('unlock')}</h3><p class="note">${t('unlockNote')}</p><input type="password" id="pm1" autocomplete="off"><p class="note" id="pmerr"></p><div class="row"><button class="b1" id="pmok">${t('open')}</button><button class="bd" id="pmerase">${t('eraseData')}</button></div></div>`;
    document.body.appendChild(o);const inp=o.querySelector('#pm1');inp.focus();
    o.querySelector('#pmok').onclick=()=>{const v=inp.value;o.remove();res(v)};
    o.querySelector('#pmerase').onclick=()=>{if(confirm(t('confirmErase'))){o.remove();res('__erase__')}};
    inp.onkeydown=e=>{if(e.key==='Enter'){const v=inp.value;o.remove();res(v)}}});
   if(p==='__erase__'){localStorage.removeItem(DB_KEY);dbLoad();break}
   if(!p)continue;
   try{await encUnlock(p);break}catch(e){
    await new Promise(res=>{const o=document.createElement('div');o.className='pmodal';
     o.innerHTML=`<div class="pbox"><h3>${t('secWrong')}</h3><div class="row"><button class="b1" id="pmok2">${t('open')}</button></div></div>`;
     document.body.appendChild(o);o.querySelector('#pmok2').onclick=()=>{o.remove();res()}})}
  }
 }
 if(!ENC.key&&!sessionStorage.getItem('rawatib_enc_skip'))await firstUseSetup();
 iload();applyShell();tab('dash');
 if('serviceWorker' in navigator)window.addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}))}
boot();
