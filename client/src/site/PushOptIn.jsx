import { useEffect, useEffectEvent, useRef, useState } from 'react'
import Loading from '../Loading'
import Icon from './Icon'

const optOutKey = 'mfy-push-opted-out'
const dismissKey = 'mfy-push-toast-dismissed'

function canShowToast() {
  try {
    return !localStorage.getItem(optOutKey) && !sessionStorage.getItem(dismissKey)
  }
  catch { return true }
}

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
  const [push, setPush] = useState(null)
  const [setupHint, setSetupHint] = useState('')
  const [checking, setChecking] = useState(true)
  const [enabled, setEnabled] = useState(false)
  const [footerFeedback, setFooterFeedback] = useState(false)
  const [showToast, setShowToast] = useState(false)
  const [busy, setBusy] = useState(false)
  const [message, setMessage] = useState('')
  const updating = useRef(false)
  const ready = Boolean(push)

  useEffect(() => {
    let active = true
    async function load() {
      const appleMobile = /iPad|iPhone|iPod/.test(navigator.userAgent) ||
        (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1)
      const standalone = navigator.standalone || window.matchMedia('(display-mode: standalone)').matches
      if (appleMobile && !standalone) {
        setSetupHint('On iPhone or iPad, open Safari and choose Share → Add to Home Screen. Open MyFitYoga from its new icon, then use this bell to allow notifications.')
        return
      }
      if (!window.isSecureContext || !('Notification' in window) || !('PushManager' in window) ||
          !('serviceWorker' in navigator)) {
        setSetupHint('Notifications aren’t available here. Open MyFitYoga in your regular browser. On iPhone or iPad, Home Screen notifications require iOS or iPadOS 16.4 or later.')
        return
      }
      const response = await fetch('/api/push/config')
      if (!response.ok) return
      const { publicKey } = await response.json()
      if (!publicKey) return
      const key = applicationServerKey(publicKey)
      await navigator.serviceWorker.register('/push-worker.js', { scope: '/' })
      const registration = await navigator.serviceWorker.ready
      const subscription = await registration.pushManager.getSubscription()
      if (!active) return
      setEnabled(Boolean(subscription) && usesCurrentKey(subscription, key))
      setPush({ registration, key, subscription })
      if (!subscription && Notification.permission === 'default' && canShowToast()) setShowToast(true)
    }
    load().catch(() => {
      if (active) setSetupHint('MyFitYoga couldn’t prepare notifications. Refresh the page and try again.')
    }).finally(() => { if (active) setChecking(false) })
    return () => { active = false }
  }, [])

  const syncPermission = useEffectEvent(async () => {
    if (updating.current) return
    if (Notification.permission === 'denied') {
      setShowToast(false)
      setEnabled(false)
      if (push.subscription) setPush({ ...push, subscription: null })
      return
    }
    if (Notification.permission !== 'granted' || enabled) return
    try { if (localStorage.getItem(optOutKey)) return } catch {}
    await toggle()
  })

  useEffect(() => {
    if (!ready) return
    let active = true
    let permission
    function check() {
      if (active && document.visibilityState === 'visible') syncPermission()
    }
    navigator.permissions?.query({ name: 'notifications' }).then(result => {
      if (!active) return
      permission = result
      permission.addEventListener('change', check)
    }).catch(() => {})
    document.addEventListener('visibilitychange', check)
    window.addEventListener('focus', check)
    check()
    return () => {
      active = false
      permission?.removeEventListener('change', check)
      document.removeEventListener('visibilitychange', check)
      window.removeEventListener('focus', check)
    }
  }, [ready])

  async function toggle() {
    if (updating.current) return
    updating.current = true
    setBusy(true)
    setMessage('')
    let { registration, key, subscription } = push
    try {
      if (enabled) {
        if (subscription) {
          await updateSubscription('DELETE', subscription)
          await subscription.unsubscribe()
        }
        setPush({ registration, key, subscription: null })
        setEnabled(false)
        try { localStorage.setItem(optOutKey, '1') } catch {}
        setMessage('Notifications turned off.')
      } else {
        const permission = Notification.permission === 'default'
          ? await Notification.requestPermission()
          : Notification.permission
        if (permission !== 'granted') {
          if (permission === 'denied') setMessage('Allow notifications for MyFitYoga in your browser or device settings, then try again.')
          setShowToast(false)
          try { sessionStorage.setItem(dismissKey, '1') } catch {}
          return
        }
        if (!usesCurrentKey(subscription, key)) {
          await subscription.unsubscribe()
          subscription = null
          setPush({ registration, key, subscription })
        }
        const alreadySubscribed = Boolean(subscription)
        try {
          subscription ??= await registration.pushManager.subscribe({ userVisibleOnly: true, applicationServerKey: key })
        } catch (error) {
          if (error.name === 'NotAllowedError' || Notification.permission === 'denied') {
            throw new Error('Allow notifications for MyFitYoga in your browser or device settings, then try again.')
          }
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
        setPush({ registration, key, subscription })
        setEnabled(true)
        setShowToast(false)
        try { localStorage.removeItem(optOutKey) } catch {}
        setMessage('Notifications turned on.')
      }
    } catch (error) {
      setMessage(error.message || 'Could not update notifications.')
    } finally {
      updating.current = false
      setBusy(false)
    }
  }

  return <div className="mt-3">
    <button type="button" aria-label="Notifications" aria-pressed={enabled} disabled={busy}
      title={enabled ? 'Turn off notifications' : 'Allow notifications'}
      onClick={() => {
        setShowToast(false)
        setFooterFeedback(true)
        if (push) toggle()
      }}
      className={`relative inline-grid size-11 place-items-center rounded-full text-lg hover:brightness-125 disabled:opacity-60 ${enabled
        ? 'bg-brand text-white' : 'bg-[#3b3b3b] text-[#e8e8e8]'}`}>
      <Icon name={enabled ? 'bell' : 'bellOff'} />
      {enabled && <span aria-hidden="true" className="pointer-events-none absolute inset-[9px] rounded-full border-x border-white/70" />}
    </button>
    {showToast && <aside aria-label="Notification invitation"
      className="push-toast fixed inset-x-4 bottom-[calc(4.5rem+env(safe-area-inset-bottom))] z-40 ml-auto flex max-w-sm gap-3 rounded-xl border border-brand/20 bg-white p-4 text-left text-ink shadow-xl">
      <span className="grid size-9 shrink-0 place-items-center rounded-full bg-rose text-brand"><Icon name="bell" /></span>
      <div className="min-w-0">
        <p className="text-sm font-semibold">Get yoga class updates</p>
        {message && <p role="status" className="mt-1 text-xs leading-relaxed text-body">{message}</p>}
        <div className="mt-2 flex flex-wrap items-center gap-2">
          <button type="button" onClick={() => toggle()} disabled={busy}
            className="rounded-full bg-brand px-3 py-2 text-xs font-semibold text-white disabled:opacity-60">
            {busy ? <Loading>Updating…</Loading> : 'Allow notifications'}
          </button>
          <button type="button" disabled={busy} className="rounded-full px-3 py-2 text-xs font-medium text-body hover:bg-rose"
            onClick={() => { setShowToast(false); try { sessionStorage.setItem(dismissKey, '1') } catch {} }}>
            Not now
          </button>
        </div>
      </div>
    </aside>}
    {footerFeedback && <p className="mt-2 text-xs leading-relaxed text-[#e8e8e8]">
      {busy || checking ? <Loading>{busy ? 'Updating…' : 'Checking availability…'}</Loading>
        : <span role="status">{push ? message : setupHint || 'MyFitYoga notifications are currently unavailable.'}</span>}
    </p>}
  </div>
}
