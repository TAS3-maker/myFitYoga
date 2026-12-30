import { premature, stamina } from './condition.js'

const base = premature.content
const names = ['Rahul Sharma', 'Amit Verma', 'Karan Mehta']
const captions = ['Mumbai · Age 34', 'Delhi · Age 29', 'Bangalore · Age 36']

function programme({ slug, name, title, subtitle, description, fertility, planCopy, planKeywords = {}, benefits, benefitIntro, reviews, faq }) {
  const pricing = structuredClone(base.pricing)
  pricing.title = fertility ? 'Choose Your Fertility Wellness Plan' : 'Choose Your Plan'
  pricing.subtitle = fertility
    ? 'Explore guided yoga programs designed to support men’s reproductive wellness and overall health.'
    : 'Explore guided yoga programs designed to support men’s weight management, improve fitness, and build a healthier lifestyle.'
  pricing.starterSubtitle = fertility
    ? 'Find the right approach to support your wellness goals.'
    : 'Discover a yoga routine that fits your fitness goals and lifestyle.'
  const plans = [...pricing.plans, ...pricing.starterPlans]
  for (const [index, plan] of plans.entries()) {
    const [key, planName, summary, features] = planCopy[index]
    Object.assign(plan, { planId: key, name: planName, description: summary, features, selfPaced: index === 2 })
    if (planKeywords[key]) plan.keyword = planKeywords[key]
  }
  for (const plan of pricing.starterPlans) {
    if (plan.name === '1:1 Consultation') {
      plan.price = 500
      plan.keyword = 'consultation'
    }
  }
  const trialPrice = pricing.starterPlans[1].price
  const explainerAsset = `/media/${slug}-explainer`
  return {
    slug, type: 'condition', name,
    seo: { title: title + ' | MyFitYoga', description },
    content: {
      ...base,
      offer: { ...base.offer },
      hero: {
        ...base.hero, title, subtitle, description,
        primary: 'Start 6 Day Trial — ₹' + trialPrice,
        primaryMobile: 'Start 6 Day Trial — ₹' + trialPrice,
        course: fertility ? base.hero.course : '',
      },
      explainer: {
        ...base.explainer,
        subtitle: fertility ? 'See how yoga can support your fertility wellness routine.' : 'See how yoga can support a healthy weight management routine.',
        video: explainerAsset + '-wide.mp4',
        videoMobile: explainerAsset + '.mp4',
        poster: explainerAsset + '-wide.webp',
        posterMobile: explainerAsset + '.webp',
        portrait: false,
        portraitMobile: true,
      },
      gallery: (fertility ? base.gallery : stamina.content.gallery).slice(0, 4),
      pricing,
      timings: fertility ? base.timings : {
        ...base.timings,
        batches: [
          { ...base.timings.batches[0], time: '7:00 - 7:45 AM' },
          { ...base.timings.batches[2], name: 'Evening Batch', description: 'Wind down with a guided evening practice.' },
        ],
      },
      benefits: {
        title: benefits[0], subtitle: benefitIntro,
        cards: benefits.slice(1).map(([title, description], index) => ({ title, description, icon: base.benefits.cards[index].icon })),
      },
      reviews: {
        ...base.reviews,
        subtitle: fertility
          ? 'Real experiences from men who joined our fertility wellness yoga program.'
          : 'Real experiences from men who joined our weight management yoga program.',
        items: reviews.map((quote, index) => ({ quote, name: names[index], caption: captions[index], rating: 5 })),
      },
      faq: {
        title: base.faq.title,
        items: [
          { question: 'What is MyFitYoga?', answer: 'MyFitYoga offers instructor-led live yoga classes and recorded courses you can follow at your own pace.' },
          ...faq.slice(0, 2).map(([question, answer]) => ({ question, answer })),
          { question: 'Are the classes live or recorded?', answer: 'The monthly programs are live. The course is recorded and available at your own pace.' },
          { question: faq[2][0], answer: faq[2][1] },
        ],
      },
      ticker: '🔥 Claim Your 6-Day Trial for Just ₹' + trialPrice,
    },
  }
}

