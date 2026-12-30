import { hindiLabel, upgradePricing } from './checkout-catalog.js'
import { defaultExplainerSources, premature, wellnessStream } from './content/condition.js'
import { cards, coursePath, womensLivePath } from './content/shared.js'
import mongoose from 'mongoose'
import { mongoUri } from './config.js'
import { defaultPages, defaultSettings, landingPricingPlans } from './content/index.js'
import { Page, Setting } from './models.js'

mongoose.set('bufferCommands', false)

export const databaseReady = () => mongoose.connection.readyState === 1

/** Keeps trying in the background: the public site works from defaults while MongoDB is away. */
export async function connect({ retry = true } = {}) {
  try {
    await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 4000 })
  } catch (error) {
    if (!retry) throw error
    console.error(`MongoDB is unavailable (${error.message}). Retrying in 10 seconds.`)
    setTimeout(connect, 10_000).unref()
  }
}

// Resolve links in CMS records saved before the local policy pages existed.
function localPolicyUrl(href) {
  const match = /^https:\/\/www\.myfityoga\.com\/(privacy-policy|refund-policy)(?:-[pes])?\/?$/.exec(href)
  return match ? '/' + match[1] : href
}

const cardUrls = new Map([
  ['https://www.myfityoga.com/men-wellness-course#section-h0Syc6Sf-J', coursePath],
  ['https://www.myfityoga.com/healthy-weight-management', '/healthy-weight-management'],
  ['https://www.myfityoga.com/mens-fertility', '/mens-fertility'],
])
const localiseCards = cards => {
  for (const card of cards) {
    card.title = hindiLabel(card.title)
    card.href = cardUrls.get(card.href) ?? card.href
  }
}

const catalogueUrls = new Map([
  ['https://www.myfityoga.com/quiz', '/quiz'],
  ['https://www.myfityoga.com/quiz-page', '/quiz'],
  ['https://www.myfityoga.com/recorded-courses', '/recorded-courses'],
  ['https://www.myfityoga.com/live-classes-273438', '/consultation'],
])

const defaultPage = slug => defaultPages.find(page => page.slug === slug)

