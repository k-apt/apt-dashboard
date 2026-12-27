/* REGIONAL 42 — 오프라인 셸 서비스워커 (하위 경로 /apt-dashboard/regional/ 에서 동작)
   - 화면(HTML)은 네트워크 우선, 실패 시 캐시
   - 데이터(js)·위젯 파일은 네트워크 우선(실패 시 캐시)
   - 그 밖의 같은 출처 정적 파일(아이콘·매니페스트·스타일)은 캐시 우선 */
var CACHE = "regional42-v2";
var SCOPE = self.registration.scope;            /* https://k-apt.github.io/apt-dashboard/regional/ */
var SCOPE_PATH = new URL(SCOPE).pathname;
function u(p) { return new URL(p, SCOPE).href; }
var SHELL = [u("./"), u("index.html"), u("style.css"), u("manifest.webmanifest"), u("icon-192.png"), u("icon-512.png"), u("apple-touch-icon.png")];
var FRESH = ["widget.json", "scriptable_widget.js", "app.js", "data/core.js", "data/listings.js", "data/txonly.js"];

self.addEventListener("install", function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(SHELL); }).then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener("activate", function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE && k.indexOf("regional42-") === 0; }).map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

function netFirst(req) {
  return fetch(req).then(function (res) {
    if (res && res.ok) {
      var copy = res.clone();
      caches.open(CACHE).then(function (c) { c.put(req, copy); });
    }
    return res;
  }).catch(function () {
    return caches.match(req).then(function (r) { return r || caches.match(u("index.html")); });
  });
}

self.addEventListener("fetch", function (e) {
  var req = e.request;
  if (req.method !== "GET") return;
  var url = new URL(req.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.indexOf(SCOPE_PATH) !== 0) return;
  var rel = url.pathname.slice(SCOPE_PATH.length);

  if (req.mode === "navigate") {
    e.respondWith(netFirst(req));
    return;
  }

  if (FRESH.indexOf(rel) !== -1) {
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
