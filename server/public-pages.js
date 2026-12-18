import { siteUrl } from './config.js'
import { homeSlug, slugs } from './store.js'

// Temporary public page list. Keep the checkout confirmation routable separately.
export const publicSlugs = [
  homeSlug,
  'premature-ejaculation',
  'erectile-dysfunction',
  'stamina-yoga',
  'privacy-policy',
  'refund-policy',
]

export const hiddenSlugs = slugs.filter(slug => !publicSlugs.includes(slug) && slug !== 'thank-you')
const siteHosts = new Set([new URL(siteUrl).host, 'www.myfityoga.com', 'myfityoga.com'])

export function disableHiddenLinks(value) {
  if (Array.isArray(value)) return value.map(disableHiddenLinks)
  if (!value || typeof value !== 'object') return value

  return Object.fromEntries(Object.entries(value).map(([key, item]) => {
    if (/href$/i.test(key) && typeof item === 'string' && item && URL.canParse(item, siteUrl)) {
      const url = new URL(item, siteUrl)
      const slug = url.pathname.replace(/^\/|\/$/g, '').toLowerCase()
      if (siteHosts.has(url.host) && hiddenSlugs.includes(slug)) return [key, '#']
    }
    return [key, disableHiddenLinks(item)]
  }))
}
