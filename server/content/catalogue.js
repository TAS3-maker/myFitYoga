import home from './home.js'
import live from './live.js'
import { cards } from './shared.js'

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

export const consultation = {
  slug: 'consultation', type: 'catalogue', name: 'Consultation',
  seo: { title: 'Personalised Yoga Consultation | MyFitYoga', description: consultationDescription },
  content: {
    hero: { background, badge: '1:1 Consultation', title: 'Get Personalised Yoga Guidance for',
      accent: 'Your Health Goals', description: consultationDescription,
      features: home.content.hero.features.slice(0, 3).map(({ icon }, i) => ({
        icon, label: ['Expert Guidance', 'Personalised Yoga Plan', 'Holistic & Natural Approach'][i],
      })) },
    men: { icon: programme.men.icon, background: live.content.men.background, title: 'Men’s Consultation',
      description: "Get expert guidance for men's wellness, performance and overall vitality.",
      cards: [
        booking('Premature Ejaculation', 'Discuss your concerns and get a personalised yoga plan to build better control and confidence.', cards.warrior, '/premature-ejaculation#plans'),
        booking('Erectile Dysfunction', 'Get expert guidance and a customised yoga plan to improve strength and performance.', cards.bridge, '/erectile-dysfunction#plans'),
        booking('Low Stamina & Men’s Fertility', 'Improve your stamina, energy and overall reproductive wellness with a personalised yoga plan.', cards.squat, '/stamina-yoga#plans'),
      ] },
    women: { icon: programme.women.icon, background: live.content.women.background, title: 'Women’s Consultation',
      description: "Get personalised yoga guidance for women's hormonal, reproductive & overall wellness.",
      cards: [
        booking('PCOS / PCOD Consultation', 'Understand your hormonal health better and get a customised yoga plan to manage PCOS/PCOD naturally.', cards.womanSeated),
        booking('Pregnancy Wellness', 'Get safe and expert guidance on prenatal yoga to stay active, comfortable and healthy throughout your pregnancy.', cards.womanBoat),
        booking("Women's Weight Loss", 'Discuss your fitness goals and get a personalised yoga plan to manage weight in a healthy and sustainable way.', cards.womanSquat),
      ] },
    callout: { title: 'Not Sure Which Consultation to Book?', description: 'Talk to our experts and get the right recommendation for your needs.',
      image: home.content.hero.features[2].icon, button: 'Book Consultation', href: '' },
  },
}
