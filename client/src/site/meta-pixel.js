const trackedPurchases = new Set()

export function trackMeta(event, ...args) {
  window.fbq?.('track', event, ...args)
}

export function rememberMetaPurchase(paymentId, intent) {
  if (!intent) return
  try {
    sessionStorage.setItem('checkout:receipt:' + paymentId, intent)
  } catch { /* Checkout can finish without browser storage. */ }
}

export function trackMetaPurchase(paymentId, { amount, currency }) {
  if (!window.fbq || trackedPurchases.has(paymentId) || !Number.isSafeInteger(amount) || amount <= 0 || currency !== 'INR') return
  const trackedKey = 'meta:purchase:' + paymentId
  try {
    if (sessionStorage.getItem(trackedKey)) return
  } catch { /* Deduplicate in memory when storage is unavailable. */ }

  trackMeta('Purchase', { value: amount / 100, currency }, { eventID: paymentId })
  trackedPurchases.add(paymentId)
  try { sessionStorage.setItem(trackedKey, '1') } catch { /* Already queued. */ }
}
