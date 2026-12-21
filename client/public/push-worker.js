/* global self, clients */
self.addEventListener('push', event => {
  if (!event.data) return
  const { title, body, url, id } = event.data.json()
  event.waitUntil(self.registration.showNotification(title, {
    body, icon: '/media/app-icon-192.png', tag: id, data: { url },
  }))
})

self.addEventListener('notificationclick', event => {
  event.notification.close()
  const url = new URL(event.notification.data?.url ?? '/', self.location.origin)
  if (url.origin !== self.location.origin) return
  event.waitUntil((async () => {
    const windows = await clients.matchAll({ type: 'window' })
    const existing = windows.find(window => window.url === url.href)
    if (existing) return existing.focus()
    return clients.openWindow(url.href)
  })())
})
