import { createHash } from 'node:crypto'
import { defaultPages } from './content/index.js'
import { formatPlanKeyword, keywordWithDuration } from './plan-keyword.js'

export const allPlans = pricing => [...pricing.plans, ...pricing.starterPlans, ...(pricing.recordedPlans ?? [])]
export const checkoutPage = page => page.type === 'condition' || page.type === 'quiz'

export function checkoutPlans({ type, content }) {
  if (type === 'quiz') return content.consultationPlan
    ? [{ plan: content.consultationPlan, planType: 'consultation', batches: null, couponEligible: false }]
    : []
  const { pricing, timings } = content
  return allPlans(pricing).map(plan => {
    const recorded = plan.selfPaced || pricing.recordedPlans?.includes(plan)
    const planType = recorded ? 'recorded' : pricing.starterPlans.includes(plan) ? 'starter' : 'live'
    return {
      plan, planType, batches: recorded ? null : timings.batches,
      couponEligible: planType === 'live' && Number.isSafeInteger(plan.months) && plan.months > 0,
    }
  })
}
export const hindiLabel = label => label.replace(/\b(?:Hinglish|HinEnglish)\b/gi, 'Hindi')
export function keywordPrefix(slug) {
  return {
    'premature-ejaculation': 'men-pe',
    'erectile-dysfunction': 'men-ed',
    'stamina-yoga': 'men-stamina',
    'healthy-weight-management': 'men-weight',
    'mens-fertility': 'men-fertility',
    'men-wellness-course': 'men-wellness',
    'womens-live-classes': 'women-live',
    'quiz-female': 'women-quiz',
  }[slug] ?? `men-${slug}`
}

export const planKeyword = (slug, plan) => {
  const consultation = plan.name === '1:1 Consultation' || plan.planId?.includes('consultation')
  if (consultation && slug !== 'womens-live-classes' && slug !== 'quiz-female') return 'men-live-consultation'
  if (consultation && slug === 'womens-live-classes') return 'women-live-consultation'
  return formatPlanKeyword(keywordPrefix(slug), plan)
}
const keywordPattern = /^[a-z0-9]+(?:-[a-z0-9]+)*$/
const weightKeywords = new Map([
  ['weight-recorded', 'recorded'],
  ['weight-consultation', 'consultation'],
  ['weight-trial', 'trial'],
])

function defaultKeyword(plan) {
  return (/^[0-9a-f]{24}$/.test(plan.planId) ? plan.name : plan.planId)
    .toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
}

export function upgradePricing(page) {
  if (page?.type !== 'condition') return page
  const originalContent = defaultPages.find(item => item.slug === page.slug)?.content
  const template = originalContent?.pricing
  const originals = template ? allPlans(template) : []
  const plans = allPlans(page.content.pricing)
  for (const plan of plans) {
    plan.name = hindiLabel(plan.name)
    if (plan.paymentUrl) {
      const identity = plan.paymentUrl.split('?')[0]
      plan.planId ??= createHash('sha256').update(page.slug + ':' + identity).digest('hex').slice(0, 24)
      delete plan.paymentUrl
    }
  }
  for (const plan of page.content.pricing.plans) {
    const original = template?.plans.find(item => item.planId === plan.planId)
    plan.months = original?.months === 0 || plan.selfPaced ? 0 : plan.months ?? original?.months ?? 0
    if (page.slug === 'womens-live-classes' && plan.planId === 'women-live-year') {
      if (plan.months === 12) plan.months = original.months
      if (plan.name === '12 Month Program') plan.name = original.name
      plan.features = plan.features.map(feature => feature === 'Year-round guided yoga sessions' ? original.features[0] : feature)
    }
    if (original && plan.badge === original.badge && original.badge.startsWith('Best value · Save ₹')) {
      plan.badge = 'Best value · Save ₹{savings}'
    }
  }
  const used = new Set(plans.filter(plan => plan.keyword !== undefined).map(keywordWithDuration))
  for (const plan of plans) {
    const original = originals.find(item => item.planId === plan.planId)
    const previousDefault = defaultKeyword(original ?? { ...plan, name: plan.planId })
    const shortWeightKeyword = page.slug === 'healthy-weight-management' && original && weightKeywords.get(plan.planId)
    const keyword = original?.keyword ?? (original?.months > 0 && plan.months > 0 ? 'live' : shortWeightKeyword || previousDefault)
    if (plan.keyword !== undefined) {
      if (!original || plan.keyword !== previousDefault || keyword === previousDefault ||
          used.has(keywordWithDuration({ ...plan, keyword }))) continue
      used.delete(keywordWithDuration(plan))
    }
    plan.keyword = keyword
    for (let suffix = 2; used.has(keywordWithDuration(plan)); suffix++) {
      plan.keyword = `${keyword.slice(0, 58).replace(/-$/, '')}-${suffix}`
    }
    used.add(keywordWithDuration(plan))
  }
  // Convert the built-in trial copy while preserving any custom wording.
  const trial = template?.starterPlans.find(plan => plan.badge === 'Trial')
  if (trial) {
    const { hero } = page.content
    const price = String(trial.price)
    const token = `{price:${trial.planId}}`
    for (const key of ['primary', 'primaryMobile']) {
      if (hero[key] === originalContent.hero[key] && /trial|6 days/i.test(hero[key])) {
        hero[key] = hero[key].replace(new RegExp(`\\b${price}\\b`), token)
      }
    }
    if (page.content.ticker === originalContent.ticker && /trial/i.test(page.content.ticker)) {
      page.content.ticker = page.content.ticker.replace(new RegExp(`\\b${price}\\b`), token)
    }
  }
  return page
}

export function catalogProblem(content) {
  const plans = content.pricing ? allPlans(content.pricing) : [content.consultationPlan]
  const ids = new Set()
  const keywords = new Set()
  for (const plan of plans) {
    if (typeof plan.planId !== 'string' || !/^[a-zA-Z0-9-]{1,64}$/.test(plan.planId) || ids.has(plan.planId)) return 'Each plan needs a unique identifier.'
    const fullKeyword = keywordWithDuration(plan)
    if (typeof plan.keyword !== 'string' || plan.keyword.length > 64 || !keywordPattern.test(plan.keyword) || keywords.has(fullKeyword))
      return 'Each plan on a page needs a distinct keyword and duration combination. Use up to 64 lowercase letters, numbers and single hyphens for the keyword.'
    if (typeof plan.price !== 'number' || !Number.isSafeInteger(Math.round(plan.price * 100)) || Math.round(plan.price * 100) / 100 !== plan.price || plan.price < 1 || !plan.name.trim() || plan.name.length > 240)
      return 'Each plan needs a name and a positive INR price with at most two decimal places.'
    ids.add(plan.planId)
    keywords.add(fullKeyword)
  }
  if (content.pricing?.plans.some(plan => !Number.isSafeInteger(plan.months) || plan.months < 0 || (plan.selfPaced && plan.months > 0)))
    return 'Enter a whole number of months for each live program. Use 0 for other plans.'
  return null
}

