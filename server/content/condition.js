import { A } from './cdn.js'
import { coursePath, instagram } from './shared.js'

const streamRoot = 'https://content.apisystem.tech/hls/medias/bjzXuoO0KerowDeVvxSD/media/transcoded_videos/'
const stream = (id, playlist = 'master.m3u8') => streamRoot + id + '_,360,480,720,1080,p.mp4.urlset/' + playlist
export const wellnessStream = stream('cts-ab0671c18ee3afa4')
const staminaStream = stream('cts-5aa79066bbd0f767', 'index-f4-v1-a1.m3u8')

export const defaultExplainerSources = {
  video: A + '6a86bb23eb4fcc289dd5dab6.mp4',
  videoMobile: A + '6a86bb2367ecc8731d73cd2f.mp4',
}

const asset = name => `${A}${name}`
const item = (title, description, icon) => ({ title, description, icon: asset(icon) })
const gallery = names => names.map(name => ({ image: asset(`${name}.webp`), alt: 'Yoga pose' }))
const clock = asset('6a7339c6ee50b30ddcd73bd8.svg')

const plan = {
  month: (price, planId) => ({
    badge: 'Starter', name: '1 Month Program', months: 1, price, originalPrice: 1500, featured: false,
    description: 'Build the foundation — breath control, pelvic strength and daily routine.',
    features: ['Daily live sessions (Mon–Sat)', 'Breathwork for stamina & control', 'Pelvic floor + core strengthening', 'Private, camera-optional batches', 'Flexible timing'],
    button: 'Join Now', planId,
  }),
  quarter: (price, planId) => ({
    badge: `Best value · Save ₹${4500 - price}`, name: '3 Month Program', months: 3, price, originalPrice: 4500, featured: true,
    description: 'The full transformation — real, lasting change in stamina and confidence.',
    features: ['Everything in the 1 month plan', 'Flexible timing', 'Monthly 1:1 progress review', 'Diet & lifestyle guidance', 'WhatsApp support with your coach'],
    button: 'Join Now', planId,
  }),
  recorded: (name, planId) => ({
    badge: 'Learn anytime', name, price: 599, originalPrice: 999, featured: false,
    description: 'Practice at your own pace with guided yoga sessions you can watch anytime, anywhere.',
    features: ['Pre-recorded HD yoga classes', 'Specially designed for men problem', 'Watch anytime, on any device', 'Learn at your own pace', 'Expert-led guidance'],
    button: 'Join Now', planId,
  }),
  consultation: planId => ({
    badge: 'Talk first', name: '1:1 Consultation', price: 499, originalPrice: 999, featured: false,
    description: 'A private call to understand your concern and map the right plan.',
    features: ['30-minute private call', 'Personal practice roadmap', '100% confidential', 'Flexible timing', 'Expert guidance'],
    button: 'Join Now', planId,
  }),
  trial: (price, planId) => ({
    badge: 'Trial', name: '6-Day Trial', price, originalPrice: 599, featured: false,
    description: 'Get personalized yoga guidance for men, based on your goals, lifestyle and concerns.',
    features: ['Personalized Guidance', 'Specialized for Men', 'Goal-Based Yoga', 'Expert support', '6-Day Trial'],
    button: 'Join Now', planId,
  }),
}

const batches = {
  morning: { time: '6:00 - 6:45 AM', name: 'Morning Power Batch', description: 'Start the day energised and focused.' },
  sunrise: { time: '7:30 - 8:15 AM', name: 'Sunrise Stamina Batch', description: 'Build control and rhythm before work.' },
  evening: { time: '7:00 - 7:45 PM', name: 'Evening Stamina Batch', description: 'Develop control and rhythm before getting to work.' },
  night: { time: '8:00 - 8:45 PM', name: 'Evening Wind-Down Batch', description: 'Release stress and restore balance.' },
}

