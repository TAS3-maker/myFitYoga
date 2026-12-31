import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import './admin.css'
import Loading from '../Loading'
import { api, setSignedOutHandler } from './api'
import Editor from './Editor'
import Consultations from './Consultations'
import Leads from './Leads'
import Login from './Login'
import Notifications from './Notifications'
import Overview from './Overview'
import Orders from './Orders'
import Pages from './Pages'
import Settings from './Settings'

const links = [['/admin', 'Overview'], ['/admin/leads', 'Leads'], ['/admin/orders', 'Orders'], ['/admin/pages', 'Pages'], ['/admin/pricing', 'Pricing'], ['/admin/notifications', 'Notifications'], ['/admin/coupons', 'Coupons'], ['/admin/settings', 'Site settings'], ['/admin/account', 'Password']]

function usePath() {
  const [path, setPath] = useState(window.location.pathname)
  useEffect(() => {
    const update = () => setPath(window.location.pathname)
    window.addEventListener('popstate', update)
    return () => window.removeEventListener('popstate', update)
  }, [])
  const go = next => {
    if (window.unsavedChanges && !window.confirm('Leave without saving your changes?')) return
    window.unsavedChanges = false
    window.history.pushState(null, '', next)
    setPath(next)
    window.scrollTo(0, 0)
  }
  return [path.replace(/\/$/, ''), go]
}

function Dashboard() {
  const [admin, setAdmin] = useState(undefined)
  const [path, go] = usePath()

  useEffect(() => {
    setSignedOutHandler(() => setAdmin(null))
    api('/me').then(setAdmin, () => setAdmin(null))
  }, [])

  if (admin === undefined) return <p className="p-10 text-center text-soft"><Loading>Loading dashboard…</Loading></p>
  if (!admin) return <Login onDone={setAdmin} />

  const follow = event => {
    const link = event.target.closest('a[data-route]')
    if (!link || event.metaKey || event.ctrlKey) return
    event.preventDefault()
    go(link.getAttribute('href'))
  }
  const slug = path.match(/^\/admin\/pages\/(.+)$/)?.[1]
  const pricingSlug = path.match(/^\/admin\/pricing\/(.+)$/)?.[1]
  let view = <Overview />
  if (path === '/admin/leads') view = <Leads />
  else if (path === '/admin/orders') view = <Orders />
  else if (slug) view = <Editor key={slug} slug={slug} />
  else if (path === '/admin/pages') view = <Pages />
  else if (path === '/admin/pricing/consultations') view = <Consultations />
  else if (pricingSlug) view = <Editor key={path} slug={pricingSlug} pricing />
  else if (path === '/admin/pricing') view = <Pages key="pricing" pricing />
  else if (path === '/admin/consultations') view = <Consultations />
  else if (path === '/admin/notifications') view = <Notifications />
  else if (path === '/admin/settings') view = <Editor key="settings" />
  else if (path === '/admin/coupons') view = <Editor key="coupons" coupons />
  else if (path === '/admin/account') view = <Settings email={admin.email} />

  return (
    <div onClick={follow} className="min-h-dvh lg:grid lg:grid-cols-[220px_1fr]">
      <aside className="border-line bg-white max-lg:border-b lg:sticky lg:top-0 lg:h-dvh lg:border-r">
        <p className="px-5 pt-5 text-lg font-semibold">MyFit<span className="text-brand">Yoga</span></p>
        <nav aria-label="Dashboard" className="flex gap-1 overflow-x-auto p-3 lg:mt-3 lg:flex-col">
          {links.map(([href, label]) => {
            const active = href === '/admin' ? path === href : path.startsWith(href)
            return <a key={href} data-route href={href} aria-current={active ? 'page' : undefined} className={`rounded-lg px-3 py-2.5 whitespace-nowrap ${active ? 'bg-blush font-medium text-brand' : 'text-soft hover:bg-canvas'}`}>{label}</a>
          })}
          <button type="button" onClick={() => api('/logout', { method: 'POST' }).finally(() => setAdmin(null))} className="rounded-lg px-3 py-2.5 text-left whitespace-nowrap text-soft hover:bg-canvas">Sign out</button>
        </nav>
      </aside>
      <main className="mx-auto w-full max-w-[1100px] min-w-0 p-4 md:p-8">{view}</main>
    </div>
  )
}

createRoot(document.getElementById('root')).render(<Dashboard />)
