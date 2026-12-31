import { useEffect, useState } from 'react'
import Loading from '../Loading'
import { api, formatDate } from './api'

const statuses = ['CREATED', 'PENDING', 'PAID', 'FAILED', 'CANCELLED']
const label = value => value ? value[0] + value.slice(1).toLowerCase() : '—'
const money = (amount, currency) => new Intl.NumberFormat('en-IN', {
  style: 'currency', currency: currency || 'INR',
}).format((amount ?? 0) / 100)

export default function Orders() {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState({ search: '', status: '', p: 1 })
  const [result, setResult] = useState(null)
  const [loadedQuery, setLoadedQuery] = useState('')
  const [error, setError] = useState('')
  const query = new URLSearchParams(filter).toString()
  const loading = loadedQuery !== query

  useEffect(() => {
    let active = true
    api('/orders?' + query).then(data => {
      if (active) { setResult(data); setError(''); setLoadedQuery(query) }
    }, problem => {
      if (active) { setError(problem.message); setLoadedQuery(query) }
    })
    return () => { active = false }
  }, [query])

  return (
    <>
      <h1 className="text-2xl font-semibold">Orders</h1>
      <form className="mt-5 flex flex-wrap gap-2" onSubmit={event => {
        event.preventDefault()
        setFilter(current => ({ ...current, search, p: 1 }))
      }}>
        <input type="search" aria-label="Search orders" placeholder="Customer, plan or payment ID" className="field max-w-72" value={search}
          onChange={event => {
            setSearch(event.target.value)
            if (!event.target.value) setFilter(current => ({ ...current, search: '', p: 1 }))
          }} />
        <select aria-label="Order status" className="field w-auto!" value={filter.status} onChange={event => setFilter(current => ({ ...current, status: event.target.value, p: 1 }))}>
          <option value="">All statuses</option>
          {statuses.map(status => <option key={status} value={status}>{label(status)}</option>)}
        </select>
        <button className="button-plain">Search</button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-soft"><Loading>Loading orders…</Loading></p>}
      {!error && !loading && result && <>
        <p className="mt-4 text-sm text-soft">{result.total} {result.total === 1 ? 'order' : 'orders'}</p>
        <div className="panel mt-2 overflow-x-auto">
          <table className="w-full min-w-[900px]">
            <thead className="text-xs text-soft"><tr>{['Created', 'Customer', 'Plan', 'Amount', 'Status', 'Payment'].map(title =>
              <th key={title} scope="col" className="px-4 py-3 text-left font-medium">{title}</th>)}</tr></thead>
            <tbody className="divide-y divide-line border-t border-line">
              {result.items.map(order => <tr key={order._id}>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(order.createdAt)}</td>
                <td className="px-4 py-3"><p className="font-medium">{order.customer.name || '—'}</p>
                  <p className="text-sm text-soft">{order.customer.email}</p><p className="text-sm text-soft">{order.customer.phone}</p></td>
                <td className="px-4 py-3">{order.planName || '—'}<p className="text-sm text-soft">{order.classTime}</p></td>
                <td className="px-4 py-3 whitespace-nowrap tabular-nums">{money(order.amount, order.currency)}</td>
                <td className="px-4 py-3"><span className={`rounded-lg px-2 py-1 text-sm ${order.status === 'PAID' ? 'bg-blush font-medium text-brand' : 'bg-canvas text-soft'}`}>{label(order.status)}</span></td>
                <td className="px-4 py-3 text-sm"><p className="text-soft">{order.method || '—'}</p>
                  <p className="font-mono">{order.gatewayOrder || '—'}</p><p className="font-mono text-soft">{order.paymentId || '—'}</p></td>
              </tr>)}
            </tbody>
          </table>
          {!result.items.length && <p className="border-t border-line p-8 text-center text-soft">No orders found.</p>}
        </div>
        {result.pages > 1 && <div className="mt-4 flex items-center gap-3">
          <button type="button" className="button-plain" disabled={result.page <= 1} onClick={() => setFilter(current => ({ ...current, p: result.page - 1 }))}>Previous</button>
          <span>Page {result.page} of {result.pages}</span>
          <button type="button" className="button-plain" disabled={result.page >= result.pages} onClick={() => setFilter(current => ({ ...current, p: result.page + 1 }))}>Next</button>
        </div>}
      </>}
    </>
  )
}
