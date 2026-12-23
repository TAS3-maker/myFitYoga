(() => {
  const pixelId = '1388958032664376'
  if (!window.fbq) {
    const fbq = function () {
      if (fbq.callMethod) fbq.callMethod.apply(fbq, arguments)
      else fbq.queue.push(arguments)
    }
    window.fbq = fbq
    window._fbq ??= fbq
    fbq.push = fbq
    fbq.loaded = true
    fbq.version = '2.0'
    fbq.queue = []

    const script = document.createElement('script')
    script.async = true
    script.src = 'https://connect.facebook.net/en_US/fbevents.js'
    document.head.appendChild(script)
  }

  window.fbq('set', 'autoConfig', false, pixelId)
  window.fbq('init', pixelId)
  window.fbq('track', 'PageView')
})()
