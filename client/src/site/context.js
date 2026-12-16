import { createContext, useContext } from 'react'

export const SiteContext = createContext({ settings: {}, openPopup() {}, track() {} })
export const useSite = () => useContext(SiteContext)

export function track(type, label = '') {
  const body = JSON.stringify({ type, label, page: window.location.pathname })
  navigator.sendBeacon?.('/api/events', new Blob([body], { type: 'application/json' }))
}

export const telLink = phone => `tel:${String(phone).replace(/[^\d+]/g, '')}`
