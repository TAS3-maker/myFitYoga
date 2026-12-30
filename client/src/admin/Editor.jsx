import { useEffect, useState } from 'react'
import Loading from '../Loading'
import { api } from './api'
import { formatPlanKeyword } from '../../../server/plan-keyword.js'

const names = { seo: 'Search engine details', faq: 'FAQ', cta: 'Button', href: 'Link', recordedPlans: 'Recorded course plans', starterPlans: 'Starter plans', openAfterSeconds: 'Open after (seconds, 0 = never)', bio: 'About', men: 'Men', women: 'Women', explainer: 'Program video', why: 'Why us', p: 'Page', discount: 'Flat discount (₹)' }
const label = key => ({ months: 'Program duration in months (0 for other plans)', keyword: 'Plan keyword', price: 'Price (₹)', originalPrice: 'Original price (₹)' })[key] ?? names[key] ?? key.replace(/([A-Z])/g, ' $1').replace(/^./, letter => letter.toUpperCase()).replace(/ Url$/, ' link')
const isImage = key => /^(image|icon|logo|poster|posterMobile|background|footerLogo)$/.test(key) || /(Icon|background)(Mobile)?$/.test(key) || key === 'backgroundMobile'
const iconNames = ['arrow', 'bolt', 'calendar', 'check', 'heart', 'leaf', 'play', 'person', 'star', 'video', 'sun']
const isMedia = (key, value) => isImage(key) && !iconNames.includes(value)
const summaryOf = (item, index) => (typeof item === 'object' ? item.title || item.name || item.question || item.label || item.alt || item.value || item.time || item.code : '') || `Item ${index + 1}`
const replaceAt = (list, index, value) => list.map((item, position) => (position === index ? value : item))

function ImageField({ id, value, onChange }) {
  const [message, setMessage] = useState('')
  async function upload(event) {
    const file = event.target.files[0]
    if (!file) return
    setMessage('Uploading…')
    try {
      const result = await api('/media', { method: 'POST', body: file })
      onChange(result.url)
      setMessage(`Uploaded and compressed to ${Math.ceil(result.bytes / 1024)} KB. Save to publish.`)
    } catch (error) {
      setMessage(error.message)
    }
    event.target.value = ''
  }
  return (
    <div className="flex gap-3">
      <span className="grid size-16 shrink-0 place-items-center overflow-hidden rounded-lg border border-line bg-[#e9e2e6]">{value && <img src={`/api/admin/preview?url=${encodeURIComponent(value)}`} alt="" className="max-h-full max-w-full object-contain" />}</span>
      <div className="min-w-0 grow">
        <input id={id} className="field" value={value} onChange={event => onChange(event.target.value)} placeholder="Image address" />
        <label className="mt-1.5 inline-block cursor-pointer text-xs font-medium text-brand underline focus-within:outline-2">Upload an image<input type="file" accept="image/png,image/jpeg,image/webp,image/avif" onChange={upload} className="sr-only" /></label>
        <span className="ml-3 text-xs text-soft">{message === 'Uploading…' ? <Loading>Uploading…</Loading> : <span role="status">{message}</span>}</span>
      </div>
    </div>
  )
}

function Value({ name, value, onChange, path }) {
  const id = `field-${path}`
  if (Array.isArray(value)) return <List name={name} value={value} onChange={onChange} path={path} />
  if (value && typeof value === 'object') {
    return <fieldset className="rounded-lg border border-line p-4"><legend className="px-1 font-medium">{label(name)}</legend><Fields value={value} onChange={onChange} path={path} /></fieldset>
  }
  if (typeof value === 'boolean') return <label className="flex items-center gap-2 font-medium"><input type="checkbox" checked={value} onChange={event => onChange(event.target.checked)} className="size-4 accent-brand" />{label(name)}</label>
  let input = <input id={id} className="field" value={value} onChange={event => onChange(event.target.value)} />
  if (typeof value === 'number') input = <input id={id} className="field max-w-40" type="number" min="0" step="any" value={value} onChange={event => onChange(event.target.value === '' ? 0 : Number(event.target.value))} />
  else if (isMedia(name, value)) input = <ImageField id={id} value={value} onChange={onChange} />
  else if (iconNames.includes(value)) input = <select id={id} className="field max-w-48" value={value} onChange={event => onChange(event.target.value)}>{iconNames.map(icon => <option key={icon}>{icon}</option>)}</select>
  else if (/description|quote|answer|bio|about|note$/i.test(name) || value.length > 90) input = <textarea id={id} className="field field-sizing-content min-h-20" value={value} onChange={event => onChange(event.target.value)} />
  return <div><label htmlFor={id} className="mb-1.5 block font-medium">{label(name)}</label>{input}</div>
}

function Fields({ value, onChange, path }) {
  return <div className="grid gap-4">{Object.entries(value).filter(([key]) => key !== 'planId').map(([key, item]) => <Value key={key} name={key} value={item} path={`${path}-${key}`} onChange={next => onChange({ ...value, [key]: next })} />)}</div>
}

