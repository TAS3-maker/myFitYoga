import home from './home.js'
import live from './live.js'

const programme = home.content.programmes[1]
const background = live.content.hero.background
const courseDescription = 'Learn at your own pace with structured, easy-to-follow yoga courses designed for your specific health and wellness goals.'
const consultationDescription = 'Talk to our yoga experts, understand your concerns, and get a customised plan that fits your body, lifestyle and wellness goals.'

function courseGroup({ icon, title, description, cards }) {
  return { icon, title, description, cards: cards.map(card => ({
    title: card.title, description: card.description, image: card.image,
    button: card.button ?? card.tags[0].label, href: card.href ?? '',
  })) }
}

export const recorded = {
  slug: 'recorded-courses', type: 'catalogue', name: 'Recorded Courses',
  seo: { title: 'Recorded Yoga Courses | MyFitYoga', description: courseDescription },
  content: {
    hero: { background, badge: 'Recorded Yoga Courses', title: 'Expert-Led Yoga Courses for',
      men: 'Men’s', conjunction: '&', women: 'Women’s', ending: 'Wellness', description: courseDescription,
      features: ['Self-Paced Learning', 'Lifetime Access', 'Anytime, Any Device', 'Expert Guidance'] },
    men: courseGroup(programme.men), women: courseGroup(programme.women),
  },
}

const booking = (title, description, image, href = '') => ({ title, description, image, button: 'Book Consultation', href })
const [mandeep, gurdeep, aarti, sunil] = home.content.coaches.cards

export const consultation = {
  slug: 'consultation', type: 'catalogue', name: 'Consultation',
  seo: { title: 'Personalised Yoga Consultation | MyFitYoga', description: consultationDescription },
  content: {
    hero: { background, badge: '1:1 Consultation', title: 'Get Personalised Yoga Guidance for',
      accent: 'Your Health Goals', description: consultationDescription, button: 'Get Free Consultation',
      features: home.content.hero.features.slice(0, 3).map(({ icon }, i) => ({
        icon, label: ['Expert Guidance', 'Personalised Yoga Plan', 'Holistic & Natural Approach'][i],
      })) },
    men: { icon: programme.men.icon, background: live.content.men.background, title: 'Men’s Consultation',
      description: "Get expert guidance for men's wellness, performance and overall vitality.",
      cards: [
        booking('Premature Ejaculation', 'Discuss your concerns and get a personalised yoga plan to build better control and confidence.', mandeep.image, '/premature-ejaculation#consultation'),
        booking('Erectile Dysfunction', 'Get expert guidance and a customised yoga plan to improve strength and performance.', gurdeep.image, '/erectile-dysfunction#consultation'),
        booking('Low Stamina & Men’s Fertility', 'Improve your stamina, energy and overall reproductive wellness with a personalised yoga plan.', sunil.image, '/stamina-yoga#consultation'),
      ] },
    women: { icon: programme.women.icon, background: live.content.women.background, title: 'Women’s Consultation',
      description: "Get personalised yoga guidance for women's hormonal, reproductive & overall wellness.",
      cards: [
        booking(`Consultation with ${aarti.name}`, 'Discuss PCOS / PCOD, pregnancy wellness or healthy weight management and get personalised yoga guidance.', aarti.image),
      ] },
    callout: { title: 'Not Sure Which Consultation to Book?', description: 'Talk to our experts and get the right recommendation for your needs.',
      image: home.content.hero.features[2].icon, button: 'Book Consultation', href: '' },
  },
}
