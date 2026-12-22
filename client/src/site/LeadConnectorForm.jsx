import { useState } from 'react'
import Loading from '../Loading'

export default function LeadConnectorForm({ form, active, className, scrolling }) {
  const [loadedForm, setLoadedForm] = useState(null)
  const frameId = `inline-${form.id}`
  const source = 'https://api.leadconnectorhq.com/widget/form/' + encodeURIComponent(form.id)

  return (
    <>
      {active && loadedForm !== form.id && <p className="mt-2 text-sm text-body"><Loading>Loading form…</Loading></p>}
      {(active || loadedForm === form.id) && <iframe id={frameId} title={form.name} scrolling={scrolling} src={source}
        onLoad={() => setLoadedForm(form.id)} className={className} />}
    </>
  )
}
