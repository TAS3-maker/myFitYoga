import { useState } from 'react'
import Loading from '../Loading'
import { api } from './api'

export default function Settings({ email }) {
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const form = event.currentTarget
    setBusy(true)
    setMessage(null)
    try {
      await api('/password', { method: 'PUT', body: Object.fromEntries(new FormData(form)) })
      form.reset()
      setMessage({ text: 'Password changed. Other devices have been signed out.' })
    } catch (error) {
      setMessage({ text: error.message, bad: true })
    } finally {
      setBusy(false)
    }
  }
  return (
    <>
      <h1 className="text-2xl font-semibold">Password</h1>
      <form onSubmit={submit} className="panel mt-6 max-w-md p-6">
        <p className="text-soft">Signed in as {email}</p>
        <label className="mt-4 block font-medium">Current password<input className="field mt-1.5 font-normal" type="password" name="current" autoComplete="current-password" required /></label>
        <label className="mt-4 block font-medium">New password<input className="field mt-1.5 font-normal" type="password" name="next" autoComplete="new-password" minLength="10" maxLength="72" required /></label>
        <p className="mt-1 text-xs text-soft">At least 10 characters.</p>
        <p role="status" className={`min-h-8 pt-2 ${message?.bad ? 'text-red-700' : 'text-green-800'}`}>{message?.text}</p>
        <button className="button-main" disabled={busy}>{busy ? <Loading>Updating password…</Loading> : 'Change password'}</button>
      </form>
    </>
  )
}
