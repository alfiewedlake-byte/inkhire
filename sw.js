// InkHire's notifications, and nothing else. It never keeps a copy of the site, so nobody's ever left looking at an old one.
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
