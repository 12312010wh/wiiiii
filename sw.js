const APP = "app-v1";
const FILES = ["./", "index.html", "manifest.json", "icon-192.png", "icon-512.png",
  "https://cdn.jsdelivr.net/npm/@supabase/supabase-js@2.45.4/dist/umd/supabase.js",
  "Mahmoud El Esseily - Kol Sana _ Wadi Degla.mp3", "Disclosure_ Kehlani.mp3",
  "Disclosure_ Kehlaniii.mp3", "Taylor Swift – 22.mp3"];
self.addEventListener("install", e => e.waitUntil(
  caches.open(APP).then(c => Promise.allSettled(FILES.map(f => c.add(f)))).then(() => skipWaiting())));
self.addEventListener("activate", e => e.waitUntil(clients.claim()));

async function slice(res, range) {
  if (!range || res.status !== 200) return res;
  const blob = await res.blob(), m = range.match(/bytes=(\d*)-(\d*)/);
  const start = m[1] ? +m[1] : blob.size - +m[2];
  const end = m[1] && m[2] ? Math.min(+m[2], blob.size - 1) : blob.size - 1;
  return new Response(blob.slice(start, end + 1), { status: 206, headers: {
    "Content-Type": res.headers.get("Content-Type") || "", "Content-Length": end - start + 1,
    "Content-Range": `bytes ${start}-${end}/${blob.size}`, "Accept-Ranges": "bytes" } });
}

self.addEventListener("fetch", e => {
  const r = e.request, u = new URL(r.url);
  if (r.method !== "GET") return;
  if (u.hostname.endsWith("supabase.co") && !u.pathname.startsWith("/storage/")) return;
  // الصفحة: من النت الأول عشان التعديلات تظهر
  if (r.mode === "navigate") return e.respondWith(
    fetch(r).then(res => { if (res.ok) { const copy = res.clone(); caches.open(APP).then(c => c.put("index.html", copy)); } return res; })
      .catch(() => caches.match("index.html")));
  e.respondWith(caches.match(r.url).then(async hit => {
    if (hit) return slice(hit, r.headers.get("range"));
    const res = await fetch(r);
    if (u.hostname.startsWith("fonts.")) { const copy = res.clone(); caches.open(APP).then(c => c.put(r, copy)); }
    return res;
  }));
});
