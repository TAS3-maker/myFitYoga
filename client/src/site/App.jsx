import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { SiteContext, track } from './context'
import Popup from './Popup'

export default function App({ Page, page, settings }) {
  const [popupOpen, setPopupOpen] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const popupTimer = useRef(null)
  const openPopup = useCallback(() => {
    clearTimeout(popupTimer.current)
    setPopupOpen(true)
  }, [])
  const closePopup = useCallback(() => setPopupOpen(false), [])
  const { monthlyPlanId } = page
  const site = useMemo(() => ({ settings, openPopup, track, monthlyPlanId }), [settings, openPopup, monthlyPlanId])
  const { popup, whatsappUrl, whatsappButtonLabel } = settings
  const whatsappPosition = page.type === 'condition' && page.content.ticker
    ? 'bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-[calc(71px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]'

  useEffect(() => {
    track('view')
    if (page.type !== 'condition' || !(popup.openAfterSeconds > 0)) return undefined
    popupTimer.current = setTimeout(openPopup, popup.openAfterSeconds * 1000)
    return () => clearTimeout(popupTimer.current)
  }, [page.type, popup.openAfterSeconds, openPopup])

  useEffect(() => {
    let timer
    function reset() {
      clearTimeout(timer)
      setNavigating(false)
    }
    function navigate(event) {
      if (event.defaultPrevented || event.button !== 0 || event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return
      const link = event.target.closest?.('a[href]')
      if (!link || link.hasAttribute('download') || (link.target && link.target !== '_self')) return
      const destination = new URL(link.href, location.href)
      if (destination.origin !== location.origin ||
          (destination.pathname === location.pathname && destination.search === location.search)) return
      setNavigating(true)
      clearTimeout(timer)
      timer = setTimeout(reset, 10_000)
    }
    window.addEventListener('click', navigate)
    window.addEventListener('pageshow', reset)
    return () => {
      clearTimeout(timer)
      window.removeEventListener('click', navigate)
      window.removeEventListener('pageshow', reset)
    }
  }, [])

  return (
    <SiteContext value={site}>
      {navigating && <div className="route-loading" role="progressbar" aria-label="Loading page"><span /></div>}
      <Page content={page.content} />
      {whatsappUrl && (
        <a href={whatsappUrl} aria-label={`${whatsappButtonLabel} on WhatsApp`}
          className={`fixed right-4 z-30 flex flex-col items-center gap-1 rounded-full font-poppins hover:brightness-90 ${whatsappPosition}`}>
          <span className="grid size-14 place-items-center rounded-full bg-brand shadow-lg">
            <img src="/favicon.svg" alt="" width="32" height="32" className="rounded-full bg-white" />
          </span>
          <span className="rounded-full bg-white px-3 py-1.5 text-xs font-semibold text-brand shadow-md">{whatsappButtonLabel}</span>
        </a>
      )}
      <Popup content={popup} form={settings.popupForm} logo={settings.logo} open={popupOpen} onClose={closePopup} />
    </SiteContext>
  )
}
