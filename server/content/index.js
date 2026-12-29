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

export const defaultPages = [home, quiz, femaleQuiz, live, womensLive, recorded, consultation, wellness, premature, erectile, stamina, weightManagement, mensFertility, pay, thankYou, privacy, refund]
  .map(page => ({ ...page, content: { offer: { ...registrationOffer }, ...page.content } }))
export const defaultSettings = settings
