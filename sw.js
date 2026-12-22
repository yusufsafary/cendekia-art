const CACHE='cendekia-v38';
const CORE=['/','/index.html','/user','/user.html','/ebook','/ebook.html','/bayar','/bayar.html','/login','/login.html','/daftar','/daftar.html','/reset','/reset.html','/bantuan','/bantuan.html','/about','/about.html','/link-resmi','/link-resmi.html','/terms','/terms.html','/privacy','/privacy.html','/disclaimer','/disclaimer.html','/tryout-skd-cpns','/tryout-skd-cpns.html','/bank-soal-skd','/bank-soal-skd.html','/soal-twk-cpns','/soal-twk-cpns.html','/soal-tiu-cpns','/soal-tiu-cpns.html','/soal-tkp-cpns','/soal-tkp-cpns.html','/passing-grade-skd','/passing-grade-skd.html','/materi-skd-cpns','/materi-skd-cpns.html','/manifest.webmanifest','/assets/app.js?v=25','/assets/ebook-cover.webp?v=3','/assets/qris-arthouse.jpg','/assets/logo.svg?v=2','/assets/icon-192.png?v=2','/assets/icon-512.png?v=2','/data/twk.js?v=3','/data/tkp.js?v=3','/data/tiu.js?v=3'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(CACHE).then(c=>Promise.allSettled(CORE.map(u=>c.add(u)))).then(()=>self.skipWaiting()))});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener('fetch',e=>{
 const url=new URL(e.request.url);
 if(e.request.method!=='GET'||url.origin!==location.origin)return;
 if(e.request.mode==='navigate'){
  e.respondWith(fetch(e.request).then(r=>{const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy));return r}).catch(()=>caches.match(e.request).then(r=>r||caches.match('/'))));
  return;
 }
 e.respondWith(caches.match(e.request).then(hit=>hit||fetch(e.request).then(r=>{
  if(r.ok){const copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy))}
  return r;
 })));
});
