import { createHash } from 'node:crypto'

export const allPlans = pricing => [...pricing.plans, ...pricing.starterPlans, ...(pricing.recordedPlans ?? [])]
export const hindiLabel = label => label.replace(/\b(?:Hinglish|HinEnglish)\b/gi, 'Hindi')

export function upgradePricing(page) {
  if (page?.type !== 'condition') return page
  for (const plan of allPlans(page.content.pricing)) {
    plan.name = hindiLabel(plan.name)
    if (!plan.paymentUrl) continue
    const identity = plan.paymentUrl.split('?')[0]
    plan.planId ??= createHash('sha256').update(page.slug + ':' + identity).digest('hex').slice(0, 24)
    delete plan.paymentUrl
  }
  return page
}

export function catalogProblem(content) {
  const plans = allPlans(content.pricing)
  const ids = new Set()
  for (const plan of plans) {
    if (!/^[a-zA-Z0-9-]{1,64}$/.test(plan.planId) || ids.has(plan.planId)) return 'Each plan needs a unique identifier.'
    if (typeof plan.price !== 'number' || !Number.isSafeInteger(Math.round(plan.price * 100)) || Math.round(plan.price * 100) / 100 !== plan.price || plan.price < 1 || !plan.name.trim() || plan.name.length > 240)
      return 'Each plan needs a name and a positive INR price with at most two decimal places.'
    ids.add(plan.planId)
  }
  return null
}

