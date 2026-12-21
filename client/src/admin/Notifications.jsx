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
  const [page, setPage] = useState(1)
  const [refreshVersion, setRefreshVersion] = useState(0)

  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const next = await api('/push?page=' + page)
        if (active) setData(next)
      } catch (error) {
        if (active) setError(error.message)
      }
    }
    refresh()
    const timer = setInterval(refresh, 5000)
    return () => { active = false; clearInterval(timer) }
  }, [page, refreshVersion])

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
      setRefreshVersion(version => version + 1)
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
      setRefreshVersion(version => version + 1)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function clearHistory() {
    setBusy(true)
    setNotice('')
    setError('')
    try {
      const { cleared } = await api('/push/history', { method: 'DELETE' })
      setNotice(cleared === 1 ? '1 history entry cleared.' : `${cleared} history entries cleared.`)
      setPage(1)
      setRefreshVersion(version => version + 1)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function deleteHistoryEntry(campaign) {
    setBusy(true)
    setNotice('')
    setError('')
    try {
      await api('/push/history/' + campaign._id, { method: 'DELETE' })
      setNotice('Notification removed from history.')
      if (data.history.length === 1 && data.page > 1) setPage(data.page - 1)
      setRefreshVersion(version => version + 1)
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

    {data?.active.length > 0 && <section className="mt-8" aria-labelledby="active-notifications">
      <h2 id="active-notifications" className="mb-3 text-lg font-semibold">Active notifications</h2>
      <CampaignList campaigns={data.active} busy={busy} onCancel={cancel} />
    </section>}

    <section className="mt-8" aria-labelledby="notification-history">
      <div className="mb-3 flex flex-wrap items-center justify-between gap-3">
        <h2 id="notification-history" className="text-lg font-semibold">Notification history</h2>
        <button type="button" className="button-plain" disabled={busy || !data?.total} onClick={clearHistory}>Clear history</button>
      </div>
      {data && (data.history.length
        ? <CampaignList campaigns={data.history} busy={busy} onDelete={deleteHistoryEntry} />
        : <p className="panel p-4 text-soft">No completed or cancelled notifications.</p>)}
      {data?.pages > 1 && <nav aria-label="Notification history pages" className="mt-3 flex flex-wrap items-center justify-end gap-3">
        <button type="button" className="button-plain" disabled={data.page === 1} onClick={() => setPage(data.page - 1)}>Previous</button>
        <span aria-live="polite" className="text-sm text-soft">Page {data.page} of {data.pages}</span>
        <button type="button" className="button-plain" disabled={data.page === data.pages} onClick={() => setPage(data.page + 1)}>Next</button>
      </nav>}
    </section>
  </>
}

function CampaignList({ campaigns, busy, onCancel, onDelete }) {
  return <ul className="panel divide-y divide-line">
      {campaigns.map(campaign => <li key={campaign._id} className="grid gap-3 p-4 sm:grid-cols-[1fr_auto]">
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
          {onDelete && <button type="button" className="button-plain" disabled={busy}
            aria-label={`Delete ${campaign.title} from history`} onClick={() => onDelete(campaign)}>Delete</button>}
          {onCancel && (campaign.status === 'scheduled' || (campaign.status === 'sending' && campaign.daily?.timeZone && !campaign.repeatStoppedAt)) &&
            <button type="button" className="button-plain" disabled={busy} onClick={() => onCancel(campaign)}>
              {campaign.daily?.timeZone ? 'Stop repeating' : 'Cancel'}
            </button>}
        </div>
      </li>)}
    </ul>
}
