const pendingPurchaseKey = 'meta:pending-purchase'

export function trackMeta(event, ...args) {
  window.fbq?.('track', event, ...args)
}

export function rememberMetaPurchase(paymentId) {
  try {
    sessionStorage.setItem(pendingPurchaseKey, paymentId)
  } catch { /* Checkout can finish without browser storage. */ }
}

export function trackMetaPurchase() {
  const paymentId = new URLSearchParams(window.location.search).get('payment_id')
  if (!paymentId || !window.fbq) return

  try {
    if (sessionStorage.getItem(pendingPurchaseKey) !== paymentId) return
    sessionStorage.removeItem(pendingPurchaseKey)
    const trackedKey = 'meta:purchase:' + paymentId
    if (sessionStorage.getItem(trackedKey)) return
    sessionStorage.setItem(trackedKey, '1')
  } catch { return }

  trackMeta('Purchase', { value: 0, currency: 'INR' })
}
