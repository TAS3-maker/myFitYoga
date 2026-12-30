import { useEffect, useState } from 'react'
import Loading from '../Loading'
import { api } from './api'

export default function Consultations() {
  const [plans, setPlans] = useState(null)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  useEffect(() => { api('/consultations').then(setPlans, problem => setError(problem.message)) }, [])
  const update = (group, field, value) => setPlans(current => ({ ...current, [group]: { ...current[group], [field]: value } }))
  async function save(group) {
    setError('')
    try { await api('/consultations/' + group, { method: 'PUT', body: plans[group] }); setMessage('Saved and synced across consultation cards.') }
    catch (problem) { setError(problem.message) }
  }
  if (!plans && !error) return <p className="p-6 text-soft"><Loading>Loading consultations…</Loading></p>
  return <section>
    <h1 className="text-2xl font-semibold">Shared consultations</h1>
    <p className="mt-1 text-soft">Edit each shared card once. Saving syncs it across the matching programme pages.</p>
    {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
    {message && <p role="status" className="mt-4 text-green-700">{message}</p>}
    {plans && ['men', 'women'].map(group => <fieldset key={group} className="panel mt-6 grid gap-3 p-4 sm:grid-cols-2">
      <legend className="px-1 font-medium">{group === 'men' ? 'Men’s consultation · men-live-consultation' : 'Women’s consultation · women-live-consultation'}</legend>
      <label className="grid gap-1">Price (₹)<input className="field" type="number" value={plans[group].price} onChange={event => update(group, 'price', Number(event.target.value))} /></label>
      <label className="grid gap-1">Original price (₹)<input className="field" type="number" value={plans[group].originalPrice} onChange={event => update(group, 'originalPrice', Number(event.target.value))} /></label>
      <label className="grid gap-1 sm:col-span-2">Description<textarea className="field" value={plans[group].description} onChange={event => update(group, 'description', event.target.value)} /></label>
      <button type="button" className="button-main sm:col-span-2" onClick={() => save(group)}>Save {group} consultation</button>
    </fieldset>)}
  </section>
}
