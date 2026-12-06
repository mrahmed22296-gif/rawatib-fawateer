'use strict';
/* Run: node tests/run.js  (Node 20+). Loads the real app modules into a sandbox with a fake localStorage. */
const fs=require('fs'),vm=require('vm'),path=require('path');
const root=path.join(__dirname,'..');
const store={};const ls={getItem:k=>k in store?store[k]:null,setItem:(k,v)=>{store[k]=String(v)},removeItem:k=>{delete store[k]},clear:()=>{Object.keys(store).forEach(k=>delete store[k])}};
const el=()=>({value:'',style:{},classList:{toggle(){}},set innerHTML(v){},set textContent(v){},appendChild(){},remove(){},querySelector(){return el()},addEventListener(){}});
const ctx={console,localStorage:ls,sessionStorage:ls,crypto:globalThis.crypto,TextEncoder,TextDecoder,atob,btoa,setTimeout,Blob,URL,
 document:{getElementById:()=>el(),createElement:()=>el(),body:{appendChild(){}},documentElement:{dataset:{}},querySelectorAll:()=>[],title:''},
 window:{},navigator:{},confirm:()=>true,prompt:()=>null,alert(){}};
ctx.XLSX=require(path.join(root,'lib/xlsx.full.min.js'));
vm.createContext(ctx);
const load=f=>vm.runInContext(fs.readFileSync(path.join(root,f),'utf8'),ctx,{filename:f});
['js/util.js','js/i18n.js','js/crypto.js','js/store.js','js/employees.js','js/payroll.js','js/reports.js','js/invoices.js','js/invreg.js','js/kibtpl.js','js/banks.js'].forEach(f=>{try{load(f)}catch(e){console.error('LOAD FAIL',f,e.message);process.exit(2)}});
const run=s=>vm.runInContext(s,ctx);
const T=[];const test=(name,fn)=>T.push([name,fn]);
function mkIban(bank,n){const bb=bank+String(n).padStart(22,'0');let rem=0;for(const ch of bb+'KW00'){const c=/[A-Z]/.test(ch)?String(ch.charCodeAt(0)-55):ch;for(const d of c)rem=(rem*10+(+d))%97}return 'KW'+String(98-rem).padStart(2,'0')+bb}
ctx.mkIban=mkIban;
test('01 IBAN check (mod-97, KW length 30)',()=>{const ok=mkIban('KWIB',1);return run(`ibanValid('${ok}')`)&&!run(`ibanValid('${ok.slice(0,-1)}9')`)&&!run(`ibanValid('KW123')`)&&!run(`ibanValid('')`)});
test('02 Amount in words (tafqeet)',()=>run(`tafqeet(1234.5)`).includes('ألف')&&run(`tafqeet(1)`).includes('دينار واحد')&&run(`tafqeet(0.5)`).includes('فلس'));
test('03 Payroll calc (absence, insurance manual %, net)',()=>{const x=run(`calcRow({basic:'600',housing:'100',transport:'',otherAllow:'',ot:'50',bonus:'',absDays:'2',late:'',otherDed:'10',pct:'5'},30)`);return x.a===40&&x.ins===30&&x.gross===750&&Math.abs(x.net-670)<1e-9});
test('04 Encryption round trip + wrong passphrase rejected',async()=>{run(`DB.employees=[{id:'a',nameAr:'سري',civilId:'123456789012',iban:'KW',basic:'1'}]`);await run(`secEnable('pass-1234')`);await run(`saveQ`);
 const raw=store['rawatib_db_v1'];if(raw.includes('سري')||raw.includes('123456789012'))return false;
 const blob=JSON.parse(raw);const good=await run(`encVerify('pass-1234')`);const bad=await run(`encVerify('wrong')`);return blob.enc===1&&good===true&&bad===false});
