'use strict';
// An old worker keeps serving its complete version while any of its windows are open.
const prefix='luchik-shell-'+self.registration.scope+'-';
const cacheName=prefix+'04d98f32cb3d5383';
const files={"app-192.png": "sha256-gFahgai0Y7FyZZgxqzn7QMuWUIRLbQYc7WSD7LNTETc=", "app-512.png": "sha256-+GBJO/ZxExXkbQ0D28dwkNijL9WBJgOzJKo5Ok7KYus=", "app.js": "sha256-zxiwFPvNXH2/RDg+mgK0n3QeAWwgxmZJ1KcZ1qEsb3I=", "apple-touch-icon.png": "sha256-/2d+CXBpYMANuF105n3FUMX1i049nx7pVU4EKSi/xQg=", "index.html": "sha256-0ZSD7P02foJ4+ftlF4k3npi2l2nE836XhB7rKBs5+18=", "manifest.webmanifest": "sha256-xUuELd7kyj7QvecIblGw1CW798S3sjFhB10kG1b/7MI=", "maskable.png": "sha256-9EdfGaWzYpAbeOD+EyL3xWgQxvzBys/RVa+GDsFkxbw=", "style.css": "sha256-9pELSuR97QIHsKRSJgeie+0ss4Iszpd8Mz7+AFsY/KY="};
const urlOf=file=>new URL(file,self.registration.scope).href;
const allowed=new Set(Object.keys(files).map(urlOf));
self.addEventListener('install',event=>event.waitUntil((async()=>{
 const entries=await Promise.all(Object.entries(files).map(async ([name,integrity])=>{
  const target=urlOf(name);
  const response=await fetch(target,{cache:'no-store',mode:'same-origin',redirect:'error',integrity});
  if(!response.ok||response.type!=='basic'||response.url!==target)throw Error('Asset not available: '+name);
  return [target,response];
 }));
 const cache=await caches.open(cacheName);
 await Promise.all(entries.map(([url,response])=>cache.put(url,response)));
})()));
self.addEventListener('activate',event=>event.waitUntil((async()=>{
 for(const key of await caches.keys())if(key.startsWith(prefix)&&key!==cacheName)await caches.delete(key);
 await self.clients.claim();
})()));
self.addEventListener('fetch',event=>{
 const r=event.request;
 if(r.method!=='GET')return;
 const url=new URL(r.url);
 if(url.origin!==self.location.origin)return;
 const root=urlOf('./');
 const target=url.href===root?urlOf('index.html'):url.href;
 if(!allowed.has(target))return;
 event.respondWith((async()=>{
  const cache=await caches.open(cacheName);
  return (await cache.match(target))||fetch(r);
 })());
});
