// 설치한 앱이 오프라인에서도 열리게 받은 파일을 저장해 둔다.
// 이름에 해시가 붙은 /assets/ 파일은 내용이 바뀌지 않으므로 저장한 것을 먼저 쓴다.
// 그 밖의 것(index.html, player.json, 씬, 모델, 스크립트)은 늘 서버에서 새로 받고, 받지 못할 때만 저장한 것을 쓴다.
const CACHE = "starbucks-v1";

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => {
  event.waitUntil(
    caches
      .keys()
      .then((keys) => Promise.all(keys.filter((key) => key !== CACHE).map((key) => caches.delete(key))))
      .then(() => self.clients.claim()),
  );
});

async function keep(request, response) {
  if (response.status === 200 && response.type === "basic") {
    const cache = await caches.open(CACHE);
    await cache.put(request, response.clone());
  }
  return response;
}

self.addEventListener("fetch", (event) => {
  const request = event.request;
  const url = new URL(request.url);
  if (request.method !== "GET" || url.origin !== self.location.origin || request.headers.has("range")) return;
  // 주소에 붙은 것(?v=…)은 빼고 찾는다. 페이지 이동은 모두 index.html이다.
  const key = request.mode === "navigate" ? "/index.html" : url.pathname;
  if (url.pathname.startsWith("/assets/")) {
    event.respondWith(caches.match(key).then((hit) => hit || fetch(request).then((response) => keep(key, response))));
    return;
  }
  event.respondWith(
    fetch(request)
      .then((response) => keep(key, response))
      .catch(async () => (await caches.match(key)) || Response.error()),
  );
});