export const mensFertility = programme({
  slug: 'mens-fertility', name: 'Men’s Fertility', fertility: true,
  title: 'Support Your Fertility Journey with Yoga',
  subtitle: 'Take care of your body. Manage stress. Build healthier habits.',
  description: 'Explore guided yoga sessions designed for men, combining gentle movements, breathing exercises and relaxation to support your overall well-being as you navigate your fertility journey.',
  planKeywords: {
    'fertility-month': 'live',
    'fertility-quarter': 'live',
    'fertility-recorded': 'recorded',
    'fertility-consultation': 'consultation',
    'fertility-trial': 'trial',
  },
  planCopy: [
    ['fertility-month', '1 Month Program', 'Build a healthy routine with guided yoga and breathing practices.', ['Daily live sessions (Mon–Sat)', 'Fertility-focused yoga practices', 'Pelvic floor awareness exercises', 'Breathing and relaxation techniques', 'Flexible timings']],
    ['fertility-quarter', '3 Month Program', 'Build consistency with a guided program focused on men’s reproductive wellness.', ['Everything in the 1-month plan', 'Flexible session timings', 'Monthly practice progress review', 'Healthy lifestyle guidance', 'WhatsApp support from your coach']],
    ['fertility-recorded', 'Men’s Fertility Wellness Course', 'Learn and practice at your own pace with guided yoga sessions.', ['Pre-recorded HD yoga classes', 'Practices focused on men’s wellness', 'Breathing and relaxation exercises', 'Watch anytime, on any device', 'Learn at your own pace']],
    ['fertility-consultation', '1:1 Consultation', 'A private conversation to understand your goals and plan your yoga routine.', ['30-minute private consultation', 'Personalized yoga roadmap', 'One-to-one guidance', 'Flexible scheduling', 'Confidential conversation']],
    ['fertility-trial', '6-Day Trial', 'Try guided yoga sessions and see how they fit into your daily routine.', ['6 days of guided sessions', 'Fertility wellness-focused practices', 'Personalized guidance', 'Expert support', 'Practice at your own pace']],
  ],
  benefitIntro: 'Yoga can be part of a routine that helps you stay active, manage everyday stress and care for your overall well-being.',
  benefits: [
    'How Yoga Can Support Men’s Fertility Journey',
    ['Fertility Journey Support', 'Make time for a regular self-care practice while working towards your fertility goals.'],
    ['Managing Fertility-Related Stress', 'Practise guided breathing, relaxation and meditation.'],
    ['Healthy Lifestyle Habits', 'Build a routine that makes space for regular physical activity.'],
    ['Better Sleep Routine', 'Use gentle breathing and relaxation to unwind at the end of the day.'],
    ['Mindful Movement & Flexibility', 'Move at a comfortable pace and pay attention to how your body feels.'],
    ['Emotional Well-being', 'Make space to pause and practise mindfulness.'],
  ],
  reviews: [
    '“I joined to focus on my fertility health. The yoga and breathing sessions have helped me manage stress and build healthier daily habits.”',
    '“I was looking for a natural way to support my reproductive wellness. The sessions are easy to follow, and the instructor is very supportive.”',
    '“The program helped me become more mindful of my health. I enjoy the pelvic floor exercises and breathing techniques.”',
  ],
  faq: [
    ['Can yoga help with male fertility?', 'These sessions focus on movement, breathing and relaxation as part of your general wellness routine. Ask a fertility specialist about your fertility goals.'],
    ['How long does it take to see results?', 'The program does not set a timeline for fertility outcomes. The trial gives you time to see how the practice fits your routine.'],
    ['Can yoga help with low sperm count?', 'Speak with a fertility specialist to discuss testing and treatment options for low sperm count.'],
  ],
})

export const weightManagement = programme({
  slug: 'healthy-weight-management', name: 'Healthy Weight Management',
  title: 'Lose Weight Naturally with Yoga',
  subtitle: 'Build Strength. Burn Calories. Feel Better.',
  description: 'Discover a guided yoga program designed to help men manage weight, improve fitness, and build a healthier body through simple and effective yoga practices.',
  planCopy: [
    ['weight-month', '1 Month Weight Loss Program', 'Start your fitness journey with simple yoga practices designed to support healthy weight management.', ['Daily live sessions (Mon–Sat)', 'Weight management yoga practices', 'Full-body strengthening', 'Flexibility and mobility exercises', 'Flexible timings']],
    ['weight-quarter', '3 Month Weight Loss Program', 'Build lasting fitness habits with a guided program designed to support steady weight management.', ['Everything in the 1-month plan', 'Flexible session timings', 'Monthly progress review', 'Diet and lifestyle guidance', 'WhatsApp support from your coach']],
    ['weight-recorded', 'Men’s Weight Loss Course', 'Practice at your own pace with guided yoga sessions you can access anytime, anywhere.', ['Pre-recorded HD yoga classes', 'Weight management focused practices', 'Full-body yoga routines', 'Watch anytime, on any device', 'Expert-led guidance']],
    ['weight-consultation', '1:1 Consultation', 'A personal consultation to understand your fitness goals and plan your yoga routine.', ['30-minute private call', 'Personalized fitness roadmap', '100% confidential', 'Flexible timing', 'Expert guidance']],
    ['weight-trial', '6-Day Trial', 'Try our guided yoga sessions and take the first step towards a more active lifestyle.', ['6 days of guided sessions', 'Personalized guidance', 'Yoga for weight management', 'Expert support', 'Beginner-friendly practice']],
  ],
  benefitIntro: 'Build a regular routine with guided movement, strength and flexibility practice.',
  benefits: [
    'Yoga Benefits for Men’s Weight Loss',
    ['Supports Weight Management', 'Make regular movement part of a healthy weight management routine.'],
    ['Builds Muscle Strength', 'Practise poses that engage different muscle groups.'],
    ['Improves Flexibility', 'Work on mobility and ease of movement at your own pace.'],
    ['Keeps You Active', 'Set aside time for regular physical activity.'],
    ['Reduces Stress', 'Pair mindful movement with guided breathing and relaxation.'],
    ['Builds Healthy Habits', 'Develop a consistent practice that fits your daily routine.'],
  ],
  reviews: [
    '“I feel more active and energetic since joining. The yoga sessions are easy to follow and fit perfectly into my daily routine.”',
    '“I wanted to lose weight but struggled to stay consistent. These guided sessions have helped me build a healthier routine.”',
    '“The sessions are beginner-friendly and enjoyable. I’ve become more regular with exercise and more mindful about my lifestyle.”',
  ],
  faq: [
    ['Can yoga really help men lose weight?', 'The sessions give you a way to add regular movement to your week. Weight changes depend on your overall routine and individual circumstances.'],
    ['How long before I see results?', 'There is no set timeline. Use the trial to see whether the sessions fit your schedule and fitness level.'],
    ['Is yoga safe for beginners?', 'The trial includes beginner-friendly practice. Tell your instructor about any limitations so they can suggest modifications.'],
  ],
})
