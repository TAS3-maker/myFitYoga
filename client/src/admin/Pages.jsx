import { useEffect, useState } from 'react'
import Loading from '../Loading'
import { api, formatDate } from './api'

export default function Pages({ pricing = false }) {
  const [pages, setPages] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/pages').then(setPages, problem => setError(problem.message)) }, [])
  return (
    <>
      <h1 className="text-2xl font-semibold">{pricing ? 'Pricing' : 'Pages'}</h1>
      <p className="mt-1 text-soft">{pricing ? 'Manage plan prices, keywords and details by page.' : 'Change text, prices, images and videos. Saved changes are live straight away.'}</p>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      {!pages && !error && <p className="mt-6 text-soft"><Loading>Loading pages…</Loading></p>}
      <ul className="panel mt-6 divide-y divide-line">
        {pricing && <li className="flex flex-wrap items-center gap-3 p-4">
          <div className="min-w-0 grow">
            <p className="font-medium">Consultations</p>
            <p className="text-xs text-soft">Shared men’s and women’s consultation pricing and Razorpay keywords</p>
          </div>
          <a href="/admin/pricing/consultations" data-route className="button-main">Edit consultations</a>
        </li>}
        {pages?.filter(page => !pricing || page.type === 'condition' || page.type === 'quiz').map(page => (
          <li key={page.slug} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 grow">
              <p className="font-medium">{page.name}</p>
              <p className="truncate text-xs text-soft">{page.path}{page.updatedAt && ` · Saved ${formatDate(page.updatedAt)}`}</p>
            </div>
            <a href={page.path} target="_blank" rel="noopener" className="button-plain">View</a>
            <a href={`/admin/${pricing ? 'pricing' : 'pages'}/${page.slug}`} data-route className="button-main">{pricing ? 'Edit plans' : 'Edit'}</a>
          </li>
        ))}
      </ul>
    </>
  )
}