test('05 Locked on reload, unlock restores data',async()=>{run(`ENC.key=null;DB.employees=[];DB.runs=[]`);const st=run(`dbLoad()`);if(st!=='locked')return false;await run(`encUnlock('pass-1234')`);return run(`DB.employees.length`)===1&&run(`DB.employees[0].nameAr`)==='سري'});
test('06 Legacy v1 migration only with a key; plaintext keys removed after verified encrypted write; encrypted recovery copy kept',async()=>{ls.clear();run(`ENC.key=null;ENC.salt=null;DB.employees=[];DB.runs=[];DB.invoices=[];DB.invDraft=null;DB.clients=[]`);
 const legacy=JSON.stringify({co:'شركة',mo:'2026-11',dm:30,rows:[{name:'م1',job:'',basic:'300',allow:'10',iban:'KW81CBKU0000000000001234560101'}]});
 ls.setItem('rawatib_v2',legacy);ls.setItem('rawatib_inv_v2',JSON.stringify({client:'عميل-خاص'}));ls.setItem('rawatib_clients',JSON.stringify([{n:'عميل-خاص',p:'1'}]));
 run(`dbLoad()`);if(run(`DB.employees.length`)!==0)return false; /* no key: no migration */
 await run(`secEnable('mig-pass-1')`);await run(`saveQ`);
 const keys=Object.keys(store);const all=keys.map(k=>store[k]).join('|');
 if(keys.includes('rawatib_v2')||keys.includes('rawatib_inv_v2')||keys.includes('rawatib_clients'))return false;
 if(all.includes('KW81CBKU')||all.includes('عميل-خاص')||all.includes('"basic"'))return false;
 const keep=JSON.parse(store['rawatib_legacy_enc']);const key=await run(`encKey`)('mig-pass-1',run(`unb64`)(keep.salt));const rec=await run(`encDecryptBlob`)(keep,key);
 return run(`DB.employees.length`)===1&&run(`DB.runs.length`)===1&&rec.legacy_rawatib_v2===legacy&&run(`DB.clients[0].n`)==='عميل-خاص'});
test('13 Skip branch persists nothing: employees, payroll, invoices, clients stay out of localStorage',async()=>{ls.clear();run(`ENC.key=null;ENC.salt=null;DB.employees=[];DB.runs=[];DB.invoices=[];DB.invDraft=null;DB.clients=[]`);
 run(`DB.employees.push(Object.assign(newEmp(),{nameAr:'سري-جدا',civilId:'123456789012',iban:'KW81CBKU0000000000001234560101',basic:'777'}));DB.runs.push({id:'r',month:'2026-12',dm:30,rows:[{name:'سري-جدا',basic:'777'}]});I.client='عميل-خاص2';C=[{n:'عميل-خاص2',p:'5'}]`);
 run(`dbSave()`);await run(`saveQ`);run(`isave();csave()`);await run(`saveQ`);
 return Object.keys(store).filter(k=>!k.startsWith('rawatib_theme')).length===0});
test('14 With a key, invoice draft and clients are inside the ciphertext only',async()=>{ls.clear();run(`DB.employees=[];DB.runs=[];I.client='عميل-خاص3';C=[{n:'عميل-خاص3',p:'5'}]`);await run(`secEnable('p14-pass')`);run(`isave();csave()`);await run(`saveQ`);
 const all=Object.keys(store).map(k=>store[k]).join('|');return !all.includes('عميل-خاص3')&&JSON.parse(store['rawatib_db_v1']).enc===1&&!('rawatib_inv_v2' in store)&&!('rawatib_clients' in store)});
test('15 A failed verification keeps old plaintext untouched and drops the key',async()=>{ls.clear();run(`ENC.key=null;ENC.salt=null;DB.employees=[];DB.runs=[]`);ls.setItem('rawatib_v2',JSON.stringify({rows:[{name:'x',basic:'1'}],mo:'2026-01'}));
 const orig=ctx.crypto.subtle.decrypt;let failed=false;ctx.crypto.subtle.decrypt=async()=>{throw new Error('boom')};try{await run(`secEnable('p15')`)}catch(e){failed=true}ctx.crypto.subtle.decrypt=orig;
 return failed&&run(`ENC.key`)===null&&'rawatib_v2' in store});
test('07 Encrypted backup contains invoices and restores',async()=>{ls.clear();run(`ENC.key=null;DB.employees=[];DB.runs=[];DB.invoices=[{id:'i1',type:'فاتورة',no:'1',kind:'inv',client:'عميل سري',date:'2026-12-01',status:'issued',items:[],totals:{total:5,tax:0}}]`);await run(`secEnable('bk-pass')`);await run(`saveQ`);
 const b=await run(`encStoreObj({v:1,DB,inv:invGet(),clients:clientsGet()})`);if(JSON.stringify(b).includes('عميل سري'))return false;
 const key=await run(`encKey`)('bk-pass',run(`unb64`)(b.salt));const back=await run(`encDecryptBlob`)(b,key);return back.DB.invoices[0].client==='عميل سري'});
