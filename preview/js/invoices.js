'use strict';
/* Invoices & quotations (ported from v1, same storage keys, same features) */
const IK='rawatib_inv_v2';
let I={type:'فاتورة',no:'1001',date:'',val:'',seller:'',phone:'',client:'',cphone:'',disc:'',tax:'',note:'',paid:'',ref:'',paidAmt:'',logo:'',items:[{d:'',q:'1',p:''}]};
let C=[];
function invGet(){return I}
function invSet(v){I=Object.assign(I,v)}
function clientsGet(){return C}
function clientsSet(v){C=v}
function isave(){try{localStorage.setItem(IK,JSON.stringify(I))}catch(e){toast(t('errImg'),false)}}
function csave(){localStorage.setItem('rawatib_clients',JSON.stringify(C))}
function iload(){try{const d=JSON.parse(localStorage.getItem(IK));if(d)I=Object.assign(I,d)}catch(e){}
 try{C=JSON.parse(localStorage.getItem('rawatib_clients'))||[]}catch(e){}
 if(!I.date)I.date=today()}
function invRender(){$('sec-inv').innerHTML=`
 <div class="card"><h2>${t('invs')}</h2><div class="grid">
 <div><label>${t('invType')}</label><select id="itype"><option>فاتورة</option><option>عرض سعر</option><option>إشعار خصم</option><option>إشعار إضافة</option></select></div>
 <div><label>${t('invNo')}</label><input id="ino"></div>
 <div><label>${t('invDate')}</label><input id="idate" type="date"></div>
 <div><label>${t('invVal')}</label><input id="ival" type="date"></div>
 <div><label>${t('invSeller')}</label><input id="iseller"></div>
 <div><label>${t('invPhone')}</label><input id="iphone" inputmode="tel"></div>
 <div><label>${t('invClient')}</label><input id="iclient" list="clients"><datalist id="clients"></datalist></div>
 <div><label>${t('invCPhone')}</label><input id="icphone" inputmode="tel"></div>
 <div><label>${lang()==='en'?'Reference doc no. (for credit/debit notes)':'رقم المستند المرجعي (للإشعارات)'}</label><input id="iref"></div>
 <div><label>${t('invLogo')}</label><input id="ilogo" type="file" accept="image/*"></div>
 </div></div>
 <div class="card"><h2>${t('invItems')}</h2>
 <div class="tw"><table style="min-width:640px"><thead><tr><th>#</th><th>${t('invDesc')}</th><th>${t('invQty')}</th><th>${t('invPrice')}</th><th>${t('invTotal')}</th><th></th></tr></thead><tbody id="itb"></tbody></table></div>
 <div class="grid" style="margin-top:12px">
 <div><label>${t('invDisc')}</label><input id="idisc" type="number" step="0.001" min="0" inputmode="decimal"></div>
 <div><label>${t('invTax')}</label><input id="itax" type="number" step="0.01" min="0" inputmode="decimal"></div>
 <div><label>${t('invNote')}</label><input id="inote"></div>
 <div><label>${lang()==='en'?'Amount paid (partial)':'المبلغ المدفوع (للدفع الجزئي)'}</label><input id="ipaidamt" type="number" step="0.001" min="0" inputmode="decimal"></div>
 <div><label>${t('invPaid')}</label><select id="ipaid"><option value="">${t('unpaid')}</option><option value="1">${t('paid')}</option><option value="2">${t('partial')}</option></select></div>
 </div>
 <h3 style="color:var(--dark)">${t('net2')}: <span id="itot">0.000</span> د.ك</h3>
 <div class="row"><button class="b3" onclick="addI()">${t('addItem')}</button><button class="b1" onclick="printInv()">${t('printPdf')}</button><button class="b2" onclick="waInv()">${t('waShare')}</button><button class="b3" onclick="newInv()">${t('newDoc')}</button><button class="b1" onclick="regSave()">${lang()==='en'?'Save to register':'حفظ في السجل'}</button></div>
 <p class="note">${t('note1')}</p></div>`;
 const IF={itype:'type',ino:'no',idate:'date',ival:'val',iseller:'seller',iphone:'phone',iclient:'client',icphone:'cphone',idisc:'disc',itax:'tax',inote:'note',ipaid:'paid',iref:'ref',ipaidamt:'paidAmt'};
 Object.keys(IF).forEach(id=>{const el=$(id);el.value=I[IF[id]];
  el.oninput=e=>{I[IF[id]]=e.target.value;if(id==='iclient'){const c=C.find(c=>c.n===I.client);if(c){I.cphone=c.p;$('icphone').value=c.p}}isave();itotals()};el.onchange=el.oninput});
 $('clients').innerHTML=C.map(c=>`<option value="${esc(c.n)}">`).join('');
 $('ilogo').onchange=e=>readImg(e.target.files[0],u=>{I.logo=u;isave()});
 irenderItems();$('sec-inv').insertAdjacentHTML('beforeend','<div id="regBox"></div>');regRender()}
