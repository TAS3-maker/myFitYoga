import { useEffect, useRef, useState } from 'react'
import Icon from './Icon'

export default function Popup({ content, logo, open, onClose }) {
  const dialog = useRef(null)
  const [status, setStatus] = useState('idle')
  const [error, setError] = useState('')

  useEffect(() => {
    if (open && !dialog.current.open) dialog.current.showModal()
    if (!open && dialog.current.open) dialog.current.close()
  }, [open])

  async function submit(event) {
    event.preventDefault()
    const form = Object.fromEntries(new FormData(event.currentTarget))
    setStatus('sending')
    setError('')
    try {
      const response = await fetch('/api/leads', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ ...form, page: window.location.pathname }),
      })
      const result = await response.json().catch(() => ({}))
      if (!response.ok) throw new Error(result.error || 'Could not send. Please try again.')
      setStatus('sent')
    } catch (problem) {
      setStatus('idle')
      setError(problem.message)
    }
  }

  const field = 'block h-[41px] w-full rounded-md border border-[#d0d5dd] bg-white px-2 font-inter text-base text-ink placeholder:text-[#ff4081]'
  return (
    <dialog ref={dialog} onClose={onClose} aria-labelledby="popup-title" onClick={event => event.target === dialog.current && onClose()}
      className="fixed inset-0 m-auto max-h-[95dvh] w-[calc(100%-20px)] max-w-[380px] overflow-visible bg-transparent font-open backdrop:bg-black/50 md:max-w-[720px]">
      <button type="button" onClick={onClose} aria-label="Close"
        className="absolute -top-2 right-1 z-10 grid size-8 place-items-center rounded-full border-2 border-white bg-[#222] text-sm text-white md:right-0">
        <Icon name="close" />
      </button>
      <div className="flex max-h-[92dvh] flex-col items-center overflow-y-auto rounded-[40px] border-[5px] border-brand bg-blush px-5 pt-5 pb-6 text-center md:px-[100px] md:pt-[35px] md:pb-11">
        <p className="inline-flex w-full max-w-[281px] items-center justify-center gap-1.5 rounded-[20px] border border-brand bg-white py-1.5 text-sm text-black md:w-[228px] md:py-2.5">
          <Icon name="lock" />{content.badge}
        </p>
        <img src={logo} alt="MyFitYoga" width="208" height="66" loading="lazy" className="mt-2.5 w-[208px] max-md:w-[255px]" />
        <h2 id="popup-title" className="mt-2 font-montserrat text-[clamp(1.45rem,7.6vw,30px)] leading-[1.3] font-bold text-black md:text-5xl md:leading-[1.3]">
          {content.title} <span className="block whitespace-nowrap text-brand">{content.titleAccent}</span>
        </h2>
        {status === 'sent' ? (
          <p role="status" className="my-8 text-lg font-semibold text-black">{content.thanks}</p>
        ) : (
          <form onSubmit={submit} className="mt-1 w-full">
            <input className={field} type="tel" name="phone" autoComplete="tel" required placeholder={content.phonePlaceholder} aria-label={content.phonePlaceholder} />
            <input className={`${field} mt-[17px]`} type="text" name="city" autoComplete="address-level2" required maxLength="80" placeholder={content.cityPlaceholder} aria-label={content.cityPlaceholder} />
            <input type="text" name="website" tabIndex="-1" autoComplete="off" aria-hidden="true" className="absolute -left-[9999px]" />
            <p role="alert" className="min-h-8 pt-2 text-sm text-red-700">{error}</p>
            <button disabled={status === 'sending'} className="h-[43px] w-full rounded-lg bg-[#ff4081] px-5 font-inter text-[15px] font-medium text-white disabled:opacity-60 md:w-auto">
              {content.button}
            </button>
          </form>
        )}
        <p className="mt-2.5 text-sm leading-[1.3] text-muted md:text-base">{content.note}</p>
      </div>
    </dialog>
  )
}
