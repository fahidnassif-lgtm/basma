// كاش ذكي: مكتبات Firebase من الكاش فوراً، وصفحة التطبيق من الكاش مع تحديث بالخلفية
const C="bsma-v4";
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>c.addAll(["./","index.html","manifest.json","icon-192.png"])).catch(()=>{}));self.skipWaiting();});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x!==C).map(x=>caches.delete(x)))));self.clients.claim();});
self.addEventListener("fetch",e=>{
  const r=e.request; if(r.method!=="GET") return;
  const u=new URL(r.url);
  if(u.hostname==="www.gstatic.com"&&u.pathname.startsWith("/firebasejs/")){ // ملفات بنسخة ثابتة
    e.respondWith(caches.match(r).then(m=>m||fetch(r).then(res=>{const cp=res.clone();caches.open(C).then(c=>c.put(r,cp));return res;})));
    return;
  }
  if(u.origin!==location.origin) return;
  if(r.mode==="navigate"){ // صفحة التطبيق: أحدث نسخة من السيرفر، وإذا النت بطيء (3 ث) من الكاش
    e.respondWith(caches.open(C).then(c=>{
      const net=fetch(r,{cache:"no-cache"}).then(res=>{ if(res.ok) c.put("./",res.clone()); return res; });
      const slow=new Promise(ok=>setTimeout(ok,3000)).then(()=>c.match("./"));
      return Promise.race([net.catch(()=>c.match("./")),slow.then(m=>m||net)]);
    }));
    return;
  }
  e.respondWith(caches.open(C).then(c=>c.match(r,{ignoreSearch:true}).then(m=>{
    const net=fetch(r).then(res=>{ if(res.ok) c.put(r,res.clone()); return res; }).catch(()=>m);
    return m||net;
  })));
});