function List({ name, value, onChange, path }) {
  const move = (index, by) => {
    const next = [...value]
    next.splice(index + by, 0, next.splice(index, 1)[0])
    onChange(next)
  }
  const tool = 'px-1.5 py-1 text-xs text-soft underline hover:text-brand disabled:no-underline'
  const controls = (item, index) => (
    <span className="flex shrink-0 gap-1">
      <button type="button" className={tool} disabled={!index} aria-label="Move up" onClick={() => move(index, -1)}>Up</button>
      <button type="button" className={tool} disabled={index === value.length - 1} aria-label="Move down" onClick={() => move(index, 1)}>Down</button>
      <button type="button" className={tool} onClick={() => {
        const copy = structuredClone(item)
        if (copy.planId) {
          copy.planId = crypto.randomUUID()
          copy.keyword = `copy-${copy.planId}`
        }
        onChange(value.toSpliced(index + 1, 0, copy))
      }}>Copy</button>
      <button type="button" className={tool} disabled={value.length === 1 && name !== 'coupons'} onClick={() => onChange(value.toSpliced(index, 1))}>Remove</button>
    </span>
  )
  return (
    <div>
      <p className="mb-1.5 font-medium">{label(name)} <span className="font-normal text-soft">({value.length})</span></p>
      {!value.length && <p className="text-soft">{name === 'coupons' ? 'No coupons.' : 'This section is not used on this page.'}</p>}
      <ul className="grid gap-2">
        {value.map((item, index) => typeof item === 'object' ? (
          <li key={index} className="rounded-lg border border-line">
            <details>
              <summary className="flex list-none items-center justify-between gap-2 p-3"><span className="min-w-0 truncate before:mr-2 before:text-soft before:content-['▸'] [details[open]>&]:before:content-['▾']">{summaryOf(item, index)}</span>{item.planId && <span className="shrink-0 text-soft">₹{item.price.toLocaleString('en-IN')}</span>}</summary>
              <div className="border-t border-line p-4"><div className="mb-3 flex justify-end">{controls(item, index)}</div><Fields value={item} path={`${path}-${index}`} onChange={next => onChange(replaceAt(value, index, next))} /></div>
            </details>
          </li>
        ) : (
          <li key={index} className="flex items-center gap-2"><input aria-label={`${label(name)} ${index + 1}`} className="field" value={item} onChange={event => onChange(replaceAt(value, index, event.target.value))} />{controls(item, index)}</li>
        ))}
      </ul>
      {name === 'coupons' && <button type="button" className="button-plain mt-3" onClick={() => onChange([...value, { code: '', discount: 0, enabled: false }])}>Add coupon</button>}
    </div>
  )
}

function PlanPricing({ plan, keywordPrefix, onChange }) {
  const consultation = plan.name === '1:1 Consultation' || plan.planId?.includes('consultation')
  const sharedKeyword = consultation
    ? `${keywordPrefix === 'women-live' ? 'women-live' : 'men-live'}-consultation`
    : formatPlanKeyword(keywordPrefix, plan)
  const monthly = plan.months > 0
  return (
    <fieldset className="panel min-w-0 px-4 pb-4">
      <legend className="px-1 font-medium">{plan.name}</legend>
      <div className="grid gap-3 pt-2 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_2fr]">
        {['price', 'originalPrice'].filter(key => Object.hasOwn(plan, key)).map(key => (
          <Value key={key} name={key} value={plan[key]} path={`${plan.planId}-${key}`} onChange={value => onChange({ ...plan, [key]: value })} />
        ))}
        <details className="min-w-0">
          <summary className="cursor-pointer">
            <span className="font-medium">Razorpay keyword</span>
            <code className="mt-1.5 block rounded-lg border border-line px-3 py-2.5 break-all">{sharedKeyword}</code>
          </summary>
          <label className="mt-2 block">
            <span className="sr-only">Edit keyword for {plan.name}</span>
            <input className="field" value={monthly && plan.keyword === 'live' ? '' : plan.keyword}
              placeholder={monthly ? 'Optional custom keyword' : 'Plan keyword'}
              onChange={event => onChange({ ...plan, keyword: monthly && !event.target.value ? 'live' : event.target.value })} />
          </label>
        </details>
      </div>
    </fieldset>
  )
}

