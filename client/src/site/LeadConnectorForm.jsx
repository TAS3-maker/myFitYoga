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
      const message = event.data
      // LeadConnector sends a separate iframe marker after saving the submission.
      if (Array.isArray(message) && message[0] === 'set-sticky-contacts' &&
          message[1] === `embedded_iframe_${message[2]}`) onSubmitted()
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
