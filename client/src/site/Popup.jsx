import { useEffect, useRef } from 'react'
import Icon from './Icon'

export default function Popup({ content, form, logo, open, onClose }) {
  const dialog = useRef(null)
  const frame = useRef(null)
  const embedScript = useRef(null)
  const frameId = `inline-${form.id}`

  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  useEffect(() => {
    if (!open || embedScript.current) return
    frame.current.src = 'https://api.leadconnectorhq.com/widget/form/' + encodeURIComponent(form.id)
    const script = document.createElement('script')
    script.src = 'https://link.msgsndr.com/js/form_embed.js'
    script.async = true
    document.body.appendChild(script)
    embedScript.current = script
  }, [open, form.id])

  useEffect(() => () => {
    embedScript.current?.remove()
    embedScript.current = null
  }, [])

  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="popup-title" onClick={event => event.target === dialog.current && onClose()}
      className="fixed inset-0 m-auto max-h-[95dvh] w-[calc(100%-20px)] max-w-[380px] overflow-visible bg-transparent font-open backdrop:bg-black/50 md:max-w-[720px]">
      <button type="button" onClick={onClose} aria-label="Close"
        className="absolute -top-2 right-1 z-10 grid size-8 place-items-center rounded-full border-2 border-white bg-[#222] text-sm text-white md:right-0">
        <Icon name="close" />
      </button>
      <div className="flex max-h-[92dvh] flex-col items-center overflow-x-hidden overflow-y-auto rounded-[40px] border-[5px] border-brand bg-blush px-5 pt-5 pb-6 text-center md:px-[100px] md:pt-[35px] md:pb-11">
        <p className="inline-flex w-full max-w-[281px] items-center justify-center gap-1.5 rounded-[20px] border border-brand bg-white py-1.5 text-sm text-black md:w-[228px] md:py-2.5">
          <Icon name="lock" />{content.badge}
        </p>
        <img src={logo} alt="MyFitYoga" width="208" height="66" loading="lazy" className="mt-2.5 w-[208px] max-md:w-[255px]" />
        <h2 id="popup-title" className="mt-2 max-w-full break-words font-montserrat text-[clamp(1.45rem,7.6vw,30px)] leading-[1.3] font-bold text-black md:text-5xl md:leading-[1.3]">
          {content.title} <span className="block text-brand">{content.titleAccent}</span>
        </h2>
        <iframe ref={frame} id={frameId} title={form.name}
          data-layout="{'id':'INLINE'}" data-layout-iframe-id={frameId}
          data-form-id={form.id} data-form-name={form.name} data-height="400"
          data-trigger-type="alwaysShow" data-trigger-value=""
          data-activation-type="alwaysActivated" data-activation-value=""
          data-deactivation-type="neverDeactivate" data-deactivation-value=""
          data-cookie-consent="true" data-cookie-consent-provider="auto"
          className="mt-1 h-[400px] w-full max-w-full min-w-0 shrink-0 rounded-[20px] border-0" />
        <p className="mt-2.5 text-sm leading-[1.3] text-muted md:text-base">{content.note}</p>
      </div>
    </dialog>
  )
}