function conditionPage({ slug, name, seo, offer, hero, images, plans, starter, timings, benefits, faq, closing, ticker, explainerStream }) {
  return {
    slug, type: 'condition', name, seo,
    content: {
      offer: offer
        ? {
            enabled: true,
            left: '🎄 Christmas Offer', middle: '🎁 Grab Your ₹200 Savings Today! ✨', right: 'Valid on Men’s Wellness Course only.',
            mobile: '🎁 Get ₹199 OFF! Use Code F199. ✨', mobileNote: "Men's Wellness Course Offer Ends",
          }
        : { enabled: false, left: '', middle: '', right: '', mobile: '', mobileNote: '' },
      header: { call: 'Call Now', join: 'Join Now' },
      hero: {
        background: asset('6a857b0fa3ca30469699d0b3.png'),
        backgroundMobile: asset('6a857e011bffba0c7e3db322.png'),
        badge: '100% private & confidential',
        secondary: 'Free consultation call',
        ...(hero.course ? { courseHref: coursePath } : {}),
        ...hero,
      },
      explainer: {
        title: 'Watch How the Program Works',
        subtitle: '3 minutes on what you practise, why it works, and what changes to expect.',
        ...(explainerStream ? { video: explainerStream, videoMobile: explainerStream } : defaultExplainerSources),
        poster: asset('6a741f0ba177d5c2b92fd6ac.jpg'),
        highlights: [
          { title: '20–30 min daily', description: 'Short, doable sessions', icon: clock },
          { title: 'Camera optional', description: 'Judgement-free batches', icon: asset('6a7339c6ac7d7ffc64fba539.svg') },
          { title: 'Expert-led', description: 'Trained yoga therapists', icon: asset('6a7339c66e91dab199c5adc2.svg') },
        ],
      },
      gallery: gallery(images),
      pricing: {
        title: 'Choose Your Plan',
        subtitle: 'Prices in Indian Rupees. Limited seats per batch to keep sessions personal.',
        plans: plans.map(item => ({ months: 0, ...item })),
        starterTitle: 'Start without risk',
        starterSubtitle: 'Discover a personalized approach to yoga that fits your lifestyle.',
        starterPlans: starter,
      },
      timings: {
        title: 'Class Timings',
        subtitle: 'Pick a slot that fits your day. All batches are live, private, and limited to small groups.',
        icon: clock,
        days: 'Mon – Sat',
        batches: timings,
        primary: 'Book Your Batch',
        secondary: 'Call Now',
      },
      benefits: {
        title: "Yoga Benefits for Men's Sexual Wellness",
        subtitle: 'A mindful practice that supports circulation, strength, breath control, and confidence.',
        cards: benefits,
      },
      testimonials: {
        title: 'Real Experiences. Real Progress.',
        subtitle: 'Hear directly from men who chose a natural approach to better wellness.',
        videos: [
          { label: 'Video testimonial 1', video: asset('6a97f2a80ba3728cefce61f0.mp4'), poster: asset('6a97f4bdc7069f4fc7b47b14.png') },
          { label: 'Video testimonial 2', video: asset('6a97f2a70ba3728cefce61de.mp4'), poster: asset('6a97f4bdfac7854efe23944c.png') },
        ],
      },
      instagram,
      reviews: {
        title: 'What Our Members Say',
        subtitle: 'Real experiences from men and couples who joined the program.',
        items: [
          { name: 'Rohan M.', caption: 'Mumbai · Age 34', rating: 5, quote: '“I noticed better control and energy within 3 weeks. The 8 PM batch fits my work schedule perfectly.”' },
          { name: 'Amit K.', caption: 'Delhi · Age 29', rating: 5, quote: '“Was hesitant at first, but the sessions are completely private and judgement-free. Highly recommend the 3-month plan.”' },
          { name: 'Varun', caption: 'Bangalore · Age 32', rating: 5, quote: '“Improved control, better stamina, and greater confidence through simple breathing and yoga practices.”' },
        ],
      },
      faq: { title: 'Frequently Asked Questions', items: faq.map(([question, answer]) => ({ question, answer })) },
      closing: { title: 'Ready to Reclaim Your Confidence?', description: closing, primary: 'Claim Your Discount Today', secondary: 'View Plans' },
      footer: {
        email: 'connect.myfityoga@gmail.com',
        copyright: '© 2026 MYFITYOGA. All rights reserved.',
        privacyUrl: '/privacy-policy',
        refundUrl: '/refund-policy',
      },
      ticker,
    },
  }
}

