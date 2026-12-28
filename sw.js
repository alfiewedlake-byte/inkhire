// InkHire's notifications, and opening with no signal.
// It keeps InkHire's own files, never anything anybody's written. The newest is always asked for first, so nobody's left looking at an old one: what's kept is only used when there's no answer, or it's taking too long.
const FILES = ["./","./app.js","./app.css","./manifest.json","./js/chunk-DLMRCDQQ.js","./js/inside-35BBKNQ5.js","./fonts/dm-sans.woff2","./fonts/gloock.woff2","./icons/icon-192.png"], NAME = "inkhire-02af8630eab0"; // Filled in when the site's packed (`pack.mjs`)
const PATIENCE = 3500, at = (f) => new URL(f, self.registration.scope).href;
/** Gets every file, then lets go of the last lot. Only once the page asks, so switching notifications on never has to wait for it. */
let filling; const fill = () => (filling ??= (async () => {
  if (!FILES.length) return; const box = await caches.open(NAME); if (await box.match(at("./all-here"))) return;
  for (const f of FILES) { if (await box.match(at(f))) continue; const r = await fetch(at(f), { cache: "no-cache" }); if (!r.ok || r.redirected) throw new Error(`${f} ${r.status}`); await box.put(at(f), r); }
  await box.put(at("./all-here"), new Response("yes")); for (const k of await caches.keys()) if (k.startsWith("inkhire-") && k !== NAME) await caches.delete(k);
})().catch(() => { filling = undefined; }));
self.addEventListener("message", (e) => { if (e.data?.inkhire === "keep") e.waitUntil(fill()); });
/** One that's all there. Half of one is no use to anybody. */
async function kept(f) { for (const k of (await caches.keys()).filter((k) => k.startsWith("inkhire-")).sort((a) => (a === NAME ? -1 : 1))) { const box = await caches.open(k); if (await box.match(at("./all-here"))) { const r = await box.match(at(f)); if (r) return r; } } }
async function newest(req, f) {
  const net = fetch(req).then((r) => { if (!r.ok && r.type !== "opaqueredirect") throw new Error(String(r.status)); return r; }); net.catch(() => {}); let t;
  try { return await Promise.race([net, new Promise((_, no) => { t = setTimeout(() => no(new Error("slow")), PATIENCE); })]); } catch { return (await kept(f)) ?? (await net.catch(() => fetch(req))); } finally { clearTimeout(t); }
}
self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url), base = new URL(self.registration.scope); if (e.request.method !== "GET" || u.origin !== base.origin || !u.pathname.startsWith(base.pathname)) return; const f = `./${u.pathname.slice(base.pathname.length)}`;
  if (e.request.mode === "navigate" ? f === "./" : ["./app.js", "./app.css", "./manifest.json"].includes(f)) e.respondWith(newest(e.request, f)); /* These never change once they've got a name */ else if (/^\.\/(js|fonts|icons)\//.test(f)) e.respondWith(kept(f).then((r) => r ?? fetch(e.request)));
});
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));
self.addEventListener("push", (e) => {
  let d = {}; try { d = e.data ? e.data.json() : {}; } catch { /* Something still has to be shown. */ }
  e.waitUntil(self.registration.showNotification(d.title || "InkHire", { body: d.body || "Something's happened. Have a look.", icon: "./icons/icon-192.png", badge: "./icons/badge-96.png", data: { to: d.to || "#today" }, ...(d.tag ? { tag: d.tag, renotify: true } : {}) }));
});
/** Opens what it's about, in InkHire if it's open already. */
self.addEventListener("notificationclick", (e) => {
  e.notification.close(); const said = String(e.notification.data?.to ?? ""), to = /^#[a-z][\w-]{1,80}$/i.test(said) ? said : "#today";
  e.waitUntil((async () => {
    const all = await self.clients.matchAll({ type: "window", includeUncontrolled: true }), open = all.find((c) => c.focused) ?? all[0];
    if (open) { open.postMessage({ inkhire: "open", to }); try { return void (await open.focus()); } catch { /* It wouldn't come to the front, so open another. */ } } await self.clients.openWindow(`./${to}`);
  })());
});
