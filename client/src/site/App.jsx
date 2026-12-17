import { useCallback, useEffect, useMemo, useState } from 'react'
import { SiteContext, track } from './context'
import Popup from './Popup'

export default function App({ Page, page, settings }) {
  const [popupOpen, setPopupOpen] = useState(false)
  const openPopup = useCallback(() => setPopupOpen(true), [])
  const closePopup = useCallback(() => setPopupOpen(false), [])
  const site = useMemo(() => ({ settings, openPopup, track }), [settings, openPopup])
  const { popup } = settings

  useEffect(() => {
    track('view')
    if (page.type !== 'condition' || !(popup.openAfterSeconds > 0)) return undefined
    const timer = setTimeout(openPopup, popup.openAfterSeconds * 1000)
    return () => clearTimeout(timer)
  }, [page.type, popup.openAfterSeconds, openPopup])

  return (
    <SiteContext value={site}>
      <Page content={page.content} />
      <Popup content={popup} form={settings.popupForm} logo={settings.logo} open={popupOpen} onClose={closePopup} />
    </SiteContext>
  )
}
