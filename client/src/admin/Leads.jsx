import { useCallback, useEffect, useRef, useState } from 'react'
import Loading from '../Loading'
import { api, formatDate } from './api'

const statuses = ['new', 'contacted', 'joined', 'closed']
const capital = text => text[0].toUpperCase() + text.slice(1)

export default function Leads() {
  const [filter, setFilter] = useState({ status: '', page: '', search: '', p: 1 })
  const [search, setSearch] = useState('')
  const [pages, setPages] = useState([])
  const [data, setData] = useState(null)
  const [error, setError] = useState('')
  const [loadedQuery, setLoadedQuery] = useState(null)
  const [pendingChanges, setPendingChanges] = useState(0)
  const request = useRef(0)
  const query = new URLSearchParams(filter).toString()
  const loading = loadedQuery !== query || pendingChanges > 0

  const load = useCallback(() => {
    const current = ++request.current
    return api(`/leads?${query}`).then(result => {
      if (current === request.current) { setData(result); setError('') }
    }, problem => {
      if (current === request.current) setError(problem.message)
    }).finally(() => {
      if (current === request.current) setLoadedQuery(query)
    })
  }, [query])
  useEffect(() => {
    load()
    return () => { request.current += 1 }
  }, [load])
  useEffect(() => { api('/pages').then(setPages, () => {}) }, [])
  const change = changes => setFilter(current => ({ ...current, p: 1, ...changes }))
  const run = action => {
    setPendingChanges(count => count + 1)
    return action.then(load, problem => setError(problem.message))
      .finally(() => setPendingChanges(count => count - 1))
  }
  const pageName = slug => pages.find(page => page.slug === slug)?.name ?? slug

  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Leads</h1>
        <a href={`/api/admin/leads.csv?${query}`} className="button-plain">Download CSV</a>
      </div>
      <form onSubmit={event => { event.preventDefault(); change({ search }) }} className="mt-5 flex flex-wrap gap-2">
        <input aria-label="Search leads" className="field max-w-60" type="search" placeholder="Phone, city or note" value={search} onChange={event => { setSearch(event.target.value); if (!event.target.value) change({ search: '' }) }} />
        <select aria-label="Status" className="field w-auto!" value={filter.status} onChange={event => change({ status: event.target.value })}><option value="">All statuses</option>{statuses.map(status => <option key={status} value={status}>{capital(status)}</option>)}</select>
        <select aria-label="Page" className="field w-auto!" value={filter.page} onChange={event => change({ page: event.target.value })}><option value="">All pages</option>{pages.map(page => <option key={page.slug} value={page.slug}>{page.name}</option>)}</select>
        <button className="button-plain">Search</button>
      </form>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {loading && <p className="mt-4 text-soft"><Loading>Loading leads…</Loading></p>}
      <div className="panel mt-4 overflow-x-auto" aria-busy={loading}>
        <table className="w-full min-w-[860px]">
          <thead className="text-xs text-soft"><tr>{['Received', 'Phone', 'City', 'Page', 'Status', 'Notes', ''].map(label => <th key={label} className="px-4 py-3 text-left font-medium">{label}</th>)}</tr></thead>
          <tbody className="divide-y divide-line border-t border-line">
            {data?.items.map(lead => (
              <tr key={lead._id}>
                <td className="px-4 py-3 whitespace-nowrap">{formatDate(lead.createdAt)}</td>
                <td className="px-4 py-3"><a href={`tel:${lead.phone}`} className="font-medium text-brand underline">{lead.phone}</a></td>
                <td className="px-4 py-3">{lead.city}</td>
                <td className="px-4 py-3">{pageName(lead.page)}</td>
                <td className="px-4 py-3"><select aria-label={`Status of ${lead.phone}`} className={`field w-auto! ${lead.status === 'new' ? 'font-medium text-brand' : ''}`} value={lead.status} onChange={event => run(api(`/leads/${lead._id}`, { method: 'PATCH', body: { status: event.target.value } }))}>{statuses.map(status => <option key={status} value={status}>{capital(status)}</option>)}</select></td>
                <td className="px-4 py-3"><input aria-label={`Notes for ${lead.phone}`} className="field min-w-44" defaultValue={lead.notes} placeholder="Add a note" onBlur={event => event.target.value !== lead.notes && run(api(`/leads/${lead._id}`, { method: 'PATCH', body: { notes: event.target.value } }))} /></td>
                <td className="px-4 py-3"><button type="button" aria-label={`Delete ${lead.phone}`} className="text-soft underline hover:text-red-700" onClick={() => window.confirm(`Delete the lead ${lead.phone}? This cannot be undone.`) && run(api(`/leads/${lead._id}`, { method: 'DELETE' }))}>Delete</button></td>
              </tr>
            ))}
          </tbody>
        </table>
        {data && !data.items.length && <p className="border-t border-line p-8 text-center text-soft">{filter.status || filter.page || filter.search ? 'No leads match these filters.' : 'No leads yet. Requests from the “Get a Free Call” form will show here.'}</p>}
      </div>
      {data?.pages > 1 && (
        <div className="mt-4 flex items-center gap-3"><button type="button" className="button-plain" disabled={data.page <= 1} onClick={() => change({ p: data.page - 1 })}>Previous</button><span>Page {data.page} of {data.pages}</span><button type="button" className="button-plain" disabled={data.page >= data.pages} onClick={() => change({ p: data.page + 1 })}>Next</button></div>
      )}
    </>
  )
}
