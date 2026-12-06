'use strict';
/* Passphrase encryption for the local store: PBKDF2 (SHA-256, 250k) -> AES-GCM 256.
   Data never leaves the browser; the key lives in memory only. */
const ENC={key:null,salt:null};
function b64(u8){let s='';const a=new Uint8Array(u8);for(let i=0;i<a.length;i+=8192)s+=String.fromCharCode.apply(null,a.subarray(i,i+8192));return btoa(s)}
function unb64(s){const b=atob(s);const u=new Uint8Array(b.length);for(let i=0;i<b.length;i++)u[i]=b.charCodeAt(i);return u}
async function encKey(pass,salt){const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(pass),'PBKDF2',false,['deriveKey']);
 return crypto.subtle.deriveKey({name:'PBKDF2',salt,iterations:250000,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['encrypt','decrypt'])}
async function encSetPass(pass){ENC.salt=crypto.getRandomValues(new Uint8Array(16));ENC.key=await encKey(pass,ENC.salt)}
async function encStoreObj(obj){const iv=crypto.getRandomValues(new Uint8Array(12));
 const ct=await crypto.subtle.encrypt({name:'AES-GCM',iv},ENC.key,new TextEncoder().encode(JSON.stringify(obj)));
 return{enc:1,salt:b64(ENC.salt),iv:b64(iv),data:b64(ct)}}
async function encDecryptBlob(blob,key){const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:unb64(blob.iv)},key,unb64(blob.data));
 return JSON.parse(new TextDecoder().decode(pt))}
function encReadRaw(){try{return JSON.parse(localStorage.getItem(DB_KEY))}catch(e){return null}}
function encIsLocked(){const b=encReadRaw();return !!(b&&b.enc)}
/* Unlock: derive key from stored salt, decrypt, populate DB, keep key in memory */
async function encUnlock(pass){const blob=encReadRaw();if(!blob||!blob.enc)throw new Error('not encrypted');
 const key=await encKey(pass,unb64(blob.salt));
 const d=await encDecryptBlob(blob,key);
 ENC.key=key;ENC.salt=unb64(blob.salt);
 Object.assign(DB.settings,d.settings||{});DB.employees=d.employees||[];DB.runs=d.runs||[];DB.invoices=d.invoices||[];DB.audit=d.audit||[];Object.assign(DB.counters,d.counters||{});
 migrateLegacy()}
/* Verify a passphrase against the stored blob without changing state */
async function encVerify(pass){const blob=encReadRaw();if(!blob||!blob.enc)return false;
 try{const key=await encKey(pass,unb64(blob.salt));await encDecryptBlob(blob,key);return true}catch(e){return false}}
async function secEnable(pass){await encSetPass(pass);dbSave();audit('تفعيل التشفير','')}
async function secChange(oldP,newP){if(!(await encVerify(oldP)))return false;await encSetPass(newP);dbSave();audit('تغيير كلمة سر التشفير','');return true}
async function secDisable(pass){if(!(await encVerify(pass)))return false;ENC.key=null;ENC.salt=null;dbSave();audit('إيقاف التشفير','');return true}