test('08 Bank validation: bad IBAN, civil ID, duplicates, net<=0',()=>{const i=mkIban('KWIB',5);ctx.R=[{name:'A',civil:'100000000001',iban:i,net:10},{name:'B',civil:'100000000001',iban:i,net:0},{name:'C',civil:'12',iban:'KW00',net:5}];
 const e=run(`bkValidate(R,bankById('kib'))`);return e.length>=5&&e.some(x=>x.includes('مكرر'))});
test('09 NBK rules from the bank notice (56 chars, no special chars)',()=>{ctx.R=[{name:'x'.repeat(57),civil:'100000000001',iban:mkIban('KWIB',6),net:5},{name:'Ali@#',civil:'100000000002',iban:mkIban('KWIB',7),net:5}];return run(`bkValidate(R,bankById('nbk'))`).length===2});
test('10 Only KIB has an official file; the other 9 are generic only',()=>{const m=run(`BANKS.map(b=>b.id+':'+b.mode)`);return m.length===10&&m.filter(x=>x.endsWith('official')).join()==='kib:official'&&run(`BANKS.every(b=>b.mode==='official'?b.src.length>0:true)`)});
test('11 KIB export keeps the official template layout',()=>{ls.clear();run(`DB.employees=[];DB.runs=[{id:'r',month:'2026-12',dm:30,rows:[{name:'Test',civilId:'100000000001',iban:'${mkIban('KWIB',8)}',basic:'500',housing:'',transport:'',otherAllow:'',ot:'',bonus:'',absDays:'',late:'',otherDed:'',pct:'0'}]}];BK.month='2026-12';BK.bank='kib'`);
 let out;ctx.XLSX.writeFile=(wb,n)=>{out={n,wb}};run(`bkExportKib()`);if(!out)return false;
 const rows=ctx.XLSX.utils.sheet_to_json(out.wb.Sheets['Salary Details'],{header:1});return JSON.stringify(rows[0])==='["IBAN","Name","Civil ID","Salary Amt","Salary Frequency"]'&&rows[1][3]===500&&rows[1][4]==='MONTHLY'&&out.wb.SheetNames.join()==='Instructions,Salary Details,Frequency selection'});
test('12 Invoice register: notes need a real reference; sales report excludes quotes/cancelled/drafts and nets credit notes',()=>{
 const mk=(o)=>Object.assign({id:Math.random()+'',kind:'inv',type:'فاتورة',no:'1',date:'2026-12-01',client:'ع',items:[{d:'x',q:'1',p:'100'}],disc:'',tax:'',status:'issued',paidAmt:0,totals:{sub:100,disc:0,tax:0,total:100}},o);
 ctx.D=[mk({no:'1',status:'paid',paidAmt:100}),mk({no:'2',kind:'debit',type:'إشعار إضافة',totals:{sub:20,disc:0,tax:0,total:20}}),mk({no:'3',kind:'credit',type:'إشعار خصم',totals:{sub:30,disc:0,tax:0,total:30}}),mk({no:'4',kind:'quote',type:'عرض سعر'}),mk({no:'5',status:'cancelled'}),mk({no:'6',status:'draft'})];
 const R=run(`salesReport(D,'','')`);const noRef=run(`regValidate({id:'z',type:'إشعار خصم',no:'9',ref:''},D)`);const badRef=run(`regValidate({id:'z',type:'إشعار خصم',no:'9',ref:'77'},D)`);const okRef=run(`regValidate({id:'z',type:'إشعار خصم',no:'9',ref:'1'},D)`);
 return R.net===90&&R.count===3&&R.due===0+0&&noRef.length===1&&badRef.length===1&&okRef.length===0});
(async()=>{let pass=0;const lines=[];for(const [n,fn] of T){let r,err='';try{r=await fn()}catch(e){r=false;err=' ('+e.message+')'}if(r)pass++;lines.push((r?'PASS ':'FAIL ')+n+err)}
 console.log(lines.join('\n'));console.log(`\n${pass}/${T.length} passed`);process.exit(pass===T.length?0:1)})();
