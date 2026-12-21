import { useEffect, useState } from 'react'
import { api } from './api'

const initial = { title: '', body: '', url: '/', scheduledAt: '' }
const localDate = value => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone

export default function Notifications() {
  const [data, setData] = useState(null)
  const [form, setForm] = useState(initial)
  const [mode, setMode] = useState('now')
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')

  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const next = await api('/push')
        if (active) setData(next)
      } catch (error) {
        if (active) setError(error.message)
      }
    }
    refresh()
    const timer = setInterval(refresh, 5000)
    return () => { active = false; clearInterval(timer) }
  }, [])

  function field(name) {
    return { value: form[name], onChange: event => setForm({ ...form, [name]: event.target.value }) }
  }

  async function save(event) {
    event.preventDefault()
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const scheduledAt = mode === 'schedule' ? new Date(form.scheduledAt).toISOString() : undefined
      const daily = mode === 'daily' ? { firstAt: form.scheduledAt, timeZone } : undefined
      await api('/push', { method: 'POST', body: { ...form, scheduledAt, daily } })
      setForm(initial)
      setNotice(daily ? 'Daily notification scheduled.' : scheduledAt ? 'Notification scheduled.' : 'Notification queued for sending.')
      setData(await api('/push'))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function cancel(campaign) {
    setBusy(true)
    setError('')
    setNotice('')
    try {
      await api('/push/' + campaign._id, { method: 'DELETE' })
      setNotice(campaign.daily?.timeZone ? 'Daily schedule stopped.' : 'Notification cancelled.')
      setData(await api('/push'))
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  return <>
    <h1 className="text-2xl font-semibold">Push notifications</h1>
    <p className="mt-1 text-soft">{data ? `${data.subscribers} subscribed browsers` : 'Loading subscribers…'}</p>
    {data && !data.configured && <p className="panel mt-4 p-4">Set the Web Push environment variables to enable sending and opt-in.</p>}
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-4 text-green-800">{notice}</p>}

    <form onSubmit={save} className="panel mt-5 grid gap-4 p-4 md:p-6">
      <h2 className="text-lg font-semibold">New notification</h2>
      <label className="grid gap-1">Title<input className="field" required maxLength={80} {...field('title')} /></label>
      <label className="grid gap-1">Message<textarea className="field" required maxLength={240} rows={3} {...field('body')} /></label>
      <label className="grid gap-1">Destination on MyFitYoga<input className="field" placeholder="/consultation" maxLength={500} required {...field('url')} /></label>
      <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-2">Delivery to all subscribed browsers</legend>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'now'} onChange={() => setMode('now')} /> Send now</label>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'schedule'} onChange={() => setMode('schedule')} /> Schedule</label>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'daily'} onChange={() => setMode('daily')} /> Repeat daily</label>
      </fieldset>
      {mode !== 'now' && <label className="grid gap-1">{mode === 'daily' ? 'First send' : 'Date and time'} ({timeZone})
        <input className="field max-w-xs" type="datetime-local" required {...field('scheduledAt')} />
      </label>}
      <button className="button-main justify-self-start" disabled={busy || !data?.configured} type="submit">
        {mode === 'daily' ? 'Schedule daily notification' : mode === 'schedule' ? 'Schedule notification' : 'Send notification'}
      </button>
    </form>

    <h2 className="mt-8 mb-3 text-lg font-semibold">Notification history</h2>
    {data && (data.campaigns.length ? <ul className="panel divide-y divide-line">
      {data.campaigns.map(campaign => <li key={campaign._id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
        <div className="min-w-0 wrap-break-word">
          <h3 className="font-semibold">{campaign.title}</h3>
          <p className="text-soft">{campaign.body}</p>
          <p className="mt-1 text-xs text-soft">{campaign.status === 'scheduled' ? 'Next send · ' : ''}{localDate(campaign.scheduledAt)} · {campaign.url}</p>
          {campaign.daily?.timeZone && <p className="mt-1 text-xs text-soft">
            {campaign.repeatStoppedAt ? 'Daily repeat stopped' : `Daily at ${campaign.daily.time} (${campaign.daily.timeZone})`}
          </p>}
          {['sending', 'finished'].includes(campaign.status) && <p className="mt-1 text-xs text-soft">
            {campaign.accepted} accepted by push services · {campaign.expired} expired · {campaign.failed} failed
          </p>}
          {campaign.lastRun?.finishedAt && campaign.status !== 'finished' && <p className="mt-1 text-xs text-soft">
            Last completed send · {localDate(campaign.lastRun.finishedAt)} · {campaign.lastRun.accepted} accepted · {campaign.lastRun.expired} expired · {campaign.lastRun.failed} failed
          </p>}
        </div>
        <div className="flex items-center gap-3">
          <span className="rounded-full bg-blush px-3 py-1 text-xs capitalize text-brand">{campaign.status}</span>
          {(campaign.status === 'scheduled' || (campaign.status === 'sending' && campaign.daily?.timeZone && !campaign.repeatStoppedAt)) &&
            <button type="button" className="button-plain" disabled={busy} onClick={() => cancel(campaign)}>
              {campaign.daily?.timeZone ? 'Stop repeating' : 'Cancel'}
            </button>}
        </div>
      </li>)}
    </ul> : <p className="panel p-4 text-soft">No notifications yet.</p>)}
  </>
}