export const premature = conditionPage({
  slug: 'premature-ejaculation', name: 'Premature Ejaculation', offer: true,
  seo: { title: 'Last Longer Naturally with Yoga | MyFitYoga', description: 'A guided yoga program designed to support pelvic strength, relaxation, breath control, and overall intimate wellness.' },
  hero: {
    title: 'Last Longer Naturally with Yoga', subtitle: 'Build Better Control. Feel More Confident. Naturally.',
    description: 'Discover a guided yoga program designed to support pelvic strength, relaxation, breath control,\nand overall intimate wellness without relying on pills or temporary fixes.',
    primary: 'Start 6 Day Trial — ₹197', primaryMobile: 'Start 6 Days at 197', course: 'Men Wellness Course',
  },
  images: ['6a75a20893d7c0d3c51b11fd', '6a75a20878cdd940a0e7b96e', '6a75a2089a9c7792eacdce80', '6a75a20878cdd940a0e7b972', '6a75a20878cdd940a0e7b969', '6a75a20893d7c0d3c51b1202'],
  plans: [plan.month(1197, 'c2e143dd2980911087573bbe'), plan.quarter(2997, '20675f506993c6f6756fab68'), plan.recorded('Men Wellness Course', '91e0e8370019eada1bfd2226')],
  starter: [plan.consultation('0ebdb6283f0a7e81b624080b'), plan.trial(197, '521e802e9b5c55b2d2da3db2')],
  timings: [batches.morning, batches.sunrise, batches.evening, batches.night],
  benefits: [
    item('Pelvic Muscle Control', 'Kegel exercises help improve awareness and control of the pelvic floor muscles.', '6a7ad7851eb55bdfc39f1034.svg'),
    item('Better Body Awareness', 'Yoga helps you become more aware of muscle tension, movement, and body responses.', '6a7ad7850b9724034d6393dc.svg'),
    item('Better Breath Control', 'Breathing exercises encourage relaxation and help develop better breathing control.', '6a7ad7850b9724034d6393ed.svg'),
    item('Supports Relaxation', 'Yoga can help manage everyday stress and promote a calmer mind.', '6a7ad7851eb55bdfc39f103e.svg'),
    item('Mind–Body Connection', "Regular practice helps you become more connected with your body's movements and sensations.", '6a7ad7851eb55bdfc39f1039.svg'),
    item('Supports Sexual Confidence', 'Building better body awareness and healthy habits can support overall confidence.', '6a7ad7850b9724034d6393fe.svg'),
  ],
  faq: [
    ['What is MyFitYoga?', 'MyFitYoga is a live, instructor-led program where specially designed yoga techniques with no medicine involved help you naturally build control and confidence.'],
    ['Does it really make a difference without medicine?', "Yes, our specially designed asanas and breathing techniques strengthen the body's natural systems, helping you naturally develop better control through regular practice."],
    ['How long before I see results?', 'Most people notice improvement after 4–6 weeks of consistent practice. Results may vary from person to person.'],
    ['Are the classes live or recorded?', 'Live with real-time expert guidance, so you learn the correct technique.'],
    ['Are there any side effects?', 'Yoga is a natural, non-invasive practice. If you have any existing health condition, please consult a doctor before starting.'],
  ],
  closing: "Join this week's batch and start with a private, judgement-free session. Claim your 20% discount today.",
  ticker: '🔥 Claim Your 6-Day Trial for Just ₹197',
})

export const erectile = conditionPage({
  slug: 'erectile-dysfunction', explainerStream: wellnessStream, name: 'Erectile Dysfunction', offer: true,
  seo: { title: "Men's Vitality & Performance with Yoga | MyFitYoga", description: "Guided yoga sessions that support circulation, flexibility, stress management and overall vitality for men's wellness." },
  hero: {
    title: "Men's Vitality & Performance with Yoga", subtitle: 'Reconnect With Your Strength Naturally.',
    description: "Support circulation, flexibility, stress management, and overall vitality through guided yoga sessions designed for men's wellness.\nNo medication. No complicated routines. Just consistent practice.",
    primary: 'Start 6 Day Trial — ₹199', primaryMobile: 'Start 6 Days at 199', course: 'Men Wellness Course',
  },
  images: ['6a75a6769994d35aa0423dea', '6a75a6768880872019806cc8', '6a75a6769a9c7792ead67b7c', '6a75a6768880872019806ccd'],
  plans: [plan.month(1199, 'e53e74d3dd77760754897f14'), plan.quarter(2999, 'af797999ee2a7a6c589abb2a'), plan.recorded('Recorded Classes', 'd9b2c49f387326e497255c12')],
  starter: [plan.consultation('20ce30895f3171e2705a41fe'), plan.trial(199, '5ff0bcfd98218fac19569ee4')],
  timings: [batches.morning, batches.sunrise, batches.evening, batches.night],
  benefits: [
    item('Supports Healthy Circulation', 'Yoga and regular movement can support overall cardiovascular and physical wellness.', '6a7ad06da7e4c24a15f4a942.svg'),
    item('Pelvic Floor Strength', 'Kegel exercises can help strengthen and improve awareness of the pelvic floor muscles.', '6a7ad06da7e4c24a15f4a91c.svg'),
    item('Helps Manage Stress', 'Yoga and breathing practices can promote relaxation and better stress management.', '6a7ad06da7e4c24a15f4a929.svg'),
    item('Improves Breath Control', 'Pranayama helps develop better breathing awareness and control.', '6a7ad06d9994d35aa000f935.svg'),
    item('Supports Physical Vitality', 'Regular movement can contribute to better fitness and overall physical wellness.', '6a7ad06d03343f290f6b0a50.svg'),
    item('Builds Body Confidence', 'Consistent yoga practice can help you feel stronger and more confident.', '6a7ad40888808720195c8d2b.svg'),
  ],
  faq: [
    ['Who is this program for?', 'Adults who want to naturally improve their vitality and confidence without medicine through a specially designed yoga program.'],
    ['Is this a replacement for medication?', 'This is a natural, complementary approach using specially designed yoga techniques to naturally support circulation and overall vitality. If you have an underlying medical condition, please consult a doctor.'],
    ['When will I see results?', 'This depends on individual practice and consistency. No fixed timeline can be guaranteed, but regular practitioners may notice natural improvement over time.'],
    ['How long are the sessions?', 'Each live session is typically 45–60 minutes, covering specially designed asanas and breathing techniques.'],
    ['Is there any risk involved?', 'Yoga is generally safe. If you have a cardiovascular or other existing condition, please consult a doctor before starting.'],
  ],
  closing: "Join this week's batch and start with a private, judgement-free session. Claim your 20% discount today.",
  ticker: '🔥 Claim Your 6-Day Trial for Just ₹199',
})

