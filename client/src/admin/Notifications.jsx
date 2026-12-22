import { useEffect, useRef, useState } from 'react'
import Loading from '../Loading'
import { api } from './api'

const initial = { title: '', body: '', url: '/', scheduledAt: '' }
const localDate = value => new Date(value).toLocaleString(undefined, { dateStyle: 'medium', timeStyle: 'short' })
const timeZone = Intl.DateTimeFormat().resolvedOptions().timeZone
function dateTimeInput(value, zone, recurringTime) {
  const parts = Object.fromEntries(new Intl.DateTimeFormat('en-GB', {
    timeZone: zone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', hourCycle: 'h23',
  }).formatToParts(new Date(value)).map(part => [part.type, part.value]))
  return `${parts.year}-${parts.month}-${parts.day}T${recurringTime ?? `${parts.hour}:${parts.minute}`}`
}

export default function Notifications() {
  const [data, setData] = useState(null)
  const [form, setForm] = useState(initial)
  const [mode, setMode] = useState('now')
  const [editing, setEditing] = useState(null)
  const formElement = useRef(null)
  const [busy, setBusy] = useState(false)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [page, setPage] = useState(1)
  const [refreshVersion, setRefreshVersion] = useState(0)
  const scheduleZone = editing?.daily?.timeZone ?? timeZone

  useEffect(() => {
    let active = true
    async function refresh() {
      try {
        const next = await api('/push?page=' + page)
        if (active) {
          setData(next)
          if (next.page !== page) setPage(next.page)
        }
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

  function edit(campaign) {
    setEditing(campaign)
    setMode(campaign.daily?.timeZone ? 'daily' : 'schedule')
    setForm({
      title: campaign.title,
      body: campaign.body,
      url: campaign.url,
      scheduledAt: dateTimeInput(campaign.scheduledAt, campaign.daily?.timeZone ?? timeZone, campaign.daily?.time),
    })
    setError('')
    setNotice('')
    formElement.current.scrollIntoView({ block: 'start' })
    formElement.current.elements.title.focus({ preventScroll: true })
  }

  function resetForm() {
    setEditing(null)
    setForm(initial)
    setMode('now')
  }

  async function save(event) {
    event.preventDefault()
    setBusy(editing ? 'Saving changes…' : 'Saving notification…')
    setNotice('')
    setError('')
    try {
      const scheduledAt = mode === 'schedule' ? new Date(form.scheduledAt).toISOString() : undefined
      const daily = mode === 'daily' ? { firstAt: form.scheduledAt, timeZone: scheduleZone } : undefined
      const result = await api(editing ? '/push/' + editing._id : '/push', {
        method: editing ? 'PATCH' : 'POST',
        body: { ...form, scheduledAt, daily, updatedAt: editing?.updatedAt },
      })
      if (editing) resetForm()
      else setForm(initial)
      setNotice(editing ? 'Scheduled notification updated.' : daily ? 'Daily notification scheduled.' : scheduledAt ? 'Notification scheduled.'
        : result.delivery === 'finished' ? 'Delivery attempt complete. Check history for results.'
          : result.delivery === 'sending' ? 'Delivery started. Remaining subscribers are queued.'
            : 'Notification queued for sending.')
      setRefreshVersion(version => version + 1)
    } catch (error) {
      setError(error.message)
    } finally {
      setBusy(false)
    }
  }

  async function cancel(campaign) {
    setBusy('Stopping notification…')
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

  async function sendNow(campaign) {
    setBusy('Sending notification…')
    setError('')
    setNotice('')
    try {
      const { delivery } = await api('/push/' + campaign._id + '/send-now', { method: 'POST' })
      setNotice(delivery === 'finished'
        ? 'Delivery attempt complete. Check the delivery counts.'
        : 'Batch complete. Use Continue sending to process the next batch now.')
    } catch (error) {
      setError(error.message)
    } finally {
      setRefreshVersion(version => version + 1)
      setBusy(false)
    }
  }

  async function clearHistory() {
    setBusy('Clearing history…')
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
    setBusy('Removing notification…')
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
    <p className="mt-1 text-soft">{data ? `${data.subscribers} subscribed browsers` : !error && <Loading>Loading notifications…</Loading>}</p>
    {data && !data.configured && <p className="panel mt-4 p-4">Set the Web Push environment variables to enable sending and opt-in.</p>}
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {notice && <p role="status" className="mt-4 text-green-800">{notice}</p>}
    {busy && <p className="mt-4 text-soft"><Loading>{busy}</Loading></p>}

    <form ref={formElement} onSubmit={save} className="panel mt-5 grid scroll-mt-4 gap-4 p-4 md:p-6">
      <h2 className="text-lg font-semibold">{editing ? 'Edit scheduled notification' : 'New notification'}</h2>
      <label className="grid gap-1">Title<input name="title" className="field" required maxLength={80} {...field('title')} /></label>
      <label className="grid gap-1">Message<textarea className="field" required maxLength={240} rows={3} {...field('body')} /></label>
      <label className="grid gap-1">Destination on MyFitYoga<input className="field" placeholder="/consultation" maxLength={500} required {...field('url')} /></label>
      {!editing && <fieldset className="flex flex-wrap gap-4">
        <legend className="mb-2">Delivery to all subscribed browsers</legend>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'now'} onChange={() => setMode('now')} /> Send now</label>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'schedule'} onChange={() => setMode('schedule')} /> Schedule</label>
        <label className="flex items-center gap-2"><input type="radio" name="delivery" checked={mode === 'daily'} onChange={() => setMode('daily')} /> Repeat daily</label>
      </fieldset>}
      {mode !== 'now' && <label className="grid gap-1">{mode === 'daily' ? (editing ? 'Next daily send' : 'First send') : 'Date and time'} ({scheduleZone})
        <input className="field max-w-xs" type="datetime-local" required {...field('scheduledAt')} />
      </label>}
      <div className="flex flex-wrap gap-2">
        <button className="button-main" disabled={busy || (!editing && !data?.configured)} type="submit">
          {editing ? 'Save changes' : mode === 'daily' ? 'Schedule daily notification' : mode === 'schedule' ? 'Schedule notification' : 'Send notification'}
        </button>
        {editing && <button className="button-plain" disabled={busy} onClick={resetForm} type="button">Discard changes</button>}
      </div>
    </form>

    {data?.active.length > 0 && <section className="mt-8" aria-labelledby="active-notifications">
      <h2 id="active-notifications" className="mb-3 text-lg font-semibold">Active notifications</h2>
      <CampaignList campaigns={data.active} busy={busy} onCancel={cancel} onEdit={edit} onSendNow={sendNow} />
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
        <button type="button" className="button-plain" disabled={data.page === 1 || page !== data.page} onClick={() => setPage(data.page - 1)}>Previous</button>
        <span aria-live="polite" className="text-sm text-soft">{page !== data.page && !error ? <Loading>Loading page…</Loading> : `Page ${data.page} of ${data.pages}`}</span>
        <button type="button" className="button-plain" disabled={data.page === data.pages || page !== data.page} onClick={() => setPage(data.page + 1)}>Next</button>
      </nav>}
    </section>
  </>
}

function CampaignList({ campaigns, busy, onCancel, onDelete, onEdit, onSendNow }) {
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
        <div className="flex flex-wrap items-center gap-3">
          <span className="rounded-full bg-blush px-3 py-1 text-xs capitalize text-brand">{campaign.status}</span>
          {onSendNow && <button type="button" className="button-main" disabled={busy}
            aria-label={`${campaign.status === 'sending' ? 'Continue sending' : 'Send now'} ${campaign.title}`}
            onClick={() => onSendNow(campaign)}>{campaign.status === 'sending' ? 'Continue sending' : 'Send now'}</button>}
          {onDelete && <button type="button" className="button-plain" disabled={busy}
            aria-label={`Delete ${campaign.title} from history`} onClick={() => onDelete(campaign)}>Delete</button>}
          {onEdit && campaign.status === 'scheduled' && <button type="button" className="button-plain" disabled={busy}
            aria-label={`Edit ${campaign.title}`} onClick={() => onEdit(campaign)}>Edit</button>}
          {onCancel && (campaign.status === 'scheduled' || (campaign.status === 'sending' && campaign.daily?.timeZone && !campaign.repeatStoppedAt)) &&
            <button type="button" className="button-plain" disabled={busy} onClick={() => onCancel(campaign)}>
              {campaign.daily?.timeZone ? 'Stop repeating' : 'Cancel'}
            </button>}
        </div>
      </li>)}
    </ul>
}
