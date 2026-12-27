/* 정비사업 통합 대시보드 — 오프라인 셸 서비스워커
   - 화면(HTML)은 네트워크 우선, 실패 시 캐시
   - 위젯 파일·데이터는 네트워크 우선(실패 시 캐시)
   - 그 밖의 같은 출처 정적 파일(아이콘·매니페스트·에셋)은 캐시 우선 */
var CACHE = "jeongbi-v1";
var BASE = "/apt-dashboard/jeongbi/";
var SHELL = ["/apt-dashboard/jeongbi/", "/apt-dashboard/jeongbi/index.html", "/apt-dashboard/jeongbi/manifest.webmanifest", "/apt-dashboard/jeongbi/icon-192.png", "/apt-dashboard/jeongbi/icon-512.png", "/apt-dashboard/jeongbi/apple-touch-icon.png"];
var FRESH = ["/apt-dashboard/jeongbi/widget.json", "/apt-dashboard/jeongbi/scriptable_widget.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function netFirst(req, cacheKey) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(cacheKey || req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(cacheKey || req).then(function (r) { return r || caches.match(req); });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;

  if (req.mode === "navigate") {
    e.respondWith(netFirst(req, BASE + "index.html"));
    return;
  }
  var rel = url.pathname.indexOf(BASE) === 0 ? url.pathname.slice(BASE.length) : url.pathname;

  if (rel === "app.js" || rel === "data.js" || rel === "sw.js") {
    e.respondWith(netFirst(req));
    return;
  }
  if (rel.indexOf("files/") === 0) {
    e.respondWith(fetch(req).catch(function () { return caches.match(req); }));
    return;
  }

  if (FRESH.indexOf(url.pathname) !== -1) {
    e.respondWith(netFirst(req));
    return;
  }

  e.respondWith(
    caches.match(req).then(function (hit) {
      if (hit) return hit;
      return fetch(req).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(req, copy); });
        }
        return res;
      });
    })
  );
});
