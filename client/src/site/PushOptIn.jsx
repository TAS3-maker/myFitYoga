import { useEffect, useState } from 'react'

const dismissedKey = 'mfy-push-dismissed'
const optedOutKey = 'mfy-push-opted-out'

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
  const [promptOpen, setPromptOpen] = useState(false)
  const [optedOut, setOptedOut] = useState(false)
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
      const subscribed = Boolean(subscription) && usesCurrentKey(subscription, applicationServerKey(publicKey))
      setEnabled(subscribed)
      setPublicKey(publicKey)
      let dismissed = false
      let turnedOff = false
      try {
        dismissed = sessionStorage.getItem(dismissedKey) === '1'
        turnedOff = localStorage.getItem(optedOutKey) === '1'
      } catch {
        // The prompt still works when browser storage is unavailable.
      }
      setOptedOut(turnedOff)
      setPromptOpen(!subscribed && !dismissed && !turnedOff && Notification.permission !== 'denied')
    }
    load().catch(() => {})
    return () => { active = false }
  }, [])

  if (!publicKey) return null

  function dismiss() {
    setPromptOpen(false)
    setMessage('')
    try { sessionStorage.setItem(dismissedKey, '1') } catch {}
  }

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
        setOptedOut(true)
        try { localStorage.setItem(optedOutKey, '1') } catch {}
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
            const isBrave = await navigator.brave?.isBrave?.().catch(() => false)
            if (isBrave) {
              throw new Error('In Brave, open Settings → Privacy and security, turn on “Use Google services for push messaging,” then try again.')
            }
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
        setPromptOpen(false)
        setOptedOut(false)
        try { localStorage.removeItem(optedOutKey) } catch {}
        setMessage('Notifications turned on.')
      }
    } catch (error) {
      setMessage(error.message || 'Could not update notifications.')
    } finally {
      setBusy(false)
    }
  }

  return <>
    {promptOpen && <aside aria-labelledby="push-prompt-title" className="fixed right-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] left-4 z-40 rounded-2xl border border-brand/15 bg-white p-5 text-left text-ink shadow-xl sm:right-6 sm:left-auto sm:w-88">
      <h2 id="push-prompt-title" className="text-base font-semibold">Get MyFitYoga notifications</h2>
      <p className="mt-1 text-sm text-body">Get updates about yoga classes and MyFitYoga news.</p>
      {message && <p role="status" className="mt-3 text-sm text-brand">{message}</p>}
      <div className="mt-4 flex flex-wrap justify-end gap-2">
        <button type="button" onClick={dismiss} disabled={busy} className="rounded-full px-4 py-2 text-sm font-medium text-body hover:bg-rose disabled:opacity-60">
          Not now
        </button>
        <button type="button" onClick={toggle} disabled={busy} className="rounded-full bg-brand px-4 py-2 text-sm font-semibold text-white disabled:opacity-60">
          {busy ? 'Enabling…' : 'Allow notifications'}
        </button>
      </div>
    </aside>}
    {(enabled || optedOut) && <div className="mt-4">
      <button type="button" onClick={enabled ? toggle : () => { setMessage(''); setPromptOpen(true) }} disabled={busy} className="rounded-full border border-current px-4 py-2 text-sm text-white hover:bg-white/10 disabled:opacity-60">
        {busy ? 'Updating…' : enabled ? 'Turn off notifications' : 'Enable notifications'}
      </button>
      {!promptOpen && message && <p role="status" className="mt-2 text-xs text-white">{message}</p>}
    </div>}
  </>
}