export async function getPage(slug) {
  const saved = databaseReady() ? await Page.findOne({ slug }).lean() : null
  if (saved?.type === 'condition') saved.content.pricing.plans = landingPricingPlans(saved.content.pricing.plans)
  if (saved?.type === 'quiz' && defaultPage(slug)?.content.consultationPlan) {
    saved.content.consultationPlan ??= defaultPage(slug).content.consultationPlan
  }
  if (saved?.slug === 'quiz') {
    const defaults = defaultPage(slug)?.content
    if (defaults) {
      saved.content = { ...defaults, ...saved.content, concernImages: { ...defaults.concernImages, ...saved.content.concernImages } }
      if (saved.content.image === '/quiz/consultation.webp') saved.content.image = defaults.image
    }
  }
  if (saved?.slug === 'quiz-female') {
    const defaults = defaultPage(slug)
    if (saved.content.comingSoonTitle) return { ...saved, seo: defaults.seo, content: defaults.content }
    if (saved.content.titleStart === 'Kya aap apni' && saved.content.titleAccent === 'women’s health' &&
        saved.content.titleEnd === 'ko lekar unsure hain?') {
      const { titleStart, titleAccent, titleEnd } = defaults.content
      Object.assign(saved.content, { titleStart, titleAccent, titleEnd })
    }
    if (!saved.content.highlights || (saved.content.highlights.length === 2 &&
        saved.content.highlights[0].label === 'Wellness topics to explore' &&
        saved.content.highlights[1].label === 'Find your yoga starting point')) {
      saved.content.highlights = defaults.content.highlights
    }
    delete saved.content.resultHref
    if (saved.content.button === 'Find Your Yoga Programme') saved.content.button = defaults.content.button
    if (saved.content.resultTitle === 'Your recommended starting point') saved.content.resultTitle = defaults.content.resultTitle
    if (saved.content.resultButton === 'Explore Women’s Consultation') saved.content.resultButton = defaults.content.resultButton
  }
  if (saved?.type === 'programme') {
    const fallback = upgradePricing(structuredClone(defaultPage(slug) ?? null))
    return fallback && { ...fallback, updatedAt: saved.updatedAt }
  }
  if (saved?.slug === 'consultation') {
    const defaults = defaultPage(slug).content
    saved.content.hero.button ??= defaults.hero.button
    const previousPortraits = [cards.warrior, cards.bridge, cards.squat]
    for (const card of saved.content.men.cards) {
      const index = defaults.men.cards.findIndex(item => item.title === card.title)
      if (index === -1) continue
      const replacement = defaults.men.cards[index]
      if (card.image === previousPortraits[index]) card.image = replacement.image
      if (card.href === replacement.href.replace('#consultation', '#plans')) card.href = replacement.href
    }
    const previousWomenCards = [cards.womanSeated, cards.womanBoat, cards.womanSquat]
    const women = saved.content.women
    if (women.cards.length === previousWomenCards.length &&
        previousWomenCards.every(image => women.cards.some(card => card.image === image && !card.href))) {
      women.cards = defaults.women.cards
    }
  }
  if (saved?.type === 'home') {
    const quizButtons = defaultPage(slug).content.startToday.buttons
    saved.content.startToday.buttons = saved.content.startToday.buttons.map((button, index) =>
      button.label === 'Take Free Assessment' && ['/quiz', 'https://www.myfityoga.com/quiz'].includes(button.href)
        ? quizButtons[index] ?? button
        : button,
    )
    const men = saved.content.hero.men
    if (men.image === 'https://files.leadconnectorhq.com/file/6b22634f96391cdf191cd534/07111f83-6838-4c4b-93fc-986c6ab63cfd.png') {
      men.image = defaultPage(slug).content.hero.men.image
    }
    const womenLive = saved.content.programmes[0].women
    if (!womenLive.href || ['/live-classes', '/live-classes#women'].includes(womenLive.href)) womenLive.href = womensLivePath
    for (const section of saved.content.programmes) {
      for (const group of [section.men, section.women]) {
        localiseCards(group.cards)
        group.href = catalogueUrls.get(group.href) ?? group.href
      }
    }
    const weightCard = saved.content.programmes[0].men.cards.find(card => card.href === '/healthy-weight-management')
    if (weightCard?.button === 'Healthy Weight Management') {
      weightCard.button = defaultPage(slug).content.programmes[0].men.cards.find(card => card.href === weightCard.href).button
    }
  }
  if (saved?.type === 'live') saved.content.women.href ??= womensLivePath
  if (saved?.slug === womensLivePath.slice(1)) {
    const original = defaultPage(slug).content
    saved.content.explainer ??= structuredClone(original.explainer)
    // Replace the original stock portrait in previously seeded pages.
    for (const field of ['background', 'backgroundMobile']) {
      if (saved.content.hero[field] === cards.womanSeated) saved.content.hero[field] = original.hero[field]
    }
    if (saved.content.tickerHref === undefined) {
      saved.content.ticker ||= original.ticker
      saved.content.tickerHref = original.tickerHref
    }
  }
  const defaultOffer = defaultPage(slug)?.content.offer
  if (saved && defaultOffer) {
    const { offer } = saved.content
    const oldChristmasOffer = offer?.left === '🎄 Christmas Offer' && offer.middle === '🎁 Grab Your ₹200 Savings Today! ✨'
    const oldRegistrationOffer = offer?.middle === defaultOffer.left && offer.mobile === offer.middle && !offer.left && !offer.right
    const emptyDisabledOffer = offer?.enabled === false && Object.keys(defaultOffer).every(key => key === 'enabled' || !offer[key])
    if (!offer || oldChristmasOffer || oldRegistrationOffer || emptyDisabledOffer) {
      saved.content.offer = { ...defaultOffer }
    } else if (['Limited Time Offer', '⏳ Limited Time Offer'].includes(offer.right) && offer.middle === defaultOffer.middle) {
      offer.right = defaultOffer.right
      if (!offer.mobileNote || offer.mobileNote === '⏳ Limited Time Offer') offer.mobileNote = defaultOffer.mobileNote
    }
  }
  if (saved?.type === 'live' || saved?.slug === 'recorded-courses') localiseCards(saved.content.men.cards)
  if (saved && (slug === 'healthy-weight-management' || slug === womensLivePath.slice(1))) {
    const { batches } = saved.content.timings
    const previous = premature.content.timings.batches
    if (batches.length === previous.length && batches.every((batch, index) => batch.time === previous[index].time)) {
      const [morning, evening] = defaultPage(slug).content.timings.batches
      saved.content.timings.batches = [{ ...batches[0], time: morning.time }, { ...batches[2], time: evening.time }]
    } else if (slug === 'healthy-weight-management' && batches.length === 2 && batches[0].time === '7:30 - 8:15 AM' && batches[1].time === '7:30 - 8:15 PM') {
      const defaults = defaultPage(slug).content.timings.batches
      saved.content.timings.batches = batches.map((batch, index) => ({ ...batch, time: defaults[index].time }))
    }
  }
  const originalExplainer = defaultPage(slug)?.content.explainer
  if (saved?.content.explainer && originalExplainer) {
    const explainer = saved.content.explainer
    for (const [field, previous] of Object.entries(defaultExplainerSources)) {
      const current = explainer[field]
      const oldStamina = slug === 'stamina-yoga' && current === originalExplainer[field].replace('index-f4-v1-a1.m3u8', 'master.m3u8')
      const oldProgramme = originalExplainer.portraitMobile &&
        (current === wellnessStream || (field === 'video' && current === originalExplainer.videoMobile))
      if (current === previous || oldStamina || oldProgramme) explainer[field] = originalExplainer[field]
    }
    if (originalExplainer.portraitMobile) {
      const usesNewVideo = explainer.video === originalExplainer.video
      const usesMobileVideo = explainer.videoMobile === originalExplainer.videoMobile
      const usesDefaultPoster = [originalExplainer.poster, originalExplainer.posterMobile, premature.content.explainer.poster].includes(explainer.poster)
      if (usesNewVideo && explainer.portraitMobile === undefined) explainer.portrait = false
      explainer.portrait ??= false
      explainer.portraitMobile ??= usesMobileVideo
      explainer.posterMobile ??= usesMobileVideo && usesDefaultPoster ? originalExplainer.posterMobile : explainer.poster
      if (usesNewVideo) {
        if (usesDefaultPoster) explainer.poster = originalExplainer.poster
        if (explainer.subtitle === premature.content.explainer.subtitle) explainer.subtitle = originalExplainer.subtitle
      }
    }
  }
  if (saved?.type === 'condition' && defaultPage(slug)?.content.hero.courseHref) {
    saved.content.hero.courseHref ??= coursePath
  }
  if (saved?.type === 'condition') {
    const gender = slug === 'womens-live-classes' ? 'women' : 'men'
    const shared = databaseReady() ? await Setting.findOne({ key: `shared-consultation-${gender}` }).lean() : null
    const original = defaultPage(slug)?.content.pricing
    const canonical = shared?.value ?? [...(original?.plans ?? []), ...(original?.starterPlans ?? [])].find(plan => plan.name === '1:1 Consultation')
    if (canonical) {
      for (const group of ['plans', 'starterPlans']) {
        for (const plan of saved.content.pricing?.[group] ?? []) {
          if (plan.name !== '1:1 Consultation') continue
          for (const field of ['name', 'price', 'originalPrice', 'badge', 'description', 'features', 'button', 'featured', 'keyword']) {
            if (canonical[field] !== undefined) plan[field] = structuredClone(canonical[field])
          }
        }
      }
    }
  }
  if (saved?.type === 'condition' && saved.content.footer) {
    const footer = saved.content.footer
    footer.privacyUrl = localPolicyUrl(footer.privacyUrl)
    footer.refundUrl = localPolicyUrl(footer.refundUrl)
  }
  if (saved?.type === 'thankYou') {
    for (const link of saved.content.policies) link.href = localPolicyUrl(link.href)
  }
  return upgradePricing(saved ?? structuredClone(defaultPage(slug) ?? null))
}

