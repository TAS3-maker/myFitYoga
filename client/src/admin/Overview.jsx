import { useEffect, useState } from 'react'
import Loading from '../Loading'
import { api } from './api'

const number = new Intl.NumberFormat('en-IN')
const shortDay = day => new Date(`${day}T00:00:00Z`).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', timeZone: 'UTC' })

function BarChart({ title, days, field }) {
  const [active, setActive] = useState(null)
  const highest = Math.max(...days.map(day => day[field]))
  const unit = 10 ** Math.floor(Math.log10(Math.max(1, highest)))
  const top = Math.max(1, [1, 2, 5, 10].map(step => step * unit).find(value => value >= highest) ?? 1)
  const focus = active === null ? null : days[active]
  return (
    <figure className="panel p-5">
      <figcaption className="flex items-baseline justify-between gap-3"><span className="font-medium">{title}</span><span className="text-xs text-soft" aria-live="polite">{focus ? `${shortDay(focus.day)}: ${number.format(focus[field])}` : `Highest: ${number.format(highest)}`}</span></figcaption>
      <div className="relative mt-4 h-40 border-b border-[#b9aab2]">
        <span className="absolute inset-x-0 top-0 border-t border-line text-[11px] text-soft">{number.format(top)}</span>
        <div className="absolute inset-0 flex items-end pl-7" onMouseLeave={() => setActive(null)}>
          {days.map((day, index) => (
            <div key={day.day} onMouseEnter={() => setActive(index)} className="flex h-full flex-1 items-end justify-center px-px">
              <span className={`block w-full max-w-6 rounded-t ${active === null || active === index ? 'bg-brand' : 'bg-brand/40'}`} style={{ height: `${day[field] / top * 100}%`, minHeight: day[field] ? 2 : 0 }} />
            </div>
          ))}
        </div>
      </div>
      <p className="mt-1.5 flex justify-between pl-7 text-[11px] text-soft"><span>{shortDay(days[0].day)}</span><span>{shortDay(days.at(-1).day)}</span></p>
      <details className="mt-2 text-xs"><summary className="text-soft underline">Show as table</summary>
        <table className="mt-2 w-full"><tbody>{days.map(day => <tr key={day.day} className="border-t border-line"><th scope="row" className="py-1 text-left font-normal">{shortDay(day.day)}</th><td className="text-right tabular-nums">{number.format(day[field])}</td></tr>)}</tbody></table>
      </details>
    </figure>
  )
}

export default function Overview() {
  const [days, setDays] = useState(14)
  const [stats, setStats] = useState(null)
  const [loadedDays, setLoadedDays] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => {
    let active = true
    api(`/stats?days=${days}`).then(result => {
      if (!active) return
      setStats(result)
      setError('')
      setLoadedDays(days)
    }, problem => {
      if (active) {
        setError(problem.message)
        setLoadedDays(days)
      }
    })
    return () => { active = false }
  }, [days])
  return (
    <>
      <div className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold">Overview</h1>
        <label className="flex items-center gap-2">Period
          <select value={days} onChange={event => setDays(Number(event.target.value))} className="field w-auto!"><option value="7">7 days</option><option value="14">14 days</option><option value="30">30 days</option><option value="90">90 days</option></select>
        </label>
      </div>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {loadedDays !== days && <p className="mt-4 text-soft"><Loading>Loading dashboard activity…</Loading></p>}
      {stats && (
        <>
          <dl className="mt-6 grid grid-cols-2 gap-3 md:grid-cols-5">
            {[['Page views', stats.totals.views], ['Call requests', stats.totals.leads], ['Payment clicks', stats.totals.pay], ['Call and WhatsApp clicks', stats.totals.calls], ['New leads to call', stats.totals.newLeads]].map(([label, value]) => (
              <div key={label} className="panel flex flex-col-reverse justify-end p-4"><dt className="text-xs text-soft">{label}</dt><dd className="text-2xl font-semibold">{number.format(value)}</dd></div>
            ))}
          </dl>
          <div className="mt-4 grid gap-4 md:grid-cols-2">
            <BarChart title="Page views per day" days={stats.days} field="views" />
            <BarChart title="Call requests per day" days={stats.days} field="leads" />
          </div>
          <div className="panel mt-4 overflow-x-auto">
            <table className="w-full min-w-120">
              <caption className="p-4 text-left font-medium">By page</caption>
              <thead className="text-xs text-soft"><tr className="border-y border-line"><th className="px-4 py-2 text-left font-medium">Page</th>{['Views', 'Call requests', 'Payment clicks'].map(label => <th key={label} className="px-4 py-2 text-right font-medium">{label}</th>)}</tr></thead>
              <tbody className="divide-y divide-line">{stats.pages.map(page => <tr key={page.slug}><th scope="row" className="px-4 py-2.5 text-left font-normal">{page.name}</th>{[page.views, page.leads, page.pay].map((value, index) => <td key={index} className="px-4 py-2.5 text-right tabular-nums">{number.format(value)}</td>)}</tr>)}</tbody>
            </table>
          </div>
          <p className="mt-3 text-xs text-soft">Payment clicks count selections of a pricing plan.</p>
        </>
      )}
    </>
  )
}
