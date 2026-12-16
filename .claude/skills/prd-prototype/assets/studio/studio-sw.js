// Prototype studio: a service worker only so browsers offer "Install as app".
// It caches nothing: the studio always shows the files as they are on disk.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (event) => event.waitUntil(self.clients.claim()));
