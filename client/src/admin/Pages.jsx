import { useEffect, useState } from 'react'
import { api, formatDate } from './api'

export default function Pages() {
  const [pages, setPages] = useState(null)
  const [error, setError] = useState('')
  useEffect(() => { api('/pages').then(setPages, problem => setError(problem.message)) }, [])
  return (
    <>
      <h1 className="text-2xl font-semibold">Pages</h1>
      <p className="mt-1 text-soft">Change text, prices, payment links, images and videos. Saved changes are live straight away.</p>
      {error && <p role="alert" className="mt-4 text-red-700">{error}</p>}
      <ul className="panel mt-6 divide-y divide-line">
        {pages?.map(page => (
          <li key={page.slug} className="flex flex-wrap items-center gap-3 p-4">
            <div className="min-w-0 grow">
              <p className="font-medium">{page.name}</p>
              <p className="truncate text-xs text-soft">/{page.slug}{page.updatedAt && ` · Saved ${formatDate(page.updatedAt)}`}</p>
            </div>
            <a href={`/${page.slug}`} target="_blank" rel="noopener" className="button-plain">View</a>
            <a href={`/admin/pages/${page.slug}`} data-route className="button-main">Edit</a>
          </li>
        ))}
      </ul>
    </>
  )
}
