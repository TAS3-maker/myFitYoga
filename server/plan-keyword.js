export const keywordWithDuration = plan => plan.months > 0
  ? (plan.keyword === 'live' ? String(plan.months) : `${plan.keyword}-${plan.months}`)
  : plan.keyword

export const formatPlanKeyword = (prefix, plan) => `${prefix}-${keywordWithDuration(plan)}`