export default function Editor({ slug, coupons = false, pricing = false }) {
  const [page, setPage] = useState(null)
  const [dirty, setDirty] = useState(false)
  const [message, setMessage] = useState(null)
  const [busy, setBusy] = useState(false)
  const address = slug ? `/pages/${slug}` : coupons ? '/coupons' : '/settings'

  useEffect(() => {
    api(address).then(result => setPage(slug ? result : { content: result }), error => setMessage({ text: error.message, bad: true }))
  }, [address, slug])
  useEffect(() => {
    window.unsavedChanges = dirty
    const warn = event => dirty && event.preventDefault()
    window.addEventListener('beforeunload', warn)
    return () => { window.unsavedChanges = false; window.removeEventListener('beforeunload', warn) }
  }, [dirty])

  const change = next => { setPage(current => ({ ...current, ...next })); setDirty(true); setMessage(null) }
  async function save() {
    setBusy(true)
    try {
      const saved = await api(address, { method: 'PUT', body: slug ? { seo: page.seo, content: page.content, updatedAt: page.updatedAt } : page.content })
      if (slug) setPage(current => ({ ...current, updatedAt: saved.updatedAt }))
      setDirty(false)
      setMessage({ text: 'Saved. The change is live.' })
    } catch (error) {
      setMessage({ text: error.message, bad: true })
    }
    setBusy(false)
  }
  async function restore() {
    if (!window.confirm('Load the original content for this page? Nothing changes on the site until you save.')) return
    change(await api(`${address}/original`))
  }

  if (!page) return <p className={message?.bad ? 'text-red-700' : 'text-soft'}>{message?.text ?? <Loading>Loading editor…</Loading>}</p>
  const { content } = page
  const simple = Object.entries(content).filter(([, value]) => typeof value !== 'object')
  const sections = Object.entries(content).filter(([, value]) => typeof value === 'object')
  const hasPlans = content.pricing || content.consultationPlan
  const update = (key, value) => change({ content: { ...content, [key]: value } })
  const section = (key, title, body) => (
    <details key={key} className="panel"><summary className="list-none p-4 font-medium before:mr-2 before:text-soft before:content-['▸'] [details[open]>&]:before:content-['▾']">{title}</summary><div className="border-t border-line p-4">{body}</div></details>
  )
  return (
    <>
      <div className="sticky top-0 z-10 -mx-4 flex flex-wrap items-center gap-2 border-b border-line bg-canvas px-4 py-3 md:-mx-8 md:px-8">
        <h1 className="mr-auto text-xl font-semibold">{slug ? page.name : coupons ? 'Coupons' : 'Site settings'}</h1>
        {slug && !pricing && <button type="button" onClick={restore} className="button-plain">Load original</button>}
        {pricing && <a href="/admin/pricing" data-route className="button-plain">All pricing</a>}
        {slug && hasPlans && <a href={`/admin/${pricing ? 'pages' : 'pricing'}/${slug}`} data-route className="button-plain">{pricing ? 'Edit full page' : 'Edit pricing'}</a>}
        {slug && !pricing && <a href={page.path} target="_blank" rel="noopener" className="button-plain">View page</a>}
        <button type="button" onClick={save} disabled={!dirty || busy} className="button-main">{busy ? <Loading>Saving…</Loading> : 'Save changes'}</button>
        <p role="status" className={`w-full ${message?.bad ? 'text-red-700' : 'text-green-800'} ${message ? '' : 'sr-only'}`}>{message?.text}</p>
      </div>
      {pricing ? (
        <fieldset disabled={busy} className="mt-5 grid min-w-0 gap-3">
          {['plans', 'starterPlans', 'recordedPlans'].flatMap(group => (content.pricing?.[group] ?? []).map((plan, index) => ({ plan, index, group })).filter(({ plan }) => plan.name !== '1:1 Consultation').map(({ plan, index, group }) => (
            <PlanPricing key={plan.planId} plan={plan} keywordPrefix={page.keywordPrefix} onChange={next => update('pricing', { ...content.pricing, [group]: replaceAt(content.pricing[group], index, next) })} />
          )))}
          {content.consultationPlan && <PlanPricing plan={content.consultationPlan} keywordPrefix={page.keywordPrefix} onChange={next => update('consultationPlan', next)} />}
        </fieldset>
      ) : <div className="mt-5 grid gap-3">
        {hasPlans && <p className="text-soft">Razorpay keywords start with <code>{page.keywordPrefix}-</code>. A 1-month plan with the keyword <code>live</code> appears as <code>{page.keywordPrefix}-1</code>. A custom keyword appears before the month number. Use lowercase letters, numbers and hyphens.</p>}
        {simple.length > 0 && <div className="panel grid gap-4 p-4">{simple.map(([key, value]) => <Value key={key} name={key} value={value} path={key} onChange={next => update(key, next)} />)}</div>}
        {coupons ? <div className="panel p-4"><List name="coupons" value={content.coupons} path="coupons" onChange={next => update('coupons', next)} /></div>
          : sections.map(([key, value]) => section(key, label(key), Array.isArray(value) ? <List name={key} value={value} path={key} onChange={next => update(key, next)} /> : <Fields value={value} path={key} onChange={next => update(key, next)} />))}
        {slug && section('seo', label('seo'), <Fields value={page.seo} path="seo" onChange={seo => change({ seo })} />)}
      </div>}
    </>
  )
}
