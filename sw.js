const V='orbitais-v2';
const FICHEIROS=['./','./index.html','./main.js','./manifest.webmanifest','./icon-192.png','./icon-512.png',
 './lib/three.module.js','./lib/addons/controls/OrbitControls.js','./lib/addons/webxr/VRButton.js',
 './lib/addons/webxr/XRHandPrimitiveModel.js','./lib/addons/objects/MarchingCubes.js'];
self.addEventListener('install',e=>{e.waitUntil(caches.open(V).then(c=>c.addAll(FICHEIROS)).then(()=>self.skipWaiting()));});
self.addEventListener('activate',e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==V).map(k=>caches.delete(k)))).then(()=>self.clients.claim()));});
// rede primeiro (3 s), cache como alternativa: online apanha sempre a versão nova, offline usa a guardada
self.addEventListener('fetch',e=>{
  if(e.request.method!=='GET') return;
  e.respondWith((async()=>{
    const c=await caches.open(V);
    try{
      const r=await Promise.race([fetch(e.request),new Promise((_,rej)=>setTimeout(()=>rej(new Error('t')),3000))]);
      if(r&&r.ok&&new URL(e.request.url).origin===location.origin) c.put(e.request,r.clone());
      return r;
    }catch(_){
      const m=await c.match(e.request,{ignoreSearch:true}) || (e.request.mode==='navigate' ? await c.match('./index.html') : null);
      return m || Response.error();
    }
  })());
});