export const stamina = conditionPage({
  slug: 'stamina-yoga', explainerStream: staminaStream, name: 'Stamina Yoga', offer: false,
  seo: { title: 'Energy & Stamina with Yoga | MyFitYoga', description: 'A structured yoga program to help improve flexibility, endurance, breathing, and overall vitality through consistent practice.' },
  hero: {
    title: 'Energy & Stamina with Yoga', subtitle: 'Feel Stronger. Move Better. Live With More Energy.',
    description: 'A structured yoga program to help improve flexibility, endurance, breathing, and\noverall vitality through consistent practice.',
    primary: 'See Plans & Pricing', primaryMobile: 'See Plans & Pricing', course: '',
  },
  images: ['6a75aab478cdd940a0006a35', '6a75aab493d7c0d3c52becb4', '6a75aab49a9c7792eae0a56f', '6a75aab49a9c7792eae0a579', '6a75aab49a9c7792eae0a574', '6a75aab49994d35aa04de62e'],
  plans: [plan.month(1099, '2da0215e1aeb2782aca1a182'), plan.quarter(2799, '665418a9d13e49bb4951547d'), plan.consultation('770e78ffcf997d1e390e06fb')],
  starter: [],
  timings: [batches.morning, batches.sunrise, batches.night],
  benefits: [
    item('Supports Energy & Vitality', 'Regular yoga can become part of an active routine that supports overall wellness.', '6a7ad96e9115899f03833b4b.svg'),
    item('Builds Physical Endurance', 'Dynamic yoga movements can support conditioning and physical stamina.', '6a7ad96e4e002388f4c56b3d.svg'),
    item('Improves Strength', 'Selected asanas engage the core and major muscle groups to build functional strength.', '6a7ad96e9115899f03833b46.svg'),
    item('Supports Better Breathing', 'Pranayama helps develop breathing awareness and control during physical activity.', '6a7ad96e4e002388f4c56b56.svg'),
    item('Improves Flexibility', 'Regular yoga practice can improve mobility and flexibility throughout the body.', '6a7ad96e9115899f03833b41.svg'),
    item('Helps Manage Stress & Fatigue', 'Relaxation techniques can support stress management and overall wellbeing.', '6a7ad96ecac612337e1262cc.svg'),
  ],
  faq: [
    ['Who is this program best suited for?', 'Anyone experiencing low energy or fatigue who wants to naturally improve their stamina through specially designed yoga without medicine.'],
    ['Is it suitable for beginners?', 'Absolutely. Our specially designed sequences are for all levels, from beginners to advanced practitioners.'],
    ['How quickly will my energy improve?', 'Most people naturally feel better energy levels after 3–4 weeks of consistent practice.'],
    ['What equipment do I need?', 'Just a yoga mat. Everything else is covered by the instructor in the specially designed guided sessions.'],
    ['Is this a treatment for a medical condition?', 'No. This is a natural, yoga-based wellness program. If your low stamina is related to a medical condition, please consult a doctor first.'],
  ],
  closing: "Join this week's batch and start with a private, judgement-free session. Claim your discount today.",
  ticker: '🔥 Claim Your 40% Off Offer',
})
