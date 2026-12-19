/* 진주면사무소국시집 AI 매니저 — 오프라인 캐시 (앱 껍데기 + 사진) */
const CACHE = "jinju-ai-web-v1-u1220a";
const ASSETS = [
  "./",
  "./index.html",
  "./funnel-beacon.js",
  "./captain-sdk.js",
  "./manifest.webmanifest",
  "./assets/logo.png",
  "./assets/jinju-janchiguksu.jpg",
  "./assets/jinju-mandu.jpg",
  "./assets/jinju-hansang.jpg",
  "./assets/jinju-storefront.jpg"
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(CACHE).then((c) => c.addAll(ASSETS)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) => Promise.all(keys.filter((k) => k.indexOf("jinju-ai-") === 0 && k !== CACHE).map((k) => caches.delete(k))))
      .then(() => self.clients.claim())
  );
});

/* 화면(index.html)은 항상 새 것을 먼저 받는다 — 앱을 고쳐 올리면 다음에 열 때 바로 반영된다.
   사진·로고 같은 고정 파일은 캐시에서 먼저 준다(빠름). 오프라인이면 캐시로 연다. */
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (e.request.method !== "GET" || url.origin !== location.origin) return;
  const isPage = e.request.mode === "navigate" || /\.html?$/.test(url.pathname) || url.pathname.endsWith("/");
  if (isPage) {
    e.respondWith(
      fetch(e.request).then((res) => {
        const copy = res.clone();
        caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
        return res;
      }).catch(() => caches.match(e.request).then((hit) => hit || caches.match("./index.html")))
    );
    return;
  }
  e.respondWith(
    caches.match(e.request).then((hit) => hit || fetch(e.request).then((res) => {
      const copy = res.clone();
      caches.open(CACHE).then((c) => c.put(e.request, copy)).catch(() => {});
      return res;
    }).catch(() => caches.match("./index.html")))
  );
});

/* 🔄 새 버전 즉시 반영 (2026-12-15a) — 페이지의 「업데이트 받기」가 SKIP_WAITING 을 보내면
   대기 상태를 건너뛰고 바로 활성화한다. (아이콘은 그대로, 화면만 새 버전으로) */
self.addEventListener("message", function (e) {
  if (e.data && e.data.type === "SKIP_WAITING") self.skipWaiting();
});
