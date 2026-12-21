// Service worker for the owner panel: only lets the panel be installed as an app
// (Home Screen). It caches nothing, so the panel always shows live data.

self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
self.addEventListener("fetch", () => {});