function irenderItems(){$('itb').innerHTML=I.items.map((r,i)=>`<tr><td>${i+1}</td><td><input style="min-width:200px" value="${esc(r.d)}" oninput="ied(${i},'d',this.value)"></td><td><input type="number" step="any" min="0" value="${esc(r.q)}" oninput="ied(${i},'q',this.value)"></td><td><input type="number" step="0.001" min="0" value="${esc(r.p)}" oninput="ied(${i},'p',this.value)"></td><td class="n" id="il${i}"></td><td><button class="bd" onclick="idel(${i})">${t('del')}</button></td></tr>`).join('');itotals()}
function sub(){return I.items.reduce((a,r)=>a+(+r.q||0)*(+r.p||0),0)}
function money(){const s=sub(),d=+I.disc||0,tx=r3((s-d)*(+I.tax||0)/100);return{s,d,tx,tot:s-d+tx}}
function itotals(){I.items.forEach((r,i)=>{const e=$('il'+i);if(e)e.textContent=f((+r.q||0)*(+r.p||0))});const el=$('itot');if(el)el.textContent=f(money().tot)}
function ied(i,k,v){I.items[i][k]=v;isave();itotals()}
function addI(){I.items.push({d:'',q:'1',p:''});isave();irenderItems()}
function idel(i){I.items.splice(i,1);if(!I.items.length)I.items.push({d:'',q:'1',p:''});isave();irenderItems()}
function remember(){if(I.client&&!C.find(c=>c.n===I.client)){C.push({n:I.client,p:I.cphone});csave()}else if(I.client){const c=C.find(c=>c.n===I.client);c.p=I.cphone;csave()}}
function newInv(){remember();const n=parseInt(I.no);I.no=isNaN(n)?'':String(n+1);I.client='';I.cphone='';I.items=[{d:'',q:'1',p:''}];I.disc='';I.tax='';I.paid='';I.ref='';I.paidAmt='';isave();invRender();audit('مستند جديد',I.type+' '+I.no)}
function printInv(){remember();
 const m=money();const rows=I.items.filter(r=>r.d||r.p).map((r,i)=>`<tr><td>${i+1}</td><td class="n">${esc(r.d)}</td><td>${esc(r.q)}</td><td>${f(r.p)}</td><td>${f((+r.q||0)*(+r.p||0))}</td></tr>`).join('');
 $('printArea').innerHTML=`<div class="slip">${I.paid==='1'?'<div class="stamp">'+t('paid')+'</div>':''}${I.paid==='2'?'<div class="stamp" style="border-color:#b7791f;color:#b7791f">'+t('partial')+'</div>':''}${logoH(I.logo)}<h3>${esc(I.type)} ${I.no?(lang()==='en'?'no. ':'رقم ')+esc(I.no):''}</h3><div class="sub">${esc(I.seller)} ${I.phone?' | '+esc(I.phone):''}</div>
 <table><tr><td>${t('invClient')}</td><td><b>${esc(I.client)}</b></td><td>${t('invDate')}</td><td>${esc(I.date)}</td></tr>${I.type==='عرض سعر'&&I.val?`<tr><td colspan="2">${t('invVal')}</td><td colspan="2">${esc(I.val)}</td></tr>`:''}</table>
 <table><thead><tr><th>#</th><th>${t('invDesc')}</th><th>${t('invQty')}</th><th>${t('invPrice')}</th><th>${t('invTotal')}</th></tr></thead><tbody>${rows}</tbody></table>
 <table><tr><td>${t('totals')}</td><td>${f(m.s)}</td></tr>${m.d?`<tr><td>${t('invDisc')}</td><td>${f(m.d)}</td></tr>`:''}${m.tx?`<tr><td>${lang()==='en'?'Tax':'ضريبة'} ${esc(I.tax)}%</td><td>${f(m.tx)}</td></tr>`:''}<tr class="t"><td>${t('net2')} (د.ك / KWD)</td><td>${f(m.tot)}</td></tr></table>
 <div class="words">${tafqeet(m.tot)}</div>${I.note?'<p>'+esc(I.note)+'</p>':''}</div>`;
 doPrint();audit('طباعة مستند',I.type+' '+I.no)}
function waInv(){remember();const m=money();const L=[`${I.type}${I.no?' '+I.no:''} - ${I.seller}`,`${I.client}`,`${I.date}`,''].concat(I.items.filter(r=>r.d||r.p).map((r,i)=>`${i+1}. ${r.d} × ${r.q} = ${f((+r.q||0)*(+r.p||0))}`),['',`${f(m.tot)} د.ك`]);
 if(I.type==='عرض سعر'&&I.val)L.push(I.val);if(I.note)L.push(I.note);
 const p=String(I.cphone||'').replace(/\D/g,'');window.open('https://wa.me/'+(p.length==8?'965'+p:p)+'?text='+encodeURIComponent(L.join('\n')),'_blank')}
