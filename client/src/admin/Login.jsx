import { useState } from 'react'
import Loading from '../Loading'
import { api } from './api'

export default function Login({ onDone }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  async function submit(event) {
    event.preventDefault()
    const body = Object.fromEntries(new FormData(event.currentTarget))
    setBusy(true)
    setError('')
    try {
      onDone(await api('/login', { method: 'POST', body }))
    } catch (problem) {
      setError(problem.message)
      setBusy(false)
    }
  }
  return (
    <main className="grid min-h-dvh place-items-center p-4">
      <form onSubmit={submit} className="panel w-full max-w-sm p-7">
        <h1 className="text-xl font-semibold">MyFit<span className="text-brand">Yoga</span> dashboard</h1>
        <label className="mt-6 block font-medium">Email<input className="field mt-1.5 font-normal" type="email" name="email" autoComplete="username" required /></label>
        <label className="mt-4 block font-medium">Password<input className="field mt-1.5 font-normal" type="password" name="password" autoComplete="current-password" required /></label>
        <p role="alert" className="min-h-7 pt-2 text-red-700">{error}</p>
        <button disabled={busy} className="button-main w-full">{busy ? <Loading>Signing in…</Loading> : 'Sign in'}</button>
      </form>
    </main>
  )
}
