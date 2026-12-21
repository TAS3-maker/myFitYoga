import { useEffect, useState } from 'react'
import Loading from '../Loading'

export default function LeadConnectorForm({ form, active, className, scrolling }) {
  const [loadedForm, setLoadedForm] = useState(null)
  const frameId = `inline-${form.id}`
  const source = 'https://api.leadconnectorhq.com/widget/form/' + encodeURIComponent(form.id)

  useEffect(() => {
    if (!active) return
    if (document.getElementById('leadconnector-form-script')) return
    const script = document.createElement('script')
    script.id = 'leadconnector-form-script'
    script.src = 'https://link.msgsndr.com/js/form_embed.js'
    script.async = true
    script.onerror = () => script.remove()
    document.body.appendChild(script)
  }, [active])

  return (
    <>
    {active && loadedForm !== form.id && <p className="mt-2 text-sm text-body"><Loading>Loading form…</Loading></p>}
    <iframe id={frameId} title={form.name} scrolling={scrolling} src={active || loadedForm === form.id ? source : undefined}
      onLoad={() => { if (active) setLoadedForm(form.id) }}
      data-layout="{'id':'INLINE'}" data-layout-iframe-id={frameId}
      data-form-id={form.id} data-form-name={form.name} data-height="400"
      data-trigger-type="alwaysShow" data-trigger-value=""
      data-activation-type="alwaysActivated" data-activation-value=""
      data-deactivation-type="neverDeactivate" data-deactivation-value=""
      data-cookie-consent="true" data-cookie-consent-provider="auto"
      className={className} />
    </>
  )
}
