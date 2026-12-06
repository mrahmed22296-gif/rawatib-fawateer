const V='rawatib-v11';
const CORE=['./','./index.html','./manifest.webmanifest','./css/styles.css','./js/util.js','./js/i18n.js','./js/crypto.js','./js/store.js','./js/employees.js','./js/payroll.js','./js/reports.js','./js/invoices.js','./js/invreg.js','./js/kibtpl.js','./js/banks.js','./js/dashboard.js','./js/app.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(CORE)).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const r=e.request;if(r.method!=='GET')return;
 e.respondWith(fetch(r).then(res=>{if(res&&(res.ok||res.type==='opaque')){const cp=res.clone();caches.open(V).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||(r.mode==='navigate'?caches.match('./index.html'):undefined))))});
