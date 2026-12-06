const V='rawatib-v11';
const CORE=['./','./index.html','./manifest.webmanifest','./preview/css/styles.css','./preview/js/util.js','./preview/js/i18n.js','./preview/js/crypto.js','./preview/js/store.js','./preview/js/employees.js','./preview/js/payroll.js','./preview/js/reports.js','./preview/js/invoices.js','./preview/js/invreg.js','./preview/js/kibtpl.js','./preview/js/banks.js','./preview/js/dashboard.js','./preview/js/app.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined))))});
