const version = "untouchble-public-1";
const shell = [
  "/",
  "/app.webmanifest",
  "/icon-192.png",
  "/icon-512.png",
  "/admin.js",
  "/plus.js",
  "/center.js",
  "/app.js",
  "/features.js",
  "/liquid.js",
  "/art.js",
  "/language.js",
  "/style.css",
  "/liquid.css",
  "/icons.svg",
  "/night.svg",
  "/manrope-latin-wght-normal.woff2",
  "/manrope-latin-ext-wght-normal.woff2",
  "/Banner.gif",
  "/Profil.gif",
  "/ut_kralice.png",
  "/ut_selam.png",
  "/ut_oyun.png",
  "/ut_kalp.png",
  "/ut_cool.png",
];
self.addEventListener("install", (e) =>
  e.waitUntil(
    caches
      .open(version)
      .then((c) => c.addAll(shell))
      .then(() => self.skipWaiting()),
  ),
);
self.addEventListener("activate", (e) =>
  e.waitUntil(
    caches
      .keys()
      .then((ks) =>
        Promise.all(
          ks
            .filter((k) => k.startsWith("untouchble-ui-") && k !== version)
            .map((k) => caches.delete(k)),
        ),
      )
      .then(() => self.clients.claim()),
  ),
);
self.addEventListener("fetch", (e) => {
  const url = new URL(e.request.url);
  if (
    e.request.method !== "GET" ||
    url.origin !== location.origin ||
    !shell.includes(url.pathname)
  )
    return;
  e.respondWith(
    fetch(e.request)
      .then((res) => {
        if (res.ok && !url.search && !res.redirected) {
          const copy = res.clone();
          caches.open(version).then((c) => c.put(url.pathname, copy));
        }
        return res;
      })
      .catch(() => caches.match(url.pathname)),
  );
});
