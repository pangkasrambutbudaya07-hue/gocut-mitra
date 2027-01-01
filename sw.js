const CACHE_NAME = "gocut-mitra-v1";

// Saat Service Worker dipasang
self.addEventListener("install", event => {
  self.skipWaiting();
});

// Saat Service Worker aktif
self.addEventListener("activate", event => {
  event.waitUntil(self.clients.claim());
});

// Menampilkan notifikasi pesanan
self.addEventListener("push", event => {
  let data = {
    title: "GoCut Mitra",
    body: "Ada pesanan baru masuk!",
    url: "./"
  };

  if (event.data) {
    try {
      data = { ...data, ...event.data.json() };
    } catch (e) {
      data.body = event.data.text();
    }
  }

  event.waitUntil(
    self.registration.showNotification(data.title, {
      body: data.body,
      icon: "./icon-192.png",
      badge: "./icon-192.png",
      tag: data.tag || "gocut-pesanan",
      renotify: true,
      requireInteraction: true,
      data: {
        url: data.url || "./"
      }
    })
  );
});

// Saat notifikasi ditekan
self.addEventListener("notificationclick", event => {
  event.notification.close();

  const url = new URL(
    event.notification.data.url || "./",
    self.location.origin
  ).href;

  event.waitUntil(
    self.clients.matchAll({
      type: "window",
      includeUncontrolled: true
    }).then(clients => {
      for (const client of clients) {
        if (client.url.startsWith(self.location.origin)) {
          return client.focus();
        }
      }

      return self.clients.openWindow(url);
    })
  );
});

// Menghapus notifikasi pesanan
self.addEventListener("message", event => {
  if (event.data && event.data.action === "STOP_NOTIFIKASI") {
    event.waitUntil(
      self.registration.getNotifications({
        tag: "gocut-pesanan"
      }).then(notifications => {
        notifications.forEach(notification => notification.close());
      })
    );
  }
});
