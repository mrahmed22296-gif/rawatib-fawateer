'use strict';
/* Helpers: formatting, tafqeet, IBAN, download, images */
const $=id=>document.getElementById(id);
const esc=s=>String(s==null?'':s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const f=n=>(Math.round((+n||0)*1000)/1000).toFixed(3);
const r3=n=>Math.round((+n||0)*1000)/1000;
function uid(){return Date.now().toString(36)+Math.random().toString(36).slice(2,8)}
function tafqeet(v){v=Math.round((+v||0)*1000);let d=Math.floor(v/1000),fl=v%1000;
 const U=['','واحد','اثنان','ثلاثة','أربعة','خمسة','ستة','سبعة','ثمانية','تسعة','عشرة','أحد عشر','اثنا عشر','ثلاثة عشر','أربعة عشر','خمسة عشر','ستة عشر','سبعة عشر','ثمانية عشر','تسعة عشر'];
 const T=['','','عشرون','ثلاثون','أربعون','خمسون','ستون','سبعون','ثمانون','تسعون'];
 const H=['','مائة','مائتان','ثلاثمائة','أربعمائة','خمسمائة','ستمائة','سبعمائة','ثمانمائة','تسعمائة'];
 function t(n){const p=[];const h=Math.floor(n/100),r=n%100;if(h)p.push(H[h]);if(r){if(r<20)p.push(U[r]);else{const o=r%10,te=Math.floor(r/10);p.push(o?U[o]+' و'+T[te]:T[te])}}return p.join(' و')}
 function big(n){if(n===0)return'صفر';const out=[];const m=Math.floor(n/1e6),th=Math.floor((n%1e6)/1000),r=n%1000;
  if(m)out.push(m==1?'مليون':m==2?'مليونان':(m<=10?t(m)+' ملايين':t(m)+' مليون'));
  if(th)out.push(th==1?'ألف':th==2?'ألفان':(th<=10?t(th)+' آلاف':t(th)+' ألف'));
  if(r)out.push(t(r));return out.join(' و')}
 const unit=(n,one,two,pl,sg)=>n==1?one:n==2?two:(n>=3&&n<=10?big(n)+' '+pl:big(n)+' '+sg);
 const parts=[];if(d>0||fl===0)parts.push(unit(d,'دينار واحد','ديناران','دنانير','دينارًا'));if(fl>0)parts.push(unit(fl,'فلس واحد','فلسان','فلوس','فلسًا'));
 return 'فقط '+parts.join(' و')+' لا غير'}
const MN_AR=['يناير','فبراير','مارس','أبريل','مايو','يونيو','يوليو','أغسطس','سبتمبر','أكتوبر','نوفمبر','ديسمبر'];
const MN_EN=['January','February','March','April','May','June','July','August','September','October','November','December'];
function mname(mo){const [y,m]=String(mo||'').split('-');if(!m)return'';return (lang()==='en'?MN_EN[+m-1]:MN_AR[+m-1])+' '+y}
function ibanValid(iban){const s=String(iban||'').replace(/\s+/g,'').toUpperCase();
 if(!s)return false;
 if(!/^[A-Z]{2}\d{2}[A-Z0-9]{10,30}$/.test(s))return false;
 if(s.startsWith('KW')&&s.length!==30)return false;
 const r=s.slice(4)+s.slice(0,4);let rem=0;
 for(const ch of r){const code=/[A-Z]/.test(ch)?String(ch.charCodeAt(0)-55):ch;
  for(const dgt of code){rem=(rem*10+(+dgt))%97}}
 return rem===1}
function dl(name,content,type){const b=content instanceof Blob?content:new Blob([content],{type:type||'text/plain;charset=utf-8'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000)}
const q=v=>'"'+String(v==null?'':v).replace(/"/g,'""')+'"';
function csvDl(name,header,rows){dl(name,'﻿'+[header.map(q).join(',')].concat(rows.map(r=>r.map(q).join(','))).join('\n'),'text/csv;charset=utf-8')}
function readImg(file,cb){if(!file)return;const fr=new FileReader();fr.onload=()=>{const im=new Image();im.onload=()=>{const s=Math.min(1,300/im.width),c=document.createElement('canvas');c.width=Math.max(1,im.width*s);c.height=Math.max(1,im.height*s);c.getContext('2d').drawImage(im,0,0,c.width,c.height);cb(c.toDataURL('image/png'))};im.src=fr.result};fr.readAsDataURL(file)}
function toast(msg,ok){let el=$('toast');if(!el){el=document.createElement('div');el.id='toast';document.body.appendChild(el)}el.textContent=msg;el.className='show '+(ok===false?'err':'ok');setTimeout(()=>el.className='',2600)}
function today(){return new Date().toISOString().slice(0,10)}
function thisMonth(){const d=new Date();return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')}
