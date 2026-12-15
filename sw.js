const CACHE_NAME = "ia-shell-v4";
const SHELL_ASSETS = [
  "./",
  "./index.html",
  "./manifest.json",
  "./icon.svg",
  "https://alcdn.msauth.net/browser/2.38.0/js/msal-browser.min.js"
];

self.addEventListener("install", e => {
  self.skipWaiting();
  e.waitUntil(caches.open(CACHE_NAME).then(c => Promise.allSettled(SHELL_ASSETS.map(u => c.add(u)))));
});

self.addEventListener("activate", e => {
  e.waitUntil(caches.keys().then(ks => Promise.all(ks.filter(k => k !== CACHE_NAME).map(k => caches.delete(k)))).then(() => self.clients.claim()));
});

self.addEventListener("fetch", e => {
  if (e.request.method !== "GET") return;
  const u = e.request.url;
  if (u.includes("graph.microsoft.com") || u.includes("login.microsoftonline.com") || u.includes("generativelanguage.googleapis.com")) return;
  e.respondWith(
    fetch(e.request).then(res => {
      if (res && res.status === 200) { const cp = res.clone(); caches.open(CACHE_NAME).then(c => c.put(e.request, cp)); }
      return res;
    }).catch(() => caches.match(e.request).then(r => r || caches.match("./index.html")))
  );
});
