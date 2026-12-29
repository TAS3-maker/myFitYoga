import { useCallback, useEffect, useMemo, useState } from 'react'
import { SiteContext, telLink, track } from './context'
import Icon from './Icon'
import Popup from './Popup'
import OfferBanner from './OfferBanner.jsx'

const landingPageTypes = new Set(['home', 'live', 'catalogue'])

export default function App({ Page, page, settings }) {
  const [popupOpen, setPopupOpen] = useState(false)
  const [navigating, setNavigating] = useState(false)
  const openPopup = useCallback(() => {
    setPopupOpen(true)
  }, [])
  const closePopup = useCallback(() => setPopupOpen(false), [])
  const site = useMemo(() => ({ settings, openPopup, track }), [settings, openPopup])
  const { popup, phone, callButtonLabel } = settings
  const callPosition = page.type === 'condition' && page.content.ticker
    ? 'bottom-[calc(4rem+env(safe-area-inset-bottom))] md:bottom-[calc(71px+env(safe-area-inset-bottom))]'
    : 'bottom-[calc(1rem+env(safe-area-inset-bottom))]'

  useEffect(() => {
    track('view')
  }, [])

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
      {page.type !== 'condition' && <OfferBanner offer={page.content.offer} landing={landingPageTypes.has(page.type)} />}
      <Page content={page.content} />
      {phone && page.type !== 'payment' && (
        <a href={telLink(phone)} aria-label={callButtonLabel} onClick={() => track('call', 'floating')}
          className={`fixed right-4 z-30 grid size-12 place-items-center rounded-full bg-brand text-lg text-white shadow-md hover:brightness-90 ${callPosition}`}>
          <Icon name="phone" />
        </a>
      )}
      <Popup content={popup} form={settings.popupForm} logo={settings.logo} open={popupOpen} onClose={closePopup} />
    </SiteContext>
  )
}
