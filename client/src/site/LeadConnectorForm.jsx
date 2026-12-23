import { useEffect, useRef, useState } from 'react'
import Loading from '../Loading'

const formOrigin = 'https://api.leadconnectorhq.com'

export default function LeadConnectorForm({ form, active, className, scrolling, onSubmitted }) {
  const [loadedForm, setLoadedForm] = useState(null)
  const frame = useRef(null)
  const frameId = `inline-${form.id}`
  const source = formOrigin + '/widget/form/' + encodeURIComponent(form.id)

  useEffect(() => {
    if (!onSubmitted) return
    function receiveSubmission(event) {
      if (event.origin !== formOrigin || event.source !== frame.current?.contentWindow) return
      if (event.data?.type === 'ghl_form_submit' || event.data?.event === 'ghl_form_submit') onSubmitted()
    }
    window.addEventListener('message', receiveSubmission)
    return () => window.removeEventListener('message', receiveSubmission)
  }, [onSubmitted])

  return (
    <>
      {active && loadedForm !== form.id && <p className="mt-2 text-sm text-body"><Loading>Loading form…</Loading></p>}
      {(active || loadedForm === form.id) && <iframe ref={frame} id={frameId} title={form.name} scrolling={scrolling} src={source}
        onLoad={() => setLoadedForm(form.id)} className={className} />}
    </>
  )
}
