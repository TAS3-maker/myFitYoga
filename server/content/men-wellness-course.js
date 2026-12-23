import { premature } from './condition.js'

const base = premature.content
const { months: _months, ...recorded } = base.pricing.plans[2]
const description = 'A yoga course for men to improve sexual wellness, stamina, fitness, and overall health while naturally managing PE, ED, stress, and sleep from the comfort of home.'

const { courseHref: _courseHref, ...hero } = base.hero

const questions = [
  ['Who is this program designed for?', 'Men looking for a guided yoga routine to support fitness, relaxation and overall wellness.'],
  ['Can yoga help with Premature Ejaculation and Erectile Dysfunction?', 'The sessions focus on breathing, relaxation and body awareness. Discuss persistent symptoms with a qualified healthcare professional.'],
  ['How much time do I need to dedicate daily?', 'Allow 20–30 minutes for a recorded practice. The live class timings are listed above.'],
  ['When can I expect to see results?', 'Progress varies with your starting point and how regularly you practise.'],
  ['Do I need prior yoga experience?', 'You can start as a beginner and work at your own pace.'],
  ['Is this program a replacement for medication or medical treatment?', 'Continue following your clinician’s advice about treatment and medication.'],
  ['Are the classes private?', 'You can watch the recorded lessons at home. Live classes run in small groups with cameras optional.'],
  ['What if I miss a daily session?', 'Return to your recorded lessons whenever your schedule allows.'],
  ['Is the program suitable for men of all ages?', 'Contact the team to discuss your needs and choose a suitable practice.'],
  ['What do I need to get started?', 'A device to watch the lessons, a yoga mat and enough room to move comfortably.'],
]
const quotes = [
  '“I feel more energetic, confident, and in control. The yoga sessions have made a positive difference in my stamina and overall wellness.”',
  '“I was hesitant to join initially, but the private, judgement-free sessions made me comfortable. The breathing exercises and yoga practices have been really helpful.”',
  '“The course has helped me focus on my fitness, stress, and overall sexual wellness. I feel healthier, more relaxed, and confident.”',
]

export default {
  slug: 'men-wellness-course', type: 'condition', name: 'Men’s Wellness Course',
  seo: { title: 'Men’s Wellness Course | MyFitYoga', description },
  content: {
    offer: { ...base.offer, mobile: base.offer.middle, mobileNote: base.offer.right },
    header: base.header,
    hero: { ...hero, title: 'Men’s Wellness Course', subtitle: 'Strength, Energy & Confidence',
      description, primary: 'Join Now', primaryMobile: 'Join Now', course: '' },
    explainer: {
      title: 'See How Just 30 Minutes of Daily Yoga Can Help You',
      highlights: base.explainer.highlights.map((item, index) => index === 1
        ? { ...item, title: 'Access', description: 'Anytime anywhere' } : item),
    },
    gallery: base.gallery,
    pricing: {
      ...base.pricing, title: 'Choose Live Classes Plan', plans: base.pricing.plans.slice(0, 2),
      recordedPlans: [
        { ...recorded, name: 'Men Wellness Course (Hindi)', price: 599, planId: 'recorded-hinglish' },
        { ...recorded, name: 'Men Wellness Course (English)', price: 597, planId: 'recorded-english' },
      ],
    },
    timings: base.timings, benefits: base.benefits,
    reviews: { ...base.reviews, items: base.reviews.items.map((item, i) => ({ ...item, quote: quotes[i] })) },
    faq: { title: base.faq.title, items: questions.map(([question, answer]) => ({ question, answer })) },
    closing: base.closing, footer: base.footer,
  },
}
