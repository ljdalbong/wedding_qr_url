/* /hawaii/ 전용 오프라인 캐시: 청첩장 루트에는 적용하지 않습니다. */
const PREFIX="hawaii-honeymoon-";const CACHE=PREFIX+"production34";
const SHELL=["./","./index.html","./styles.css?v=production34","./tour-guides.js?v=production34","./voice.js?v=production34","./voice-kokoro.js?v=production34","./oahu-p34.js?v=production34","./app.js?v=production34","./data.json"];
// 설치 단계에서는 앱 자체 파일만 저장하며 외부 사진은 캐시하지 않습니다.
self.addEventListener("install",e=>{e.waitUntil(caches.open(CACHE).then(c=>c.addAll(SHELL)).then(()=>self.skipWaiting()))});
// 갱신 시 과거 하와이 캐시만 삭제합니다. 다른 앱의 캐시는 유지합니다.
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(keys=>Promise.all(keys.filter(k=>k.startsWith(PREFIX)&&k!==CACHE).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
// 최신 자료를 우선 읽고 네트워크 오류 시 캐시를 사용합니다.
self.addEventListener("fetch",e=>{let u=new URL(e.request.url);if(u.pathname.endsWith("/password-admin.html"))return;if(e.request.method!=="GET"||u.origin!==self.location.origin||!u.pathname.includes("/hawaii/"))return;
 e.respondWith(fetch(e.request,{cache:"no-store"}).then(r=>{if(r.ok){let copy=r.clone();caches.open(CACHE).then(c=>c.put(e.request,copy)).catch(()=>{})}return r}).catch(()=>caches.match(e.request).then(r=>r||new Response("Offline: file not cached",{status:503,statusText:"Offline"}))))});
