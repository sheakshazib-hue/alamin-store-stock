/* আলামিন স্টোর 2 — স্টক খাতা, অফলাইন ক্যাশ (Service Worker)
   একবার পেজটা খুললে ফোনেই জমা থাকে; পরের বার ইন্টারনেট না থাকলেও খুলবে।
   নতুন ভার্সন ডেপ্লয় করলে CACHE-এর নম্বরটা বাড়াতে হবে (v1 → v2 ...),
   নইলে পুরনো ক্যাশ করা পেজটাই দেখাতে থাকবে। */
const CACHE = 'alamin-stock-v1';
const ASSETS = ['./', './index.html'];

self.addEventListener('install', function (e) {
  e.waitUntil(
    caches.open(CACHE).then(function (c) { return c.addAll(ASSETS); })
      .then(function () { return self.skipWaiting(); })
  );
});

self.addEventListener('activate', function (e) {
  e.waitUntil(
    caches.keys().then(function (keys) {
      return Promise.all(keys.filter(function (k) { return k !== CACHE; })
        .map(function (k) { return caches.delete(k); }));
    }).then(function () { return self.clients.claim(); })
  );
});

self.addEventListener('fetch', function (e) {
  if (e.request.method !== 'GET') return;
  var url = new URL(e.request.url);
  if (url.origin !== self.location.origin) return; /* wa.me/m.me লিঙ্কে হাত দেবে না */
  e.respondWith(
    caches.match(e.request, { ignoreSearch: true }).then(function (cached) {
      var net = fetch(e.request).then(function (res) {
        if (res && res.ok) {
          var copy = res.clone();
          caches.open(CACHE).then(function (c) { c.put(e.request, copy); });
        }
        return res;
      }).catch(function () { return cached; });
      return cached || net; /* ক্যাশ থাকলে সঙ্গে সঙ্গে দেখাও, পেছনে নতুনটা নামাও */
    })
  );
});
