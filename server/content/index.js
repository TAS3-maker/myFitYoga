import { erectile, premature, registrationOffer, stamina } from './condition.js'
import { recorded, consultation } from './catalogue.js'
import wellness from './men-wellness-course.js'
import quiz, { femaleQuiz } from './quiz.js'
import { mensFertility, weightManagement } from './programmes.js'
import home from './home.js'
import live from './live.js'
import womensLive from './womens-live.js'
import { privacy, refund } from './policies.js'
import thankYou from './thank-you.js'
import pay from './pay.js'
import settings from './settings.js'

const pages = [home, quiz, femaleQuiz, live, womensLive, recorded, consultation, wellness, premature, erectile, stamina, weightManagement, mensFertility, pay, thankYou, privacy, refund]
const isRecordedCard = plan => plan.selfPaced || plan.badge === 'Learn anytime'
const removedPlanIds = new Set(pages.flatMap(page => (page.content.pricing?.plans ?? []).filter(isRecordedCard).map(plan => plan.planId)))

export const landingPricingPlans = plans => plans.filter(plan => !isRecordedCard(plan) && !removedPlanIds.has(plan.planId))

export const defaultPages = pages
  .map(page => ({ ...page, content: { offer: { ...registrationOffer }, ...page.content } }))
  .map(page => page.type === 'condition' ? {
    ...page, content: {
      ...page.content,
      pricing: { ...page.content.pricing, plans: landingPricingPlans(page.content.pricing.plans) },
    },
  } : page)
export const defaultSettings = settings
