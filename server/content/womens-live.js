import { premature } from './condition.js'
import { cards, womensLivePath } from './shared.js'

const base = premature.content
const description = "Discover guided yoga programmes designed around women's health concerns, including PCOS/PCOD, period discomfort, pregnancy, weight management and menopause. Build strength, improve flexibility, manage stress and support your overall well-being through yoga."
const trialId = 'women-live-trial'
const plan = (planId, keyword, name, price, originalPrice, badge, description, features, button = 'Join Now') =>
  ({ planId, keyword, name, price, originalPrice, badge, description, features, button, featured: badge === 'Best Value' })
const benefit = (title, description, index) => ({ title, description, icon: base.benefits.cards[index].icon })
const review = (name, caption, quote) => ({ name, caption, quote, rating: 5 })

export default {
  slug: womensLivePath.slice(1),
  type: 'condition',
  name: 'Women’s Live Classes',
  seo: { title: 'Women’s Live Yoga Classes | MyFitYoga', description },
  content: {
    offer: { ...base.offer },
    header: base.header,
    hero: {
      background: '/media/womens-live-hero.webp',
      backgroundMobile: '/media/womens-live-hero.webp',
      shade: true,
      showDescriptionOnMobile: true,
      badge: base.hero.badge,
      title: 'Feel Healthier, Stronger & More Confident with Yoga',
      subtitle: 'Your Body. Your Wellness. Your Journey.',
      description,
      primary: 'Start 6-Day Trial — ₹97',
      primaryMobile: 'Start 6-Day Trial — ₹97',
      primaryHref: '#' + trialId,
      secondary: 'Women Wellness Course',
      secondaryHref: '/recorded-courses#women',
      course: '',
    },
    explainer: {
      title: 'Explore Women’s Live Yoga Classes',
      subtitle: 'Watch a short introduction to the programme.',
      video: '/media/womens-live-explainer.mp4',
      videoMobile: '/media/womens-live-explainer.mp4',
      poster: '/media/womens-live-explainer.webp',
      highlights: [],
    },
    gallery: [
      { image: cards.womanSeated, alt: 'Seated yoga pose' },
      { image: cards.womanBoat, alt: 'Boat yoga pose' },
      { image: cards.womanSquat, alt: 'Yoga squat' },
      { image: cards.womanCalm, alt: 'Seated yoga practice' },
      { image: cards.womanCobra, alt: 'Cobra yoga pose' },
    ],
    pricing: {
      title: "Choose Your Women's Wellness Plan",
      subtitle: 'Affordable yoga programmes designed around your health goals and lifestyle.',
      plans: [
        { ...plan('women-live-month', 'live', '1 Month Program', 1199, 2200, 'Starter',
          'Build a healthy routine and start focusing on your overall wellness.',
          ['Daily live yoga sessions (Mon–Sat)', 'PCOS and menstrual health support', 'Breathwork and relaxation', 'Pelvic floor strengthening', 'Private, camera-optional batches', 'Flexible timings']), months: 1 },
        { ...plan('women-live-quarter', 'live', '3 Month Program', 2399, 4800, 'Best Value',
          "Build consistency and work towards your women's wellness goals.",
          ['Everything in the 1 Month Program', 'Yoga for PCOS and hormonal wellness', 'Menstrual health-focused practices', 'Weight management support', 'Monthly progress review', 'Diet and lifestyle guidance', 'WhatsApp support from your coach']), months: 3 },
        { ...plan('women-live-year', 'live', '6 Month Program', 3399, 6798, 'Long-Term Wellness',
          "Make women's wellness a part of your everyday lifestyle.",
          ['Six months of guided yoga sessions', 'Support for PCOS and menstrual health', 'Weight management guidance', 'Menopause wellness support', 'Flexibility and strength training', 'Regular progress reviews', 'Ongoing coach support']), months: 6 },
      ],
      starterTitle: 'Start Without Risk',
      starterSubtitle: 'Explore our programmes and find what works for your wellness goals.',
      starterPlans: [
        plan('women-live-consultation', 'consultation', '1:1 Consultation', 499, 999, 'Talk first',
          'A personal consultation to understand your concerns and find a suitable yoga programme.',
          ['30-minute private call', 'Discuss your health and wellness goals', 'Personalised programme guidance', '100% confidential discussion', 'Flexible timing', 'Expert guidance'], 'Book Now'),
        plan(trialId, 'trial', '6-Day Trial', 97, 599, 'Trial',
          'Try our guided yoga sessions and experience a wellness routine designed for women.',
          ['Personalised guidance', 'Women-focused yoga sessions', 'PCOS and menstrual wellness practices', 'Goal-based yoga', 'Expert support', '6-day trial access'], 'Start Trial'),
      ],
    },
    timings: {
      ...base.timings,
      batches: ['7:30 - 8:15 AM', '7:30 - 8:15 PM'].map((time, index) => ({
        time,
        name: ['Morning Batch', 'Evening Batch'][index],
        description: 'Guided live yoga, breathwork and relaxation.',
      })),
    },
    benefits: {
      title: "Yoga Benefits for Women's Health & Wellness",
      subtitle: "A mindful practice that supports strength, flexibility, relaxation, and overall women's wellbeing.",
      cards: [
        benefit('Supports Hormonal Health', 'Yoga and mindful movement can support overall wellbeing while managing hormonal changes.', 0),
        benefit('Better Menstrual Health', 'Gentle yoga poses and breathing may help ease period discomfort and promote relaxation.', 1),
        benefit('Pelvic Floor Awareness', 'Guided exercises help improve awareness and control of pelvic floor muscles.', 2),
        benefit('Supports Healthy Weight Loss', 'Regular yoga helps build strength, improve flexibility, and support healthy weight goals.', 3),
        benefit('Stress Relief & Relaxation', 'Breathing exercises and mindful movement can help reduce everyday stress and calm the mind.', 4),
        benefit('Menopause Wellness', 'Gentle yoga can support mobility, relaxation, and overall wellbeing during menopause.', 5),
      ],
    },
    reviews: {
      title: 'What Our Women Members Say',
      subtitle: 'Real wellness journeys from women who joined our yoga programmes.',
      items: [
        review('Priya S.', 'Mumbai · Age 29', '“Joining the yoga sessions helped me become more consistent with my routine. I feel more active, relaxed and confident.”'),
        review('Neha K.', 'Delhi · Age 32', '“I was looking for support with my PCOS wellness journey. The sessions are easy to follow, and the guidance keeps me motivated.”'),
        review('Ananya R.', 'Bangalore · Age 27', '“The gentle yoga practices and breathing exercises have become part of my daily routine. I feel calmer and more connected with my body.”'),
      ],
    },
    faq: {
      title: 'Frequently Asked Questions',
      items: [
        ['What is MyFitYoga?', "MyFitYoga is a live, instructor-led yoga programme designed to support women's health, fitness and overall well-being."],
        ['Can yoga help with PCOS and hormonal health?', 'Regular yoga may support overall well-being, stress management and healthy lifestyle habits for women dealing with PCOS and hormonal changes.'],
        ['How long before I notice results?', 'With consistent practice, you may gradually notice improvements in flexibility, fitness and relaxation. Results vary from person to person.'],
        ['Are the classes live or recorded?', 'Our classes are live, with expert instructors guiding you through yoga poses, breathing techniques and movements.'],
        ['Is yoga safe for every woman?', 'Yoga can be adapted to different needs and fitness levels. However, women who are pregnant or have existing health concerns should consult their healthcare professional before starting.'],
      ].map(([question, answer]) => ({ question, answer })),
    },
    closing: {
      title: 'Your Body. Your Wellness. Your Journey.',
      description: 'Find a guided yoga programme that fits your wellness goals.',
      primary: 'View Plans',
      secondary: 'Start 6-Day Trial',
      secondaryHref: '#' + trialId,
    },
    footer: base.footer,
    ticker: '🔥 Claim Your 6-Day Trial for Just ₹97',
    tickerHref: '#' + trialId,
  },
}
