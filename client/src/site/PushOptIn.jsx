import { useEffect, useState } from 'react'
import Icon from './Icon'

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
  const [checking, setChecking] = useState(true)
  const [enabled, setEnabled] = useState(false)
  const [promptOpen, setPromptOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')

  useEffect(() => {
    let active = true
    async function load() {
      if (!window.isSecureContext || !('Notification' in window) || !('PushManager' in window) ||
          !('serviceWorker' in navigator)) return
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
    }
    load().catch(() => {}).finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])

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
        setMessage('Notifications turned on.')
      }
    } catch (error) {
      setMessage(error.message || 'Could not update notifications.')
    } finally {
      setBusy(false)
    }
  }

  return <div className="mt-3">
    <button type="button" id="push-preferences-toggle"
      aria-expanded={promptOpen} aria-controls={promptOpen ? 'push-preferences' : undefined}
      onClick={() => setPromptOpen(open => !open)}
      className="inline-flex min-h-11 items-center gap-2.5 rounded-full pr-2.5 text-sm font-medium text-[#e8e8e8] hover:bg-white/10">
      <span className="grid size-9 place-items-center rounded-full bg-[#3b3b3b]"><Icon name="bell" /></span>
      Notifications
      <span aria-hidden="true" className={`size-1.5 border-r border-b border-current ${promptOpen ? 'rotate-[225deg]' : 'rotate-45'}`} />
    </button>
    {promptOpen && <div id="push-preferences" role="region" aria-labelledby="push-preferences-toggle"
      className="mx-auto mt-2 max-w-xs rounded-xl bg-[#3b3b3b] p-3 text-left text-sm text-[#e8e8e8]">
      <p>{checking ? 'Checking availability…' : publicKey
        ? 'Updates about yoga classes and MyFitYoga news.'
        : 'Push notifications are unavailable in this browser.'}</p>
      {message && <p role="status" className="mt-2 text-xs leading-relaxed">{message}</p>}
      {publicKey && <button type="button" onClick={toggle} disabled={busy}
        className="shine mt-3 min-h-10 w-full rounded-full bg-brand px-3 text-sm font-semibold text-white disabled:opacity-60">
        {busy ? 'Updating…' : enabled ? 'Turn off notifications' : 'Allow notifications'}
      </button>}
    </div>}
  </div>
}
