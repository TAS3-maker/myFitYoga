import { useEffect, useState } from 'react'

async function updateSubscription(method, subscription) {
  const response = await fetch('/api/push/subscriptions', {
    method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(subscription),
  })
  if (!response.ok) {
    const result = await response.json().catch(() => ({}))
    throw new Error(result.error || 'MyFitYoga could not save your notification preference. Please try again.')
  }
}

function applicationServerKey(value) {
  const base64 = value.replace(/-/g, '+').replace(/_/g, '/')
  const key = Uint8Array.from(atob(base64), character => character.charCodeAt(0))
  if (key.length !== 65 || key[0] !== 4) throw new Error('MyFitYoga’s notification key is invalid.')
  return key
}

function usesCurrentKey(subscription, key) {
  const previousKey = subscription?.options.applicationServerKey
  if (!previousKey) return true
  const bytes = new Uint8Array(previousKey)
  return bytes.length === key.length && bytes.every((byte, index) => byte === key[index])
}

export default function PushOptIn() {
  const [publicKey, setPublicKey] = useState(null)
  const [enabled, setEnabled] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    if (!window.isSecureContext || !('Notification' in window) || !('PushManager' in window) ||
        !('serviceWorker' in navigator)) return
    let active = true
    async function load() {
      const response = await fetch('/api/push/config')
      if (!response.ok) return
      const { publicKey } = await response.json()
      if (!publicKey) return
      const registration = await navigator.serviceWorker.getRegistration('/')
      const subscription = await registration?.pushManager.getSubscription()
      if (!active) return
      setEnabled(Boolean(subscription) && usesCurrentKey(subscription, applicationServerKey(publicKey)))
      setPublicKey(publicKey)
    }
    load().catch(() => {})
    return () => { active = false }
  }, [])

  if (!publicKey) return null

  async function toggle() {
    setBusy(true)
    setMessage('')
    try {
      if (!enabled && await Notification.requestPermission() !== 'granted') {
        setMessage('Allow notifications in your browser settings to subscribe.')
        return
      }
      try {
        await navigator.serviceWorker.register('/push-worker.js', { scope: '/' })
      } catch {
        throw new Error('MyFitYoga’s notification worker could not load. Refresh the page and try again.')
      }
      const registration = await navigator.serviceWorker.ready
      let subscription = await registration.pushManager.getSubscription()
      if (enabled) {
        if (subscription) {
          await updateSubscription('DELETE', subscription)
          await subscription.unsubscribe()
        }
        setEnabled(false)
        setMessage('Notifications turned off.')
      } else {
        const key = applicationServerKey(publicKey)
        if (!usesCurrentKey(subscription, key)) {
          await subscription.unsubscribe()
          subscription = null
        }
        const alreadySubscribed = Boolean(subscription)
        try {
          subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
        } catch (error) {
          if (error.name === 'AbortError') {
            throw new Error('Your browser’s push service could not register this device. Try again in a regular browser window or on another network.')
          }
          throw error
        }
        try {
          await updateSubscription('POST', subscription)
        } catch (error) {
          if (!alreadySubscribed) await subscription.unsubscribe()
          throw error
        }
        setEnabled(true)
        setMessage('Notifications turned on.')
      }
    } catch (error) {
      setMessage(error.message || 'Could not update notifications.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="mt-4">
    <button type="button" onClick={toggle} disabled={busy} className="rounded-full border border-current px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-60">
      {busy ? 'Updating…' : enabled ? 'Turn off notifications' : 'Enable notifications'}
    </button>
    {message && <p role="status" className="mt-2 text-xs text-white">{message}</p>}
  </div>
}