export async function getSettings() {
  const saved = databaseReady() ? await Setting.findOne({ key: 'site' }).lean() : null
  const settings = { ...defaultSettings, ...saved?.value }
  delete settings.whatsappButtonLabel
  const localHomeLink = link => {
    const prefix = '/' + homeSlug
    if (link.href === prefix) link.href = '/'
    else if (link.href.startsWith(prefix + '#')) link.href = '/' + link.href.slice(prefix.length)
  }
  for (const link of settings.nav) {
    localHomeLink(link)
    link.href = catalogueUrls.get(link.href) ?? link.href
  }
  if (saved?.value?.footer) {
    const { columns, legal } = settings.footer
    for (const link of [...columns.flatMap(column => column.links), ...legal]) {
      localHomeLink(link)
      link.href = catalogueUrls.get(link.href) ?? localPolicyUrl(link.href)
      if (!link.href && link.label === 'Consultation') link.href = '/consultation'
      if (!link.href && link.label === 'PCOS / PCOD Consultation') link.href = '/consultation#women'
    }
    if (!legal.some(link => link.href === '/refund-policy')) {
      legal.push(defaultSettings.footer.legal.find(link => link.href === '/refund-policy'))
    }
  }
  return settings
}

export const slugs = defaultPages.map(page => page.slug)
export const homeSlug = defaultPages.find(page => page.type === 'home').slug
export const publicPagePath = slug => slug === homeSlug ? '/' : '/' + slug
