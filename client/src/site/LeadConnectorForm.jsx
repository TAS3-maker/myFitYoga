import { useEffect, useRef } from 'react'

export default function LeadConnectorForm({ form, active, className, scrolling }) {
  const frame = useRef(null)
  const frameId = `inline-${form.id}`

  useEffect(() => {
    if (!active) return
    const url = 'https://api.leadconnectorhq.com/widget/form/' + encodeURIComponent(form.id)
    if (frame.current.src !== url) frame.current.src = url
    if (document.getElementById('leadconnector-form-script')) return
    const script = document.createElement('script')
    script.id = 'leadconnector-form-script'
    script.src = 'https://link.msgsndr.com/js/form_embed.js'
    script.async = true
    script.onerror = () => script.remove()
    document.body.appendChild(script)
  }, [active, form.id])

  return (
    <iframe ref={frame} id={frameId} title={form.name} scrolling={scrolling}
      data-layout="{'id':'INLINE'}" data-layout-iframe-id={frameId}
      data-form-id={form.id} data-form-name={form.name} data-height="400"
      data-trigger-type="alwaysShow" data-trigger-value=""
      data-activation-type="alwaysActivated" data-activation-value=""
      data-deactivation-type="neverDeactivate" data-deactivation-value=""
      data-cookie-consent="true" data-cookie-consent-provider="auto"
      className={className} />
  )
}
